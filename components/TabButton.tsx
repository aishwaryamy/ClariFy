import { Pressable, Text } from 'react-native';

import { appStyles } from '../lib/styles';

type TabButtonProps = {
  label: string;
  active: boolean;
  onPress: () => void;
};

export function TabButton({ label, active, onPress }: TabButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[appStyles.tabButton, active ? appStyles.tabButtonActive : null]}
    >
      <Text style={[appStyles.tabLabel, active ? appStyles.tabLabelActive : null]}>{label}</Text>
    </Pressable>
  );
}
