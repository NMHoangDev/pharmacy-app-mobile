import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { BrandTheme } from '@/constants/theme';

type Props = {
  product: {
    id: number | string;
    name: string;
    description?: string;
    brand?: string;
    audience?: string;
    priceLabel: string;
    imageUrl: string;
    prescriptionRequired?: boolean;
  };
  compact?: boolean;
  onPress?: () => void;
};

export function ProductCard({ product, compact = false, onPress }: Props) {
  if (compact) {
    return (
      <Pressable onPress={onPress} style={styles.horizontalCard}>
        <View style={styles.horizontalMedia}>
          <Image source={{ uri: product.imageUrl }} style={styles.horizontalImage} contentFit="contain" />
        </View>

        <View style={styles.horizontalBody}>
          <View style={styles.horizontalTop}>
            <Text numberOfLines={1} style={styles.horizontalBrand}>
              {product.brand || 'PharmaCare'}
            </Text>
            <View style={styles.priceChip}>
              <Text style={styles.priceChipText}>{product.priceLabel}</Text>
            </View>
          </View>

          <Text numberOfLines={2} style={styles.horizontalName}>
            {product.name}
          </Text>

          <Text numberOfLines={2} style={styles.horizontalDescription}>
            {product.description || product.audience || 'San pham cham soc suc khoe duoc trinh bay ro rang va de chon tren mobile.'}
          </Text>

          <View style={styles.horizontalFooter}>
            <View style={styles.ratingRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <MaterialCommunityIcons
                  key={star}
                  name="star"
                  size={12}
                  color={star <= 4 ? '#f2b940' : '#d8dee8'}
                />
              ))}
            </View>
            {product.prescriptionRequired ? <Text style={styles.badge}>Ke don</Text> : null}
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable onPress={onPress} style={styles.card}>
      <Image source={{ uri: product.imageUrl }} style={styles.image} contentFit="cover" />
      <View style={styles.body}>
        <View style={styles.badgeRow}>
          <Text style={styles.brand}>{product.brand || 'PharmaCare'}</Text>
          {product.prescriptionRequired ? <Text style={styles.badge}>Ke don</Text> : null}
        </View>
        <Text numberOfLines={2} style={styles.name}>
          {product.name}
        </Text>
        <Text numberOfLines={2} style={styles.description}>
          {product.description || product.audience || 'San pham cham soc suc khoe duoc hien thi ro rang va de chon tren mobile.'}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.price}>{product.priceLabel}</Text>
          <View style={styles.button}>
            <Text style={styles.buttonText}>Chi tiet</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 252,
    borderRadius: 28,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: BrandTheme.colors.border,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#eef6ff',
  },
  body: {
    padding: 16,
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brand: {
    fontSize: 12,
    fontWeight: '700',
    color: BrandTheme.colors.primaryDark,
  },
  badge: {
    fontSize: 11,
    color: '#8a6400',
    fontWeight: '700',
    backgroundColor: '#fff6d7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  name: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '800',
    color: BrandTheme.colors.text,
  },
  description: {
    minHeight: 38,
    fontSize: 13,
    lineHeight: 19,
    color: BrandTheme.colors.textMuted,
  },
  footer: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  price: {
    flex: 1,
    fontSize: 16,
    fontWeight: '800',
    color: BrandTheme.colors.text,
  },
  button: {
    minWidth: 74,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: '#e9f4ff',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '800',
    color: BrandTheme.colors.primaryDark,
    textTransform: 'uppercase',
  },
  horizontalCard: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 14,
    borderRadius: 26,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe9fb',
    padding: 12,
    shadowColor: 'rgba(16, 35, 63, 0.12)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
  horizontalMedia: {
    width: 92,
    minHeight: 104,
    borderRadius: 20,
    backgroundColor: '#f7fbff',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  horizontalImage: {
    width: '84%',
    height: '84%',
  },
  horizontalBody: {
    flex: 1,
    gap: 8,
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  horizontalTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  horizontalBrand: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: BrandTheme.colors.primaryDark,
  },
  priceChip: {
    borderRadius: 14,
    backgroundColor: BrandTheme.colors.primaryDark,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  priceChipText: {
    fontSize: 12,
    fontWeight: '800',
    color: BrandTheme.colors.white,
  },
  horizontalName: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '900',
    color: BrandTheme.colors.text,
    letterSpacing: -0.3,
  },
  horizontalDescription: {
    fontSize: 12,
    lineHeight: 18,
    color: BrandTheme.colors.textMuted,
  },
  horizontalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
});
