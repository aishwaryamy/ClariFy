export type Bill = {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
};

export type Goal = {
  id: string;
  name: string;
  monthlyAmount: number;
};

export type ConnectionProvider = 'plaid' | 'financekit';

export type SyncConnection = {
  id: string;
  provider: ConnectionProvider;
  label: string;
  status: 'not_connected' | 'ready' | 'needs_backend';
  lastSyncAt?: string;
  note: string;
};

export type SyncedAccount = {
  id: string;
  provider: ConnectionProvider;
  institutionName: string;
  accountName: string;
  mask: string;
  type: 'checking' | 'savings' | 'credit' | 'wallet';
  balance: number;
};

export type Profile = {
  monthlyIncome: string;
  currentBalance: string;
  buffer: string;
  nextPaycheck: string;
  isOnboarded: boolean;
};

export type FinanceState = {
  profile: Profile;
  bills: Bill[];
  goals: Goal[];
  syncConnections: SyncConnection[];
  syncedAccounts: SyncedAccount[];
};

export type FinanceSummary = {
  daysToPaycheck: number;
  reservedForBills: number;
  reservedForGoals: number;
  safePool: number;
  safeToSpend: number;
  weeklyBurn: number;
};
