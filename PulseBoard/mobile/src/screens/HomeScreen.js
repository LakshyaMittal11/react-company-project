import React, {
  useState,
  useCallback,
} from "react";

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from "react-native";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  useFocusEffect,
} from "@react-navigation/native";

import { useAuth } from "../context/AuthContext";

import api from "../api/axios";

// Reusable Components

import Button from "../components/Button";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";


export default function HomeScreen({ navigation }) {

  const { user, logout } = useAuth();

  // Ticket States

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);


  // 1. Fetch User Tickets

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


  // 2. Fetch When Home Screen Opens

  useFocusEffect(

    useCallback(() => {

      const controller = new AbortController();

      fetchTickets(controller.signal);

      return () => {

        controller.abort();

      };

    }, [fetchTickets])

  );


  // 3. Pull To Refresh

  async function handleRefresh() {

    setRefreshing(true);

    await fetchTickets();

  }


  // 4. Calculate Ticket Counts

  const totalTickets = tickets.length;

  const activeTickets = tickets.filter(

    (ticket) => ticket.status !== "resolved"

  ).length;

  const resolvedTickets = tickets.filter(

    (ticket) => ticket.status === "resolved"

  ).length;


  // Resolution Percentage

  const resolutionPercentage =
    totalTickets > 0
      ? Math.round(
          (resolvedTickets / totalTickets) * 100
        )
      : 0;


  // 5. Logout Function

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


  // 6. Home Screen UI

  return (

    <SafeAreaView style={styles.safeArea}>

      {/* App Header */}

      <View style={styles.header}>

        <View style={styles.brand}>

          <View style={styles.logo}>

            <Text style={styles.logoText}>
              PB
            </Text>

          </View>

          <View style={styles.brandInfo}>

            <Text style={styles.brandName}>
              PulseBoard
            </Text>

            <Text style={styles.brandSubtitle}>
              CUSTOMER SUPPORT
            </Text>

          </View>

        </View>


        {/* Reusable Header Logout Button */}

        <Button
          title="Logout"
          onPress={handleLogout}
          disabled={loggingOut}
          loading={loggingOut}
          spinnerOnly
          indicatorColor="#ffffff"
          style={styles.headerLogout}
          textStyle={styles.headerLogoutText}
          accessibilityRole="button"
        />

      </View>


      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={

          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={["#34495e"]}
            tintColor="#34495e"
          />

        }
      >

        {/* Page Heading */}

        <View style={styles.pageHeading}>

          <Text style={styles.sectionLabel}>
            CUSTOMER PORTAL
          </Text>

          <Text style={styles.pageTitle}>
            Dashboard
          </Text>

          <Text style={styles.pageDescription}>
            Manage your service requests and support tickets.
          </Text>

        </View>


        {/* Customer Profile */}

        <View style={styles.profileCard}>

          <View style={styles.profileRow}>

            <View style={styles.avatar}>

              <Text style={styles.avatarText}>

                {(user?.name?.trim() || "U")
                  .charAt(0)
                  .toUpperCase()}

              </Text>

            </View>

            <View style={styles.profileInfo}>

              <Text style={styles.welcomeLabel}>
                Welcome back,
              </Text>

              <Text style={styles.userName}>
                {user?.name || "User"}
              </Text>

              <Text style={styles.userEmail}>
                {user?.email}
              </Text>

            </View>

          </View>


          <View style={styles.profileDivider} />


          <View style={styles.accountRow}>

            <Text style={styles.accountLabel}>
              Account Type
            </Text>

            <View style={styles.roleBadge}>

              <Text style={styles.roleText}>
                Customer Account
              </Text>

            </View>

          </View>

        </View>


        {/* Ticket Overview Heading */}

        <View style={styles.sectionHeader}>

          <Text style={styles.sectionTitle}>
            Ticket Overview
          </Text>


          {/* Reusable Refresh Button */}

          <Button
            title={
              refreshing
                ? "Refreshing..."
                : "↻ Refresh"
            }
            onPress={handleRefresh}
            disabled={loading || refreshing}
            style={[
              styles.refreshButton,
              (loading || refreshing) &&
                styles.disabledButton,
            ]}
            textStyle={styles.refreshText}
          />

        </View>


        {/* Reusable Error Message */}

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


        {/* Ticket Statistics */}

        {loading ? (

          <Loader
            message="Loading tickets..."
            color="#34495e"
            size="large"
            containerStyle={styles.loadingBox}
            textStyle={styles.loadingText}
          />

        ) : hasLoaded ? (

          <>

            <View style={styles.statisticsPanel}>

              <View style={styles.panelHeader}>

                <Text style={styles.panelTitle}>
                  Ticket Summary
                </Text>

                <Text style={styles.panelSubtitle}>
                  All submitted requests
                </Text>

              </View>


              {/* Total Tickets */}

              <View style={styles.totalRow}>

                <View style={styles.statInfo}>

                  <Text style={styles.statLabel}>
                    Total Tickets
                  </Text>

                  <Text style={styles.statDescription}>
                    All your submitted tickets
                  </Text>

                </View>

                <Text style={styles.totalCount}>
                  {totalTickets}
                </Text>

              </View>


              {/* Active Tickets */}

              <View style={styles.statRow}>

                <View
                  style={[
                    styles.statusDot,
                    styles.activeDot,
                  ]}
                />

                <View style={styles.statInfo}>

                  <Text style={styles.statLabel}>
                    Active Tickets
                  </Text>

                  <Text style={styles.statDescription}>
                    Currently in progress
                  </Text>

                </View>

                <Text style={styles.activeCount}>
                  {activeTickets}
                </Text>

              </View>


              {/* Resolved Tickets */}

              <View style={styles.statRow}>

                <View
                  style={[
                    styles.statusDot,
                    styles.resolvedDot,
                  ]}
                />

                <View style={styles.statInfo}>

                  <Text style={styles.statLabel}>
                    Resolved Tickets
                  </Text>

                  <Text style={styles.statDescription}>
                    Successfully closed
                  </Text>

                </View>

                <Text style={styles.resolvedCount}>
                  {resolvedTickets}
                </Text>

              </View>


              {/* Resolution Progress */}

              {totalTickets > 0 ? (

                <View style={styles.progressSection}>

                  <View style={styles.progressHeader}>

                    <Text style={styles.progressLabel}>
                      Resolution Progress
                    </Text>

                    <Text style={styles.progressValue}>
                      {resolutionPercentage}%
                    </Text>

                  </View>

                  <View style={styles.progressTrack}>

                    <View
                      style={[
                        styles.progressFill,
                        {
                          width:
                            `${resolutionPercentage}%`,
                        },
                      ]}
                    />

                  </View>

                  <Text style={styles.progressDescription}>

                    {resolvedTickets} of {totalTickets}
                    {" tickets resolved"}

                  </Text>

                </View>

              ) : null}

            </View>


            {/* Reusable Empty State */}

            {totalTickets === 0 ? (

              <EmptyState
                title="No tickets yet"
                message="Generate your first ticket to report a service issue."
                style={styles.emptyBox}
                titleStyle={styles.emptyTitle}
                messageStyle={styles.emptyText}
              />

            ) : null}

          </>

        ) : null}


        {/* Quick Actions */}

        <View style={styles.actionsHeader}>

          <Text style={styles.sectionTitle}>
            Quick Actions
          </Text>

          <Text style={styles.actionsDescription}>
            What would you like to do?
          </Text>

        </View>


        {/* Generate Ticket Button */}

        <Button
          style={styles.primaryAction}
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate("CreateTicket")
          }
        >

          <View style={styles.primaryActionIcon}>

            <Text style={styles.primaryIconText}>
              +
            </Text>

          </View>

          <View style={styles.actionContent}>

            <Text style={styles.primaryActionTitle}>
              Generate Ticket
            </Text>

            <Text style={styles.primaryActionSubtitle}>
              Report a new service issue
            </Text>

          </View>

          <Text style={styles.primaryArrow}>
            ›
          </Text>

        </Button>


        {/* My Tickets Button */}

        <Button
          style={styles.secondaryAction}
          activeOpacity={0.8}
          onPress={() =>
            navigation.navigate("MyTickets")
          }
        >

          <View style={styles.secondaryActionIcon}>

            <Text style={styles.secondaryIconText}>
              ≡
            </Text>

          </View>

          <View style={styles.actionContent}>

            <Text style={styles.secondaryActionTitle}>
              My Tickets
            </Text>

            <Text style={styles.secondaryActionSubtitle}>
              Track status and engineer replies
            </Text>

          </View>

          <Text style={styles.secondaryArrow}>
            ›
          </Text>

        </Button>


        {/* Support Information */}

        <View style={styles.supportPanel}>

          <Text style={styles.supportTitle}>
            How support works
          </Text>

          <View style={styles.supportRow}>

            <View style={styles.stepNumber}>

              <Text style={styles.stepText}>
                1
              </Text>

            </View>

            <Text style={styles.supportText}>
              Submit a ticket for the affected service.
            </Text>

          </View>

          <View style={styles.supportRow}>

            <View style={styles.stepNumber}>

              <Text style={styles.stepText}>
                2
              </Text>

            </View>

            <Text style={styles.supportText}>
              Your ticket will be assigned to an
              available engineer.
            </Text>

          </View>

          <View style={styles.supportRow}>

            <View style={styles.stepNumber}>

              <Text style={styles.stepText}>
                3
              </Text>

            </View>

            <Text style={styles.supportText}>
              Track engineer updates until the issue
              is resolved.
            </Text>

          </View>

        </View>


        {/* Reusable Logout Button */}

        <Button
          title="Logout"
          onPress={handleLogout}
          disabled={loggingOut}
          loading={loggingOut}
          spinnerOnly
          indicatorColor="#bf4444"
          activeOpacity={0.8}
          style={[
            styles.logoutButton,
            loggingOut && styles.disabledButton,
          ]}
          textStyle={styles.logoutText}
        />


        {/* Footer */}

        <View style={styles.footerContainer}>

          <Text style={styles.footer}>
            PulseBoard | Service Support Portal
          </Text>

          <Text style={styles.copyright}>
            © {new Date().getFullYear()} PulseBoard
          </Text>

        </View>

      </ScrollView>

    </SafeAreaView>

  );

}


// Styles

const styles = StyleSheet.create({

  safeArea: {
    flex: 1,
    backgroundColor: "#202b36",
  },

  scrollView: {
    flex: 1,
    backgroundColor: "#f4f5f7",
  },

  container: {
    padding: 18,
    paddingBottom: 25,
    flexGrow: 1,
  },


  // App Header

  header: {
    backgroundColor: "#202b36",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 17,
    borderBottomWidth: 1,
    borderBottomColor: "#3d4b58",
    gap: 12,
  },

  brand: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },

  brandInfo: {
    flex: 1,
  },

  logo: {
    width: 42,
    height: 42,
    backgroundColor: "#34495e",
    borderWidth: 1,
    borderColor: "#60788f",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },

  logoText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },

  brandName: {
    color: "#ffffff",
    fontSize: 19,
    fontWeight: "600",
  },

  brandSubtitle: {
    color: "#a8b5c1",
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 4,
  },

  headerLogout: {
    borderWidth: 1,
    borderColor: "#607080",
    borderRadius: 4,
    paddingHorizontal: 13,
    paddingVertical: 9,
    minWidth: 70,
    alignItems: "center",
  },

  headerLogoutText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "500",
  },


  // Page Heading

  pageHeading: {
    marginTop: 5,
    marginBottom: 22,
  },

  sectionLabel: {
    color: "#68737e",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.3,
    marginBottom: 8,
  },

  pageTitle: {
    color: "#202b36",
    fontSize: 27,
    fontWeight: "600",
  },

  pageDescription: {
    color: "#68737e",
    fontSize: 13,
    lineHeight: 21,
    marginTop: 7,
  },


  // Customer Profile

  profileCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 17,
    marginBottom: 25,
  },

  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },

  avatar: {
    width: 50,
    height: 50,
    borderRadius: 4,
    backgroundColor: "#e8edf2",
    borderWidth: 1,
    borderColor: "#d4dce4",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#34495e",
    fontSize: 22,
    fontWeight: "600",
  },

  profileInfo: {
    flex: 1,
    minWidth: 0,
  },

  welcomeLabel: {
    color: "#68737e",
    fontSize: 11,
  },

  userName: {
    color: "#25313c",
    fontSize: 20,
    fontWeight: "600",
    marginTop: 3,
  },

  userEmail: {
    color: "#68737e",
    fontSize: 12,
    marginTop: 5,
  },

  profileDivider: {
    height: 1,
    backgroundColor: "#e5e8eb",
    marginVertical: 15,
  },

  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },

  accountLabel: {
    color: "#68737e",
    fontSize: 12,
  },

  roleBadge: {
    backgroundColor: "#eef2f5",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 3,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  roleText: {
    color: "#34495e",
    fontSize: 10,
    fontWeight: "600",
  },


  // Section Headers

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 13,
  },

  sectionTitle: {
    color: "#25313c",
    fontSize: 18,
    fontWeight: "600",
  },

  refreshButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },

  refreshText: {
    color: "#34495e",
    fontSize: 11,
    fontWeight: "600",
  },


  // Ticket Statistics

  statisticsPanel: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    overflow: "hidden",
  },

  panelHeader: {
    backgroundColor: "#fafbfc",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#dce0e5",
  },

  panelTitle: {
    color: "#344150",
    fontSize: 14,
    fontWeight: "600",
  },

  panelSubtitle: {
    color: "#68737e",
    fontSize: 11,
    marginTop: 5,
  },

  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 17,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e8eb",
  },

  statRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 17,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e8eb",
  },

  statInfo: {
    flex: 1,
  },

  statLabel: {
    color: "#344150",
    fontSize: 13,
    fontWeight: "600",
  },

  statDescription: {
    color: "#68737e",
    fontSize: 11,
    marginTop: 5,
    lineHeight: 17,
  },

  totalCount: {
    color: "#25313c",
    fontSize: 32,
    fontWeight: "600",
  },

  activeCount: {
    color: "#c28a26",
    fontSize: 25,
    fontWeight: "600",
  },

  resolvedCount: {
    color: "#27834d",
    fontSize: 25,
    fontWeight: "600",
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  activeDot: {
    backgroundColor: "#c28a26",
  },

  resolvedDot: {
    backgroundColor: "#27834d",
  },


  // Resolution Progress

  progressSection: {
    padding: 17,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },

  progressLabel: {
    color: "#344150",
    fontSize: 12,
    fontWeight: "600",
  },

  progressValue: {
    color: "#27834d",
    fontSize: 13,
    fontWeight: "600",
  },

  progressTrack: {
    height: 7,
    backgroundColor: "#e5e8eb",
    borderRadius: 2,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    backgroundColor: "#27834d",
    borderRadius: 2,
  },

  progressDescription: {
    color: "#68737e",
    fontSize: 11,
    marginTop: 9,
  },


  // Quick Actions

  actionsHeader: {
    marginTop: 27,
    marginBottom: 14,
  },

  actionsDescription: {
    color: "#68737e",
    fontSize: 12,
    marginTop: 5,
  },

  primaryAction: {
    backgroundColor: "#34495e",
    borderRadius: 4,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 11,
  },

  primaryActionIcon: {
    width: 37,
    height: 37,
    borderWidth: 1,
    borderColor: "#71869a",
    backgroundColor: "#435a70",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },

  primaryIconText: {
    color: "#ffffff",
    fontSize: 25,
  },

  actionContent: {
    flex: 1,
  },

  primaryActionTitle: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },

  primaryActionSubtitle: {
    color: "#d2dbe3",
    fontSize: 11,
    marginTop: 5,
    lineHeight: 17,
  },

  primaryArrow: {
    color: "#ffffff",
    fontSize: 28,
  },

  secondaryAction: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  secondaryActionIcon: {
    width: 37,
    height: 37,
    backgroundColor: "#eef2f5",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
  },

  secondaryIconText: {
    color: "#34495e",
    fontSize: 25,
    fontWeight: "600",
  },

  secondaryActionTitle: {
    color: "#25313c",
    fontSize: 15,
    fontWeight: "600",
  },

  secondaryActionSubtitle: {
    color: "#68737e",
    fontSize: 11,
    marginTop: 5,
    lineHeight: 17,
  },

  secondaryArrow: {
    color: "#68737e",
    fontSize: 28,
  },


  // Support Information

  supportPanel: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 17,
    marginTop: 25,
  },

  supportTitle: {
    color: "#344150",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 17,
  },

  supportRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 13,
  },

  stepNumber: {
    width: 23,
    height: 23,
    backgroundColor: "#eef2f5",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },

  stepText: {
    color: "#34495e",
    fontSize: 11,
    fontWeight: "600",
  },

  supportText: {
    flex: 1,
    color: "#68737e",
    fontSize: 12,
    lineHeight: 20,
  },


  // Logout Button

  logoutButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e4caca",
    borderRadius: 4,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
  },

  logoutText: {
    color: "#bf4444",
    fontSize: 13,
    fontWeight: "600",
  },

  disabledButton: {
    opacity: 0.6,
  },


  // Loading State

  loadingBox: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 30,
    alignItems: "center",
  },

  loadingText: {
    color: "#68737e",
    fontSize: 12,
    marginTop: 12,
  },


  // Error Message

  errorBox: {
    backgroundColor: "#fdf4f4",
    borderWidth: 1,
    borderColor: "#e9caca",
    borderLeftWidth: 3,
    borderLeftColor: "#bf4444",
    borderRadius: 3,
    padding: 14,
    marginBottom: 15,
  },

  errorHeading: {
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
    fontWeight: "700",
    marginTop: 12,
  },


  // Empty State

  emptyBox: {
    backgroundColor: "#eef2f5",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderLeftWidth: 3,
    borderLeftColor: "#60788f",
    borderRadius: 3,
    padding: 15,
    marginTop: 13,
  },

  emptyTitle: {
    color: "#344150",
    fontSize: 13,
    fontWeight: "600",
  },

  emptyText: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 20,
    marginTop: 6,
  },


  // Footer

  footerContainer: {
    borderTopWidth: 1,
    borderTopColor: "#dce0e5",
    paddingTop: 20,
    marginTop: 25,
    alignItems: "center",
  },

  footer: {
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