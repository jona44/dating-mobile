import { Brand, Images } from "@/constants/theme";
import { useAuth } from "@/context/AuthContext";
import api, { sendPhoneOtp, verifyPhoneOtp } from "@/services/api";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ── Country codes (Southern & Eastern Africa + UK/US) ──────────
type Country = { code: string; dial: string; name: string; flag: string };

const COUNTRIES: Country[] = [
  { code: "ZA", dial: "+27", name: "South Africa", flag: "🇿🇦" },
  { code: "ZW", dial: "+263", name: "Zimbabwe", flag: "🇿🇼" },
  { code: "BW", dial: "+267", name: "Botswana", flag: "🇧🇼" },
  { code: "NA", dial: "+264", name: "Namibia", flag: "🇳🇦" },
  { code: "ZM", dial: "+260", name: "Zambia", flag: "🇿🇲" },
  { code: "MW", dial: "+265", name: "Malawi", flag: "🇲🇼" },
  { code: "MZ", dial: "+258", name: "Mozambique", flag: "🇲🇿" },
  { code: "KE", dial: "+254", name: "Kenya", flag: "🇰🇪" },
  { code: "UG", dial: "+256", name: "Uganda", flag: "🇺🇬" },
  { code: "TZ", dial: "+255", name: "Tanzania", flag: "🇹🇿" },
  { code: "RW", dial: "+250", name: "Rwanda", flag: "🇷🇼" },
  { code: "GB", dial: "+44", name: "United Kingdom", flag: "🇬🇧" },
  { code: "US", dial: "+1", name: "United States", flag: "🇺🇸" },
];

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 60; // seconds before "Resend" activates

export default function LoginScreen() {
  // ── State ────────────────────────────────────────────────────
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [phoneBody, setPhoneBody] = useState("");
  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const otpRefs = useRef<any[]>([]);
  const autoSubmitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isVerifyingRef = useRef(false);
  const { login } = useAuth();
  const router = useRouter();

  const clearAutoSubmitTimer = useCallback(() => {
    if (autoSubmitTimerRef.current) {
      clearTimeout(autoSubmitTimerRef.current);
      autoSubmitTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAutoSubmitTimer();
  }, [clearAutoSubmitTimer]);

  // ── Resend countdown ─────────────────────────────────────────
  useEffect(() => {
    if (resendTimer <= 0) return;
    const id = setInterval(() => setResendTimer((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [resendTimer]);

  // ── Helpers ──────────────────────────────────────────────────
  const fullNumber = `${country.dial}${phoneBody.replace(/\s/g, "")}`;

  const handleSendOtp = useCallback(async () => {
    const digits = phoneBody.replace(/\s/g, "");
    if (digits.length < 6) {
      Alert.alert("Error", "Please enter a valid phone number");
      return;
    }

    setError(null);
    setIsLoading(true);
    try {
      await sendPhoneOtp(fullNumber);
      setStep("otp");
      setResendTimer(RESEND_COOLDOWN);
      // Auto-focus first OTP box
      setTimeout(() => otpRefs.current[0]?.focus(), 300);
    } catch (err: any) {
      console.error("sendPhoneOtp error:", err);
      const msg =
        err.response?.data?.detail ||
        err.response?.data?.phone_number?.[0] ||
        (err.message === "Network Error"
          ? `Network Error: Cannot connect to server at ${api.defaults.baseURL}. Check your connection.`
          : err.message || "Failed to send code. Please try again.");
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [fullNumber, phoneBody]);

  const handleVerifyOtp = useCallback(
    async (overrideCode?: string) => {
      clearAutoSubmitTimer();
      if (isVerifyingRef.current) return;

      const code =
        typeof overrideCode === "string" ? overrideCode : otp.join("");
      if (code.length !== OTP_LENGTH) {
        Alert.alert("Error", "Please enter the full 6-digit code");
        return;
      }

      isVerifyingRef.current = true;
      setError(null);
      setIsLoading(true);
      try {
        const data = await verifyPhoneOtp(fullNumber, code);
        const access = data.access || data.tokens?.access;
        const refresh = data.refresh || data.tokens?.refresh;

        if (!access || !refresh) {
          throw new Error("Invalid token response from server");
        }

        // Set default auth header for subsequent requests
        api.defaults.headers.common["Authorization"] = `Bearer ${access}`;

        // Fetch profile
        const profileRes = await api.get("profiles/me/", {
          headers: { Authorization: `Bearer ${access}` },
        });
        const profile = profileRes.data;
        await login(access, refresh, profile);

        if (!profile.is_complete) {
          const s = Math.max(1, profile.onboarding_step || 1);
          router.replace(`/onboarding/step${s}` as any);
        } else {
          router.replace("/(tabs)");
        }
      } catch (err: any) {
        console.error("verifyPhoneOtp error:", err);
        const msg =
          err.response?.data?.detail ||
          err.response?.data?.otp?.[0] ||
          (err.message === "Network Error"
            ? `Network Error: Cannot connect to server at ${api.defaults.baseURL}.`
            : err.message || "Invalid code. Please try again.");
        setError(msg);
        // Clear OTP fields on error
        setOtp(Array(OTP_LENGTH).fill(""));
        otpRefs.current[0]?.focus();
      } finally {
        isVerifyingRef.current = false;
        setIsLoading(false);
      }
    },
    [otp, fullNumber, login, router, clearAutoSubmitTimer]
  );

  // ── OTP input handlers ───────────────────────────────────────
  const handleOtpChange = (text: string, index: number) => {
    clearAutoSubmitTimer();
    setError(null);

    // Handle paste (user pastes full code)
    if (text.length > 1) {
      const digits = text.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
      const newOtp = Array(OTP_LENGTH).fill("");
      digits.forEach((d, i) => (newOtp[i] = d));
      setOtp(newOtp);
      // Focus last filled or verify
      const lastIdx = Math.min(Math.max(digits.length - 1, 0), OTP_LENGTH - 1);
      otpRefs.current[lastIdx]?.focus();
      if (digits.length >= OTP_LENGTH) {
        const code = newOtp.join("");
        // Auto-submit after short delay, passing the fresh code directly
        autoSubmitTimerRef.current = setTimeout(() => {
          handleVerifyOtp(code);
        }, 200);
      }
      return;
    }

    const digit = text.replace(/\D/g, "");
    const newOtp = [...otp];
    newOtp[index] = digit;
    setOtp(newOtp);

    // Auto-advance
    if (digit && index < OTP_LENGTH - 1) {
      otpRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all digits are entered
    const code = newOtp.join("");
    if (digit && code.length === OTP_LENGTH) {
      autoSubmitTimerRef.current = setTimeout(() => {
        handleVerifyOtp(code);
      }, 200);
    }
  };

  const handleOtpKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && !otp[index] && index > 0) {
      clearAutoSubmitTimer();
      const newOtp = [...otp];
      newOtp[index - 1] = "";
      setOtp(newOtp);
      otpRefs.current[index - 1]?.focus();
    }
  };

  // ── Country picker modal ─────────────────────────────────────
  const renderPicker = () => (
    <Modal visible={showPicker} transparent animationType="slide">
      <Pressable style={styles.modalOverlay} onPress={() => setShowPicker(false)}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Country</Text>
          <ScrollView>
            {COUNTRIES.map((c) => (
              <TouchableOpacity
                key={c.code}
                style={[
                  styles.countryRow,
                  c.code === country.code && styles.countryRowActive,
                ]}
                onPress={() => {
                  setCountry(c);
                  setShowPicker(false);
                }}
              >
                <Text style={styles.countryFlag}>{c.flag}</Text>
                <Text style={styles.countryName}>{c.name}</Text>
                <Text style={styles.countryDial}>{c.dial}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </Pressable>
    </Modal>
  );

  // ── Render ───────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <LinearGradient colors={Brand.gradient} style={styles.background}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              clearAutoSubmitTimer();
              if (step === "otp") {
                setStep("phone");
                setOtp(Array(OTP_LENGTH).fill(""));
                setError(null);
              } else {
                router.back();
              }
            }}
          >
            <Ionicons name="chevron-back" size={28} color="#fff" />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Image
              source={Images.logo}
              style={styles.logo}
              contentFit="contain"
            />
          </View>

          {step === "phone" ? (
            <>
              <Text style={styles.title}>Welcome</Text>
              <Text style={styles.subtitle}>
                Enter your phone number to get started
              </Text>

              <View style={styles.form}>
                {error && (
                  <View style={styles.errorContainer}>
                    <Ionicons
                      name="alert-circle"
                      size={20}
                      color="#fff"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                {/* Country code + phone input */}
                <View style={styles.phoneRow}>
                  <TouchableOpacity
                    style={styles.countryButton}
                    onPress={() => setShowPicker(true)}
                  >
                    <Text style={styles.countryButtonFlag}>{country.flag}</Text>
                    <Text style={styles.countryButtonDial}>{country.dial}</Text>
                    <Ionicons
                      name="chevron-down"
                      size={16}
                      color="rgba(255,255,255,0.7)"
                    />
                  </TouchableOpacity>

                  <View style={styles.phoneInputContainer}>
                    <TextInput
                      style={styles.phoneInput}
                      placeholder="Phone number"
                      placeholderTextColor="rgba(255,255,255,0.5)"
                      value={phoneBody}
                      onChangeText={(text) => {
                        setPhoneBody(text.replace(/[^\d\s]/g, ""));
                        setError(null);
                      }}
                      keyboardType="phone-pad"
                      autoFocus
                    />
                  </View>
                </View>

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    isLoading && styles.disabledButton,
                  ]}
                  onPress={handleSendOtp}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={Brand.primary} />
                  ) : (
                    <Text style={styles.primaryButtonText}>Send Code</Text>
                  )}
                </TouchableOpacity>

                <Text style={styles.disclaimer}>
                  We'll send you a verification code via SMS. Standard messaging
                  rates may apply.
                </Text>
              </View>
            </>
          ) : (
            <>
              <Text style={styles.title}>Enter Code</Text>
              <Text style={styles.subtitle}>
                We sent a 6-digit code to{"\n"}
                <Text style={{ fontWeight: "700" }}>{fullNumber}</Text>
              </Text>

              <View style={styles.form}>
                {error && (
                  <View style={styles.errorContainer}>
                    <Ionicons
                      name="alert-circle"
                      size={20}
                      color="#fff"
                      style={{ marginRight: 8 }}
                    />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                {/* OTP digit boxes */}
                <View style={styles.otpRow}>
                  {otp.map((digit, i) => (
                    <TextInput
                      key={i}
                      ref={(ref) => { otpRefs.current[i] = ref; }}
                      style={[
                        styles.otpBox,
                        digit ? styles.otpBoxFilled : null,
                      ]}
                      value={digit}
                      onChangeText={(t) => handleOtpChange(t, i)}
                      onKeyPress={(e) => handleOtpKeyPress(e, i)}
                      keyboardType="number-pad"
                      maxLength={i === 0 ? OTP_LENGTH : 1} // allow paste on first box
                      selectTextOnFocus
                      textContentType="oneTimeCode"
                      autoComplete={i === 0 ? "sms-otp" : "off"}
                    />
                  ))}
                </View>

                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    isLoading && styles.disabledButton,
                  ]}
                  onPress={() => handleVerifyOtp()}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color={Brand.primary} />
                  ) : (
                    <Text style={styles.primaryButtonText}>Verify</Text>
                  )}
                </TouchableOpacity>

                {/* Resend / Timer */}
                <View style={styles.resendContainer}>
                  {resendTimer > 0 ? (
                    <Text style={styles.resendTimerText}>
                      Resend code in {resendTimer}s
                    </Text>
                  ) : (
                    <TouchableOpacity onPress={handleSendOtp}>
                      <Text style={styles.resendLink}>Resend Code</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Change number */}
                <TouchableOpacity
                  style={styles.changeNumberBtn}
                  onPress={() => {
                    clearAutoSubmitTimer();
                    setStep("phone");
                    setOtp(Array(OTP_LENGTH).fill(""));
                    setError(null);
                  }}
                >
                  <Ionicons
                    name="pencil-outline"
                    size={16}
                    color="rgba(255,255,255,0.8)"
                  />
                  <Text style={styles.changeNumberText}>Change number</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </ScrollView>
      </LinearGradient>

      {renderPicker()}
    </KeyboardAvoidingView>
  );
}

// ── Styles ─────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1 },
  background: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: 30,
    paddingBottom: 60,
    justifyContent: "center",
  },
  backButton: {
    position: "absolute",
    top: 60,
    left: 20,
    zIndex: 1,
  },
  logoContainer: {
    alignSelf: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 30,
    padding: 20,
    marginBottom: 30,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  logo: { width: 80, height: 80 },
  title: {
    fontSize: 40,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: "rgba(255,255,255,0.7)",
    marginBottom: 40,
    lineHeight: 26,
  },
  form: { gap: 20 },

  // Error
  errorContainer: {
    backgroundColor: "rgba(255, 59, 48, 0.8)",
    padding: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  errorText: { color: "#fff", fontSize: 14, fontWeight: "600", flex: 1 },

  // Phone input row
  phoneRow: {
    flexDirection: "row",
    gap: 10,
  },
  countryButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 15,
    paddingHorizontal: 14,
    height: 60,
    gap: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  countryButtonFlag: { fontSize: 22 },
  countryButtonDial: { color: "#fff", fontSize: 16, fontWeight: "600" },
  phoneInputContainer: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 15,
    paddingHorizontal: 15,
    height: 60,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  phoneInput: { color: "#fff", fontSize: 18, letterSpacing: 1 },

  // Primary button
  primaryButton: {
    backgroundColor: "#fff",
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  primaryButtonText: {
    color: Brand.primary,
    fontSize: 18,
    fontWeight: "700",
  },
  disabledButton: { opacity: 0.7 },

  disclaimer: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
  },

  // OTP boxes
  otpRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  otpBox: {
    width: 48,
    height: 60,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.25)",
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },
  otpBoxFilled: {
    borderColor: "#fff",
    backgroundColor: "rgba(255,255,255,0.25)",
  },

  // Resend
  resendContainer: { alignItems: "center", marginTop: 5 },
  resendTimerText: { color: "rgba(255,255,255,0.5)", fontSize: 14 },
  resendLink: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
    textDecorationLine: "underline",
  },

  // Change number
  changeNumberBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 5,
  },
  changeNumberText: { color: "rgba(255,255,255,0.8)", fontSize: 14 },

  // Country picker modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#1a1a2e",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "60%",
  },
  modalTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
  },
  countryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    gap: 12,
  },
  countryRowActive: {
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  countryFlag: { fontSize: 26 },
  countryName: { flex: 1, color: "#fff", fontSize: 16 },
  countryDial: { color: "rgba(255,255,255,0.6)", fontSize: 15 },
});
