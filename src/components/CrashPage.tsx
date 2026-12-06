import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ref, set } from 'firebase/database';
import { useApp } from '../context/AppContext';
import { rtdb } from '../lib/firebase';
import {
  HISTORY_ICON_URI,
  STATS_BETS_ICON_URI,
  STATS_PROFIT_ICON_URI,
  STATS_TOTAL_ICON_URI,
} from '../data/crashAssets';
import {
  generateCrashPoint,
  generateSimulatedBets,
  INITIAL_HISTORY_ROUNDS,
  MAX_CRASH_POINT,
} from '../data/mockRounds';
import {
  flightSecForMultiplier,
  floorMultiplier,
  MAXBET_GROWTH_K,
  MAXBET_WAITING_MS,
  MAXBET_WAITING_SEC,
  multiplierAtFlightSec,
} from '../services/maxbetLive';
import {
  ActiveSheet,
  AutoPlayConfig,
  BetNoticeToast,
  BetSlotId,
  BetSlotState,
  GamePhase,
  HistoryRound,
  LiveBetRow,
  SceneResultBanner,
} from '../types/crash';
import { playClickSound, playLoseSound, playWinSound } from '../utils/sound';
import { BetPanel } from './crash/BetPanel';
import { CrashHeader } from './crash/CrashHeader';
import { CrashModals } from './crash/CrashModals';
import { CrashScene } from './crash/CrashScene';

const WAITING_DURATION_MS = MAXBET_WAITING_MS;
const CRASH_PAUSE_MS = 2200;
const FLIGHT_GROWTH_K = MAXBET_GROWTH_K;
const GLOBAL_EPOCH_MS = Date.UTC(2026, 10, 15, 0, 0, 0);

const HISTORY_ICON_STYLE: React.CSSProperties = {
  maskImage: `url("${HISTORY_ICON_URI}")`,
  WebkitMaskImage: `url("${HISTORY_ICON_URI}")`,
};
const STATS_BETS_ICON_STYLE: React.CSSProperties = {
  maskImage: `url("${STATS_BETS_ICON_URI}")`,
  WebkitMaskImage: `url("${STATS_BETS_ICON_URI}")`,
};
const STATS_TOTAL_ICON_STYLE: React.CSSProperties = {
  maskImage: `url("${STATS_TOTAL_ICON_URI}")`,
  WebkitMaskImage: `url("${STATS_TOTAL_ICON_URI}")`,
};
const STATS_PROFIT_ICON_STYLE: React.CSSProperties = {
  maskImage: `url("${STATS_PROFIT_ICON_URI}")`,
  WebkitMaskImage: `url("${STATS_PROFIT_ICON_URI}")`,
};

type BetSlotsTuple = [BetSlotState, BetSlotState, BetSlotState];
const SLOT_IDS: readonly BetSlotId[] = [0, 1, 2];

function formatEgpAmount(amount: number): string {
  const rounded = Number(amount.toFixed(2));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

function syncCrashLiveRtdb(payload: {
  roundNumber: number;
  phase: GamePhase;
  crashPoint: number;
  countdownSeconds: number;
  startedAt: number;
}) {
  set(ref(rtdb, 'crash_live/current'), {
    ...payload,
    updatedAt: Date.now(),
  }).catch(() => {});
}

function createInitialSlot(id: BetSlotId, defaultInput = '20'): BetSlotState {
  return {
    id,
    inputValue: defaultInput,
    activeBet: null,
    queuedBet: null,
    autoConfig: {
      enabled: false,
      baseStake: Number(defaultInput) || 20,
      autoCashout: 2,
      roundsRemaining: null,
      onWin: 'continue',
      onLoss: 'continue',
    },
  };
}

function buildSimulatedForState(
  roundNumber: number,
  phase: GamePhase,
  phaseElapsedMs: number,
  crashPoint: number
) {
  const sim = generateSimulatedBets(roundNumber);
  if (phase === 'waiting') {
    return {
      rows: sim.rows,
      baseStats: { count: sim.totalBetsCount, pool: sim.baseTotalPool },
    };
  }
  const liveMult =
    phase === 'flight'
      ? floorMultiplier(multiplierAtFlightSec(phaseElapsedMs / 1000))
      : crashPoint;
  const rows: LiveBetRow[] = sim.rows.map((row) => {
    const won = phase === 'flight' ? liveMult >= row.targetCashout : row.targetCashout < crashPoint;
    if (won) {
      return {
        ...row,
        cashedOutAt: row.targetCashout,
        payout: Number((row.stake * row.targetCashout).toFixed(2)),
        status: 'win',
      };
    }
    return phase === 'crashed' ? { ...row, status: 'loss', payout: 0 } : row;
  });
  return {
    rows,
    baseStats: { count: sim.totalBetsCount, pool: sim.baseTotalPool },
  };
}

function getInitialRoundSeed() {
  const now = Date.now();
  const cycleMs = 20000;
  const sinceEpoch = Math.max(0, now - GLOBAL_EPOCH_MS);
  const roundNumber = 1320 + Math.floor(sinceEpoch / cycleMs);
  const elapsedInCycle = sinceEpoch % cycleMs;
  const crashPoint = generateCrashPoint(roundNumber);

  // Boot cleanly into waiting or current flight depending on position in global cycle
  if (elapsedInCycle < WAITING_DURATION_MS) {
    const remaining = Math.max(0, WAITING_DURATION_MS - elapsedInCycle);
    const countdownSeconds = Math.max(
      1,
      Math.min(MAXBET_WAITING_SEC, Math.ceil((remaining / WAITING_DURATION_MS) * MAXBET_WAITING_SEC))
    );
    return {
      roundNumber,
      roundStartedAt: now - elapsedInCycle,
      crashPoint,
      phase: 'waiting' as GamePhase,
      phaseElapsedMs: elapsedInCycle,
      countdownSeconds,
      crashedMultiplier: 1.0,
      flightCrashedSec: 0,
    };
  }

  const flightDurationMs = flightSecForMultiplier(Math.max(1.01, crashPoint)) * 1000;
  const flightElapsed = elapsedInCycle - WAITING_DURATION_MS;
  if (flightElapsed < flightDurationMs) {
    return {
      roundNumber,
      roundStartedAt: now - elapsedInCycle,
      crashPoint,
      phase: 'flight' as GamePhase,
      phaseElapsedMs: flightElapsed,
      countdownSeconds: MAXBET_WAITING_SEC,
      crashedMultiplier: 1.0,
      flightCrashedSec: 0,
    };
  }

  return {
    roundNumber: roundNumber + 1,
    roundStartedAt: now,
    crashPoint: generateCrashPoint(roundNumber + 1),
    phase: 'waiting' as GamePhase,
    phaseElapsedMs: 0,
    countdownSeconds: MAXBET_WAITING_SEC,
    crashedMultiplier: 1.0,
    flightCrashedSec: 0,
  };
}

export const CrashPage: React.FC = () => {
  const {
    user,
    settings,
    showPredictions,
    notifications,
    markAllNotificationsRead,
    clearCrashNextPoint,
    navigate,
    adjustBalance,
    toast,
  } = useApp();

  const balance = user?.balance ?? 0;
  const minBet = Math.max(1, settings.minBet || 10);
  const maxBet = Math.max(minBet, settings.maxBet || 5000);
  const historyStorageKey = `ziko_5fa27_crash_history_${user?.account_number ?? 'guest'}`;

  const bootRef = useRef<{
    seed: ReturnType<typeof getInitialRoundSeed>;
    perfNow: number;
  } | null>(null);
  if (bootRef.current === null) {
    bootRef.current = {
      seed: getInitialRoundSeed(),
      perfNow: performance.now(),
    };
  }

  const init = bootRef.current.seed;
  const initPhaseStartPerf = bootRef.current.perfNow - init.phaseElapsedMs;
  const initSim = buildSimulatedForState(
    init.roundNumber,
    init.phase,
    init.phaseElapsedMs,
    init.crashPoint
  );

  const [phase, setPhase] = useState<GamePhase>(init.phase);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(init.countdownSeconds);
  const [waitStartTime, setWaitStartTime] = useState<number>(initPhaseStartPerf);
  const [flightStartTime, setFlightStartTime] = useState<number>(initPhaseStartPerf);
  const [crashStartTime, setCrashStartTime] = useState<number>(initPhaseStartPerf);
  const [crashedMultiplier, setCrashedMultiplier] = useState<number>(init.crashedMultiplier);
  const [flightCrashedSec, setFlightCrashedSec] = useState<number>(init.flightCrashedSec);
  const [roundNumber, setRoundNumber] = useState<number>(init.roundNumber);
  const [nextCrashPreview, setNextCrashPreview] = useState<number>(init.crashPoint);

  const defaultStakeStr = String(Math.max(20, minBet));
  const [slots, setSlots] = useState<BetSlotsTuple>(() => [
    createInitialSlot(0, defaultStakeStr),
    createInitialSlot(1, defaultStakeStr),
    createInitialSlot(2, defaultStakeStr),
  ]);
  const [showThirdSlot, setShowThirdSlot] = useState<boolean>(false);
  const [simulatedRows, setSimulatedRows] = useState<LiveBetRow[]>(initSim.rows);
  const [baseStats, setBaseStats] = useState<{ count: number; pool: number }>(initSim.baseStats);
  const [historyRounds, setHistoryRounds] = useState<HistoryRound[]>(() => {
    try {
      const raw = sessionStorage.getItem(historyStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_HISTORY_ROUNDS;
  });
  const [activeSheet, setActiveSheet] = useState<ActiveSheet>(null);
  const [betNotice, setBetNotice] = useState<BetNoticeToast | null>(null);
  const [resultBanner, setResultBanner] = useState<SceneResultBanner | null>(null);
  const [pendingCashouts, setPendingCashouts] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);

  const visibleSlotIds: BetSlotId[] = showThirdSlot ? [0, 1, 2] : [0, 1];

  const balanceRef = useRef(balance);
  balanceRef.current = balance;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const slotsRef = useRef(slots);
  slotsRef.current = slots;
  const roundNumberRef = useRef(roundNumber);
  roundNumberRef.current = roundNumber;
  const crashPointRef = useRef<number>(init.crashPoint);
  const roundStartedAtRef = useRef<number>(init.roundStartedAt);
  const phaseStartRef = useRef<number>(initPhaseStartPerf);
  const toastCounterRef = useRef<number>(1);
  const lastSettledCrashRoundRef = useRef<number>(-1);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const clearCrashNextPointRef = useRef(clearCrashNextPoint);
  clearCrashNextPointRef.current = clearCrashNextPoint;
  const adjustBalanceRef = useRef(adjustBalance);
  adjustBalanceRef.current = adjustBalance;

  const pendingCashoutDataRef = useRef<
    [
      { mult: number; roundId: number; timerId: number } | null,
      { mult: number; roundId: number; timerId: number } | null,
      { mult: number; roundId: number; timerId: number } | null
    ]
  >([null, null, null]);

  useEffect(() => {
    try {
      sessionStorage.setItem(historyStorageKey, JSON.stringify(historyRounds.slice(0, 30)));
    } catch {
      // Ignore storage errors
    }
  }, [historyRounds, historyStorageKey]);

  useEffect(() => {
    syncCrashLiveRtdb({
      roundNumber: init.roundNumber,
      phase: init.phase,
      crashPoint: init.crashPoint,
      countdownSeconds: init.countdownSeconds,
      startedAt: init.roundStartedAt,
    });
  }, [init.roundNumber, init.phase, init.crashPoint, init.countdownSeconds, init.roundStartedAt]);

  // Clean up timers and refund any unstarted queued bets when leaving Crash
  useEffect(() => {
    return () => {
      let refund = 0;
      for (const idx of SLOT_IDS) {
        const lock = pendingCashoutDataRef.current[idx];
        if (lock) {
          window.clearTimeout(lock.timerId);
          pendingCashoutDataRef.current[idx] = null;
        }
        const q = slotsRef.current[idx].queuedBet;
        if (q !== null && q > 0) {
          refund += q;
        }
      }
      if (refund > 0) {
        adjustBalanceRef.current(refund);
      }
    };
  }, []);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    const id = ++toastCounterRef.current;
    setBetNotice({ id, type, text });
    window.setTimeout(() => {
      setBetNotice((curr) => (curr?.id === id ? null : curr));
    }, 2200);
  }, []);

  const showBanner = useCallback((type: 'win' | 'loss', text: string) => {
    const id = ++toastCounterRef.current;
    setResultBanner({ id, type, text });
    window.setTimeout(() => {
      setResultBanner((curr) => (curr?.id === id ? null : curr));
    }, 2400);
  }, []);

  const settleCashout = useCallback(
    (slotId: BetSlotId, atMultiplier: number) => {
      const targetSlot = slotsRef.current[slotId];
      if (!targetSlot.activeBet || targetSlot.activeBet.cashedOutAt !== null) {
        return;
      }
      const cappedMult = Number(Math.min(MAX_CRASH_POINT, Math.max(1, atMultiplier)).toFixed(2));
      const payout = Number((targetSlot.activeBet.stake * cappedMult).toFixed(2));

      setSlots((prev) => {
        const next: BetSlotsTuple = [prev[0], prev[1], prev[2]];
        const curr = next[slotId];
        if (!curr.activeBet || curr.activeBet.cashedOutAt !== null) return prev;
        next[slotId] = {
          ...curr,
          activeBet: {
            ...curr.activeBet,
            cashedOutAt: cappedMult,
            payout,
          },
        };
        return next;
      });

      adjustBalanceRef.current(payout);
      playWinSound();
      showBanner('win', `لقد فزت: EGP ${formatEgpAmount(payout)}`);
    },
    [showBanner]
  );

  const triggerCrashState = useCallback(
    (crashTarget: number, targetRoundId: number, suppressBanner = false) => {
      if (lastSettledCrashRoundRef.current === targetRoundId) return;
      lastSettledCrashRoundRef.current = targetRoundId;

      const safeCrash = Number(Math.min(MAX_CRASH_POINT, Math.max(1, crashTarget)).toFixed(2));
      const crashSec = flightSecForMultiplier(safeCrash);
      const nowPerf = performance.now();

      crashPointRef.current = safeCrash;
      phaseStartRef.current = nowPerf;
      phaseRef.current = 'crashed';
      setCrashStartTime(suppressBanner ? nowPerf - 99000 : nowPerf);
      setFlightCrashedSec(crashSec);
      setCrashedMultiplier(safeCrash);
      setPhase('crashed');
      syncCrashLiveRtdb({
        roundNumber: targetRoundId,
        phase: 'crashed',
        crashPoint: safeCrash,
        countdownSeconds: 0,
        startedAt: roundStartedAtRef.current,
      });

      setSimulatedRows((prev) =>
        prev.map((row) =>
          row.cashedOutAt !== null
            ? row
            : row.targetCashout < safeCrash
            ? {
                ...row,
                cashedOutAt: row.targetCashout,
                payout: Number((row.stake * row.targetCashout).toFixed(2)),
                status: 'win',
              }
            : { ...row, status: 'loss', payout: 0 }
        )
      );

      let extraPayout = 0;
      const resolvedSlots: BetSlotsTuple = [
        slotsRef.current[0],
        slotsRef.current[1],
        slotsRef.current[2],
      ];
      let clearedAnyPending = false;
      for (const idx of SLOT_IDS) {
        const pendingLock = pendingCashoutDataRef.current[idx];
        if (pendingLock) {
          window.clearTimeout(pendingLock.timerId);
          pendingCashoutDataRef.current[idx] = null;
          clearedAnyPending = true;
        }
        const s = resolvedSlots[idx];
        if (
          pendingLock &&
          pendingLock.roundId === targetRoundId &&
          s.activeBet &&
          s.activeBet.cashedOutAt === null
        ) {
          const lockedPay = Number((s.activeBet.stake * pendingLock.mult).toFixed(2));
          extraPayout += lockedPay;
          resolvedSlots[idx] = {
            ...s,
            activeBet: {
              ...s.activeBet,
              cashedOutAt: pendingLock.mult,
              payout: lockedPay,
            },
          };
          continue;
        }

        if (
          s.activeBet &&
          s.activeBet.cashedOutAt === null &&
          s.autoConfig.enabled &&
          s.autoConfig.autoCashout < safeCrash
        ) {
          const autoPay = Number((s.activeBet.stake * s.autoConfig.autoCashout).toFixed(2));
          extraPayout += autoPay;
          resolvedSlots[idx] = {
            ...s,
            activeBet: {
              ...s.activeBet,
              cashedOutAt: s.autoConfig.autoCashout,
              payout: autoPay,
            },
          };
        }
      }

      if (clearedAnyPending) {
        setPendingCashouts([false, false, false]);
      }
      if (extraPayout > 0) {
        slotsRef.current = resolvedSlots;
        setSlots(resolvedSlots);
        adjustBalanceRef.current(extraPayout);
        playWinSound();
        if (!suppressBanner) {
          showBanner('win', `لقد فزت: EGP ${formatEgpAmount(extraPayout)}`);
        }
      }

      let roundStake = 0;
      let roundPayout = 0;
      let bestCashout: number | null = null;
      let hadLoss = false;

      resolvedSlots.forEach((slot) => {
        if (slot.activeBet) {
          roundStake += slot.activeBet.stake;
          if (slot.activeBet.cashedOutAt !== null) {
            roundPayout += slot.activeBet.payout;
            bestCashout =
              bestCashout === null
                ? slot.activeBet.cashedOutAt
                : Math.max(bestCashout, slot.activeBet.cashedOutAt);
          } else {
            hadLoss = true;
          }
        }
      });

      if (roundStake > 0) {
        setHistoryRounds((prev) => {
          if (prev.some((h) => h.roundNumber === targetRoundId)) return prev;
          const newHistory: HistoryRound = {
            id: `r-${targetRoundId}-${Date.now()}`,
            roundNumber: targetRoundId,
            crashPoint: safeCrash,
            stake: Number(roundStake.toFixed(2)),
            cashoutAt: bestCashout,
            payout: Number(roundPayout.toFixed(2)),
            timestamp: 'الآن',
          };
          return [newHistory, ...prev.slice(0, 29)];
        });

        if (!suppressBanner && hadLoss && roundPayout === 0) {
          playLoseSound();
          showBanner('loss', 'سيحالفك الحظ في المرة القادمة');
        }
      }
    },
    [showBanner]
  );

  const promoteSlotsForNextRound = useCallback(
    (nextRoundId: number) => {
      const prevSlots = slotsRef.current;
      let deductedTotal = 0;
      const updatedSlots: BetSlotsTuple = [prevSlots[0], prevSlots[1], prevSlots[2]];

      for (const idx of SLOT_IDS) {
        const s = prevSlots[idx];
        const wonPrev = s.activeBet !== null && s.activeBet.cashedOutAt !== null;
        const lostPrev = s.activeBet !== null && s.activeBet.cashedOutAt === null;

        const nextAuto = { ...s.autoConfig };
        if (nextAuto.enabled && s.activeBet !== null) {
          if (wonPrev && nextAuto.onWin === 'stop') {
            nextAuto.enabled = false;
          } else if (lostPrev && nextAuto.onLoss === 'stop') {
            nextAuto.enabled = false;
          } else if (nextAuto.roundsRemaining !== null) {
            const left = nextAuto.roundsRemaining - 1;
            if (left <= 0) {
              nextAuto.enabled = false;
              nextAuto.roundsRemaining = null;
            } else {
              nextAuto.roundsRemaining = left;
            }
          }
        }

        let nextActiveBet: BetSlotState['activeBet'] = null;
        if (s.queuedBet !== null) {
          nextActiveBet = {
            stake: s.queuedBet,
            cashedOutAt: null,
            payout: 0,
          };
        } else if (nextAuto.enabled) {
          const available = balanceRef.current - deductedTotal;
          if (available >= nextAuto.baseStake && available > 0) {
            deductedTotal += nextAuto.baseStake;
            nextActiveBet = {
              stake: nextAuto.baseStake,
              cashedOutAt: null,
              payout: 0,
            };
          } else {
            nextAuto.enabled = false;
            showNotice('error', 'الرصيد غير كافٍ لإكمال التشغيل التلقائي');
          }
        }

        updatedSlots[idx] = {
          ...s,
          activeBet: nextActiveBet,
          queuedBet: null,
          autoConfig: nextAuto,
        };
      }

      if (deductedTotal > 0) {
        adjustBalanceRef.current(-deductedTotal);
      }
      slotsRef.current = updatedSlots;
      setSlots(updatedSlots);

      const sim = generateSimulatedBets(nextRoundId);
      setSimulatedRows(sim.rows);
      setBaseStats({ count: sim.totalBetsCount, pool: sim.baseTotalPool });
    },
    [showNotice]
  );

  // Main game loop
  useEffect(() => {
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - phaseStartRef.current;
      const currentPhase = phaseRef.current;

      if (currentPhase === 'waiting') {
        const remainingMs = Math.max(0, WAITING_DURATION_MS - elapsed);
        const sec = Math.max(
          1,
          Math.min(
            MAXBET_WAITING_SEC,
            Math.ceil((remainingMs / WAITING_DURATION_MS) * MAXBET_WAITING_SEC)
          )
        );
        setCountdownSeconds((prev) => (prev !== sec ? sec : prev));

        if (elapsed >= WAITING_DURATION_MS) {
          const forced = settingsRef.current.crashNextPoint;
          if (forced && forced >= 1.0) {
            crashPointRef.current = Number(Math.min(MAX_CRASH_POINT, forced).toFixed(2));
            clearCrashNextPointRef.current();
          } else if (!Number.isFinite(crashPointRef.current)) {
            crashPointRef.current = generateCrashPoint(roundNumberRef.current);
          }
          setNextCrashPreview(crashPointRef.current);

          phaseStartRef.current = now;
          phaseRef.current = 'flight';
          setFlightStartTime(now);
          setPhase('flight');
          syncCrashLiveRtdb({
            roundNumber: roundNumberRef.current,
            phase: 'flight',
            crashPoint: crashPointRef.current,
            countdownSeconds: 0,
            startedAt: roundStartedAtRef.current,
          });
        }
      } else if (currentPhase === 'flight') {
        const sec = Math.max(0, elapsed / 1000);
        const nextMult = floorMultiplier(multiplierAtFlightSec(sec));
        const crashTarget = crashPointRef.current;

        if ((Number.isFinite(crashTarget) && nextMult >= crashTarget) || nextMult >= MAX_CRASH_POINT) {
          const targetCp = Number.isFinite(crashTarget)
            ? Math.min(MAX_CRASH_POINT, crashTarget)
            : MAX_CRASH_POINT;
          triggerCrashState(targetCp, roundNumberRef.current, false);
        } else {
          setSimulatedRows((prev) => {
            let changed = false;
            const mapped = prev.map((row) => {
              if (row.cashedOutAt === null && nextMult >= row.targetCashout) {
                changed = true;
                return {
                  ...row,
                  cashedOutAt: row.targetCashout,
                  payout: Number((row.stake * row.targetCashout).toFixed(2)),
                  status: 'win' as const,
                };
              }
              return row;
            });
            return changed ? mapped : prev;
          });

          slotsRef.current.forEach((slot) => {
            if (
              slot.activeBet &&
              slot.activeBet.cashedOutAt === null &&
              slot.autoConfig.enabled &&
              nextMult >= slot.autoConfig.autoCashout
            ) {
              settleCashout(slot.id, slot.autoConfig.autoCashout);
            }
          });
        }
      } else if (currentPhase === 'crashed') {
        if (elapsed >= CRASH_PAUSE_MS) {
          const nextRound = roundNumberRef.current + 1;
          roundNumberRef.current = nextRound;
          setRoundNumber(nextRound);

          promoteSlotsForNextRound(nextRound);

          const forced = settingsRef.current.crashNextPoint;
          if (forced && forced >= 1.0) {
            crashPointRef.current = Number(Math.min(MAX_CRASH_POINT, forced).toFixed(2));
            clearCrashNextPointRef.current();
          } else {
            crashPointRef.current = generateCrashPoint(nextRound);
          }
          setNextCrashPreview(crashPointRef.current);

          roundStartedAtRef.current = Date.now();
          phaseStartRef.current = now;
          phaseRef.current = 'waiting';
          setWaitStartTime(now);
          setPhase('waiting');
          setCountdownSeconds(MAXBET_WAITING_SEC);
          setCrashedMultiplier(1.0);
          setFlightCrashedSec(0);
          syncCrashLiveRtdb({
            roundNumber: nextRound,
            phase: 'waiting',
            crashPoint: crashPointRef.current,
            countdownSeconds: MAXBET_WAITING_SEC,
            startedAt: roundStartedAtRef.current,
          });
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [promoteSlotsForNextRound, settleCashout, triggerCrashState]);

  const handleChangeInput = (slotId: BetSlotId, value: string) => {
    let sanitized = value.replace(/[^0-9.]/g, '');
    if (/^0[0-9]/.test(sanitized)) {
      sanitized = sanitized.replace(/^0+/, '') || '0';
    }
    setSlots((prev) => {
      const next: BetSlotsTuple = [prev[0], prev[1], prev[2]];
      next[slotId] = { ...next[slotId], inputValue: sanitized };
      return next;
    });
  };

  const handlePickPreset = (slotId: BetSlotId, amount: number) => {
    setSlots((prev) => {
      const next: BetSlotsTuple = [prev[0], prev[1], prev[2]];
      const currentVal = Number.parseFloat(next[slotId].inputValue);
      const safeCurrent = Number.isFinite(currentVal) && currentVal > 0 ? currentVal : 0;
      const sum = Math.round((safeCurrent + amount) * 100) / 100;
      next[slotId] = { ...next[slotId], inputValue: String(sum) };
      return next;
    });
  };

  const handleClearInput = (slotId: BetSlotId) => {
    setSlots((prev) => {
      const next: BetSlotsTuple = [prev[0], prev[1], prev[2]];
      next[slotId] = { ...next[slotId], inputValue: '0' };
      return next;
    });
  };

  const handleAction = (slotId: BetSlotId) => {
    const slot = slots[slotId];
    const currPhase = phase;

    // 1. Live Cashout during flight
    if (currPhase === 'flight' && slot.activeBet !== null && slot.activeBet.cashedOutAt === null) {
      if (pendingCashoutDataRef.current[slotId]) return;

      const elapsedSec = Math.max(0, (performance.now() - phaseStartRef.current) / 1000);
      const liveMult = floorMultiplier(multiplierAtFlightSec(elapsedSec));
      if (liveMult < crashPointRef.current && liveMult < MAX_CRASH_POINT) {
        const snapshotMult = Number(Math.min(MAX_CRASH_POINT, Math.max(1.0, liveMult)).toFixed(2));
        const snapshotRound = roundNumberRef.current;

        setPendingCashouts((prev) => {
          const next: [boolean, boolean, boolean] = [prev[0], prev[1], prev[2]];
          next[slotId] = true;
          return next;
        });

        const timerId = window.setTimeout(() => {
          const locked = pendingCashoutDataRef.current[slotId];
          pendingCashoutDataRef.current[slotId] = null;
          setPendingCashouts((prev) => {
            const next: [boolean, boolean, boolean] = [prev[0], prev[1], prev[2]];
            next[slotId] = false;
            return next;
          });
          if (locked && roundNumberRef.current === locked.roundId) {
            settleCashout(slotId, locked.mult);
          }
        }, 420);

        pendingCashoutDataRef.current[slotId] = {
          mult: snapshotMult,
          roundId: snapshotRound,
          timerId,
        };
      }
      return;
    }

    if ((currPhase === 'waiting' && slot.activeBet !== null) || slot.queuedBet !== null) {
      return;
    }

    // 2. Enforce platform zero-balance & bet limits
    if (balance <= 0) {
      const msg = `رصيدك صفر! يرجى الإيداع أولاً (أقل إيداع ${settings.minDeposit} ج.م)`;
      showNotice('error', 'رصيدك صفر! يرجى الإيداع أولاً');
      toast.error(msg);
      return;
    }

    const stake = Number.parseFloat(slot.inputValue);
    if (Number.isNaN(stake) || stake < minBet || stake > maxBet) {
      showNotice('error', `الرهان من ${minBet} إلى ${maxBet} EGP`);
      return;
    }
    if (stake > balance) {
      showNotice('error', 'الرصيد غير كافٍ — يرجى الإيداع أولاً');
      return;
    }

    const roundedStake = Number(stake.toFixed(2));
    adjustBalance(-roundedStake);
    playClickSound();

    if (currPhase === 'waiting') {
      setSlots((prev) => {
        const next: BetSlotsTuple = [prev[0], prev[1], prev[2]];
        next[slotId] = {
          ...next[slotId],
          activeBet: { stake: roundedStake, cashedOutAt: null, payout: 0 },
        };
        return next;
      });
      showNotice('success', 'تم قبول الرهان!');
    } else {
      setSlots((prev) => {
        const next: BetSlotsTuple = [prev[0], prev[1], prev[2]];
        next[slotId] = { ...next[slotId], queuedBet: roundedStake };
        return next;
      });
      showNotice('success', 'تم الرهان في الجولة القادمة');
    }
  };

  const handleSaveAutoPlay = (slotId: BetSlotId, config: AutoPlayConfig) => {
    if (balance <= 0) {
      showNotice('error', 'رصيدك صفر! يرجى الإيداع أولاً');
      return;
    }
    const slot = slots[slotId];
    const shouldPlaceNow =
      phase === 'waiting' && slot.activeBet === null && balance >= config.baseStake;

    if (shouldPlaceNow) {
      adjustBalance(-config.baseStake);
      playClickSound();
    }

    setSlots((prev) => {
      const next: BetSlotsTuple = [prev[0], prev[1], prev[2]];
      next[slotId] = {
        ...next[slotId],
        inputValue: String(config.baseStake),
        autoConfig: config,
        activeBet: shouldPlaceNow
          ? { stake: config.baseStake, cashedOutAt: null, payout: 0 }
          : next[slotId].activeBet,
      };
      return next;
    });
    showNotice('success', `تم تفعيل التشغيل التلقائي عند x${config.autoCashout}`);
  };

  const handleDisableAutoPlay = (slotId: BetSlotId) => {
    setSlots((prev) => {
      const next: BetSlotsTuple = [prev[0], prev[1], prev[2]];
      next[slotId] = {
        ...next[slotId],
        autoConfig: { ...next[slotId].autoConfig, enabled: false },
      };
      return next;
    });
    showNotice('success', 'تم إيقاف التشغيل التلقائي');
  };

  const playerLabel = user?.account_number ?? '10000008730';
  const userLiveRows: LiveBetRow[] = [];
  slots.forEach((slot) => {
    if (slot.activeBet) {
      const isWin = slot.activeBet.cashedOutAt !== null;
      const isLoss = phase === 'crashed' && !isWin;
      userLiveRows.push({
        id: `me-${slot.id}`,
        username: playerLabel,
        stake: slot.activeBet.stake,
        targetCashout: slot.autoConfig.enabled ? slot.autoConfig.autoCashout : 0,
        cashedOutAt: slot.activeBet.cashedOutAt,
        payout: slot.activeBet.payout,
        isMe: true,
        status: isWin ? 'win' : isLoss ? 'loss' : 'active',
      });
    }
  });

  const waitRampSteps = [0.014, 0.022, 0.036, 0.085, 0.145, 0.23, 0.96];
  const waitStepIdx = Math.max(
    0,
    Math.min(waitRampSteps.length - 1, MAXBET_WAITING_SEC - countdownSeconds)
  );
  const waitRampRatio = phase === 'waiting' ? waitRampSteps[waitStepIdx] : 1;

  const visibleSimRows =
    phase === 'waiting'
      ? simulatedRows.slice(
          0,
          Math.min(
            simulatedRows.length,
            Math.max(2, Math.round(simulatedRows.length * Math.min(1, waitRampRatio * 1.45)))
          )
        )
      : simulatedRows;

  const combinedRows = [...userLiveRows, ...visibleSimRows];

  const userStakeSum = userLiveRows.reduce((acc, r) => acc + r.stake, 0);
  const simProfitSum = visibleSimRows.reduce(
    (acc, r) => acc + (r.cashedOutAt !== null ? r.payout : 0),
    0
  );
  const userProfitSum = userLiveRows.reduce((acc, r) => acc + r.payout, 0);

  const displayBetsCount =
    Math.max(visibleSimRows.length, Math.round(baseStats.count * waitRampRatio)) +
    userLiveRows.length;
  const visibleSimStakeSum = visibleSimRows.reduce((acc, r) => acc + r.stake, 0);
  const displayTotalPool = Number(
    (
      (phase === 'waiting' && waitRampRatio < 0.5
        ? visibleSimStakeSum
        : baseStats.pool * waitRampRatio) + userStakeSum
    ).toFixed(2)
  );
  const displayTotalProfit =
    phase === 'waiting' ? 0 : Number((simProfitSum * 0.55 + userProfitSum).toFixed(2));

  const unreadCount = notifications.filter((n) => !n.read_at).length;
  const activeAutoSlot = activeSheet?.type === 'auto' ? slots[activeSheet.slotId] : undefined;

  return (
    <div id="top" className="flex min-h-dvh w-full flex-col bg-[#080d2a] safe-pb">
      <CrashHeader
        balance={balance}
        unreadCount={unreadCount}
        onOpenDeposit={() => navigate('deposit')}
        onOpenNotifications={() => {
          markAllNotificationsRead();
          setActiveSheet({ type: 'notifications' });
        }}
        onBack={() => navigate('lobby')}
      />

      <div className="c1x">
        <main className="recording-shell">
          <div className="game-canvas" dir="rtl">
            <div className="game-content">
              <nav className="game-tabs" aria-label="تبويبات اللعبة">
                <button
                  type="button"
                  className="terms-tab"
                  onClick={() => setActiveSheet({ type: 'terms' })}
                >
                  الأحكام و الشروط
                </button>
                <button
                  type="button"
                  className="history-tab"
                  onClick={() => setActiveSheet({ type: 'history' })}
                >
                  <i className="ico" aria-hidden="true" style={HISTORY_ICON_STYLE} />
                  <span>السجل</span>
                </button>
              </nav>

              <CrashScene
                phase={phase}
                countdownSeconds={countdownSeconds}
                waitStartTime={waitStartTime}
                flightStartTime={flightStartTime}
                crashStartTime={crashStartTime}
                crashedMultiplier={crashedMultiplier}
                flightCrashedSec={flightCrashedSec}
                flightGrowthK={FLIGHT_GROWTH_K}
                resultBanner={resultBanner}
                betNotice={betNotice}
                predictedCrashPoint={
                  showPredictions
                    ? phase === 'waiting' && settings.crashNextPoint && settings.crashNextPoint >= 1.0
                      ? Number(Math.min(MAX_CRASH_POINT, settings.crashNextPoint).toFixed(2))
                      : nextCrashPreview
                    : null
                }
              />

              <div className="bet-stack">
                {visibleSlotIds.map((slotId) => (
                  <BetPanel
                    key={slotId}
                    slot={slots[slotId]}
                    phase={phase}
                    isCashoutPending={pendingCashouts[slotId]}
                    canClose={slotId === 2}
                    onClosePanel={() => {
                      setSlots((prev) => {
                        const next: BetSlotsTuple = [prev[0], prev[1], prev[2]];
                        next[2] = {
                          ...next[2],
                          autoConfig: { ...next[2].autoConfig, enabled: false },
                        };
                        return next;
                      });
                      setShowThirdSlot(false);
                    }}
                    onChangeInput={handleChangeInput}
                    onPickPreset={handlePickPreset}
                    onClearInput={handleClearInput}
                    onAction={handleAction}
                    onOpenAuto={(id) => setActiveSheet({ type: 'auto', slotId: id })}
                  />
                ))}
                {!showThirdSlot && (
                  <button
                    type="button"
                    className="add-bet-btn"
                    onClick={() => setShowThirdSlot(true)}
                  >
                    <span>+</span>
                    <span>إضافة رهان</span>
                  </button>
                )}
              </div>

              <section className="stats-row">
                <div>
                  <span>عدد الرهانات</span>
                  <b>
                    {displayBetsCount}{' '}
                    <i className="ico" aria-hidden="true" style={STATS_BETS_ICON_STYLE} />
                  </b>
                </div>
                <div>
                  <span>مجموع الرهانات</span>
                  <b>
                    {displayTotalPool.toFixed(2)}{' '}
                    <i className="ico" aria-hidden="true" style={STATS_TOTAL_ICON_STYLE} />
                  </b>
                  <strong>EGP</strong>
                </div>
                <div>
                  <span>مجموع الربح</span>
                  <b>
                    {displayTotalProfit <= 0 ? '0' : displayTotalProfit.toFixed(2)}{' '}
                    <i className="ico" aria-hidden="true" style={STATS_PROFIT_ICON_STYLE} />
                  </b>
                  <strong>EGP</strong>
                </div>
              </section>

              <section className="bets-list" aria-label="قائمة الرهانات">
                <div className="list-head">
                  <span>اسم المستخدم</span>
                  <span>الفرص</span>
                  <span>الرهان</span>
                  <span>الأرباح</span>
                </div>

                {combinedRows.map((row) => (
                  <div
                    key={row.id}
                    className={`bet-row ${
                      row.status === 'win'
                        ? 'is-win'
                        : row.status === 'loss'
                        ? 'is-loss'
                        : ''
                    } ${row.isMe ? 'is-me' : ''}`}
                  >
                    <span>{row.username}</span>
                    <span>x{row.cashedOutAt !== null ? row.cashedOutAt.toFixed(2) : '0'}</span>
                    <span>EGP {Number(row.stake.toFixed(2))}</span>
                    <span>EGP {row.cashedOutAt !== null ? Number(row.payout.toFixed(2)) : 0}</span>
                  </div>
                ))}
              </section>
            </div>
          </div>
        </main>
      </div>

      <CrashModals
        sheet={activeSheet}
        onClose={() => setActiveSheet(null)}
        historyRounds={historyRounds}
        currentSlotAuto={activeAutoSlot?.autoConfig}
        currentSlotInput={activeAutoSlot?.inputValue}
        onSaveAutoPlay={handleSaveAutoPlay}
        onDisableAutoPlay={handleDisableAutoPlay}
        balance={balance}
        minBet={minBet}
        maxBet={maxBet}
        notifications={notifications}
      />
    </div>
  );
};
