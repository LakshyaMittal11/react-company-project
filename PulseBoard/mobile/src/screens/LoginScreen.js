import React, {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Easing,
  StatusBar,
  AccessibilityInfo,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";

import { useAuth } from "../context/AuthContext";

// Reusable Components

import Button from "../components/Button";
import ErrorMessage from "../components/ErrorMessage";


// ==========================================
// LOGIN SCREEN
// ==========================================

export default function LoginScreen({
  navigation,
  route,
}) {

  const { login } = useAuth();


  // ==========================================
  // FORM STATES
  // ==========================================

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [focusedField, setFocusedField] =
    useState("");

  const successMessage = route.params?.message;


  // ==========================================
  // AURORA ANIMATION
  // ==========================================

  const auroraAnimation = useRef(
    new Animated.Value(0)
  ).current;

  const entranceAnimation = useRef(
    new Animated.Value(0)
  ).current;

  const passwordRef = useRef(null);


  useEffect(() => {

    let mounted = true;
    let auroraLoop;
    let entrance;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((reduceMotion) => {

        if (!mounted) return;

        if (reduceMotion) {

          entranceAnimation.setValue(1);

          return;

        }

        entrance = Animated.timing(
          entranceAnimation,
          {
            toValue: 1,
            duration: 650,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }
        );

        entrance.start();

        auroraLoop = Animated.loop(

          Animated.sequence([

            Animated.timing(auroraAnimation, {
              toValue: 1,
              duration: 6500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),

            Animated.timing(auroraAnimation, {
              toValue: 0,
              duration: 6500,
              easing: Easing.inOut(Easing.sin),
              useNativeDriver: true,
            }),

          ])

        );

        auroraLoop.start();

      })
      .catch(() => {

        if (mounted) {
          entranceAnimation.setValue(1);
        }

      });

    return () => {

      mounted = false;

      entrance?.stop();
      auroraLoop?.stop();

    };

  }, [auroraAnimation, entranceAnimation]);


  const auroraTranslateY =
    auroraAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 55],
    });

  const auroraTranslateX =
    auroraAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -35],
    });

  const entranceTranslateY =
    entranceAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [22, 0],
    });


  // ==========================================
  // LOGIN FUNCTION
  // ==========================================

  async function handleLogin() {

    if (loading) return;

    setError("");

    navigation.setParams({
      message: undefined,
    });


    // Email Validation

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {

      setError(
        "Please enter a valid email address."
      );

      return;

    }


    // Password Validation

    if (!password) {

      setError("Please enter your password.");

      return;

    }


    try {

      setLoading(true);

      await login(
        email.trim().toLowerCase(),
        password
      );

      // Home Screen opens automatically
      // through AuthContext and AppNavigator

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


      {/* =====================================
          AURORA BACKGROUND
      ===================================== */}

      <LinearGradient
        colors={[
          "#080b19",
          "#101329",
          "#0b1525",
        ]}
        locations={[0, 0.48, 1]}
        style={StyleSheet.absoluteFillObject}
      />


      {/* Purple Aurora */}

      <Animated.View
        pointerEvents="none"
        style={[
          styles.purpleAurora,
          {
            transform: [
              {
                translateY: auroraTranslateY,
              },
              {
                translateX: auroraTranslateX,
              },
            ],
          },
        ]}
      >

        <LinearGradient
          colors={[
            "rgba(139, 92, 246, 0.35)",
            "rgba(109, 40, 217, 0.12)",
            "rgba(109, 40, 217, 0)",
          ]}
          style={styles.auroraGradient}
        />

      </Animated.View>


      {/* Cyan Aurora */}

      <Animated.View
        pointerEvents="none"
        style={[
          styles.cyanAurora,
          {
            transform: [
              {
                translateY: auroraTranslateY,
              },
            ],
          },
        ]}
      >

        <LinearGradient
          colors={[
            "rgba(6, 182, 212, 0)",
            "rgba(6, 182, 212, 0.12)",
            "rgba(6, 182, 212, 0.25)",
          ]}
          style={styles.auroraGradient}
        />

      </Animated.View>


      {/* Decorative Rings */}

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
          behavior={
            Platform.OS === "ios"
              ? "padding"
              : undefined
          }
        >

          <ScrollView
            contentContainerStyle={
              styles.scrollContent
            }
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >

            <Animated.View
              style={[
                styles.screenContent,
                {
                  opacity: entranceAnimation,

                  transform: [
                    {
                      translateY:
                        entranceTranslateY,
                    },
                  ],
                },
              ]}
            >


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


                {/* Brand Heading */}

                <View style={styles.brandHeadingBox}>

                  <Text style={styles.brandHeading}>
                    Report. Track.
                  </Text>

                  <Text
                    style={styles.brandHeadingAccent}
                  >
                    Resolve.
                  </Text>

                </View>


                <Text style={styles.brandDescription}>
                  Your support journey, simplified.
                  Report service issues and track
                  your tickets in one place.
                </Text>


                {/* Portal Indicator */}

                <View style={styles.portalBadge}>

                  <View style={styles.portalDot} />

                  <Text style={styles.portalBadgeText}>
                    CUSTOMER PORTAL
                  </Text>

                </View>

              </View>


              {/* =================================
                  GLASS LOGIN CARD
              ================================= */}

              <View style={styles.cardWrapper}>

                <BlurView
                  intensity={
                    Platform.OS === "ios" ? 30 : 0
                  }
                  tint="dark"
                  style={styles.glassCard}
                >

                  <LinearGradient
                    pointerEvents="none"
                    colors={[
                      "rgba(255, 255, 255, 0.07)",
                      "rgba(255, 255, 255, 0.015)",
                    ]}
                    style={
                      StyleSheet.absoluteFillObject
                    }
                  />


                  {/* Card Top Highlight */}

                  <LinearGradient
                    colors={[
                      "transparent",
                      "#a78bfa",
                      "#67e8f9",
                      "transparent",
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.cardHighlight}
                  />


                  {/* Login Heading */}

                  <View style={styles.formHeader}>

                    <Text style={styles.sectionLabel}>
                      SIGN IN TO CONTINUE
                    </Text>

                    <Text style={styles.title}>
                      Welcome back.
                    </Text>

                    <Text style={styles.subtitle}>
                      Sign in to manage your
                      support tickets.
                    </Text>

                  </View>


                  {/* =============================
                      SIGNUP SUCCESS MESSAGE
                  ============================= */}

                  {successMessage ? (

                    <View style={styles.successBox}>

                      <Ionicons
                        name="checkmark-circle-outline"
                        size={23}
                        color="#4ade80"
                      />

                      <View
                        style={styles.messageContent}
                      >

                        <Text
                          style={styles.successHeading}
                        >
                          Account Created
                        </Text>

                        <Text
                          style={styles.successText}
                        >
                          {successMessage}
                        </Text>

                      </View>

                    </View>

                  ) : null}


                  {/* =============================
                      ERROR MESSAGE
                  ============================= */}

                  <ErrorMessage
                    message={error}
                    title="Unable to sign in"
                    style={styles.errorBox}
                    titleStyle={styles.errorHeading}
                    textStyle={styles.errorText}
                  />


                  {/* =============================
                      EMAIL ADDRESS
                  ============================= */}

                  <View style={styles.formGroup}>

                    <Text style={styles.label}>
                      Email Address
                    </Text>

                    <View
                      style={[
                        styles.inputContainer,

                        focusedField === "email" &&
                          styles.focusedInput,

                        loading &&
                          styles.disabledInput,
                      ]}
                    >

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

                      <TextInput
                        style={styles.input}
                        placeholder="Enter your email"
                        placeholderTextColor="#78869e"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete="email"
                        maxLength={255}
                        editable={!loading}
                        returnKeyType="next"
                        onSubmitEditing={() =>
                          passwordRef.current?.focus()
                        }
                        onFocus={() =>
                          setFocusedField("email")
                        }
                        onBlur={() =>
                          setFocusedField("")
                        }
                        selectionColor="#a78bfa"
                        accessibilityLabel="Email Address"
                      />

                    </View>

                  </View>


                  {/* =============================
                      PASSWORD
                  ============================= */}

                  <View style={styles.formGroup}>

                    <Text style={styles.label}>
                      Password
                    </Text>

                    <View
                      style={[
                        styles.inputContainer,

                        focusedField === "password" &&
                          styles.focusedInput,

                        loading &&
                          styles.disabledInput,
                      ]}
                    >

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
                        autoComplete="current-password"
                        maxLength={72}
                        editable={!loading}
                        returnKeyType="done"
                        onSubmitEditing={handleLogin}
                        onFocus={() =>
                          setFocusedField("password")
                        }
                        onBlur={() =>
                          setFocusedField("")
                        }
                        selectionColor="#a78bfa"
                        accessibilityLabel="Password"
                      />


                      {/* Show / Hide Password */}

                      <Button
                        onPress={() =>
                          setShowPassword(
                            (previous) => !previous
                          )
                        }
                        style={styles.passwordToggle}
                        activeOpacity={0.7}
                        accessibilityRole="button"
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
                          color="#a5b4c9"
                        />

                      </Button>

                    </View>

                  </View>


                  {/* =============================
                      GRADIENT LOGIN BUTTON
                  ============================= */}

                  <View
                    style={[
                      styles.buttonWrapper,

                      loading &&
                        styles.disabledButton,
                    ]}
                  >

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
                        disabled={loading}
                        loading={loading}
                        loadingText="Signing in..."
                        loadingStyle={
                          styles.loadingContent
                        }
                        indicatorColor="#ffffff"
                        activeOpacity={0.8}
                        style={styles.button}
                        textStyle={styles.buttonText}
                        accessibilityState={{
                          disabled: loading,
                          busy: loading,
                        }}
                      >

                        <View
                          style={styles.buttonContent}
                        >

                          <View
                            style={
                              styles.buttonIconSpacer
                            }
                          />

                          <Text
                            style={styles.buttonText}
                          >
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


                  {/* =============================
                      SIGNUP LINK
                  ============================= */}

                  <View style={styles.footer}>

                    <Text style={styles.footerText}>
                      Don't have an account?
                    </Text>

                    <Button
                      title="Create Account"
                      onPress={() =>
                        navigation.navigate("Signup")
                      }
                      disabled={loading}
                      style={styles.signupButton}
                      textStyle={styles.signupLink}
                      activeOpacity={0.7}
                    />

                  </View>

                </BlurView>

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
                    Use your customer account to
                    submit service issues and
                    view ticket updates.
                  </Text>

                </View>

              </View>


              {/* =================================
                  APP FOOTER
              ================================= */}

              <View
                style={styles.appFooterContainer}
              >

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

            </Animated.View>

          </ScrollView>

        </KeyboardAvoidingView>

      </SafeAreaView>

    </View>

  );

}


// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // ROOT BACKGROUND
  // ========================================

  root: {
    flex: 1,
    backgroundColor: "#080b19",
  },

  safeArea: {
    flex: 1,
    backgroundColor: "transparent",
  },

  container: {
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


  // ========================================
  // DECORATIVE BACKGROUND RINGS
  // ========================================

  decorativeRingOne: {
    position: "absolute",
    top: 80,
    right: -120,
    width: 290,
    height: 290,
    borderRadius: 145,
    borderWidth: 1,
    borderColor: "rgba(167, 139, 250, 0.09)",
  },

  decorativeRingTwo: {
    position: "absolute",
    top: 110,
    right: -90,
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: "rgba(167, 139, 250, 0.06)",
  },


  // ========================================
  // BRAND SECTION
  // ========================================

  brandContainer: {
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 14,
    paddingBottom: 28,
  },


  // ========================================
  // GRADIENT LOGO
  // ========================================

  logoOuter: {
    padding: 5,
    borderRadius: 24,

    backgroundColor:
      "rgba(139, 92, 246, 0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(167, 139, 250, 0.22)",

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

    borderColor:
      "rgba(255, 255, 255, 0.25)",
  },


  // ========================================
  // BRAND NAME
  // ========================================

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


  // ========================================
  // BRAND HEADING
  // ========================================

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

    textShadowColor:
      "rgba(139, 92, 246, 0.35)",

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

    borderColor:
      "rgba(74, 222, 128, 0.20)",

    backgroundColor:
      "rgba(74, 222, 128, 0.065)",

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
  // GLASS CARD WRAPPER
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


  // ========================================
  // GLASS LOGIN CARD
  // ========================================

  glassCard: {
    position: "relative",

    paddingHorizontal: 23,
    paddingTop: 28,
    paddingBottom: 23,

    backgroundColor:
      Platform.OS === "ios"
        ? "rgba(21, 27, 48, 0.48)"
        : "rgba(21, 27, 48, 0.92)",

    borderWidth: 1,

    borderColor:
      "rgba(255, 255, 255, 0.15)",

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
  // FORM GROUP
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


  // ========================================
  // GLASS INPUT CONTAINER
  // ========================================

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",

    minHeight: 58,

    backgroundColor:
      "rgba(5, 10, 24, 0.45)",

    borderWidth: 1,

    borderColor:
      "rgba(255, 255, 255, 0.12)",

    borderRadius: 14,
  },

  focusedInput: {
    borderColor: "#a78bfa",

    backgroundColor:
      "rgba(139, 92, 246, 0.065)",

    shadowColor: "#8b5cf6",

    shadowOffset: {
      width: 0,
      height: 0,
    },

    shadowOpacity: 0.2,
    shadowRadius: 10,
  },

  disabledInput: {
    opacity: 0.65,
  },

  inputIcon: {
    marginLeft: 15,
    marginRight: 12,
  },


  // ========================================
  // EMAIL INPUT
  // ========================================

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 56,

    paddingVertical: 13,
    paddingRight: 15,

    fontSize: 14,
    color: "#f1f5f9",
  },


  // ========================================
  // PASSWORD INPUT
  // ========================================

  passwordInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 56,

    paddingVertical: 13,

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
  // GRADIENT BUTTON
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

    borderColor:
      "rgba(196, 181, 253, 0.30)",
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

  disabledButton: {
    opacity: 0.6,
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
    backgroundColor:
      "rgba(244, 63, 94, 0.09)",

    borderWidth: 1,

    borderColor:
      "rgba(244, 63, 94, 0.24)",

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
  // SIGNUP SUCCESS MESSAGE
  // ========================================

  successBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,

    backgroundColor:
      "rgba(34, 197, 94, 0.08)",

    borderWidth: 1,

    borderColor:
      "rgba(34, 197, 94, 0.23)",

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

    borderTopColor:
      "rgba(255, 255, 255, 0.08)",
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

    backgroundColor:
      "rgba(34, 211, 238, 0.045)",

    borderWidth: 1,

    borderColor:
      "rgba(34, 211, 238, 0.16)",

    borderRadius: 17,
  },

  infoIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,

    backgroundColor:
      "rgba(34, 211, 238, 0.08)",

    borderWidth: 1,

    borderColor:
      "rgba(34, 211, 238, 0.15)",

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