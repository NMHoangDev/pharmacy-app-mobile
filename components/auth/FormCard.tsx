import { StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';

import { BrandTheme } from '@/constants/theme';

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
};

export function FormCard({ eyebrow, title, description, children }: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{eyebrow}</Text>
      </View>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BrandTheme.radius.xl,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderWidth: 1,
    borderColor: BrandTheme.colors.border,
    padding: BrandTheme.spacing.lg,
    gap: 18,
    shadowColor: BrandTheme.colors.shadow,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#eff8ff',
  },
  badgeText: {
    fontSize: 11,
    color: BrandTheme.colors.primaryDark,
    fontWeight: '800',
    letterSpacing: 1.05,
    textTransform: 'uppercase',
  },
  header: {
    gap: 8,
  },
  title: {
    fontSize: 28,
    lineHeight: 33,
    fontWeight: '800',
    color: BrandTheme.colors.text,
    letterSpacing: -0.8,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: BrandTheme.colors.textMuted,
  },
});
