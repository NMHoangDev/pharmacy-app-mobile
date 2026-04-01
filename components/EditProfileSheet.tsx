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
  ActivityIndicator,
  Alert,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { updateProfile, ProfileResponse } from '@/lib/user-api';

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
  onSuccess: (updated: ProfileResponse) => void;
  initialProfile: ProfileResponse | null;
  token: string | null;
};

export default function EditProfileSheet({ visible, onClose, onSuccess, initialProfile, token }: Props) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && initialProfile) {
      setFullName(initialProfile.fullName || '');
      setPhone(initialProfile.phone || '');
    }
  }, [visible, initialProfile]);

  const handleSave = async () => {
    if (!token || !initialProfile) return;
    
    if (!fullName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập họ và tên');
      return;
    }

    setLoading(true);
    try {
      const resp = await updateProfile(
        initialProfile.id,
        {
          email: initialProfile.email, // keeping email unchanged
          fullName: fullName.trim(),
          phone: phone.trim() || null,
          avatarBase64: initialProfile.avatarBase64,
        },
        token
      );
      onSuccess(resp);
      onClose();
    } catch (e) {
      console.log('Error updating profile', e);
      Alert.alert('Thất bại', 'Không thể cập nhật thông tin. Vui lòng thử lại sau.');
    } finally {
      setLoading(false);
    }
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
            <Text style={styles.title}>Sửa thông tin cá nhân</Text>
            <Pressable onPress={onClose} hitSlop={8}>
              <MaterialCommunityIcons name="close" size={24} color={C.onSurface} />
            </Pressable>
          </View>

          <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer} keyboardShouldPersistTaps="handled">
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Họ và tên</Text>
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Ví dụ: Nguyễn Văn A"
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
              <Text style={styles.label}>Email (không thể thay đổi)</Text>
              <TextInput
                style={[styles.input, { backgroundColor: '#eef1f4', color: C.outline }]}
                value={initialProfile?.email}
                editable={false}
              />
            </View>

            <Pressable 
              style={[styles.saveBtn, !fullName && styles.saveBtnDisabled]} 
              onPress={handleSave}
              disabled={!fullName || loading}
            >
              {loading ? (
                <ActivityIndicator color={C.white} />
              ) : (
                <Text style={styles.saveBtnText}>Lưu thay đổi</Text>
              )}
            </Pressable>
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  backdrop: { ...StyleSheet.absoluteFillObject },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '85%' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 24, borderBottomWidth: 1, borderBottomColor: C.surfaceLow },
  title: { fontSize: 18, fontWeight: '800', color: C.onSurface },
  content: { paddingHorizontal: 24 },
  contentContainer: { paddingTop: 24, gap: 20 },
  inputGroup: { gap: 8 },
  label: { fontSize: 14, fontWeight: '700', color: C.onSurface },
  input: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.outlineVariant, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, fontSize: 15, color: C.onSurface },
  saveBtn: { backgroundColor: C.primary, paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 12, shadowColor: C.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 4 },
  saveBtnDisabled: { backgroundColor: C.outlineVariant, shadowOpacity: 0, elevation: 0 },
  saveBtnText: { color: C.white, fontSize: 16, fontWeight: '800' },
});
