import { Text, TextInput, View } from 'react-native';

import { appStyles } from '../lib/styles';

type KeyboardType = 'default' | 'numeric';
type AutoCapitalize = 'none' | 'sentences' | 'words' | 'characters';

type LabeledInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  keyboardType?: KeyboardType;
  autoCapitalize?: AutoCapitalize;
  error?: string;
};

export function LabeledInput({ label, error, ...props }: LabeledInputProps) {
  return (
    <View style={appStyles.inputGroup}>
      <Text style={appStyles.inputLabel}>{label}</Text>
      <TextInput
        {...props}
        style={[appStyles.input, error ? appStyles.inputError : null]}
        placeholderTextColor="#6f7e72"
      />
      {error ? <Text style={appStyles.errorText}>{error}</Text> : null}
    </View>
  );
}
