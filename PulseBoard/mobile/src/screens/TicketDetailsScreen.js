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
  RefreshControl,
  StatusBar,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  useFocusEffect,
} from "@react-navigation/native";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

import api from "../api/axios";

// Reusable Components

import Button from "../components/Button";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import TicketBadge from "../components/TicketBadge";


// ==========================================
// TICKET STATUS COLORS
// ==========================================

const statusColors = {
  investigating: {
    color: "#fbbf24",
    background: "rgba(251,191,36,0.12)",
  },

  identified: {
    color: "#60a5fa",
    background: "rgba(96,165,250,0.12)",
  },

  monitoring: {
    color: "#c4b5fd",
    background: "rgba(167,139,250,0.12)",
  },

  resolved: {
    color: "#4ade80",
    background: "rgba(74,222,128,0.12)",
  },
};


// Severity Colors

const severityColors = {
  minor: {
    color: "#4ade80",
    background: "rgba(74,222,128,0.12)",
  },

  major: {
    color: "#fbbf24",
    background: "rgba(251,191,36,0.12)",
  },

  critical: {
    color: "#fb7185",
    background: "rgba(251,113,133,0.12)",
  },
};


// Assignment Colors

const assignmentColors = {
  pending: {
    color: "#fbbf24",
    background: "rgba(251,191,36,0.12)",
  },

  assigned: {
    color: "#60a5fa",
    background: "rgba(96,165,250,0.12)",
  },

  completed: {
    color: "#4ade80",
    background: "rgba(74,222,128,0.12)",
  },
};


const defaultColors = {
  color: "#94a3b8",
  background: "rgba(148,163,184,0.12)",
};


// ==========================================
// TICKET PROGRESS STEPS
// ==========================================

const progressSteps = [
  "investigating",
  "identified",
  "monitoring",
  "resolved",
];


const progressDescriptions = {
  investigating:
    "The reported issue is being reviewed.",

  identified:
    "The cause of the issue has been identified.",

  monitoring:
    "The applied fix is being monitored.",

  resolved:
    "The reported issue has been resolved.",
};


const progressIcons = {
  investigating: "search-outline",
  identified: "bulb-outline",
  monitoring: "analytics-outline",
  resolved: "checkmark-done-outline",
};


// ==========================================
// FORMAT DATE
// ==========================================

function formatDate(value) {

  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

}


// ==========================================
// AURORA BACKGROUND
// ==========================================

function AuroraBackground({ children }) {

  return (

    <View style={styles.root}>

      <StatusBar
        barStyle="light-content"
        backgroundColor="#080b19"
      />

      <LinearGradient
        colors={[
          "#080b19",
          "#15152c",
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
            "rgba(139,92,246,0.28)",
            "rgba(139,92,246,0.06)",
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
            "rgba(6,182,212,0.07)",
            "rgba(6,182,212,0.18)",
          ]}
          style={styles.auroraGradient}
        />

      </View>

      <SafeAreaView
        style={styles.safeArea}
        edges={["left", "right", "bottom"]}
      >

        {children}

      </SafeAreaView>

    </View>

  );

}


// ==========================================
// SECTION HEADING
// ==========================================

function SectionHeading({
  icon,
  title,
  subtitle,
  children,
}) {

  return (

    <View style={styles.blockHeading}>

      <View style={styles.headingContent}>

        <View style={styles.sectionTitleRow}>

          <Ionicons
            name={icon}
            size={23}
            color="#a78bfa"
          />

          <Text style={styles.sectionTitle}>
            {title}
          </Text>

        </View>

        {subtitle ? (

          <Text style={styles.blockSubtitle}>
            {subtitle}
          </Text>

        ) : null}

      </View>

      {children}

    </View>

  );

}


// ==========================================
// INFORMATION NOTICE
// ==========================================

function Notice({
  icon,
  title,
  message,
  color,
}) {

  return (

    <View
      style={[
        styles.noticeBox,
        {
          backgroundColor: `${color}0D`,
          borderColor: `${color}30`,
          borderLeftColor: color,
        },
      ]}
    >

      <View
        style={[
          styles.noticeIcon,
          {
            backgroundColor: `${color}15`,
            borderColor: `${color}25`,
          },
        ]}
      >

        <Ionicons
          name={icon}
          size={23}
          color={color}
        />

      </View>

      <View style={styles.noticeContent}>

        <Text
          style={[
            styles.noticeTitle,
            { color },
          ]}
        >
          {title}
        </Text>

        <Text style={styles.noticeText}>
          {message}
        </Text>

      </View>

    </View>

  );

}


// ==========================================
// DATE INFORMATION ROW
// ==========================================

function DateRow({
  icon,
  label,
  value,
  resolved = false,
}) {

  return (

    <View style={styles.dateRow}>

      <View style={styles.dateLabelRow}>

        <Ionicons
          name={icon}
          size={17}
          color={resolved ? "#4ade80" : "#94a3b8"}
        />

        <Text style={styles.dateLabel}>
          {label}
        </Text>

      </View>

      <Text
        style={[
          styles.dateValue,
          resolved && styles.resolvedDate,
        ]}
      >
        {formatDate(value)}
      </Text>

    </View>

  );

}


// ==========================================
// RESET STATE WHEN TICKET ID CHANGES
// ==========================================

export default function TicketDetailsScreen({
  route,
  navigation,
}) {

  return (

    <TicketDetailsContent
      key={String(route.params?.id)}
      ticketId={route.params?.id}
      navigation={navigation}
    />

  );

}


// ==========================================
// TICKET DETAILS CONTENT
// ==========================================

function TicketDetailsContent({
  ticketId,
  navigation,
}) {

  // Ticket States

  const [ticket, setTicket] = useState(null);

  const [timeline, setTimeline] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");


  // API Request Reference

  const requestRef = useRef(null);


  // ==========================================
  // 1. FETCH TICKET DETAILS
  // ==========================================

  const fetchTicketDetails = useCallback(

    async (isRefresh = false) => {

      requestRef.current?.abort();


      // Validate Ticket ID

      if (
        !Number.isSafeInteger(Number(ticketId)) ||
        Number(ticketId) <= 0 ||
        Number(ticketId) > 2147483647
      ) {

        setError("Invalid ticket ID.");

        setTicket(null);

        setTimeline([]);

        setLoading(false);

        setRefreshing(false);

        return;

      }


      const controller = new AbortController();

      requestRef.current = controller;


      try {

        setError("");

        setRefreshing(isRefresh);

        setLoading(!isRefresh);


        // Fetch Ticket and Timeline

        const response = await api.get(

          `/mobile/tickets/${ticketId}`,

          {
            signal: controller.signal,
          }

        );


        if (controller.signal.aborted) return;


        setTicket(response.data.incident || null);

        setTimeline(
          response.data.timeline || []
        );


      } catch (err) {

        if (controller.signal.aborted) return;


        const status = err.response?.status;


        // Remove old data if access is denied

        if (
          status === 401 ||
          status === 403 ||
          status === 404
        ) {

          setTicket(null);

          setTimeline([]);

        }


        const errorMessage =
          err.response?.data?.error?.message ||
          err.message ||
          "Failed to fetch ticket details.";


        setError(errorMessage);


      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

          setRefreshing(false);

        }

      }

    },

    [ticketId]

  );


  // ==========================================
  // 2. FETCH WHEN SCREEN OPENS
  // ==========================================

  useFocusEffect(

    useCallback(() => {

      fetchTicketDetails();

      return () => {

        requestRef.current?.abort();

      };

    }, [fetchTicketDetails])

  );


  // ==========================================
  // 3. CALCULATE CURRENT PROGRESS
  // ==========================================

  const currentStep = progressSteps.indexOf(
    ticket?.status
  );


  const isResolved =
    ticket?.status === "resolved";


  const completedSteps = isResolved
    ? progressSteps.length
    : Math.max(0, currentStep);


  const progressPercentage = Math.round(
    (completedSteps / progressSteps.length) * 100
  );


  // ==========================================
  // 4. LOADING SCREEN
  // ==========================================

  if (loading) {

    return (

      <AuroraBackground>

        <View style={styles.loadingContainer}>

          <View style={styles.loadingPanel}>

            <View style={styles.loadingIcon}>

              <Ionicons
                name="ticket-outline"
                size={32}
                color="#c4b5fd"
              />

            </View>

            <Loader
              message="Loading ticket details..."
              size="large"
              color="#a78bfa"
              containerStyle={styles.loadingBox}
              textStyle={styles.loadingText}
            />

          </View>

        </View>

      </AuroraBackground>

    );

  }


  // ==========================================
  // 5. ERROR OR TICKET NOT FOUND
  // ==========================================

  if (!ticket) {

    return (

      <AuroraBackground>

        <ScrollView
          contentContainerStyle={styles.emptyContainer}
          showsVerticalScrollIndicator={false}
        >

          <View style={styles.emptyCard}>

            <View style={styles.emptyIcon}>

              <Ionicons
                name="alert-circle-outline"
                size={35}
                color="#fb7185"
              />

            </View>

            <Text style={styles.emptyTitle}>
              Unable to Load Ticket
            </Text>

            <Text style={styles.emptyText}>
              {error || "Ticket not found."}
            </Text>


            <LinearGradient
              colors={["#7c3aed", "#4f46e5"]}
              style={styles.primaryGradient}
            >

              <Button
                title="Try Again"
                style={styles.primaryButton}
                textStyle={styles.primaryButtonText}
                onPress={() => fetchTicketDetails()}
                disabled={refreshing}
              />

            </LinearGradient>


            <Button
              title="Go Back"
              style={styles.backButton}
              textStyle={styles.backButtonText}
              onPress={() => navigation.goBack()}
            />

          </View>

        </ScrollView>

      </AuroraBackground>

    );

  }


  const ticketTheme =
    statusColors[ticket.status] || defaultColors;


  // ==========================================
  // 6. TICKET DETAILS SCREEN UI
  // ==========================================

  return (

    <AuroraBackground>

      <ScrollView

        style={styles.scrollView}

        contentContainerStyle={styles.container}

        showsVerticalScrollIndicator={false}

        refreshControl={

          <RefreshControl
            refreshing={refreshing}

            onRefresh={() =>
              fetchTicketDetails(true)
            }

            colors={["#a78bfa", "#22d3ee"]}

            tintColor="#a78bfa"

            progressBackgroundColor="#1e1b36"
          />

        }

      >


        {/* =====================================
            SCREEN HEADING
        ===================================== */}

        <View style={styles.pageHeading}>

          <View style={styles.headingTop}>

            <View style={styles.portalBadge}>

              <View style={styles.portalDot} />

              <Text style={styles.sectionLabel}>
                CUSTOMER SUPPORT
              </Text>

            </View>


            <LinearGradient
              colors={["#8b5cf6", "#4f46e5"]}
              style={styles.headingIcon}
            >

              <Ionicons
                name="document-text-outline"
                size={27}
                color="#ffffff"
              />

            </LinearGradient>

          </View>


          <Text style={styles.heading}>
            Ticket Details
          </Text>

          <Text style={styles.subtitle}>
            Track your request and engineer updates.
          </Text>


          <View style={styles.headingActions}>

            <View style={styles.referenceBadge}>

              <Ionicons
                name="ticket-outline"
                size={17}
                color="#c4b5fd"
              />

              <Text style={styles.referenceText}>
                Ticket #{ticket.id}
              </Text>

            </View>


            <Button
              style={[
                styles.refreshButton,
                refreshing && styles.disabledButton,
              ]}
              onPress={() => fetchTicketDetails(true)}
              disabled={refreshing}
              activeOpacity={0.8}
            >

              <Ionicons
                name="refresh-outline"
                size={19}
                color="#c4b5fd"
              />

              <Text style={styles.refreshText}>
                {refreshing
                  ? "Refreshing..."
                  : "Refresh"}
              </Text>

            </Button>

          </View>

        </View>


        {/* =====================================
            ERROR MESSAGE
        ===================================== */}

        <ErrorMessage
          message={error}
          title="Unable to refresh ticket"
          description="Showing previously loaded information."
          onRetry={() => fetchTicketDetails(true)}
          retryText="Try Again"
          disabled={refreshing}
          style={styles.errorBox}
          titleStyle={styles.errorTitle}
          textStyle={styles.errorText}
          retryStyle={styles.retryText}
        />


        {/* =====================================
            CURRENT STATUS HERO CARD
        ===================================== */}

        <View
          style={[
            styles.statusHero,
            {
              borderColor: `${ticketTheme.color}35`,
            },
          ]}
        >

          <LinearGradient
            colors={[
              `${ticketTheme.color}18`,
              "rgba(255,255,255,0.015)",
            ]}
            style={StyleSheet.absoluteFillObject}
          />


          <View style={styles.heroTop}>

            <View
              style={[
                styles.heroIcon,
                {
                  backgroundColor:
                    `${ticketTheme.color}15`,

                  borderColor:
                    `${ticketTheme.color}30`,
                },
              ]}
            >

              <Ionicons
                name={
                  progressIcons[ticket.status] ||
                  "help-circle-outline"
                }
                size={31}
                color={ticketTheme.color}
              />

            </View>


            <View style={styles.heroInfo}>

              <Text style={styles.heroLabel}>
                CURRENT STATUS
              </Text>

              <Text
                style={[
                  styles.heroStatus,
                  {
                    color: ticketTheme.color,
                  },
                ]}
              >
                {ticket.status || "Unknown"}
              </Text>

            </View>

          </View>


          <Text style={styles.heroDescription}>

            {
              progressDescriptions[ticket.status] ||
              "Current ticket status is unavailable."
            }

          </Text>


          <View style={styles.heroDivider} />


          <View style={styles.progressSummary}>

            <Text style={styles.progressSummaryLabel}>
              Completed stages
            </Text>

            <Text style={styles.progressPercentage}>
              {progressPercentage}%
            </Text>

          </View>


          <View
            style={styles.progressBarTrack}
            accessible
            accessibilityRole="progressbar"
            accessibilityValue={{
              min: 0,
              max: 100,
              now: progressPercentage,
            }}
          >

            <LinearGradient
              colors={[
                "#7c3aed",
                "#a78bfa",
                "#22d3ee",
              ]}

              start={{ x: 0, y: 0 }}

              end={{ x: 1, y: 0 }}

              style={[
                styles.progressBarFill,
                {
                  width: `${progressPercentage}%`,
                },
              ]}
            />

          </View>


          <Text style={styles.progressSummaryText}>
            {completedSteps} of {progressSteps.length}
            {" stages completed"}
          </Text>

        </View>


        {/* =====================================
            TICKET INFORMATION HEADING
        ===================================== */}

        <SectionHeading
          icon="information-circle-outline"
          title="Ticket Information"
          subtitle="Details of your submitted request."
        />


        {/* =====================================
            MAIN TICKET CARD
        ===================================== */}

        <View style={styles.card}>

          <LinearGradient
            colors={[
              "rgba(139,92,246,0.10)",
              "rgba(255,255,255,0.015)",
            ]}
            style={StyleSheet.absoluteFillObject}
          />


          <View style={styles.cardHeader}>

            <View style={styles.ticketReference}>

              <View
                style={[
                  styles.ticketIndicator,
                  {
                    backgroundColor:
                      ticketTheme.color,
                  },
                ]}
              />

              <Text style={styles.ticketId}>
                TICKET #{ticket.id}
              </Text>

            </View>


            <TicketBadge
              value={ticket.severity}
              colors={severityColors}
              style={styles.ticketBadge}
            />

          </View>


          <View style={styles.cardBody}>

            <Text style={styles.ticketTitle}>
              {ticket.title}
            </Text>


            <View style={styles.descriptionBox}>

              <View style={styles.descriptionHeading}>

                <Ionicons
                  name="chatbox-ellipses-outline"
                  size={18}
                  color="#a78bfa"
                />

                <Text style={styles.descriptionLabel}>
                  ISSUE DESCRIPTION
                </Text>

              </View>

              <Text style={styles.description}>
                {ticket.description}
              </Text>

            </View>


            {/* Service Information */}

            <View style={styles.detailRow}>

              <View style={styles.detailLabelRow}>

                <View style={styles.detailIcon}>

                  <Ionicons
                    name="server-outline"
                    size={19}
                    color="#c4b5fd"
                  />

                </View>

                <Text style={styles.detailLabel}>
                  Service
                </Text>

              </View>

              <Text style={styles.detailValue}>
                Service #{ticket.serviceId}
              </Text>

            </View>


            {/* Current Status */}

            <View style={styles.detailRow}>

              <View style={styles.detailLabelRow}>

                <View style={styles.detailIcon}>

                  <Ionicons
                    name="pulse-outline"
                    size={19}
                    color="#c4b5fd"
                  />

                </View>

                <Text style={styles.detailLabel}>
                  Current Status
                </Text>

              </View>

              <TicketBadge
                value={ticket.status}
                colors={statusColors}
                style={styles.ticketBadge}
              />

            </View>


            {/* Assignment Status */}

            <View style={styles.detailRow}>

              <View style={styles.detailLabelRow}>

                <View style={styles.detailIcon}>

                  <Ionicons
                    name="person-outline"
                    size={19}
                    color="#c4b5fd"
                  />

                </View>

                <Text style={styles.detailLabel}>
                  Assignment
                </Text>

              </View>

              <TicketBadge
                value={ticket.assignmentStatus}
                colors={assignmentColors}
                style={styles.ticketBadge}
              />

            </View>


            <View style={styles.divider} />


            {/* Ticket Activity */}

            <View style={styles.descriptionHeading}>

              <Ionicons
                name="calendar-outline"
                size={18}
                color="#a78bfa"
              />

              <Text style={styles.descriptionLabel}>
                TICKET ACTIVITY
              </Text>

            </View>


            <DateRow
              icon="calendar-outline"
              label="Created At"
              value={ticket.createdAt}
            />

            <DateRow
              icon="time-outline"
              label="Last Updated"
              value={ticket.updatedAt}
            />


            {ticket.resolvedAt ? (

              <DateRow
                icon="checkmark-circle-outline"
                label="Resolved At"
                value={ticket.resolvedAt}
                resolved
              />

            ) : null}

          </View>

        </View>


        {/* =====================================
            PENDING ASSIGNMENT INFORMATION
        ===================================== */}

        {ticket.assignmentStatus === "pending" &&
          !isResolved ? (

          <Notice
            icon="hourglass-outline"
            title="Waiting for Engineer"
            message="Your ticket is waiting for an available engineer. It will be assigned automatically."
            color="#fbbf24"
          />

        ) : null}


        {/* =====================================
            ASSIGNED ENGINEER INFORMATION
        ===================================== */}

        {ticket.assignmentStatus === "assigned" &&
          !isResolved ? (

          <Notice
            icon="person-circle-outline"
            title="Engineer Assigned"
            message="An engineer has been assigned to your ticket. You can track their updates in the timeline below."
            color="#60a5fa"
          />

        ) : null}


        {/* =====================================
            RESOLVED TICKET INFORMATION
        ===================================== */}

        {isResolved ? (

          <Notice
            icon="checkmark-done-circle-outline"
            title="Ticket Resolved"
            message="Your ticket has been successfully resolved."
            color="#4ade80"
          />

        ) : null}


        {/* =====================================
            TICKET PROGRESS HEADING
        ===================================== */}

        <SectionHeading
          icon="git-branch-outline"
          title="Ticket Progress"
          subtitle="Follow the stages of your request."
        />


        {/* =====================================
            VERTICAL TICKET PROGRESS
        ===================================== */}

        <View style={styles.progressCard}>

          {progressSteps.map((step, index) => {

            const isCompleted =
              index < currentStep ||
              (isResolved && index === currentStep);

            const isCurrent =
              index === currentStep;

            const isReached =
              isCompleted || isCurrent;

            const isLast =
              index === progressSteps.length - 1;


            const stepColor = isCompleted
              ? "#4ade80"
              : isCurrent
                ? "#a78bfa"
                : "#64748b";


            return (

              <View
                key={step}
                style={styles.progressItem}
              >

                {/* Progress Track */}

                <View style={styles.progressTrack}>

                  <View
                    style={[
                      styles.stepCircle,
                      {
                        backgroundColor:
                          `${stepColor}15`,

                        borderColor:
                          `${stepColor}50`,
                      },
                    ]}
                  >

                    <Ionicons
                      name={
                        isCompleted
                          ? "checkmark"
                          : progressIcons[step]
                      }
                      size={21}
                      color={stepColor}
                    />

                  </View>


                  {!isLast ? (

                    <View
                      style={[
                        styles.progressLine,

                        index < currentStep &&
                          styles.activeLine,
                      ]}
                    />

                  ) : null}

                </View>


                {/* Progress Content */}

                <View
                  style={[
                    styles.progressContent,

                    !isLast &&
                      styles.progressSpacing,
                  ]}
                >

                  <View
                    style={[
                      styles.stepPanel,

                      isCurrent &&
                        !isResolved &&
                        styles.currentStepPanel,
                    ]}
                  >

                    <View style={styles.progressTitleRow}>

                      <Text
                        style={[
                          styles.stepLabel,

                          isReached &&
                            styles.activeStepLabel,
                        ]}
                      >
                        {step}
                      </Text>


                      <View
                        style={[
                          styles.stepStateBadge,
                          {
                            backgroundColor:
                              `${stepColor}12`,
                          },
                        ]}
                      >

                        <Text
                          style={[
                            styles.stepState,
                            {
                              color: stepColor,
                            },
                          ]}
                        >

                          {isCompleted
                            ? "Completed"
                            : isCurrent
                              ? "In progress"
                              : "Pending"}

                        </Text>

                      </View>

                    </View>


                    <Text style={styles.stepDescription}>

                      {isReached
                        ? progressDescriptions[step]
                        : "This stage has not started yet."}

                    </Text>

                  </View>

                </View>

              </View>

            );

          })}

        </View>


        {/* =====================================
            TIMELINE HEADING
        ===================================== */}

        <SectionHeading
          icon="chatbubbles-outline"
          title="Ticket Timeline"
          subtitle="Activity and engineer replies."
        >

          <View style={styles.updateCountBox}>

            <Ionicons
              name="chatbox-outline"
              size={15}
              color="#c4b5fd"
            />

            <Text style={styles.updateCount}>
              {timeline.length} Updates
            </Text>

          </View>

        </SectionHeading>


        {/* =====================================
            ENGINEER UPDATE TIMELINE
        ===================================== */}

        {timeline.length === 0 ? (

          <View style={styles.timelineCard}>

            <View style={styles.noUpdatesIcon}>

              <Ionicons
                name="chatbubbles-outline"
                size={30}
                color="#a78bfa"
              />

            </View>

            <Text style={styles.noUpdatesTitle}>
              No updates yet
            </Text>

            <Text style={styles.noUpdatesText}>
              Ticket updates will appear here
              when they become available.
            </Text>

          </View>

        ) : (

          <View style={styles.timelineCard}>

            {timeline.map((update, index) => {

              const theme =
                statusColors[update.status] ||
                defaultColors;

              const isLast =
                index === timeline.length - 1;

              const isSystem =
                index === 0 &&
                update.message ===
                  "Ticket submitted successfully.";


              return (

                <View
                  key={String(update.id)}
                  style={styles.timelineItem}
                >

                  {/* Timeline Track */}

                  <View style={styles.timelineTrack}>

                    <View
                      style={[
                        styles.timelineDot,
                        {
                          backgroundColor:
                            `${theme.color}15`,

                          borderColor:
                            `${theme.color}50`,
                        },
                      ]}
                    >

                      <View
                        style={[
                          styles.timelineInnerDot,
                          {
                            backgroundColor:
                              theme.color,
                          },
                        ]}
                      />

                    </View>


                    {!isLast ? (

                      <View style={styles.timelineLine} />

                    ) : null}

                  </View>


                  {/* Timeline Content */}

                  <View
                    style={[
                      styles.timelineContent,

                      !isLast &&
                        styles.timelineSpacing,
                    ]}
                  >

                    <View style={styles.timelineUpdateCard}>

                      <View style={styles.timelineTop}>

                        <View style={styles.authorRow}>

                          <View style={styles.authorIcon}>

                            <Ionicons
                              name={
                                isSystem
                                  ? "hardware-chip-outline"
                                  : "person-outline"
                              }
                              size={17}
                              color="#c4b5fd"
                            />

                          </View>

                          <Text style={styles.timelineAuthor}>

                            {isSystem
                              ? "System"
                              : "Engineer Update"}

                          </Text>

                        </View>


                        <TicketBadge
                          value={update.status}
                          colors={statusColors}
                          style={styles.ticketBadge}
                        />

                      </View>


                      <View style={styles.timelineDateRow}>

                        <Ionicons
                          name="time-outline"
                          size={14}
                          color="#94a3b8"
                        />

                        <Text style={styles.timelineDate}>
                          {formatDate(update.createdAt)}
                        </Text>

                      </View>


                      <View style={styles.messageBox}>

                        <Text style={styles.messageText}>

                          {update.message ||
                            "No message available."}

                        </Text>

                      </View>

                    </View>

                  </View>

                </View>

              );

            })}

          </View>

        )}


        {/* =====================================
            READ-ONLY INFORMATION
        ===================================== */}

        <View style={styles.readOnlyBox}>

          <View style={styles.readOnlyHeader}>

            <View style={styles.readOnlyTitleRow}>

              <Ionicons
                name="shield-checkmark-outline"
                size={22}
                color="#67e8f9"
              />

              <Text style={styles.readOnlyTitle}>
                Ticket Tracking
              </Text>

            </View>


            <View style={styles.readOnlyBadge}>

              <Ionicons
                name="lock-closed-outline"
                size={12}
                color="#67e8f9"
              />

              <Text style={styles.readOnlyBadgeText}>
                READ ONLY
              </Text>

            </View>

          </View>


          <Text style={styles.readOnlyText}>
            Only the assigned engineer can
            update or resolve your ticket.
            Pull down to refresh and view the
            latest updates.
          </Text>

        </View>


        {/* =====================================
            VIEW ALL TICKETS BUTTON
        ===================================== */}

        <LinearGradient

          colors={[
            "#7c3aed",
            "#6366f1",
            "#4f46e5",
          ]}

          start={{ x: 0, y: 0 }}

          end={{ x: 1, y: 1 }}

          style={styles.primaryGradient}

        >

          <Button

            style={styles.primaryButton}

            onPress={() =>
              navigation.navigate("MyTickets")
            }

            activeOpacity={0.8}

            accessibilityLabel="View all my tickets"

          >

            <Ionicons
              name="arrow-back-outline"
              size={21}
              color="#ffffff"
            />

            <Text style={styles.primaryButtonText}>
              View All My Tickets
            </Text>

          </Button>

        </LinearGradient>


        {/* =====================================
            FOOTER
        ===================================== */}

        <View style={styles.footerContainer}>

          <View style={styles.footerBrandRow}>

            <Ionicons
              name="pulse"
              size={21}
              color="#a78bfa"
            />

            <Text style={styles.footerBrand}>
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

      </ScrollView>

    </AuroraBackground>

  );

}


// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // ROOT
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
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },

  container: {
    paddingHorizontal: 17,
    paddingTop: 24,
    paddingBottom: 30,
  },


  // ========================================
  // AURORA BACKGROUND
  // ========================================

  purpleAurora: {
    position: "absolute",
    top: -120,
    right: -170,
    width: 430,
    height: 470,
    borderRadius: 240,
    overflow: "hidden",
  },

  cyanAurora: {
    position: "absolute",
    bottom: -130,
    left: -170,
    width: 430,
    height: 470,
    borderRadius: 240,
    overflow: "hidden",
  },

  auroraGradient: {
    flex: 1,
  },


  // ========================================
  // SCREEN HEADING
  // ========================================

  pageHeading: {
    marginBottom: 23,
  },

  headingTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 15,
  },

  portalBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,

    backgroundColor:
      "rgba(139,92,246,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.22)",

    borderRadius: 20,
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
    letterSpacing: 1.4,
  },

  headingIcon: {
    width: 51,
    height: 51,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",

    borderWidth: 1,

    borderColor:
      "rgba(196,181,253,0.30)",
  },

  heading: {
    color: "#f8fafc",
    fontSize: 33,
    fontWeight: "800",
    letterSpacing: -1,
  },

  subtitle: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 8,
  },

  headingActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 17,
  },

  referenceBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,

    backgroundColor:
      "rgba(139,92,246,0.08)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.20)",

    borderRadius: 11,
  },

  referenceText: {
    color: "#c4b5fd",
    fontSize: 12,
    fontWeight: "700",
  },

  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    minHeight: 44,
    paddingHorizontal: 13,
    paddingVertical: 10,

    backgroundColor:
      "rgba(255,255,255,0.04)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.12)",

    borderRadius: 11,
  },

  refreshText: {
    color: "#c4b5fd",
    fontSize: 12,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.5,
  },


  // ========================================
  // STATUS HERO CARD
  // ========================================

  statusHero: {
    position: "relative",

    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,
    borderRadius: 22,
    padding: 20,
    marginBottom: 25,
    overflow: "hidden",
  },

  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 15,
  },

  heroIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  heroInfo: {
    flex: 1,
    minWidth: 0,
  },

  heroLabel: {
    color: "#94a3b8",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.3,
    marginBottom: 7,
  },

  heroStatus: {
    fontSize: 27,
    fontWeight: "800",
    textTransform: "capitalize",
  },

  heroDescription: {
    color: "#cbd5e1",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 17,
  },

  heroDivider: {
    height: 1,

    backgroundColor:
      "rgba(255,255,255,0.09)",

    marginVertical: 18,
  },

  progressSummary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 12,
  },

  progressSummaryLabel: {
    color: "#e2e8f0",
    fontSize: 12,
    fontWeight: "600",
  },

  progressPercentage: {
    color: "#c4b5fd",
    fontSize: 22,
    fontWeight: "800",
  },

  progressBarTrack: {
    height: 9,
    borderRadius: 10,

    backgroundColor:
      "rgba(255,255,255,0.08)",

    overflow: "hidden",
  },

  progressBarFill: {
    height: "100%",
    borderRadius: 10,
  },

  progressSummaryText: {
    color: "#94a3b8",
    fontSize: 11,
    marginTop: 12,
  },


  // ========================================
  // SECTION HEADINGS
  // ========================================

  blockHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 15,
  },

  headingContent: {
    flex: 1,
    minWidth: 0,
  },

  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  sectionTitle: {
    flexShrink: 1,
    color: "#f1f5f9",
    fontSize: 19,
    fontWeight: "700",
  },

  blockSubtitle: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 7,
  },


  // ========================================
  // MAIN TICKET CARD
  // ========================================

  card: {
    position: "relative",

    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.18)",

    borderRadius: 21,
    marginBottom: 19,
    overflow: "hidden",
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,

    backgroundColor:
      "rgba(255,255,255,0.025)",

    borderBottomWidth: 1,

    borderBottomColor:
      "rgba(255,255,255,0.08)",

    paddingHorizontal: 17,
    paddingVertical: 15,
  },

  ticketReference: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  ticketIndicator: {
    width: 4,
    height: 23,
    borderRadius: 3,
  },

  ticketId: {
    color: "#c4b5fd",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },

  ticketBadge: {
    alignSelf: "center",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },

  cardBody: {
    padding: 17,
  },

  ticketTitle: {
    color: "#f8fafc",
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 32,
    marginBottom: 18,
  },


  // ========================================
  // DESCRIPTION
  // ========================================

  descriptionBox: {
    backgroundColor:
      "rgba(8,15,30,0.40)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.07)",

    borderRadius: 13,
    padding: 14,
    marginBottom: 20,
  },

  descriptionHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 11,
  },

  descriptionLabel: {
    color: "#a5b4fc",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.9,
  },

  description: {
    color: "#cbd5e1",
    fontSize: 13,
    lineHeight: 23,
  },

  divider: {
    height: 1,

    backgroundColor:
      "rgba(255,255,255,0.09)",

    marginVertical: 17,
  },


  // ========================================
  // TICKET INFORMATION
  // ========================================

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 14,
  },

  detailLabelRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },

  detailIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,

    backgroundColor:
      "rgba(139,92,246,0.09)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.13)",

    alignItems: "center",
    justifyContent: "center",
  },

  detailLabel: {
    flexShrink: 1,
    color: "#94a3b8",
    fontSize: 12,
    fontWeight: "500",
  },

  detailValue: {
    color: "#e2e8f0",
    fontSize: 12,
    fontWeight: "700",
  },


  // ========================================
  // DATE INFORMATION
  // ========================================

  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 11,
    marginBottom: 7,
  },

  dateLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  dateLabel: {
    color: "#94a3b8",
    fontSize: 11,
  },

  dateValue: {
    flex: 1,
    textAlign: "right",
    color: "#cbd5e1",
    fontSize: 11,
    lineHeight: 18,
  },

  resolvedDate: {
    color: "#4ade80",
    fontWeight: "700",
  },


  // ========================================
  // ASSIGNMENT NOTICES
  // ========================================

  noticeBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRadius: 15,
    padding: 15,
    gap: 12,
    marginBottom: 26,
  },

  noticeIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  noticeContent: {
    flex: 1,
    minWidth: 0,
  },

  noticeTitle: {
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 7,
  },

  noticeText: {
    color: "#cbd5e1",
    fontSize: 12,
    lineHeight: 21,
  },


  // ========================================
  // VERTICAL TICKET PROGRESS
  // ========================================

  progressCard: {
    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.10)",

    borderRadius: 21,
    padding: 14,
    marginBottom: 26,
  },

  progressItem: {
    flexDirection: "row",
    alignItems: "stretch",
  },

  progressTrack: {
    width: 42,
    alignItems: "center",
    marginRight: 11,
  },

  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  progressLine: {
    flex: 1,
    width: 2,

    backgroundColor:
      "rgba(148,163,184,0.15)",
  },

  activeLine: {
    backgroundColor: "#4ade80",
  },

  progressContent: {
    flex: 1,
    minWidth: 0,
  },

  progressSpacing: {
    paddingBottom: 17,
  },

  stepPanel: {
    backgroundColor:
      "rgba(8,15,30,0.30)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.05)",

    borderRadius: 13,
    padding: 12,
  },

  currentStepPanel: {
    backgroundColor:
      "rgba(139,92,246,0.08)",

    borderColor:
      "rgba(167,139,250,0.28)",
  },

  progressTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 9,
  },

  stepLabel: {
    color: "#94a3b8",
    fontSize: 13,
    fontWeight: "600",
    textTransform: "capitalize",
  },

  activeStepLabel: {
    color: "#f1f5f9",
    fontWeight: "700",
  },

  stepStateBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 7,
  },

  stepState: {
    fontSize: 9,
    fontWeight: "700",
  },

  stepDescription: {
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 19,
  },


  // ========================================
  // TIMELINE HEADING
  // ========================================

  updateCountBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,

    backgroundColor:
      "rgba(139,92,246,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.18)",

    borderRadius: 9,
    paddingHorizontal: 9,
    paddingVertical: 8,
  },

  updateCount: {
    color: "#c4b5fd",
    fontSize: 10,
    fontWeight: "700",
  },


  // ========================================
  // TIMELINE CARD
  // ========================================

  timelineCard: {
    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.10)",

    borderRadius: 21,
    padding: 13,
    marginBottom: 22,
  },

  timelineItem: {
    flexDirection: "row",
    alignItems: "stretch",
  },

  timelineTrack: {
    width: 24,
    alignItems: "center",
    marginRight: 10,
  },

  timelineDot: {
    width: 23,
    height: 23,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  timelineInnerDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  timelineLine: {
    flex: 1,
    width: 2,

    backgroundColor:
      "rgba(167,139,250,0.20)",
  },

  timelineContent: {
    flex: 1,
    minWidth: 0,
  },

  timelineSpacing: {
    paddingBottom: 17,
  },

  timelineUpdateCard: {
    backgroundColor:
      "rgba(8,15,30,0.40)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.07)",

    borderRadius: 15,
    padding: 12,
  },

  timelineTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 9,
  },

  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  authorIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,

    backgroundColor:
      "rgba(139,92,246,0.12)",

    alignItems: "center",
    justifyContent: "center",
  },

  timelineAuthor: {
    color: "#e2e8f0",
    fontSize: 12,
    fontWeight: "700",
  },

  timelineDateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    marginBottom: 11,
  },

  timelineDate: {
    flex: 1,
    color: "#94a3b8",
    fontSize: 10,
  },

  messageBox: {
    backgroundColor:
      "rgba(139,92,246,0.045)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.10)",

    borderRadius: 10,
    padding: 12,
  },

  messageText: {
    color: "#cbd5e1",
    fontSize: 12,
    lineHeight: 22,
  },


  // ========================================
  // NO UPDATES STATE
  // ========================================

  noUpdatesIcon: {
    width: 62,
    height: 62,
    borderRadius: 18,

    backgroundColor:
      "rgba(139,92,246,0.12)",

    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 13,
    marginBottom: 15,
  },

  noUpdatesTitle: {
    color: "#f1f5f9",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 9,
  },

  noUpdatesText: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 15,
  },


  // ========================================
  // READ-ONLY INFORMATION
  // ========================================

  readOnlyBox: {
    backgroundColor:
      "rgba(6,182,212,0.06)",

    borderWidth: 1,

    borderColor:
      "rgba(34,211,238,0.18)",

    borderRadius: 16,
    padding: 16,
    marginBottom: 23,
  },

  readOnlyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 12,
  },

  readOnlyTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  readOnlyTitle: {
    color: "#67e8f9",
    fontSize: 14,
    fontWeight: "700",
  },

  readOnlyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,

    backgroundColor:
      "rgba(34,211,238,0.09)",

    borderRadius: 7,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },

  readOnlyBadgeText: {
    color: "#67e8f9",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  readOnlyText: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 22,
  },


  // ========================================
  // BUTTONS
  // ========================================

  primaryGradient: {
    borderRadius: 14,
    overflow: "hidden",

    borderWidth: 1,

    borderColor:
      "rgba(196,181,253,0.25)",
  },

  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 54,
    paddingHorizontal: 15,
    paddingVertical: 15,
  },

  primaryButtonText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },

  backButton: {
    backgroundColor:
      "rgba(255,255,255,0.04)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.12)",

    borderRadius: 13,
    minHeight: 48,
    padding: 13,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  backButtonText: {
    color: "#c4b5fd",
    fontSize: 13,
    fontWeight: "700",
  },


  // ========================================
  // LOADING STATE
  // ========================================

  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },

  loadingPanel: {
    width: "100%",
    maxWidth: 380,

    backgroundColor:
      "rgba(255,255,255,0.04)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.20)",

    borderRadius: 24,
    padding: 28,
    alignItems: "center",
  },

  loadingIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,

    backgroundColor:
      "rgba(139,92,246,0.12)",

    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },

  loadingBox: {
    alignItems: "center",
    justifyContent: "center",
  },

  loadingText: {
    color: "#94a3b8",
    fontSize: 13,
    marginTop: 15,
  },


  // ========================================
  // ERROR STATE
  // ========================================

  errorBox: {
    backgroundColor:
      "rgba(244,63,94,0.08)",

    borderWidth: 1,

    borderColor:
      "rgba(244,63,94,0.23)",

    borderLeftWidth: 3,
    borderLeftColor: "#fb7185",
    borderRadius: 13,
    padding: 14,
    marginBottom: 18,
  },

  errorTitle: {
    color: "#fda4af",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 7,
  },

  errorText: {
    color: "#fecdd3",
    fontSize: 12,
    lineHeight: 21,
  },

  retryText: {
    color: "#fb7185",
    fontSize: 12,
    fontWeight: "700",
    marginTop: 12,
  },


  // ========================================
  // EMPTY STATE
  // ========================================

  emptyContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  emptyCard: {
    width: "100%",
    maxWidth: 420,

    backgroundColor:
      "rgba(255,255,255,0.04)",

    borderWidth: 1,

    borderColor:
      "rgba(251,113,133,0.18)",

    borderRadius: 24,
    padding: 25,
  },

  emptyIcon: {
    alignSelf: "center",
    width: 72,
    height: 72,
    borderRadius: 22,

    backgroundColor:
      "rgba(251,113,133,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(251,113,133,0.22)",

    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  emptyTitle: {
    color: "#f1f5f9",
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 12,
  },

  emptyText: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 22,
    textAlign: "center",
    marginBottom: 25,
  },


  // ========================================
  // FOOTER
  // ========================================

  footerContainer: {
    borderTopWidth: 1,

    borderTopColor:
      "rgba(255,255,255,0.08)",

    paddingTop: 24,
    marginTop: 27,
    alignItems: "center",
  },

  footerBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  footerBrand: {
    color: "#c4b5fd",
    fontSize: 15,
    fontWeight: "700",
  },

  footer: {
    textAlign: "center",
    color: "#94a3b8",
    fontSize: 11,
    marginTop: 8,
  },

  copyright: {
    color: "#78869e",
    fontSize: 10,
    textAlign: "center",
    marginTop: 8,
  },

});