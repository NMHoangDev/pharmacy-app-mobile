import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { BrandTheme } from '@/constants/theme';

type Props = {
  compact?: boolean;
};

export function BrandMark({ compact = false }: Props) {
  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <View style={[styles.iconBox, compact && styles.iconBoxCompact]}>
        <MaterialCommunityIcons
          name="pill"
          size={compact ? 18 : 26}
          color={BrandTheme.colors.white}
        />
      </View>
      <View style={styles.textWrap}>
        <Text style={[styles.name, compact && styles.nameCompact]}>PharmaCare</Text>
        <Text style={[styles.tagline, compact && styles.taglineCompact]}>
          Cham soc suc khoe dang tin cay
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  wrapCompact: {
    gap: 10,
  },
  iconBox: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BrandTheme.colors.primary,
    shadowColor: BrandTheme.colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.28,
    shadowRadius: 22,
    elevation: 8,
  },
  iconBoxCompact: {
    width: 42,
    height: 42,
    borderRadius: 15,
  },
  textWrap: {
    gap: 2,
  },
  name: {
    fontSize: 27,
    fontWeight: '800',
    color: BrandTheme.colors.text,
    letterSpacing: -0.5,
  },
  nameCompact: {
    fontSize: 18,
  },
  tagline: {
    fontSize: 13,
    color: BrandTheme.colors.textMuted,
    fontWeight: '500',
  },
  taglineCompact: {
    fontSize: 11,
  },
});
