import { Text, View } from 'react-native';

import { appStyles } from '../lib/styles';

type RowItemProps = {
  title?: string;
  subtitle?: string;
  value: string;
  label?: string;
};

export function RowItem({ title, subtitle, value, label }: RowItemProps) {
  return (
    <View style={appStyles.rowItem}>
      <View>
        <Text style={appStyles.rowTitle}>{title ?? label}</Text>
        {subtitle ? <Text style={appStyles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      <Text style={appStyles.rowValue}>{value}</Text>
    </View>
  );
}
