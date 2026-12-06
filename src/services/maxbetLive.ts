export const MAXBET_WAITING_SEC = 7;
export const MAXBET_WAITING_MS = MAXBET_WAITING_SEC * 1000;
export const MAXBET_GROWTH_K = 0.118;

export function multiplierAtFlightSec(sec: number): number {
  if (!Number.isFinite(sec) || sec <= 0) return 1.0;
  return Math.exp(MAXBET_GROWTH_K * sec);
}

export function flightSecForMultiplier(mult: number): number {
  if (!Number.isFinite(mult) || mult <= 1) return 0;
  return Math.log(mult) / MAXBET_GROWTH_K;
}

export function floorMultiplier(val: number): number {
  return Math.floor(val * 100) / 100;
}
