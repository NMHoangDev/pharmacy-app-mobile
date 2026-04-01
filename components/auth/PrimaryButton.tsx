import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';

import { BrandTheme } from '@/constants/theme';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  disabled?: boolean;
};

export function PrimaryButton({
  children,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
}: Props) {
  const isSecondary = variant === 'secondary';

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        isSecondary ? styles.secondary : styles.primary,
        (disabled || loading) && styles.disabled,
        pressed && !disabled && !loading && styles.pressed,
      ]}>
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={isSecondary ? BrandTheme.colors.primary : BrandTheme.colors.white} />
        ) : (
          <Text style={[styles.label, isSecondary ? styles.labelSecondary : styles.labelPrimary]}>
            {children}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primary: {
    backgroundColor: BrandTheme.colors.primary,
    shadowColor: BrandTheme.colors.primary,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.24,
    shadowRadius: 24,
    elevation: 8,
  },
  secondary: {
    backgroundColor: 'rgba(255,255,255,0.76)',
    borderWidth: 1,
    borderColor: BrandTheme.colors.border,
  },
  disabled: {
    opacity: 0.7,
  },
  pressed: {
    transform: [{ scale: 0.985 }],
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
  },
  labelPrimary: {
    color: BrandTheme.colors.white,
  },
  labelSecondary: {
    color: BrandTheme.colors.primaryDark,
  },
});
