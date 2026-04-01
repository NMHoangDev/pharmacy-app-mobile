import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandTheme } from '@/constants/theme';

type Props = {
  eyebrow?: string;
  title: string;
  actionLabel?: string;
  onPressAction?: () => void;
};

export function SectionHeader({ eyebrow, title, actionLabel, onPressAction }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.copy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title}>{title}</Text>
      </View>
      {actionLabel ? (
        <Pressable onPress={onPressAction}>
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  copy: {
    flex: 1,
    gap: 6,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: BrandTheme.colors.primaryDark,
  },
  title: {
    fontSize: 24,
    lineHeight: 29,
    fontWeight: '800',
    color: BrandTheme.colors.text,
  },
  action: {
    fontSize: 14,
    fontWeight: '700',
    color: BrandTheme.colors.primaryDark,
  },
});
