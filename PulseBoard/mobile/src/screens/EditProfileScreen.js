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
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
  Image,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as ImagePicker from "expo-image-picker";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";


// ==========================================
// PROFILE PHOTO URL
// ==========================================

function getPhotoUrl(photoPath) {
  if (
    !photoPath ||
    !photoPath.startsWith("/uploads/profile-photos/")
  ) {
    return null;
  }

  const baseURL = api.defaults.baseURL
    ?.replace(/\/+$/, "")
    .replace(/\/api$/, "");

  return baseURL
    ? `${baseURL}${photoPath}`
    : null;
}


// ==========================================
// EDIT PROFILE SCREEN
// ==========================================

export default function EditProfileScreen({ navigation }) {

  // Authentication Context

  const { updateUser } = useAuth();


  // Profile Information States

  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");


  // Profile Photo States

  const [selectedPhoto, setSelectedPhoto] =
    useState(null);

  const [photoHeaders, setPhotoHeaders] =
    useState(null);

  const [photoFailed, setPhotoFailed] =
    useState(false);


  // Loading States

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [pickingPhoto, setPickingPhoto] =
    useState(false);

  const [error, setError] = useState("");

  const [focusedField, setFocusedField] =
    useState("");

  const submittingRef = useRef(false);
  const pickerRef = useRef(false);


  // ==========================================
  // FETCH EXISTING CUSTOMER PROFILE
  // ==========================================

  useEffect(() => {

    const controller = new AbortController();

    const fetchProfile = async () => {

      try {

        setLoading(true);
        setError("");

        const response = await api.get(
          "/mobile/profile",
          {
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        const user = response.data.user;

        setProfile(user);
        setName(user.name || "");
        setEmail(user.email || "");
        setPhone(user.phone || "");
        setAddress(user.address || "");


        // Synchronize AuthContext

        updateUser(user);


        // Protected Profile Photo Headers

        const authorization =
          response.config?.headers?.get?.(
            "Authorization"
          ) ||
          response.config?.headers?.Authorization ||
          response.config?.headers?.authorization;

        if (authorization) {

          setPhotoHeaders({
            Authorization: authorization,
          });

        }

        setPhotoFailed(false);

      } catch (err) {

        if (controller.signal.aborted) return;

        setError(
          err.response?.data?.error?.message ||
          "Failed to load profile."
        );

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

        }

      }

    };

    fetchProfile();

    return () => controller.abort();

  }, [updateUser]);


  // ==========================================
  // SELECT PROFILE PHOTO FROM GALLERY
  // ==========================================

  const handleSelectPhoto = async () => {

    if (
      saving ||
      pickerRef.current ||
      submittingRef.current
    ) return;

    pickerRef.current = true;

    setPickingPhoto(true);
    setError("");

    Keyboard.dismiss();

    try {

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {

        Alert.alert(
          "Permission Required",
          "Please allow gallery access to select a profile photo."
        );

        return;

      }


      // Open Mobile Gallery

      const result =
        await ImagePicker.launchImageLibraryAsync({

          mediaTypes: ["images"],

          allowsEditing: true,

          aspect: [1, 1],

          quality: 0.8,

        });

      if (result.canceled) return;

      const asset = result.assets?.[0];

      if (!asset?.uri) return;


      // Maximum File Size: 5 MB

      if (
        asset.fileSize &&
        asset.fileSize > 5 * 1024 * 1024
      ) {

        setError(
          "Profile photo cannot exceed 5 MB."
        );

        return;

      }


      // Detect Image Type

      const fileName =
        asset.fileName ||
        asset.uri.split("/").pop() ||
        "";

      const extension =
        fileName.split(".").pop()?.toLowerCase();

      let mimeType = asset.mimeType;

      if (!mimeType) {

        if (extension === "png") {

          mimeType = "image/png";

        } else if (extension === "webp") {

          mimeType = "image/webp";

        } else if (
          extension === "jpg" ||
          extension === "jpeg"
        ) {

          mimeType = "image/jpeg";

        }

      }


      // Allowed Image Types

      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      if (!allowedTypes.includes(mimeType)) {

        setError(
          "Only JPG, PNG and WebP images are allowed."
        );

        return;

      }


      const fileExtension =
        mimeType === "image/png"
          ? "png"
          : mimeType === "image/webp"
            ? "webp"
            : "jpg";


      // Store Selected Photo

      setSelectedPhoto({

        uri: asset.uri,

        type: mimeType,

        name: `profile-photo.${fileExtension}`,

      });

      setPhotoFailed(false);

    } catch (err) {

      setError(
        "Failed to select profile photo."
      );

    } finally {

      pickerRef.current = false;

      setPickingPhoto(false);

    }

  };


  // ==========================================
  // CHECK PROFILE CHANGES
  // ==========================================

  const hasTextChanges = profile && (

    name.trim() !== (profile.name || "") ||

    phone.trim() !== (profile.phone || "") ||

    address.trim() !== (profile.address || "")

  );

  const hasChanges =
    Boolean(hasTextChanges || selectedPhoto);


  // ==========================================
  // PROFILE PHOTO PREVIEW
  // ==========================================

  const savedPhotoUrl =
    getPhotoUrl(profile?.profilePhoto);

  const imageSource = selectedPhoto

    ? {
        uri: selectedPhoto.uri,
      }

    : savedPhotoUrl && photoHeaders

      ? {
          uri: savedPhotoUrl,
          headers: photoHeaders,
        }

      : null;


  // Generate Customer Initials

  const initials = (name || "Customer")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("") || "C";


  // ==========================================
  // UPDATE CUSTOMER PROFILE
  // ==========================================

  const handleSave = async () => {

    if (
      submittingRef.current ||
      saving ||
      pickingPhoto ||
      !hasChanges
    ) return;

    setError("");

    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = address.trim();


    // ======================================
    // NAME VALIDATION
    // ======================================

    if (trimmedName.length < 2) {

      setError(
        "Name must contain at least 2 characters."
      );

      return;

    }

    if (trimmedName.length > 100) {

      setError(
        "Name cannot exceed 100 characters."
      );

      return;

    }


    // ======================================
    // PHONE VALIDATION
    // ======================================

    if (
      trimmedPhone &&
      !/^\+?[0-9]{10,15}$/.test(trimmedPhone)
    ) {

      setError(
        "Please enter a valid phone number."
      );

      return;

    }


    // ======================================
    // ADDRESS VALIDATION
    // ======================================

    if (trimmedAddress.length > 500) {

      setError(
        "Address cannot exceed 500 characters."
      );

      return;

    }

    Keyboard.dismiss();

    submittingRef.current = true;

    setSaving(true);

    let textSaved = false;

    try {

      let updatedUser = profile;


      // ======================================
      // 1. UPDATE PERSONAL INFORMATION
      // ======================================

      const updateData = {};

      if (trimmedName !== (profile.name || "")) {

        updateData.name = trimmedName;

      }

      if (trimmedPhone !== (profile.phone || "")) {

        updateData.phone = trimmedPhone || null;

      }

      if (
        trimmedAddress !== (profile.address || "")
      ) {

        updateData.address = trimmedAddress || null;

      }


      // Registered Email is never sent

      if (Object.keys(updateData).length > 0) {

        const response = await api.patch(
          "/mobile/profile",
          updateData
        );

        updatedUser = response.data.user;


        // Update Current Screen

        setProfile(updatedUser);
        setName(updatedUser.name || "");
        setEmail(updatedUser.email || "");
        setPhone(updatedUser.phone || "");
        setAddress(updatedUser.address || "");

        textSaved = true;


        // ====================================
        // UPDATE AUTH CONTEXT - NEW
        // ====================================

        updateUser(updatedUser);

      }


      // ======================================
      // 2. UPLOAD SELECTED PROFILE PHOTO
      // ======================================

      if (selectedPhoto) {

        const formData = new FormData();

        formData.append(
          "profilePhoto",
          {
            uri: selectedPhoto.uri,
            name: selectedPhoto.name,
            type: selectedPhoto.type,
          }
        );


        const photoResponse = await api.patch(

          "/mobile/profile/photo",

          formData,

          {
            headers: {
              "Content-Type": "multipart/form-data",
            },

            timeout: 60000,
          }

        );

        updatedUser = photoResponse.data.user;


        // Update Profile Photo Headers

        const authorization =
          photoResponse.config?.headers?.get?.(
            "Authorization"
          ) ||
          photoResponse.config?.headers?.Authorization ||
          photoResponse.config?.headers?.authorization;

        if (authorization) {

          setPhotoHeaders({
            Authorization: authorization,
          });

        }


        // Clear Selected Photo

        setSelectedPhoto(null);

        setPhotoFailed(false);


        // ====================================
        // SYNCHRONIZE PHOTO WITH AUTH CONTEXT
        // ====================================

        updateUser(updatedUser);

      }


      // ======================================
      // 3. UPDATE SCREEN DATA
      // ======================================

      setProfile(updatedUser);
      setName(updatedUser.name || "");
      setEmail(updatedUser.email || "");
      setPhone(updatedUser.phone || "");
      setAddress(updatedUser.address || "");


      // ======================================
      // 4. SUCCESS MESSAGE
      // ======================================

      Alert.alert(

        "Profile Updated",

        "Your profile has been updated successfully.",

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

      const message =
        err.response?.data?.error?.message ||
        "Failed to update profile. Please try again.";


      // Handle Partial Update

      setError(

        textSaved
          ? `Your personal information was saved, but photo upload could not be confirmed. ${message}`
          : message

      );

    } finally {

      submittingRef.current = false;

      setSaving(false);

    }

  };


  // ==========================================
  // CANCEL EDITING
  // ==========================================

  const handleCancel = () => {

    if (saving || pickingPhoto) return;

    Keyboard.dismiss();

    if (!hasChanges) {

      navigation.goBack();

      return;

    }

    Alert.alert(

      "Discard Changes?",

      "Your unsaved changes will be lost.",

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
  // LOADING STATE
  // ==========================================

  if (loading) {

    return (

      <View style={styles.centerContainer}>

        <ActivityIndicator
          size="large"
          color="#a78bfa"
        />

        <Text style={styles.loadingText}>
          Loading your information...
        </Text>

      </View>

    );

  }


  // ==========================================
  // PROFILE FETCH ERROR
  // ==========================================

  if (!profile) {

    return (

      <View style={styles.centerContainer}>

        <Ionicons
          name="alert-circle-outline"
          size={48}
          color="#fb7185"
        />

        <Text style={styles.errorText}>
          {error || "Profile not found."}
        </Text>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >

          <Text style={styles.saveButtonText}>
            Go Back
          </Text>

        </TouchableOpacity>

      </View>

    );

  }


  // ==========================================
  // EDIT PROFILE UI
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
          automaticallyAdjustKeyboardInsets={false}
          removeClippedSubviews={false}
        >

          {/* PAGE HEADING */}

          <Text style={styles.pageTitle}>
            Edit Profile
          </Text>

          <Text style={styles.pageSubtitle}>
            Update your personal information
          </Text>


          {/* PROFILE PHOTO SECTION */}

          <View style={styles.photoCard}>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.avatarContainer}
              onPress={handleSelectPhoto}
              disabled={saving || pickingPhoto}
              accessibilityRole="button"
              accessibilityLabel="Select profile photo"
            >

              {imageSource && !photoFailed ? (

                <Image
                  source={imageSource}
                  style={styles.profileImage}
                  resizeMode="cover"
                  onError={() => setPhotoFailed(true)}
                />

              ) : (

                <LinearGradient
                  colors={[
                    "#7c3aed",
                    "#4f46e5",
                  ]}
                  style={styles.avatar}
                >

                  <Text style={styles.avatarText}>
                    {initials}
                  </Text>

                </LinearGradient>

              )}


              {/* CAMERA BUTTON */}

              <View style={styles.cameraButton}>

                {pickingPhoto ? (

                  <ActivityIndicator
                    size="small"
                    color="#ffffff"
                  />

                ) : (

                  <Ionicons
                    name="camera-outline"
                    size={21}
                    color="#ffffff"
                  />

                )}

              </View>

            </TouchableOpacity>


            {/* CHANGE PROFILE PHOTO */}

            <TouchableOpacity
              onPress={handleSelectPhoto}
              disabled={saving || pickingPhoto}
            >

              <Text style={styles.changePhotoText}>

                {pickingPhoto
                  ? "Opening Gallery..."
                  : "Change Profile Photo"}

              </Text>

            </TouchableOpacity>


            <Text style={styles.photoHelper}>
              JPG, PNG or WebP · Maximum 5 MB
            </Text>


            {/* SELECTED PHOTO MESSAGE */}

            {!!selectedPhoto && (

              <View style={styles.selectedPhotoNotice}>

                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color="#4ade80"
                />

                <Text style={styles.selectedPhotoText}>
                  Photo selected. Save to upload.
                </Text>

              </View>

            )}


            {/* CANCEL PHOTO SELECTION */}

            {!!selectedPhoto && (

              <TouchableOpacity
                disabled={saving || pickingPhoto}
                onPress={() => {

                  setSelectedPhoto(null);

                  setPhotoFailed(false);

                }}
              >

                <Text style={styles.removePhotoText}>
                  Cancel Photo Selection
                </Text>

              </TouchableOpacity>

            )}

          </View>


          {/* PROFILE INFORMATION CARD */}

          <View style={styles.formCard}>

            {/* FULL NAME */}

            <Text style={styles.label}>
              Full Name
            </Text>

            <View
              style={[
                styles.inputWrapper,
                focusedField === "name" &&
                  styles.focusedInput,
              ]}
            >

              <Ionicons
                name="person-outline"
                size={21}
                color="#a78bfa"
              />

              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Enter your full name"
                placeholderTextColor="#64748b"
                maxLength={100}
                autoCapitalize="words"
                autoFocus={false}
                editable={!saving && !pickingPhoto}
                onFocus={() =>
                  setFocusedField("name")
                }
                onBlur={() =>
                  setFocusedField((current) =>
                    current === "name" ? "" : current
                  )
                }
              />

            </View>


            {/* REGISTERED EMAIL - READ ONLY */}

            <Text style={styles.label}>
              Registered Email
            </Text>

            <View style={styles.lockedInputWrapper}>

              <Ionicons
                name="mail-outline"
                size={21}
                color="#64748b"
              />

              <TextInput
                style={styles.lockedInput}
                value={email}
                editable={false}
                selectTextOnFocus={false}
                autoCapitalize="none"
                autoCorrect={false}
              />

              <Ionicons
                name="lock-closed-outline"
                size={19}
                color="#64748b"
              />

            </View>


            {/* EMAIL SECURITY MESSAGE */}

            <View style={styles.emailNotice}>

              <Ionicons
                name="shield-checkmark-outline"
                size={17}
                color="#4ade80"
              />

              <Text style={styles.emailNoticeText}>
                Your registered email cannot be changed.
              </Text>

            </View>


            {/* PHONE NUMBER */}

            <Text style={styles.label}>
              Phone Number
            </Text>

            <View
              style={[
                styles.inputWrapper,
                focusedField === "phone" &&
                  styles.focusedInput,
              ]}
            >

              <Ionicons
                name="call-outline"
                size={21}
                color="#a78bfa"
              />

              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter phone number"
                placeholderTextColor="#64748b"
                keyboardType="phone-pad"
                maxLength={20}
                autoFocus={false}
                editable={!saving && !pickingPhoto}
                onFocus={() =>
                  setFocusedField("phone")
                }
                onBlur={() =>
                  setFocusedField((current) =>
                    current === "phone" ? "" : current
                  )
                }
              />

            </View>

            <Text style={styles.helperText}>
              Optional
            </Text>


            {/* ADDRESS */}

            <Text style={styles.label}>
              Address
            </Text>

            <View
              style={[
                styles.addressWrapper,
                focusedField === "address" &&
                  styles.focusedInput,
              ]}
            >

              <Ionicons
                name="location-outline"
                size={22}
                color="#a78bfa"
              />

              <TextInput
                style={styles.addressInput}
                value={address}
                onChangeText={setAddress}
                placeholder="Enter your address"
                placeholderTextColor="#64748b"
                multiline
                numberOfLines={4}
                maxLength={500}
                autoFocus={false}
                editable={!saving && !pickingPhoto}
                onFocus={() =>
                  setFocusedField("address")
                }
                onBlur={() =>
                  setFocusedField((current) =>
                    current === "address" ? "" : current
                  )
                }
              />

            </View>

            <Text style={styles.characterCount}>
              {address.length}/500
            </Text>

          </View>


          {/* ERROR MESSAGE */}

          {!!error && (

            <View style={styles.errorCard}>

              <Ionicons
                name="alert-circle-outline"
                size={21}
                color="#fb7185"
              />

              <Text style={styles.errorMessage}>
                {error}
              </Text>

            </View>

          )}


          {/* SAVE CHANGES BUTTON */}

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.saveButton,
              (!hasChanges || saving || pickingPhoto) &&
                styles.disabledButton,
            ]}
            disabled={
              !hasChanges || saving || pickingPhoto
            }
            onPress={handleSave}
          >

            {saving ? (

              <ActivityIndicator
                size="small"
                color="#ffffff"
              />

            ) : (

              <Ionicons
                name="checkmark-circle-outline"
                size={22}
                color="#ffffff"
              />

            )}

            <Text style={styles.saveButtonText}>

              {saving
                ? "Saving Changes..."
                : "Save Changes"}

            </Text>

          </TouchableOpacity>


          {/* CANCEL BUTTON */}

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.cancelButton,
              (saving || pickingPhoto) &&
                styles.disabledButton,
            ]}
            disabled={saving || pickingPhoto}
            onPress={handleCancel}
          >

            <Text style={styles.cancelButtonText}>
              Cancel
            </Text>

          </TouchableOpacity>


          {/* SECURITY FOOTER */}

          <View style={styles.footer}>

            <Ionicons
              name="lock-closed-outline"
              size={15}
              color="#64748b"
            />

            <Text style={styles.footerText}>
              Your registered email remains unchanged
            </Text>

          </View>

        </ScrollView>

      </KeyboardAvoidingView>

    </LinearGradient>

  );

}


// ==========================================
// COMPLETE STYLESHEET
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // MAIN CONTAINER
  // ========================================

  container: {
    flex: 1,
  },

  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  pageTitle: {
    color: "#f8fafc",
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 6,
  },

  pageSubtitle: {
    color: "#94a3b8",
    fontSize: 14,
    marginBottom: 25,
  },


  // ========================================
  // PROFILE PHOTO STYLES
  // ========================================

  photoCard: {
    alignItems: "center",
    backgroundColor: "#15182c",
    borderRadius: 22,
    padding: 24,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.15)",
  },

  avatarContainer: {
    width: 116,
    height: 116,
    position: "relative",
    marginBottom: 18,
  },

  avatar: {
    width: 116,
    height: 116,
    borderRadius: 58,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#a78bfa",
  },

  avatarText: {
    color: "#ffffff",
    fontSize: 36,
    fontWeight: "800",
  },

  profileImage: {
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 3,
    borderColor: "#a78bfa",
  },

  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: -2,
    width: 39,
    height: 39,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#7c3aed",
    borderWidth: 3,
    borderColor: "#15182c",
  },

  changePhotoText: {
    color: "#c4b5fd",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 7,
  },

  photoHelper: {
    color: "#94a3b8",
    fontSize: 12,
    textAlign: "center",
  },

  selectedPhotoNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 15,
  },

  selectedPhotoText: {
    color: "#86efac",
    fontSize: 12,
    flexShrink: 1,
  },

  removePhotoText: {
    color: "#fb7185",
    fontSize: 12,
    marginTop: 12,
    fontWeight: "600",
  },


  // ========================================
  // PROFILE INFORMATION FORM
  // ========================================

  formCard: {
    backgroundColor: "#15182c",
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.15)",
    marginBottom: 24,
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
    gap: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#30354d",
    borderRadius: 13,
    backgroundColor: "#101426",
    marginBottom: 22,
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
    fontSize: 15,
    paddingVertical: 0,
  },


  // ========================================
  // LOCKED EMAIL FIELD
  // ========================================

  lockedInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    height: 58,
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#252b3e",
    borderRadius: 13,
    backgroundColor: "#101321",
  },

  lockedInput: {
    flex: 1,
    minWidth: 0,
    height: 56,
    color: "#94a3b8",
    fontSize: 14,
    paddingVertical: 0,
  },

  emailNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(34,197,94,0.08)",
    padding: 11,
    borderRadius: 10,
    marginTop: 10,
    marginBottom: 24,
  },

  emailNoticeText: {
    flex: 1,
    color: "#86efac",
    fontSize: 12,
    lineHeight: 18,
  },


  // ========================================
  // PHONE AND ADDRESS
  // ========================================

  helperText: {
    color: "#64748b",
    fontSize: 12,
    marginTop: -14,
    marginBottom: 20,
  },

  addressWrapper: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    minHeight: 125,
    backgroundColor: "#101426",
    borderWidth: 1,
    borderColor: "#30354d",
    borderRadius: 13,
  },

  addressInput: {
    flex: 1,
    minHeight: 95,
    color: "#f8fafc",
    fontSize: 15,
    textAlignVertical: "top",
    padding: 0,
  },

  characterCount: {
    color: "#64748b",
    fontSize: 12,
    textAlign: "right",
    marginTop: 8,
  },


  // ========================================
  // SAVE BUTTON
  // ========================================

  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 55,
    gap: 9,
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


  // ========================================
  // CANCEL BUTTON
  // ========================================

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


  // ========================================
  // ERROR MESSAGE
  // ========================================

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


  // ========================================
  // LOADING AND ERROR SCREEN
  // ========================================

  centerContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#080b19",
    padding: 25,
  },

  loadingText: {
    color: "#94a3b8",
    marginTop: 15,
    fontSize: 14,
  },

  errorText: {
    color: "#fb7185",
    textAlign: "center",
    marginTop: 15,
    marginBottom: 20,
    fontSize: 14,
  },

  backButton: {
    backgroundColor: "#7c3aed",
    paddingHorizontal: 25,
    paddingVertical: 13,
    borderRadius: 12,
  },


  // ========================================
  // SECURITY FOOTER
  // ========================================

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
    flexShrink: 1,
  },

});