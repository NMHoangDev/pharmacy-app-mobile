import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { BrandTheme } from '@/constants/theme';

export default function TopBar() {
  return (
    <View style={styles.topBar}>
      <View style={styles.brand}>
        <View style={styles.brandIconBox}>
          <MaterialCommunityIcons name="pill" size={18} color="#ffffff" />
        </View>
        <View style={styles.brandText}>
          <Text style={styles.brandName}>PharmaCare</Text>
          <Text style={styles.brandTagline}>Nhà thuốc & tư vấn sức khỏe</Text>
        </View>
      </View>
      {/* 
        This acts as a shared action area. For now keeping it like the Home header 
        (which currently routes to explore/AI, but was removed, we can keep it as a placeholder or remove it).
        Since the explore tab was deleted, let's keep it harmless or let it do nothing.
      */}
      <Pressable style={styles.aiBtn} hitSlop={8}>
        <MaterialCommunityIcons name="robot-outline" size={20} color={BrandTheme.colors.textMuted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f2f4f6',
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandIconBox: {
    backgroundColor: '#005cab',
    padding: 8,
    borderRadius: 12,
  },
  brandText: {
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#001a41',
    letterSpacing: -0.3,
  },
  brandTagline: {
    fontSize: 11,
    color: '#707785',
    fontWeight: '500',
    marginTop: 2,
  },
  aiBtn: {
    backgroundColor: '#f2f4f6',
    padding: 8,
    borderRadius: 12,
  },
});
