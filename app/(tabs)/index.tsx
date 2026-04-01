import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { BrandTheme } from '@/constants/theme';
import { useCart } from '@/context/cart-context';
import { useAuth } from '@/context/auth-context';
import { fetchCategories, fetchProducts } from '@/lib/catalog-api';
import TopBar from '@/components/TopBar';
import type { CatalogProduct } from '@/lib/catalog-api';

// ─── Types ──────────────────────────────────────────────────────────────────
type MappedProduct = CatalogProduct & {
  priceLabel: string;
  priceValue: number;
  brand: string;
  imageUrl: string;
};

// ─── Medical Specialty Icons ─────────────────────────────────────────────────
const SPECIALTIES = [
  { label: 'Tim mạch', icon: 'heart-pulse' as const },
  { label: 'Thần kinh', icon: 'brain' as const },
  { label: 'Xương khớp', icon: 'bone' as const },
  { label: 'Nhi khoa', icon: 'baby-face-outline' as const },
];

// ─── Suggestion chips ────────────────────────────────────────────────────────
const SUGGESTIONS = ['Nổi bật tuần này', 'Chẩn đoán', 'Phục hồi chức năng', 'Khử khuẩn'];

// ─── Sub-components ──────────────────────────────────────────────────────────



function SearchBar({ query, onChangeText }: { query: string; onChangeText: (v: string) => void }) {
  return (
    <View style={styles.searchOuter}>
      <View style={styles.searchBox}>
        <MaterialCommunityIcons name="magnify" size={22} color="#005cab" />
        <TextInput
          value={query}
          onChangeText={onChangeText}
          placeholder="Tìm thuốc, hoạt chất, sản phẩm sức khỏe..."
          placeholderTextColor={BrandTheme.colors.textMuted}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
        />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        {SUGGESTIONS.map((s, i) => (
          <View key={s} style={[styles.chip, i === 0 && styles.chipActive]}>
            {i === 0 && (
              <MaterialCommunityIcons name="trending-up" size={12} color="#004d67" />
            )}
            <Text style={[styles.chipLabel, i === 0 && styles.chipLabelActive]}>{s}</Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

function HeroBanner() {
  return (
    <View style={styles.hero}>
      <View style={styles.heroContent}>
        <Text style={styles.heroTitle}>Chăm sóc chuyên sâu,{'\n'}được tuyển chọn cho bạn.</Text>
        <Text style={styles.heroSub}>Thiết bị y tế được chuyên gia kiểm định, giao hàng tốc độ thể chế.</Text>
        <Pressable
          style={styles.heroBtn}
          onPress={() => router.push('/(tabs)/products')}
        >
          <Text style={styles.heroBtnText}>KHÁM PHÁ NGAY</Text>
        </Pressable>
      </View>
      <MaterialCommunityIcons
        name="microscope"
        size={160}
        color="rgba(255,255,255,0.15)"
        style={styles.heroIcon}
      />
    </View>
  );
}

function SpecialtiesSection() {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Chuyên khoa y tế</Text>
        <Text style={styles.sectionAction}>Xem tất cả</Text>
      </View>
      <View style={styles.specialtyGrid}>
        {SPECIALTIES.map((s) => (
          <Pressable key={s.label} style={styles.specialtyItem}>
            <View style={styles.specialtyIcon}>
              <MaterialCommunityIcons name={s.icon} size={26} color="#005cab" />
            </View>
            <Text style={styles.specialtyLabel}>{s.label.toUpperCase()}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ─── Featured Product Card (wide, col-span-2) ─────────────────────────────
function FeaturedCard({ product, onPress }: { product: MappedProduct; onPress: () => void }) {
  return (
    <Pressable style={styles.featuredCard} onPress={onPress}>
      <View style={styles.featuredMedia}>
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.featuredImage}
          contentFit="contain"
        />
        <View style={styles.newBadge}>
          <Text style={styles.newBadgeText}>Mới nhập</Text>
        </View>
      </View>
      <View style={styles.featuredBody}>
        <Text style={styles.featuredCategory} numberOfLines={1}>
          {product.brand}
        </Text>
        <Text style={styles.featuredName} numberOfLines={2}>
          {product.name}
        </Text>
        <View style={styles.featuredFooter}>
          <Text style={styles.featuredPrice}>{product.priceLabel}</Text>
          <View style={styles.addBtn}>
            <MaterialCommunityIcons name="cart-plus" size={20} color="#fff" />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

// ─── Small Product Card (grid item) ──────────────────────────────────────────
function SmallCard({ product, onPress }: { product: MappedProduct; onPress: () => void }) {
  return (
    <Pressable style={styles.smallCard} onPress={onPress}>
      <View style={styles.smallMedia}>
        <Image
          source={{ uri: product.imageUrl }}
          style={styles.smallImage}
          contentFit="contain"
        />
      </View>
      <Text style={styles.smallCategory} numberOfLines={1}>
        {product.brand}
      </Text>
      <Text style={styles.smallName} numberOfLines={2}>
        {product.name}
      </Text>
      <View style={styles.smallFooter}>
        <Text style={styles.smallPrice}>{product.priceLabel}</Text>
        <MaterialCommunityIcons name="bookmark-plus-outline" size={18} color="#005cab" />
      </View>
    </Pressable>
  );
}

// ─── Product Grid Skeleton ────────────────────────────────────────────────────
function ProductSkeleton() {
  return (
    <View style={styles.skeletonWrap}>
      <View style={[styles.skeletonFeatured]}>
        <View style={styles.skeletonFeaturedMedia} />
        <View style={styles.skeletonFeaturedBody}>
          <View style={[styles.skeletonLine, { width: 60, height: 10 }]} />
          <View style={[styles.skeletonLine, { width: '80%', height: 14 }]} />
          <View style={[styles.skeletonLine, { width: '60%', height: 14 }]} />
          <View style={[styles.skeletonLine, { width: 70, height: 22, marginTop: 8 }]} />
        </View>
      </View>
      <View style={styles.skeletonSmallRow}>
        {[0, 1].map((i) => (
          <View key={i} style={styles.skeletonSmall}>
            <View style={styles.skeletonSmallMedia} />
            <View style={[styles.skeletonLine, { width: 40, height: 10, marginTop: 8 }]} />
            <View style={[styles.skeletonLine, { width: '80%', height: 13, marginTop: 6 }]} />
            <View style={[styles.skeletonLine, { width: '55%', height: 13, marginTop: 4 }]} />
          </View>
        ))}
      </View>
    </View>
  );
}

// ─── Editorial Insight Section ────────────────────────────────────────────────
function EditorialInsight() {
  return (
    <View style={styles.editorial}>
      <View style={styles.editorialHeader}>
        <View style={styles.editorialIconWrap}>
          <MaterialCommunityIcons name="auto-fix" size={20} color="#005cab" />
        </View>
        <Text style={styles.editorialTitle}>Góc chuyên gia</Text>
      </View>
      <Text style={styles.editorialBody}>
        "Tháng này, chúng tôi nhận thấy hiệu quả điều trị tại các phòng khám tim mạch tăng 15% khi sử dụng hệ thống theo dõi tích hợp. Khám phá các gói thiết bị tối ưu theo quy trình lâm sàng bên dưới."
      </Text>
      <Pressable style={styles.editorialLink}>
        <Text style={styles.editorialLinkText}>Đọc báo cáo lâm sàng đầy đủ</Text>
        <MaterialCommunityIcons name="arrow-right" size={14} color="#005cab" />
      </Pressable>
    </View>
  );
}

// ─── Home Screen ─────────────────────────────────────────────────────────────
export default function HomeScreen() {
  const { itemCount } = useCart();
  const { user } = useAuth();
  const [products, setProducts] = useState<MappedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [, rawProducts] = await Promise.all([
          fetchCategories(),
          fetchProducts(8),
        ]);
        if (!active) return;
        setProducts(rawProducts as MappedProduct[]);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Could not load products.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name ?? ''} ${p.brand ?? ''} ${p.description ?? ''}`.toLowerCase().includes(q)
    );
  }, [products, query]);

  const featured = filteredProducts[0] ?? null;
  const gridItems = filteredProducts.slice(1, 3);

  return (
    <SafeAreaView style={styles.safe}>
      <TopBar />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Search + Chips */}
        <SearchBar query={query} onChangeText={setQuery} />

        {/* Hero Banner */}
        <HeroBanner />

        {/* Specialties */}
        <SpecialtiesSection />

        {/* Curated Essentials */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Sản phẩm tiêu biểu</Text>
              <Text style={styles.sectionSubtitle}>Dựa trên xu hướng lâm sàng tại khu vực bạn</Text>
            </View>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>Không thể tải sản phẩm. {error}</Text>
            </View>
          ) : loading ? (
            <ProductSkeleton />
          ) : (
            <View style={styles.productGrid}>
              {/* Featured wide card */}
              {featured ? (
                <FeaturedCard
                  product={featured}
                  onPress={() => router.push(`/product/${featured.id}`)}
                />
              ) : null}

              {/* 2-col small cards */}
              {gridItems.length > 0 && (
                <View style={styles.smallCardRow}>
                  {gridItems.map((p) => (
                    <SmallCard
                      key={String(p.id)}
                      product={p}
                      onPress={() => router.push(`/product/${p.id}`)}
                    />
                  ))}
                </View>
              )}

              {/* Rest of products as compact list items */}
              {filteredProducts.slice(3).map((p) => (
                <Pressable
                  key={String(p.id)}
                  style={styles.listCard}
                  onPress={() => router.push(`/product/${p.id}`)}
                >
                  <View style={styles.listMedia}>
                    <Image
                      source={{ uri: p.imageUrl }}
                      style={styles.listImage}
                      contentFit="contain"
                    />
                  </View>
                  <View style={styles.listBody}>
                    <Text style={styles.listBrand} numberOfLines={1}>{p.brand}</Text>
                    <Text style={styles.listName} numberOfLines={2}>{p.name}</Text>
                    <View style={styles.listFooter}>
                      <View style={styles.starRow}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <MaterialCommunityIcons
                            key={star}
                            name="star"
                            size={11}
                            color={star <= 4 ? '#f2b940' : '#d8dee8'}
                          />
                        ))}
                      </View>
                      {p.prescriptionRequired ? (
                        <View style={styles.rxBadge}>
                          <Text style={styles.rxText}>Rx</Text>
                        </View>
                      ) : null}
                    </View>
                  </View>
                  <View style={styles.listPriceCol}>
                    <Text style={styles.listPrice}>{p.priceLabel}</Text>
                    <View style={styles.listAddBtn}>
                      <MaterialCommunityIcons name="cart-plus" size={16} color="#005cab" />
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Editorial */}
        <EditorialInsight />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const CC = {
  primary: '#005cab',
  primaryLight: '#d4e3ff',
  primaryDark: '#004786',
  teal: '#006384',
  tealLight: '#c2e8ff',
  surface: '#f7f9fb',
  surfaceHigh: '#e6e8ea',
  surfaceHighest: '#e0e3e5',
  onSurface: '#191c1e',
  textMuted: '#404753',
  outline: '#707785',
  outlineVariant: '#c0c7d6',
  white: '#ffffff',
  error: '#ba1a1a',
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: CC.surface,
  },

  // ── Top Bar ──
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: CC.surface,
    borderBottomWidth: 1,
    borderBottomColor: CC.surfaceHigh,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandIconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1f8ef1',
    shadowColor: '#1268c7',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  brandText: {
    gap: 1,
  },
  brandName: {
    fontSize: 17,
    fontWeight: '900',
    color: CC.onSurface,
    letterSpacing: -0.4,
  },
  brandTagline: {
    fontSize: 10,
    fontWeight: '500',
    color: CC.textMuted,
  },
  aiBtn: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: CC.surfaceHigh,
  },

  // ── Content ──
  content: {
    paddingBottom: 40,
    gap: 24,
  },

  // ── Search ──
  searchOuter: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 56,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: CC.white,
    shadowColor: 'rgba(0,92,171,0.06)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: CC.onSurface,
    paddingVertical: 0,
  },
  chipRow: {
    gap: 8,
    paddingRight: 4,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: CC.surfaceHigh,
  },
  chipActive: {
    backgroundColor: CC.tealLight,
  },
  chipLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: CC.textMuted,
  },
  chipLabelActive: {
    color: '#004d67',
    fontWeight: '700',
  },

  // ── Hero ──
  hero: {
    marginHorizontal: 20,
    height: 192,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    overflow: 'hidden',
    backgroundColor: '#005cab',
  },
  heroContent: {
    flex: 1,
    gap: 10,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: CC.white,
    lineHeight: 28,
    letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.82)',
    lineHeight: 18,
  },
  heroBtn: {
    alignSelf: 'flex-start',
    backgroundColor: CC.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 2,
  },
  heroBtnText: {
    fontSize: 11,
    fontWeight: '800',
    color: CC.primary,
    letterSpacing: 0.8,
  },
  heroIcon: {
    position: 'absolute',
    right: -20,
    bottom: -20,
  },

  // ── Section ──
  section: {
    paddingHorizontal: 20,
    gap: 18,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: CC.onSurface,
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: CC.outline,
    marginTop: 2,
  },
  sectionAction: {
    fontSize: 12,
    fontWeight: '700',
    color: CC.primary,
  },

  // ── Specialties ──
  specialtyGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  specialtyItem: {
    alignItems: 'center',
    gap: 8,
  },
  specialtyIcon: {
    width: 60,
    height: 60,
    borderRadius: 999,
    backgroundColor: '#d4e3ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  specialtyLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: CC.outline,
    letterSpacing: 0.5,
  },

  // ── Product Grid ──
  productGrid: {
    gap: 14,
  },

  // ── Featured Card ──
  featuredCard: {
    borderRadius: 28,
    backgroundColor: CC.white,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: 'rgba(0,92,171,0.06)',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 28,
    elevation: 3,
  },
  featuredMedia: {
    width: '42%',
    aspectRatio: 0.85,
    backgroundColor: CC.surfaceHigh,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  newBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: CC.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  newBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: CC.white,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  featuredBody: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  featuredCategory: {
    fontSize: 11,
    fontWeight: '800',
    color: CC.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  featuredName: {
    fontSize: 16,
    fontWeight: '800',
    color: CC.onSurface,
    lineHeight: 22,
    letterSpacing: -0.3,
    marginTop: 4,
    flex: 1,
  },
  featuredFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  featuredPrice: {
    fontSize: 18,
    fontWeight: '900',
    color: CC.primary,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#0075d6',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Small Card Row ──
  smallCardRow: {
    flexDirection: 'row',
    gap: 12,
  },
  smallCard: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: CC.white,
    padding: 12,
    shadowColor: 'rgba(0,92,171,0.06)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 2,
  },
  smallMedia: {
    height: 120,
    borderRadius: 16,
    backgroundColor: CC.surfaceHighest,
    overflow: 'hidden',
    marginBottom: 10,
  },
  smallImage: {
    width: '100%',
    height: '100%',
  },
  smallCategory: {
    fontSize: 10,
    fontWeight: '700',
    color: CC.outline,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  smallName: {
    fontSize: 13,
    fontWeight: '800',
    color: CC.onSurface,
    lineHeight: 18,
    marginTop: 4,
  },
  smallFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  smallPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: CC.primary,
  },

  // ── List Card (compact rows) ──
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: CC.white,
    borderRadius: 20,
    padding: 12,
    shadowColor: 'rgba(0,92,171,0.04)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 1,
  },
  listMedia: {
    width: 72,
    height: 72,
    borderRadius: 16,
    backgroundColor: CC.surfaceHighest,
    overflow: 'hidden',
  },
  listImage: {
    width: '100%',
    height: '100%',
  },
  listBody: {
    flex: 1,
    gap: 4,
  },
  listBrand: {
    fontSize: 11,
    fontWeight: '700',
    color: CC.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  listName: {
    fontSize: 14,
    fontWeight: '800',
    color: CC.onSurface,
    lineHeight: 19,
  },
  listFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  starRow: {
    flexDirection: 'row',
    gap: 1,
  },
  rxBadge: {
    backgroundColor: '#fff6d7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  rxText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#8a6400',
  },
  listPriceCol: {
    alignItems: 'flex-end',
    gap: 8,
  },
  listPrice: {
    fontSize: 14,
    fontWeight: '900',
    color: CC.primary,
  },
  listAddBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: CC.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ── Skeleton ──
  skeletonWrap: {
    gap: 14,
  },
  skeletonFeatured: {
    borderRadius: 28,
    backgroundColor: CC.white,
    flexDirection: 'row',
    overflow: 'hidden',
    height: 160,
  },
  skeletonFeaturedMedia: {
    width: '42%',
    backgroundColor: CC.surfaceHighest,
  },
  skeletonFeaturedBody: {
    flex: 1,
    padding: 16,
    gap: 8,
    justifyContent: 'center',
  },
  skeletonSmallRow: {
    flexDirection: 'row',
    gap: 12,
  },
  skeletonSmall: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: CC.white,
    padding: 12,
  },
  skeletonSmallMedia: {
    height: 100,
    borderRadius: 16,
    backgroundColor: CC.surfaceHighest,
  },
  skeletonLine: {
    borderRadius: 999,
    backgroundColor: CC.surfaceHigh,
  },

  // ── Error ──
  errorBox: {
    backgroundColor: '#ffdad6',
    borderRadius: 16,
    padding: 14,
  },
  errorText: {
    fontSize: 13,
    color: CC.error,
    fontWeight: '600',
  },

  // ── Editorial ──
  editorial: {
    marginHorizontal: 20,
    backgroundColor: CC.surfaceHigh,
    borderRadius: 28,
    padding: 20,
    gap: 12,
  },
  editorialHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  editorialIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(0,92,171,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editorialTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: CC.onSurface,
  },
  editorialBody: {
    fontSize: 14,
    lineHeight: 22,
    color: CC.textMuted,
    fontStyle: 'italic',
  },
  editorialLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 4,
  },
  editorialLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: CC.primary,
  },
});
