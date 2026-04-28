import { ScrollView, Text, View } from 'react-native';

import { LabeledInput } from '../components/LabeledInput';
import { formatCurrency } from '../lib/finance';
import { appStyles } from '../lib/styles';
import { isIsoDate, isNonNegativeNumber, isPositiveNumber } from '../lib/validation';
import { FinanceState } from '../types/finance';

type SettingsScreenProps = {
  profile: FinanceState['profile'];
  reservedForBills: number;
  reservedForGoals: number;
  currentDailyNumber: number;
  onChangeProfile: <K extends keyof FinanceState['profile']>(
    key: K,
    value: FinanceState['profile'][K]
  ) => void;
};

export function SettingsScreen({
  profile,
  reservedForBills,
  reservedForGoals,
  currentDailyNumber,
  onChangeProfile,
}: SettingsScreenProps) {
  const incomeError = isPositiveNumber(profile.monthlyIncome) ? '' : 'Income must be above 0.';
  const balanceError = isNonNegativeNumber(profile.currentBalance)
    ? ''
    : 'Balance must be 0 or more.';
  const bufferError = isNonNegativeNumber(profile.buffer) ? '' : 'Buffer must be 0 or more.';
  const paycheckError = isIsoDate(profile.nextPaycheck)
    ? ''
    : 'Use YYYY-MM-DD for the paycheck date.';

  return (
    <ScrollView style={appStyles.page} contentContainerStyle={appStyles.pageContent}>
      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Step 6: Adjust assumptions</Text>
        <Text style={appStyles.formula}>
          Safe to spend = (current balance - bills due before paycheck - goal reserve - buffer) /
          days until paycheck
        </Text>

        <LabeledInput
          label="Monthly income"
          value={profile.monthlyIncome}
          onChangeText={(value) => onChangeProfile('monthlyIncome', value)}
          placeholder="4200"
          keyboardType="numeric"
          error={incomeError}
        />
        <LabeledInput
          label="Current balance"
          value={profile.currentBalance}
          onChangeText={(value) => onChangeProfile('currentBalance', value)}
          placeholder="2850"
          keyboardType="numeric"
          error={balanceError}
        />
        <LabeledInput
          label="Emergency buffer"
          value={profile.buffer}
          onChangeText={(value) => onChangeProfile('buffer', value)}
          placeholder="350"
          keyboardType="numeric"
          error={bufferError}
        />
        <LabeledInput
          label="Next paycheck date"
          value={profile.nextPaycheck}
          onChangeText={(value) => onChangeProfile('nextPaycheck', value)}
          placeholder="YYYY-MM-DD"
          autoCapitalize="none"
          error={paycheckError}
        />

        <View style={appStyles.settingsList}>
          <Text style={appStyles.inlineValue}>
            Reserved for bills before payday: {formatCurrency(reservedForBills)}
          </Text>
          <Text style={appStyles.inlineValue}>
            Reserved for savings goals: {formatCurrency(reservedForGoals)}
          </Text>
          <Text style={appStyles.inlineValue}>
            Current daily number: {formatCurrency(currentDailyNumber)}
          </Text>
        </View>
      </View>

      <View style={appStyles.card}>
        <Text style={appStyles.sectionTitle}>Auto-sync roadmap</Text>
        <Text style={appStyles.sectionCopy}>
          The app should eventually minimize manual work. The realistic path is:
        </Text>
        <Text style={appStyles.inlineValue}>1. Connect bank accounts for balances and transactions</Text>
        <Text style={appStyles.inlineValue}>2. Detect recurring bills automatically</Text>
        <Text style={appStyles.inlineValue}>3. Let the user edit only exceptions and goals</Text>
        <Text style={appStyles.inlineValue}>
          4. Add eligible Wallet financial data where Apple permits it
        </Text>
      </View>
    </ScrollView>
  );
}
