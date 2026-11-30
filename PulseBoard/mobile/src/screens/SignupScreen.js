import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import { useAuth } from "../context/AuthContext";


// Reusable Components

import Button from "../components/Button";
import ErrorMessage from "../components/ErrorMessage";


export default function SignupScreen({ navigation }) {

  const { signup } = useAuth();


  // Form States

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");


  // Password Visibility

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);


  // Loading and Error States

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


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
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >

          {/* App Branding */}

          <View style={styles.brandContainer}>

            <View style={styles.brandRow}>

              <View style={styles.logo}>

                <Text style={styles.logoText}>
                  PB
                </Text>

              </View>

              <View>

                <Text style={styles.brandName}>
                  PulseBoard
                </Text>

                <Text style={styles.brandSubtitle}>
                  CUSTOMER SUPPORT
                </Text>

              </View>

            </View>


            <View style={styles.brandDivider} />


            <Text style={styles.brandHeading}>

              Get started with PulseBoard.

            </Text>

            <Text style={styles.brandDescription}>

              Create your customer account to report
              service issues and track their resolution.

            </Text>

          </View>


          {/* Main Signup Content */}

          <View style={styles.mainContent}>

            <View style={styles.formHeader}>

              <Text style={styles.sectionLabel}>
                CUSTOMER REGISTRATION
              </Text>

              <Text style={styles.title}>
                Create Account
              </Text>

              <Text style={styles.subtitle}>

                Enter your details to set up your account.

              </Text>

            </View>


            {/* Reusable Error Message */}

            <ErrorMessage
              message={error}
              title="Registration failed"
              style={styles.errorBox}
              titleStyle={styles.errorHeading}
              textStyle={styles.errorText}
            />


            {/* Full Name */}

            <View style={styles.formGroup}>

              <Text style={styles.label}>
                Full Name
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor="#89939e"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                maxLength={100}
                editable={!loading}
              />

            </View>


            {/* Email Address */}

            <View style={styles.formGroup}>

              <Text style={styles.label}>
                Email Address
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor="#89939e"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                maxLength={255}
                editable={!loading}
              />

            </View>


            {/* Password */}

            <View style={styles.formGroup}>

              <Text style={styles.label}>
                Password
              </Text>

              <View style={styles.passwordContainer}>

                <TextInput
                  style={styles.passwordInput}
                  placeholder="Enter password"
                  placeholderTextColor="#89939e"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={72}
                  editable={!loading}
                />


                {/* Reusable Password Toggle */}

                <Button
                  title={showPassword ? "Hide" : "Show"}
                  style={styles.passwordToggle}
                  textStyle={styles.showText}
                  onPress={() =>
                    setShowPassword(!showPassword)
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                />

              </View>

              <Text style={styles.inputHint}>

                Use at least 6 characters.

              </Text>

            </View>


            {/* Confirm Password */}

            <View style={styles.formGroup}>

              <Text style={styles.label}>
                Confirm Password
              </Text>

              <View style={styles.passwordContainer}>

                <TextInput
                  style={styles.passwordInput}
                  placeholder="Re-enter your password"
                  placeholderTextColor="#89939e"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={72}
                  editable={!loading}
                />


                {/* Reusable Confirm Password Toggle */}

                <Button
                  title={
                    showConfirmPassword
                      ? "Hide"
                      : "Show"
                  }
                  style={styles.passwordToggle}
                  textStyle={styles.showText}
                  onPress={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                />

              </View>

            </View>


            {/* Reusable Signup Button */}

            <Button
              title="Create Account"
              onPress={handleSignup}
              disabled={loading}
              loading={loading}
              loadingText="Creating account..."
              loadingStyle={styles.loadingContent}
              indicatorColor="#ffffff"
              activeOpacity={0.8}
              style={[
                styles.button,
                loading && styles.disabledButton,
              ]}
              textStyle={styles.buttonText}
            />


            {/* Login Link */}

            <View style={styles.footer}>

              <Text style={styles.footerText}>

                Already have an account?

              </Text>


              {/* Reusable Login Button */}

              <Button
                title="Sign In"
                onPress={() =>
                  navigation.navigate("Login")
                }
                disabled={loading}
                textStyle={styles.loginLink}
              />

            </View>


            {/* Customer Account Information */}

            <View style={styles.infoSection}>

              <Text style={styles.infoHeading}>

                Your Customer Account

              </Text>

              <View style={styles.infoRow}>

                <View style={styles.infoDot} />

                <Text style={styles.infoText}>

                  Submit service issues and support tickets.

                </Text>

              </View>

              <View style={styles.infoRow}>

                <View style={styles.infoDot} />

                <Text style={styles.infoText}>

                  Track the status of your submitted tickets.

                </Text>

              </View>

              <View style={styles.infoRow}>

                <View style={styles.infoDot} />

                <Text style={styles.infoText}>

                  View engineer updates and resolutions.

                </Text>

              </View>

            </View>

          </View>


          {/* App Footer */}

          <View style={styles.appFooterContainer}>

            <Text style={styles.appFooter}>

              PulseBoard | Service Support Portal

            </Text>

            <Text style={styles.copyright}>

              © {new Date().getFullYear()} PulseBoard

            </Text>

          </View>

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>

  );

}


// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: "#202b36",
  },

  container: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    backgroundColor: "#f4f5f7",
  },


  // ========================================
  // BRAND SECTION
  // ========================================

  brandContainer: {
    backgroundColor: "#202b36",
    paddingHorizontal: 25,
    paddingTop: 25,
    paddingBottom: 27,
  },

  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  logo: {
    width: 46,
    height: 46,
    backgroundColor: "#34495e",
    borderWidth: 1,
    borderColor: "#60788f",
    borderRadius: 5,
    justifyContent: "center",
    alignItems: "center",
  },

  logoText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
  },

  brandName: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "600",
  },

  brandSubtitle: {
    color: "#a8b5c1",
    fontSize: 9,
    letterSpacing: 1.5,
    marginTop: 5,
  },

  brandDivider: {
    height: 1,
    backgroundColor: "#3d4b58",
    marginVertical: 22,
  },

  brandHeading: {
    color: "#ffffff",
    fontSize: 23,
    fontWeight: "600",
    lineHeight: 31,
  },

  brandDescription: {
    color: "#b5c0cb",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 9,
  },


  // ========================================
  // MAIN CONTENT
  // ========================================

  mainContent: {
    flex: 1,
    backgroundColor: "#ffffff",
    paddingHorizontal: 25,
    paddingTop: 26,
    paddingBottom: 25,
  },

  formHeader: {
    marginBottom: 25,
  },

  sectionLabel: {
    color: "#68737e",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.3,
    marginBottom: 10,
  },

  title: {
    color: "#202b36",
    fontSize: 28,
    fontWeight: "600",
    marginBottom: 8,
  },

  subtitle: {
    color: "#68737e",
    fontSize: 13,
    lineHeight: 21,
  },


  // ========================================
  // FORM FIELDS
  // ========================================

  formGroup: {
    marginBottom: 19,
  },

  label: {
    color: "#344150",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 9,
  },

  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 50,
    fontSize: 14,
    color: "#25313c",
  },

  inputHint: {
    color: "#68737e",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 7,
  },


  // ========================================
  // PASSWORD FIELDS
  // ========================================

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    minHeight: 50,
  },

  passwordInput: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 14,
    color: "#25313c",
  },

  passwordToggle: {
    backgroundColor: "transparent",
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 0,
  },

  showText: {
    color: "#34495e",
    fontSize: 12,
    fontWeight: "600",
  },


  // ========================================
  // SIGNUP BUTTON
  // ========================================

  button: {
    backgroundColor: "#34495e",
    minHeight: 50,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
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
    backgroundColor: "#fdf4f4",
    borderWidth: 1,
    borderColor: "#e9caca",
    borderLeftWidth: 3,
    borderLeftColor: "#bf4444",
    borderRadius: 3,
    padding: 13,
    marginBottom: 20,
  },

  errorHeading: {
    color: "#bf4444",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },

  errorText: {
    color: "#bf4444",
    fontSize: 12,
    lineHeight: 20,
  },


  // ========================================
  // LOGIN LINK
  // ========================================

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 24,
    marginBottom: 24,
  },

  footerText: {
    color: "#68737e",
    fontSize: 12,
  },

  loginLink: {
    color: "#34495e",
    fontSize: 12,
    fontWeight: "700",
  },


  // ========================================
  // CUSTOMER INFORMATION
  // ========================================

  infoSection: {
    backgroundColor: "#f4f6f8",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderLeftWidth: 3,
    borderLeftColor: "#60788f",
    borderRadius: 3,
    padding: 15,
  },

  infoHeading: {
    color: "#344150",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 13,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
    marginBottom: 8,
  },

  infoDot: {
    width: 5,
    height: 5,
    borderRadius: 2,
    backgroundColor: "#60788f",
    marginTop: 7,
  },

  infoText: {
    flex: 1,
    color: "#68737e",
    fontSize: 12,
    lineHeight: 19,
  },


  // ========================================
  // APP FOOTER
  // ========================================

  appFooterContainer: {
    backgroundColor: "#f4f5f7",
    borderTopWidth: 1,
    borderTopColor: "#dce0e5",
    paddingVertical: 20,
    paddingHorizontal: 15,
    alignItems: "center",
  },

  appFooter: {
    color: "#68737e",
    fontSize: 11,
    textAlign: "center",
  },

  copyright: {
    color: "#89939e",
    fontSize: 10,
    marginTop: 7,
  },

});