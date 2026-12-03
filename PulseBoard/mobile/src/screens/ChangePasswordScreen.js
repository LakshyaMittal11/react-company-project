import React, { useState, useRef } from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { LinearGradient } from "expo-linear-gradient";

import api from "../api/axios";


// ==========================================
// PASSWORD INPUT COMPONENT
// ==========================================

function PasswordInput({
  label,
  value,
  onChangeText,
  placeholder,
  visible,
  onToggle,
  editable,
  inputRef,
  returnKeyType,
  onSubmitEditing,
}) {

  const [focused, setFocused] = useState(false);

  return (

    <View style={styles.fieldContainer}>

      <Text style={styles.label}>
        {label}
      </Text>

      <View
        style={[
          styles.inputWrapper,
          focused && styles.focusedInput,
        ]}
      >

        <Ionicons
          name="lock-closed-outline"
          size={21}
          color="#a78bfa"
        />

        <TextInput
          ref={inputRef}
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#64748b"
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={false}
          autoComplete="off"
          importantForAutofill="no"
          editable={editable}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={label}
        />

        <TouchableOpacity
          style={styles.eyeButton}
          onPress={onToggle}
          disabled={!editable}
          accessibilityRole="button"
          accessibilityLabel={
            visible ? "Hide password" : "Show password"
          }
        >

          <Ionicons
            name={
              visible
                ? "eye-off-outline"
                : "eye-outline"
            }
            size={22}
            color="#94a3b8"
          />

        </TouchableOpacity>

      </View>

    </View>

  );

}


// ==========================================
// PASSWORD REQUIREMENT COMPONENT
// ==========================================

function Requirement({ satisfied, text }) {

  return (

    <View style={styles.requirementRow}>

      <Ionicons
        name={
          satisfied
            ? "checkmark-circle"
            : "ellipse-outline"
        }
        size={18}
        color={
          satisfied
            ? "#4ade80"
            : "#64748b"
        }
      />

      <Text
        style={[
          styles.requirementText,
          satisfied && styles.satisfiedText,
        ]}
      >
        {text}
      </Text>

    </View>

  );

}


// ==========================================
// UTF-8 PASSWORD BYTE LENGTH
// ==========================================

function getPasswordByteLength(value) {

  let bytes = 0;

  for (const character of value) {

    const code = character.codePointAt(0);

    if (code <= 0x7f) {
      bytes += 1;
    } else if (code <= 0x7ff) {
      bytes += 2;
    } else if (code <= 0xffff) {
      bytes += 3;
    } else {
      bytes += 4;
    }

  }

  return bytes;

}


// ==========================================
// CHANGE PASSWORD SCREEN
// ==========================================

export default function ChangePasswordScreen({
  navigation,
}) {

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");


  // Show / Hide Password States

  const [showCurrentPassword, setShowCurrentPassword] =
    useState(false);

  const [showNewPassword, setShowNewPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);


  // Loading and Error States

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");


  // Input References

  const newPasswordRef = useRef(null);

  const confirmPasswordRef = useRef(null);

  const submittingRef = useRef(false);


  // ==========================================
  // PASSWORD VALIDATION CONDITIONS
  // ==========================================

  const hasMinimumLength =
    newPassword.length >= 6;

  const hasValidByteLength =
    newPassword.length > 0 &&
    getPasswordByteLength(newPassword) <= 72;

  const isDifferentPassword =
    currentPassword.length > 0 &&
    newPassword.length > 0 &&
    currentPassword !== newPassword;

  const passwordsMatch =
    newPassword.length > 0 &&
    newPassword === confirmPassword;


  const canSubmit =

    currentPassword.length > 0 &&

    getPasswordByteLength(currentPassword) <= 72 &&

    hasMinimumLength &&

    hasValidByteLength &&

    isDifferentPassword &&

    passwordsMatch &&

    !saving;


  // ==========================================
  // CHANGE PASSWORD API
  // ==========================================

  const handleChangePassword = async () => {

    if (submittingRef.current) return;

    setError("");


    // Check Required Fields

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {

      setError(
        "Please fill in all password fields."
      );

      return;

    }


    // Minimum Password Length

    if (newPassword.length < 6) {

      setError(
        "New password must contain at least 6 characters."
      );

      return;

    }


    // Maximum Password Byte Length

    if (
      getPasswordByteLength(currentPassword) > 72 ||
      getPasswordByteLength(newPassword) > 72 ||
      getPasswordByteLength(confirmPassword) > 72
    ) {

      setError(
        "Password cannot exceed 72 bytes."
      );

      return;

    }


    // Prevent Same Password

    if (currentPassword === newPassword) {

      setError(
        "New password must be different from current password."
      );

      return;

    }


    // Confirm Password Validation

    if (newPassword !== confirmPassword) {

      setError(
        "New password and confirm password do not match."
      );

      return;

    }


    Keyboard.dismiss();


    try {

      submittingRef.current = true;

      setSaving(true);


      // Send Password Update Request

      await api.patch(

        "/mobile/change-password",

        {
          currentPassword,
          newPassword,
          confirmPassword,
        }

      );


      // Clear Password Fields

      setCurrentPassword("");

      setNewPassword("");

      setConfirmPassword("");


      // Reset Password Visibility

      setShowCurrentPassword(false);

      setShowNewPassword(false);

      setShowConfirmPassword(false);


      // Success Message

      Alert.alert(

        "Password Changed",

        "Your password has been changed successfully. Use your new password the next time you log in.",

        [
          {
            text: "OK",
            onPress: () => navigation.goBack(),
          },
        ],

        {
          cancelable: false,
        }

      );


    } catch (err) {

      setError(

        err.response?.data?.error?.message ||

        "Failed to change password. Please try again."

      );


    } finally {

      submittingRef.current = false;

      setSaving(false);

    }

  };


  // ==========================================
  // CANCEL PASSWORD CHANGE
  // ==========================================

  const handleCancel = () => {

    if (saving) return;

    Keyboard.dismiss();


    if (
      !currentPassword &&
      !newPassword &&
      !confirmPassword
    ) {

      navigation.goBack();

      return;

    }


    Alert.alert(

      "Discard Changes?",

      "Your unsaved password changes will be lost.",

      [
        {
          text: "Keep Editing",
          style: "cancel",
        },

        {
          text: "Discard",
          style: "destructive",
          onPress: () => navigation.goBack(),
        },
      ]

    );

  };


  // ==========================================
  // CHANGE PASSWORD UI
  // ==========================================

  return (

    <LinearGradient
      colors={[
        "#080b19",
        "#11132a",
        "#080b19",
      ]}
      style={styles.container}
    >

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
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === "ios"
              ? "interactive"
              : "none"
          }
          automaticallyAdjustKeyboardInsets={false}
          removeClippedSubviews={false}
        >

          {/* SECURITY HEADER */}

          <View style={styles.header}>

            <LinearGradient
              colors={[
                "#7c3aed",
                "#4f46e5",
              ]}
              style={styles.securityIcon}
            >

              <Ionicons
                name="shield-checkmark-outline"
                size={36}
                color="#ffffff"
              />

            </LinearGradient>

            <Text style={styles.pageTitle}>
              Change Password
            </Text>

            <Text style={styles.pageSubtitle}>
              Keep your PulseBoard account secure
              by updating your password.
            </Text>

          </View>


          {/* PASSWORD FORM CARD */}

          <View style={styles.formCard}>

            <View style={styles.cardHeading}>

              <Ionicons
                name="key-outline"
                size={22}
                color="#a78bfa"
              />

              <Text style={styles.cardTitle}>
                Password Information
              </Text>

            </View>


            {/* CURRENT PASSWORD */}

            <PasswordInput
              label="Current Password"
              value={currentPassword}
              onChangeText={(value) => {
                setCurrentPassword(value);
                setError("");
              }}
              placeholder="Enter current password"
              visible={showCurrentPassword}
              onToggle={() =>
                setShowCurrentPassword(
                  (previous) => !previous
                )
              }
              editable={!saving}
              returnKeyType="next"
              onSubmitEditing={() =>
                newPasswordRef.current?.focus()
              }
            />


            {/* NEW PASSWORD */}

            <PasswordInput
              label="New Password"
              value={newPassword}
              onChangeText={(value) => {
                setNewPassword(value);
                setError("");
              }}
              placeholder="Enter new password"
              visible={showNewPassword}
              onToggle={() =>
                setShowNewPassword(
                  (previous) => !previous
                )
              }
              editable={!saving}
              inputRef={newPasswordRef}
              returnKeyType="next"
              onSubmitEditing={() =>
                confirmPasswordRef.current?.focus()
              }
            />


            {/* CONFIRM PASSWORD */}

            <PasswordInput
              label="Confirm New Password"
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                setError("");
              }}
              placeholder="Confirm new password"
              visible={showConfirmPassword}
              onToggle={() =>
                setShowConfirmPassword(
                  (previous) => !previous
                )
              }
              editable={!saving}
              inputRef={confirmPasswordRef}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
            />

          </View>


          {/* PASSWORD REQUIREMENTS */}

          <View style={styles.requirementsCard}>

            <View style={styles.cardHeading}>

              <Ionicons
                name="information-circle-outline"
                size={21}
                color="#a78bfa"
              />

              <Text style={styles.cardTitle}>
                Password Requirements
              </Text>

            </View>

            <Requirement
              satisfied={hasMinimumLength}
              text="At least 6 characters"
            />

            <Requirement
              satisfied={hasValidByteLength}
              text="Maximum 72 bytes"
            />

            <Requirement
              satisfied={isDifferentPassword}
              text="Different from current password"
            />

            <Requirement
              satisfied={passwordsMatch}
              text="New passwords must match"
            />

          </View>


          {/* ERROR MESSAGE */}

          {!!error && (

            <View style={styles.errorCard}>

              <Ionicons
                name="alert-circle-outline"
                size={22}
                color="#fb7185"
              />

              <Text style={styles.errorMessage}>
                {error}
              </Text>

            </View>

          )}


          {/* CHANGE PASSWORD BUTTON */}

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.saveButton,
              !canSubmit && styles.disabledButton,
            ]}
            disabled={!canSubmit}
            onPress={handleChangePassword}
            accessibilityRole="button"
          >

            {saving ? (

              <ActivityIndicator
                size="small"
                color="#ffffff"
              />

            ) : (

              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color="#ffffff"
              />

            )}

            <Text style={styles.saveButtonText}>

              {saving
                ? "Changing Password..."
                : "Change Password"}

            </Text>

          </TouchableOpacity>


          {/* CANCEL BUTTON */}

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.cancelButton,
              saving && styles.disabledButton,
            ]}
            disabled={saving}
            onPress={handleCancel}
          >

            <Text style={styles.cancelButtonText}>
              Cancel
            </Text>

          </TouchableOpacity>


          {/* SECURITY NOTICE */}

          <View style={styles.securityNotice}>

            <Ionicons
              name="lock-closed-outline"
              size={20}
              color="#4ade80"
            />

            <View style={styles.noticeContent}>

              <Text style={styles.noticeTitle}>
                Your account stays protected
              </Text>

              <Text style={styles.noticeText}>
                Changing your password will not affect
                your registered email, profile information
                or existing tickets.
              </Text>

            </View>

          </View>


          {/* FOOTER */}

          <View style={styles.footer}>

            <Ionicons
              name="shield-checkmark-outline"
              size={15}
              color="#64748b"
            />

            <Text style={styles.footerText}>
              PulseBoard Account Security
            </Text>

          </View>

        </ScrollView>

      </KeyboardAvoidingView>

    </LinearGradient>

  );

}


// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

  container: {
    flex: 1,
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    alignItems: "center",
    marginBottom: 28,
    paddingTop: 10,
  },

  securityIcon: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.4)",
  },

  pageTitle: {
    color: "#f8fafc",
    fontSize: 27,
    fontWeight: "800",
    marginBottom: 9,
    textAlign: "center",
  },

  pageSubtitle: {
    color: "#94a3b8",
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 290,
  },

  formCard: {
    backgroundColor: "#15182c",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.15)",
    marginBottom: 20,
  },

  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 22,
  },

  cardTitle: {
    flex: 1,
    color: "#e2e8f0",
    fontSize: 16,
    fontWeight: "700",
  },

  fieldContainer: {
    marginBottom: 18,
  },

  label: {
    color: "#e2e8f0",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 10,
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 58,
    gap: 10,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: "#30354d",
    borderRadius: 13,
    backgroundColor: "#101426",
  },

  focusedInput: {
    borderColor: "#a78bfa",
    backgroundColor: "#19182e",
  },

  input: {
    flex: 1,
    minWidth: 0,
    height: 56,
    color: "#f8fafc",
    fontSize: 14,
    paddingVertical: 0,
  },

  eyeButton: {
    width: 35,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  requirementsCard: {
    backgroundColor: "#15182c",
    borderRadius: 18,
    padding: 17,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.15)",
    marginBottom: 24,
  },

  requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },

  requirementText: {
    flex: 1,
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 19,
  },

  satisfiedText: {
    color: "#86efac",
  },

  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 56,
    gap: 10,
    paddingHorizontal: 15,
    borderRadius: 14,
    backgroundColor: "#7c3aed",
    marginBottom: 13,
  },

  saveButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.45,
  },

  cancelButton: {
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    backgroundColor: "#15182c",
    borderWidth: 1,
    borderColor: "#30354d",
  },

  cancelButtonText: {
    color: "#cbd5e1",
    fontSize: 15,
    fontWeight: "600",
  },

  errorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "rgba(244,63,94,0.10)",
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.20)",
    marginBottom: 20,
  },

  errorMessage: {
    flex: 1,
    color: "#fda4af",
    fontSize: 13,
    lineHeight: 20,
  },

  securityNotice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
    borderRadius: 15,
    marginTop: 23,
    backgroundColor: "rgba(34,197,94,0.07)",
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.15)",
  },

  noticeContent: {
    flex: 1,
  },

  noticeTitle: {
    color: "#86efac",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 5,
  },

  noticeText: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 19,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 25,
  },

  footerText: {
    color: "#64748b",
    fontSize: 11,
  },

});