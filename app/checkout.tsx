import { useEffect, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '@/context/auth-context';
import { useCart } from '@/context/cart-context';
import { formatCurrency } from '@/lib/catalog-api';
import { computeQuote, placeOrder, OrderCheckoutRequest, CheckoutQuoteResponse } from '@/lib/order-api';
import { initiatePayment } from '@/lib/payment-api';
import DiscountSheet from '@/components/DiscountSheet';
import AddressSheet, { DeliveryInfo } from '@/components/AddressSheet';

const C = {
  primary: '#005cab',
  primaryFixed: '#d4e3ff',
  tertiary: '#006384',
  surface: '#f7f9fb',
  surfaceLow: '#f2f4f6',
  surfaceContainer: '#eceef0',
  surfaceHighest: '#e0e3e5',
  white: '#ffffff',
  onSurface: '#191c1e',
  textMuted: '#404753',
  outline: '#707785',
  outlineVariant: '#c0c7d6',
  error: '#ba1a1a',
  success: '#15a46f',
};

export default function CheckoutScreen() {
  const { items, subtotal, cartUserId, clearCart } = useCart();
  const { token, user } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [shippingMethod, setShippingMethod] = useState('STANDARD');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [promoCode, setPromoCode] = useState<string | null>(null);
  
  const [quote, setQuote] = useState<CheckoutQuoteResponse | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  
  const [showDiscountSheet, setShowDiscountSheet] = useState(false);
  const [showAddressSheet, setShowAddressSheet] = useState(false);

  const [deliveryInfo, setDeliveryInfo] = useState<DeliveryInfo>({
    address: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      addressLine: '123 Đường Lê Lợi',
      provinceName: 'Hồ Chí Minh',
      provinceCode: '79',
      districtName: 'Quận 1',
      districtCode: '760',
      wardName: 'Phường Bến Thành',
      wardCode: '26734',
    },
    note: '',
  });

  useEffect(() => {
    fetchQuote();
  }, [promoCode, shippingMethod, items]);

  const fetchQuote = async () => {
    if (items.length === 0) return;
    setQuoteLoading(true);
    try {
      const payload: OrderCheckoutRequest = {
        userId: cartUserId,
        items: items.map((i) => ({
          productId: String(i.productId),
          productName: i.product.name,
          unitPrice: i.product.priceValue,
          quantity: i.quantity,
        })),
        shippingMethod,
        paymentMethod,
        promoCode: promoCode || undefined,
      };
      const res = await computeQuote(payload, token);
      setQuote(res);
    } catch (e) {
      console.log('Error fetching quote', e);
      Alert.alert('Chưa áp dụng ưu đãi hợp lệ', 'Mã giảm giá có thể đã sai hoặc hết hạn. Tạm tính sẽ được cập nhật lại.');
      setPromoCode(null);
    } finally {
      setQuoteLoading(false);
    }
  };

  const handleCheckout = async () => {
    if (items.length === 0) {
      Alert.alert('Giỏ hàng trống', 'Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.');
      return;
    }

    setLoading(true);
    try {
      // 1. Snapshot full request
      const payload: OrderCheckoutRequest = {
        userId: cartUserId,
        items: items.map((i) => ({
          productId: String(i.productId),
          productName: i.product.name,
          unitPrice: i.product.priceValue,
          quantity: i.quantity,
        })),
        shippingMethod,
        paymentMethod,
        promoCode: promoCode || undefined,
        note: deliveryInfo.note || undefined,
        shippingAddress: deliveryInfo.address,
      };

      // 2. Place Order (generates OrderId and triggers Outbox for Inventory)
      const res = await placeOrder(payload, token);
      
      clearCart();

      // 3. Payment Processing
      if (paymentMethod === 'VNPAY') {
        const initRes = await initiatePayment({
          orderId: res.orderId,
          amount: quote?.grandTotal || subtotal,
          provider: 'VNPAY',
        }, token);

        if (initRes && initRes.paymentUrl) {
          Linking.openURL(initRes.paymentUrl);
        }
      }

      Alert.alert('Đặt hàng thành công!', 'Đơn hàng của bạn đã được ghi nhận hệ thống.', [
        { text: 'Trở về trang chủ', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (error) {
      Alert.alert('Lỗi', error instanceof Error ? error.message : 'Không thể thanh toán. Thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* ── Top bar ── */}
      <View style={styles.topBar}>
        <View style={styles.topLeft}>
          <Pressable style={styles.iconBtn} onPress={() => router.back()} hitSlop={8}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={C.primary} />
          </Pressable>
          <Text style={styles.topTitle}>Thanh toán</Text>
        </View>
        <View style={styles.avatarWrap}>
          <Image
            source={{
              uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBglyV-RE6nWbi07gnA23HwmfNMyl7dUrz5h0R8J-NnECln20X5bwSCR8nua4D0tEqHVGwV1bWbPtqXYo7774_brVpZvsYzIakaTMfwMe9fQ86TJ0kwePqWlT7BvF8v1kiQuBscL4BNytcJccejH8ebb20Gqf0_YR2bNEgPBKfEGbrZ09VxkQeoRUp2IFgpGIlJHnx9XAhjY8j0r10hI3NftSMWhPgd54sz_BJhGGOcDLGgc8g8l97KJAMT2MgNvcW5c4Kzmv6ddr5I',
            }}
            style={styles.avatar}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ── Thong tin giao hang ── */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Thông tin giao hàng</Text>
            <Pressable onPress={() => setShowAddressSheet(true)} hitSlop={8}>
              <Text style={styles.editLink}>Chỉnh sửa</Text>
            </Pressable>
          </View>
          <View style={styles.shippingCard}>
            <View style={styles.shippingIconBox}>
              <MaterialCommunityIcons name="map-marker" size={20} color={C.primary} />
            </View>
            <View style={styles.shippingBody}>
               <Text style={styles.shippingName}>
                 {deliveryInfo.address.fullName || (user?.fullName || 'Chưa có thông tin')}
               </Text>
               <Text style={styles.shippingText}>
                 {deliveryInfo.address.phone || (user?.phone || 'Chưa có SĐT')}
               </Text>
               <Text style={styles.shippingText} numberOfLines={2}>
                 {deliveryInfo.address.addressLine || 'Chưa cập nhật địa chỉ'}
               </Text>
               {deliveryInfo.note ? (
                 <Text style={styles.shippingNote}>
                   <Text style={{ fontWeight: '700' }}>Ghi chú: </Text>{deliveryInfo.note}
                 </Text>
               ) : null}
            </View>
          </View>
        </View>

        {/* ── Phuong thuc thanh toan ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
          
          <View style={styles.methodsGrid}>
            <Pressable 
              style={[styles.methodCard, paymentMethod === 'COD' && styles.methodActive]}
              onPress={() => setPaymentMethod('COD')}
            >
              <MaterialCommunityIcons name="truck-delivery" size={24} color={paymentMethod === 'COD' ? C.primary : C.onSurface} />
              <Text style={[styles.methodText, paymentMethod === 'COD' && { color: C.primary }]}>Thanh toán khi nhận hàng (COD)</Text>
            </Pressable>

            <Pressable 
              style={[styles.methodCard, paymentMethod === 'VNPAY' && styles.methodActive]}
              onPress={() => setPaymentMethod('VNPAY')}
            >
              <View style={styles.vnpayIcon}>
                <Text style={styles.vnpayText}>VN</Text>
              </View>
              <Text style={[styles.methodText, paymentMethod === 'VNPAY' && { color: C.primary }]}>Thanh toán qua Ví điện tử VNPAY</Text>
            </Pressable>
          </View>
        </View>

        {/* ── Ma Giam Gia ── */}
        <View style={styles.section}>
           <Pressable style={styles.couponCard} onPress={() => setShowDiscountSheet(true)}>
             <View style={styles.couponLeft}>
                <MaterialCommunityIcons name="ticket-percent" size={24} color={quote?.discountAmount ? C.success : C.primary} />
                <View>
                  <Text style={styles.couponTitle}>Mã ưu đãi (Coupon)</Text>
                  {promoCode ? (
                    <Text style={[styles.couponSubtitle, { color: C.success }]}>Áp dụng mã: {promoCode}</Text>
                  ) : (
                    <Text style={styles.couponSubtitle}>Chọn mã giảm giá</Text>
                  )}
                </View>
             </View>
             <MaterialCommunityIcons name="chevron-right" size={24} color={C.outline} />
           </Pressable>
        </View>

        {/* ── Tom tat don hang ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Tóm tắt đơn hàng</Text>
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tạm tính</Text>
              <Text style={styles.summaryVal}>{formatCurrency(quote ? quote.subtotal : subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
              {quoteLoading ? <ActivityIndicator size="small" /> : (
                <Text style={styles.summaryVal}>{quote ? formatCurrency(quote.shippingFee) : '...'}</Text>
              )}
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Giảm giá</Text>
              <Text style={styles.summaryDiscount}>
                {quote?.discountAmount ? `-${formatCurrency(quote.discountAmount)}` : '0đ'}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Tổng cộng</Text>
              <Text style={styles.totalVal}>{formatCurrency(quote ? quote.grandTotal : subtotal)}</Text>
            </View>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── Bottom Bar ── */}
      <View style={styles.bottomBar}>
        <Pressable 
          style={styles.payBtn} 
          onPress={handleCheckout} 
          disabled={loading || quoteLoading}
        >
          {loading ? (
            <ActivityIndicator color={C.white} />
          ) : (
            <>
              <Text style={styles.payBtnText}>Xác nhận thanh toán</Text>
              <MaterialCommunityIcons name="arrow-right" size={20} color={C.white} />
            </>
          )}
        </Pressable>
        <Text style={styles.secureText}>GIAO DỊCH AN TOÀN ĐƯỢC BẢO MẬT BỞI AZURE HEALTH</Text>
      </View>

      <DiscountSheet 
        visible={showDiscountSheet} 
        onClose={() => setShowDiscountSheet(false)}
        selectedCode={promoCode}
        onSelect={(code) => setPromoCode(code)}
        subtotal={subtotal}
      />

      <AddressSheet 
        visible={showAddressSheet}
        onClose={() => setShowAddressSheet(false)}
        onSave={(info) => {
          setDeliveryInfo(info);
          setShowAddressSheet(false);
        }}
        initialInfo={deliveryInfo}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.surface },
  content: { padding: 24, gap: 32 },

  // Top bar
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBtn: { padding: 4 },
  topTitle: { fontSize: 18, fontWeight: '800', color: C.onSurface },
  avatarWrap: { width: 32, height: 32, borderRadius: 16, overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },

  // Sections
  section: { gap: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: C.onSurface },
  editLink: { fontSize: 14, fontWeight: '700', color: C.primary },

  // Shipping
  shippingCard: {
    flexDirection: 'row',
    backgroundColor: C.white,
    padding: 24,
    borderRadius: 20,
    gap: 16,
    shadowColor: 'rgba(0,92,171,0.06)',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 4,
  },
  shippingIconBox: { backgroundColor: C.primaryFixed, padding: 10, borderRadius: 12 },
  shippingBody: { flex: 1, gap: 4 },
  shippingName: { fontSize: 16, fontWeight: '700', color: C.onSurface, marginBottom: 2 },
  shippingText: { fontSize: 14, color: C.textMuted, lineHeight: 20 },
  shippingNote: { fontSize: 13, color: C.tertiary, lineHeight: 18, marginTop: 4, fontStyle: 'italic' },

  // Methods Grid
  methodsGrid: { gap: 12 },
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: C.white,
    padding: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  methodActive: {
    borderColor: C.primary,
    backgroundColor: C.primaryFixed + '40', // slightly tinted
  },
  methodText: { fontSize: 15, fontWeight: '700', color: C.onSurface },
  vnpayIcon: {
    width: 24, height: 24,
    backgroundColor: '#005cab',
    borderRadius: 4,
    alignItems: 'center', justifyContent: 'center',
  },
  vnpayText: { color: '#fff', fontSize: 12, fontWeight: '900' },

  // Coupon
  couponCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.surfaceHighest,
    padding: 16,
    borderRadius: 16,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: C.outlineVariant,
  },
  couponLeft: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  couponTitle: { fontSize: 14, fontWeight: '700', color: C.textMuted },
  couponSubtitle: { fontSize: 15, fontWeight: '800', color: C.onSurface },

  // Summary
  summaryCard: { backgroundColor: C.surfaceLow, borderRadius: 24, padding: 24, gap: 16 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { fontSize: 15, color: C.textMuted },
  summaryVal: { fontSize: 15, fontWeight: '600', color: C.onSurface },
  summaryDiscount: { fontSize: 15, fontWeight: '700', color: C.error },
  divider: { height: 1, backgroundColor: C.outlineVariant, opacity: 0.2, marginVertical: 4 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: { fontSize: 18, fontWeight: '800', color: C.onSurface },
  totalVal: { fontSize: 24, fontWeight: '900', color: C.primary },

  // Bottom Bar
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40,
  },
  payBtn: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
    backgroundColor: C.primary, paddingVertical: 18, borderRadius: 16,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3, shadowRadius: 20, elevation: 8,
  },
  payBtnText: { color: C.white, fontSize: 16, fontWeight: '800' },
  secureText: {
    textAlign: 'center', fontSize: 10, fontWeight: '700',
    marginTop: 16, color: C.textMuted, letterSpacing: 0.5,
  },
});
