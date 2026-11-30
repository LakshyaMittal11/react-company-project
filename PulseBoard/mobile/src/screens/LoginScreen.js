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


export default function LoginScreen({
  navigation,
  route,
}) {

  const { login } = useAuth();


  // Form States

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");


  // Password Visibility

  const [showPassword, setShowPassword] =
    useState(false);


  // Loading and Error States

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");


  // Signup Success Message

  const successMessage = route.params?.message;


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


      // Call AuthContext Login Function

      await login(
        email.trim().toLowerCase(),
        password
      );


      // Home Screen opens automatically
      // through AppNavigator and AuthContext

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
              Report. Track. Resolve.
            </Text>

            <Text style={styles.brandDescription}>
              Report service issues and keep track
              of your support tickets in one place.
            </Text>

          </View>


          {/* Main Login Content */}

          <View style={styles.mainContent}>

            {/* Login Heading */}

            <View style={styles.formHeader}>

              <Text style={styles.sectionLabel}>
                CUSTOMER PORTAL
              </Text>

              <Text style={styles.title}>
                Sign in
              </Text>

              <Text style={styles.subtitle}>
                Login to manage your support tickets.
              </Text>

            </View>


            {/* Signup Success Message */}

            {successMessage ? (

              <View style={styles.successBox}>

                <Text style={styles.successHeading}>
                  Account Created
                </Text>

                <Text style={styles.successText}>
                  {successMessage}
                </Text>

              </View>

            ) : null}


            {/* Reusable Error Message */}

            <ErrorMessage
              message={error}
              title="Unable to sign in"
              style={styles.errorBox}
              titleStyle={styles.errorHeading}
              textStyle={styles.errorText}
            />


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
                  placeholder="Enter your password"
                  placeholderTextColor="#89939e"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={72}
                  editable={!loading}
                />


                {/* Reusable Show/Hide Button */}

                <Button
                  title={
                    showPassword ? "Hide" : "Show"
                  }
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

            </View>


            {/* Reusable Login Button */}

            <Button
              title="Sign In"
              onPress={handleLogin}
              disabled={loading}
              loading={loading}
              loadingText="Signing in..."
              loadingStyle={styles.loadingContent}
              indicatorColor="#ffffff"
              activeOpacity={0.8}
              style={[
                styles.button,
                loading && styles.disabledButton,
              ]}
              textStyle={styles.buttonText}
            />


            {/* Signup Link */}

            <View style={styles.footer}>

              <Text style={styles.footerText}>
                Don't have an account?
              </Text>


              {/* Reusable Signup Button */}

              <Button
                title="Create Account"
                onPress={() =>
                  navigation.navigate("Signup")
                }
                disabled={loading}
                textStyle={styles.signupLink}
              />

            </View>


            {/* Customer Information */}

            <View style={styles.infoSection}>

              <Text style={styles.infoHeading}>
                Customer Access
              </Text>

              <Text style={styles.infoText}>
                Use your customer account to submit
                service issues and view ticket updates.
              </Text>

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
    paddingTop: 28,
    paddingBottom: 32,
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
    fontSize: 22,
    fontWeight: "600",
    color: "#ffffff",
  },

  brandSubtitle: {
    fontSize: 9,
    color: "#a8b5c1",
    letterSpacing: 1.5,
    marginTop: 5,
  },

  brandDivider: {
    height: 1,
    backgroundColor: "#3d4b58",
    marginVertical: 25,
  },

  brandHeading: {
    color: "#ffffff",
    fontSize: 25,
    fontWeight: "600",
    lineHeight: 34,
  },

  brandDescription: {
    color: "#b5c0cb",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 10,
  },


  // ========================================
  // MAIN CONTENT
  // ========================================

  mainContent: {
    flex: 1,
    backgroundColor: "#ffffff",
    paddingHorizontal: 25,
    paddingTop: 28,
    paddingBottom: 25,
  },

  formHeader: {
    marginBottom: 28,
  },

  sectionLabel: {
    color: "#68737e",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.3,
    marginBottom: 10,
  },

  title: {
    fontSize: 29,
    fontWeight: "600",
    color: "#202b36",
    marginBottom: 9,
  },

  subtitle: {
    fontSize: 13,
    color: "#68737e",
    lineHeight: 21,
  },


  // ========================================
  // FORM FIELDS
  // ========================================

  formGroup: {
    marginBottom: 22,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#344150",
    marginBottom: 10,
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


  // ========================================
  // PASSWORD FIELD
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
    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  showText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#34495e",
  },


  // ========================================
  // LOGIN BUTTON
  // ========================================

  button: {
    backgroundColor: "#34495e",
    minHeight: 50,
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 3,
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
  // SIGNUP SUCCESS MESSAGE
  // ========================================

  successBox: {
    backgroundColor: "#f1f8f3",
    borderWidth: 1,
    borderColor: "#c8dfcf",
    borderLeftWidth: 3,
    borderLeftColor: "#27834d",
    borderRadius: 3,
    padding: 13,
    marginBottom: 20,
  },

  successHeading: {
    color: "#27834d",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },

  successText: {
    color: "#27834d",
    fontSize: 12,
    lineHeight: 20,
  },


  // ========================================
  // SIGNUP LINK
  // ========================================

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 25,
    marginBottom: 25,
    gap: 7,
  },

  footerText: {
    color: "#68737e",
    fontSize: 12,
  },

  signupLink: {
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
    marginTop: 5,
  },

  infoHeading: {
    color: "#344150",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 7,
  },

  infoText: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 20,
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
    textAlign: "center",
    color: "#68737e",
    fontSize: 11,
  },

  copyright: {
    color: "#89939e",
    fontSize: 10,
    marginTop: 7,
  },

});