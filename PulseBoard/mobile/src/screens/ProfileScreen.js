import React, {
  useState,
  useCallback,
  useRef,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
} from "react-native";

import { useFocusEffect } from "@react-navigation/native";

import { Ionicons } from "@expo/vector-icons";

import { LinearGradient } from "expo-linear-gradient";

import api from "../api/axios";


// ==========================================
// PROFILE PHOTO URL (NEW)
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
// PROFILE INFORMATION ROW
// ==========================================

function ProfileRow({
  icon,
  label,
  value,
  locked = false,
}) {

  return (

    <View style={styles.infoRow}>

      <View style={styles.infoIcon}>

        <Ionicons
          name={icon}
          size={21}
          color="#a78bfa"
        />

      </View>

      <View style={styles.infoContent}>

        <Text style={styles.infoLabel}>
          {label}
        </Text>

        <Text style={styles.infoValue}>
          {value || "Not added"}
        </Text>

      </View>

      {locked && (

        <Ionicons
          name="lock-closed-outline"
          size={17}
          color="#64748b"
        />

      )}

    </View>

  );

}


// ==========================================
// CUSTOMER PROFILE SCREEN
// ==========================================

export default function ProfileScreen({ navigation }) {

  const [profile, setProfile] = useState(null);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");


  // Profile Photo States (NEW)

  const [photoHeaders, setPhotoHeaders] =
    useState(null);

  const [photoFailed, setPhotoFailed] =
    useState(false);


  // Prevent overlapping API requests

  const requestRef = useRef(null);


  // ==========================================
  // FETCH CUSTOMER PROFILE
  // ==========================================

  const fetchProfile = useCallback(async () => {

    // Cancel previous request

    requestRef.current?.abort();

    const controller = new AbortController();

    requestRef.current = controller;

    const signal = controller.signal;


    try {

      setError("");

      const response = await api.get(

        "/mobile/profile",

        { signal }

      );


      if (signal.aborted) return;


      // Set customer information

      setProfile(response.data.user);

      setPhotoFailed(false);


      // ======================================
      // GET JWT TOKEN FOR PROFILE PHOTO (NEW)
      // ======================================

      const authorization =

        response.config?.headers?.get?.(
          "Authorization"
        ) ||

        response.config?.headers?.Authorization ||

        response.config?.headers?.authorization;


      setPhotoHeaders(

        authorization

          ? {
              Authorization: authorization,
            }

          : null

      );


    } catch (err) {

      if (signal.aborted) return;


      // Clear private data if authentication fails

      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {

        setProfile(null);

        setPhotoHeaders(null);

      }


      setError(

        err.response?.data?.error?.message ||

        "Failed to load your profile."

      );


    } finally {

      if (!signal.aborted) {

        setLoading(false);

        setRefreshing(false);

      }

      if (requestRef.current === controller) {

        requestRef.current = null;

      }

    }

  }, []);


  // ==========================================
  // FETCH PROFILE WHEN SCREEN OPENS
  // ==========================================

  useFocusEffect(

    useCallback(() => {

      setLoading(true);

      fetchProfile();

      return () => {

        requestRef.current?.abort();

      };

    }, [fetchProfile])

  );


  // ==========================================
  // PULL TO REFRESH
  // ==========================================

  const handleRefresh = () => {

    setRefreshing(true);

    fetchProfile();

  };


  // ==========================================
  // FORMAT REGISTRATION DATE
  // ==========================================

  const formatDate = (value) => {

    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {

      return "Not available";

    }

    return date.toLocaleDateString(

      "en-IN",

      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }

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
          Loading your profile...
        </Text>

      </View>

    );

  }


  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error || !profile) {

    return (

      <View style={styles.centerContainer}>

        <Ionicons
          name="alert-circle-outline"
          size={50}
          color="#fb7185"
        />

        <Text style={styles.errorText}>
          {error || "Profile not found."}
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {

            setLoading(true);

            fetchProfile();

          }}
        >

          <Text style={styles.buttonText}>
            Try Again
          </Text>

        </TouchableOpacity>

      </View>

    );

  }


  // ==========================================
  // CUSTOMER INITIALS
  // ==========================================

  const initials = profile.name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase() || "U";


  // ==========================================
  // AUTHENTICATED PROFILE PHOTO (NEW)
  // ==========================================

  const photoUrl = getPhotoUrl(
    profile.profilePhoto
  );


  const imageSource =

    photoUrl && photoHeaders

      ? {

          uri: photoUrl,

          headers: photoHeaders,

        }

      : null;


  // ==========================================
  // PROFILE UI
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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={

          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#a78bfa"
            colors={["#a78bfa"]}
          />

        }
      >


        {/* PAGE HEADING */}

        <Text style={styles.pageTitle}>
          My Profile
        </Text>

        <Text style={styles.pageSubtitle}>
          Manage your personal information
        </Text>


        {/* PROFILE HEADER CARD */}

        <LinearGradient
          colors={[
            "#242044",
            "#171a30",
          ]}
          style={styles.profileCard}
        >


          {/* PROFILE PHOTO (UPDATED) */}

          <View style={styles.avatarContainer}>

            <View style={styles.avatar}>

              {imageSource && !photoFailed ? (

                <Image
                  source={imageSource}
                  style={styles.avatarImage}
                  resizeMode="cover"
                  onError={() =>
                    setPhotoFailed(true)
                  }
                />

              ) : (

                <Text style={styles.avatarText}>
                  {initials}
                </Text>

              )}

            </View>


            {/* CAMERA BUTTON (NEW) */}

            <TouchableOpacity
              style={styles.cameraButton}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate("EditProfile")
              }
              accessibilityRole="button"
              accessibilityLabel="Change profile photo"
            >

              <Ionicons
                name="camera-outline"
                size={19}
                color="#ffffff"
              />

            </TouchableOpacity>

          </View>


          {/* CUSTOMER NAME */}

          <Text style={styles.profileName}>
            {profile.name}
          </Text>


          {/* REGISTERED EMAIL */}

          <Text style={styles.profileEmail}>
            {profile.email}
          </Text>


          {/* CUSTOMER BADGE */}

          <View style={styles.customerBadge}>

            <Ionicons
              name="person-circle-outline"
              size={16}
              color="#c4b5fd"
            />

            <Text style={styles.customerBadgeText}>
              PulseBoard Customer
            </Text>

          </View>

        </LinearGradient>


        {/* PERSONAL INFORMATION */}

        <Text style={styles.sectionTitle}>
          Personal Information
        </Text>


        <View style={styles.infoCard}>

          <ProfileRow
            icon="person-outline"
            label="Full Name"
            value={profile.name}
          />


          <View style={styles.divider} />


          <ProfileRow
            icon="mail-outline"
            label="Registered Email"
            value={profile.email}
            locked
          />


          <View style={styles.emailNotice}>

            <Ionicons
              name="shield-checkmark-outline"
              size={16}
              color="#4ade80"
            />

            <Text style={styles.emailNoticeText}>
              Registered email cannot be changed.
            </Text>

          </View>


          <View style={styles.divider} />


          <ProfileRow
            icon="call-outline"
            label="Phone Number"
            value={profile.phone}
          />


          <View style={styles.divider} />


          <ProfileRow
            icon="location-outline"
            label="Address"
            value={profile.address}
          />

        </View>


        {/* ACCOUNT INFORMATION */}

        <Text style={styles.sectionTitle}>
          Account Information
        </Text>


        <View style={styles.infoCard}>

          <ProfileRow
            icon="finger-print-outline"
            label="Customer ID"
            value={`#${profile.id}`}
            locked
          />


          <View style={styles.divider} />


          <ProfileRow
            icon="calendar-outline"
            label="Member Since"
            value={formatDate(profile.createdAt)}
            locked
          />

        </View>


        {/* EDIT PROFILE BUTTON */}

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.editButton}
          onPress={() =>
            navigation.navigate("EditProfile")
          }
        >

          <Ionicons
            name="create-outline"
            size={21}
            color="#ffffff"
          />

          <Text style={styles.buttonText}>
            Edit Profile
          </Text>

        </TouchableOpacity>


        {/* CHANGE PASSWORD BUTTON */}

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.passwordButton}
          onPress={() =>
            navigation.navigate("ChangePassword")
          }
        >

          <Ionicons
            name="key-outline"
            size={21}
            color="#c4b5fd"
          />

          <Text style={styles.passwordButtonText}>
            Change Password
          </Text>

          <Ionicons
            name="chevron-forward"
            size={20}
            color="#94a3b8"
          />

        </TouchableOpacity>


        {/* SECURITY FOOTER */}

        <View style={styles.footer}>

          <Ionicons
            name="shield-checkmark-outline"
            size={17}
            color="#64748b"
          />

          <Text style={styles.footerText}>
            Your personal information is protected
          </Text>

        </View>

      </ScrollView>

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

  pageTitle: {
    color: "#f8fafc",
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 6,
  },

  pageSubtitle: {
    color: "#94a3b8",
    fontSize: 14,
    marginBottom: 24,
  },

  profileCard: {
    alignItems: "center",
    padding: 26,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.22)",
    marginBottom: 28,
  },


  // Avatar Container (NEW)

  avatarContainer: {
    width: 94,
    height: 94,
    position: "relative",
    marginBottom: 16,
  },

  avatar: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: "#6d28d9",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#a78bfa",
    overflow: "hidden",
  },

  avatarImage: {
    width: "100%",
    height: "100%",
  },

  avatarText: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "800",
  },


  // Camera Button (NEW)

  cameraButton: {
    position: "absolute",
    right: -5,
    bottom: -2,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#7c3aed",
    borderWidth: 2,
    borderColor: "#242044",
    alignItems: "center",
    justifyContent: "center",
  },

  profileName: {
    color: "#f8fafc",
    fontSize: 23,
    fontWeight: "700",
    textAlign: "center",
  },

  profileEmail: {
    color: "#94a3b8",
    fontSize: 14,
    marginTop: 7,
    textAlign: "center",
  },

  customerBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(139,92,246,0.16)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    marginTop: 16,
  },

  customerBadgeText: {
    color: "#c4b5fd",
    fontSize: 12,
    fontWeight: "600",
  },

  sectionTitle: {
    color: "#e2e8f0",
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 12,
  },

  infoCard: {
    backgroundColor: "#15182c",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.12)",
    borderRadius: 18,
    paddingHorizontal: 16,
    marginBottom: 24,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    gap: 13,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(139,92,246,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },

  infoContent: {
    flex: 1,
  },

  infoLabel: {
    color: "#94a3b8",
    fontSize: 12,
    marginBottom: 5,
  },

  infoValue: {
    color: "#f1f5f9",
    fontSize: 15,
    fontWeight: "500",
  },

  divider: {
    height: 1,
    backgroundColor: "rgba(148,163,184,0.10)",
  },

  emailNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 14,
    padding: 10,
    borderRadius: 9,
    backgroundColor: "rgba(34,197,94,0.08)",
  },

  emailNoticeText: {
    flex: 1,
    color: "#86efac",
    fontSize: 11,
    lineHeight: 17,
  },

  editButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
    backgroundColor: "#7c3aed",
    borderRadius: 14,
    minHeight: 54,
    marginBottom: 14,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },

  passwordButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#15182c",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.20)",
    padding: 16,
    borderRadius: 14,
  },

  passwordButtonText: {
    flex: 1,
    color: "#c4b5fd",
    fontSize: 15,
    fontWeight: "600",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 25,
  },

  footerText: {
    color: "#64748b",
    fontSize: 11,
    flexShrink: 1,
  },

  centerContainer: {
    flex: 1,
    backgroundColor: "#080b19",
    justifyContent: "center",
    alignItems: "center",
    padding: 25,
  },

  loadingText: {
    color: "#94a3b8",
    fontSize: 14,
    marginTop: 16,
  },

  errorText: {
    color: "#fb7185",
    textAlign: "center",
    fontSize: 15,
    marginTop: 15,
    marginBottom: 20,
  },

  retryButton: {
    backgroundColor: "#7c3aed",
    paddingVertical: 13,
    paddingHorizontal: 25,
    borderRadius: 12,
  },

});