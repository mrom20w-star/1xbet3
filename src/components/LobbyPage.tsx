import React, { useMemo, useState } from 'react';
import {
  ArrowDownToLine,
  Bell,
  Dices,
  Gift,
  LogOut,
  Plus,
  SlidersHorizontal,
  Star,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GAME_CATEGORIES, GAMES_CATALOG, formatMoney } from '../data/platformData';
import { GameItem } from '../types';
import { SiteLogo } from './SiteLogo';
import { AcesCoverArt } from './GameVisuals';
import { PWAInstallButton } from './PWAInstallButton';

type BottomTab = 'games' | 'bonuses' | 'cashback' | 'favorites';

export const LobbyPage: React.FC = () => {
  const {
    user,
    navigate,
    favorites,
    toggleFavorite,
    notifications,
    markAllNotificationsRead,
    settings,
    logout,
  } = useApp();

  const [category, setCategory] = useState<(typeof GAME_CATEGORIES)[number]>('الكل');
  const [activeTab, setActiveTab] = useState<BottomTab>('games');
  const [notifOpen, setNotifOpen] = useState(false);
  const [filterMode, setFilterMode] = useState<'default' | 'playable'>('default');
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read_at).length,
    [notifications]
  );

  const visibleGames = useMemo(() => {
    let list = GAMES_CATALOG;
    if (activeTab === 'favorites') {
      list = list.filter((g) => favorites.includes(g.id));
    } else if (category === 'الأفضل') {
      list = list.filter((g) => g.best);
    } else if (category === 'لك') {
      list = list.filter((g) => g.tag);
    } else if (category === 'اليانصيب') {
      list = [];
    }
    if (filterMode === 'playable') {
      list = list.filter((g) => g.playable);
    }
    return list;
  }, [activeTab, category, favorites, filterMode]);

  function openNotifications() {
    setNotifOpen(true);
    if (unreadCount > 0) {
      markAllNotificationsRead();
    }
  }

  function handleOpenGame(game: GameItem) {
    if (game.id === 'crash') {
      navigate('crash');
    } else if (game.id === 'apple') {
      navigate('apple');
    } else {
      navigate('quick-game', game.id);
    }
  }

  return (
    <div className="min-h-dvh w-full bg-muted/60 pb-24">
      {/* Header */}
      <header className="bg-card px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-4 border-b border-border/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={openNotifications}
              className="relative p-2.5 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
              aria-label="الإشعارات"
            >
              <Bell size={18} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold grid place-items-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={logout}
              className="p-2.5 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary/80 transition-colors"
              aria-label="تسجيل الخروج"
              title="تسجيل الخروج"
            >
              <LogOut size={18} />
            </button>
          </div>

          <SiteLogo name={settings.platformName} className="h-9 w-24 shrink-0" />

          <div className="flex items-center gap-2 min-w-0">
            <PWAInstallButton />
            <div className="hidden sm:flex flex-col items-end leading-tight max-w-[110px]">
              <span className="text-[11px] font-semibold text-foreground truncate w-full text-left">
                {user?.username || `#${user?.account_number?.slice(-4)}`}
              </span>
              <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                #{user?.account_number?.slice(-4)}
              </span>
            </div>
          </div>
        </div>

        <h1 className="text-center text-lg font-semibold mt-3 text-foreground">الألعاب السريعة</h1>

        {settings.announcement && (
          <div className="mt-2 rounded-xl bg-amber-500/15 border border-amber-500/30 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-300 text-center">
            {settings.announcement}
          </div>
        )}

        {/* Wallet & Deposit Row */}
        <div className="flex items-center gap-3 mt-3">
          <div className="flex-1 flex items-center gap-2 bg-muted rounded-xl px-3 py-3 min-w-0">
            <span className="grid place-items-center h-7 w-7 rounded-md bg-primary/10 text-primary shrink-0">
              <Wallet size={16} />
            </span>
            <span className="w-px h-5 bg-border shrink-0" />
            <span className="font-semibold text-sm tabular-nums truncate">
              {formatMoney(user?.balance ?? 0)} ج.م
            </span>
            <button
              type="button"
              onClick={() => navigate('withdraw')}
              className="ms-auto text-muted-foreground hover:text-foreground p-1 transition-colors shrink-0"
              aria-label="سحب"
              title="سحب الأموال"
            >
              <ArrowDownToLine size={18} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate('deposit')}
            className="flex items-center gap-2 rounded-xl bg-primary text-primary-foreground font-semibold px-5 py-3 shadow-sm hover:opacity-95 active:scale-[0.98] transition whitespace-nowrap shrink-0"
          >
            <Plus size={18} />
            إيداع
          </button>
        </div>
      </header>

      {/* Main Content */}
      {activeTab === 'games' || activeTab === 'favorites' ? (
        <>
          {activeTab === 'games' && (
            <div className="flex gap-2 overflow-x-auto px-4 py-4 no-scrollbar">
              <button
                type="button"
                onClick={() =>
                  setFilterMode((prev) => (prev === 'default' ? 'playable' : 'default'))
                }
                className={`shrink-0 flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium shadow-sm whitespace-nowrap transition-colors ${
                  filterMode === 'playable'
                    ? 'bg-secondary text-secondary-foreground ring-1 ring-primary/40'
                    : 'bg-card text-foreground'
                }`}
              >
                <SlidersHorizontal size={16} className="text-primary" />
                تصفية
              </button>

              {GAME_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-medium shadow-sm whitespace-nowrap transition-colors ${
                    category === cat
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card text-foreground hover:bg-card/80'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {activeTab === 'favorites' && (
            <div className="px-4 pt-4 pb-2 flex items-center justify-between">
              <h2 className="text-base font-bold text-foreground">الألعاب المفضلة</h2>
              <span className="text-xs text-muted-foreground tabular-nums">
                {visibleGames.length} لعبة
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 px-4 pt-2">
            {visibleGames.map((game) => {
              const isFav = favorites.includes(game.id);
              const tagPrefix = game.tag ? game.tag.replace(/X.*/, '') : '';
              const tagMult = game.tag ? game.tag.match(/X.*/)?.[0] : '';

              return (
                <div
                  key={game.id}
                  className="rounded-2xl bg-card overflow-hidden shadow-sm border border-border/40 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => handleOpenGame(game)}
                    className="relative block w-full group text-left"
                  >
                    {game.image && !imgErrors[game.id] ? (
                      <img
                        src={game.image}
                        alt={game.title}
                        referrerPolicy="no-referrer"
                        onError={() => setImgErrors((prev) => ({ ...prev, [game.id]: true }))}
                        className="w-full h-36 object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        loading="lazy"
                      />
                    ) : game.id === 'aces' ? (
                      <AcesCoverArt className="w-full h-36 group-hover:scale-[1.03] transition-transform duration-200" />
                    ) : (
                      <div className="w-full h-36 bg-gradient-to-br from-[#09203f] to-[#0095ff]/70 flex items-center justify-center">
                        <Dices className="size-10 text-white/80" />
                      </div>
                    )}

                    {game.best && (
                      <span className="absolute top-0 left-0 rounded-br-xl bg-primary text-primary-foreground text-[10px] font-bold px-2.5 py-1">
                        الأفضل
                      </span>
                    )}

                    {game.id === 'crash' && (
                      <span
                        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
                        aria-hidden="true"
                      >
                        <span className="text-2xl font-black tracking-wider text-red-500 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                          CRASH
                        </span>
                      </span>
                    )}

                    {game.tag && (
                      <span className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent text-white text-xs font-medium px-2.5 py-1.5 text-left" dir="rtl">
                        {tagPrefix}
                        <span className="text-primary font-bold" dir="ltr">
                          {tagMult}
                        </span>
                      </span>
                    )}
                  </button>

                  <div className="flex items-center justify-between gap-2 px-3 py-3 mt-auto">
                    <button
                      type="button"
                      onClick={() => handleOpenGame(game)}
                      className="text-sm font-semibold leading-tight line-clamp-2 text-right hover:text-primary transition-colors"
                    >
                      {game.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(game.id)}
                      aria-label="المفضلة"
                      className="p-1 shrink-0"
                    >
                      <Star
                        size={20}
                        className="text-primary transition-transform active:scale-90"
                        fill={isFav ? 'currentColor' : 'none'}
                      />
                    </button>
                  </div>
                </div>
              );
            })}

            {visibleGames.length === 0 && (
              <div className="col-span-2 sm:col-span-3 text-center py-12 space-y-3">
                <p className="text-sm text-muted-foreground">لا توجد ألعاب هنا حالياً</p>
                {activeTab === 'games' && category !== 'الكل' && (
                  <button
                    type="button"
                    onClick={() => setCategory('الكل')}
                    className="rounded-xl bg-primary text-primary-foreground px-4 py-2 text-xs font-semibold"
                  >
                    عرض كل الألعاب
                  </button>
                )}
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="px-4 pt-6 space-y-3">
          <div className="rounded-2xl bg-card p-5 shadow-sm text-center space-y-3 border border-border/50">
            <span className="inline-grid place-items-center h-12 w-12 rounded-full bg-primary/10 text-primary mx-auto">
              {activeTab === 'bonuses' ? <Gift size={22} /> : <Wallet size={22} />}
            </span>
            <h2 className="font-bold text-base">
              {activeTab === 'bonuses' ? 'البونصات' : 'الكاش باك'}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {activeTab === 'bonuses'
                ? `لا توجد بونصات مجانية حالياً. اشحن رصيدك (الحد الأدنى ${settings.minDeposit} ج.م) لتفعيل عروض الإيداع.`
                : 'الكاش باك يُحتسب أسبوعياً على إجمالي نشاطك في ألعاب الطائرة وتفاحة الحظ.'}
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('deposit')}
                className="rounded-full bg-primary text-primary-foreground text-sm font-semibold px-6 py-2.5"
              >
                إيداع
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 max-w-md sm:max-w-lg lg:max-w-2xl mx-auto bg-card/95 backdrop-blur-md border-t border-border grid grid-cols-5 py-2 z-30">
        <NavTabButton
          active={activeTab === 'games'}
          onClick={() => setActiveTab('games')}
          label="كل الألعاب"
          icon={<Dices size={21} />}
        />
        <NavTabButton
          active={activeTab === 'bonuses'}
          onClick={() => setActiveTab('bonuses')}
          label="البونصات"
          icon={<Gift size={21} />}
        />
        <NavTabButton
          active={activeTab === 'cashback'}
          onClick={() => setActiveTab('cashback')}
          label="الكاش باك"
          icon={<Wallet size={21} />}
        />
        <NavTabButton
          active={false}
          onClick={() => navigate('withdraw')}
          label="سحب"
          icon={<ArrowDownToLine size={21} />}
        />
        <NavTabButton
          active={activeTab === 'favorites'}
          onClick={() => setActiveTab('favorites')}
          label="المفضلة"
          icon={<Star size={21} />}
        />
      </nav>

      {/* Notifications Sheet */}
      {notifOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center"
          onClick={() => setNotifOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-card rounded-t-2xl sm:rounded-2xl max-h-[80vh] overflow-y-auto"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border sticky top-0 bg-card">
              <h2 className="font-bold">الإشعارات</h2>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                aria-label="إغلاق"
                className="p-1 text-muted-foreground hover:text-foreground"
              >
                <X size={20} />
              </button>
            </div>
            <div className="divide-y divide-border">
              {notifications.length === 0 && (
                <p className="p-6 text-center text-sm text-muted-foreground">لا توجد إشعارات</p>
              )}
              {notifications.map((n) => (
                <div key={n.id} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm">{n.title}</span>
                    <span className="text-[10px] text-muted-foreground tabular-nums">
                      {new Date(n.created_at).toLocaleString('ar-EG', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  {n.body && (
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{n.body}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const NavTabButton: React.FC<{
  active: boolean;
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
}> = ({ active, onClick, label, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium py-1 transition-colors whitespace-nowrap ${
      active ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);
