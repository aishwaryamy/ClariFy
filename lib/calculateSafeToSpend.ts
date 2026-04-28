import { clamp, daysUntil, isDueBefore, toAmount } from './finance';
import { FinanceState, FinanceSummary } from '../types/finance';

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
