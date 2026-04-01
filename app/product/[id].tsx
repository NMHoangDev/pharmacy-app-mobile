import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandTheme } from '@/constants/theme';
import { useCart } from '@/context/cart-context';
import { fetchProductById, fetchProducts, fetchReviewSummary } from '@/lib/catalog-api';

const { width: SCREEN_W } = Dimensions.get('window');

// ─── Colour tokens (matching HTML design) ────────────────────────────────────
const C = {
  primary: '#005cab',
  primaryContainer: '#0075d6',
  primaryFixed: '#d4e3ff',
  surface: '#f7f9fb',
  surfaceLow: '#f2f4f6',
  surfaceContainer: '#eceef0',
  surfaceHigh: '#e6e8ea',
  white: '#ffffff',
  onSurface: '#191c1e',
  textMuted: '#404753',
  outline: '#707785',
  error: '#ba1a1a',
  success: '#15a46f',
};

// ─── Feature tiles (shown in Mô tả tab) ─────────────────────────────────────
const FEATURES = [
  { icon: 'check-decagram', title: 'Chính hãng 100%', desc: 'Sản phẩm có nguồn gốc rõ ràng, được kiểm tra trước khi giao.' },
  { icon: 'handshake', title: 'Niềm tin từ chất lượng', desc: 'Hàng triệu khách hàng tin tưởng lựa chọn mỗi ngày.' },
  { icon: 'shield-check', title: 'Đạt chuẩn y tế', desc: 'Kiểm định bởi chuyên gia lâm sàng.' },
  { icon: 'heart-pulse', title: 'Sức khỏe là vàng', desc: 'Đầu tư cho sức khỏe là khoản đầu tư sinh lời nhất.' },
];

const TABS = ['Mô tả', 'Thành phần', 'Đánh giá'] as const;
type Tab = (typeof TABS)[number];

// ─── Skeleton ────────────────────────────────────────────────────────────────
function Skeleton() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <View style={[styles.iconBtn, { backgroundColor: C.surfaceHigh }]} />
        <View style={{ width: 140, height: 18, borderRadius: 999, backgroundColor: C.surfaceHigh }} />
        <View style={[styles.iconBtn, { backgroundColor: C.surfaceHigh }]} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.skHero} />
        <View style={{ gap: 10, paddingHorizontal: 4 }}>
          <View style={{ height: 12, width: 80, borderRadius: 999, backgroundColor: C.surfaceHigh }} />
          <View style={{ height: 28, width: '75%', borderRadius: 12, backgroundColor: C.surfaceHigh }} />
          <View style={{ height: 28, width: '55%', borderRadius: 12, backgroundColor: C.surfaceHigh }} />
          <View style={{ height: 16, width: '90%', borderRadius: 999, backgroundColor: C.surfaceLow, marginTop: 6 }} />
          <View style={{ height: 16, width: '70%', borderRadius: 999, backgroundColor: C.surfaceLow }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Star rating row ─────────────────────────────────────────────────────────
function Stars({ rating = 4.8 }: { rating?: number }) {
  const full = Math.floor(rating);
  return (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map((i) => (
        <MaterialCommunityIcons
          key={i}
          name={i <= full ? 'star' : 'star-outline'}
          size={14}
          color="#f2b940"
        />
      ))}
      <Text style={styles.ratingNum}>{rating.toFixed(1)}</Text>
    </View>
  );
}

// ─── Main screen ─────────────────────────────────────────────────────────────
export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addItem } = useCart();

  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [wished, setWished] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('Mô tả');
  const [addedMsg, setAddedMsg] = useState('');
  const [reviewSummary, setReviewSummary] = useState<any>({ averageRating: 0, totalReviews: 0, ratingCounts: {} });

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [detail, list, revSummary] = await Promise.all([
          fetchProductById(String(id)),
          fetchProducts(8),
          fetchReviewSummary(String(id)),
        ]);
        if (!active) return;
        setProduct(detail);
        setRelated(list.filter((p: any) => String(p.id) !== String(id)).slice(0, 4));
        setReviewSummary(revSummary);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Không thể tải chi tiết sản phẩm.');
      } finally {
        if (active) setLoading(false);
      }
    }
    if (id) load();
    return () => { active = false; };
  }, [id]);

  const infoRows = useMemo(() => {
    if (!product) return [];
    return [
      { label: 'Dạng bào chế', value: product.dosageForm || 'Đang cập nhật' },
      { label: 'Hoạt chất', value: product.activeIngredient || 'Đang cập nhật' },
      { label: 'Thương hiệu', value: product.brand || 'PharmaCare' },
      { label: 'Công dụng', value: product.usage || product.description || 'Đang cập nhật' },
    ];
  }, [product]);

  const handleAdd = () => {
    if (!product) return;
    addItem(
      {
        id: product.id,
        name: product.name,
        priceLabel: product.priceLabel,
        priceValue: product.priceValue,
        imageUrl: product.imageUrl,
        brand: product.brand,
      },
      quantity,
    );
    setAddedMsg('Đã thêm vào giỏ hàng!');
    setTimeout(() => setAddedMsg(''), 2500);
  };

  if (loading) return <Skeleton />;

  if (error || !product) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <MaterialCommunityIcons name="alert-circle-outline" size={48} color={C.error} />
          <Text style={styles.errorText}>{error || 'Không tìm thấy sản phẩm.'}</Text>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>Quay lại</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* ── Top bar ── */}
      <View style={styles.topBar}>
        <Pressable style={styles.iconBtn} onPress={() => router.back()} hitSlop={8}>
          <MaterialCommunityIcons name="arrow-left" size={22} color={C.primary} />
        </Pressable>
        <Text style={styles.topTitle} numberOfLines={1}>Chi tiết sản phẩm</Text>
        <Pressable style={styles.iconBtn} onPress={() => router.push('/(tabs)/cart')} hitSlop={8}>
          <MaterialCommunityIcons name="cart-outline" size={22} color={C.primary} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero image ── */}
        <View style={styles.heroWrap}>
          <Image
            source={{ uri: product.imageUrl }}
            style={styles.heroImage}
            contentFit="contain"
            transition={300}
          />
          {/* Dots indicator */}
          <View style={styles.dotsRow}>
            <View style={styles.dotActive} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
          {/* Favourite */}
          <Pressable
            style={styles.wishBtn}
            onPress={() => setWished((v) => !v)}
            hitSlop={8}
          >
            <MaterialCommunityIcons
              name={wished ? 'heart' : 'heart-outline'}
              size={20}
              color={wished ? '#e53e3e' : C.primary}
            />
          </Pressable>
        </View>

        {/* ── Product info ── */}
        <View style={styles.infoSection}>
          <View style={styles.infoTop}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.seriesLabel}>
                {(product.brand || 'PHARMACARE').toUpperCase()}
              </Text>
              <Text style={styles.productName}>{product.name}</Text>
            </View>
            <View style={styles.ratingChip}>
              <MaterialCommunityIcons name="star" size={14} color="#f2b940" />
              <Text style={styles.ratingChipText}>{Number(reviewSummary.averageRating || 0).toFixed(1)}</Text>
            </View>
          </View>

          <Text style={styles.description} numberOfLines={4}>
            {product.description ||
              product.audience ||
              'Sản phẩm y tế chất lượng cao, được thiết kế để đảm bảo độ chính xác và an toàn trong sử dụng hàng ngày.'}
          </Text>

          {/* Price + quantity stepper */}
          <View style={styles.priceRow}>
            <View style={{ gap: 2 }}>
              <Text style={styles.priceLabel}>Đơn giá</Text>
              <Text style={styles.price}>{product.priceLabel}</Text>
            </View>
            <View style={styles.steppersWrap}>
              <Pressable
                style={styles.stepperBtn}
                onPress={() => setQuantity((v) => Math.max(1, v - 1))}
              >
                <MaterialCommunityIcons name="minus" size={16} color={C.primary} />
              </Pressable>
              <Text style={styles.qtyText}>{String(quantity).padStart(2, '0')}</Text>
              <Pressable
                style={[styles.stepperBtn, styles.stepperBtnActive]}
                onPress={() => setQuantity((v) => v + 1)}
              >
                <MaterialCommunityIcons name="plus" size={16} color={C.white} />
              </Pressable>
            </View>
          </View>
        </View>

        {/* ── Tabs ── */}
        <View style={styles.section}>
          {/* Tab bar */}
          <View style={styles.tabBar}>
            {TABS.map((tab) => (
              <Pressable
                key={tab}
                style={styles.tabItem}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabLabel, activeTab === tab && styles.tabLabelActive]}>
                  {tab}
                </Text>
                <View style={[styles.tabDot, activeTab === tab && styles.tabDotActive]} />
              </Pressable>
            ))}
          </View>

          {/* Tab content */}
          {activeTab === 'Mô tả' && (
            <View style={styles.tabContent}>
              {/* Feature grid 2x2 */}
              <View style={styles.featureGrid}>
                {FEATURES.map((f) => (
                  <View key={f.title} style={styles.featureTile}>
                    <MaterialCommunityIcons name={f.icon as any} size={24} color={C.primary} />
                    <Text style={styles.featureTitle}>{f.title}</Text>
                    <Text style={styles.featureDesc}>{f.desc}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {activeTab === 'Thành phần' && (
            <View style={styles.tabContent}>
              {infoRows.map((row) => (
                <View key={row.label} style={styles.ingredientRow}>
                  <Text style={styles.ingredientLabel}>{row.label}</Text>
                  <Text style={styles.ingredientValue}>{row.value}</Text>
                </View>
              ))}
              {product.warnings ? (
                <View style={styles.warningBox}>
                  <MaterialCommunityIcons name="alert" size={16} color="#8a6400" />
                  <Text style={styles.warningText}>{product.warnings}</Text>
                </View>
              ) : null}
            </View>
          )}

          {activeTab === 'Đánh giá' && (
            <View style={styles.tabContent}>
              <View style={styles.ratingOverview}>
                <Text style={styles.ratingBig}>{Number(reviewSummary.averageRating || 0).toFixed(1)}</Text>
                <Stars rating={reviewSummary.averageRating || 0} />
                <Text style={styles.ratingCount}>từ {reviewSummary.totalReviews || 0} đánh giá</Text>
              </View>
              {[5, 4, 3, 2, 1].map((star) => {
                const count = reviewSummary.ratingCounts?.[star] || 0;
                const total = Math.max(1, reviewSummary.totalReviews || 1);
                const percent = Math.round((count / total) * 100);
                return (
                  <View key={star} style={styles.ratingBar}>
                    <Text style={styles.ratingBarLabel}>{star}★</Text>
                    <View style={styles.ratingTrack}>
                      <View
                        style={[
                          styles.ratingFill,
                          { width: `${percent}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.ratingBarPct}>{percent}%</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* ── Upsell card ── */}
        <View style={styles.upsellCard}>
          <View style={styles.upsellBlob} />
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.upsellTitle}>Bảo hành Care+</Text>
            <Text style={styles.upsellDesc}>
              Bảo hành mở rộng 2 năm với thay thế ngay lập tức.
            </Text>
            <Pressable style={styles.upsellLink}>
              <Text style={styles.upsellLinkText}>Tìm hiểu thêm</Text>
              <MaterialCommunityIcons name="arrow-right" size={14} color={C.primary} />
            </Pressable>
          </View>
          <View style={styles.upsellIconWrap}>
            <MaterialCommunityIcons name="shield-star" size={52} color={C.primary} />
          </View>
        </View>

        {/* ── Related products ── */}
        {related.length > 0 && (
          <View style={styles.relatedSection}>
            <Text style={styles.relatedTitle}>Sản phẩm liên quan</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.relatedRow}
            >
              {related.map((item: any) => (
                <Pressable
                  key={String(item.id)}
                  style={styles.relatedCard}
                  onPress={() => router.replace(`/product/${item.id}`)}
                >
                  <Image
                    source={{ uri: item.imageUrl }}
                    style={styles.relatedImage}
                    contentFit="contain"
                  />
                  <Text numberOfLines={2} style={styles.relatedName}>{item.name}</Text>
                  <Text style={styles.relatedPrice}>{item.priceLabel}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Bottom spacing for sticky bar */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── Sticky bottom bar ── */}
      <View style={styles.stickyBar}>
        {addedMsg ? (
          <View style={styles.addedMsg}>
            <MaterialCommunityIcons name="check-circle" size={16} color={C.success} />
            <Text style={styles.addedMsgText}>{addedMsg}</Text>
          </View>
        ) : null}
        <View style={styles.stickyBtns}>
          <Pressable style={styles.cartBtn} onPress={handleAdd}>
            <MaterialCommunityIcons name="shopping-outline" size={20} color={C.primary} />
            <Text style={styles.cartBtnText}>Thêm vào giỏ</Text>
          </Pressable>
          <Pressable
            style={styles.buyBtn}
            onPress={async () => {
              await handleAdd();
              router.push('/checkout');
            }}
          >
            <Text style={styles.buyBtnText}>Mua ngay</Text>
            <MaterialCommunityIcons name="lightning-bolt" size={20} color={C.white} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.surface,
  },
  content: {
    gap: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 32,
  },
  errorText: {
    fontSize: 15,
    color: C.error,
    textAlign: 'center',
    lineHeight: 22,
  },
  backBtn: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: C.primaryFixed,
  },
  backBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.primary,
  },

  // ── Top bar ──
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: C.surface,
    borderBottomWidth: 1,
    borderBottomColor: C.surfaceHigh,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.surfaceHigh,
  },
  topTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: C.primary,
    marginHorizontal: 8,
  },

  // ── Hero ──
  heroWrap: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: C.surfaceLow,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  dotsRow: {
    position: 'absolute',
    bottom: 18,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  dotActive: {
    width: 24,
    height: 6,
    borderRadius: 999,
    backgroundColor: C.primary,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  wishBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: 'rgba(247,249,251,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },

  // ── Product info ──
  infoSection: {
    gap: 14,
  },
  infoTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  seriesLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
    color: C.primary,
  },
  productName: {
    fontSize: 26,
    fontWeight: '900',
    color: C.onSurface,
    lineHeight: 32,
    letterSpacing: -0.5,
  },
  ratingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: C.surfaceHigh,
  },
  ratingChipText: {
    fontSize: 13,
    fontWeight: '800',
    color: C.onSurface,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: C.textMuted,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.white,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    shadowColor: 'rgba(0,92,171,0.04)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 2,
  },
  priceLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: C.outline,
  },
  price: {
    fontSize: 24,
    fontWeight: '900',
    color: C.primary,
    letterSpacing: -0.5,
  },
  steppersWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: C.surfaceContainer,
    borderRadius: 16,
    padding: 6,
  },
  stepperBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.white,
  },
  stepperBtnActive: {
    backgroundColor: C.primary,
  },
  qtyText: {
    minWidth: 32,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '800',
    color: C.onSurface,
  },

  // ── Tabs ──
  section: {
    gap: 16,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 28,
  },
  tabItem: {
    alignItems: 'center',
    gap: 5,
  },
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
  },
  tabLabelActive: {
    fontWeight: '800',
    color: C.primary,
  },
  tabDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: 'transparent',
  },
  tabDotActive: {
    backgroundColor: C.primary,
  },
  tabContent: {
    gap: 12,
  },

  // ── Feature grid ──
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  featureTile: {
    width: (SCREEN_W - 40 - 12) / 2,
    backgroundColor: C.surfaceLow,
    borderRadius: 20,
    padding: 18,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  featureTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: C.onSurface,
  },
  featureDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: C.textMuted,
  },

  // ── Ingredient tab ──
  ingredientRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.surfaceHigh,
    gap: 4,
  },
  ingredientLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: C.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  ingredientValue: {
    fontSize: 14,
    fontWeight: '600',
    color: C.onSurface,
    lineHeight: 20,
  },
  warningBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: '#fff6d7',
    borderRadius: 14,
    padding: 14,
    alignItems: 'flex-start',
    marginTop: 4,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: '#7a5200',
  },

  // ── Rating tab ──
  ratingOverview: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  ratingBig: {
    fontSize: 52,
    fontWeight: '900',
    color: C.onSurface,
    letterSpacing: -2,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingNum: {
    fontSize: 13,
    fontWeight: '700',
    color: C.textMuted,
    marginLeft: 4,
  },
  ratingCount: {
    fontSize: 13,
    color: C.textMuted,
  },
  ratingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ratingBarLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: C.textMuted,
    width: 24,
  },
  ratingTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    backgroundColor: C.surfaceHigh,
    overflow: 'hidden',
  },
  ratingFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: '#f2b940',
  },
  ratingBarPct: {
    fontSize: 12,
    fontWeight: '600',
    color: C.textMuted,
    width: 32,
    textAlign: 'right',
  },

  // ── Upsell card ──
  upsellCard: {
    backgroundColor: 'rgba(0,92,171,0.05)',
    borderRadius: 28,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    overflow: 'hidden',
  },
  upsellBlob: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.6)',
    right: -20,
    top: -20,
  },
  upsellTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: C.primary,
  },
  upsellDesc: {
    fontSize: 12,
    lineHeight: 18,
    color: C.textMuted,
  },
  upsellLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  upsellLinkText: {
    fontSize: 12,
    fontWeight: '800',
    color: C.primary,
    textDecorationLine: 'underline',
  },
  upsellIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 999,
    backgroundColor: 'rgba(0,92,171,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  // ── Related ──
  relatedSection: {
    gap: 14,
  },
  relatedTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.onSurface,
    letterSpacing: -0.3,
  },
  relatedRow: {
    gap: 12,
    paddingRight: 4,
  },
  relatedCard: {
    width: 160,
    borderRadius: 20,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.surfaceHigh,
    padding: 12,
    gap: 8,
  },
  relatedImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
    backgroundColor: C.surfaceLow,
  },
  relatedName: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '700',
    color: C.onSurface,
  },
  relatedPrice: {
    fontSize: 14,
    fontWeight: '900',
    color: C.primary,
  },

  // ── Skeleton ──
  skHero: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 28,
    backgroundColor: C.surfaceHigh,
  },

  // ── Sticky bar ──
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderTopWidth: 1,
    borderTopColor: C.surfaceHigh,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 8,
  },
  addedMsg: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
  },
  addedMsgText: {
    fontSize: 13,
    fontWeight: '700',
    color: C.success,
  },
  stickyBtns: {
    flexDirection: 'row',
    gap: 12,
  },
  cartBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(0,92,171,0.2)',
  },
  cartBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: C.primary,
  },
  buyBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: C.primaryContainer,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  buyBtnText: {
    fontSize: 14,
    fontWeight: '800',
    color: C.white,
  },
});
