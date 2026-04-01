import { Image } from 'expo-image';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import TopBar from '@/components/TopBar';

import { useCart } from '@/context/cart-context';
import { formatCurrency } from '@/lib/catalog-api';

// ─── Colour tokens (matching HTML design) ────────────────────────────────────
const C = {
  primary: '#005cab',
  primaryFixed: '#d4e3ff',
  tertiary: '#006384',
  surface: '#f7f9fb',
  surfaceLow: '#f2f4f6',
  surfaceContainer: '#eceef0',
  surfaceHigh: '#e6e8ea',
  surfaceHighest: '#e0e3e5',
  white: '#ffffff',
  onSurface: '#191c1e',
  textMuted: '#404753',
  outline: '#707785',
  outlineVariant: '#c0c7d6',
  error: '#ba1a1a',
  success: '#15a46f',
};

export default function CartScreen() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const total = subtotal; // No VAT implemented in new design summary, just subtotal

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopBar />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.title}>Giỏ hàng của bạn</Text>
          <Text style={styles.subtitle}>Kiểm tra lại sản phẩm rước khi thanh toán.</Text>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons name="cart-off" size={48} color={C.outlineVariant} />
            <Text style={styles.emptyTitle}>Giỏ hàng trống</Text>
            <Text style={styles.emptySubtitle}>Quay lại trang sản phẩm để chọn thêm sản phẩm vào giỏ hàng.</Text>
            <Pressable style={styles.shopBtn} onPress={() => router.push('/(tabs)/products')}>
              <Text style={styles.shopBtnText}>Khám phá ngay</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.list}>
            {items.map((item) => (
              <View key={String(item.productId)} style={styles.itemCard}>
                <Pressable
                  onPress={() => router.push(`/product/${item.productId}`)}
                  style={styles.itemImageWrap}
                >
                  <Image
                    source={{ uri: item.product.imageUrl }}
                    style={styles.itemImage}
                    contentFit="contain"
                    transition={200}
                  />
                </Pressable>

                <View style={styles.itemBody}>
                  <View style={styles.itemTop}>
                    <Text style={styles.itemBrand}>{(item.product.brand || 'PHARMACARE').toUpperCase()}</Text>
                    <Pressable
                      style={styles.removeBtn}
                      onPress={() => removeItem(item.productId)}
                      hitSlop={8}
                    >
                      <MaterialCommunityIcons name="delete-outline" size={20} color={C.outline} />
                    </Pressable>
                  </View>
                  
                  <Text style={styles.itemName} numberOfLines={2}>{item.product.name}</Text>

                  <View style={styles.itemActions}>
                    <Text style={styles.itemPrice}>{item.product.priceLabel}</Text>
                    <View style={styles.steppersForm}>
                      <Pressable
                        style={styles.stepperBtn}
                        onPress={() => updateQuantity(item.productId, item.quantity - 1)}
                      >
                        <MaterialCommunityIcons name="minus" size={16} color={C.primary} />
                      </Pressable>
                      <Text style={styles.qtyText}>{item.quantity}</Text>
                      <Pressable
                        style={styles.stepperBtn}
                        onPress={() => updateQuantity(item.productId, item.quantity + 1)}
                      >
                        <MaterialCommunityIcons name="plus" size={16} color={C.primary} />
                      </Pressable>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* ── Summary ── */}
        {items.length > 0 && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Tổng kết đơn hàng</Text>
            
            <View style={styles.summaryRows}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tạm tính</Text>
                <Text style={styles.summaryValue}>{formatCurrency(subtotal)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Vận chuyển</Text>
                <Text style={styles.summaryValueHighlight}>MIỄN PHÍ</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Giảm giá</Text>
                <Text style={styles.summaryValueDiscount}>-0 ₫</Text>
              </View>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
              <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
            </View>

            <View style={styles.trustBox}>
              <MaterialCommunityIcons name="shield-check" size={18} color={C.primary} />
              <Text style={styles.trustText}>
                Tất cả sản phẩm đều đạt chuẩn y tế và thanh toán an toàn tuyệt đối.
              </Text>
            </View>
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── Checkout Sticky Bar ── */}
      {items.length > 0 && (
        <View style={styles.stickyBar}>
          <Pressable style={styles.checkoutBtn} onPress={() => router.push('/checkout')}>
            <Text style={styles.checkoutBtnText}>THANH TOÁN</Text>
            <MaterialCommunityIcons name="chevron-right" size={24} color={C.white} />
          </Pressable>
        </View>
      )}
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 20,
  },

  // Top Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'rgba(247, 249, 251, 0.9)',
    borderBottomWidth: 1,
    borderBottomColor: C.surfaceContainer,
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBtn: {
    padding: 6,
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: C.primary,
  },

  // Header
  header: {
    marginTop: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: C.primary,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: C.textMuted,
    marginTop: 4,
  },

  // Empty State
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.white,
    borderRadius: 24,
    padding: 40,
    gap: 12,
    marginTop: 20,
    borderWidth: 1,
    borderColor: C.surfaceContainer,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.onSurface,
  },
  emptySubtitle: {
    fontSize: 14,
    color: C.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  shopBtn: {
    marginTop: 12,
    backgroundColor: C.primaryFixed,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 16,
  },
  shopBtnText: {
    color: C.primary,
    fontWeight: '800',
  },

  // List & Cards
  list: {
    gap: 12,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: C.white,
    borderRadius: 20,
    padding: 12,
    gap: 12,
    shadowColor: 'rgba(0,92,171,0.04)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 2,
    alignItems: 'center',
  },
  itemImageWrap: {
    width: 80,
    height: 80,
    backgroundColor: C.surfaceLow,
    borderRadius: 14,
    overflow: 'hidden',
  },
  itemImage: {
    width: '100%',
    height: '100%',
  },
  itemBody: {
    flex: 1,
    gap: 4,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemBrand: {
    fontSize: 9,
    fontWeight: '800',
    color: C.tertiary,
    letterSpacing: 0.8,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: C.onSurface,
    lineHeight: 18,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: '900',
    color: C.primary,
  },
  steppersForm: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surfaceLow,
    borderRadius: 999,
    padding: 2,
    borderWidth: 1,
    borderColor: 'rgba(192, 199, 214, 0.2)',
  },
  stepperBtn: {
    width: 28,
    height: 28,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    minWidth: 26,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '800',
    color: C.onSurface,
  },
  removeBtn: {
    padding: 4,
  },

  // Summary
  summaryCard: {
    marginTop: 16,
    backgroundColor: C.surfaceLow,
    borderRadius: 28,
    padding: 24,
    marginBottom: 80,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.onSurface,
    marginBottom: 16,
  },
  summaryRows: {
    gap: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 14,
    color: C.textMuted,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '700',
    color: C.onSurface,
  },
  summaryValueHighlight: {
    fontSize: 14,
    fontWeight: '700',
    color: C.tertiary,
  },
  summaryValueDiscount: {
    fontSize: 14,
    fontWeight: '700',
    color: C.error,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(192, 199, 214, 0.4)',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: '900',
    color: C.onSurface,
  },
  totalValue: {
    fontSize: 26,
    fontWeight: '900',
    color: C.primary,
    letterSpacing: -0.5,
  },
  trustBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    backgroundColor: 'rgba(224, 227, 229, 0.5)',
    padding: 12,
    borderRadius: 14,
  },
  trustText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: C.textMuted,
  },

  // Sticky Bar
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderTopColor: C.surfaceContainer,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#005cab',
    paddingVertical: 18,
    borderRadius: 20,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
  checkoutBtnText: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 1,
    color: C.white,
  },
});
