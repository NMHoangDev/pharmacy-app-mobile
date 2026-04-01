import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { BrandTheme } from '@/constants/theme';

type Props = {
  eyebrow: string;
  title: string;
  subtitle: string;
  highlights: string[];
  metricValue: string;
  metricLabel: string;
};

export function HeroCard({
  eyebrow,
  title,
  subtitle,
  highlights,
  metricValue,
  metricLabel,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{eyebrow}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <View style={styles.metricWrap}>
        <Text style={styles.metricValue}>{metricValue}</Text>
        <Text style={styles.metricLabel}>{metricLabel}</Text>
      </View>
      <View style={styles.list}>
        {highlights.map((item) => (
          <View key={item} style={styles.listItem}>
            <View style={styles.listIcon}>
              <MaterialCommunityIcons name="check" size={15} color={BrandTheme.colors.success} />
            </View>
            <Text style={styles.listText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BrandTheme.radius.xl,
    backgroundColor: 'rgba(255,255,255,0.94)',
    borderWidth: 1,
    borderColor: 'rgba(216, 231, 251, 0.95)',
    padding: BrandTheme.spacing.lg,
    gap: 14,
    shadowColor: BrandTheme.colors.shadow,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.16,
    shadowRadius: 26,
    elevation: 7,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#e7f5ff',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: BrandTheme.colors.primaryDark,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    color: BrandTheme.colors.text,
    letterSpacing: -0.8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 24,
    color: BrandTheme.colors.textMuted,
  },
  metricWrap: {
    padding: 16,
    borderRadius: 22,
    backgroundColor: '#f1f8ff',
    borderWidth: 1,
    borderColor: '#d5e7fb',
    gap: 4,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '800',
    color: BrandTheme.colors.text,
  },
  metricLabel: {
    fontSize: 13,
    color: BrandTheme.colors.textMuted,
    fontWeight: '600',
  },
  list: {
    gap: 12,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  listIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ebfbf4',
    marginTop: 1,
  },
  listText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: BrandTheme.colors.text,
  },
});
