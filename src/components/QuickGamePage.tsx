import React, { useState } from 'react';
import { ArrowRight, Crown, Gem, Plus, Spade, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GAMES_CATALOG, formatMoney } from '../data/platformData';
import { playClickSound, playLoseSound, playWinSound } from '../utils/sound';

export const QuickGamePage: React.FC = () => {
  const { user, quickGameId, settings, navigate, adjustBalance, toast } = useApp();
  const game = GAMES_CATALOG.find((g) => g.id === quickGameId) ?? GAMES_CATALOG[2];

  const minBet = settings.minBet || 10;
  const maxBet = settings.maxBet || 5000;
  const [betStr, setBetStr] = useState('50');
  const [selectedChoice, setSelectedChoice] = useState<string>('A');
  const [resultText, setResultText] = useState<string | null>(null);
  const [wonLast, setWonLast] = useState<boolean | null>(null);
  const [spinning, setSpinning] = useState(false);

  const bet = parseFloat(betStr) || 0;

  const choicesByGame: Record<
    string,
    { label: string; mult: number; key: string; winChance: number }[]
  > = {
    gems: [
      { key: 'A', label: 'ياقوت أحمر', mult: 2.2, winChance: 0.44 },
      { key: 'B', label: 'زمرد أخضر', mult: 4.5, winChance: 0.21 },
      { key: 'C', label: 'تاج الماس', mult: 10, winChance: 0.09 },
    ],
    royal: [
      { key: 'A', label: 'أعلى من 7', mult: 1.95, winChance: 0.48 },
      { key: 'B', label: 'أقل من 7', mult: 1.95, winChance: 0.48 },
      { key: 'C', label: 'الرقم الملكي 7', mult: 12, winChance: 0.08 },
    ],
    mundial: [
      { key: 'A', label: 'تسديدة الزاوية', mult: 2.4, winChance: 0.4 },
      { key: 'B', label: 'مقصية ذهبية', mult: 6.5, winChance: 0.14 },
      { key: 'C', label: 'كأس البطولة', mult: 57, winChance: 0.02 },
    ],
    aces: [
      { key: 'A', label: 'آص بستوني ♠', mult: 1.95, winChance: 0.48 },
      { key: 'B', label: 'آص كبة ♥', mult: 2.6, winChance: 0.36 },
      { key: 'C', label: 'الأصوص الأربعة', mult: 3.94, winChance: 0.24 },
    ],
  };

  const options = choicesByGame[game.id] ?? choicesByGame.gems;
  const activeOpt = options.find((o) => o.key === selectedChoice) ?? options[0];

  function playRound() {
    if (spinning) return;
    const currentBalance = user?.balance ?? 0;
    if (currentBalance <= 0) {
      toast.error(`رصيدك صفر! يرجى الإيداع أولاً (الحد الأدنى ${settings.minDeposit} ج.م)`);
      return;
    }
    if (bet < minBet || bet > maxBet) {
      toast.error(`الرهان من ${minBet} إلى ${maxBet} ج.م`);
      return;
    }
    if (currentBalance < bet) {
      toast.error('الرصيد غير كافٍ، يرجى الإيداع أولاً');
      return;
    }

    adjustBalance(-bet);
    playClickSound();
    setSpinning(true);
    setResultText(null);
    setWonLast(null);

    window.setTimeout(() => {
      setSpinning(false);
      const isWin = Math.random() < activeOpt.winChance;
      if (isWin) {
        const winAmt = Math.round(bet * activeOpt.mult * 100) / 100;
        adjustBalance(winAmt);
        playWinSound();
        setWonLast(true);
        setResultText(`مبروك! ربحت ${formatMoney(winAmt)} ج.م (x${activeOpt.mult})`);
      } else {
        playLoseSound();
        setWonLast(false);
        setResultText('لم يحالفك الحظ هذه المرة — جرّب مرة أخرى');
      }
    }, 550);
  }

  const icon =
    game.id === 'gems' ? (
      <Gem className="size-12 text-sky-400" />
    ) : game.id === 'royal' ? (
      <Crown className="size-12 text-amber-400" />
    ) : game.id === 'mundial' ? (
      <Trophy className="size-12 text-emerald-400" />
    ) : (
      <Spade className="size-12 text-sky-400" />
    );

  return (
    <div
      className="min-h-dvh w-full bg-[#0c1629] text-white pb-[max(2.5rem,env(safe-area-inset-bottom))] flex flex-col"
      dir="rtl"
    >
      <header className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-4 border-b border-white/10">
        <button
          type="button"
          onClick={() => navigate('lobby')}
          className="p-2 rounded-full bg-white/10 text-white"
          aria-label="رجوع"
        >
          <ArrowRight size={20} />
        </button>

        <h1 className="text-base font-bold">{game.title}</h1>

        <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5">
          <span className="font-mono text-xs font-bold tabular-nums">
            {formatMoney(user?.balance ?? 0)} ج.م
          </span>
          <button
            type="button"
            onClick={() => navigate('deposit')}
            className="grid size-5 place-items-center rounded-full bg-emerald-500 text-white"
            aria-label="إيداع"
          >
            <Plus size={14} />
          </button>
        </div>
      </header>

      <div className="flex-1 px-4 py-6 space-y-5 flex flex-col justify-between">
        <div className="rounded-2xl bg-gradient-to-b from-[#162744] to-[#0f1c33] border border-white/10 p-6 text-center space-y-4">
          <div className="mx-auto size-20 rounded-2xl bg-white/5 border border-white/10 grid place-items-center">
            {spinning ? (
              <span className="size-9 animate-spin rounded-full border-2 border-white/20 border-t-sky-400" />
            ) : (
              icon
            )}
          </div>
          <p className="text-sm text-white/75">{game.tag ?? 'اختر هدفك واضغط العب'}</p>
          {resultText && (
            <div
              className={`rounded-xl px-4 py-3 text-sm font-bold ${
                wonLast
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                  : 'bg-red-500/20 text-red-300 border border-red-400/30'
              }`}
            >
              {resultText}
            </div>
          )}
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold text-white/70">اختر المضاعف:</p>
          <div className="grid grid-cols-3 gap-2">
            {options.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSelectedChoice(opt.key)}
                className={`rounded-xl p-3 text-center border transition ${
                  selectedChoice === opt.key
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-white/5 text-white border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="text-xs font-bold">{opt.label}</div>
                <div className="mt-1 font-mono text-sm font-extrabold tabular-nums">
                  x{opt.mult}
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-2 pt-2">
            {[20, 50, 100, 500].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setBetStr(String(v))}
                className="rounded-lg bg-white/10 py-2 text-xs font-bold tabular-nums hover:bg-white/15"
              >
                {v} ج.م
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <input
              type="number"
              value={betStr}
              onChange={(e) => setBetStr(e.target.value)}
              min={10}
              max={5000}
              className="w-32 rounded-xl bg-white text-slate-900 font-bold text-center py-3.5 text-base tabular-nums outline-none"
            />
            <button
              type="button"
              onClick={playRound}
              disabled={spinning}
              className="flex-1 rounded-xl bg-primary py-3.5 text-base font-bold text-primary-foreground disabled:opacity-60"
            >
              {spinning ? 'جاري السحب...' : 'العب الآن'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
