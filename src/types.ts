export type RouteView =
  | 'lobby'
  | 'auth'
  | 'crash'
  | 'apple'
  | 'deposit'
  | 'withdraw'
  | 'quick-game';

export type PaymentCategory = 'recommended' | 'bank';

export interface PaymentMethod {
  id: string;
  key: string;
  label: string;
  wallet_value: string;
  category: PaymentCategory;
  allow_deposit: boolean;
  allow_withdraw: boolean;
  min_deposit: number;
  min_withdraw: number;
  accentColor: string;
}

export interface GameItem {
  id: string;
  title: string;
  image?: string;
  best?: boolean;
  playable: boolean;
  tag?: string;
}

export interface UserProfile {
  id: string;
  account_number: string;
  username: string;
  password?: string;
  email?: string;
  phone?: string;
  country: string;
  currency: string;
  balance: number;
  isAdmin: boolean;
  isBanned?: boolean;
  bonusType?: string;
  created_at?: string;
  last_active_at?: string;
  total_deposited?: number;
  total_withdrawn?: number;
}

export interface DepositRequest {
  id: string;
  user_id: string;
  account_number?: string;
  username?: string;
  methodKey: string;
  methodLabel: string;
  amount: number;
  sender_wallet: string;
  proofName?: string;
  proofPreview?: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reviewed_at?: string;
}

export interface WithdrawalRequest {
  id: string;
  user_id: string;
  account_number?: string;
  username?: string;
  methodLabel: string;
  amount: number;
  wallet_number: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reviewed_at?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  kind: 'info' | 'success' | 'warning';
  read_at: string | null;
  created_at: string;
}

export interface PlatformSettings {
  platformName: string;
  minDeposit: number;
  maxDeposit: number;
  minBet: number;
  maxBet: number;
  minDepositForWithdraw: number;
  showPredictions: boolean;
  crashNextPoint: number | null;
  appleRigMode: 'fair' | 'force_win' | 'force_loss';
  maintenanceMode: boolean;
  announcement: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}
