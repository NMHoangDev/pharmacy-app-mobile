import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';

import { BrandTheme } from '@/constants/theme';

type Props = TextInputProps & {
  label: string;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  helperText?: string;
};

export function AuthInput({ label, icon, helperText, ...props }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        <MaterialCommunityIcons name={icon} size={20} color={BrandTheme.colors.textMuted} />
        <TextInput
          placeholderTextColor="#8ea0b8"
          style={styles.input}
          autoCapitalize="none"
          {...props}
        />
      </View>
      {helperText ? <Text style={styles.helper}>{helperText}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: BrandTheme.colors.text,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    minHeight: 58,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BrandTheme.colors.border,
    backgroundColor: '#fbfdff',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: BrandTheme.colors.text,
    paddingVertical: 16,
  },
  helper: {
    fontSize: 12,
    lineHeight: 18,
    color: BrandTheme.colors.textMuted,
  },
});
