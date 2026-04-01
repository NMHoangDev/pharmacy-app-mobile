import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BrandMark } from '@/components/auth/BrandMark';
import { BrandTheme } from '@/constants/theme';

type Props = {
  cartCount?: number;
  onOpenProducts?: () => void;
  onOpenCart?: () => void;
};

export function HomeHeader({ cartCount = 0, onOpenProducts, onOpenCart }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <BrandMark compact />
        <Pressable onPress={onOpenCart} style={styles.cartButton}>
          <MaterialCommunityIcons name="cart-outline" size={22} color={BrandTheme.colors.text} />
          {cartCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cartCount > 99 ? '99+' : cartCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>
      <Pressable onPress={onOpenProducts} style={styles.searchBox}>
        <MaterialCommunityIcons name="magnify" size={20} color={BrandTheme.colors.textMuted} />
        <Text style={styles.searchText}>Tim thuoc, hoat chat, benh ly hoac nhu cau cham soc</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  cartButton: {
    width: 48,
    height: 48,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: BrandTheme.colors.border,
  },
  badge: {
    position: 'absolute',
    top: 5,
    right: 5,
    minWidth: 18,
    height: 18,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    backgroundColor: BrandTheme.colors.primary,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: BrandTheme.colors.white,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 56,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderWidth: 1,
    borderColor: BrandTheme.colors.border,
    paddingHorizontal: 16,
  },
  searchText: {
    flex: 1,
    fontSize: 14,
    color: BrandTheme.colors.textMuted,
  },
});
