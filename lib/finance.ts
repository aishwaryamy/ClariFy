import { Bill, FinanceState, Goal, SyncConnection } from '../types/finance';

export const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const today = new Date();
const nextPaycheckSeed = offsetDate(today, 12);

export const seedBills: Bill[] = [
  {
    id: 'rent',
    name: 'Rent',
    amount: 1450,
    dueDate: formatDate(offsetDate(today, 3)),
  },
  {
    id: 'wifi',
    name: 'Wi-Fi',
    amount: 65,
    dueDate: formatDate(offsetDate(today, 7)),
  },
  {
    id: 'gym',
    name: 'Gym',
    amount: 29,
    dueDate: formatDate(offsetDate(today, 10)),
  },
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
    status: 'needs_backend',
    note: 'Best path for checking, savings, and credit account sync.',
  },
  {
    id: 'financekit-wallet',
    provider: 'financekit',
    label: 'Eligible Apple Wallet financial data',
    status: 'needs_backend',
    note: 'Use only where Apple grants FinanceKit entitlement and the account type is supported.',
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
  return (
    startOfDay(new Date(candidateDate)).getTime() <=
    startOfDay(new Date(cutoffDate)).getTime()
  );
}

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
