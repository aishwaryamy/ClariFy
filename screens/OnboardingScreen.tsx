import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { EmptyStateCard } from '../components/EmptyStateCard';
import { LabeledInput } from '../components/LabeledInput';
import { appStyles } from '../lib/styles';
import { isIsoDate, isNonNegativeNumber, isPositiveNumber } from '../lib/validation';
import { FinanceState } from '../types/finance';

type OnboardingScreenProps = {
  profile: FinanceState['profile'];
  onChangeProfile: <K extends keyof FinanceState['profile']>(
    key: K,
    value: FinanceState['profile'][K]
  ) => void;
  onFinish: () => void;
};

export function OnboardingScreen({
  profile,
  onChangeProfile,
  onFinish,
}: OnboardingScreenProps) {
  const [showErrors, setShowErrors] = useState(false);

  const errors = useMemo(
    () => ({
      monthlyIncome: isPositiveNumber(profile.monthlyIncome)
        ? ''
        : 'Enter a monthly income above 0.',
      currentBalance: isNonNegativeNumber(profile.currentBalance)
        ? ''
        : 'Enter a balance of 0 or more.',
      buffer: isNonNegativeNumber(profile.buffer) ? '' : 'Enter a buffer of 0 or more.',
      nextPaycheck: isIsoDate(profile.nextPaycheck)
        ? ''
        : 'Use the format YYYY-MM-DD for the paycheck date.',
    }),
    [profile]
  );

  function handleFinish() {
    const hasErrors = Object.values(errors).some(Boolean);
    setShowErrors(true);

    if (hasErrors) {
      return;
    }

    onFinish();
  }

  return (
    <View style={appStyles.card}>
      <Text style={appStyles.sectionTitle}>Step 1: Quick setup</Text>
      <Text style={appStyles.sectionCopy}>
        Enter only the minimum needed now. Later, this app can grow into bank-connected sync so
        users do not need to type every transaction manually.
      </Text>
      <EmptyStateCard
        title="Automatic sync is the right direction"
        body="Manual entry is the fallback. The long-term product should pull balances and transactions from connected sources, then let the user correct only what matters."
      />

      <LabeledInput
        label="Monthly income"
        value={profile.monthlyIncome}
        onChangeText={(value) => onChangeProfile('monthlyIncome', value)}
        placeholder="4200"
        keyboardType="numeric"
        error={showErrors ? errors.monthlyIncome : ''}
      />
      <LabeledInput
        label="Current balance"
        value={profile.currentBalance}
        onChangeText={(value) => onChangeProfile('currentBalance', value)}
        placeholder="2850"
        keyboardType="numeric"
        error={showErrors ? errors.currentBalance : ''}
      />
      <LabeledInput
        label="Emergency buffer"
        value={profile.buffer}
        onChangeText={(value) => onChangeProfile('buffer', value)}
        placeholder="350"
        keyboardType="numeric"
        error={showErrors ? errors.buffer : ''}
      />
      <LabeledInput
        label="Next paycheck date"
        value={profile.nextPaycheck}
        onChangeText={(value) => onChangeProfile('nextPaycheck', value)}
        placeholder="YYYY-MM-DD"
        autoCapitalize="none"
        error={showErrors ? errors.nextPaycheck : ''}
      />

      <Pressable style={appStyles.primaryButton} onPress={handleFinish}>
        <Text style={appStyles.primaryButtonText}>Build my daily number</Text>
      </Pressable>
    </View>
  );
}
