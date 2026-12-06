import React, { useMemo, useState } from 'react';
import { ref, set } from 'firebase/database';
import { ArrowLeft, Info, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { APPLE_MULTIPLIERS } from '../data/platformData';
import { rtdb } from '../lib/firebase';
import { playClickSound, playLoseSound, playWinSound } from '../utils/sound';
import {
  AppleTileSvg,
  BadAppleSvg,
  GoodAppleSvg,
  OrchardTreeBackdrop,
} from './GameVisuals';

const COLS = 5;
const ROWS = APPLE_MULTIPLIERS.length;

interface ActiveRound {
  bet: number;
  currentRow: number;
  layout: boolean[][];
  picks: number[];
}

interface FinishedRound {
  status: 'won' | 'lost';
  layout: boolean[][];
  picks: number[];
  win: number;
  bet: number;
  lostRow: number;
}

interface AlertDialogState {
  message: string;
  needsDeposit: boolean;
}

function generateAppleLayout(): boolean[][] {
  return APPLE_MULTIPLIERS.map((_, rowIdx) => {
    const goodCount = rowIdx < 4 ? 4 : rowIdx < 7 ? 3 : rowIdx < 9 ? 2 : 1;
    const row = Array.from({ length: COLS }, (_, i) => i < goodCount);
    for (let i = row.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [row[i], row[j]] = [row[j], row[i]];
    }
    return row;
  });
}

function syncAppleLiveRtdb(accountNumber: string | undefined, payload: Record<string, unknown>) {
  if (!accountNumber) return;
  set(ref(rtdb, `apple_live/${accountNumber}`), {
    ...payload,
    updatedAt: Date.now(),
  }).catch(() => {});
}

const MiniPredictionApple: React.FC<{ good: boolean }> = ({ good }) => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0" aria-hidden="true">
    <circle cx="12" cy="12" r="11" fill="#3B1908" stroke="#5C2D14" strokeWidth="1" />
    <path d="M12 6.2C12 4.4 13.3 3.1 14.8 2.6" stroke="#A16207" strokeWidth="1.4" strokeLinecap="round" />
    {good ? (
      <>
        <path d="M12.4 5C14.8 3.2 17.5 3.6 18 5.6C16.2 6.6 13.9 6.2 12.4 5Z" fill="#22C55E" />
        <path
          d="M12 7.2C9.6 5.8 5.6 7 5.6 12.2C5.6 16.8 8.8 20.2 11 20.2C11.6 20.2 11.8 19.8 12 19.8C12.2 19.8 12.4 20.2 13 20.2C15.2 20.2 18.4 16.8 18.4 12.2C18.4 7 14.4 5.8 12 7.2Z"
          fill="#EF4444"
        />
      </>
    ) : (
      <>
        <path d="M9.5 8.5C10.8 10.5 10.8 14.5 9.5 16.5H14.5C13.2 14.5 13.2 10.5 14.5 8.5H9.5Z" fill="#FEF3C7" />
        <path
          d="M12 7.2C9.8 6 7.4 6.8 7 9C8.4 8.9 9.8 9.3 10.8 8.9C11.5 8.6 12.5 8.6 13.2 8.9C14.2 9.3 15.6 8.9 17 9C16.6 6.8 14.2 6 12 7.2Z"
          fill="#B91C1C"
        />
        <path
          d="M7.2 15.8C7.9 18.4 9.8 19.6 11.1 19.6C11.6 19.6 11.8 19.2 12 19.2C12.2 19.2 12.4 19.6 12.9 19.6C14.2 19.6 16.1 18.4 16.8 15.8C15.4 16 14.2 15.6 13.1 15.8C12.4 16 11.6 16 10.9 15.8C9.8 15.6 8.6 16 7.2 15.8Z"
          fill="#B91C1C"
        />
      </>
    )}
  </svg>
);

export const ApplePage: React.FC = () => {
  const { user, settings, navigate, adjustBalance, showPredictions, toast } = useApp();

  const minBet = settings.minBet || 10;
  const maxBet = settings.maxBet || 5000;
  const minDeposit = settings.minDeposit || 350;

  const [betStr, setBetStr] = useState('10');
  const [round, setRound] = useState<ActiveRound | null>(null);
  const [finished, setFinished] = useState<FinishedRound | null>(null);
  const [revealing, setRevealing] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [alertDialog, setAlertDialog] = useState<AlertDialogState | null>(null);

  const parsedBet = parseFloat(betStr) || 0;
  const activeRow = round ? round.currentRow : finished ? -1 : 0;

  const currentWin = useMemo(() => {
    if (!round || round.currentRow === 0) return 0;
    return Math.round(round.bet * APPLE_MULTIPLIERS[round.currentRow - 1] * 100) / 100;
  }, [round]);

  const currentPrediction = useMemo(() => {
    if (!round) return null;
    const rowLayout = round.layout[round.currentRow];
    if (!rowLayout) return null;
    const safeCols: number[] = [];
    const losingCols: number[] = [];
    rowLayout.forEach((isGood, idx) => (isGood ? safeCols.push(idx) : losingCols.push(idx)));
    return {
      row: round.currentRow,
      multiplier: APPLE_MULTIPLIERS[round.currentRow],
      rowLayout,
      safeCols,
      losingCols,
    };
  }, [round]);

  function startRound() {
    if (revealing) return;
    const currentBalance = user?.balance ?? 0;
    if (currentBalance <= 0) {
      setAlertDialog({
        message: `رصيدك صفر! يرجى الإيداع أولاً (الحد الأدنى ${minDeposit} ج.م) للعب`,
        needsDeposit: true,
      });
      return;
    }
    if (parsedBet < minBet || parsedBet > maxBet) {
      toast.error(`الرهان من ${minBet} إلى ${maxBet} ج.م`);
      return;
    }
    if (currentBalance < parsedBet) {
      setAlertDialog({
        message: 'الرصيد غير كاف',
        needsDeposit: currentBalance < minBet,
      });
      return;
    }
    adjustBalance(-parsedBet);
    playClickSound();
    setFinished(null);
    setShowOverlay(false);
    const nextLayout = generateAppleLayout();
    setRound({
      bet: parsedBet,
      currentRow: 0,
      layout: nextLayout,
      picks: [],
    });
    syncAppleLiveRtdb(user?.account_number, {
      active: true,
      currentRow: 0,
      bet: parsedBet,
      layout: nextLayout,
      multipliers: APPLE_MULTIPLIERS,
    });
  }

  function pickCell(colIdx: number) {
    if (!round || revealing) return;
    setRevealing(true);
    playClickSound();

    const activeRowIdx = round.currentRow;
    let rowLayout = [...round.layout[activeRowIdx]];
    if (settings.appleRigMode === 'force_win') {
      rowLayout[colIdx] = true;
    } else if (settings.appleRigMode === 'force_loss') {
      rowLayout[colIdx] = false;
    }
    const nextLayout = round.layout.map((r, i) => (i === activeRowIdx ? rowLayout : r));
    const isGood = rowLayout[colIdx];
    const nextPicks = [...round.picks, colIdx];

    window.setTimeout(() => {
      setRevealing(false);
      if (isGood) {
        if (activeRowIdx === ROWS - 1) {
          const totalWin =
            Math.round(round.bet * APPLE_MULTIPLIERS[ROWS - 1] * 100) / 100;
          adjustBalance(totalWin);
          playWinSound();
          setFinished({
            status: 'won',
            layout: nextLayout,
            picks: nextPicks,
            win: totalWin,
            bet: round.bet,
            lostRow: -1,
          });
          setRound(null);
          setShowOverlay(true);
          syncAppleLiveRtdb(user?.account_number, {
            active: false,
            status: 'won',
            currentRow: activeRowIdx,
            bet: round.bet,
            layout: nextLayout,
          });
        } else {
          playWinSound();
          setRound({
            ...round,
            layout: nextLayout,
            currentRow: activeRowIdx + 1,
            picks: nextPicks,
          });
          syncAppleLiveRtdb(user?.account_number, {
            active: true,
            currentRow: activeRowIdx + 1,
            bet: round.bet,
            layout: nextLayout,
            multipliers: APPLE_MULTIPLIERS,
          });
        }
      } else {
        playLoseSound();
        setFinished({
          status: 'lost',
          layout: nextLayout,
          picks: nextPicks,
          win: 0,
          bet: round.bet,
          lostRow: activeRowIdx,
        });
        setRound(null);
        window.setTimeout(() => setShowOverlay(true), 450);
        syncAppleLiveRtdb(user?.account_number, {
          active: false,
          status: 'lost',
          currentRow: activeRowIdx,
          bet: round.bet,
          layout: nextLayout,
        });
      }
    }, 850);
  }

  function cashOut() {
    if (!round || round.currentRow < 1 || revealing) return;
    const winAmount =
      Math.round(round.bet * APPLE_MULTIPLIERS[round.currentRow - 1] * 100) / 100;
    adjustBalance(winAmount);
    playWinSound();
    toast.success(`تم تحصيل ${winAmount.toFixed(2)} ج.م`);
    setFinished({
      status: 'won',
      layout: round.layout,
      picks: round.picks,
      win: winAmount,
      bet: round.bet,
      lostRow: -1,
    });
    setRound(null);
    setShowOverlay(true);
    syncAppleLiveRtdb(user?.account_number, {
      active: false,
      status: 'won',
      currentRow: round.currentRow,
      bet: round.bet,
      layout: round.layout,
    });
  }

  return (
    <div
      className="relative h-dvh w-full overflow-hidden flex flex-col text-white"
      dir="ltr"
    >
      <OrchardTreeBackdrop />

      {/* Top Bar */}
      <div className="relative z-20 flex items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-0.5 shrink-0 w-full max-w-[440px] mx-auto">
        <button
          type="button"
          onClick={() => setRulesOpen(true)}
          className="p-1.5 text-white/90 hover:text-white"
          aria-label="شرح اللعبة"
        >
          <Info className="size-6" />
        </button>

        <div className="flex items-center gap-2 rounded-full bg-black/45 border border-white/10 pl-1.5 pr-3 py-1">
          <button
            type="button"
            onClick={() => navigate('deposit')}
            className="grid size-6 place-items-center rounded-full bg-[#22c55e] text-white"
            aria-label="إيداع"
          >
            <Plus className="size-4" strokeWidth={2.75} />
          </button>
          <span className="font-mono text-sm font-bold tabular-nums" dir="rtl">
            {(user?.balance ?? 0).toFixed(2)} ج.م
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate('lobby')}
          className="p-1.5 text-white/90 hover:text-white"
          aria-label="رجوع"
        >
          <ArrowLeft className="size-6 rotate-180" />
        </button>
      </div>

      <h1 className="relative z-20 shrink-0 text-center text-[15px] font-bold tracking-wide text-white/95 pb-1">
        تفاحة الحظ
      </h1>

      {/* Prediction Card matching 00:00 - 00:38 */}
      {showPredictions && (
        <div
          className="pointer-events-none absolute right-2.5 top-[58px] z-40 w-[158px] rounded-xl border border-amber-500/75 bg-[#46240c]/88 px-2.5 py-2 text-[10px] leading-tight text-amber-100 shadow-lg text-right"
          dir="rtl"
        >
          <p className="font-bold text-amber-300">توقعات الجولة</p>
          {currentPrediction ? (
            <>
              <p className="mt-0.5 font-semibold tabular-nums" dir="ltr">
                x{currentPrediction.multiplier.toFixed(2)} · الصف {currentPrediction.row + 1}
              </p>
              <div className="mt-1.5 flex items-center justify-between gap-1" dir="ltr">
                {currentPrediction.rowLayout.map((isGood, idx) => (
                  <MiniPredictionApple key={idx} good={isGood} />
                ))}
              </div>
              <p className="mt-1.5 text-amber-200/95">
                آمنة: {currentPrediction.safeCols.map((c) => c + 1).join(', ')}
              </p>
              <p className="text-amber-200/75">
                خاسرة: {currentPrediction.losingCols.map((c) => c + 1).join(', ')}
              </p>
            </>
          ) : (
            <p className="mt-0.5 text-amber-200/85">ابدأ جولة لعرض البيانات.</p>
          )}
        </div>
      )}

      {/* 10x5 Ascending Board matching video */}
      <div className="relative z-10 min-h-0 flex-1 overflow-hidden w-full max-w-[430px] mx-auto px-2.5 py-1">
        <div className="flex h-full flex-col-reverse justify-between gap-[3px]">
          {Array.from({ length: ROWS }).map((_, rowIdx) => {
            const isCurrent = rowIdx === activeRow;
            const isCleared = round ? rowIdx < activeRow : false;
            const isAllRevealed = !!finished;
            const dist = Math.max(0, rowIdx - (round ? activeRow : 0));
            const discOpacity = isAllRevealed || isCurrent || isCleared
              ? 1
              : dist === 1
                ? 0.88
                : dist === 2
                  ? 0.44
                  : dist === 3
                    ? 0.13
                    : 0;
            const blurPx = isAllRevealed || isCurrent || isCleared
              ? 0
              : dist === 1
                ? 0.35
                : dist === 2
                  ? 1.05
                  : dist === 3
                    ? 2.1
                    : 3;
            const multOpacity = isAllRevealed || isCurrent || isCleared
              ? 1
              : Math.max(0.55, 0.92 - dist * 0.05);

            return (
              <div
                key={rowIdx}
                className="relative flex min-h-0 flex-1 items-center justify-between gap-1.5"
              >
                {/* Magenta horizontal highlight line behind active row during live round */}
                {round && isCurrent && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 right-[60px] top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-fuchsia-500/45 via-fuchsia-400 to-fuchsia-500/45 shadow-[0_0_10px_rgba(232,121,249,0.9)]"
                  />
                )}

                <div className="flex flex-1 min-w-0 h-full items-center justify-around gap-1.5">
                  {Array.from({ length: COLS }).map((__, colIdx) => {
                    const pickedCol =
                      (finished ? finished.picks[rowIdx] : round?.picks[rowIdx]) === colIdx;
                    const revealedRow =
                      finished && (showOverlay || rowIdx === finished.lostRow)
                        ? finished.layout[rowIdx]
                        : null;
                    const cellStatus = revealedRow
                      ? revealedRow[colIdx]
                        ? 'good'
                        : 'bad'
                      : null;
                    const canPick = !!round && isCurrent && !revealing && !finished;

                    return (
                      <button
                        key={colIdx}
                        type="button"
                        disabled={!canPick}
                        onClick={() => pickCell(colIdx)}
                        aria-label={`اختر ${colIdx + 1}`}
                        className={`relative z-10 aspect-square h-full max-h-[52px] w-auto shrink-0 rounded-full transition-all duration-300 ${
                          canPick ? 'cursor-pointer hover:scale-[1.05] active:scale-95' : ''
                        }`}
                        style={{
                          opacity: discOpacity,
                          filter: blurPx > 0 ? `blur(${blurPx}px)` : undefined,
                        }}
                      >
                        {cellStatus === 'good' ? (
                          <GoodAppleSvg className="size-full" />
                        ) : cellStatus === 'bad' ? (
                          <BadAppleSvg className="size-full" />
                        ) : !cellStatus && isCleared && pickedCol ? (
                          <GoodAppleSvg className="size-full" />
                        ) : (
                          <AppleTileSvg active={isCurrent} className="size-full" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div
                  className={`relative z-10 grid h-[76%] max-h-[34px] w-[58px] shrink-0 place-items-center rounded-md text-[12px] font-bold tabular-nums transition-colors ${
                    isCurrent
                      ? 'bg-[#22c55e] text-white shadow-sm'
                      : 'text-white/85'
                  }`}
                  style={{ opacity: multOpacity }}
                >
                  x{APPLE_MULTIPLIERS[rowIdx].toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="relative z-40 space-y-2.5 px-4 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))] shrink-0 w-full max-w-[440px] mx-auto">
        {round ? (
          <>
            <div
              className="rounded-xl bg-black/55 py-3 text-center text-base font-bold text-white tabular-nums"
              dir="rtl"
            >
              الأرباح الحالية: {currentWin.toFixed(2)} ج.م
            </div>
            <button
              type="button"
              onClick={cashOut}
              disabled={round.currentRow < 1 || revealing}
              className="w-full rounded-xl bg-[#008cff] py-3.5 text-lg font-bold text-white disabled:opacity-45 transition-opacity"
            >
              تحصيل الأرباح
            </button>
          </>
        ) : finished ? (
          <>
            <button
              type="button"
              onClick={startRound}
              className="w-full rounded-xl bg-[#008cff] py-3.5 text-lg font-bold text-white tabular-nums"
              dir="rtl"
            >
              العب مجددًا؟ ({parsedBet.toFixed(2)} ج.م)
            </button>
            <button
              type="button"
              onClick={() => {
                setFinished(null);
                setShowOverlay(false);
              }}
              className="w-full rounded-xl border-2 border-white/85 bg-black/35 py-3 text-lg font-bold text-white"
            >
              تغيير الرهان
            </button>
          </>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-2">
              <BetQuickBtn
                label="الأقصى"
                onClick={() => {
                  const bal = Math.floor(user?.balance ?? 0);
                  if (bal <= 0) {
                    setAlertDialog({
                      message: `رصيدك صفر! يرجى الإيداع أولاً (الحد الأدنى ${minDeposit} ج.م) للعب`,
                      needsDeposit: true,
                    });
                    return;
                  }
                  if (bal < minBet) {
                    setAlertDialog({
                      message: 'الرصيد غير كاف',
                      needsDeposit: true,
                    });
                    return;
                  }
                  setBetStr(String(Math.min(maxBet, bal)));
                }}
              />
              <BetQuickBtn
                label="÷2"
                onClick={() =>
                  setBetStr(String(Math.max(minBet, Math.round((parsedBet / 2) * 100) / 100)))
                }
              />
              <BetQuickBtn
                label="×2"
                onClick={() => setBetStr(String(Math.min(maxBet, parsedBet * 2 || minBet)))}
              />
              <BetQuickBtn label="الأدنى" onClick={() => setBetStr(String(minBet))} />
            </div>

            <div className="flex items-stretch gap-3">
              <button
                type="button"
                onClick={startRound}
                className="w-[44%] rounded-xl bg-[#008cff] py-3.5 text-lg font-bold text-white shrink-0 hover:brightness-105 active:scale-[0.98] transition"
              >
                العب
              </button>
              <div
                className="flex-1 rounded-xl bg-black/45 px-3.5 py-2 flex flex-col justify-center text-right"
                dir="rtl"
              >
                <input
                  value={betStr}
                  onChange={(e) => setBetStr(e.target.value.replace(/[^\d.]/g, ''))}
                  inputMode="decimal"
                  className="w-full border-b border-white/35 bg-transparent pb-1 text-base font-bold text-white outline-none tabular-nums"
                />
                <p className="mt-1 text-[11px] text-white/70">من {minBet} ج.م إلى {maxBet} ج.م</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Revealing Spinner matching 00:09 */}
      {revealing && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/45 pointer-events-none">
          <span className="size-9 animate-spin rounded-full border-[3px] border-white/15 border-t-sky-400" />
        </div>
      )}

      {/* Win/Loss Overlay matching 00:37 */}
      {finished && showOverlay && (
        <div
          onClick={() => setShowOverlay(false)}
          className="fixed inset-0 z-30 grid place-items-center bg-black/45 cursor-pointer"
        >
          <div className="text-center px-4" dir="rtl">
            {finished.status === 'won' ? (
              <>
                <p className="text-4xl font-extrabold text-[#9ae62e] drop-shadow">ربحت!</p>
                <p className="mt-2 text-lg font-bold text-white tabular-nums drop-shadow">
                  أرباحك: {finished.win.toFixed(2)} ج.م
                </p>
              </>
            ) : (
              <>
                <p className="text-3xl font-extrabold text-white drop-shadow">
                  حظ أوفر المرة القادمة
                </p>
                <p className="mt-2 text-lg text-white/90 drop-shadow">حاول مجددًا</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Message Alert Dialog matching 00:03 */}
      {alertDialog && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-5"
          onClick={() => setAlertDialog(null)}
        >
          <div
            className="w-full max-w-sm rounded-sm bg-white p-5 text-[#1b3a53] shadow-2xl"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3">
              <h2 className="text-base font-bold text-[#1b3a53]">رسالة</h2>
              <button
                type="button"
                onClick={() => setAlertDialog(null)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="إغلاق"
              >
                <X className="size-5" />
              </button>
            </div>
            <p className="pb-5 text-sm font-medium text-[#334155] leading-relaxed">
              {alertDialog.message}
            </p>
            <div className="space-y-2">
              {alertDialog.needsDeposit && (
                <button
                  type="button"
                  onClick={() => {
                    setAlertDialog(null);
                    navigate('deposit');
                  }}
                  className="w-full rounded-sm bg-[#2f6b34] py-3 text-base font-bold text-white hover:bg-[#27592b] transition-colors"
                >
                  إيداع الآن (الحد الأدنى {minDeposit} ج.م)
                </button>
              )}
              <button
                type="button"
                onClick={() => setAlertDialog(null)}
                className={`w-full rounded-sm py-3 text-base font-bold transition-colors ${
                  alertDialog.needsDeposit
                    ? 'bg-slate-200 text-[#1b3a53] hover:bg-slate-300'
                    : 'bg-[#2f6b34] text-white hover:bg-[#27592b]'
                }`}
              >
                موافق
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rules Modal */}
      {rulesOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setRulesOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#0d2618] border border-white/15 p-5 space-y-3 text-right text-white"
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <h2 className="font-bold text-base">كيفية لعب تفاحة الحظ</h2>
              <button type="button" onClick={() => setRulesOpen(false)} aria-label="إغلاق">
                <X size={20} className="text-white/60" />
              </button>
            </div>
            <ul className="space-y-2 text-xs text-white/85 leading-relaxed list-disc pr-4">
              <li>حدد قيمة الرهان واضغط "العب" لفتح الصف الأول.</li>
              <li>اختر تفاحة واحدة في كل صف للصعود نحو مضاعف أعلى حتى x349.68.</li>
              <li>إذا اخترت تفاحة سليمة يرتفع ربحك ويمكنك "تحصيل الأرباح" في أي لحظة.</li>
              <li>إذا ظهرت التفاحة المأكولة تنتهي الجولة.</li>
            </ul>
            <button
              type="button"
              onClick={() => setRulesOpen(false)}
              className="w-full rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground"
            >
              ابدأ اللعب
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const BetQuickBtn: React.FC<{ label: string; onClick: () => void }> = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded-xl bg-[#008cff] py-3 text-sm font-bold text-white hover:brightness-105 active:scale-[0.98] transition"
  >
    {label}
  </button>
);
