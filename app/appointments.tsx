import React, { useCallback, useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import TopBar from '@/components/TopBar';
import { useAuth } from '@/context/auth-context';
import { getAppointments } from '@/lib/appointment-api';

const C = {
  primary: '#005cab',
  primaryFixed: '#d4e3ff',
  tertiaryContainer: '#007ea6',
  surface: '#f7f9fb',
  surfaceLow: '#f2f4f6',
  surfaceContainer: '#eceef0',
  surfaceHigh: '#e6e8ea',
  surfaceLowest: '#ffffff',
  surfaceHighest: '#e0e3e5',
  white: '#ffffff',
  onSurface: '#191c1e',
  textMuted: '#404753',
  outline: '#707785',
  outlineVariant: '#c0c7d6',
  error: '#ba1a1a',
  success: '#15a46f',
};

// Generate some sample dates around today for the date picker
const generateCalendarDays = () => {
  const days = [];
  const today = new Date();
  for (let i = -1; i <= 5; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      date: d,
      dayNum: d.getDate(),
      dayStr: d.toLocaleDateString('vi-VN', { weekday: 'short' }),
      isToday: i === 0,
    });
  }
  return days;
};

export default function AppointmentsScreen() {
  const { user, token } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const calendarDays = generateCalendarDays();

  // Load appointments
  useFocusEffect(
    useCallback(() => {
      if (user?.id && token) fetchAppointments();
    }, [user, token])
  );

  const fetchAppointments = async () => {
    if (!user?.id || !token) return;
    setLoading(true);
    try {
      const data = await getAppointments(user.id, token, 0, 20);
      setAppointments(data?.content || []);
    } catch (e) {
      console.log('Error loading appointments', e);
    } finally {
      setLoading(false);
    }
  };

  const upcomingAppointments = appointments.filter((a) =>
    ['APPROVED', 'CONFIRMED', 'IN_PROGRESS'].includes(a.status?.toUpperCase() || '')
  );
  
  const pastAppointments = appointments.filter((a) =>
    ['COMPLETED', 'CANCELLED', 'REJECTED'].includes(a.status?.toUpperCase() || '')
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* ── Header ── */}
      <View style={{ backgroundColor: C.surfaceLowest, zIndex: 10 }}>
        <TopBar />
        <View style={styles.subHeader}>
          <Pressable style={styles.backBtn} onPress={() => router.back()} hitSlop={8}>
            <MaterialCommunityIcons name="arrow-left" size={24} color={C.primary} />
            <Text style={styles.backText}>Quay lại</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.contentContainer} showsVerticalScrollIndicator={false}>
        {/* Page Title */}
        <View style={styles.headerTitleBox}>
          <Text style={styles.title}>Lịch tư vấn</Text>
          <Text style={styles.subtitle}>Quản lý các cuộc hẹn khám bệnh trực tuyến của bạn</Text>
        </View>

        {/* Calendar View & Stats */}
        <View style={styles.calendarSection}>
          <View style={styles.calendarCard}>
            <View style={styles.calendarHeaderRow}>
               <Text style={styles.monthTitle}>Tháng {new Date().getMonth() + 1}, {new Date().getFullYear()}</Text>
               <View style={styles.calendarNavBoxes}>
                  <Pressable style={styles.navBox}><MaterialCommunityIcons name="chevron-left" size={24} color={C.primary}/></Pressable>
                  <Pressable style={styles.navBox}><MaterialCommunityIcons name="chevron-right" size={24} color={C.primary}/></Pressable>
               </View>
            </View>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.daysRow}>
              {calendarDays.map((d, index) => {
                const isSelected = d.isToday;
                return (
                  <View key={index} style={[styles.dayItem, isSelected && styles.dayItemActive]}>
                    <Text style={[styles.dayStr, isSelected && styles.dayStrActive]}>{d.dayStr}</Text>
                    <Text style={[styles.dayNum, isSelected && styles.dayNumActive]}>{d.dayNum}</Text>
                  </View>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.statsCard}>
            <MaterialCommunityIcons name="calendar-check" size={32} color={C.primary} style={{ marginBottom: 12 }} />
            <Text style={styles.statsTitle}>Hôm nay bạn có {upcomingAppointments.length} cuộc hẹn tư vấn.</Text>
            <Text style={styles.statsSubtitle}>Vui lòng tham gia đúng giờ để đảm bảo chất lượng buổi khám.</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator color={C.primary} style={{ marginTop: 40 }} />
        ) : (
          <>
            {/* Upcoming List */}
            <View style={styles.sectionHeader}>
              <View style={[styles.dot, { backgroundColor: C.primary }]} />
              <Text style={styles.sectionTitle}>Sắp diễn ra</Text>
            </View>
            
            {upcomingAppointments.length === 0 ? (
               <View style={styles.emptyBox}>
                 <Text style={styles.emptyText}>Chưa có lịch hẹn nào sắp diễn ra.</Text>
                 <Pressable style={styles.bookBtn} onPress={() => router.push('/(tabs)/products')}>
                    <Text style={styles.bookBtnText}>Đặt khám ngay</Text>
                 </Pressable>
               </View>
            ) : (
              <View style={styles.upcomingList}>
                {upcomingAppointments.map((apt) => {
                  const sTime = new Date(apt.startAt);
                  const eTime = apt.endAt ? new Date(apt.endAt) : new Date(sTime.getTime() + 30 * 60000); // fallback +30m
                  const isCallReady = apt.status === 'IN_PROGRESS' || (sTime.getTime() - Date.now() < 600000); // within 10 minutes

                  return (
                    <View key={apt.id} style={styles.upcomingCard}>
                      <View style={styles.upcomingCardInner}>
                        <View style={styles.doctorHeaderRow}>
                          <View style={styles.doctorAvatarBox}>
                            {apt.pharmacistImage ? (
                               <Image source={{ uri: apt.pharmacistImage }} style={styles.doctorAvatar} />
                            ) : (
                               <MaterialCommunityIcons name="doctor" size={36} color={C.surfaceHigh} />
                            )}
                            <View style={styles.statusOnlineDot} />
                          </View>
                          <View style={styles.doctorBody}>
                            <Text style={styles.doctorName}>{apt.pharmacistName || 'Bác sĩ / Dược sĩ'}</Text>
                            <Text style={styles.doctorSpec}>Chuyên khoa: {apt.specialty || 'Tư vấn tổng quát'}</Text>
                            <View style={styles.tagsRow}>
                              <View style={styles.tagPrimary}>
                                <Text style={styles.tagPrimaryText}>{apt.channel === 'VIDEO' ? 'Video Call' : (apt.channel === 'VOICE' ? 'Voice Call' : 'Nhắn tin')}</Text>
                              </View>
                              <View style={styles.tagSecondary}>
                                <Text style={styles.tagSecondaryText}>{apt.notes ? 'Khám lại' : 'Khám lần đầu'}</Text>
                              </View>
                            </View>
                          </View>
                        </View>
                        
                        <View style={styles.timeInfoBox}>
                          <View style={styles.timeInfoItem}>
                            <MaterialCommunityIcons name="calendar-today" size={16} color={C.primary} />
                            <Text style={styles.timeInfoText}>
                              {sTime.toLocaleDateString('vi-VN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </Text>
                          </View>
                          <View style={styles.timeInfoItem}>
                            <MaterialCommunityIcons name="clock-outline" size={16} color={C.primary} />
                            <Text style={styles.timeInfoText}>
                              {sTime.getHours().toString().padStart(2, '0')}:{sTime.getMinutes().toString().padStart(2, '0')} - {eTime.getHours().toString().padStart(2, '0')}:{eTime.getMinutes().toString().padStart(2, '0')}
                            </Text>
                          </View>
                        </View>
                        
                        <Pressable style={[styles.joinBtn, !isCallReady && styles.joinBtnDisabled]}>
                          <Text style={[styles.joinBtnText, !isCallReady && styles.joinBtnTextDisabled]}>
                            {isCallReady ? 'Tham gia cuộc gọi' : 'Sắp đến giờ'}
                          </Text>
                        </Pressable>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}

            {/* Past List */}
            {pastAppointments.length > 0 && (
              <>
                <View style={styles.sectionHeader}>
                  <View style={[styles.dot, { backgroundColor: C.outline }]} />
                  <Text style={[styles.sectionTitle, { color: C.outline }]}>Đã hoàn thành</Text>
                </View>
                
                <View style={styles.pastList}>
                  {pastAppointments.map((apt) => {
                     const sTime = new Date(apt.startAt);
                     const isCanceled = ['CANCELLED', 'REJECTED'].includes(apt.status);
                     
                     return (
                       <View key={apt.id} style={styles.pastCard}>
                         <View style={styles.pastDoctorBox}>
                            {apt.pharmacistImage ? (
                               <Image source={{ uri: apt.pharmacistImage }} style={[styles.pastAvatar, isCanceled && { opacity: 0.5 }]} />
                            ) : (
                               <MaterialCommunityIcons name="doctor" size={24} color={C.outline} />
                            )}
                            <View>
                              <Text style={styles.pastDoctorName}>{apt.pharmacistName || 'Bác sĩ / Dược sĩ'}</Text>
                              <Text style={styles.pastDoctorDetail}>
                                {isCanceled ? 'Đã hủy' : 'Hoàn thành'} • {sTime.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                              </Text>
                            </View>
                         </View>
                         <View style={styles.pastActionGrp}>
                           {isCanceled ? (
                              <Pressable style={styles.pastBtnSecondary}><Text style={styles.pastBtnSecondaryText}>Góp ý</Text></Pressable>
                           ) : (
                              <Pressable style={styles.pastBtnPrimary}><Text style={styles.pastBtnPrimaryText}>Xem tóm tắt</Text></Pressable>
                           )}
                           <Pressable style={styles.pastBtnSecondary}>
                             <Text style={styles.pastBtnSecondaryText}>Đặt lại</Text>
                           </Pressable>
                         </View>
                       </View>
                     );
                  })}
                </View>
              </>
            )}

            <View style={{ height: 40 }} />
          </>
        )}
      </ScrollView>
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

  calendarSection: {
    gap: 16,
    marginBottom: 32,
  },
  calendarCard: {
    backgroundColor: C.surfaceLowest,
    borderRadius: 20,
    padding: 20,
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 2,
  },
  calendarHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  monthTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: C.onSurface,
  },
  calendarNavBoxes: {
    flexDirection: 'row',
    gap: 8,
  },
  navBox: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: C.surfaceContainer,
  },
  daysRow: {
    gap: 12,
  },
  dayItem: {
    minWidth: 50,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: C.surfaceLow,
  },
  dayItemActive: {
    backgroundColor: C.primary,
    shadowColor: C.primary,
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  dayStr: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    color: C.textMuted,
    marginBottom: 4,
  },
  dayStrActive: {
    color: 'rgba(255,255,255,0.8)',
  },
  dayNum: {
    fontSize: 16,
    fontWeight: '800',
    color: C.onSurface,
  },
  dayNumActive: {
    color: C.white,
    fontSize: 18,
  },
  
  statsCard: {
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.primary,
    marginBottom: 8,
  },
  statsSubtitle: {
    fontSize: 13,
    color: C.textMuted,
    lineHeight: 18,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: C.primary,
  },

  upcomingList: {
    gap: 16,
    marginBottom: 32,
  },
  upcomingCard: {
    backgroundColor: C.surfaceLowest,
    borderRadius: 24,
    borderBottomWidth: 4,
    borderBottomColor: 'rgba(0, 92, 171, 0.1)',
    shadowColor: C.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 3,
  },
  upcomingCardInner: {
    padding: 20,
  },
  doctorHeaderRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 20,
  },
  doctorAvatarBox: {
    position: 'relative',
  },
  doctorAvatar: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: C.surfaceLow,
  },
  statusOnlineDot: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: C.success,
    borderWidth: 2,
    borderColor: C.white,
  },
  doctorBody: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '800',
    color: C.primary,
    marginBottom: 2,
  },
  doctorSpec: {
    fontSize: 13,
    fontWeight: '500',
    color: C.textMuted,
    marginBottom: 8,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagPrimary: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(0, 92, 171, 0.1)',
    borderRadius: 6,
  },
  tagPrimaryText: {
    color: C.primary,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  tagSecondary: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: 'rgba(0, 126, 166, 0.1)',
    borderRadius: 6,
  },
  tagSecondaryText: {
    color: C.tertiaryContainer,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  
  timeInfoBox: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(192, 199, 214, 0.3)',
    marginBottom: 20,
  },
  timeInfoItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeInfoText: {
    fontSize: 13,
    fontWeight: '600',
    color: C.textMuted,
  },
  
  joinBtn: {
    backgroundColor: C.primary,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: 'center',
  },
  joinBtnDisabled: {
    backgroundColor: C.surfaceContainer,
  },
  joinBtnText: {
    color: C.white,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  joinBtnTextDisabled: {
    color: C.textMuted,
  },

  pastList: {
    gap: 12,
  },
  pastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.6)',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.white,
  },
  pastDoctorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  pastAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.surfaceLow,
  },
  pastDoctorName: {
    fontSize: 14,
    fontWeight: '700',
    color: C.onSurface,
  },
  pastDoctorDetail: {
    fontSize: 12,
    color: C.textMuted,
    marginTop: 2,
  },
  pastActionGrp: {
    flexDirection: 'row',
    gap: 8,
  },
  pastBtnPrimary: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: C.surfaceContainer,
  },
  pastBtnPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.primary,
  },
  pastBtnSecondary: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(192, 199, 214, 0.4)',
  },
  pastBtnSecondaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: C.textMuted,
  },
  
  emptyBox: {
    alignItems: 'center',
    padding: 32,
    backgroundColor: C.surfaceLowest,
    borderRadius: 20,
    marginBottom: 32,
  },
  emptyText: {
    fontSize: 14,
    color: C.outline,
    marginBottom: 16,
    textAlign: 'center',
  },
  bookBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: C.primary,
    borderRadius: 12,
  },
  bookBtnText: {
    color: C.white,
    fontWeight: '700',
    fontSize: 14,
  }
});
