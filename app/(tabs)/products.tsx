import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import TopBar from '@/components/TopBar';
import {
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandTheme } from '@/constants/theme';
import { useCart } from '@/context/cart-context';
import { fetchCategories, fetchProducts } from '@/lib/catalog-api';
import type { CatalogCategory } from '@/lib/catalog-api';

const { width: SCREEN_W } = Dimensions.get('window');
const CARD_GAP = 12;
const PADDING = 16;
const CARD_W = (SCREEN_W - PADDING * 2 - CARD_GAP) / 2;

// ─── Static ratings (randomised seed per index) ─────────────────────────────
const RATINGS = [4.9, 4.7, 4.8, 4.6, 4.8, 4.5, 4.7, 4.9, 4.6, 4.8];

type MappedProduct = {
  id: number | string;
  name: string;
  description?: string;
  brand: string;
  priceLabel: string;
  priceValue: number;
  imageUrl: string;
  prescriptionRequired?: boolean;
};

// ─── Product Card (2-col grid) ───────────────────────────────────────────────
function ProductGridCard({
  product,
  index,
  wished,
  onWish,
  onAdd,
  onPress,
}: {
  product: MappedProduct;
  index: number;
  wished: boolean;
  onWish: () => void;
  onAdd: () => void;
  onPress: () => void;
}) {
  const rating = RATINGS[index % RATINGS.length];

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {/* Image area */}
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.image}
          contentFit="contain"
          transition={200}
        />
        {/* Favourite button */}
        <Pressable style={styles.wishBtn} onPress={onWish} hitSlop={8}>
          <MaterialCommunityIcons
            name={wished ? 'heart' : 'heart-outline'}
            size={16}
            color={wished ? '#e53e3e' : BrandTheme.colors.textMuted}
          />
        </Pressable>
      </View>

      {/* Meta row: category + rating */}
      <View style={styles.metaRow}>
        <Text style={styles.categoryLabel} numberOfLines={1}>
          {product.brand.toUpperCase()}
        </Text>
        <View style={styles.ratingRow}>
          <MaterialCommunityIcons name="star" size={11} color="#f2b940" />
          <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
        </View>
      </View>

      {/* Product name */}
      <Text style={styles.cardName} numberOfLines={2}>
        {product.name}
      </Text>

      {/* Footer: price + add */}
      <View style={styles.cardFooter}>
        <Text style={styles.price}>{product.priceLabel}</Text>
        <Pressable style={styles.addBtn} onPress={onAdd}>
          <MaterialCommunityIcons name="plus" size={18} color="#ffffff" />
        </Pressable>
      </View>
    </Pressable>
  );
}

// ─── Skeleton card ────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <View style={[styles.card, styles.skeletonCard]}>
      <View style={styles.skeletonImage} />
      <View style={styles.skeletonMeta} />
      <View style={styles.skeletonName} />
      <View style={styles.skeletonNameShort} />
      <View style={styles.skeletonFooter} />
    </View>
  );
}

// ─── Category filter pill ─────────────────────────────────────────────────────
function CategoryPill({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pill, active && styles.pillActive]}
    >
      <Text style={[styles.pillLabel, active && styles.pillLabelActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

// ─── Products Screen ──────────────────────────────────────────────────────────
export default function ProductsScreen() {
  const { addItem } = useCart();
  const [categories, setCategories] = useState<CatalogCategory[]>([]);
  const [products, setProducts] = useState<MappedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<string>('all');
  const [wished, setWished] = useState<Set<string>>(new Set());

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [catData, prodData] = await Promise.all([
          fetchCategories(),
          fetchProducts(40),
        ]);
        if (!active) return;
        setCategories(catData);
        setProducts(prodData as MappedProduct[]);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Không thể tải sản phẩm.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const toggleWish = (id: string) => {
    setWished((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const filtered = useMemo(() => {
    let list = products;
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        `${p.name} ${p.brand} ${p.description ?? ''}`.toLowerCase().includes(q)
      );
    }
    if (activeCat !== 'all') {
      list = list.filter((p) => String(p.brand).toLowerCase() === activeCat);
    }
    return list;
  }, [products, query, activeCat]);

  // Pair products into rows of 2
  const rows: MappedProduct[][] = [];
  for (let i = 0; i < filtered.length; i += 2) {
    rows.push(filtered.slice(i, i + 2));
  }

  // Skeleton rows
  const skeletonRows = [[0, 1], [2, 3], [4, 5]];

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        >
          {/* ── Header ── */}
          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title}>Sản phẩm y tế</Text>
              <Text style={styles.subtitle}>Thiết bị và vật tư được kiểm định chuyên gia</Text>
            </View>
          </View>

          {/* ── Search ── */}
          <View style={styles.searchWrap}>
            <MaterialCommunityIcons name="magnify" size={20} color={BrandTheme.colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Tìm theo tên, thương hiệu..."
              placeholderTextColor={BrandTheme.colors.textMuted}
              style={styles.searchInput}
              returnKeyType="search"
              autoCorrect={false}
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery('')} hitSlop={8}>
                <MaterialCommunityIcons name="close-circle" size={18} color={BrandTheme.colors.textMuted} />
              </Pressable>
            )}
          </View>

          {/* ── Category pills ── */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pillRow}
          >
            <CategoryPill
              label="Tất cả"
              active={activeCat === 'all'}
              onPress={() => setActiveCat('all')}
            />
            {categories.slice(0, 8).map((c) => (
              <CategoryPill
                key={String(c.id)}
                label={c.name}
                active={activeCat === c.name.toLowerCase()}
                onPress={() =>
                  setActiveCat(
                    activeCat === c.name.toLowerCase() ? 'all' : c.name.toLowerCase()
                  )
                }
              />
            ))}
          </ScrollView>

          {/* ── Count / error ── */}
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : (
            !loading && (
              <Text style={styles.countText}>
                {filtered.length} sản phẩm
              </Text>
            )
          )}

          {/* ── Grid ── */}
          <View style={styles.grid}>
            {loading
              ? skeletonRows.map((row, ri) => (
                  <View key={ri} style={styles.row}>
                    {row.map((_, ci) => <SkeletonCard key={ci} />)}
                  </View>
                ))
              : rows.map((row, ri) => (
                  <View key={ri} style={styles.row}>
                    {row.map((product, ci) => (
                      <ProductGridCard
                        key={String(product.id)}
                        product={product}
                        index={ri * 2 + ci}
                        wished={wished.has(String(product.id))}
                        onWish={() => toggleWish(String(product.id))}
                        onAdd={() =>
                          addItem({
                            id: product.id,
                            name: product.name,
                            priceLabel: product.priceLabel,
                            priceValue: product.priceValue,
                            imageUrl: product.imageUrl,
                            brand: product.brand,
                          })
                        }
                        onPress={() => router.push(`/product/${product.id}`)}
                      />
                    ))}
                    {/* Filler if odd number */}
                    {row.length === 1 && <View style={styles.cardFiller} />}
                  </View>
                ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = {
  primary: '#005cab',
  primaryContainer: '#0075d6',
  surface: '#f7f9fb',
  surfaceLow: '#f2f4f6',
  surfaceHigh: '#e6e8ea',
  surfaceHighest: '#e0e3e5',
  white: '#ffffff',
  onSurface: '#191c1e',
  textMuted: '#404753',
  outline: '#707785',
  border: '#e0e3e5',
  error: '#ba1a1a',
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: S.surface,
  },
  flex: { flex: 1 },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: PADDING,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 16,
  },

  // ── Header ──
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  headerText: {
    gap: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: S.onSurface,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    color: S.textMuted,
    fontWeight: '500',
  },

  // ── Search ──
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: S.surfaceHigh,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: S.onSurface,
    paddingVertical: 0,
  },

  // ── Pills ──
  pillRow: {
    gap: 8,
    paddingRight: 4,
  },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: S.surfaceLow,
  },
  pillActive: {
    backgroundColor: S.primary,
    shadowColor: S.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 4,
  },
  pillLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: S.textMuted,
    letterSpacing: 0.3,
  },
  pillLabelActive: {
    color: S.white,
  },

  // ── Count ──
  countText: {
    fontSize: 13,
    fontWeight: '600',
    color: S.textMuted,
  },

  // ── Grid ──
  grid: {
    gap: CARD_GAP,
  },
  row: {
    flexDirection: 'row',
    gap: CARD_GAP,
  },
  cardFiller: {
    width: CARD_W,
  },

  // ── Card ──
  card: {
    width: CARD_W,
    borderRadius: 20,
    backgroundColor: S.white,
    padding: 12,
    shadowColor: 'rgba(0,92,171,0.08)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 2,
    gap: 8,
  },

  // Image
  imageWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: S.surfaceLow,
    overflow: 'hidden',
    marginBottom: 2,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  wishBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.88)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },

  // Meta
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  categoryLabel: {
    fontSize: 9,
    fontWeight: '800',
    color: S.primary,
    letterSpacing: 0.8,
    flexShrink: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: S.textMuted,
  },

  // Name
  cardName: {
    fontSize: 13,
    fontWeight: '700',
    color: S.onSurface,
    lineHeight: 18,
    minHeight: 36,
  },

  // Footer
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  price: {
    fontSize: 15,
    fontWeight: '900',
    color: S.primary,
    letterSpacing: -0.3,
  },
  addBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: S.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Skeleton ──
  skeletonCard: {
    shadowOpacity: 0,
    elevation: 0,
  },
  skeletonImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: S.surfaceHigh,
    marginBottom: 2,
  },
  skeletonMeta: {
    height: 10,
    width: '55%',
    borderRadius: 999,
    backgroundColor: S.surfaceHigh,
  },
  skeletonName: {
    height: 13,
    width: '90%',
    borderRadius: 999,
    backgroundColor: S.surfaceHighest,
  },
  skeletonNameShort: {
    height: 13,
    width: '65%',
    borderRadius: 999,
    backgroundColor: S.surfaceHighest,
    marginTop: -4,
  },
  skeletonFooter: {
    height: 28,
    width: '100%',
    borderRadius: 10,
    backgroundColor: S.surfaceHigh,
    marginTop: 4,
  },

  // ── Error ──
  errorBox: {
    backgroundColor: '#ffdad6',
    borderRadius: 14,
    padding: 12,
  },
  errorText: {
    fontSize: 13,
    color: S.error,
    fontWeight: '600',
  },
});
