import { Text, View } from 'react-native';

import { appStyles } from '../lib/styles';

export function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={appStyles.metricCard}>
      <Text style={appStyles.metricLabel}>{label}</Text>
      <Text style={appStyles.metricValue}>{value}</Text>
    </View>
  );
}
