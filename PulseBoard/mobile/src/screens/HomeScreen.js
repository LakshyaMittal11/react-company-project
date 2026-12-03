import React, { useState, useCallback } from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
  StatusBar,
  Platform,
  TouchableOpacity,
  Image,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import * as SecureStore from "expo-secure-store";

import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

import Button from "../components/Button";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";


// ==========================================
// CIRCULAR RESOLUTION PROGRESS
// ==========================================

function ResolutionRing({ percentage }) {
  const segments = 60;

  const completedSegments = Math.round(
    (percentage / 100) * segments
  );

  return (
    <View
      style={styles.ringContainer}
      accessible
      accessibilityLabel={`Resolution progress ${percentage} percent`}
    >
      {Array.from({ length: segments }, (_, index) => {
        const angle = (index / segments) * 2 * Math.PI;

        const x = 65 + 55 * Math.sin(angle);
        const y = 65 - 55 * Math.cos(angle);

        return (
          <View
            key={index}
            style={[
              styles.ringSegment,
              {
                left: x - 2,
                top: y - 6,
                transform: [
                  {
                    rotate: `${(index / segments) * 360}deg`,
                  },
                ],
                backgroundColor:
                  index < completedSegments
                    ? "#4ade80"
                    : "rgba(255,255,255,0.09)",
              },
            ]}
          />
        );
      })}

      <View style={styles.ringCenter}>
        <Text style={styles.ringPercentage}>
          {percentage}%
        </Text>

        <Text style={styles.ringLabel}>
          RESOLVED
        </Text>
      </View>
    </View>
  );
}


// ==========================================
// STATISTICS CARD
// ==========================================

function StatCard({ title, value, icon, color, tint }) {
  return (
    <View
      style={[
        styles.statCard,
        { borderColor: `${color}30` },
      ]}
    >
      <LinearGradient
        colors={[tint, "rgba(255,255,255,0.025)"]}
        style={StyleSheet.absoluteFillObject}
      />

      <View
        style={[
          styles.statIcon,
          { backgroundColor: tint },
        ]}
      >
        <Ionicons
          name={icon}
          size={21}
          color={color}
        />
      </View>

      <Text
        style={[styles.statValue, { color }]}
        adjustsFontSizeToFit
        numberOfLines={1}
      >
        {value}
      </Text>

      <Text style={styles.statLabel}>
        {title}
      </Text>
    </View>
  );
}


// ==========================================
// HOME SCREEN
// ==========================================

export default function HomeScreen({ navigation }) {

  const { user, logout, refreshUser } = useAuth();


  // ========================================
  // PROFILE PHOTO STATES
  // ========================================

  const [photoAuth, setPhotoAuth] = useState(null);

  const [failedPhoto, setFailedPhoto] = useState(null);


  // ========================================
  // TICKET STATES
  // ========================================

  const [tickets, setTickets] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [loggingOut, setLoggingOut] = useState(false);

  const [hasLoaded, setHasLoaded] = useState(false);


  // ========================================
  // PROFILE PHOTO URL
  // ========================================

  const photoPath = user?.profilePhoto;

  const baseURL = api.defaults.baseURL
    ?.replace(/\/+$/, "")
    .replace(/\/api$/, "");

  const photoUrl =
    baseURL &&
    typeof photoPath === "string" &&
    /^\/uploads\/profile-photos\/customer-\d+-[a-f0-9-]{36}\.webp$/.test(
      photoPath
    )
      ? `${baseURL}${photoPath}`
      : null;


  // ========================================
  // REFRESH CUSTOMER PROFILE
  // ========================================

  useFocusEffect(
    useCallback(() => {

      let active = true;

      setFailedPhoto(null);

      async function loadProfile() {

        try {

          const token =
            await SecureStore.getItemAsync("token");

          if (!active) return;

          setPhotoAuth(
            token
              ? {
                  userId: user?.id,
                  token,
                }
              : null
          );

          if (token) {

            await refreshUser();

          }

        } catch (err) {

          console.error(
            "Profile refresh failed:",
            err.message
          );

        }

      }

      loadProfile();

      return () => {

        active = false;

      };

    }, [user?.id, refreshUser])
  );


  // ========================================
  // AUTHENTICATED PROFILE PHOTO SOURCE
  // ========================================

  const photoSource =
    photoUrl &&
    photoAuth?.userId === user?.id &&
    photoAuth?.token

      ? {
          uri: photoUrl,
          headers: {
            Authorization: `Bearer ${photoAuth.token}`,
          },
        }

      : null;


  // ========================================
  // FETCH USER TICKETS
  // ========================================

  const fetchTickets = useCallback(async (signal) => {

    try {

      setError("");

      const response = await api.get(
        "/mobile/tickets",
        { signal }
      );

      if (!signal?.aborted) {

        setTickets(response.data.incidents || []);

        setHasLoaded(true);

      }

    } catch (err) {

      if (signal?.aborted) return;

      const errorMessage =
        err.response?.data?.error?.message ||
        err.message ||
        "Failed to fetch tickets.";

      setError(errorMessage);

    } finally {

      if (!signal?.aborted) {

        setLoading(false);

        setRefreshing(false);

      }

    }

  }, []);


  // ========================================
  // FETCH WHEN HOME SCREEN OPENS
  // ========================================

  useFocusEffect(
    useCallback(() => {

      const controller = new AbortController();

      fetchTickets(controller.signal);

      return () => {

        controller.abort();

      };

    }, [fetchTickets])
  );


  // ========================================
  // PULL TO REFRESH
  // ========================================

  async function handleRefresh() {

    setRefreshing(true);

    setFailedPhoto(null);

    await Promise.allSettled([
      fetchTickets(),
      refreshUser(),
    ]);

  }


  // ========================================
  // CALCULATE TICKET COUNTS
  // ========================================

  const totalTickets = tickets.length;

  const activeTickets = tickets.filter(
    (ticket) => ticket.status !== "resolved"
  ).length;

  const resolvedTickets = tickets.filter(
    (ticket) => ticket.status === "resolved"
  ).length;

  const resolutionPercentage =
    totalTickets > 0
      ? Math.round(
          (resolvedTickets / totalTickets) * 100
        )
      : 0;


  // ========================================
  // CUSTOMER INFORMATION
  // ========================================

  const customerName =
    user?.name?.trim() || "User";

  const firstName = customerName.split(" ")[0];

  const avatarLetter = customerName
    .charAt(0)
    .toUpperCase();

  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
        ? "Good afternoon"
        : "Good evening";


  // ========================================
  // OPEN PROFILE
  // ========================================

  function handleOpenProfile() {

    navigation.navigate("Profile");

  }


  // ========================================
  // LOGOUT FUNCTION
  // ========================================

  async function handleLogout() {

    if (loggingOut) return;

    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",

          onPress: async () => {

            try {

              setLoggingOut(true);

              await logout();

              setPhotoAuth(null);

            } catch (err) {

              Alert.alert(
                "Logout Failed",
                err.message || "Please try again."
              );

            } finally {

              setLoggingOut(false);

            }

          },
        },
      ]
    );

  }


  // ========================================
  // HOME SCREEN UI
  // ========================================

  return (

    <View style={styles.root}>

      <StatusBar
        barStyle="light-content"
        backgroundColor="#080b19"
      />


      {/* AURORA BACKGROUND */}

      <LinearGradient
        colors={[
          "#080b19",
          "#11152a",
          "#0b1525",
        ]}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <View
        pointerEvents="none"
        style={styles.purpleAurora}
      >

        <LinearGradient
          colors={[
            "rgba(139,92,246,0.32)",
            "rgba(109,40,217,0.10)",
            "transparent",
          ]}
          style={styles.auroraGradient}
        />

      </View>

      <View
        pointerEvents="none"
        style={styles.cyanAurora}
      >

        <LinearGradient
          colors={[
            "transparent",
            "rgba(6,182,212,0.10)",
            "rgba(6,182,212,0.23)",
          ]}
          style={styles.auroraGradient}
        />

      </View>


      <SafeAreaView style={styles.safeArea}>

        {/* FLOATING GLASS HEADER */}

        <View style={styles.headerWrapper}>

          <BlurView
            intensity={Platform.OS === "ios" ? 30 : 0}
            tint="dark"
            style={styles.header}
          >

            <View style={styles.brand}>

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
                  size={27}
                  color="#ffffff"
                />

              </LinearGradient>

              <View style={styles.brandInfo}>

                <Text
                  style={styles.brandName}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  PulseBoard
                </Text>

                <Text
                  style={styles.brandSubtitle}
                  numberOfLines={1}
                >
                  CUSTOMER SUPPORT
                </Text>

              </View>

            </View>


            {/* HEADER ACTIONS */}

            <View style={styles.headerActions}>

              {/* PROFILE ICON */}

              <TouchableOpacity
                onPress={handleOpenProfile}
                style={styles.headerProfile}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="My Profile"
              >

                <Ionicons
                  name="person-circle-outline"
                  size={25}
                  color="#c4b5fd"
                />

              </TouchableOpacity>


              {/* LOGOUT ICON */}

              <Button
                onPress={handleLogout}
                disabled={loggingOut}
                loading={loggingOut}
                spinnerOnly
                indicatorColor="#fda4af"
                style={styles.headerLogout}
                accessibilityLabel="Logout"
                activeOpacity={0.7}
              >

                <Ionicons
                  name="log-out-outline"
                  size={23}
                  color="#fda4af"
                />

              </Button>

            </View>

          </BlurView>

        </View>


        {/* MAIN SCROLL VIEW */}

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={["#8b5cf6"]}
              tintColor="#c4b5fd"
              progressBackgroundColor="#172036"
            />
          }
        >

          <View style={styles.content}>

            {/* PAGE HEADING */}

            <View style={styles.pageHeading}>

              <View style={styles.portalBadge}>

                <View style={styles.portalDot} />

                <Text style={styles.sectionLabel}>
                  CUSTOMER PORTAL
                </Text>

              </View>

              <Text style={styles.pageTitle}>
                Dashboard
              </Text>

              <Text style={styles.pageDescription}>
                Manage your service requests and
                support tickets.
              </Text>

            </View>


            {/* CUSTOMER PROFILE CARD */}

            <View style={styles.profileCard}>

              <LinearGradient
                colors={[
                  "rgba(139,92,246,0.22)",
                  "rgba(79,70,229,0.09)",
                  "rgba(34,211,238,0.07)",
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFillObject}
              />

              <View
                pointerEvents="none"
                style={styles.profileRingOne}
              />

              <View
                pointerEvents="none"
                style={styles.profileRingTwo}
              />


              <View style={styles.profileTop}>

                <View style={styles.profileGreeting}>

                  <Text style={styles.welcomeLabel}>
                    {greeting},
                  </Text>

                  <Text style={styles.welcomeName}>
                    {firstName}!
                  </Text>

                  <Text style={styles.welcomeDescription}>
                    Welcome to your support workspace.
                  </Text>

                </View>


                {/* ==================================
                    CLICKABLE PROFILE PHOTO - NEW
                    ================================== */}

                <TouchableOpacity
                  style={styles.avatarOuter}
                  onPress={handleOpenProfile}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel="Open My Profile"
                >

                  {photoSource && failedPhoto !== photoUrl ? (

                    <Image
                      key={photoUrl}
                      source={photoSource}
                      style={styles.profilePhoto}
                      resizeMode="cover"
                      onError={() =>
                        setFailedPhoto(photoUrl)
                      }
                    />

                  ) : (

                    <LinearGradient
                      colors={[
                        "#a78bfa",
                        "#7c3aed",
                        "#4f46e5",
                      ]}
                      style={styles.avatar}
                    >

                      <Text style={styles.avatarText}>
                        {avatarLetter}
                      </Text>

                    </LinearGradient>

                  )}


                  {/* PROFILE ICON BADGE */}

                  <View style={styles.avatarProfileIcon}>

                    <Ionicons
                      name="person-outline"
                      size={12}
                      color="#ffffff"
                    />

                  </View>

                </TouchableOpacity>

              </View>


              <View style={styles.profileDivider} />


              {/* CUSTOMER NAME AND EMAIL */}

              <View style={styles.profileRow}>

                <View style={styles.profileIcon}>

                  <Ionicons
                    name="person-outline"
                    size={21}
                    color="#c4b5fd"
                  />

                </View>

                <View style={styles.profileInfo}>

                  <Text style={styles.userName}>
                    {customerName}
                  </Text>

                  <Text
                    style={styles.userEmail}
                    numberOfLines={2}
                  >
                    {user?.email}
                  </Text>

                </View>

              </View>


              {/* ACCOUNT TYPE */}

              <View style={styles.accountRow}>

                <Text style={styles.accountLabel}>
                  Account Type
                </Text>

                <View style={styles.roleBadge}>

                  <Ionicons
                    name="person-circle-outline"
                    size={15}
                    color="#c4b5fd"
                  />

                  <Text style={styles.roleText}>
                    Customer Account
                  </Text>

                </View>

              </View>


              {/* VIEW PROFILE BUTTON */}

              <TouchableOpacity
                style={styles.viewProfileButton}
                onPress={handleOpenProfile}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="View Profile"
              >

                <Ionicons
                  name="person-outline"
                  size={19}
                  color="#c4b5fd"
                />

                <Text style={styles.viewProfileText}>
                  View Profile
                </Text>

                <Ionicons
                  name="chevron-forward"
                  size={19}
                  color="#c4b5fd"
                />

              </TouchableOpacity>

            </View>


            {/* TICKET OVERVIEW HEADER */}

            <View style={styles.sectionHeader}>

              <View style={styles.sectionHeadingText}>

                <Text style={styles.sectionTitle}>
                  Ticket Overview
                </Text>

                <Text style={styles.sectionDescription}>
                  Your support activity
                </Text>

              </View>

              <Button
                onPress={handleRefresh}
                disabled={loading || refreshing}
                loading={refreshing}
                spinnerOnly
                indicatorColor="#c4b5fd"
                style={[
                  styles.refreshButton,
                  (loading || refreshing) &&
                    styles.disabledButton,
                ]}
                accessibilityLabel="Refresh tickets"
              >

                <Ionicons
                  name="refresh-outline"
                  size={18}
                  color="#c4b5fd"
                />

                <Text style={styles.refreshText}>
                  Refresh
                </Text>

              </Button>

            </View>


            {/* ERROR MESSAGE */}

            <ErrorMessage
              message={error}
              title="Unable to load tickets"
              onRetry={handleRefresh}
              retryText="Try Again"
              disabled={refreshing}
              style={styles.errorBox}
              titleStyle={styles.errorHeading}
              textStyle={styles.errorText}
              retryStyle={styles.retryText}
            />


            {/* TICKET STATISTICS */}

            {loading ? (

              <Loader
                message="Loading tickets..."
                color="#a78bfa"
                size="large"
                containerStyle={styles.loadingBox}
                textStyle={styles.loadingText}
              />

            ) : hasLoaded ? (

              <>

                <View style={styles.statisticsGrid}>

                  <StatCard
                    title="Total Tickets"
                    value={totalTickets}
                    icon="ticket-outline"
                    color="#c4b5fd"
                    tint="rgba(139,92,246,0.12)"
                  />

                  <StatCard
                    title="Active Tickets"
                    value={activeTickets}
                    icon="time-outline"
                    color="#fbbf24"
                    tint="rgba(245,158,11,0.10)"
                  />

                  <StatCard
                    title="Resolved"
                    value={resolvedTickets}
                    icon="checkmark-circle-outline"
                    color="#4ade80"
                    tint="rgba(34,197,94,0.10)"
                  />

                </View>


                {/* RESOLUTION PROGRESS CARD */}

                {totalTickets > 0 && (

                  <View style={styles.resolutionCard}>

                    <LinearGradient
                      colors={[
                        "rgba(34,197,94,0.07)",
                        "rgba(255,255,255,0.025)",
                      ]}
                      style={StyleSheet.absoluteFillObject}
                    />

                    <View style={styles.resolutionHeader}>

                      <View style={styles.resolutionIcon}>

                        <Ionicons
                          name="analytics-outline"
                          size={21}
                          color="#4ade80"
                        />

                      </View>

                      <View style={styles.resolutionHeaderText}>

                        <Text style={styles.resolutionTitle}>
                          Resolution Progress
                        </Text>

                        <Text style={styles.resolutionSubtitle}>
                          Track your ticket completion
                        </Text>

                      </View>

                    </View>


                    <View style={styles.resolutionBody}>

                      <ResolutionRing
                        percentage={resolutionPercentage}
                      />

                      <View style={styles.resolutionDetails}>

                        <Text style={styles.resolutionCount}>
                          {resolvedTickets} of {totalTickets}
                        </Text>

                        <Text style={styles.resolutionCaption}>
                          Tickets resolved
                        </Text>


                        <View style={styles.resolutionLegend}>

                          <View
                            style={[
                              styles.legendDot,
                              {
                                backgroundColor: "#4ade80",
                              },
                            ]}
                          />

                          <Text style={styles.legendText}>
                            Resolved: {resolvedTickets}
                          </Text>

                        </View>


                        <View style={styles.resolutionLegend}>

                          <View
                            style={[
                              styles.legendDot,
                              {
                                backgroundColor: "#fbbf24",
                              },
                            ]}
                          />

                          <Text style={styles.legendText}>
                            Active: {activeTickets}
                          </Text>

                        </View>

                      </View>

                    </View>


                    {/* LINEAR PROGRESS */}

                    <View style={styles.progressTrack}>

                      <LinearGradient
                        colors={[
                          "#16a34a",
                          "#4ade80",
                          "#86efac",
                        ]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[
                          styles.progressFill,
                          {
                            width: `${resolutionPercentage}%`,
                          },
                        ]}
                      />

                    </View>

                    <Text style={styles.progressDescription}>

                      {activeTickets === 0

                        ? "All your submitted tickets are resolved."

                        : `${activeTickets} ticket${activeTickets === 1 ? "" : "s"} awaiting resolution.`}

                    </Text>

                  </View>

                )}


                {/* EMPTY STATE */}

                {totalTickets === 0 && (

                  <EmptyState
                    title="No tickets yet"
                    message="Generate your first ticket to report a service issue."
                    icon="✦"
                    style={styles.emptyBox}
                    iconStyle={styles.emptyIcon}
                    iconTextStyle={styles.emptyIconText}
                    titleStyle={styles.emptyTitle}
                    messageStyle={styles.emptyText}
                  />

                )}

              </>

            ) : null}


            {/* QUICK ACTIONS */}

            <View style={styles.actionsHeader}>

              <Text style={styles.sectionTitle}>
                Quick Actions
              </Text>

              <Text style={styles.sectionDescription}>
                What would you like to do?
              </Text>

            </View>


            {/* GENERATE TICKET */}

            <View style={styles.primaryActionWrapper}>

              <LinearGradient
                colors={[
                  "#7c3aed",
                  "#6366f1",
                  "#4338ca",
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryActionGradient}
              >

                <View
                  pointerEvents="none"
                  style={styles.actionRingOne}
                />

                <View
                  pointerEvents="none"
                  style={styles.actionRingTwo}
                />

                <Button
                  style={styles.primaryAction}
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate("CreateTicket")
                  }
                  accessibilityLabel="Generate Ticket"
                >

                  <View style={styles.primaryActionTop}>

                    <View style={styles.primaryActionIcon}>

                      <Ionicons
                        name="add-circle-outline"
                        size={31}
                        color="#ffffff"
                      />

                    </View>

                    <View style={styles.primaryActionArrow}>

                      <Ionicons
                        name="arrow-up-outline"
                        size={22}
                        color="#ffffff"
                        style={styles.diagonalArrow}
                      />

                    </View>

                  </View>

                  <Text style={styles.actionEyebrow}>
                    NEW REQUEST
                  </Text>

                  <Text style={styles.primaryActionTitle}>
                    Generate Ticket
                  </Text>

                  <Text style={styles.primaryActionSubtitle}>
                    Report a service issue and get help
                    from a support engineer.
                  </Text>

                  <View style={styles.primaryActionFooter}>

                    <Text style={styles.primaryActionLink}>
                      Create a ticket
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={17}
                      color="#ffffff"
                    />

                  </View>

                </Button>

              </LinearGradient>

            </View>


            {/* MY TICKETS */}

            <Button
              style={styles.secondaryAction}
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate("MyTickets")
              }
              accessibilityLabel="My Tickets"
            >

              <View style={styles.secondaryActionIcon}>

                <Ionicons
                  name="layers-outline"
                  size={27}
                  color="#67e8f9"
                />

              </View>

              <View style={styles.actionContent}>

                <Text style={styles.secondaryActionTitle}>
                  My Tickets
                </Text>

                <Text style={styles.secondaryActionSubtitle}>
                  Track status and engineer replies
                </Text>

                {hasLoaded && (

                  <View style={styles.ticketCountBadge}>

                    <Text style={styles.ticketCountText}>
                      {totalTickets} submitted
                    </Text>

                  </View>

                )}

              </View>

              <View style={styles.secondaryArrowBox}>

                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color="#67e8f9"
                />

              </View>

            </Button>


            {/* SUPPORT PROCESS */}

            <View style={styles.supportPanel}>

              <View style={styles.supportHeader}>

                <View style={styles.supportHeaderIcon}>

                  <Ionicons
                    name="headset-outline"
                    size={24}
                    color="#c4b5fd"
                  />

                </View>

                <View style={styles.supportHeaderText}>

                  <Text style={styles.supportTitle}>
                    How support works
                  </Text>

                  <Text style={styles.supportSubtitle}>
                    Three simple steps to get help
                  </Text>

                </View>

              </View>


              {[
                {
                  number: "01",
                  icon: "create-outline",
                  title: "Submit a ticket",
                  description:
                    "Report the issue and select the affected service.",
                  color: "#c4b5fd",
                  background: "rgba(139,92,246,0.10)",
                },
                {
                  number: "02",
                  icon: "people-outline",
                  title: "Engineer assignment",
                  description:
                    "Your ticket will be assigned to an available engineer.",
                  color: "#67e8f9",
                  background: "rgba(34,211,238,0.08)",
                },
                {
                  number: "03",
                  icon: "checkmark-done-outline",
                  title: "Track resolution",
                  description:
                    "Follow engineer updates until your issue is resolved.",
                  color: "#4ade80",
                  background: "rgba(34,197,94,0.08)",
                },
              ].map((step, index) => (

                <View
                  key={step.number}
                  style={styles.supportRow}
                >

                  <View style={styles.timelineColumn}>

                    <View
                      style={[
                        styles.stepIcon,
                        {
                          backgroundColor: step.background,
                          borderColor: `${step.color}35`,
                        },
                      ]}
                    >

                      <Ionicons
                        name={step.icon}
                        size={22}
                        color={step.color}
                      />

                    </View>

                    {index < 2 && (

                      <View style={styles.timelineLine} />

                    )}

                  </View>


                  <View style={styles.supportStepContent}>

                    <Text
                      style={[
                        styles.stepNumber,
                        { color: step.color },
                      ]}
                    >
                      STEP {step.number}
                    </Text>

                    <Text style={styles.stepTitle}>
                      {step.title}
                    </Text>

                    <Text style={styles.supportText}>
                      {step.description}
                    </Text>

                  </View>

                </View>

              ))}

            </View>


            {/* LOGOUT BUTTON */}

            <Button
              title="Logout"
              onPress={handleLogout}
              disabled={loggingOut}
              loading={loggingOut}
              spinnerOnly
              indicatorColor="#fb7185"
              activeOpacity={0.8}
              style={[
                styles.logoutButton,
                loggingOut &&
                  styles.disabledButton,
              ]}
              textStyle={styles.logoutText}
            >

              <Ionicons
                name="log-out-outline"
                size={21}
                color="#fb7185"
              />

              <Text style={styles.logoutText}>
                Logout from account
              </Text>

            </Button>


            {/* APP FOOTER */}

            <View style={styles.footerContainer}>

              <View style={styles.footerBrand}>

                <Ionicons
                  name="pulse"
                  size={18}
                  color="#a78bfa"
                />

                <Text style={styles.footerBrandText}>
                  PulseBoard
                </Text>

              </View>

              <Text style={styles.footer}>
                Service Support Portal
              </Text>

              <Text style={styles.copyright}>
                © {new Date().getFullYear()} PulseBoard
              </Text>

            </View>

          </View>

        </ScrollView>

      </SafeAreaView>

    </View>

  );

}


// ==========================================
// COMPLETE STYLESHEET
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

  scrollView: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 24,
    paddingBottom: 30,
    alignItems: "center",
  },

  content: {
    width: "100%",
    maxWidth: 600,
  },


  // ========================================
  // AURORA BACKGROUND
  // ========================================

  purpleAurora: {
    position: "absolute",
    top: -100,
    right: -160,
    width: 420,
    height: 470,
    borderRadius: 240,
    overflow: "hidden",
  },

  cyanAurora: {
    position: "absolute",
    bottom: -120,
    left: -160,
    width: 420,
    height: 470,
    borderRadius: 240,
    overflow: "hidden",
  },

  auroraGradient: {
    flex: 1,
  },


  // ========================================
  // FLOATING HEADER
  // ========================================

  headerWrapper: {
    marginHorizontal: 14,
    marginTop: 8,
    borderRadius: 20,
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 5,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingVertical: 13,

    backgroundColor:
      Platform.OS === "ios"
        ? "rgba(21,27,48,0.65)"
        : "rgba(21,27,48,0.96)",

    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 20,
    overflow: "hidden",
    gap: 10,
  },

  brand: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  brandInfo: {
    flex: 1,
    minWidth: 0,
  },

  logo: {
    width: 45,
    height: 45,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
  },

  brandName: {
    color: "#f8fafc",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.5,
  },

  brandSubtitle: {
    color: "#a5b4fc",
    fontSize: 8,
    fontWeight: "600",
    letterSpacing: 1.4,
    marginTop: 5,
  },


  // ========================================
  // HEADER PROFILE ACTIONS
  // ========================================

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
  },

  headerProfile: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "rgba(139,92,246,0.12)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },

  headerLogout: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "rgba(244,63,94,0.08)",
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.20)",
    justifyContent: "center",
    alignItems: "center",
  },


  // ========================================
  // PAGE HEADING
  // ========================================

  pageHeading: {
    marginBottom: 22,
  },

  portalBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,
    backgroundColor: "rgba(139,92,246,0.09)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.20)",
    borderRadius: 20,
    marginBottom: 13,
  },

  portalDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#a78bfa",
  },

  sectionLabel: {
    color: "#c4b5fd",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.5,
  },

  pageTitle: {
    color: "#f8fafc",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1.2,
  },

  pageDescription: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 8,
  },


  // ========================================
  // CUSTOMER PROFILE
  // ========================================

  profileCard: {
    position: "relative",
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.25)",
    borderRadius: 24,
    padding: 20,
    marginBottom: 28,
    overflow: "hidden",
  },

  profileRingOne: {
    position: "absolute",
    top: -70,
    right: -65,
    width: 230,
    height: 230,
    borderRadius: 115,
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.12)",
  },

  profileRingTwo: {
    position: "absolute",
    top: -42,
    right: -37,
    width: 174,
    height: 174,
    borderRadius: 87,
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.09)",
  },

  profileTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  profileGreeting: {
    flex: 1,
    minWidth: 0,
  },

  welcomeLabel: {
    color: "#c4b5fd",
    fontSize: 13,
    fontWeight: "500",
  },

  welcomeName: {
    color: "#f8fafc",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.7,
    marginTop: 4,
  },

  welcomeDescription: {
    color: "#a5b4c9",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 7,
  },


  // ========================================
  // PROFILE AVATAR
  // ========================================

  avatarOuter: {
    position: "relative",
    padding: 5,
    borderRadius: 25,
    backgroundColor: "rgba(139,92,246,0.12)",
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.25)",
  },

  avatar: {
    width: 60,
    height: 60,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#ffffff",
    fontSize: 29,
    fontWeight: "800",
  },


  // ========================================
  // PROFILE PHOTO - NEW
  // ========================================

  profilePhoto: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: "#242044",
  },

  avatarProfileIcon: {
    position: "absolute",
    bottom: -3,
    right: -3,
    width: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: "#7c3aed",
    borderWidth: 2,
    borderColor: "#18152e",
    alignItems: "center",
    justifyContent: "center",
  },

  profileDivider: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.10)",
    marginVertical: 20,
  },

  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  profileIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: "rgba(139,92,246,0.10)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.20)",
    justifyContent: "center",
    alignItems: "center",
  },

  profileInfo: {
    flex: 1,
    minWidth: 0,
  },

  userName: {
    color: "#f1f5f9",
    fontSize: 15,
    fontWeight: "700",
  },

  userEmail: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 5,
  },

  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 20,
  },

  accountLabel: {
    color: "#94a3b8",
    fontSize: 12,
  },

  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: "rgba(139,92,246,0.12)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.22)",
    borderRadius: 20,
  },

  roleText: {
    color: "#c4b5fd",
    fontSize: 10,
    fontWeight: "700",
  },


  // ========================================
  // VIEW PROFILE BUTTON
  // ========================================

  viewProfileButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 48,
    marginTop: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 13,
    backgroundColor: "rgba(139,92,246,0.12)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.25)",
  },

  viewProfileText: {
    flex: 1,
    color: "#c4b5fd",
    fontSize: 13,
    fontWeight: "700",
  },


  // ========================================
  // SECTION HEADERS
  // ========================================

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 16,
  },

  sectionHeadingText: {
    flex: 1,
    minWidth: 0,
  },

  sectionTitle: {
    color: "#f1f5f9",
    fontSize: 21,
    fontWeight: "700",
    letterSpacing: -0.4,
  },

  sectionDescription: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },

  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 44,
    paddingHorizontal: 12,
    backgroundColor: "rgba(139,92,246,0.08)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.20)",
    borderRadius: 12,
  },

  refreshText: {
    color: "#c4b5fd",
    fontSize: 11,
    fontWeight: "700",
  },


  // ========================================
  // STATISTICS CARDS
  // ========================================

  statisticsGrid: {
    flexDirection: "row",
    gap: 9,
    marginBottom: 16,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 138,
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderRadius: 18,
    padding: 12,
    overflow: "hidden",
  },

  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 13,
  },

  statValue: {
    fontSize: 29,
    fontWeight: "800",
    letterSpacing: -0.7,
  },

  statLabel: {
    color: "#a5b4c9",
    fontSize: 10,
    fontWeight: "500",
    lineHeight: 16,
    marginTop: 7,
  },


  // ========================================
  // RESOLUTION CARD
  // ========================================

  resolutionCard: {
    position: "relative",
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderColor: "rgba(74,222,128,0.16)",
    borderRadius: 22,
    padding: 18,
    overflow: "hidden",
  },

  resolutionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  resolutionIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: "rgba(34,197,94,0.09)",
    borderWidth: 1,
    borderColor: "rgba(74,222,128,0.20)",
    justifyContent: "center",
    alignItems: "center",
  },

  resolutionHeaderText: {
    flex: 1,
    minWidth: 0,
  },

  resolutionTitle: {
    color: "#f1f5f9",
    fontSize: 15,
    fontWeight: "700",
  },

  resolutionSubtitle: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 4,
  },

  resolutionBody: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 14,
    marginVertical: 22,
  },


  // ========================================
  // CIRCULAR PROGRESS
  // ========================================

  ringContainer: {
    width: 130,
    height: 130,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },

  ringSegment: {
    position: "absolute",
    width: 4,
    height: 12,
    borderRadius: 2,
  },

  ringCenter: {
    width: 91,
    height: 91,
    borderRadius: 46,
    backgroundColor: "rgba(34,197,94,0.045)",
    justifyContent: "center",
    alignItems: "center",
  },

  ringPercentage: {
    color: "#86efac",
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -1,
  },

  ringLabel: {
    color: "#94a3b8",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginTop: 4,
  },

  resolutionDetails: {
    flex: 1,
    minWidth: 95,
  },

  resolutionCount: {
    color: "#f1f5f9",
    fontSize: 21,
    fontWeight: "800",
  },

  resolutionCaption: {
    color: "#94a3b8",
    fontSize: 11,
    marginTop: 5,
    marginBottom: 13,
  },

  resolutionLegend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 8,
  },

  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  legendText: {
    flex: 1,
    color: "#cbd5e1",
    fontSize: 11,
  },


  // ========================================
  // LINEAR PROGRESS
  // ========================================

  progressTrack: {
    height: 7,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
  },

  progressDescription: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 12,
  },


  // ========================================
  // QUICK ACTIONS
  // ========================================

  actionsHeader: {
    marginTop: 28,
    marginBottom: 16,
  },


  // ========================================
  // PRIMARY ACTION
  // ========================================

  primaryActionWrapper: {
    borderRadius: 23,
    marginBottom: 14,
    shadowColor: "#7c3aed",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 6,
  },

  primaryActionGradient: {
    borderRadius: 23,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(196,181,253,0.30)",
  },

  primaryAction: {
    padding: 20,
  },

  actionRingOne: {
    position: "absolute",
    right: -80,
    bottom: -80,
    width: 270,
    height: 270,
    borderRadius: 135,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },

  actionRingTwo: {
    position: "absolute",
    right: -45,
    bottom: -45,
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },

  primaryActionTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  primaryActionIcon: {
    width: 54,
    height: 54,
    borderRadius: 17,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },

  primaryActionArrow: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    justifyContent: "center",
    alignItems: "center",
  },

  diagonalArrow: {
    transform: [{ rotate: "45deg" }],
  },

  actionEyebrow: {
    color: "#ddd6fe",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.8,
    marginBottom: 8,
  },

  primaryActionTitle: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.6,
  },

  primaryActionSubtitle: {
    color: "#ede9fe",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 9,
    maxWidth: 260,
  },

  primaryActionFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.17)",
  },

  primaryActionLink: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },


  // ========================================
  // SECONDARY ACTION
  // ========================================

  secondaryAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 17,
    backgroundColor: "rgba(34,211,238,0.045)",
    borderWidth: 1,
    borderColor: "rgba(34,211,238,0.17)",
    borderRadius: 20,
  },

  secondaryActionIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    backgroundColor: "rgba(34,211,238,0.10)",
    borderWidth: 1,
    borderColor: "rgba(34,211,238,0.20)",
    justifyContent: "center",
    alignItems: "center",
  },

  actionContent: {
    flex: 1,
    minWidth: 0,
  },

  secondaryActionTitle: {
    color: "#f1f5f9",
    fontSize: 17,
    fontWeight: "700",
  },

  secondaryActionSubtitle: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 5,
  },

  ticketCountBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginTop: 9,
    backgroundColor: "rgba(34,211,238,0.08)",
    borderRadius: 6,
  },

  ticketCountText: {
    color: "#67e8f9",
    fontSize: 10,
    fontWeight: "600",
  },

  secondaryArrowBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "rgba(34,211,238,0.06)",
    justifyContent: "center",
    alignItems: "center",
  },


  // ========================================
  // SUPPORT PROCESS
  // ========================================

  supportPanel: {
    marginTop: 26,
    padding: 19,
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.10)",
    borderRadius: 22,
  },

  supportHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 25,
  },

  supportHeaderIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "rgba(139,92,246,0.10)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.20)",
    alignItems: "center",
    justifyContent: "center",
  },

  supportHeaderText: {
    flex: 1,
    minWidth: 0,
  },

  supportTitle: {
    color: "#f1f5f9",
    fontSize: 17,
    fontWeight: "700",
  },

  supportSubtitle: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 5,
  },

  supportRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 14,
  },

  timelineColumn: {
    width: 43,
    alignItems: "center",
  },

  stepIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  timelineLine: {
    width: 1,
    flex: 1,
    minHeight: 25,
    backgroundColor: "rgba(167,139,250,0.20)",
    marginVertical: 5,
  },

  supportStepContent: {
    flex: 1,
    minWidth: 0,
    paddingBottom: 24,
  },

  stepNumber: {
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
    marginBottom: 5,
  },

  stepTitle: {
    color: "#f1f5f9",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 5,
  },

  supportText: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 19,
  },


  // ========================================
  // LOADING STATE
  // ========================================

  loadingBox: {
    minHeight: 160,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.035)",
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.12)",
    borderRadius: 20,
    padding: 20,
  },

  loadingText: {
    color: "#94a3b8",
    fontSize: 13,
    marginTop: 12,
  },


  // ========================================
  // ERROR STATE
  // ========================================

  errorBox: {
    backgroundColor: "rgba(244,63,94,0.08)",
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.20)",
    borderRadius: 15,
    padding: 16,
    marginBottom: 16,
  },

  errorHeading: {
    color: "#fda4af",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6,
  },

  errorText: {
    color: "#fda4af",
    fontSize: 12,
    lineHeight: 20,
  },

  retryText: {
    color: "#c4b5fd",
    fontSize: 13,
    fontWeight: "700",
    marginTop: 10,
  },


  // ========================================
  // EMPTY STATE
  // ========================================

  emptyBox: {
    alignItems: "center",
    justifyContent: "center",
    padding: 25,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(167,139,250,0.15)",
    backgroundColor: "rgba(255,255,255,0.035)",
  },

  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(139,92,246,0.12)",
    marginBottom: 14,
  },

  emptyIconText: {
    color: "#c4b5fd",
    fontSize: 28,
  },

  emptyTitle: {
    color: "#f1f5f9",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },

  emptyText: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 8,
  },


  // ========================================
  // LOGOUT BUTTON
  // ========================================

  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 54,
    borderRadius: 15,
    backgroundColor: "rgba(244,63,94,0.06)",
    borderWidth: 1,
    borderColor: "rgba(244,63,94,0.20)",
    marginTop: 25,
  },

  logoutText: {
    color: "#fb7185",
    fontSize: 14,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.45,
  },


  // ========================================
  // APP FOOTER
  // ========================================

  footerContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 32,
    paddingBottom: 10,
  },

  footerBrand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },

  footerBrandText: {
    color: "#c4b5fd",
    fontSize: 15,
    fontWeight: "800",
  },

  footer: {
    color: "#94a3b8",
    fontSize: 11,
    marginTop: 8,
    textAlign: "center",
  },

  copyright: {
    color: "#64748b",
    fontSize: 10,
    marginTop: 8,
    textAlign: "center",
  },

});
