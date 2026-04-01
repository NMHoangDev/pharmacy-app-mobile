import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandTheme } from "@/constants/theme";

const heroImages = {
  clinic:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuCyvl_7cIpIe7aAa0RC1nnRzeLTIGsXEtZFZEuW3vm86it4cr6y9AsIySVSNnmmFJ_fSKwak1Zh50BSdMy59n-dxwp8CwPFDK5x-0Hfkd4RpWXGsJW0H425A1I_h-66skztsDsLtke48_oTKF4VS33ocrQ0P87FmKRqqdOO5VaXmsJ9D8EEII9RJRRXXDTuTue2-osDiKSE7R8geWAAp-RGnGUVgFDvJzmbgGOlGVQv2k0ej--oZ69qtJzWFRdB5cZ7C1EJKQjh3Voz",
  shopping:
    "https://lh3.googleusercontent.com/aida-public/AB6AXuBzJtALEwADObFmukVrw28wmbzwDuiu_q0oGZ9XplQRph5VkB7ek1JUboYxv8B5sXWyQ6Tlb2UBAQ-c9FopInWaQ6VwQOslKz7YqNbOGQwO37WFjTNxOQFBYOJdOAeyiJs59S-SKxo-QbzGHBtBk9quXHmBfNpoz_GerLm2sYL_OQvwjm0dx2kGEmijUPvPrczGFk_s2weQu-t00aY2neieog1dbJwpsL5qekW2tyR-F2RI9lTXXF71CHty-_DyZitgL5uxcpFm-DFZ",
};

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.screen}>
          <View style={styles.heroSection}>
            <View style={styles.gridOverlay} />

            <View style={[styles.heroCard, styles.clinicCard]}>
              <Image
                source={{ uri: heroImages.clinic }}
                style={styles.heroImage}
                contentFit="cover"
              />
            </View>

            <View style={[styles.heroCard, styles.shoppingCard]}>
              <Image
                source={{ uri: heroImages.shopping }}
                style={styles.heroImage}
                contentFit="cover"
              />
            </View>

            <View style={styles.metricFloat}>
              <View style={styles.metricIconWrap}>
                <MaterialCommunityIcons
                  name="medical-bag"
                  size={22}
                  color="#ffffff"
                />
              </View>
              <View style={styles.metricCopy}>
                <Text style={styles.metricEyebrow}>Suc khoe uu tien</Text>
                <Text style={styles.metricTitle}>Cham soc 24/7</Text>
              </View>
            </View>
          </View>

          <View style={styles.contentSection}>
            <View style={styles.copyBlock}>
              <View style={styles.brandRow}>
                <MaterialCommunityIcons
                  name="pill"
                  size={28}
                  color={BrandTheme.colors.primary}
                />
                <Text style={styles.brandText}>PharmaCare</Text>
              </View>

              <Text style={styles.headline}>
                Mua sắm thông minh và chăm sóc sức khỏe dễ dàng
              </Text>

              <Text style={styles.subtitle}>
                Giải pháp nhà thuốc hiện đại giúp bạn tìm sản phẩm, theo dõi nhu
                cầu sức khỏe và chăm sóc gia đình trong một trải nghiệm dễ dàng
                hơn.
              </Text>
            </View>

            <View style={styles.actions}>
              <Pressable
                onPress={() => router.push("/register")}
                style={styles.primaryButton}
              >
                <Text style={styles.primaryButtonText}>Bắt đầu</Text>
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={20}
                  color={BrandTheme.colors.primary}
                />
              </Pressable>

              <Pressable
                onPress={() => router.push("/login")}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Đăng nhập</Text>
              </Pressable>

              <Text style={styles.footerText}>Copyright 2024 PharmaCare</Text>
            </View>
          </View>

          <View style={styles.cornerGlow} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BrandTheme.colors.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  screen: {
    flex: 1,
    minHeight: "100%",
    maxWidth: 430,
    width: "100%",
    alignSelf: "center",
    backgroundColor: "#ffffff",
    overflow: "hidden",
  },
  heroSection: {
    position: "relative",
    minHeight: 486,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BrandTheme.colors.primary,
    overflow: "hidden",
    borderBottomLeftRadius: 42,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.12,
    backgroundColor: "transparent",
    borderWidth: 0,
  },
  heroCard: {
    position: "absolute",
    overflow: "hidden",
    borderRadius: 18,
    borderWidth: 4,
    borderColor: "rgba(255,255,255,0.22)",
    backgroundColor: "rgba(255,255,255,0.14)",
    shadowColor: "#001c3a",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.22,
    shadowRadius: 30,
    elevation: 10,
  },
  clinicCard: {
    top: 48,
    left: 40,
    width: 192,
    height: 256,
    transform: [{ rotate: "-6deg" }],
  },
  shoppingCard: {
    bottom: 62,
    right: 28,
    width: 176,
    height: 224,
    transform: [{ rotate: "4deg" }],
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  metricFloat: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -94 }, { translateY: -34 }],
    minWidth: 188,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.84)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.34)",
    shadowColor: "#001c3a",
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 8,
  },
  metricIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BrandTheme.colors.primary,
  },
  metricCopy: {
    gap: 2,
  },
  metricEyebrow: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    letterSpacing: 1.1,
    textTransform: "uppercase",
    color: BrandTheme.colors.primary,
  },
  metricTitle: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 14,
    color: BrandTheme.colors.text,
  },
  contentSection: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 32,
    paddingTop: 26,
    paddingBottom: 42,
  },
  copyBlock: {
    gap: 24,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  brandText: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 20,
    color: BrandTheme.colors.primary,
    letterSpacing: -0.4,
  },
  headline: {
    fontFamily: "Manrope_800ExtraBold",
    fontSize: 32,
    lineHeight: 37,
    color: BrandTheme.colors.text,
    letterSpacing: -0.9,
  },
  subtitle: {
    maxWidth: "92%",
    fontFamily: "Inter_400Regular",
    fontSize: 16,
    lineHeight: 26,
    color: BrandTheme.colors.textMuted,
  },
  actions: {
    gap: 14,
    marginTop: 28,
  },
  primaryButton: {
    minHeight: 60,
    borderRadius: 18,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    shadowColor: BrandTheme.colors.primary,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.12,
    shadowRadius: 26,
    elevation: 8,
  },
  primaryButtonText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
    color: BrandTheme.colors.primary,
  },
  secondaryButton: {
    minHeight: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#d7e2f2",
    backgroundColor: "#ffffff",
  },
  secondaryButtonText: {
    fontFamily: "Inter_500Medium",
    fontSize: 16,
    color: BrandTheme.colors.text,
  },
  footerText: {
    marginTop: 8,
    textAlign: "center",
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 1.1,
    color: "#8a94a5",
  },
  cornerGlow: {
    position: "absolute",
    right: -26,
    bottom: -28,
    width: 138,
    height: 138,
    borderTopLeftRadius: 999,
    backgroundColor: "rgba(0, 92, 171, 0.06)",
  },
});
