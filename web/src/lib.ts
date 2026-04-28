import { Bill, FinanceState, FinanceSummary, Goal, SyncConnection, SyncedAccount } from './types';

export const integrationConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
  plaidPublicEnv: import.meta.env.VITE_PLAID_ENV ?? '',
};

export const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const today = new Date();
const nextPaycheckSeed = offsetDate(today, 12);
const storageKey = 'daily-money-clarity-web-state';

export const seedBills: Bill[] = [
  { id: 'rent', name: 'Rent', amount: 1450, dueDate: formatDate(offsetDate(today, 3)) },
  { id: 'wifi', name: 'Wi-Fi', amount: 65, dueDate: formatDate(offsetDate(today, 7)) },
  { id: 'gym', name: 'Gym', amount: 29, dueDate: formatDate(offsetDate(today, 10)) },
];

export const seedGoals: Goal[] = [
  { id: 'emergency', name: 'Emergency Fund', monthlyAmount: 250 },
  { id: 'travel', name: 'Travel', monthlyAmount: 80 },
];

export const seedConnections: SyncConnection[] = [
  {
    id: 'plaid-primary',
    provider: 'plaid',
    label: 'Bank accounts',
    status: 'ready',
    note: 'Best path for checking, savings, and credit account sync.',
  },
  {
    id: 'financekit-wallet',
    provider: 'financekit',
    label: 'Eligible Apple Wallet financial data',
    status: 'needs_backend',
    note: 'Keep this on the roadmap. The web product should focus on Plaid first.',
  },
];

export const defaultFinanceState: FinanceState = {
  profile: {
    monthlyIncome: '4200',
    currentBalance: '2850',
    buffer: '350',
    nextPaycheck: formatDate(nextPaycheckSeed),
    isOnboarded: false,
  },
  bills: seedBills,
  goals: seedGoals,
  syncConnections: seedConnections,
  syncedAccounts: [],
};

export function loadFinanceState() {
  const raw = window.localStorage.getItem(storageKey);
  if (!raw) {
    return defaultFinanceState;
  }

  try {
    return { ...defaultFinanceState, ...JSON.parse(raw) } as FinanceState;
  } catch {
    return defaultFinanceState;
  }
}

export function saveFinanceState(state: FinanceState) {
  window.localStorage.setItem(storageKey, JSON.stringify(state));
}

export function formatCurrency(value: number) {
  return currency.format(value);
}

export function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function offsetDate(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function toAmount(value: string) {
  const parsed = Number(value.replace(/[^0-9.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function daysUntil(targetDate: string) {
  const now = startOfDay(new Date());
  const target = startOfDay(new Date(targetDate));
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return Math.ceil((target.getTime() - now.getTime()) / millisecondsPerDay);
}

export function isDueBefore(candidateDate: string, cutoffDate: string) {
  return startOfDay(new Date(candidateDate)).getTime() <= startOfDay(new Date(cutoffDate)).getTime();
}

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

export function isPositiveNumber(value: string) {
  const number = Number(value.replace(/[^0-9.]/g, ''));
  return Number.isFinite(number) && number > 0;
}

export function isNonNegativeNumber(value: string) {
  const number = Number(value.replace(/[^0-9.]/g, ''));
  return Number.isFinite(number) && number >= 0;
}

export function isIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(value);
  return !Number.isNaN(date.getTime());
}

export function calculateSafeToSpend(state: FinanceState): FinanceSummary {
  const { profile, bills, goals } = state;
  const balanceValue = toAmount(profile.currentBalance);
  const bufferValue = toAmount(profile.buffer);
  const daysToPaycheck = clamp(daysUntil(profile.nextPaycheck), 1, 365);

  const reservedForBills = bills
    .filter((bill) => isDueBefore(bill.dueDate, profile.nextPaycheck))
    .reduce((total, bill) => total + bill.amount, 0);

  const monthlyGoalTotal = goals.reduce((total, goal) => total + goal.monthlyAmount, 0);
  const reservedForGoals = Math.round((monthlyGoalTotal / 30) * daysToPaycheck);

  const safePool = balanceValue - reservedForBills - reservedForGoals - bufferValue;
  const safeToSpend = Math.max(0, Math.floor(safePool / daysToPaycheck));

  return {
    daysToPaycheck,
    reservedForBills,
    reservedForGoals,
    safePool,
    safeToSpend,
    weeklyBurn: safeToSpend * 7,
  };
}

export type LinkTokenResponse = {
  link_token: string;
  expiration: string;
};

export type ExchangePublicTokenResponse = {
  itemId: string;
  accountCount: number;
  accessTokenStored: boolean;
  note: string;
};

export async function parseApiError(response: Response) {
  const text = await response.text();

  if (!text) {
    return `Request failed with ${response.status}`;
  }

  try {
    const payload = JSON.parse(text) as { message?: string; error?: string };
    return payload.message ?? payload.error ?? text;
  } catch {
    return text;
  }
}

export async function createPlaidLinkToken() {
  const response = await fetch(`${integrationConfig.apiBaseUrl}/plaid/link-token/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return (await response.json()) as LinkTokenResponse;
}

export async function exchangePlaidPublicToken(publicToken: string) {
  const response = await fetch(`${integrationConfig.apiBaseUrl}/plaid/exchange-public-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ publicToken }),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return (await response.json()) as ExchangePublicTokenResponse;
}

export async function fetchLinkedAccounts() {
  const response = await fetch(`${integrationConfig.apiBaseUrl}/plaid/linked-accounts`);

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  const payload = (await response.json()) as { accounts: SyncedAccount[] };
  return payload.accounts;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
