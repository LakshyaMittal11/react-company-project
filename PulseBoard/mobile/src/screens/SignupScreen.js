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
  StatusBar,
  Animated,
  Easing,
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
// SIGNUP SCREEN
// ==========================================

export default function SignupScreen({ navigation }) {

  const { signup } = useAuth();


  // ==========================================
  // FORM STATES
  // ==========================================

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [focusedField, setFocusedField] =
    useState("");


  // ==========================================
  // INPUT REFERENCES
  // ==========================================

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);


  // ==========================================
  // PASSWORD UI INDICATORS
  // ==========================================

  const isPasswordValid = password.length >= 6;

  const passwordsMatch =
    confirmPassword.length > 0 &&
    password === confirmPassword;

  const passwordsMismatch =
    confirmPassword.length > 0 &&
    password !== confirmPassword;


  // ==========================================
  // AURORA ANIMATION
  // ==========================================

  const auroraAnimation = useRef(
    new Animated.Value(0)
  ).current;

  const entranceAnimation = useRef(
    new Animated.Value(0)
  ).current;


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
            duration: 600,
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
      outputRange: [20, 0],
    });


  // ==========================================
  // FORM VALIDATION AND SIGNUP
  // ==========================================

  async function handleSignup() {

    if (loading) return;

    setError("");


    // Name Validation

    if (name.trim().length < 2) {

      setError("Please enter a valid name.");

      return;

    }


    // Email Validation

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {

      setError("Please enter a valid email address.");

      return;

    }


    // Password Validation

    if (password.length < 6) {

      setError(
        "Password must contain at least 6 characters."
      );

      return;

    }


    // Confirm Password Validation

    if (password !== confirmPassword) {

      setError("Passwords do not match.");

      return;

    }


    try {

      setLoading(true);


      // Call AuthContext Signup Function

      await signup(
        name.trim(),
        email.trim().toLowerCase(),
        password
      );


      // Navigate to Login Screen

      navigation.navigate("Login", {

        message:
          "Account created successfully. Please login.",

      });


    } catch (err) {

      const errorMessage =
        err.response?.data?.error?.message ||
        err.message ||
        "Signup failed. Please try again.";

      setError(errorMessage);

    } finally {

      setLoading(false);

    }

  }


  // ==========================================
  // SIGNUP SCREEN UI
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
                  TOP NAVIGATION
              ================================= */}

              <View style={styles.topBar}>

                <Button
                  onPress={() =>
                    navigation.navigate("Login")
                  }
                  disabled={loading}
                  style={styles.backButton}
                  activeOpacity={0.7}
                  accessibilityLabel="Back to sign in"
                >

                  <Ionicons
                    name="arrow-back"
                    size={21}
                    color="#e2e8f0"
                  />

                </Button>


                <View style={styles.topBadge}>

                  <Ionicons
                    name="person-add-outline"
                    size={14}
                    color="#c4b5fd"
                  />

                  <Text style={styles.topBadgeText}>
                    NEW ACCOUNT
                  </Text>

                </View>

              </View>


              {/* =================================
                  APP BRANDING
              ================================= */}

              <View style={styles.brandContainer}>

                <View style={styles.brandRow}>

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
                        size={31}
                        color="#ffffff"
                      />

                    </LinearGradient>

                  </View>


                  <View style={styles.brandTextBox}>

                    <Text style={styles.brandName}>
                      PulseBoard
                    </Text>

                    <Text
                      style={styles.brandSubtitle}
                    >
                      CUSTOMER SUPPORT
                    </Text>

                  </View>

                </View>


                {/* Welcome Heading */}

                <Text style={styles.brandHeading}>
                  Get started with
                </Text>

                <Text
                  style={styles.brandHeadingAccent}
                >
                  PulseBoard.
                </Text>

                <Text
                  style={styles.brandDescription}
                >
                  Create your customer account to
                  report service issues and track
                  their resolution.
                </Text>

              </View>


              {/* =================================
                  GLASS SIGNUP CARD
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


                  {/* Card Highlight */}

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


                  {/* =============================
                      FORM HEADER
                  ============================= */}

                  <View style={styles.formHeader}>

                    <View
                      style={styles.formHeaderRow}
                    >

                      <View
                        style={styles.formHeaderText}
                      >

                        <Text
                          style={styles.sectionLabel}
                        >
                          CUSTOMER REGISTRATION
                        </Text>

                        <Text style={styles.title}>
                          Create Account
                        </Text>

                      </View>


                      <View style={styles.formIcon}>

                        <Ionicons
                          name="person-add-outline"
                          size={25}
                          color="#c4b5fd"
                        />

                      </View>

                    </View>

                    <Text style={styles.subtitle}>
                      Enter your details to set up
                      your customer account.
                    </Text>

                  </View>


                  {/* =============================
                      ERROR MESSAGE
                  ============================= */}

                  <ErrorMessage
                    message={error}
                    title="Registration failed"
                    style={styles.errorBox}
                    titleStyle={styles.errorHeading}
                    textStyle={styles.errorText}
                  />


                  {/* =============================
                      FULL NAME
                  ============================= */}

                  <View style={styles.formGroup}>

                    <Text style={styles.label}>
                      Full Name
                    </Text>

                    <View
                      style={[
                        styles.inputContainer,

                        focusedField === "name" &&
                          styles.focusedInput,

                        loading &&
                          styles.disabledInput,
                      ]}
                    >

                      <Ionicons
                        name="person-outline"
                        size={21}
                        color={
                          focusedField === "name"
                            ? "#c4b5fd"
                            : "#94a3b8"
                        }
                        style={styles.inputIcon}
                      />

                      <TextInput
                        style={styles.input}
                        placeholder="Enter your full name"
                        placeholderTextColor="#78869e"
                        value={name}
                        onChangeText={setName}
                        autoCapitalize="words"
                        autoComplete="name"
                        maxLength={100}
                        editable={!loading}
                        returnKeyType="next"
                        onSubmitEditing={() =>
                          emailRef.current?.focus()
                        }
                        onFocus={() =>
                          setFocusedField("name")
                        }
                        onBlur={() =>
                          setFocusedField("")
                        }
                        selectionColor="#a78bfa"
                        accessibilityLabel="Full Name"
                      />

                    </View>

                  </View>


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
                        ref={emailRef}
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
                        placeholder="Enter password"
                        placeholderTextColor="#78869e"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete="new-password"
                        maxLength={72}
                        editable={!loading}
                        returnKeyType="next"
                        onSubmitEditing={() =>
                          confirmPasswordRef.current?.focus()
                        }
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


                    {/* Password Length Indicator */}

                    <View
                      style={styles.passwordProgress}
                    >

                      {[0, 1, 2].map((index) => (

                        <View
                          key={index}
                          style={[
                            styles.progressSegment,

                            password.length >=
                              (index + 1) * 2 &&
                              (
                                isPasswordValid
                                  ? styles.progressValid
                                  : styles.progressActive
                              ),
                          ]}
                        />

                      ))}

                    </View>


                    <View style={styles.hintRow}>

                      <Ionicons
                        name={
                          isPasswordValid
                            ? "checkmark-circle"
                            : "information-circle-outline"
                        }
                        size={15}
                        color={
                          isPasswordValid
                            ? "#4ade80"
                            : "#94a3b8"
                        }
                      />

                      <Text
                        style={[
                          styles.inputHint,

                          isPasswordValid &&
                            styles.validHint,
                        ]}
                      >

                        {
                          isPasswordValid
                            ? "Minimum length requirement met."
                            : "Use at least 6 characters."
                        }

                      </Text>

                    </View>

                  </View>


                  {/* =============================
                      CONFIRM PASSWORD
                  ============================= */}

                  <View style={styles.formGroup}>

                    <Text style={styles.label}>
                      Confirm Password
                    </Text>

                    <View
                      style={[
                        styles.inputContainer,

                        focusedField ===
                          "confirmPassword" &&
                          styles.focusedInput,

                        passwordsMatch &&
                          styles.validInput,

                        passwordsMismatch &&
                          styles.invalidInput,

                        loading &&
                          styles.disabledInput,
                      ]}
                    >

                      <Ionicons
                        name="shield-checkmark-outline"
                        size={21}
                        color={
                          passwordsMatch
                            ? "#4ade80"
                            : passwordsMismatch
                              ? "#fb7185"
                              : focusedField ===
                                  "confirmPassword"
                                ? "#c4b5fd"
                                : "#94a3b8"
                        }
                        style={styles.inputIcon}
                      />

                      <TextInput
                        ref={confirmPasswordRef}
                        style={styles.passwordInput}
                        placeholder="Re-enter your password"
                        placeholderTextColor="#78869e"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry={
                          !showConfirmPassword
                        }
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete="new-password"
                        maxLength={72}
                        editable={!loading}
                        returnKeyType="done"
                        onSubmitEditing={handleSignup}
                        onFocus={() =>
                          setFocusedField(
                            "confirmPassword"
                          )
                        }
                        onBlur={() =>
                          setFocusedField("")
                        }
                        selectionColor="#a78bfa"
                        accessibilityLabel="Confirm Password"
                      />


                      {/* Show / Hide Confirm Password */}

                      <Button
                        onPress={() =>
                          setShowConfirmPassword(
                            (previous) => !previous
                          )
                        }
                        style={styles.passwordToggle}
                        activeOpacity={0.7}
                        accessibilityLabel={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                      >

                        <Ionicons
                          name={
                            showConfirmPassword
                              ? "eye-off-outline"
                              : "eye-outline"
                          }
                          size={21}
                          color="#a5b4c9"
                        />

                      </Button>

                    </View>


                    {/* Password Match Indicator */}

                    {confirmPassword.length > 0 && (

                      <View style={styles.hintRow}>

                        <Ionicons
                          name={
                            passwordsMatch
                              ? "checkmark-circle"
                              : "close-circle-outline"
                          }
                          size={15}
                          color={
                            passwordsMatch
                              ? "#4ade80"
                              : "#fb7185"
                          }
                        />

                        <Text
                          style={[
                            styles.inputHint,

                            passwordsMatch
                              ? styles.validHint
                              : styles.invalidHint,
                          ]}
                        >

                          {
                            passwordsMatch
                              ? "Passwords match."
                              : "Passwords do not match."
                          }

                        </Text>

                      </View>

                    )}

                  </View>


                  {/* =============================
                      CREATE ACCOUNT BUTTON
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
                        title="Create Account"
                        onPress={handleSignup}
                        disabled={loading}
                        loading={loading}
                        loadingText="Creating account..."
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

                          <Ionicons
                            name="person-add-outline"
                            size={21}
                            color="#ffffff"
                          />

                          <Text
                            style={styles.buttonText}
                          >
                            Create Account
                          </Text>

                          <Ionicons
                            name="arrow-forward"
                            size={21}
                            color="#ffffff"
                          />

                        </View>

                      </Button>

                    </LinearGradient>

                  </View>


                  {/* =============================
                      LOGIN LINK
                  ============================= */}

                  <View style={styles.footer}>

                    <Text style={styles.footerText}>
                      Already have an account?
                    </Text>

                    <Button
                      title="Sign In"
                      onPress={() =>
                        navigation.navigate("Login")
                      }
                      disabled={loading}
                      style={styles.loginButton}
                      textStyle={styles.loginLink}
                      activeOpacity={0.7}
                    />

                  </View>

                </BlurView>

              </View>


              {/* =================================
                  CUSTOMER ACCOUNT FEATURES
              ================================= */}

              <View style={styles.featuresSection}>

                <View style={styles.featuresHeader}>

                  <View style={styles.featuresIcon}>

                    <Ionicons
                      name="sparkles-outline"
                      size={21}
                      color="#67e8f9"
                    />

                  </View>

                  <View style={styles.featuresHeaderText}>

                    <Text
                      style={styles.featuresHeading}
                    >
                      Your Customer Account
                    </Text>

                    <Text
                      style={styles.featuresSubtitle}
                    >
                      Everything you need for support.
                    </Text>

                  </View>

                </View>


                {/* Feature 1 */}

                <View style={styles.featureCard}>

                  <View
                    style={[
                      styles.featureIcon,

                      styles.purpleFeatureIcon,
                    ]}
                  >

                    <Ionicons
                      name="ticket-outline"
                      size={23}
                      color="#c4b5fd"
                    />

                  </View>

                  <View style={styles.featureContent}>

                    <Text style={styles.featureTitle}>
                      Submit Support Tickets
                    </Text>

                    <Text style={styles.featureText}>
                      Report service issues directly
                      from your mobile device.
                    </Text>

                  </View>

                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color="#4ade80"
                  />

                </View>


                {/* Feature 2 */}

                <View style={styles.featureCard}>

                  <View
                    style={[
                      styles.featureIcon,

                      styles.cyanFeatureIcon,
                    ]}
                  >

                    <Ionicons
                      name="analytics-outline"
                      size={23}
                      color="#67e8f9"
                    />

                  </View>

                  <View style={styles.featureContent}>

                    <Text style={styles.featureTitle}>
                      Track Ticket Status
                    </Text>

                    <Text style={styles.featureText}>
                      Follow the progress of your
                      submitted support tickets.
                    </Text>

                  </View>

                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color="#4ade80"
                  />

                </View>


                {/* Feature 3 */}

                <View style={styles.featureCard}>

                  <View
                    style={[
                      styles.featureIcon,

                      styles.greenFeatureIcon,
                    ]}
                  >

                    <Ionicons
                      name="chatbubbles-outline"
                      size={23}
                      color="#86efac"
                    />

                  </View>

                  <View style={styles.featureContent}>

                    <Text style={styles.featureTitle}>
                      View Engineer Updates
                    </Text>

                    <Text style={styles.featureText}>
                      Read engineer updates and
                      ticket resolutions.
                    </Text>

                  </View>

                  <Ionicons
                    name="checkmark-circle-outline"
                    size={19}
                    color="#4ade80"
                  />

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
    paddingTop: 14,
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
  // DECORATIVE RINGS
  // ========================================

  decorativeRingOne: {
    position: "absolute",
    top: 65,
    right: -120,
    width: 290,
    height: 290,
    borderRadius: 145,
    borderWidth: 1,

    borderColor:
      "rgba(167, 139, 250, 0.09)",
  },

  decorativeRingTwo: {
    position: "absolute",
    top: 95,
    right: -90,
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,

    borderColor:
      "rgba(167, 139, 250, 0.06)",
  },


  // ========================================
  // TOP NAVIGATION
  // ========================================

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },

  backButton: {
    width: 46,
    height: 46,
    borderRadius: 14,

    backgroundColor:
      "rgba(255, 255, 255, 0.06)",

    borderWidth: 1,

    borderColor:
      "rgba(255, 255, 255, 0.12)",

    justifyContent: "center",
    alignItems: "center",
  },

  topBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,

    paddingHorizontal: 12,
    paddingVertical: 8,

    backgroundColor:
      "rgba(139, 92, 246, 0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(167, 139, 250, 0.23)",

    borderRadius: 20,
  },

  topBadgeText: {
    color: "#c4b5fd",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
  },


  // ========================================
  // BRAND SECTION
  // ========================================

  brandContainer: {
    paddingHorizontal: 4,
    paddingBottom: 26,
  },

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 23,
  },

  logoOuter: {
    padding: 4,
    borderRadius: 20,

    backgroundColor:
      "rgba(139, 92, 246, 0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(167, 139, 250, 0.22)",

    shadowColor: "#8b5cf6",

    shadowOffset: {
      width: 0,
      height: 6,
    },

    shadowOpacity: 0.4,
    shadowRadius: 18,
    elevation: 7,
  },

  logo: {
    width: 53,
    height: 53,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",

    borderWidth: 1,

    borderColor:
      "rgba(255, 255, 255, 0.25)",
  },

  brandTextBox: {
    flex: 1,
    minWidth: 0,
  },

  brandName: {
    color: "#f8fafc",
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.6,
  },

  brandSubtitle: {
    color: "#c4b5fd",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 2,
    marginTop: 6,
  },


  // ========================================
  // BRAND HEADING
  // ========================================

  brandHeading: {
    color: "#f1f5f9",
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -1,
    lineHeight: 37,
  },

  brandHeadingAccent: {
    color: "#c4b5fd",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1.2,
    lineHeight: 42,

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
    marginTop: 11,
    maxWidth: 340,
  },


  // ========================================
  // GLASS CARD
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

    paddingHorizontal: 22,
    paddingTop: 25,
    paddingBottom: 20,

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
    marginBottom: 25,
  },

  formHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  formHeaderText: {
    flex: 1,
    minWidth: 0,
  },

  sectionLabel: {
    color: "#c4b5fd",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.3,
    marginBottom: 10,
  },

  title: {
    color: "#f8fafc",
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.8,
  },

  subtitle: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 11,
  },

  formIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,

    backgroundColor:
      "rgba(139, 92, 246, 0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(167, 139, 250, 0.20)",

    alignItems: "center",
    justifyContent: "center",
  },


  // ========================================
  // FORM FIELDS
  // ========================================

  formGroup: {
    marginBottom: 20,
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

    minHeight: 56,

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

  validInput: {
    borderColor:
      "rgba(74, 222, 128, 0.55)",

    backgroundColor:
      "rgba(34, 197, 94, 0.045)",
  },

  invalidInput: {
    borderColor:
      "rgba(251, 113, 133, 0.55)",

    backgroundColor:
      "rgba(244, 63, 94, 0.045)",
  },

  disabledInput: {
    opacity: 0.65,
  },

  inputIcon: {
    marginLeft: 14,
    marginRight: 11,
  },

  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 54,

    paddingVertical: 12,
    paddingRight: 13,

    fontSize: 14,
    color: "#f1f5f9",
  },


  // ========================================
  // PASSWORD INPUT
  // ========================================

  passwordInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 54,

    paddingVertical: 12,

    fontSize: 14,
    color: "#f1f5f9",
  },

  passwordToggle: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },


  // ========================================
  // PASSWORD LENGTH PROGRESS
  // ========================================

  passwordProgress: {
    flexDirection: "row",
    gap: 5,
    marginTop: 11,
  },

  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 4,

    backgroundColor:
      "rgba(255, 255, 255, 0.08)",
  },

  progressActive: {
    backgroundColor: "#a78bfa",
  },

  progressValid: {
    backgroundColor: "#4ade80",
  },


  // ========================================
  // PASSWORD HINTS
  // ========================================

  hintRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 9,
  },

  inputHint: {
    flex: 1,
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
  },

  validHint: {
    color: "#86efac",
  },

  invalidHint: {
    color: "#fda4af",
  },


  // ========================================
  // GRADIENT SIGNUP BUTTON
  // ========================================

  buttonWrapper: {
    marginTop: 5,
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
    paddingHorizontal: 14,
    paddingVertical: 12,
  },

  buttonContent: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.2,
    textAlign: "center",
  },

  disabledButton: {
    opacity: 0.6,
  },

  loadingContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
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
    marginBottom: 21,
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
  // LOGIN LINK
  // ========================================

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",

    gap: 7,

    marginTop: 23,
    paddingTop: 16,

    borderTopWidth: 1,

    borderTopColor:
      "rgba(255, 255, 255, 0.08)",
  },

  footerText: {
    color: "#94a3b8",
    fontSize: 12,
  },

  loginButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 4,
    paddingVertical: 8,
  },

  loginLink: {
    color: "#c4b5fd",
    fontSize: 13,
    fontWeight: "700",
  },


  // ========================================
  // CUSTOMER FEATURES SECTION
  // ========================================

  featuresSection: {
    marginTop: 22,
    padding: 16,

    backgroundColor:
      "rgba(255, 255, 255, 0.035)",

    borderWidth: 1,

    borderColor:
      "rgba(255, 255, 255, 0.10)",

    borderRadius: 21,
  },

  featuresHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
  },

  featuresIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,

    backgroundColor:
      "rgba(34, 211, 238, 0.08)",

    borderWidth: 1,

    borderColor:
      "rgba(34, 211, 238, 0.18)",

    alignItems: "center",
    justifyContent: "center",
  },

  featuresHeaderText: {
    flex: 1,
    minWidth: 0,
  },

  featuresHeading: {
    color: "#f1f5f9",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 5,
  },

  featuresSubtitle: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
  },


  // ========================================
  // INDIVIDUAL FEATURE CARDS
  // ========================================

  featureCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,

    padding: 12,
    marginBottom: 10,

    backgroundColor:
      "rgba(8, 13, 25, 0.30)",

    borderWidth: 1,

    borderColor:
      "rgba(255, 255, 255, 0.07)",

    borderRadius: 14,
  },

  featureIcon: {
    width: 43,
    height: 43,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  purpleFeatureIcon: {
    backgroundColor:
      "rgba(139, 92, 246, 0.10)",

    borderColor:
      "rgba(139, 92, 246, 0.20)",
  },

  cyanFeatureIcon: {
    backgroundColor:
      "rgba(34, 211, 238, 0.08)",

    borderColor:
      "rgba(34, 211, 238, 0.18)",
  },

  greenFeatureIcon: {
    backgroundColor:
      "rgba(34, 197, 94, 0.08)",

    borderColor:
      "rgba(34, 197, 94, 0.18)",
  },

  featureContent: {
    flex: 1,
    minWidth: 0,
  },

  featureTitle: {
    color: "#e2e8f0",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 5,
  },

  featureText: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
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