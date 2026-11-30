
import React, { useState, useRef } from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StatusBar,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../context/AuthContext";

import Button from "../components/Button";
import ErrorMessage from "../components/ErrorMessage";

export default function LoginScreen({ navigation, route }) {

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focusedField, setFocusedField] = useState("");

  const successMessage = route.params?.message;

  const passwordRef = useRef(null);

  // ==========================================
  // LOGIN FUNCTION
  // ==========================================

  async function handleLogin() {

    if (loading) return;

    setError("");

    navigation.setParams({
      message: undefined,
    });

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    try {

      setLoading(true);

      Keyboard.dismiss();

      await login(
        email.trim().toLowerCase(),
        password
      );

    } catch (err) {

      const errorMessage =
        err.response?.data?.error?.message ||
        err.message ||
        "Login failed. Please try again.";

      setError(errorMessage);

    } finally {

      setLoading(false);

    }

  }

  // ==========================================
  // LOGIN SCREEN UI
  // ==========================================

  return (

    <View style={styles.root}>

      <StatusBar
        barStyle="light-content"
        backgroundColor="#080b19"
      />

      {/* STATIC BACKGROUND */}

      <LinearGradient
        pointerEvents="none"
        colors={[
          "#080b19",
          "#101329",
          "#0b1525",
        ]}
        locations={[0, 0.48, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      {/* PURPLE AURORA */}

      <View
        pointerEvents="none"
        style={styles.purpleAurora}
      >

        <LinearGradient
          pointerEvents="none"
          colors={[
            "rgba(139,92,246,0.35)",
            "rgba(109,40,217,0.12)",
            "rgba(109,40,217,0)",
          ]}
          style={styles.auroraGradient}
        />

      </View>

      {/* CYAN AURORA */}

      <View
        pointerEvents="none"
        style={styles.cyanAurora}
      >

        <LinearGradient
          pointerEvents="none"
          colors={[
            "rgba(6,182,212,0)",
            "rgba(6,182,212,0.12)",
            "rgba(6,182,212,0.25)",
          ]}
          style={styles.auroraGradient}
        />

      </View>

      {/* DECORATIVE RINGS */}

      <View
        pointerEvents="none"
        style={styles.decorativeRingOne}
      />

      <View
        pointerEvents="none"
        style={styles.decorativeRingTwo}
      />

      <SafeAreaView style={styles.safeArea}>

        <KeyboardAvoidingView
          style={styles.container}
          enabled={Platform.OS === "ios"}
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="always"
            keyboardDismissMode="none"
            automaticallyAdjustKeyboardInsets={false}
            showsVerticalScrollIndicator={false}
            removeClippedSubviews={false}
          >

            <View style={styles.screenContent}>

              {/* =================================
                  APP BRANDING
              ================================= */}

              <View style={styles.brandContainer}>

                <View style={styles.logoOuter}>

                  <LinearGradient
                    colors={[
                      "#a78bfa",
                      "#7c3aed",
                      "#4f46e5",
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.logo}
                  >

                    <Ionicons
                      name="pulse"
                      size={37}
                      color="#ffffff"
                    />

                  </LinearGradient>

                </View>

                <Text style={styles.brandName}>
                  PulseBoard
                </Text>

                <Text style={styles.brandSubtitle}>
                  CUSTOMER SUPPORT
                </Text>

                <View style={styles.brandHeadingBox}>

                  <Text style={styles.brandHeading}>
                    Report. Track.
                  </Text>

                  <Text style={styles.brandHeadingAccent}>
                    Resolve.
                  </Text>

                </View>

                <Text style={styles.brandDescription}>
                  Your support journey, simplified.
                  Report service issues and track
                  your tickets in one place.
                </Text>

                <View style={styles.portalBadge}>

                  <View style={styles.portalDot} />

                  <Text style={styles.portalBadgeText}>
                    CUSTOMER PORTAL
                  </Text>

                </View>

              </View>

              {/* =================================
                  LOGIN CARD
              ================================= */}

              <View style={styles.cardWrapper}>

                <View style={styles.glassCard}>

                  <LinearGradient
                    pointerEvents="none"
                    colors={[
                      "rgba(255,255,255,0.07)",
                      "rgba(255,255,255,0.015)",
                    ]}
                    style={StyleSheet.absoluteFillObject}
                  />

                  <LinearGradient
                    pointerEvents="none"
                    colors={[
                      "transparent",
                      "#a78bfa",
                      "#22d3ee",
                      "transparent",
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.cardHighlight}
                  />

                  {/* FORM HEADER */}

                  <View style={styles.formHeader}>

                    <Text style={styles.sectionLabel}>
                      SIGN IN TO CONTINUE
                    </Text>

                    <Text style={styles.title}>
                      Welcome back.
                    </Text>

                    <Text style={styles.subtitle}>
                      Sign in to access your customer account.
                    </Text>

                  </View>

                  {/* SUCCESS MESSAGE */}

                  {successMessage ? (

                    <View style={styles.successBox}>

                      <Ionicons
                        name="checkmark-circle-outline"
                        size={23}
                        color="#4ade80"
                      />

                      <View style={styles.messageContent}>

                        <Text style={styles.successHeading}>
                          Account created successfully
                        </Text>

                        <Text style={styles.successText}>
                          {successMessage}
                        </Text>

                      </View>

                    </View>

                  ) : null}

                  {/* ERROR MESSAGE */}

                  <ErrorMessage
                    message={error}
                    title="Unable to sign in"
                    style={styles.errorBox}
                    titleStyle={styles.errorHeading}
                    textStyle={styles.errorText}
                  />

                  {/* =================================
                      EMAIL INPUT
                  ================================= */}

                  <View style={styles.formGroup}>

                    <Text style={styles.label}>
                      Email Address
                    </Text>

                    <View
                      style={[
                        styles.inputContainer,

                        focusedField === "email" &&
                          styles.focusedInput,

                        loading && styles.disabledInput,
                      ]}
                    >

                      <View pointerEvents="none">

                        <Ionicons
                          name="mail-outline"
                          size={21}
                          color={
                            focusedField === "email"
                              ? "#c4b5fd"
                              : "#94a3b8"
                          }
                          style={styles.inputIcon}
                        />

                      </View>

                      <TextInput
                        style={styles.input}
                        placeholder="Enter your email"
                        placeholderTextColor="#78869e"
                        value={email}
                        onChangeText={setEmail}

                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}

                        autoFocus={false}
                        autoComplete="off"
                        importantForAutofill="no"

                        maxLength={255}
                        editable={!loading}
                        showSoftInputOnFocus={true}

                        returnKeyType="next"
                        blurOnSubmit={false}

                        onSubmitEditing={() =>
                          passwordRef.current?.focus()
                        }

                        onFocus={() =>
                          setFocusedField("email")
                        }

                        onBlur={() =>
                          setFocusedField((current) =>
                            current === "email"
                              ? ""
                              : current
                          )
                        }

                        selectionColor="#a78bfa"
                        accessibilityLabel="Email Address"
                      />

                    </View>

                  </View>

                  {/* =================================
                      PASSWORD INPUT
                  ================================= */}

                  <View style={styles.formGroup}>

                    <Text style={styles.label}>
                      Password
                    </Text>

                    <View
                      style={[
                        styles.inputContainer,

                        focusedField === "password" &&
                          styles.focusedInput,

                        loading && styles.disabledInput,
                      ]}
                    >

                      <View pointerEvents="none">

                        <Ionicons
                          name="lock-closed-outline"
                          size={21}
                          color={
                            focusedField === "password"
                              ? "#c4b5fd"
                              : "#94a3b8"
                          }
                          style={styles.inputIcon}
                        />

                      </View>

                      <TextInput
                        ref={passwordRef}
                        style={styles.passwordInput}
                        placeholder="Enter your password"
                        placeholderTextColor="#78869e"
                        value={password}
                        onChangeText={setPassword}

                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}

                        autoFocus={false}
                        autoComplete="off"
                        importantForAutofill="no"

                        maxLength={72}
                        editable={!loading}
                        showSoftInputOnFocus={true}

                        returnKeyType="done"

                        onSubmitEditing={handleLogin}

                        onFocus={() =>
                          setFocusedField("password")
                        }

                        onBlur={() =>
                          setFocusedField((current) =>
                            current === "password"
                              ? ""
                              : current
                          )
                        }

                        selectionColor="#a78bfa"
                        accessibilityLabel="Password"
                      />

                      {/* SHOW / HIDE PASSWORD */}

                      <Button
                        style={styles.passwordToggle}
                        onPress={() =>
                          setShowPassword(
                            (previous) => !previous
                          )
                        }
                        disabled={loading}
                        accessibilityLabel={
                          showPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >

                        <Ionicons
                          name={
                            showPassword
                              ? "eye-off-outline"
                              : "eye-outline"
                          }
                          size={21}
                          color="#94a3b8"
                        />

                      </Button>

                    </View>

                  </View>

                  {/* =================================
                      SIGN IN BUTTON
                  ================================= */}

                  <View style={styles.buttonWrapper}>

                    <LinearGradient
                      colors={[
                        "#8b5cf6",
                        "#7c3aed",
                        "#4f46e5",
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.buttonGradient}
                    >

                      <Button
                        title="Sign In"
                        onPress={handleLogin}
                        loading={loading}
                        loadingText="Signing in..."
                        disabled={loading}
                        style={styles.button}
                        textStyle={styles.buttonText}
                        loadingStyle={styles.loadingContent}
                        indicatorColor="#ffffff"
                        activeOpacity={0.8}
                      >

                        <View style={styles.buttonContent}>

                          <View style={styles.buttonIconSpacer} />

                          <Text style={styles.buttonText}>
                            Sign In
                          </Text>

                          <Ionicons
                            name="arrow-forward"
                            size={22}
                            color="#ffffff"
                          />

                        </View>

                      </Button>

                    </LinearGradient>

                  </View>

                  {/* =================================
                      SIGNUP LINK
                  ================================= */}

                  <View style={styles.footer}>

                    <Text style={styles.footerText}>
                      Don't have an account?
                    </Text>

                    <Button
                      title="Create Account"
                      style={styles.signupButton}
                      textStyle={styles.signupLink}
                      onPress={() => {
                        Keyboard.dismiss();
                        navigation.navigate("Signup");
                      }}
                      disabled={loading}
                    />

                  </View>

                </View>

              </View>

              {/* =================================
                  CUSTOMER ACCESS INFORMATION
              ================================= */}

              <View style={styles.infoSection}>

                <View style={styles.infoIcon}>

                  <Ionicons
                    name="shield-checkmark-outline"
                    size={24}
                    color="#67e8f9"
                  />

                </View>

                <View style={styles.infoContent}>

                  <Text style={styles.infoHeading}>
                    Customer Access
                  </Text>

                  <Text style={styles.infoText}>
                    This portal is for customers to
                    report issues and track their
                    support tickets.
                  </Text>

                </View>

              </View>

              {/* =================================
                  APP FOOTER
              ================================= */}

              <View style={styles.appFooterContainer}>

                <View style={styles.footerBrand}>

                  <Ionicons
                    name="pulse"
                    size={15}
                    color="#a78bfa"
                  />

                  <Text style={styles.appFooter}>
                    PulseBoard
                  </Text>

                  <View style={styles.footerDot} />

                  <Text style={styles.appFooter}>
                    Service Support Portal
                  </Text>

                </View>

                <Text style={styles.copyright}>
                  © {new Date().getFullYear()} PulseBoard
                </Text>

              </View>

            </View>

          </ScrollView>

        </KeyboardAvoidingView>

      </SafeAreaView>

    </View>

  );

}

// ==========================================
// DARK AURORA STYLES
// ==========================================

const styles = StyleSheet.create({

  root: {
    flex: 1,
    backgroundColor: "#080b19",
    overflow: "hidden",
  },

  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },

  container: {
    flex: 1,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 24,
    alignItems: "center",
  },

  screenContent: {
    width: "100%",
    maxWidth: 460,
  },

  // ========================================
  // AURORA BACKGROUND
  // ========================================

  purpleAurora: {
    position: "absolute",
    top: -120,
    right: -150,
    width: 420,
    height: 440,
    borderRadius: 220,
    overflow: "hidden",
  },

  cyanAurora: {
    position: "absolute",
    bottom: -130,
    left: -160,
    width: 390,
    height: 420,
    borderRadius: 210,
    overflow: "hidden",
  },

  auroraGradient: {
    flex: 1,
    borderRadius: 220,
  },

  decorativeRingOne: {
    position: "absolute",
    top: -90,
    right: -100,
    width: 310,
    height: 310,
    borderRadius: 155,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.10)",
  },

  decorativeRingTwo: {
    position: "absolute",
    bottom: -90,
    left: -100,
    width: 290,
    height: 290,
    borderRadius: 145,
    borderWidth: 1,
    borderColor: "rgba(34,211,238,0.08)",
  },

  // ========================================
  // APP BRANDING
  // ========================================

  brandContainer: {
    alignItems: "center",
    paddingTop: 14,
    paddingBottom: 28,
  },

  logoOuter: {
    padding: 5,
    borderRadius: 24,
    backgroundColor: "rgba(139,92,246,0.10)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.22)",
    shadowColor: "#8b5cf6",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 22,
    elevation: 8,
    marginBottom: 17,
  },

  logo: {
    width: 65,
    height: 65,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },

  brandName: {
    color: "#f8fafc",
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -0.8,
  },

  brandSubtitle: {
    color: "#c4b5fd",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 2.6,
    marginTop: 7,
  },

  brandHeadingBox: {
    marginTop: 26,
    alignItems: "center",
  },

  brandHeading: {
    color: "#f1f5f9",
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -1.2,
    lineHeight: 39,
    textAlign: "center",
  },

  brandHeadingAccent: {
    color: "#c4b5fd",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1.3,
    lineHeight: 41,
    textAlign: "center",
    textShadowColor: "rgba(139,92,246,0.35)",
    textShadowOffset: {
      width: 0,
      height: 0,
    },
    textShadowRadius: 16,
  },

  brandDescription: {
    color: "#a5b4c9",
    fontSize: 13,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 300,
    marginTop: 12,
  },

  // ========================================
  // CUSTOMER PORTAL BADGE
  // ========================================

  portalBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(74,222,128,0.20)",
    backgroundColor: "rgba(74,222,128,0.065)",
    marginTop: 19,
  },

  portalDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#4ade80",
    shadowColor: "#4ade80",
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 2,
  },

  portalBadgeText: {
    color: "#86efac",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 1.2,
  },

  // ========================================
  // LOGIN CARD
  // ========================================

  cardWrapper: {
    borderRadius: 26,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 15,
    },
    shadowOpacity: 0.35,
    shadowRadius: 28,
    elevation: 8,
  },

  glassCard: {
    position: "relative",
    paddingHorizontal: 23,
    paddingTop: 28,
    paddingBottom: 23,
    backgroundColor: "rgba(21,27,48,0.92)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.15)",
    borderRadius: 26,
    overflow: "hidden",
  },

  cardHighlight: {
    position: "absolute",
    top: 0,
    left: "12%",
    right: "12%",
    height: 1,
  },

  // ========================================
  // FORM HEADER
  // ========================================

  formHeader: {
    marginBottom: 27,
  },

  sectionLabel: {
    color: "#c4b5fd",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.6,
    marginBottom: 11,
  },

  title: {
    color: "#f8fafc",
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -1,
    marginBottom: 9,
  },

  subtitle: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 21,
  },

  // ========================================
  // FORM INPUTS
  // ========================================

  formGroup: {
    marginBottom: 22,
  },

  label: {
    color: "#e2e8f0",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 10,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: 58,
    backgroundColor: "rgba(5,10,24,0.45)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
  },

  focusedInput: {
    borderColor: "#a78bfa",
    backgroundColor: "rgba(139,92,246,0.065)",
  },

  disabledInput: {
    opacity: 0.65,
  },

  inputIcon: {
    marginLeft: 15,
    marginRight: 12,
  },

  input: {
    flex: 1,
    minWidth: 0,
    height: 56,
    paddingVertical: 0,
    paddingRight: 15,
    fontSize: 14,
    color: "#f1f5f9",
  },

  passwordInput: {
    flex: 1,
    minWidth: 0,
    height: 56,
    paddingVertical: 0,
    fontSize: 14,
    color: "#f1f5f9",
  },

  passwordToggle: {
    minWidth: 46,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 13,
    paddingVertical: 13,
  },

  // ========================================
  // SIGN IN BUTTON
  // ========================================

  buttonWrapper: {
    marginTop: 7,
    borderRadius: 15,
    shadowColor: "#7c3aed",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 7,
  },

  buttonGradient: {
    borderRadius: 15,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.30)",
  },

  button: {
    minHeight: 57,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 17,
    paddingVertical: 12,
  },

  buttonContent: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  buttonIconSpacer: {
    width: 22,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.3,
  },

  loadingContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 11,
  },

  // ========================================
  // ERROR MESSAGE
  // ========================================

  errorBox: {
    backgroundColor: "rgba(244,63,94,0.09)",
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.24)",
    borderLeftWidth: 3,
    borderLeftColor: "#fb7185",
    borderRadius: 12,
    padding: 14,
    marginBottom: 22,
  },

  errorHeading: {
    color: "#fda4af",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },

  errorText: {
    color: "#fecdd3",
    fontSize: 12,
    lineHeight: 20,
  },

  // ========================================
  // SUCCESS MESSAGE
  // ========================================

  successBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "rgba(34,197,94,0.08)",
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.23)",
    borderRadius: 12,
    padding: 14,
    marginBottom: 22,
  },

  messageContent: {
    flex: 1,
    minWidth: 0,
  },

  successHeading: {
    color: "#86efac",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },

  successText: {
    color: "#bbf7d0",
    fontSize: 12,
    lineHeight: 20,
  },

  // ========================================
  // SIGNUP LINK
  // ========================================

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 23,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },

  footerText: {
    color: "#94a3b8",
    fontSize: 12,
  },

  signupButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 3,
  },

  signupLink: {
    color: "#c4b5fd",
    fontSize: 13,
    fontWeight: "700",
  },

  // ========================================
  // CUSTOMER ACCESS INFORMATION
  // ========================================

  infoSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    marginTop: 19,
    padding: 16,
    backgroundColor: "rgba(34,211,238,0.045)",
    borderWidth: 1,
    borderColor: "rgba(34,211,238,0.16)",
    borderRadius: 17,
  },

  infoIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    backgroundColor: "rgba(34,211,238,0.08)",
    borderWidth: 1,
    borderColor: "rgba(34,211,238,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },

  infoContent: {
    flex: 1,
    minWidth: 0,
  },

  infoHeading: {
    color: "#e2e8f0",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },

  infoText: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 19,
  },

  // ========================================
  // APP FOOTER
  // ========================================

  appFooterContainer: {
    alignItems: "center",
    paddingTop: 27,
    paddingBottom: 12,
  },

  footerBrand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 7,
  },

  appFooter: {
    color: "#94a3b8",
    fontSize: 10,
    fontWeight: "500",
  },

  footerDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: "#64748b",
  },

  copyright: {
    color: "#78869e",
    fontSize: 10,
    marginTop: 9,
    textAlign: "center",
  },

});
