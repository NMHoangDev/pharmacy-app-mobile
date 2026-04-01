import { Link, router } from "expo-router";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandTheme } from "@/constants/theme";
import { useAuth } from "@/context/auth-context";
import { login } from "@/lib/auth-api";

export default function LoginScreen() {
  const { loginWithResponse } = useAuth();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError("");
    if (!identifier.trim() || !password.trim()) {
      setError("Vui long nhap email hoac so dien thoai va mat khau.");
      return;
    }

    setLoading(true);
    try {
      const data = await login({
        identifier: identifier.trim(),
        password,
      });
      loginWithResponse(data);
      router.replace("/(tabs)");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Dang nhap that bai. Vui long thu lai.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    Alert.alert(
      "Google login",
      "Flow Google mobile se duoc noi tiep voi callback OAuth o buoc tiep theo.",
    );
  };

  const handleFacebookLogin = () => {
    Alert.alert(
      "Facebook login",
      "Backend mobile cho Facebook chua duoc cau hinh day du. Mình da dat san nut va handler de noi tiep.",
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === "ios" ? "interactive" : "on-drag"
          }
        >
          <View style={styles.backgroundGlowTop} pointerEvents="none" />
          <View style={styles.backgroundGlowMiddle} pointerEvents="none" />

          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.brandIconBox}>
                <MaterialCommunityIcons
                  name="pill"
                  size={22}
                  color={BrandTheme.colors.white}
                />
              </View>
              <Text style={styles.brandText}>PharmaCare</Text>
            </View>

            <Text style={styles.title}>Chào mùng trở lại</Text>
            <Text style={styles.subtitle}>
              Đăng nhập để tiếp tục lộ trình chăm sóc sức khỏe và mua sắm nhà
              thuốc của bạn.
            </Text>
          </View>

          <View style={styles.formSection}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email / Số điện thoại</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  value={identifier}
                  onChangeText={setIdentifier}
                  placeholder="user@pharmacare.com"
                  placeholderTextColor="#96a1b4"
                  style={styles.input}
                  keyboardType="email-address"
                  autoCorrect={false}
                  returnKeyType="next"
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Mật khẩu</Text>
              <View style={styles.inputWrap}>
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#96a1b4"
                  style={[styles.input, styles.inputWithAction]}
                  secureTextEntry={!showPassword}
                  autoCorrect={false}
                  returnKeyType="done"
                />
                <Pressable
                  onPress={() => setShowPassword((value) => !value)}
                  style={styles.trailingAction}
                >
                  <MaterialCommunityIcons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color="#7b8597"
                  />
                </Pressable>
              </View>
            </View>

            <View style={styles.forgotRow}>
              <Text style={styles.forgotText}>Quên mật khẩu?</Text>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Pressable onPress={handleSubmit} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>
                {loading ? "Đang đăng nhập..." : "Đăng nhập"}
              </Text>
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Hoặc</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialGrid}>
              <Pressable
                onPress={handleGoogleLogin}
                style={styles.googleButton}
              >
                <Text style={styles.googleMark}>G</Text>
                <Text style={styles.googleText}>Google</Text>
              </Pressable>
              <Pressable
                onPress={handleFacebookLogin}
                style={styles.facebookButton}
              >
                <MaterialCommunityIcons
                  name="facebook"
                  size={18}
                  color="#ffffff"
                />
                <Text style={styles.facebookText}>Facebook</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Chưa có tài khoản?</Text>
            <Link href="/register" style={styles.footerLink}>
              Đăng ký ngay
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BrandTheme.colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    minHeight: "100%",
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 28,
    justifyContent: "space-between",
  },
  backgroundGlowTop: {
    position: "absolute",
    top: -60,
    right: -80,
    width: 300,
    height: 300,
    borderRadius: 999,
    backgroundColor: "rgba(165, 200, 255, 0.28)",
  },
  backgroundGlowMiddle: {
    position: "absolute",
    top: "48%",
    left: -70,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: "rgba(117, 209, 255, 0.18)",
  },
  header: {
    marginTop: 32,
    marginBottom: 34,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 24,
  },
  brandIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BrandTheme.colors.primary,
  },
  brandText: {
    fontSize: 28,
    fontWeight: "900",
    color: BrandTheme.colors.primary,
    letterSpacing: -0.8,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "900",
    color: BrandTheme.colors.text,
    marginBottom: 8,
  },
  subtitle: {
    maxWidth: 280,
    fontSize: 15,
    lineHeight: 24,
    color: BrandTheme.colors.textMuted,
  },
  formSection: {
    gap: 18,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    marginLeft: 4,
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
    color: "#7b8597",
  },
  inputWrap: {
    position: "relative",
    borderRadius: 18,
    backgroundColor: "#e9edf2",
  },
  input: {
    minHeight: 56,
    borderRadius: 18,
    paddingHorizontal: 16,
    fontSize: 15,
    color: BrandTheme.colors.text,
  },
  inputWithAction: {
    paddingRight: 52,
  },
  trailingAction: {
    position: "absolute",
    right: 16,
    top: 18,
  },
  forgotRow: {
    alignItems: "flex-end",
  },
  forgotText: {
    fontSize: 14,
    fontWeight: "700",
    color: BrandTheme.colors.primary,
  },
  error: {
    fontSize: 13,
    lineHeight: 20,
    color: BrandTheme.colors.danger,
    backgroundColor: "#fff1f2",
    borderWidth: 1,
    borderColor: "#ffd3d7",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  primaryButton: {
    minHeight: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: BrandTheme.colors.primary,
    shadowColor: BrandTheme.colors.primary,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.18,
    shadowRadius: 26,
    elevation: 8,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: BrandTheme.colors.white,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#dfe3ea",
  },
  dividerText: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.3,
    color: "#8d97a7",
  },
  socialGrid: {
    flexDirection: "row",
    gap: 12,
  },
  googleButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#d9e0eb",
  },
  googleMark: {
    fontSize: 18,
    fontWeight: "900",
    color: "#ea4335",
  },
  googleText: {
    fontSize: 14,
    fontWeight: "700",
    color: BrandTheme.colors.text,
  },
  facebookButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#1877F2",
  },
  facebookText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#ffffff",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 28,
    paddingBottom: 4,
  },
  footerText: {
    fontSize: 14,
    color: BrandTheme.colors.textMuted,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: "800",
    color: BrandTheme.colors.primary,
  },
});
