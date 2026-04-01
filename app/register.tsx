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
import { useMemo, useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

import { BrandTheme } from "@/constants/theme";
import { register } from "@/lib/auth-api";

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }, [password]);

  const strengthLabel = useMemo(() => {
    if (strength >= 3) return "Tot";
    if (strength >= 2) return "Trung binh";
    if (strength >= 1) return "Yeu";
    return "Chua co";
  }, [strength]);

  const handleSubmit = async () => {
    setError("");
    setSuccess("");

    if (
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password.trim()
    ) {
      setError("Vui long dien day du thong tin can thiet.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mat khau xac nhan khong khop.");
      return;
    }
    if (!agreed) {
      setError("Ban can dong y dieu khoan de tiep tuc.");
      return;
    }

    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      setSuccess(
        "Tao tai khoan thanh cong. Ban co the dang nhap ngay bay gio.",
      );
      setTimeout(() => {
        router.replace("/login");
      }, 700);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Dang ky that bai. Vui long thu lai.";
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
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          keyboardDismissMode={
            Platform.OS === "ios" ? "interactive" : "on-drag"
          }
          automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
        >
          <View style={styles.glowTop} pointerEvents="none" />
          <View style={styles.glowLeft} pointerEvents="none" />

          <View style={styles.header}>
            <View style={styles.brandRow}>
              <MaterialCommunityIcons
                name="pill"
                size={28}
                color={BrandTheme.colors.primary}
              />
              <Text style={styles.brandText}>PharmaCare</Text>
            </View>
            <Text style={styles.title}>Tạo tài khoản</Text>
            <Text style={styles.subtitle}>
              Tham gia cộng đồng chăm sóc sức khỏe hiện đại và thân thiện ngay
              trên chính ứng dụng.
            </Text>
          </View>

          <View style={styles.formSection}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Họ và tên</Text>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons
                  name="account-outline"
                  size={20}
                  color="#97a2b5"
                  style={styles.leadingIcon}
                />
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Vui lòng nhập họ và tên"
                  placeholderTextColor="#97a2b5"
                  style={styles.input}
                  returnKeyType="next"
                  blurOnSubmit={false}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email</Text>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons
                  name="email-outline"
                  size={20}
                  color="#97a2b5"
                  style={styles.leadingIcon}
                />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="example@pharmacare.com"
                  placeholderTextColor="#97a2b5"
                  style={[styles.input, styles.inputWithCheck]}
                  keyboardType="email-address"
                  autoCorrect={false}
                  returnKeyType="next"
                  blurOnSubmit={false}
                />
                {!!email.trim() && (
                  <MaterialCommunityIcons
                    name="check-circle"
                    size={20}
                    color={BrandTheme.colors.primary}
                    style={styles.trailingIcon}
                  />
                )}
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Số điện thoại</Text>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons
                  name="phone-outline"
                  size={20}
                  color="#97a2b5"
                  style={styles.leadingIcon}
                />
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="0901 234 567"
                  placeholderTextColor="#97a2b5"
                  style={styles.input}
                  keyboardType="phone-pad"
                  returnKeyType="next"
                  blurOnSubmit={false}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Mật khẩu</Text>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons
                  name="lock-outline"
                  size={20}
                  color="#97a2b5"
                  style={styles.leadingIcon}
                />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#97a2b5"
                  style={[styles.input, styles.inputWithAction]}
                  secureTextEntry={!showPassword}
                  autoCorrect={false}
                  returnKeyType="next"
                  blurOnSubmit={false}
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

              <View style={styles.passwordMeta}>
                <Text style={styles.passwordStrength}>
                  Độ mạnh mật khẩu: {strengthLabel}
                </Text>
                <View style={styles.strengthTrack}>
                  {[0, 1, 2, 3].map((index) => (
                    <View
                      key={index}
                      style={[
                        styles.strengthBar,
                        index < strength ? styles.strengthBarActive : null,
                      ]}
                    />
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Xác nhận mật khẩu</Text>
              <View style={styles.inputWrap}>
                <MaterialCommunityIcons
                  name="shield-lock-outline"
                  size={20}
                  color="#97a2b5"
                  style={styles.leadingIcon}
                />
                <TextInput
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#97a2b5"
                  style={styles.input}
                  secureTextEntry
                  autoCorrect={false}
                  returnKeyType="done"
                />
              </View>
            </View>

            <Pressable
              onPress={() => setAgreed((value) => !value)}
              style={styles.termsRow}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxActive]}>
                {agreed ? (
                  <MaterialCommunityIcons
                    name="check"
                    size={14}
                    color="#ffffff"
                  />
                ) : null}
              </View>
              <Text style={styles.termsText}>
                Tôi đồng ý với{" "}
                <Text style={styles.termsLink}>Điều khoản dịch vụ</Text> và{" "}
                <Text style={styles.termsLink}>Chính sách bảo mật</Text> của
                PharmaCare.
              </Text>
            </Pressable>

            {error ? <Text style={styles.error}>{error}</Text> : null}
            {success ? <Text style={styles.success}>{success}</Text> : null}

            <Pressable onPress={handleSubmit} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>
                {loading ? "Đang tạo tài khoản..." : "Đăng ký"}
              </Text>
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Hoặc đăng ký bằng</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.socialGrid}>
              <Pressable
                onPress={handleGoogleLogin}
                style={styles.socialLightButton}
              >
                <Text style={styles.googleMark}>G</Text>
                <Text style={styles.socialLightText}>Google</Text>
              </Pressable>
              <Pressable
                onPress={handleFacebookLogin}
                style={styles.socialLightButton}
              >
                <MaterialCommunityIcons
                  name="facebook"
                  size={18}
                  color="#1877F2"
                />
                <Text style={styles.socialLightText}>Facebook</Text>
              </Pressable>
            </View>

            <View style={styles.securityPanel}>
              <View style={styles.securityIconWrap}>
                <MaterialCommunityIcons
                  name="shield-check-outline"
                  size={22}
                  color={BrandTheme.colors.primary}
                />
              </View>
              <View style={styles.securityCopy}>
                <Text style={styles.securityTitle}>Bảo mật chuẩn y tế</Text>
                <Text style={styles.securitySubtitle}>
                  Dữ liệu của bạn được mã hóa để bảo vệ an toàn.
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Đã có tài khoản?</Text>
            <Link href="/login" style={styles.footerLink}>
              Đăng nhập ngay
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
    paddingTop: 36,
    paddingBottom: 28,
  },
  glowTop: {
    position: "absolute",
    top: -84,
    right: -82,
    width: 260,
    height: 260,
    borderRadius: 999,
    backgroundColor: "rgba(165, 200, 255, 0.22)",
  },
  glowLeft: {
    position: "absolute",
    top: 220,
    left: -80,
    width: 220,
    height: 220,
    borderRadius: 999,
    backgroundColor: "rgba(117, 209, 255, 0.14)",
  },
  header: {
    marginBottom: 28,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 22,
  },
  brandText: {
    fontSize: 22,
    fontWeight: "900",
    color: BrandTheme.colors.primary,
    letterSpacing: -0.6,
  },
  title: {
    fontSize: 34,
    lineHeight: 39,
    fontWeight: "900",
    color: BrandTheme.colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 24,
    color: BrandTheme.colors.textMuted,
  },
  formSection: {
    gap: 16,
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
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#d7e2f2",
  },
  leadingIcon: {
    position: "absolute",
    left: 14,
    top: 18,
  },
  trailingIcon: {
    position: "absolute",
    right: 14,
    top: 18,
  },
  trailingAction: {
    position: "absolute",
    right: 14,
    top: 17,
  },
  input: {
    minHeight: 56,
    borderRadius: 18,
    paddingLeft: 44,
    paddingRight: 16,
    fontSize: 15,
    color: BrandTheme.colors.text,
  },
  inputWithAction: {
    paddingRight: 48,
  },
  inputWithCheck: {
    paddingRight: 44,
  },
  passwordMeta: {
    gap: 8,
    paddingHorizontal: 4,
    paddingTop: 2,
  },
  passwordStrength: {
    fontSize: 11,
    fontWeight: "700",
    color: BrandTheme.colors.primary,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  strengthTrack: {
    flexDirection: "row",
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#dde4ed",
  },
  strengthBarActive: {
    backgroundColor: BrandTheme.colors.primary,
  },
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingTop: 6,
  },
  checkbox: {
    width: 20,
    height: 20,
    marginTop: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#b9c4d6",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  checkboxActive: {
    backgroundColor: BrandTheme.colors.primary,
    borderColor: BrandTheme.colors.primary,
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
    color: BrandTheme.colors.textMuted,
  },
  termsLink: {
    color: BrandTheme.colors.primary,
    fontWeight: "800",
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
  success: {
    fontSize: 13,
    lineHeight: 20,
    color: BrandTheme.colors.success,
    backgroundColor: "#edfdf5",
    borderWidth: 1,
    borderColor: "#c8f2dd",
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
    marginTop: 6,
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
    letterSpacing: 1.1,
    color: "#8d97a7",
  },
  socialGrid: {
    flexDirection: "row",
    gap: 12,
  },
  socialLightButton: {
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
  socialLightText: {
    fontSize: 14,
    fontWeight: "700",
    color: BrandTheme.colors.text,
  },
  securityPanel: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: 22,
    backgroundColor: "rgba(247, 249, 251, 0.84)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.46)",
  },
  securityIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#d9e8ff",
  },
  securityCopy: {
    flex: 1,
    gap: 4,
  },
  securityTitle: {
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
    color: BrandTheme.colors.text,
    letterSpacing: 0.6,
  },
  securitySubtitle: {
    fontSize: 11,
    lineHeight: 17,
    color: BrandTheme.colors.textMuted,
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
