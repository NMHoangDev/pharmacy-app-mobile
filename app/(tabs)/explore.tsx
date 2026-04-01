import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/auth/PrimaryButton';
import { BrandTheme } from '@/constants/theme';
import { useAuth } from '@/context/auth-context';
import { useCart } from '@/context/cart-context';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(user?.fullName || user?.email || 'P').slice(0, 1).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{user?.fullName || 'PharmaCare Member'}</Text>
          <Text style={styles.email}>{user?.email || 'Dang nhap de dong bo thong tin ca nhan'}</Text>
          <View style={styles.memberBadge}>
            <Text style={styles.memberText}>Thanh vien bac</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Thong tin ca nhan</Text>
          <Text style={styles.row}>Ho ten: {user?.fullName || 'Chua co du lieu'}</Text>
          <Text style={styles.row}>Email: {user?.email || 'Chua co du lieu'}</Text>
          <Text style={styles.row}>So dien thoai: {user?.phone || 'Chua co du lieu'}</Text>
          <Text style={styles.row}>Vai tro: {user?.role || 'USER'}</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Tong quan tai khoan</Text>
          <View style={styles.statGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{itemCount}</Text>
              <Text style={styles.statLabel}>San pham trong gio</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>24/7</Text>
              <Text style={styles.statLabel}>Ho tro tra cuu</Text>
            </View>
          </View>
        </View>

        <View style={styles.cardSoft}>
          <Text style={styles.softTitle}>Huong phat trien tiep theo</Text>
          <Text style={styles.softText}>
            Co the noi tiep profile, lich su don hang, dia chi giao hang va thong bao de mobile dong bo hon voi web.
          </Text>
        </View>

        <PrimaryButton variant="secondary" onPress={() => router.push('/(tabs)/cart')}>
          Mo gio hang
        </PrimaryButton>
        <PrimaryButton
          variant="secondary"
          onPress={() => {
            logout();
            router.replace('/');
          }}>
          Dang xuat
        </PrimaryButton>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: BrandTheme.colors.background,
  },
  content: {
    padding: 24,
    gap: 20,
  },
  heroCard: {
    alignItems: 'center',
    borderRadius: 30,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: BrandTheme.colors.border,
    padding: 24,
    gap: 10,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e7f5ff',
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '900',
    color: BrandTheme.colors.primaryDark,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: BrandTheme.colors.text,
  },
  email: {
    fontSize: 14,
    color: BrandTheme.colors.textMuted,
    textAlign: 'center',
  },
  memberBadge: {
    marginTop: 4,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: '#fff6d8',
  },
  memberText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#a06b00',
  },
  card: {
    borderRadius: 28,
    padding: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d8e7fb',
    gap: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: BrandTheme.colors.text,
    marginBottom: 6,
  },
  row: {
    fontSize: 15,
    lineHeight: 22,
    color: BrandTheme.colors.textMuted,
  },
  statGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statItem: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    backgroundColor: '#f5faff',
    borderWidth: 1,
    borderColor: '#d8e7fb',
    gap: 6,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
    color: BrandTheme.colors.text,
  },
  statLabel: {
    fontSize: 13,
    color: BrandTheme.colors.textMuted,
    lineHeight: 19,
  },
  cardSoft: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderWidth: 1,
    borderColor: '#d8e7fb',
    gap: 8,
  },
  softTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: BrandTheme.colors.text,
  },
  softText: {
    fontSize: 14,
    lineHeight: 22,
    color: BrandTheme.colors.textMuted,
  },
});
