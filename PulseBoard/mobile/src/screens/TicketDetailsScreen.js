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
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  useFocusEffect,
} from "@react-navigation/native";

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
    color: "#a87520",
    background: "#fbf6eb",
  },

  identified: {
    color: "#42617e",
    background: "#edf2f7",
  },

  monitoring: {
    color: "#765b91",
    background: "#f3eff7",
  },

  resolved: {
    color: "#27834d",
    background: "#eef7f0",
  },
};


// Severity Colors

const severityColors = {
  minor: {
    color: "#27834d",
    background: "#eef7f0",
  },

  major: {
    color: "#a87520",
    background: "#fbf6eb",
  },

  critical: {
    color: "#bf4444",
    background: "#fdf0f0",
  },
};


// Assignment Colors

const assignmentColors = {
  pending: {
    color: "#a87520",
    background: "#fbf6eb",
  },

  assigned: {
    color: "#42617e",
    background: "#edf2f7",
  },

  completed: {
    color: "#27834d",
    background: "#eef7f0",
  },
};


const defaultColors = {
  color: "#68737e",
  background: "#eef2f5",
};


// Ticket Progress Steps

const progressSteps = [
  "investigating",
  "identified",
  "monitoring",
  "resolved",
];


const progressDescriptions = {
  investigating: "The reported issue is being reviewed.",

  identified: "The cause of the issue has been identified.",

  monitoring: "The applied fix is being monitored.",

  resolved: "The reported issue has been resolved.",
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


  // ==========================================
  // 4. LOADING SCREEN
  // ==========================================

  if (loading) {

    return (

      <Loader
        message="Loading ticket details..."
        size="large"
        color="#34495e"
        containerStyle={styles.loadingBox}
        textStyle={styles.loadingText}
      />

    );

  }


  // ==========================================
  // 5. ERROR OR TICKET NOT FOUND
  // ==========================================

  if (!ticket) {

    return (

      <SafeAreaView
        style={styles.safeArea}
        edges={["left", "right", "bottom"]}
      >

        <View style={styles.emptyContainer}>

          <View style={styles.emptyCard}>

            <View style={styles.emptyIcon}>

              <Text style={styles.emptyIconText}>
                !
              </Text>

            </View>

            <Text style={styles.emptyTitle}>
              Unable to Load Ticket
            </Text>

            <Text style={styles.emptyText}>

              {error || "Ticket not found."}

            </Text>


            <Button
              title="Try Again"
              style={styles.primaryButton}
              textStyle={styles.primaryButtonText}
              onPress={() => fetchTicketDetails()}
              disabled={refreshing}
            />


            <Button
              title="Go Back"
              style={styles.backButton}
              textStyle={styles.backButtonText}
              onPress={() => navigation.goBack()}
            />

          </View>

        </View>

      </SafeAreaView>

    );

  }


  const ticketTheme =
    statusColors[ticket.status] || defaultColors;


  // ==========================================
  // 6. TICKET DETAILS SCREEN UI
  // ==========================================

  return (

    <SafeAreaView
      style={styles.safeArea}
      edges={["left", "right", "bottom"]}
    >

      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}

        refreshControl={

          <RefreshControl
            refreshing={refreshing}
            onRefresh={() =>
              fetchTicketDetails(true)
            }
            colors={["#34495e"]}
            tintColor="#34495e"
          />

        }
      >

        {/* Screen Heading */}

        <View style={styles.sectionHeader}>

          <View style={styles.headingContent}>

            <Text style={styles.sectionLabel}>
              CUSTOMER SUPPORT
            </Text>

            <Text style={styles.heading}>
              Ticket Details
            </Text>

            <Text style={styles.subtitle}>
              Track your request and engineer updates.
            </Text>

          </View>


          <Button
            title={
              refreshing
                ? "Refreshing..."
                : "↻ Refresh"
            }
            style={[
              styles.refreshButton,
              refreshing && styles.disabledButton,
            ]}
            textStyle={styles.refreshText}
            onPress={() => fetchTicketDetails(true)}
            disabled={refreshing}
          />

        </View>


        {/* Reusable Error Message */}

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


        {/* Main Ticket Card */}

        <View style={styles.card}>

          {/* Ticket ID and Severity */}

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
            />

          </View>


          <View style={styles.cardBody}>

            {/* Ticket Title */}

            <Text style={styles.ticketTitle}>
              {ticket.title}
            </Text>


            {/* Description */}

            <Text style={styles.descriptionLabel}>
              ISSUE DESCRIPTION
            </Text>

            <Text style={styles.description}>
              {ticket.description}
            </Text>


            <View style={styles.divider} />


            {/* Service */}

            <View style={styles.detailRow}>

              <Text style={styles.detailLabel}>
                Service
              </Text>

              <Text style={styles.detailValue}>
                Service #{ticket.serviceId}
              </Text>

            </View>


            {/* Current Status */}

            <View style={styles.detailRow}>

              <Text style={styles.detailLabel}>
                Current Status
              </Text>

              <TicketBadge
                value={ticket.status}
                colors={statusColors}
              />

            </View>


            {/* Assignment Status */}

            <View style={styles.detailRow}>

              <Text style={styles.detailLabel}>
                Assignment
              </Text>

              <TicketBadge
                value={ticket.assignmentStatus}
                colors={assignmentColors}
              />

            </View>


            <View style={styles.divider} />


            {/* Ticket Dates */}

            <Text style={styles.descriptionLabel}>
              TICKET ACTIVITY
            </Text>


            <View style={styles.dateRow}>

              <Text style={styles.dateLabel}>
                Created At
              </Text>

              <Text style={styles.dateValue}>
                {formatDate(ticket.createdAt)}
              </Text>

            </View>


            <View style={styles.dateRow}>

              <Text style={styles.dateLabel}>
                Last Updated
              </Text>

              <Text style={styles.dateValue}>
                {formatDate(ticket.updatedAt)}
              </Text>

            </View>


            {ticket.resolvedAt ? (

              <View style={styles.dateRow}>

                <Text style={styles.dateLabel}>
                  Resolved At
                </Text>

                <Text style={styles.resolvedDate}>
                  {formatDate(ticket.resolvedAt)}
                </Text>

              </View>

            ) : null}

          </View>

        </View>


        {/* Pending Assignment Information */}

        {ticket.assignmentStatus === "pending" &&
          !isResolved ? (

          <View
            style={[
              styles.noticeBox,
              styles.pendingBox,
            ]}
          >

            <View
              style={[
                styles.noticeIcon,
                {
                  backgroundColor: "#f2e8d2",
                },
              ]}
            >

              <Text style={styles.pendingIconText}>
                ...
              </Text>

            </View>

            <View style={styles.noticeContent}>

              <Text style={styles.pendingTitle}>
                Waiting for Engineer
              </Text>

              <Text style={styles.pendingText}>
                Your ticket is waiting for an
                available engineer. It will be
                assigned automatically.
              </Text>

            </View>

          </View>

        ) : null}


        {/* Assigned Engineer Information */}

        {ticket.assignmentStatus === "assigned" &&
          !isResolved ? (

          <View
            style={[
              styles.noticeBox,
              styles.infoBox,
            ]}
          >

            <View
              style={[
                styles.noticeIcon,
                {
                  backgroundColor: "#dfe8ef",
                },
              ]}
            >

              <Text style={styles.infoIconText}>
                i
              </Text>

            </View>

            <View style={styles.noticeContent}>

              <Text style={styles.infoTitle}>
                Engineer Assigned
              </Text>

              <Text style={styles.infoText}>
                An engineer has been assigned to
                your ticket. You can track their
                updates in the timeline below.
              </Text>

            </View>

          </View>

        ) : null}


        {/* Resolved Ticket Information */}

        {isResolved ? (

          <View
            style={[
              styles.noticeBox,
              styles.resolvedBox,
            ]}
          >

            <View
              style={[
                styles.noticeIcon,
                {
                  backgroundColor: "#dceee1",
                },
              ]}
            >

              <Text style={styles.resolvedIconText}>
                ✓
              </Text>

            </View>

            <View style={styles.noticeContent}>

              <Text style={styles.resolvedTitle}>
                Ticket Resolved
              </Text>

              <Text style={styles.resolvedText}>
                Your ticket has been successfully
                resolved.
              </Text>

            </View>

          </View>

        ) : null}


        {/* Ticket Progress Heading */}

        <View style={styles.blockHeading}>

          <Text style={styles.sectionTitle}>
            Ticket Progress
          </Text>

          <Text style={styles.blockSubtitle}>
            Follow the stages of your request.
          </Text>

        </View>


        {/* Ticket Progress */}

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

                      isCompleted &&
                        styles.completedCircle,

                      isCurrent &&
                        !isResolved &&
                        styles.currentCircle,
                    ]}
                  >

                    <Text
                      style={[
                        styles.stepNumber,

                        isReached &&
                          styles.activeStepNumber,
                      ]}
                    >

                      {isCompleted
                        ? "✓"
                        : index + 1}

                    </Text>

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


                    <Text
                      style={[
                        styles.stepState,

                        isCompleted &&
                          styles.completedState,

                        isCurrent &&
                          !isResolved &&
                          styles.currentState,
                      ]}
                    >

                      {isCompleted
                        ? "Completed"
                        : isCurrent
                          ? "In progress"
                          : "Pending"}

                    </Text>

                  </View>


                  <Text style={styles.stepDescription}>

                    {isReached
                      ? progressDescriptions[step]
                      : "This stage has not started yet."}

                  </Text>

                </View>

              </View>

            );

          })}

        </View>


        {/* Timeline Heading */}

        <View style={styles.timelineHeader}>

          <View style={styles.headingContent}>

            <Text style={styles.sectionTitle}>
              Ticket Timeline
            </Text>

            <Text style={styles.blockSubtitle}>
              Activity and engineer replies.
            </Text>

          </View>


          <View style={styles.updateCountBox}>

            <Text style={styles.updateCount}>
              {timeline.length} Updates
            </Text>

          </View>

        </View>


        {/* Timeline */}

        {timeline.length === 0 ? (

          <View style={styles.timelineCard}>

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

                  {/* Timeline Dot and Line */}

                  <View style={styles.timelineTrack}>

                    <View
                      style={[
                        styles.timelineDot,

                        {
                          backgroundColor:
                            theme.color,
                        },
                      ]}
                    />


                    {!isLast ? (

                      <View
                        style={styles.timelineLine}
                      />

                    ) : null}

                  </View>


                  {/* Timeline Update Content */}

                  <View
                    style={[
                      styles.timelineContent,

                      !isLast &&
                        styles.timelineSpacing,
                    ]}
                  >

                    <View style={styles.timelineTop}>

                      <Text style={styles.timelineAuthor}>

                        {isSystem
                          ? "System"
                          : "Engineer Update"}

                      </Text>


                      <TicketBadge
                        value={update.status}
                        colors={statusColors}
                      />

                    </View>


                    <Text style={styles.timelineDate}>
                      {formatDate(update.createdAt)}
                    </Text>


                    <View style={styles.messageBox}>

                      <Text style={styles.messageText}>

                        {update.message ||
                          "No message available."}

                      </Text>

                    </View>

                  </View>

                </View>

              );

            })}

          </View>

        )}


        {/* Read-only Information */}

        <View style={styles.readOnlyBox}>

          <View style={styles.readOnlyHeader}>

            <Text style={styles.readOnlyTitle}>
              Ticket Tracking
            </Text>

            <View style={styles.readOnlyBadge}>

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


        {/* Reusable Back Button */}

        <Button
          title="← View All My Tickets"
          style={styles.primaryButton}
          textStyle={styles.primaryButtonText}
          onPress={() =>
            navigation.navigate("MyTickets")
          }
          activeOpacity={0.8}
        />


        {/* Footer */}

        <View style={styles.footerContainer}>

          <Text style={styles.footer}>
            PulseBoard | Service Support Portal
          </Text>

        </View>

      </ScrollView>

    </SafeAreaView>

  );

}


// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: "#f4f5f7",
  },

  container: {
    padding: 18,
    paddingBottom: 30,
  },


  // ========================================
  // SCREEN HEADING
  // ========================================

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 20,
  },

  headingContent: {
    flex: 1,
  },

  sectionLabel: {
    color: "#68737e",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.3,
    marginBottom: 8,
  },

  heading: {
    color: "#202b36",
    fontSize: 25,
    fontWeight: "600",
    marginBottom: 7,
  },

  subtitle: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 19,
  },

  refreshButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  refreshText: {
    color: "#34495e",
    fontSize: 11,
    fontWeight: "600",
  },

  disabledButton: {
    opacity: 0.6,
  },


  // ========================================
  // MAIN TICKET CARD
  // ========================================

  card: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    marginBottom: 17,
    overflow: "hidden",
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fafbfc",
    borderBottomWidth: 1,
    borderBottomColor: "#dce0e5",
    paddingHorizontal: 15,
    paddingVertical: 13,
    gap: 10,
  },

  ticketReference: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  ticketIndicator: {
    width: 4,
    height: 20,
    borderRadius: 1,
  },

  ticketId: {
    color: "#68737e",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  cardBody: {
    padding: 16,
  },

  ticketTitle: {
    color: "#25313c",
    fontSize: 23,
    fontWeight: "600",
    lineHeight: 30,
    marginBottom: 19,
  },

  descriptionLabel: {
    color: "#68737e",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.7,
    marginBottom: 9,
  },

  description: {
    color: "#344150",
    fontSize: 13,
    lineHeight: 22,
  },

  divider: {
    height: 1,
    backgroundColor: "#e5e8eb",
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
    marginBottom: 12,
  },

  detailLabel: {
    flexShrink: 1,
    color: "#68737e",
    fontSize: 12,
    fontWeight: "500",
  },

  detailValue: {
    color: "#25313c",
    fontSize: 12,
    fontWeight: "600",
  },


  // ========================================
  // DATE INFORMATION
  // ========================================

  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 8,
    marginBottom: 6,
  },

  dateLabel: {
    color: "#68737e",
    fontSize: 11,
  },

  dateValue: {
    flex: 1,
    textAlign: "right",
    color: "#344150",
    fontSize: 11,
    lineHeight: 18,
  },

  resolvedDate: {
    flex: 1,
    textAlign: "right",
    color: "#27834d",
    fontSize: 11,
    fontWeight: "600",
    lineHeight: 18,
  },


  // ========================================
  // ASSIGNMENT NOTICES
  // ========================================

  noticeBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRadius: 4,
    padding: 13,
    gap: 11,
    marginBottom: 24,
  },

  noticeIcon: {
    width: 30,
    height: 30,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },

  noticeContent: {
    flex: 1,
  },


  // Pending Assignment

  pendingBox: {
    backgroundColor: "#fbf6eb",
    borderColor: "#eadfc7",
    borderLeftColor: "#c28a26",
  },

  pendingIconText: {
    color: "#94661d",
    fontSize: 18,
    fontWeight: "600",
  },

  pendingTitle: {
    color: "#94661d",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },

  pendingText: {
    color: "#94661d",
    fontSize: 12,
    lineHeight: 20,
  },


  // Assigned Engineer

  infoBox: {
    backgroundColor: "#edf2f7",
    borderColor: "#d4dfe8",
    borderLeftColor: "#42617e",
  },

  infoIconText: {
    color: "#42617e",
    fontSize: 17,
    fontWeight: "600",
  },

  infoTitle: {
    color: "#34495e",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
  },

  infoText: {
    color: "#526575",
    fontSize: 12,
    lineHeight: 20,
  },


  // Resolved Ticket

  resolvedBox: {
    backgroundColor: "#eef7f0",
    borderColor: "#cfe4d5",
    borderLeftColor: "#27834d",
  },

  resolvedIconText: {
    color: "#27834d",
    fontSize: 18,
    fontWeight: "600",
  },

  resolvedTitle: {
    color: "#27834d",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },

  resolvedText: {
    color: "#39734d",
    fontSize: 12,
    lineHeight: 20,
  },


  // ========================================
  // SECTION HEADINGS
  // ========================================

  blockHeading: {
    marginBottom: 13,
  },

  sectionTitle: {
    color: "#25313c",
    fontSize: 18,
    fontWeight: "600",
  },

  blockSubtitle: {
    color: "#68737e",
    fontSize: 11,
    lineHeight: 18,
    marginTop: 5,
  },


  // ========================================
  // VERTICAL TICKET PROGRESS
  // ========================================

  progressCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 16,
    marginBottom: 25,
  },

  progressItem: {
    flexDirection: "row",
    alignItems: "stretch",
  },

  progressTrack: {
    width: 29,
    alignItems: "center",
    marginRight: 13,
  },

  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#eef1f4",
    borderWidth: 1,
    borderColor: "#dce0e5",
    alignItems: "center",
    justifyContent: "center",
  },

  completedCircle: {
    backgroundColor: "#27834d",
    borderColor: "#27834d",
  },

  currentCircle: {
    backgroundColor: "#34495e",
    borderColor: "#34495e",
  },

  stepNumber: {
    color: "#89939e",
    fontSize: 11,
    fontWeight: "600",
  },

  activeStepNumber: {
    color: "#ffffff",
  },

  progressLine: {
    flex: 1,
    width: 2,
    backgroundColor: "#e0e4e8",
  },

  activeLine: {
    backgroundColor: "#27834d",
  },

  progressContent: {
    flex: 1,
    paddingTop: 4,
    paddingBottom: 5,
  },

  progressSpacing: {
    paddingBottom: 23,
  },

  progressTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 6,
  },

  stepLabel: {
    color: "#89939e",
    fontSize: 13,
    fontWeight: "500",
    textTransform: "capitalize",
  },

  activeStepLabel: {
    color: "#25313c",
    fontWeight: "600",
  },

  stepState: {
    color: "#89939e",
    fontSize: 10,
    fontWeight: "500",
  },

  completedState: {
    color: "#27834d",
  },

  currentState: {
    color: "#42617e",
    fontWeight: "600",
  },

  stepDescription: {
    color: "#68737e",
    fontSize: 11,
    lineHeight: 18,
  },


  // ========================================
  // TIMELINE HEADING
  // ========================================

  timelineHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 14,
  },

  updateCountBox: {
    backgroundColor: "#e9edf1",
    borderRadius: 3,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  updateCount: {
    color: "#526575",
    fontSize: 10,
    fontWeight: "600",
  },


  // ========================================
  // TIMELINE CARD
  // ========================================

  timelineCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 15,
    marginBottom: 20,
  },

  timelineItem: {
    flexDirection: "row",
    alignItems: "stretch",
  },

  timelineTrack: {
    width: 17,
    alignItems: "center",
    marginRight: 12,
  },

  timelineDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    marginTop: 8,
  },

  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: "#dce0e5",
  },

  timelineContent: {
    flex: 1,
  },

  timelineSpacing: {
    paddingBottom: 24,
  },

  timelineTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 7,
  },

  timelineAuthor: {
    color: "#25313c",
    fontSize: 12,
    fontWeight: "600",
  },

  timelineDate: {
    color: "#68737e",
    fontSize: 10,
    marginTop: 7,
    marginBottom: 10,
  },

  messageBox: {
    backgroundColor: "#f7f8fa",
    borderWidth: 1,
    borderColor: "#e5e8eb",
    borderRadius: 4,
    padding: 12,
  },

  messageText: {
    color: "#344150",
    fontSize: 12,
    lineHeight: 21,
  },

  noUpdatesTitle: {
    color: "#25313c",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginTop: 8,
    marginBottom: 8,
  },

  noUpdatesText: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 8,
  },


  // ========================================
  // READ-ONLY INFORMATION
  // ========================================

  readOnlyBox: {
    backgroundColor: "#eef1f4",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 14,
    marginBottom: 20,
  },

  readOnlyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 9,
  },

  readOnlyTitle: {
    color: "#34495e",
    fontSize: 13,
    fontWeight: "600",
  },

  readOnlyBadge: {
    backgroundColor: "#dfe5eb",
    borderRadius: 3,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },

  readOnlyBadgeText: {
    color: "#526575",
    fontSize: 9,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  readOnlyText: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 21,
  },


  // ========================================
  // BUTTONS
  // ========================================

  primaryButton: {
    backgroundColor: "#34495e",
    borderRadius: 4,
    paddingHorizontal: 15,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
  },

  primaryButtonText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "600",
  },

  backButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 13,
    alignItems: "center",
    marginTop: 10,
  },

  backButtonText: {
    color: "#34495e",
    fontSize: 13,
    fontWeight: "600",
  },


  // ========================================
  // LOADING STATE
  // ========================================

  loadingBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f4f5f7",
  },

  loadingText: {
    color: "#68737e",
    fontSize: 12,
    marginTop: 12,
  },


  // ========================================
  // ERROR STATE
  // ========================================

  errorBox: {
    backgroundColor: "#fdf4f4",
    borderWidth: 1,
    borderColor: "#e9caca",
    borderLeftWidth: 3,
    borderLeftColor: "#bf4444",
    borderRadius: 4,
    padding: 13,
    marginBottom: 18,
  },

  errorTitle: {
    color: "#bf4444",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 7,
  },

  errorText: {
    color: "#bf4444",
    fontSize: 12,
    lineHeight: 20,
  },

  retryText: {
    color: "#bf4444",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 10,
  },


  // ========================================
  // EMPTY STATE
  // ========================================

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },

  emptyCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 23,
  },

  emptyIcon: {
    alignSelf: "center",
    width: 45,
    height: 45,
    borderRadius: 4,
    backgroundColor: "#fdf0f0",
    borderWidth: 1,
    borderColor: "#e9caca",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 17,
  },

  emptyIconText: {
    color: "#bf4444",
    fontSize: 24,
    fontWeight: "600",
  },

  emptyTitle: {
    color: "#25313c",
    fontSize: 20,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 12,
  },

  emptyText: {
    color: "#68737e",
    fontSize: 13,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 22,
  },


  // ========================================
  // FOOTER
  // ========================================

  footerContainer: {
    borderTopWidth: 1,
    borderTopColor: "#dce0e5",
    paddingTop: 17,
    marginTop: 24,
  },

  footer: {
    textAlign: "center",
    color: "#89939e",
    fontSize: 10,
  },

});