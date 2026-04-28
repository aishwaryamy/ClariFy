import { Text, View } from 'react-native';

import { appStyles } from '../lib/styles';

type EmptyStateCardProps = {
  title: string;
  body: string;
};

export function EmptyStateCard({ title, body }: EmptyStateCardProps) {
  return (
    <View style={appStyles.emptyStateCard}>
      <Text style={appStyles.emptyStateTitle}>{title}</Text>
      <Text style={appStyles.emptyStateBody}>{body}</Text>
    </View>
  );
}
