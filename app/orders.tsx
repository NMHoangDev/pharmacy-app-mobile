import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TopBar from '@/components/TopBar';
import { useAuth } from '@/context/auth-context';
import { listOrders } from '@/lib/order-api';
import { formatCurrency } from '@/lib/catalog-api';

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

const FILTER_TABS = ['Tất cả', 'Đang giao', 'Đã giao', 'Đã hủy'];

export default function OrdersScreen() {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      if (user?.id && token) {
        fetchOrders();
      }
    }, [user, token])
  );

  const fetchOrders = async () => {
    if (!user?.id || !token) return;
    setLoading(true);
    try {
      const data = await listOrders(user.id, token);
      setOrders(data || []);
    } catch (e) {
      console.log('Error loading orders', e);
    } finally {
      setLoading(false);
    }
  };

  const getOrderStatusLabel = (status: string) => {
    const s = String(status || '').toUpperCase();
    if (['DRAFT', 'PENDING_PAYMENT', 'PLACED'].includes(s)) return 'Chờ xác nhận';
    if (['CONFIRMED'].includes(s)) return 'Đang xử lý';
    if (['SHIPPING'].includes(s)) return 'Đang giao';
    if (['COMPLETED'].includes(s)) return 'Đã giao';
    if (['CANCELED', 'FAILED'].includes(s)) return 'Đã hủy';
    return s || 'Đang cập nhật';
  };

  const getStatusColor = (statusLabel: string) => {
    if (statusLabel === 'Đang giao') return { bg: '#e0f2fe', text: '#0284c7' }; // light blue
    if (statusLabel === 'Đã giao') return { bg: '#dcfce7', text: '#16a34a' }; // light green
    if (statusLabel === 'Đã hủy') return { bg: '#fee2e2', text: '#dc2626' }; // light red
    return { bg: '#f1f5f9', text: '#475569' }; // gray
  };

  const filteredOrders = orders.filter((o) => {
    // Basic search by ID or items
    const matchSearch =
      !searchQuery ||
      o.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.orderCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.items?.some((i: any) => i.productName?.toLowerCase().includes(searchQuery.toLowerCase()));

    // Filter by tab
    const statusLabel = getOrderStatusLabel(o.status);
    let matchFilter = true;
    if (activeFilter === 'Đang giao') {
      matchFilter = ['Đang xử lý', 'Đang giao', 'Chờ xác nhận'].includes(statusLabel);
    } else if (activeFilter === 'Đã giao') {
      matchFilter = statusLabel === 'Đã giao';
    } else if (activeFilter === 'Đã hủy') {
      matchFilter = statusLabel === 'Đã hủy';
    }

    return matchSearch && matchFilter;
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* ── Top Bar Container ── */}
      <View style={{ backgroundColor: C.white, zIndex: 10 }}>
        <TopBar />
        <View style={styles.subHeader}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={C.primary} />
            <Text style={styles.backText}>Quay lại</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        data={filteredOrders}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={
          <>
            <View style={styles.headerTitleBox}>
              <Text style={styles.title}>Lịch sử đơn hàng</Text>
              <Text style={styles.subtitle}>Theo dõi các đơn hàng thiết bị y tế và dược phẩm của bạn.</Text>
            </View>

            {/* ── Search & Filter Tool ── */}
            <View style={styles.searchTool}>
              <View style={styles.searchBox}>
                <MaterialCommunityIcons name="magnify" size={20} color={C.outline} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Tìm kiếm đơn hàng..."
                  placeholderTextColor={C.outline}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>
              <Pressable style={styles.filterBtn}>
                <MaterialCommunityIcons name="filter-variant" size={20} color={C.primary} />
              </Pressable>
            </View>

            {/* ── Filter Chips ── */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
              {FILTER_TABS.map((tab) => {
                const isActive = activeFilter === tab;
                return (
                  <Pressable
                    key={tab}
                    style={[styles.chip, isActive && styles.chipActive]}
                    onPress={() => setActiveFilter(tab)}
                  >
                    <Text style={[styles.chipText, isActive && styles.chipTextActive]}>{tab}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
            
            {loading && <ActivityIndicator color={C.primary} style={{ marginTop: 40 }} />}
            {!loading && filteredOrders.length === 0 && (
               <View style={styles.emptyBox}>
                 <MaterialCommunityIcons name="package-variant" size={48} color={C.surfaceHigh} />
                 <Text style={styles.emptyText}>Không tìm thấy đơn hàng nào phù hợp.</Text>
               </View>
            )}
            
            <View style={{ height: 24 }} />
          </>
        }
        renderItem={({ item, index }) => {
          const statusLabel = getOrderStatusLabel(item.status);
          const colorObj = getStatusColor(statusLabel);
          
          // Mimicking the asymmetrical look: 
          // First item could be large, others smaller. We'll alternate styles slightly for rich UI.
          const isFeatured = index === 0;

          if (isFeatured) {
            return (
              <View style={styles.cardFeatured}>
                <View style={[styles.cardBgDeco, { backgroundColor: colorObj.bg }]} />
                <View style={styles.cardFeaturedInner}>
                  <View style={styles.featuredImgBox}>
                    <MaterialCommunityIcons name="pill" size={40} color={C.surfaceHigh} />
                  </View>
                  <View style={styles.featuredBody}>
                    <View style={styles.featuredTopRow}>
                      <View style={[styles.badge, { backgroundColor: colorObj.bg }]}>
                        <Text style={[styles.badgeText, { color: colorObj.text }]}>{statusLabel}</Text>
                      </View>
                      <Text style={styles.orderId}>ID: #{item.orderCode || item.id?.split('-')[0]}</Text>
                    </View>
                    
                    <Text style={styles.featuredTitle} numberOfLines={2}>
                      {item.items?.[0]?.productName || 'Đơn hàng Pharmacare'} {item.items?.length > 1 ? `và ${item.items.length - 1} sp khác` : ''}
                    </Text>
                    <Text style={styles.dateText}>
                       Ngày Tạo: {new Date(item.createdAt || Date.now()).toLocaleDateString('vi-VN')}
                    </Text>
                    <Text style={styles.featuredPrice}>{formatCurrency(item.totalAmount)}</Text>
                  </View>
                </View>
                <View style={styles.featuredActions}>
                  <Pressable style={styles.trackBtn}>
                    <Text style={styles.trackBtnText}>Theo dõi ngay</Text>
                  </Pressable>
                  <Pressable style={styles.moreBtn}>
                    <MaterialCommunityIcons name="dots-horizontal" size={24} color={C.primary} />
                  </Pressable>
                </View>
              </View>
            );
          }

          // Normal compact item
          return (
            <Pressable style={styles.cardCompact}>
              <View style={styles.compactImgBox}>
                 <MaterialCommunityIcons name="medical-bag" size={28} color={C.surfaceHigh} />
              </View>
              <View style={styles.compactBody}>
                <Text style={[styles.compactStatus, { color: colorObj.text }]}>{statusLabel}</Text>
                <Text style={styles.compactTitle} numberOfLines={2}>
                  {item.items?.[0]?.productName || 'Đơn hàng'} {item.items?.length > 1 ? `và ${item.items.length - 1} sp khác` : ''}
                </Text>
                <Text style={styles.compactPrice}>{formatCurrency(item.totalAmount)}</Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={24} color={C.outlineVariant} />
            </Pressable>
          );
        }}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.surface },
  
  subHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.surfaceLow,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: {
    fontSize: 14,
    fontWeight: '700',
    color: C.primary,
  },

  contentContainer: {
    padding: 24,
    paddingBottom: 60,
  },
  headerTitleBox: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: C.primary,
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: C.textMuted,
    lineHeight: 20,
    fontWeight: '500',
  },

  // Search Tool
  searchTool: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surfaceHigh,
    paddingHorizontal: 16,
    height: 48,
    borderRadius: 16,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: C.onSurface,
  },
  filterBtn: {
    width: 48,
    height: 48,
    backgroundColor: C.surfaceHigh,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Chips
  chipsRow: {
    gap: 8,
    paddingBottom: 4,
  },
  chip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: C.surfaceContainer,
  },
  chipActive: {
    backgroundColor: C.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: C.textMuted,
  },
  chipTextActive: {
    color: C.white,
  },

  // Card: Featured (Large)
  cardFeatured: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
    overflow: 'hidden',
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 2,
    marginTop: 8,
  },
  cardBgDeco: {
    position: 'absolute',
    top: -24,
    right: -24,
    width: 100,
    height: 100,
    borderBottomLeftRadius: 100,
    opacity: 0.5,
  },
  cardFeaturedInner: {
    flexDirection: 'row',
    gap: 20,
  },
  featuredImgBox: {
    width: 100,
    height: 100,
    borderRadius: 20,
    backgroundColor: C.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredBody: {
    flex: 1,
  },
  featuredTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  orderId: {
    fontSize: 12,
    fontWeight: '600',
    color: C.outline,
  },
  featuredTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.onSurface,
    lineHeight: 24,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 12,
    color: C.textMuted,
    marginBottom: 12,
  },
  featuredPrice: {
    fontSize: 18,
    fontWeight: '800',
    color: C.primary,
  },
  featuredActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  trackBtn: {
    flex: 1,
    backgroundColor: C.primary,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackBtnText: {
    color: C.white,
    fontSize: 14,
    fontWeight: '700',
  },
  moreBtn: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: C.outlineVariant,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Card: Compact
  cardCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 1,
  },
  compactImgBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: C.surfaceHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactBody: {
    flex: 1,
    gap: 4,
  },
  compactStatus: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  compactTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: C.onSurface,
  },
  compactPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: C.primary,
  },
  
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyText: {
    color: C.outline,
    fontSize: 14,
  }
});
