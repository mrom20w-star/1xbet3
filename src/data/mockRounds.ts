import { HistoryRound, LiveBetRow } from '../types/crash';

export const MAX_CRASH_POINT = 35;
export const PRESET_STAKES = [10, 50, 100, 400, 1000, 5000] as const;

function seededRandom(seed: number): () => number {
  let a = (Math.floor(seed) ^ 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateCrashPoint(roundSeed?: number): number {
  const rand =
    roundSeed !== undefined ? seededRandom(roundSeed * 977 + 31) : Math.random;
  if (roundSeed !== undefined) rand();
  const r = rand();
  if (r < 0.05) return 1.0;
  const raw = 0.96 / Math.max(0.025, 1 - r);
  const clamped = Math.min(MAX_CRASH_POINT, Math.max(1.02, raw));
  return Math.floor(clamped * 100) / 100;
}

const STAKE_CHOICES = [
  17.56, 20, 32, 37.93, 41.36, 50, 51.7, 56.89, 70.54, 97.9, 100, 189.63,
  373.4, 465.44, 516.97, 848.35, 971.2, 4855.99,
];

export function generateSimulatedBets(roundNumber: number): {
  rows: LiveBetRow[];
  totalBetsCount: number;
  baseTotalPool: number;
} {
  const rand = seededRandom(roundNumber * 7919 + 104729);
  const rowCount = 46;
  const rows: LiveBetRow[] = [];

  for (let i = 0; i < rowCount; i++) {
    const prefix = 10 + Math.floor(rand() * 89);
    const username = `${prefix}*******`;
    const stake = STAKE_CHOICES[Math.floor(rand() * STAKE_CHOICES.length)];
    const targetRaw = 1.12 + Math.pow(rand(), 1.9) * 8.5;
    const targetCashout = Math.floor(targetRaw * 100) / 100;

    rows.push({
      id: `sim-${roundNumber}-${i}`,
      username,
      stake,
      targetCashout,
      cashedOutAt: null,
      payout: 0,
      status: 'active',
    });
  }

  // Sort highest stakes near top just like the reference live table
  rows.sort((a, b) => b.stake - a.stake);

  const extraPlayers = 120 + Math.floor(rand() * 140);
  const avgExtraStake = 120 + Math.floor(rand() * 90);
  const visibleSum = rows.reduce((acc, r) => acc + r.stake, 0);
  const baseTotalPool = Number(
    (visibleSum + extraPlayers * avgExtraStake).toFixed(2)
  );

  return {
    rows,
    totalBetsCount: rowCount + extraPlayers,
    baseTotalPool,
  };
}

export const INITIAL_HISTORY_ROUNDS: HistoryRound[] = [];
