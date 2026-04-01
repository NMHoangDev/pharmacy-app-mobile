import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import TopBar from '@/components/TopBar';
import { useAuth } from '@/context/auth-context';
import { getProfile, ProfileResponse } from '@/lib/user-api';
import { listOrders } from '@/lib/order-api';
import { getAppointments } from '@/lib/appointment-api';
import EditProfileSheet from '@/components/EditProfileSheet';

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

export default function ProfileScreen() {
  const { user, token, logout } = useAuth();
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [pendingOrders, setPendingOrders] = useState(0);
  const [appointmentsCount, setAppointmentsCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
    }, [user, token])
  );

  const fetchUserData = async () => {
    if (!user?.id || !token) return;
    setLoading(true);
    try {
      const [profileData, ordersData, appointmentsData] = await Promise.all([
        getProfile(user.id, token).catch(() => null),
        listOrders(user.id, token).catch(() => []),
        getAppointments(user.id, token, 0, 20).catch(() => ({ content: [] }))
      ]);
      
      if (profileData) setProfile(profileData);
      
      const pOrders = (ordersData || []).filter(o => !['COMPLETED', 'CANCELED', 'FAILED'].includes(o.status?.toUpperCase() || ''));
      setPendingOrders(pOrders.length);
      
      setAppointmentsCount(appointmentsData?.content?.length || 0);

    } catch (error) {
      console.log('Error fetching user Dashboard context', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Xác nhận', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      { 
        text: 'Đăng xuất', 
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/');
        }
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopBar />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* ── Profile Header Section ── */}
        <View style={styles.headerSection}>
          <View style={styles.avatarWrap}>
            <Image
              source={{ uri: profile?.avatarBase64 || 'https://lh3.googleusercontent.com/aida-public/AB6AXuAKcDW3zgpyyVSgHHkVwLxC9oDOY7YOuBCB5hr1GT0RcLYalq-Xo0qdGkNaDXRwH9jqcXjW71s6gGBeo6H5AUkOgJirEvCtBn63kzbWXku5y4V5gbEBEbxGEpQ4YodqwwcjyC0Y_OdpYEuJywkbkkis68iBclKS9kjpPJvKjHpxBQHEN_dUcnNgG6l_DwxVhMZhEWolVJLr5EN-d_8hFybkyPIABgJl_KYN5hjax4as9hwRwEeTdBMmZGW0Yui58wVCgHX8HOm0k9tO' }}
              style={styles.avatarMain}
            />
            <View style={styles.verifiedBadge}>
              <MaterialCommunityIcons name="check-decagram" size={20} color={C.white} />
            </View>
          </View>
          
          <View style={styles.userInfo}>
            <Text style={styles.memberText}>Thành viên từ 2023</Text>
            
            {loading ? (
              <ActivityIndicator color={C.primary} style={{ marginVertical: 8 }} />
            ) : (
              <Text style={styles.userName}>{profile?.fullName || user?.fullName || 'Người Dùng'}</Text>
            )}

            <View style={styles.badges}>
              <View style={styles.platinumBadge}>
                <Text style={styles.platinumText}>MEMBER</Text>
              </View>
              <View style={styles.dot} />
              <Text style={styles.locationText}>{profile?.phone || 'Chưa cập nhật SĐT'}</Text>
            </View>
          </View>
          
          <Pressable style={styles.editBtnBox} onPress={() => setShowEdit(true)}>
            <Text style={styles.editBtnText}>Cập nhật hồ sơ</Text>
          </Pressable>
        </View>

        {/* ── Health Stats Dashboard ── */}
        <View style={styles.statsPanel}>
          <View style={styles.statsHeader}>
            <Text style={styles.statsTitle}>Chỉ số sức khỏe</Text>
            <MaterialCommunityIcons name="heart-pulse" size={24} color={C.outlineVariant} />
          </View>
          <View style={styles.statsGrid}>
            <View style={styles.scoreBox}>
              <View style={styles.scoreCircle}>
                <Text style={styles.scoreNumber}>84</Text>
                <Text style={styles.scoreLabel}>Điểm</Text>
              </View>
            </View>
            <View style={styles.statsRight}>
              <View style={styles.statItemLow}>
                <Text style={styles.statItemLabel}>Hoạt động</Text>
                <View style={styles.statItemRow}>
                  <Text style={styles.statItemVal}>9.2</Text>
                  <Text style={styles.statItemUnit}>k bước</Text>
                </View>
              </View>
              <View style={styles.statItemPrimary}>
                <Text style={styles.statItemLabelPrimary}>Đơn hàng</Text>
                <View style={styles.statItemRow}>
                  <Text style={styles.statItemValPrimary}>
                    {pendingOrders < 10 ? `0${pendingOrders}` : pendingOrders}
                  </Text>
                  <Text style={styles.statItemUnitPrimary}>Đang xử lý</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* ── Main Actions List ── */}
        <View style={styles.actionsList}>
          <Pressable style={styles.actionItem} onPress={() => router.push('/orders')}>
            <View style={styles.actionLeft}>
              <View style={styles.actionIconBox}>
                <MaterialCommunityIcons name="receipt" size={24} color={C.primary} />
              </View>
              <View>
                <Text style={styles.actionTitle}>Lịch sử đơn hàng</Text>
                <Text style={styles.actionSub}>Xem lại các đơn đã mua</Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={C.outlineVariant} />
          </Pressable>

          <View style={styles.divider} />

          <Pressable style={styles.actionItem}>
            <View style={styles.actionLeft}>
              <View style={styles.actionIconBox}>
                <MaterialCommunityIcons name="map-marker-outline" size={24} color={C.primary} />
              </View>
              <View>
                <Text style={styles.actionTitle}>Sổ địa chỉ</Text>
                <Text style={styles.actionSub}>Quản lý địa chỉ giao hàng</Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={C.outlineVariant} />
          </Pressable>

          <View style={styles.divider} />

          <Pressable style={styles.actionItem} onPress={() => router.push('/appointments')}>
            <View style={styles.actionLeft}>
              <View style={styles.actionIconBox}>
                <MaterialCommunityIcons name="calendar-multiselect" size={24} color={C.primary} />
              </View>
              <View>
                <Text style={styles.actionTitle}>Lịch tư vấn</Text>
                <Text style={styles.actionSub}>
                  {appointmentsCount > 0 ? `Bạn có ${appointmentsCount} lịch hẹn gần đây` : 'Hẹn gặp Dược sĩ PhamarCare'}
                </Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={C.outlineVariant} />
          </Pressable>

          <View style={styles.divider} />

          <Pressable style={styles.actionItem}>
            <View style={styles.actionLeft}>
              <View style={styles.actionIconBox}>
                <MaterialCommunityIcons name="cog-outline" size={24} color={C.primary} />
              </View>
              <View>
                <Text style={styles.actionTitle}>Cài đặt</Text>
                <Text style={styles.actionSub}>Bảo mật & cấu hình</Text>
              </View>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={24} color={C.outlineVariant} />
          </Pressable>
        </View>

        {/* ── Logout Section ── */}
        <View style={styles.logoutSection}>
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <MaterialCommunityIcons name="logout" size={20} color={C.error} />
            <Text style={styles.logoutText}>ĐĂNG XUẤT</Text>
          </Pressable>
          <View style={styles.versionInfo}>
            <Text style={styles.versionTop}>PharmaCare App v2.1.0</Text>
            <Text style={styles.versionBot}>Bảo mật tiêu chuẩn y tế</Text>
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── Edit Profile Modal ── */}
      <EditProfileSheet 
         visible={showEdit}
         onClose={() => setShowEdit(false)}
         initialProfile={profile}
         token={token}
         onSuccess={(updated) => setProfile(updated)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.surface },
  content: { padding: 24, gap: 32 },

  // Profile Header
  headerSection: { alignItems: 'center' },
  avatarWrap: { 
    width: 140, height: 140, borderRadius: 40, marginBottom: 24,
    shadowColor: C.primary, shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 8,
  },
  avatarMain: { width: '100%', height: '100%', borderRadius: 40 },
  verifiedBadge: {
    position: 'absolute', bottom: -8, right: -8,
    backgroundColor: C.primary, padding: 6, borderRadius: 16,
    borderWidth: 2, borderColor: C.white,
  },
  userInfo: { alignItems: 'center', gap: 8 },
  memberText: { color: C.primary, fontSize: 10, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', opacity: 0.8 },
  userName: { fontSize: 32, fontWeight: '800', color: C.onSurface, letterSpacing: -0.5 },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  platinumBadge: { backgroundColor: C.primary, paddingHorizontal: 16, paddingVertical: 4, borderRadius: 12 },
  platinumText: { color: C.white, fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.outlineVariant },
  locationText: { color: C.textMuted, fontSize: 14, fontWeight: '500' },
  editBtnBox: { marginTop: 24, backgroundColor: C.primaryFixed, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 20 },
  editBtnText: { color: C.primary, fontSize: 13, fontWeight: '700' },

  // Stats Dashboard
  statsPanel: {
    backgroundColor: C.white, borderRadius: 40, padding: 32,
    shadowColor: '#005cab', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.05, shadowRadius: 40, elevation: 5,
  },
  statsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  statsTitle: { fontSize: 18, fontWeight: '800', color: C.onSurface, letterSpacing: -0.5 },
  statsGrid: { flexDirection: 'row', gap: 32, alignItems: 'center' },
  scoreBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scoreCircle: {
    width: 110, height: 110, borderRadius: 55, borderWidth: 6, borderColor: C.primary, 
    alignItems: 'center', justifyContent: 'center',
  },
  scoreNumber: { fontSize: 36, fontWeight: '800', color: C.onSurface, lineHeight: 40 },
  scoreLabel: { fontSize: 10, fontWeight: '700', color: C.outline, textTransform: 'uppercase', letterSpacing: 1 },
  statsRight: { flex: 1, gap: 16 },
  statItemLow: { backgroundColor: C.surfaceLow, padding: 16, borderRadius: 24 },
  statItemLabel: { fontSize: 10, fontWeight: '700', color: C.outline, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  statItemRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  statItemVal: { fontSize: 20, fontWeight: '700', color: C.onSurface },
  statItemUnit: { fontSize: 10, fontWeight: '700', color: C.primary },
  statItemPrimary: { backgroundColor: C.primary, padding: 16, borderRadius: 24 },
  statItemLabelPrimary: { fontSize: 10, fontWeight: '700', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  statItemValPrimary: { fontSize: 20, fontWeight: '700', color: C.white },
  statItemUnitPrimary: { fontSize: 10, fontWeight: '500', color: 'rgba(255,255,255,0.8)' },

  // Actions List
  actionsList: {
    backgroundColor: C.white, borderRadius: 40, overflow: 'hidden',
    shadowColor: '#005cab', shadowOffset: { width: 0, height: 20 }, shadowOpacity: 0.05, shadowRadius: 40, elevation: 5,
  },
  actionItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24 },
  actionLeft: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  actionIconBox: { width: 48, height: 48, borderRadius: 16, backgroundColor: C.primaryFixed, alignItems: 'center', justifyContent: 'center' },
  actionTitle: { fontSize: 16, fontWeight: '800', color: C.onSurface, letterSpacing: -0.3, marginBottom: 2 },
  actionSub: { fontSize: 12, fontWeight: '500', color: C.outline },
  divider: { height: 1, backgroundColor: C.surfaceContainer, marginHorizontal: 24 },

  // Logout
  logoutSection: { marginTop: 16, marginBottom: 40 },
  logoutBtn: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, 
    paddingVertical: 20, borderRadius: 24, backgroundColor: C.white,
    borderWidth: 1, borderColor: '#ffebee',
  },
  logoutText: { fontSize: 12, fontWeight: '800', color: C.error, letterSpacing: 2 },
  versionInfo: { marginTop: 32, alignItems: 'center', gap: 4 },
  versionTop: { fontSize: 10, fontWeight: '700', color: C.outline, letterSpacing: 2, textTransform: 'uppercase', opacity: 0.5 },
  versionBot: { fontSize: 9, fontWeight: '500', color: C.outline, opacity: 0.4 },
});
