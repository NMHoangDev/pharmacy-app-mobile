import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ShippingAddressRequest } from '@/lib/order-api';

const C = {
  primary: '#005cab',
  primaryFixed: '#d4e3ff',
  surface: '#f7f9fb',
  surfaceLow: '#f2f4f6',
  surfaceHighest: '#e0e3e5',
  white: '#ffffff',
  onSurface: '#191c1e',
  textMuted: '#404753',
  outline: '#707785',
  outlineVariant: '#c0c7d6',
  error: '#ba1a1a',
  success: '#15a46f',
};

export type DeliveryInfo = {
  address: ShippingAddressRequest;
  note: string;
};

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (info: DeliveryInfo) => void;
  initialInfo: DeliveryInfo;
};

export default function AddressSheet({ visible, onClose, onSave, initialInfo }: Props) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [note, setNote] = useState('');

  // When visible, load default values
  useEffect(() => {
    if (visible) {
      setFullName(initialInfo.address.fullName || '');
      setPhone(initialInfo.address.phone || '');
      setAddressLine(initialInfo.address.addressLine || '');
      setNote(initialInfo.note || '');
    }
  }, [visible, initialInfo]);

  const handleSave = () => {
    // Basic validation
    if (!fullName.trim() || !phone.trim() || !addressLine.trim()) {
      return; // Alternatively, show an error message
    }

    onSave({
      address: {
        ...initialInfo.address,
        fullName: fullName.trim(),
        phone: phone.trim(),
        addressLine: addressLine.trim(),
      },
      note: note.trim(),
    });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView 
        style={styles.overlay} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Thông tin giao hàng</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialCommunityIcons name="close" size={24} color={C.onSurface} />
            </Pressable>
          </View>

          <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer} keyboardShouldPersistTaps="handled">
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Họ và tên người nhận</Text>
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Nhập tên..."
                placeholderTextColor={C.outline}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Số điện thoại</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="Nhập số điện thoại..."
                keyboardType="phone-pad"
                placeholderTextColor={C.outline}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Địa chỉ giao hàng chi tiết</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={addressLine}
                onChangeText={setAddressLine}
                placeholder="Số nhà, tên đường..."
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                placeholderTextColor={C.outline}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Ghi chú cho đơn vị vận chuyển</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={note}
                onChangeText={setNote}
                placeholder="Nhập ghi chú thêm..."
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                placeholderTextColor={C.outline}
              />
            </View>

            <Pressable 
              style={[styles.saveBtn, (!fullName || !phone || !addressLine) && styles.saveBtnDisabled]} 
              onPress={handleSave}
              disabled={!fullName || !phone || !addressLine}
            >
              <Text style={styles.saveBtnText}>Lưu thông tin</Text>
            </Pressable>
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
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
    maxHeight: '85%',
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
  content: {
    paddingHorizontal: 24,
  },
  contentContainer: {
    paddingTop: 24,
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: C.onSurface,
  },
  input: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.surfaceHighest,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    color: C.onSurface,
  },
  textArea: {
    minHeight: 80,
    paddingTop: 12, // Ensure iOS multiline placeholder aligns top
  },
  saveBtn: {
    backgroundColor: C.primary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 12,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 4,
  },
  saveBtnDisabled: {
    backgroundColor: C.outlineVariant,
    shadowOpacity: 0,
    elevation: 0,
  },
  saveBtnText: {
    color: C.white,
    fontSize: 16,
    fontWeight: '800',
  },
});
