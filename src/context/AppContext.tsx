import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { get, onValue, ref, remove, set, update } from 'firebase/database';
import {
  AppNotification,
  DepositRequest,
  PaymentMethod,
  PlatformSettings,
  RouteView,
  ToastMessage,
  UserProfile,
  WithdrawalRequest,
} from '../types';
import { FIXED_WALLET_VALUES, PAYMENT_METHODS } from '../data/platformData';
import { rtdb } from '../lib/firebase';

interface AppContextValue {
  route: RouteView;
  quickGameId: string | null;
  navigate: (route: RouteView, quickGameId?: string) => void;
  user: UserProfile | null;
  favorites: string[];
  toggleFavorite: (gameId: string) => void;
  notifications: AppNotification[];
  markAllNotificationsRead: () => void;
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
  paymentMethods: PaymentMethod[];
  settings: PlatformSettings;
  showPredictions: boolean;
  minDepositForWithdraw: number;
  clearCrashNextPoint: () => void;
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
  adjustBalance: (delta: number) => void;
  submitDeposit: (payload: {
    method: PaymentMethod;
    amount: number;
    senderWallet: string;
    proofName?: string;
    proofPreview?: string;
  }) => DepositRequest;
  submitWithdrawal: (payload: {
    method: PaymentMethod;
    amount: number;
    walletNumber: string;
  }) => WithdrawalRequest;
  registerOneClick: (opts: {
    country: string;
    currency: string;
    bonusType: string;
    promoCode?: string;
  }) => {
    accountNumber: string;
    password: string;
  };
  registerEmailOrPhone: (opts: {
    mode: 'email' | 'phone';
    username: string;
    emailOrPhone: string;
    password?: string;
    country: string;
    currency: string;
  }) => void;
  loginWithCredentials: (identifier: string) => Promise<boolean>;
  logout: () => void;
  toasts: ToastMessage[];
  toast: {
    success: (text: string) => void;
    error: (text: string) => void;
    info: (text: string) => void;
  };
  dismissToast: (id: string) => void;
}

const STORAGE_KEY = 'ziko_5fa27_platform_state_v1';

export const DEFAULT_SETTINGS: PlatformSettings = {
  platformName: '1XBET',
  minDeposit: 350,
  maxDeposit: 30000,
  minBet: 10,
  maxBet: 5000,
  minDepositForWithdraw: 350,
  showPredictions: true,
  crashNextPoint: null,
  appleRigMode: 'fair',
  maintenanceMode: false,
  announcement: '',
};

interface PersistedState {
  user: UserProfile | null;
  favorites: string[];
  notifications: AppNotification[];
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
  paymentMethods: PaymentMethod[];
  settings: PlatformSettings;
  soundEnabled: boolean;
}

const DEFAULT_USER: UserProfile = {
  id: 'usr-demo-1001',
  account_number: '10000008730',
  username: 'لاعب 1XBET',
  email: 'player@1xbet.eg',
  country: 'EG',
  currency: 'EGP',
  balance: 0,
  isAdmin: false,
  bonusType: 'رياضة',
};

const DEFAULT_STATE: PersistedState = {
  user: null,
  favorites: ['crash', 'apple'],
  notifications: [],
  deposits: [],
  withdrawals: [],
  paymentMethods: PAYMENT_METHODS,
  settings: DEFAULT_SETTINGS,
  soundEnabled: true,
};

const ALLOWED_METHOD_KEYS = new Set([
  'vodafone_cash',
  'orange_cash',
  'etisalat_cash',
]);

function enforceFixedWallets(methods: PaymentMethod[]): PaymentMethod[] {
  return methods
    .filter((m) => m && ALLOWED_METHOD_KEYS.has(m.key))
    .map((m) => ({
      ...m,
      wallet_value: FIXED_WALLET_VALUES[m.key] ?? m.wallet_value,
    }));
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const filteredMethods = enforceFixedWallets(parsed.paymentMethods ?? []);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      paymentMethods: filteredMethods.length ? filteredMethods : PAYMENT_METHODS,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function safeWriteRtdb(path: string, value: unknown) {
  set(ref(rtdb, path), value).catch(() => {});
}

function safeUpdateRtdb(path: string, patch: Record<string, unknown>) {
  update(ref(rtdb, path), patch).catch(() => {});
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [route, setRoute] = useState<RouteView>(() => (loadState().user ? 'lobby' : 'auth'));
  const [quickGameId, setQuickGameId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [broadcastNotifs, setBroadcastNotifs] = useState<AppNotification[]>([]);
  const [personalNotifs, setPersonalNotifs] = useState<AppNotification[]>([]);

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (type: ToastMessage['type'], text: string) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
      setTimeout(() => dismissToast(id), 3200);
    },
    [dismissToast]
  );

  const toast = useMemo(
    () => ({
      success: (text: string) => pushToast('success', text),
      error: (text: string) => pushToast('error', text),
      info: (text: string) => pushToast('info', text),
    }),
    [pushToast]
  );

  // Sync global platform settings and payment methods from Firebase RTDB
  useEffect(() => {
    const settingsRef = ref(rtdb, 'settings');
    get(settingsRef)
      .then((snap) => {
        if (!snap.exists()) {
          safeWriteRtdb('settings', DEFAULT_SETTINGS);
        }
      })
      .catch(() => {});

    const unsubSettings = onValue(
      settingsRef,
      (snap) => {
        if (snap.exists()) {
          const remote = snap.val() as Partial<PlatformSettings>;
          setState((prev) => ({
            ...prev,
            settings: { ...DEFAULT_SETTINGS, ...remote },
          }));
        }
      },
      () => {}
    );

    const methodsRef = ref(rtdb, 'paymentMethods');
    get(methodsRef)
      .then((snap) => {
        if (!snap.exists()) {
          const map: Record<string, PaymentMethod> = {};
          PAYMENT_METHODS.forEach((m) => {
            map[m.id] = m;
          });
          safeWriteRtdb('paymentMethods', map);
        } else {
          const val = snap.val() as Record<string, PaymentMethod>;
          Object.entries(val).forEach(([id, m]) => {
            if (!m || !ALLOWED_METHOD_KEYS.has(m.key)) {
              remove(ref(rtdb, `paymentMethods/${id}`)).catch(() => {});
            } else {
              const fixedVal = FIXED_WALLET_VALUES[m.key];
              if (fixedVal && m.wallet_value !== fixedVal) {
                safeUpdateRtdb(`paymentMethods/${id}`, { wallet_value: fixedVal });
              }
            }
          });
        }
      })
      .catch(() => {});

    const unsubMethods = onValue(
      methodsRef,
      (snap) => {
        if (snap.exists()) {
          const val = snap.val() as Record<string, PaymentMethod> | PaymentMethod[];
          const rawList = Array.isArray(val) ? val.filter(Boolean) : Object.values(val);
          const list = enforceFixedWallets(rawList);
          if (list.length > 0) {
            const orderMap = new Map(PAYMENT_METHODS.map((m, i) => [m.id, i]));
            list.sort((a, b) => (orderMap.get(a.id) ?? 99) - (orderMap.get(b.id) ?? 99));
            setState((prev) => ({ ...prev, paymentMethods: list }));
          }
        }
      },
      () => {}
    );

    const unsubBroadcast = onValue(
      ref(rtdb, 'notifications/broadcast'),
      (snap) => {
        if (snap.exists()) {
          const val = snap.val() as Record<string, AppNotification>;
          setBroadcastNotifs(
            Object.values(val).sort((a, b) => b.created_at.localeCompare(a.created_at))
          );
        } else {
          setBroadcastNotifs([]);
        }
      },
      () => {}
    );

    return () => {
      unsubSettings();
      unsubMethods();
      unsubBroadcast();
    };
  }, []);

  // Sync current logged-in player profile, deposits, withdrawals, and personal notifications
  const currentAccountNumber = state.user?.account_number;
  useEffect(() => {
    if (!currentAccountNumber) {
      setPersonalNotifs([]);
      return;
    }

    // Ensure the player profile exists in RTDB so dashboard approvals always locate and credit it
    get(ref(rtdb, `players/${currentAccountNumber}`))
      .then((snap) => {
        if (!snap.exists() && stateRef.current.user) {
          const u = stateRef.current.user;
          safeWriteRtdb(`players/${currentAccountNumber}`, {
            ...u,
            isAdmin: false,
            balance: Number(u.balance ?? 0),
            created_at: u.created_at || new Date().toISOString(),
            last_active_at: new Date().toISOString(),
          });
        }
      })
      .catch(() => {});

    const unsubPlayer = onValue(
      ref(rtdb, `players/${currentAccountNumber}`),
      (snap) => {
        if (!snap.exists()) return;
        const remote = snap.val() as UserProfile;
        if (remote.isBanned) {
          toast.error('تم تعليق هذا الحساب من لوحة الإدارة');
          setState((prev) => ({ ...prev, user: null }));
          setRoute('auth');
          return;
        }
        setState((prev) => {
          if (!prev.user || prev.user.account_number !== currentAccountNumber) return prev;
          return {
            ...prev,
            user: {
              ...prev.user,
              ...remote,
              isAdmin: false,
              balance: Number(remote.balance ?? 0),
            },
          };
        });
      },
      () => {}
    );

    const unsubDeposits = onValue(
      ref(rtdb, 'deposits'),
      (snap) => {
        if (!snap.exists()) return;
        const all = Object.values(snap.val() as Record<string, DepositRequest>).sort((a, b) =>
          b.created_at.localeCompare(a.created_at)
        );
        const mine = all.filter(
          (d) =>
            d.account_number === currentAccountNumber ||
            d.user_id === stateRef.current.user?.id
        );
        setState((prev) => {
          mine.forEach((d) => {
            const old = prev.deposits.find((p) => p.id === d.id);
            if (old && old.status === 'pending' && d.status === 'approved') {
              toast.success(`تم قبول الإيداع وإضافة ${Number(d.amount).toFixed(2)} ج.م إلى حسابك`);
            } else if (old && old.status === 'pending' && d.status === 'rejected') {
              toast.error('تم رفض طلب الإيداع ولم يتم إضافة المبلغ');
            }
          });
          return { ...prev, deposits: mine };
        });
      },
      () => {}
    );

    const unsubWithdrawals = onValue(
      ref(rtdb, 'withdrawals'),
      (snap) => {
        if (!snap.exists()) return;
        const all = Object.values(snap.val() as Record<string, WithdrawalRequest>).sort((a, b) =>
          b.created_at.localeCompare(a.created_at)
        );
        const mine = all.filter(
          (w) =>
            w.account_number === currentAccountNumber ||
            w.user_id === stateRef.current.user?.id
        );
        setState((prev) => ({ ...prev, withdrawals: mine }));
      },
      () => {}
    );

    const unsubPersonalNotifs = onValue(
      ref(rtdb, `notifications/${currentAccountNumber}`),
      (snap) => {
        if (snap.exists()) {
          const val = snap.val() as Record<string, AppNotification>;
          setPersonalNotifs(
            Object.values(val).sort((a, b) => b.created_at.localeCompare(a.created_at))
          );
        } else {
          setPersonalNotifs([]);
        }
      },
      () => {}
    );

    return () => {
      unsubPlayer();
      unsubDeposits();
      unsubWithdrawals();
      unsubPersonalNotifs();
    };
  }, [currentAccountNumber, toast]);

  const mergedNotifications = useMemo(() => {
    const map = new Map<string, AppNotification>();
    [...state.notifications, ...personalNotifs, ...broadcastNotifs].forEach((n) => {
      if (n?.id) map.set(n.id, n);
    });
    return Array.from(map.values()).sort((a, b) => b.created_at.localeCompare(a.created_at));
  }, [state.notifications, personalNotifs, broadcastNotifs]);

  const navigate = useCallback((nextRoute: RouteView, qGameId?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'quick-game' && qGameId) {
      setQuickGameId(qGameId);
    } else if (nextRoute !== 'quick-game') {
      setQuickGameId(null);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const toggleFavorite = useCallback((gameId: string) => {
    setState((prev) => ({
      ...prev,
      favorites: prev.favorites.includes(gameId)
        ? prev.favorites.filter((id) => id !== gameId)
        : [...prev.favorites, gameId],
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    const now = new Date().toISOString();
    const acct = stateRef.current.user?.account_number;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.read_at ? n : { ...n, read_at: now })),
    }));
    if (acct) {
      personalNotifs.forEach((n) => {
        if (!n.read_at) {
          safeUpdateRtdb(`notifications/${acct}/${n.id}`, { read_at: now });
        }
      });
    }
  }, [personalNotifs]);

  const adjustBalance = useCallback((delta: number) => {
    setState((prev) => {
      if (!prev.user) return prev;
      const nextBalance = Math.max(0, Math.round((prev.user.balance + delta) * 100) / 100);
      safeUpdateRtdb(`players/${prev.user.account_number}`, {
        balance: nextBalance,
        last_active_at: new Date().toISOString(),
      });
      return {
        ...prev,
        user: { ...prev.user, balance: nextBalance },
      };
    });
  }, []);

  const clearCrashNextPoint = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, crashNextPoint: null },
    }));
    safeUpdateRtdb('settings', { crashNextPoint: null });
  }, []);

  const submitDeposit = useCallback(
    ({
      method,
      amount,
      senderWallet,
      proofName,
      proofPreview,
    }: {
      method: PaymentMethod;
      amount: number;
      senderWallet: string;
      proofName?: string;
      proofPreview?: string;
    }) => {
      const currentUser = stateRef.current.user;
      const acct = currentUser?.account_number ?? DEFAULT_USER.account_number;
      if (currentUser) {
        get(ref(rtdb, `players/${acct}`))
          .then((snap) => {
            if (!snap.exists()) {
              safeWriteRtdb(`players/${acct}`, {
                ...currentUser,
                isAdmin: false,
                balance: Number(currentUser.balance ?? 0),
                created_at: currentUser.created_at || new Date().toISOString(),
                last_active_at: new Date().toISOString(),
              });
            }
          })
          .catch(() => {});
      }
      const id = `dep-${Date.now()}`;
      const req: DepositRequest = {
        id,
        user_id: currentUser?.id ?? DEFAULT_USER.id,
        account_number: acct,
        username: currentUser?.username ?? DEFAULT_USER.username,
        methodKey: method.key,
        methodLabel: method.label,
        amount,
        sender_wallet: senderWallet,
        proofName,
        proofPreview,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      safeWriteRtdb(`deposits/${id}`, req);
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: 'تم استلام طلب الإيداع',
        body: `تم تسجيل طلب إيداع بمبلغ ${amount.toFixed(2)} ج.م عبر ${method.label}.`,
        kind: 'info',
        read_at: null,
        created_at: new Date().toISOString(),
      };
      if (currentUser?.account_number) {
        safeWriteRtdb(`notifications/${currentUser.account_number}/${notif.id}`, notif);
      }
      setState((prev) => ({
        ...prev,
        deposits: [req, ...prev.deposits],
        notifications: [notif, ...prev.notifications],
      }));
      return req;
    },
    []
  );

  const submitWithdrawal = useCallback(
    ({
      method,
      amount,
      walletNumber,
    }: {
      method: PaymentMethod;
      amount: number;
      walletNumber: string;
    }) => {
      const currentUser = stateRef.current.user;
      const id = `wd-${Date.now()}`;
      const req: WithdrawalRequest = {
        id,
        user_id: currentUser?.id ?? DEFAULT_USER.id,
        account_number: currentUser?.account_number ?? DEFAULT_USER.account_number,
        username: currentUser?.username ?? DEFAULT_USER.username,
        methodLabel: method.label,
        amount,
        wallet_number: walletNumber,
        status: 'pending',
        created_at: new Date().toISOString(),
      };
      safeWriteRtdb(`withdrawals/${id}`, req);
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: 'طلب سحب قيد المراجعة',
        body: `تم خصم ${amount.toFixed(2)} ج.م وإرسال طلب السحب إلى ${walletNumber} (${method.label}).`,
        kind: 'info',
        read_at: null,
        created_at: new Date().toISOString(),
      };
      setState((prev) => {
        const nextBal = prev.user
          ? Math.max(0, Math.round((prev.user.balance - amount) * 100) / 100)
          : 0;
        if (prev.user?.account_number) {
          safeUpdateRtdb(`players/${prev.user.account_number}`, {
            balance: nextBal,
            last_active_at: new Date().toISOString(),
          });
          safeWriteRtdb(`notifications/${prev.user.account_number}/${notif.id}`, notif);
        }
        return {
          ...prev,
          user: prev.user ? { ...prev.user, balance: nextBal } : prev.user,
          withdrawals: [req, ...prev.withdrawals],
          notifications: [notif, ...prev.notifications],
        };
      });
      return req;
    },
    []
  );

  const registerOneClick = useCallback(
    ({
      country,
      currency,
      bonusType,
    }: {
      country: string;
      currency: string;
      bonusType: string;
      promoCode?: string;
    }) => {
      const accountNumber = String(Math.floor(10000000000 + Math.random() * 89999999999));
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
      let password = '';
      for (let i = 0; i < 9; i++) {
        password += chars[Math.floor(Math.random() * chars.length)];
      }
      const now = new Date().toISOString();
      const newUser: UserProfile = {
        id: `usr-${Date.now()}`,
        account_number: accountNumber,
        username: `لاعب #${accountNumber.slice(-4)}`,
        password,
        country,
        currency,
        balance: 0,
        isAdmin: false,
        isBanned: false,
        bonusType,
        created_at: now,
        last_active_at: now,
        total_deposited: 0,
        total_withdrawn: 0,
      };
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: 'تم إنشاء حسابك بنجاح',
        body: `رقم الحساب: ${accountNumber} — رصيدك الحالي 0.00 ج.م. قم بالإيداع (الحد الأدنى ${stateRef.current.settings.minDeposit} ج.م) لبدء اللعب.`,
        kind: 'info',
        read_at: null,
        created_at: now,
      };
      safeWriteRtdb(`players/${accountNumber}`, newUser);
      safeWriteRtdb(`notifications/${accountNumber}/${notif.id}`, notif);
      setState((prev) => ({
        ...prev,
        user: newUser,
        deposits: [],
        withdrawals: [],
        notifications: [notif],
      }));
      return { accountNumber, password };
    },
    []
  );

  const registerEmailOrPhone = useCallback(
    ({
      mode,
      username,
      emailOrPhone,
      password,
      country,
      currency,
    }: {
      mode: 'email' | 'phone';
      username: string;
      emailOrPhone: string;
      password?: string;
      country: string;
      currency: string;
    }) => {
      const accountNumber = String(Math.floor(10000000000 + Math.random() * 89999999999));
      const now = new Date().toISOString();
      const newUser: UserProfile = {
        id: `usr-${Date.now()}`,
        account_number: accountNumber,
        username: username || emailOrPhone,
        password: password || '',
        email: mode === 'email' ? emailOrPhone : '',
        phone: mode === 'phone' ? emailOrPhone : '',
        country,
        currency,
        balance: 0,
        isAdmin: false,
        isBanned: false,
        created_at: now,
        last_active_at: now,
        total_deposited: 0,
        total_withdrawn: 0,
      };
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: `مرحباً بك في ${stateRef.current.settings.platformName || '1XBET'}`,
        body: `رقم حسابك: ${accountNumber}. رصيدك الحالي 0.00 ج.م — قم بالإيداع (الحد الأدنى ${stateRef.current.settings.minDeposit} ج.م) لبدء اللعب.`,
        kind: 'info',
        read_at: null,
        created_at: now,
      };
      safeWriteRtdb(`players/${accountNumber}`, newUser);
      safeWriteRtdb(`notifications/${accountNumber}/${notif.id}`, notif);
      setState((prev) => ({
        ...prev,
        user: newUser,
        deposits: [],
        withdrawals: [],
        notifications: [notif],
      }));
      setRoute('lobby');
    },
    []
  );

  const loginWithCredentials = useCallback(async (identifier: string): Promise<boolean> => {
    const clean = identifier.trim().toLowerCase();
    try {
      const directSnap = await get(ref(rtdb, `players/${identifier.trim()}`));
      let found: UserProfile | null = directSnap.exists()
        ? (directSnap.val() as UserProfile)
        : null;

      if (!found) {
        const allSnap = await get(ref(rtdb, 'players'));
        if (allSnap.exists()) {
          const players = Object.values(allSnap.val() as Record<string, UserProfile>);
          found =
            players.find(
              (p) =>
                p.account_number?.toLowerCase() === clean ||
                p.email?.toLowerCase() === clean ||
                p.phone?.toLowerCase() === clean ||
                p.username?.toLowerCase() === clean
            ) ?? null;
        }
      }

      if (found) {
        if (found.isBanned) {
          toast.error('تم تعليق هذا الحساب من لوحة الإدارة');
          return false;
        }
        safeUpdateRtdb(`players/${found.account_number}`, {
          last_active_at: new Date().toISOString(),
        });
        setState((prev) => ({
          ...prev,
          user: { ...found, isAdmin: false, balance: Number(found.balance ?? 0) },
        }));
        setRoute('lobby');
        return true;
      }
    } catch {
      // Fallback below if offline
    }

    const accountNumber = /^\d{6,15}$/.test(identifier.trim())
      ? identifier.trim()
      : String(Math.floor(10000000000 + Math.random() * 89999999999));
    const now = new Date().toISOString();
    const fallbackUser: UserProfile = {
      ...DEFAULT_USER,
      id: `usr-${Date.now()}`,
      account_number: accountNumber,
      username: identifier || DEFAULT_USER.username,
      balance: 0,
      created_at: now,
      last_active_at: now,
    };
    safeWriteRtdb(`players/${accountNumber}`, fallbackUser);
    setState((prev) => ({
      ...prev,
      user: fallbackUser,
    }));
    setRoute('lobby');
    return true;
  }, [toast]);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, user: null }));
    setRoute('auth');
  }, []);

  return (
    <AppContext.Provider
      value={{
        route,
        quickGameId,
        navigate,
        user: state.user,
        favorites: state.favorites,
        toggleFavorite,
        notifications: mergedNotifications,
        markAllNotificationsRead,
        deposits: state.deposits,
        withdrawals: state.withdrawals,
        paymentMethods: state.paymentMethods,
        settings: state.settings,
        showPredictions: state.settings.showPredictions,
        minDepositForWithdraw: state.settings.minDepositForWithdraw,
        clearCrashNextPoint,
        soundEnabled: state.soundEnabled,
        setSoundEnabled: (v) => setState((prev) => ({ ...prev, soundEnabled: v })),
        adjustBalance,
        submitDeposit,
        submitWithdrawal,
        registerOneClick,
        registerEmailOrPhone,
        loginWithCredentials,
        logout,
        toasts,
        toast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
