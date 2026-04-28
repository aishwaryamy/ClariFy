import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { EmptyStateCard } from '../components/EmptyStateCard';
import { LabeledInput } from '../components/LabeledInput';
import { RowItem } from '../components/RowItem';
import { formatCurrency, formatDate, offsetDate } from '../lib/finance';
import { appStyles } from '../lib/styles';
import { isIsoDate, isPositiveNumber } from '../lib/validation';
import { Bill, Goal } from '../types/finance';

type PlannerScreenProps = {
  bills: Bill[];
  goals: Goal[];
  onAddBill: (bill: Omit<Bill, 'id'>) => void;
  onAddGoal: (goal: Omit<Goal, 'id'>) => void;
};

export function PlannerScreen({
  bills,
  goals,
  onAddBill,
  onAddGoal,
}: PlannerScreenProps) {
  const [billName, setBillName] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billDueDate, setBillDueDate] = useState(formatDate(offsetDate(new Date(), 14)));
  const [billError, setBillError] = useState('');

  const [goalName, setGoalName] = useState('');
  const [goalAmount, setGoalAmount] = useState('');
  const [goalError, setGoalError] = useState('');

  function handleAddBill() {
    const amount = Number(billAmount.replace(/[^0-9.]/g, ''));

    if (!billName.trim()) {
      setBillError('Give the bill a clear name.');
      return;
    }

    if (!isPositiveNumber(billAmount)) {
      setBillError('Enter a bill amount above 0.');
      return;
    }

    if (!isIsoDate(billDueDate)) {
      setBillError('Use YYYY-MM-DD for the due date.');
      return;
    }

    setBillError('');
    onAddBill({
      name: billName.trim(),
      amount,
      dueDate: billDueDate,
    });

    setBillName('');
    setBillAmount('');
  }

  function handleAddGoal() {
    const amount = Number(goalAmount.replace(/[^0-9.]/g, ''));

    if (!goalName.trim()) {
      setGoalError('Give the goal a clear name.');
      return;
    }

    if (!isPositiveNumber(goalAmount)) {
      setGoalError('Enter a monthly contribution above 0.');
      return;
    }

    setGoalError('');
    onAddGoal({
      name: goalName.trim(),
      monthlyAmount: amount,
    });

    setGoalName('');
    setGoalAmount('');
  }

  return (
    <ScrollView style={appStyles.page} contentContainerStyle={appStyles.pageContent}>
      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Step 4: Add recurring bills</Text>
        <Text style={appStyles.sectionCopy}>
          For launch, manual setup stays simple. The long-term path is auto-import from connected
          accounts with manual corrections only when needed.
        </Text>
        <LabeledInput
          label="Bill name"
          value={billName}
          onChangeText={setBillName}
          placeholder="Car insurance"
          error={billError && !billName.trim() ? billError : ''}
        />
        <LabeledInput
          label="Amount"
          value={billAmount}
          onChangeText={setBillAmount}
          placeholder="95"
          keyboardType="numeric"
          error={billError && !isPositiveNumber(billAmount) ? billError : ''}
        />
        <LabeledInput
          label="Due date"
          value={billDueDate}
          onChangeText={setBillDueDate}
          placeholder="YYYY-MM-DD"
          autoCapitalize="none"
          error={billError && !isIsoDate(billDueDate) ? billError : ''}
        />
        <Pressable style={appStyles.secondaryButton} onPress={handleAddBill}>
          <Text style={appStyles.secondaryButtonText}>Add bill</Text>
        </Pressable>
      </View>

      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Step 5: Add savings goals</Text>
        <LabeledInput
          label="Goal name"
          value={goalName}
          onChangeText={setGoalName}
          placeholder="Trip fund"
          error={goalError && !goalName.trim() ? goalError : ''}
        />
        <LabeledInput
          label="Monthly contribution"
          value={goalAmount}
          onChangeText={setGoalAmount}
          placeholder="120"
          keyboardType="numeric"
          error={goalError && !isPositiveNumber(goalAmount) ? goalError : ''}
        />
        <Pressable style={appStyles.secondaryButton} onPress={handleAddGoal}>
          <Text style={appStyles.secondaryButtonText}>Add goal</Text>
        </Pressable>
      </View>

      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Bills</Text>
        {bills.length ? (
          bills.map((bill) => (
            <RowItem
              key={bill.id}
              title={bill.name}
              subtitle={`Due ${bill.dueDate}`}
              value={formatCurrency(bill.amount)}
            />
          ))
        ) : (
          <EmptyStateCard
            title="No bills yet"
            body="Add the bills that matter before payday. In the future, these should mostly come from connected transaction and recurring payment data."
          />
        )}
      </View>

      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Goals</Text>
        {goals.length ? (
          goals.map((goal) => (
            <RowItem
              key={goal.id}
              title={goal.name}
              subtitle="Monthly contribution"
              value={formatCurrency(goal.monthlyAmount)}
            />
          ))
        ) : (
          <EmptyStateCard
            title="No goals yet"
            body="Savings goals make the daily number more honest. Start with one or two and keep the setup lightweight."
          />
        )}
      </View>
    </ScrollView>
  );
}
