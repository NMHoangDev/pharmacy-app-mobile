import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { getAvailableDiscounts, DiscountResponse } from '@/lib/discount-api';
import { useAuth } from '@/context/auth-context';
import { formatCurrency } from '@/lib/catalog-api';

const C = {
  primary: '#005cab',
  primaryFixed: '#d4e3ff',
  surface: '#f7f9fb',
  surfaceLow: '#f2f4f6',
  white: '#ffffff',
  onSurface: '#191c1e',
  textMuted: '#404753',
  outline: '#707785',
  outlineVariant: '#c0c7d6',
  error: '#ba1a1a',
  success: '#15a46f',
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onSelect: (code: string | null) => void;
  selectedCode?: string | null;
  subtotal: number;
};

export default function DiscountSheet({ visible, onClose, onSelect, selectedCode, subtotal }: Props) {
  const { token } = useAuth();
  const [discounts, setDiscounts] = useState<DiscountResponse[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      fetchDiscounts();
    }
  }, [visible]);

  const fetchDiscounts = async () => {
    setLoading(true);
    try {
      const data = await getAvailableDiscounts(token);
      setDiscounts(data || []);
    } catch (e) {
      console.log('Error fetching discounts', e);
    } finally {
      setLoading(false);
    }
  };

  const renderDiscountValue = (item: DiscountResponse) => {
    if (item.type === 'PERCENTAGE') {
      return `Giảm ${item.value}%`;
    }
    return `Giảm ${formatCurrency(item.value)}`;
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Chọn Mã Giảm Giá</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialCommunityIcons name="close" size={24} color={C.onSurface} />
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.center}>
              <ActivityIndicator color={C.primary} size="large" />
            </View>
          ) : (
            <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
              <Pressable 
                style={[
                  styles.card, 
                  !selectedCode && styles.cardActive
                ]} 
                onPress={() => {
                  onSelect(null);
                  onClose();
                }}
              >
                <Text style={[styles.cardTitle, !selectedCode && { color: C.primary }]}>Không dùng mã ưu đãi</Text>
                {!selectedCode && <MaterialCommunityIcons name="check-circle" size={20} color={C.primary} />}
              </Pressable>

              {discounts.map((item) => {
                const isEligible = !item.minOrderValue || subtotal >= item.minOrderValue;
                const isActive = selectedCode === item.code;

                return (
                  <Pressable
                    key={item.id}
                    style={[
                      styles.card,
                      isActive && styles.cardActive,
                      !isEligible && { opacity: 0.5 }
                    ]}
                    disabled={!isEligible}
                    onPress={() => {
                      onSelect(item.code);
                      onClose();
                    }}
                  >
                    <View style={styles.cardInfo}>
                      <View style={styles.cardIconBox}>
                        <MaterialCommunityIcons name="ticket-percent" size={24} color={isActive ? C.white : C.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.cardTitle}>{item.name}</Text>
                        <Text style={styles.cardCode}>Mã: {item.code}</Text>
                        <Text style={styles.cardText}>{renderDiscountValue(item)}</Text>
                        {item.minOrderValue ? (
                          <Text style={styles.cardLimits}>Đơn tối thiểu: {formatCurrency(item.minOrderValue)}</Text>
                        ) : null}
                      </View>
                    </View>
                    {isActive && (
                      <MaterialCommunityIcons name="check-circle" size={24} color={C.primary} />
                    )}
                  </Pressable>
                );
              })}
              
              {discounts.length === 0 && (
                <View style={styles.centerBox}>
                  <Text style={styles.emptyText}>Hiện chưa có mã giảm giá nào.</Text>
                </View>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    minHeight: '60%',
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: C.surfaceLow,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: C.onSurface,
  },
  center: {
    padding: 40,
    alignItems: 'center',
  },
  list: {
    flex: 1,
  },
  listContent: {
    padding: 24,
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.outlineVariant,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  cardActive: {
    borderColor: C.primary,
    backgroundColor: '#f2f7ff',
  },
  cardInfo: {
    flexDirection: 'row',
    flex: 1,
    gap: 16,
    alignItems: 'center',
  },
  cardIconBox: {
    backgroundColor: C.primaryFixed,
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: C.onSurface,
    marginBottom: 4,
  },
  cardCode: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
    marginBottom: 2,
  },
  cardText: {
    fontSize: 14,
    color: C.textMuted,
  },
  cardLimits: {
    fontSize: 12,
    color: C.error,
    marginTop: 4,
  },
  centerBox: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: C.textMuted,
    fontSize: 14,
  },
});
