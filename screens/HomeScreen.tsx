import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { EmptyStateCard } from '../components/EmptyStateCard';
import { LabeledInput } from '../components/LabeledInput';
import { MetricCard } from '../components/MetricCard';
import { RowItem } from '../components/RowItem';
import { formatCurrency } from '../lib/finance';
import { appStyles } from '../lib/styles';
import { isPositiveNumber } from '../lib/validation';
import { Bill, FinanceSummary } from '../types/finance';

type HomeScreenProps = {
  balance: string;
  nextPaycheck: string;
  bills: Bill[];
  summary: FinanceSummary;
  onLogSpend: (amount: number) => void;
};

export function HomeScreen({
  balance,
  nextPaycheck,
  bills,
  summary,
  onLogSpend,
}: HomeScreenProps) {
  const [dailySpend, setDailySpend] = useState('');
  const [showSpendError, setShowSpendError] = useState(false);

  const upcomingBills = useMemo(
    () =>
      bills
        .filter((bill) => bill.dueDate <= nextPaycheck)
        .sort((left, right) => left.dueDate.localeCompare(right.dueDate)),
    [bills, nextPaycheck]
  );

  function handleLogSpend() {
    const amount = Number(dailySpend.replace(/[^0-9.]/g, ''));

    if (!isPositiveNumber(dailySpend)) {
      setShowSpendError(true);
      return;
    }

    setShowSpendError(false);
    onLogSpend(amount);
    setDailySpend('');
  }

  return (
    <ScrollView style={appStyles.page} contentContainerStyle={appStyles.pageContent}>
      <View style={appStyles.highlightCard}>
        <Text style={appStyles.highlightLabel}>Step 2: Safe to spend today</Text>
        <Text style={appStyles.highlightValue}>{formatCurrency(summary.safeToSpend)}</Text>
        <Text style={appStyles.highlightCopy}>
          {summary.daysToPaycheck} days until your next paycheck on {nextPaycheck}
        </Text>
      </View>

      <View style={appStyles.metricsRow}>
        <MetricCard
          label="Reserved for bills"
          value={formatCurrency(summary.reservedForBills)}
        />
        <MetricCard
          label="Reserved for goals"
          value={formatCurrency(summary.reservedForGoals)}
        />
      </View>

      <View style={appStyles.metricsRow}>
        <MetricCard label="Weekly pace" value={formatCurrency(summary.weeklyBurn)} />
        <MetricCard label="Current balance" value={formatCurrency(Number(balance || '0'))} />
      </View>

      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Step 3: Log spending</Text>
        <Text style={appStyles.sectionCopy}>
          Deduct today&apos;s spending and watch the daily number update instantly.
        </Text>
        <LabeledInput
          label="Spent today"
          value={dailySpend}
          onChangeText={setDailySpend}
          placeholder="42"
          keyboardType="numeric"
          error={showSpendError ? 'Enter a spending amount above 0.' : ''}
        />
        <Pressable style={appStyles.secondaryButton} onPress={handleLogSpend}>
          <Text style={appStyles.secondaryButtonText}>Apply today&apos;s spending</Text>
        </Pressable>
      </View>

      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Upcoming bills before payday</Text>
        {upcomingBills.length ? (
          upcomingBills.map((bill) => (
            <RowItem
              key={bill.id}
              title={bill.name}
              subtitle={`Due ${bill.dueDate}`}
              value={formatCurrency(bill.amount)}
            />
          ))
        ) : (
          <EmptyStateCard
            title="No bills due before payday"
            body="That gives the user a simpler week. As you add recurring bills in Planner, this list will become the core of the daily number."
          />
        )}
      </View>
    </ScrollView>
  );
}
