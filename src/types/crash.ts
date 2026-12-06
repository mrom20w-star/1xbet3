export type GamePhase = 'waiting' | 'flight' | 'crashed';

export type BetSlotId = 0 | 1 | 2;

export type StopAction = 'continue' | 'stop';

export interface AutoPlayConfig {
  enabled: boolean;
  baseStake: number;
  autoCashout: number;
  roundsRemaining: number | null;
  onWin: StopAction;
  onLoss: StopAction;
}

export interface ActiveBetState {
  stake: number;
  cashedOutAt: number | null;
  payout: number;
}

export interface BetSlotState {
  id: BetSlotId;
  inputValue: string;
  activeBet: ActiveBetState | null;
  queuedBet: number | null;
  autoConfig: AutoPlayConfig;
}

export interface LiveBetRow {
  id: string;
  username: string;
  stake: number;
  targetCashout: number;
  cashedOutAt: number | null;
  payout: number;
  isMe?: boolean;
  status: 'active' | 'win' | 'loss';
}

export interface HistoryRound {
  id: string;
  roundNumber: number;
  crashPoint: number;
  stake: number;
  cashoutAt: number | null;
  payout: number;
  timestamp: string;
}

export interface BetNoticeToast {
  id: number;
  type: 'success' | 'error';
  text: string;
}

export interface SceneResultBanner {
  id: number;
  type: 'win' | 'loss';
  text: string;
}

export type ActiveSheet =
  | { type: 'terms' }
  | { type: 'history' }
  | { type: 'auto'; slotId: BetSlotId }
  | { type: 'notifications' }
  | null;
