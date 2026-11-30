import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";

import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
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
import TicketCard from "../components/TicketCard";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";


// ==========================================
// STATISTICS CARD
// ==========================================

function StatCard({
  label,
  value,
  icon,
  color,
  selected,
  onPress,
}) {

  return (

    <Button
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityLabel={`${label}: ${value}`}
      accessibilityState={{ selected }}

      style={[
        styles.statCard,
        {
          borderColor: selected
            ? color
            : `${color}30`,
        },
      ]}
    >

      <LinearGradient
        colors={[
          `${color}15`,
          "rgba(255,255,255,0.015)",
        ]}
        style={StyleSheet.absoluteFillObject}
      />

      <View
        style={[
          styles.statIcon,
          {
            backgroundColor: `${color}15`,
            borderColor: `${color}25`,
          },
        ]}
      >

        <Ionicons
          name={icon}
          size={22}
          color={color}
        />

      </View>

      <Text
        style={[
          styles.statValue,
          { color },
        ]}
      >
        {value}
      </Text>

      <Text style={styles.statLabel}>
        {label}
      </Text>

    </Button>

  );

}


// ==========================================
// MY TICKETS SCREEN
// ==========================================

export default function MyTicketsScreen({
  navigation,
}) {

  // Ticket States

  const [tickets, setTickets] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] = useState("");

  const [hasLoaded, setHasLoaded] =
    useState(false);


  // Search and Filter States

  const [search, setSearch] = useState("");

  const [filter, setFilter] = useState("all");

  const [searchFocused, setSearchFocused] =
    useState(false);


  // API Request Cancellation

  const requestRef = useRef(null);


  // ==========================================
  // 1. FETCH MOBILE USER TICKETS
  // ==========================================

  const fetchTickets = useCallback(
    async (isRefresh = false) => {

      requestRef.current?.abort();

      const controller = new AbortController();

      requestRef.current = controller;

      try {

        setError("");

        setRefreshing(isRefresh);

        setLoading(!isRefresh);

        const response = await api.get(
          "/mobile/tickets",
          {
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        setTickets(
          response.data.incidents || []
        );

        setHasLoaded(true);

      } catch (err) {

        if (controller.signal.aborted) return;

        const errorMessage =
          err.response?.data?.error?.message ||
          err.message ||
          "Failed to fetch tickets.";

        setError(errorMessage);

      } finally {

        if (!controller.signal.aborted) {

          setLoading(false);

          setRefreshing(false);

        }

      }

    },
    []
  );


  // ==========================================
  // 2. FETCH WHEN SCREEN OPENS
  // ==========================================

  useFocusEffect(

    useCallback(() => {

      fetchTickets();

      return () => {

        requestRef.current?.abort();

      };

    }, [fetchTickets])

  );


  // ==========================================
  // 3. CALCULATE TICKET COUNTS
  // ==========================================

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


  // ==========================================
  // 4. SEARCH AND FILTER TICKETS
  // ==========================================

  const filteredTickets = useMemo(() => {

    const searchValue =
      search.trim().toLowerCase();

    return tickets.filter((ticket) => {

      // Status Filter

      const matchesFilter =

        filter === "all" ||

        (
          filter === "active" &&
          ticket.status !== "resolved"
        ) ||

        (
          filter === "resolved" &&
          ticket.status === "resolved"
        );


      // Search Filter

      const matchesSearch =

        String(ticket.id).includes(
          searchValue.replace(/^#/, "")
        ) ||

        (ticket.title || "")
          .toLowerCase()
          .includes(searchValue) ||

        (ticket.description || "")
          .toLowerCase()
          .includes(searchValue) ||

        (ticket.status || "")
          .toLowerCase()
          .includes(searchValue) ||

        (ticket.severity || "")
          .toLowerCase()
          .includes(searchValue) ||

        (ticket.assignmentStatus || "")
          .toLowerCase()
          .includes(searchValue);

      return matchesFilter && matchesSearch;

    });

  }, [tickets, search, filter]);


  // ==========================================
  // 5. FILTER OPTIONS
  // ==========================================

  const filterOptions = [
    {
      value: "all",
      label: "All",
      count: totalTickets,
      icon: "grid-outline",
      color: "#c4b5fd",
    },
    {
      value: "active",
      label: "Active",
      count: activeTickets,
      icon: "time-outline",
      color: "#fbbf24",
    },
    {
      value: "resolved",
      label: "Resolved",
      count: resolvedTickets,
      icon: "checkmark-circle-outline",
      color: "#4ade80",
    },
  ];


  // ==========================================
  // 6. RENDER INDIVIDUAL TICKET
  // ==========================================

  function renderTicket({ item }) {

    return (

      <TicketCard
        ticket={item}

        onPress={() =>
          navigation.navigate(
            "TicketDetails",
            {
              id: item.id,
            }
          )
        }
      />

    );

  }


  // ==========================================
  // 7. SCREEN UI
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
            "rgba(139,92,246,0.27)",
            "rgba(109,40,217,0.07)",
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

        <FlatList

          style={styles.ticketList}

          data={
            loading ? [] : filteredTickets
          }

          keyExtractor={(item) =>
            String(item.id)
          }

          renderItem={renderTicket}

          showsVerticalScrollIndicator={false}

          keyboardShouldPersistTaps="handled"

          contentContainerStyle={
            styles.listContent
          }

          ItemSeparatorComponent={() => (
            <View style={styles.ticketSeparator} />
          )}


          // ==================================
          // PULL TO REFRESH
          // ==================================

          refreshControl={

            <RefreshControl
              refreshing={refreshing}

              onRefresh={() =>
                fetchTickets(true)
              }

              colors={["#a78bfa", "#22d3ee"]}

              tintColor="#a78bfa"

              progressBackgroundColor="#1e1b36"
            />

          }


          // ==================================
          // LIST HEADER
          // ==================================

          ListHeaderComponent={

            <View>


              {/* ===============================
                  PAGE HEADING
              =============================== */}

              <View style={styles.pageHeading}>

                <View style={styles.headingTop}>

                  <View style={styles.portalBadge}>

                    <View style={styles.portalDot} />

                    <Text style={styles.sectionLabel}>
                      CUSTOMER SUPPORT
                    </Text>

                  </View>

                  <LinearGradient
                    colors={[
                      "#8b5cf6",
                      "#4f46e5",
                    ]}
                    style={styles.headingIcon}
                  >

                    <Ionicons
                      name="ticket-outline"
                      size={27}
                      color="#ffffff"
                    />

                  </LinearGradient>

                </View>

                <Text style={styles.title}>
                  My Tickets
                </Text>

                <Text style={styles.subtitle}>
                  Track your reported issues, monitor
                  progress and view engineer updates.
                </Text>

              </View>


              {/* ===============================
                  TICKET STATISTICS
              =============================== */}

              <View style={styles.sectionHeading}>

                <Text style={styles.sectionTitle}>
                  Ticket Overview
                </Text>

                <Text style={styles.sectionCaption}>
                  Your requests
                </Text>

              </View>


              <View style={styles.summaryRow}>

                <StatCard
                  label="Total"
                  value={
                    hasLoaded ? totalTickets : "–"
                  }
                  icon="layers-outline"
                  color="#c4b5fd"
                  selected={filter === "all"}
                  onPress={() => setFilter("all")}
                />

                <StatCard
                  label="Active"
                  value={
                    hasLoaded ? activeTickets : "–"
                  }
                  icon="time-outline"
                  color="#fbbf24"
                  selected={filter === "active"}
                  onPress={() => setFilter("active")}
                />

                <StatCard
                  label="Resolved"
                  value={
                    hasLoaded ? resolvedTickets : "–"
                  }
                  icon="checkmark-done-outline"
                  color="#4ade80"
                  selected={filter === "resolved"}
                  onPress={() => setFilter("resolved")}
                />

              </View>


              {/* ===============================
                  RESOLUTION PROGRESS
              =============================== */}

              {hasLoaded && totalTickets > 0 && (

                <View style={styles.resolutionCard}>

                  <LinearGradient
                    colors={[
                      "rgba(34,197,94,0.08)",
                      "rgba(34,211,238,0.035)",
                    ]}
                    style={StyleSheet.absoluteFillObject}
                  />

                  <View style={styles.resolutionHeader}>

                    <View style={styles.resolutionHeading}>

                      <View style={styles.resolutionIcon}>

                        <Ionicons
                          name="analytics-outline"
                          size={22}
                          color="#4ade80"
                        />

                      </View>

                      <View style={styles.resolutionInfo}>

                        <Text style={styles.resolutionTitle}>
                          Resolution Rate
                        </Text>

                        <Text style={styles.resolutionSubtitle}>
                          Your resolved support requests
                        </Text>

                      </View>

                    </View>

                    <Text style={styles.resolutionPercentage}>
                      {resolutionPercentage}%
                    </Text>

                  </View>


                  <View style={styles.progressTrack}>

                    <LinearGradient
                      colors={[
                        "#16a34a",
                        "#4ade80",
                        "#22d3ee",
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


                  <View style={styles.resolutionFooter}>

                    <View style={styles.resolutionFooterItem}>

                      <View style={styles.greenDot} />

                      <Text style={styles.resolutionFooterText}>
                        {resolvedTickets} resolved
                      </Text>

                    </View>

                    <View style={styles.resolutionFooterItem}>

                      <View style={styles.amberDot} />

                      <Text style={styles.resolutionFooterText}>
                        {activeTickets} active
                      </Text>

                    </View>

                  </View>

                </View>

              )}


              {/* ===============================
                  CREATE NEW TICKET BUTTON
              =============================== */}

              <LinearGradient
                colors={[
                  "#7c3aed",
                  "#6366f1",
                  "#4f46e5",
                ]}

                start={{ x: 0, y: 0 }}

                end={{ x: 1, y: 1 }}

                style={styles.createGradient}
              >

                <Button

                  onPress={() =>
                    navigation.navigate("CreateTicket")
                  }

                  style={styles.createButton}

                  activeOpacity={0.8}

                  accessibilityLabel="Generate new ticket"
                >

                  <View style={styles.createIcon}>

                    <Ionicons
                      name="add"
                      size={25}
                      color="#ffffff"
                    />

                  </View>

                  <View style={styles.createInfo}>

                    <Text style={styles.createTitle}>
                      Generate New Ticket
                    </Text>

                    <Text style={styles.createSubtitle}>
                      Report a new service issue
                    </Text>

                  </View>

                  <Ionicons
                    name="arrow-forward"
                    size={21}
                    color="#ffffff"
                  />

                </Button>

              </LinearGradient>


              {/* ===============================
                  SEARCH AND FILTER PANEL
              =============================== */}

              <View style={styles.searchPanel}>

                <View style={styles.searchPanelHeader}>

                  <Ionicons
                    name="options-outline"
                    size={21}
                    color="#c4b5fd"
                  />

                  <Text style={styles.searchPanelTitle}>
                    Find Tickets
                  </Text>

                </View>


                {/* Search Input */}

                <View
                  style={[
                    styles.searchContainer,

                    searchFocused &&
                      styles.focusedSearch,
                  ]}
                >

                  <Ionicons
                    name="search-outline"
                    size={21}
                    color={
                      searchFocused
                        ? "#c4b5fd"
                        : "#94a3b8"
                    }
                  />

                  <TextInput
                    style={styles.searchInput}

                    placeholder="Search ID, title, status..."

                    placeholderTextColor="#64748b"

                    value={search}

                    onChangeText={setSearch}

                    autoCorrect={false}

                    selectionColor="#a78bfa"

                    accessibilityLabel="Search tickets"

                    onFocus={() =>
                      setSearchFocused(true)
                    }

                    onBlur={() =>
                      setSearchFocused(false)
                    }
                  />


                  {search ? (

                    <Button

                      onPress={() => setSearch("")}

                      style={styles.clearButton}

                      accessibilityLabel="Clear search"
                    >

                      <Ionicons
                        name="close-circle"
                        size={21}
                        color="#a78bfa"
                      />

                    </Button>

                  ) : null}

                </View>


                {/* Status Filters */}

                <View style={styles.filterRow}>

                  {filterOptions.map((option) => {

                    const isSelected =
                      filter === option.value;

                    return (

                      <Button

                        key={option.value}

                        style={[
                          styles.filterButton,

                          isSelected && {
                            backgroundColor:
                              `${option.color}15`,

                            borderColor:
                              `${option.color}65`,
                          },
                        ]}

                        onPress={() =>
                          setFilter(option.value)
                        }

                        activeOpacity={0.8}

                        accessibilityLabel={
                          `${option.label} tickets`
                        }

                        accessibilityState={{
                          selected: isSelected,
                        }}
                      >

                        <Ionicons
                          name={option.icon}
                          size={17}

                          color={
                            isSelected
                              ? option.color
                              : "#94a3b8"
                          }
                        />

                        <Text
                          style={[
                            styles.filterText,

                            isSelected && {
                              color: option.color,
                            },
                          ]}
                        >
                          {option.label}
                        </Text>

                        <View
                          style={[
                            styles.filterCount,

                            isSelected && {
                              backgroundColor:
                                `${option.color}18`,
                            },
                          ]}
                        >

                          <Text
                            style={[
                              styles.filterCountText,

                              isSelected && {
                                color: option.color,
                              },
                            ]}
                          >
                            {
                              hasLoaded
                                ? option.count
                                : "–"
                            }
                          </Text>

                        </View>

                      </Button>

                    );

                  })}

                </View>

              </View>


              {/* ===============================
                  TICKET LIST HEADING
              =============================== */}

              <View style={styles.listHeader}>

                <View style={styles.listHeadingInfo}>

                  <View style={styles.listTitleRow}>

                    <Ionicons
                      name="list-outline"
                      size={23}
                      color="#a78bfa"
                    />

                    <Text style={styles.listTitle}>
                      Ticket List
                    </Text>

                  </View>

                  <Text style={styles.listSubtitle}>

                    {hasLoaded
                      ? `${filteredTickets.length} of ${totalTickets} tickets`
                      : "Your submitted requests"}

                  </Text>

                </View>


                {/* Refresh Button */}

                <Button

                  style={[
                    styles.refreshButton,

                    (loading || refreshing) &&
                      styles.disabledButton,
                  ]}

                  onPress={() => fetchTickets(true)}

                  disabled={loading || refreshing}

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


              {/* ===============================
                  ERROR MESSAGE
              =============================== */}

              <ErrorMessage
                message={error}
                title="Unable to load tickets"
                onRetry={() => fetchTickets(true)}
                retryText="Try Again"
                disabled={refreshing || loading}
                style={styles.errorBox}
                titleStyle={styles.errorHeading}
                textStyle={styles.errorText}
                retryStyle={styles.retryText}
              />

            </View>

          }


          // ==================================
          // LOADING AND EMPTY STATES
          // ==================================

          ListEmptyComponent={

            loading ? (

              <View style={styles.loadingPanel}>

                <Loader
                  message="Loading your tickets..."
                  size="large"
                  color="#a78bfa"
                  containerStyle={styles.loadingBox}
                  textStyle={styles.loadingText}
                />

              </View>

            ) : !error ? (

              <EmptyState

                icon={
                  tickets.length === 0
                    ? "＋"
                    : "⌕"
                }

                title={
                  tickets.length === 0
                    ? "No tickets yet"
                    : "No matching tickets"
                }

                message={
                  tickets.length === 0
                    ? "Generate your first ticket to report an issue."
                    : "Try changing your search or filter."
                }

                buttonText={
                  tickets.length === 0
                    ? "Generate Ticket"
                    : "Clear Filters"
                }

                onPress={() => {

                  if (tickets.length === 0) {

                    navigation.navigate(
                      "CreateTicket"
                    );

                  } else {

                    setSearch("");

                    setFilter("all");

                  }

                }}

                style={styles.emptyBox}

                iconStyle={styles.emptyIcon}

                iconTextStyle={styles.emptyIconText}

                titleStyle={styles.emptyTitle}

                messageStyle={styles.emptyText}

                buttonStyle={styles.emptyButton}

                buttonTextStyle={styles.emptyButtonText}
              />

            ) : null

          }


          // ==================================
          // FOOTER
          // ==================================

          ListFooterComponent={

            <View style={styles.footerContainer}>

              {!loading &&
                filteredTickets.length > 0 && (

                <View style={styles.footerCount}>

                  <Ionicons
                    name="checkmark-done-outline"
                    size={17}
                    color="#a78bfa"
                  />

                  <Text style={styles.footerText}>

                    Showing {filteredTickets.length}
                    {" of "}
                    {totalTickets} tickets

                  </Text>

                </View>

              )}

              <View style={styles.footerBrandRow}>

                <Ionicons
                  name="pulse"
                  size={20}
                  color="#a78bfa"
                />

                <Text style={styles.footerBrand}>
                  PulseBoard
                </Text>

              </View>

              <Text style={styles.footerCaption}>
                Service Support Portal
              </Text>

              <Text style={styles.copyright}>
                © {new Date().getFullYear()} PulseBoard
              </Text>

            </View>

          }

        />

      </SafeAreaView>

    </View>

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

  ticketList: {
    flex: 1,
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
  },

  listContent: {
    flexGrow: 1,
    paddingHorizontal: 17,
    paddingTop: 24,
    paddingBottom: 30,
  },

  ticketSeparator: {
    height: 12,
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
  // PAGE HEADING
  // ========================================

  pageHeading: {
    marginBottom: 25,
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

  title: {
    color: "#f8fafc",
    fontSize: 34,
    fontWeight: "800",
    letterSpacing: -1,
  },

  subtitle: {
    color: "#94a3b8",
    fontSize: 13,
    lineHeight: 22,
    marginTop: 9,
  },


  // ========================================
  // SECTION HEADING
  // ========================================

  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 13,
  },

  sectionTitle: {
    color: "#f1f5f9",
    fontSize: 17,
    fontWeight: "700",
  },

  sectionCaption: {
    color: "#94a3b8",
    fontSize: 11,
  },


  // ========================================
  // STATISTICS CARDS
  // ========================================

  summaryRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 17,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
    minHeight: 140,

    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 11,
    paddingVertical: 15,
    alignItems: "flex-start",
    justifyContent: "center",
    overflow: "hidden",
  },

  statIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },

  statValue: {
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -1,
  },

  statLabel: {
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 5,
  },


  // ========================================
  // RESOLUTION CARD
  // ========================================

  resolutionCard: {
    position: "relative",

    backgroundColor:
      "rgba(255,255,255,0.025)",

    borderWidth: 1,

    borderColor:
      "rgba(74,222,128,0.18)",

    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
    overflow: "hidden",
  },

  resolutionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 17,
  },

  resolutionHeading: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  resolutionIcon: {
    width: 41,
    height: 41,
    borderRadius: 13,

    backgroundColor:
      "rgba(34,197,94,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(74,222,128,0.18)",

    alignItems: "center",
    justifyContent: "center",
  },

  resolutionInfo: {
    flex: 1,
    minWidth: 0,
  },

  resolutionTitle: {
    color: "#f1f5f9",
    fontSize: 13,
    fontWeight: "700",
  },

  resolutionSubtitle: {
    color: "#94a3b8",
    fontSize: 10,
    lineHeight: 16,
    marginTop: 4,
  },

  resolutionPercentage: {
    color: "#4ade80",
    fontSize: 25,
    fontWeight: "800",
  },

  progressTrack: {
    height: 8,
    borderRadius: 10,

    backgroundColor:
      "rgba(255,255,255,0.08)",

    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
  },

  resolutionFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 13,
  },

  resolutionFooterItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },

  greenDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#4ade80",
  },

  amberDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#fbbf24",
  },

  resolutionFooterText: {
    color: "#94a3b8",
    fontSize: 11,
  },


  // ========================================
  // GENERATE TICKET BUTTON
  // ========================================

  createGradient: {
    borderRadius: 19,
    marginBottom: 23,
    overflow: "hidden",

    borderWidth: 1,

    borderColor:
      "rgba(196,181,253,0.30)",
  },

  createButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 15,
    minHeight: 78,
  },

  createIcon: {
    width: 44,
    height: 44,
    borderRadius: 13,

    backgroundColor:
      "rgba(255,255,255,0.15)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.20)",

    alignItems: "center",
    justifyContent: "center",
  },

  createInfo: {
    flex: 1,
    minWidth: 0,
  },

  createTitle: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },

  createSubtitle: {
    color: "#e0e7ff",
    fontSize: 11,
    lineHeight: 17,
    marginTop: 5,
  },


  // ========================================
  // SEARCH PANEL
  // ========================================

  searchPanel: {
    backgroundColor:
      "rgba(255,255,255,0.04)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.10)",

    borderRadius: 20,
    padding: 14,
    marginBottom: 23,
  },

  searchPanelHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginBottom: 15,
  },

  searchPanelTitle: {
    color: "#e2e8f0",
    fontSize: 15,
    fontWeight: "700",
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,

    backgroundColor:
      "rgba(8,15,30,0.55)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.12)",

    borderRadius: 13,
    paddingHorizontal: 12,
    marginBottom: 14,
  },

  focusedSearch: {
    borderColor: "#a78bfa",

    backgroundColor:
      "rgba(139,92,246,0.07)",
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    fontSize: 13,
    color: "#f1f5f9",
    paddingVertical: 12,
  },

  clearButton: {
    width: 32,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },


  // ========================================
  // SEGMENTED FILTERS
  // ========================================

  filterRow: {
    flexDirection: "row",
    gap: 7,
  },

  filterButton: {
    flex: 1,
    minWidth: 0,

    backgroundColor:
      "rgba(8,15,30,0.40)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.07)",

    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },

  filterText: {
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: "700",
  },

  filterCount: {
    minWidth: 24,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 7,

    backgroundColor:
      "rgba(255,255,255,0.05)",

    alignItems: "center",
  },

  filterCountText: {
    color: "#94a3b8",
    fontSize: 10,
    fontWeight: "700",
  },


  // ========================================
  // TICKET LIST HEADER
  // ========================================

  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 16,
  },

  listHeadingInfo: {
    flex: 1,
    minWidth: 0,
  },

  listTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  listTitle: {
    color: "#f1f5f9",
    fontSize: 19,
    fontWeight: "700",
  },

  listSubtitle: {
    color: "#94a3b8",
    fontSize: 11,
    marginTop: 7,
  },

  refreshButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    minHeight: 44,

    backgroundColor:
      "rgba(139,92,246,0.09)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.22)",

    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  refreshText: {
    color: "#c4b5fd",
    fontSize: 11,
    fontWeight: "700",
  },

  disabledButton: {
    opacity: 0.5,
  },


  // ========================================
  // LOADING STATE
  // ========================================

  loadingPanel: {
    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.10)",

    borderRadius: 20,
    marginTop: 5,
  },

  loadingBox: {
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 25,
  },

  loadingText: {
    color: "#94a3b8",
    fontSize: 12,
    marginTop: 13,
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
    marginBottom: 16,
  },

  errorHeading: {
    color: "#fda4af",
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 7,
  },

  errorText: {
    color: "#fecdd3",
    fontSize: 12,
    lineHeight: 20,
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

  emptyBox: {
    backgroundColor:
      "rgba(255,255,255,0.04)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.16)",

    borderRadius: 22,
    paddingHorizontal: 22,
    paddingVertical: 35,
    alignItems: "center",
    marginTop: 5,
  },

  emptyIcon: {
    width: 65,
    height: 65,
    borderRadius: 20,

    backgroundColor:
      "rgba(139,92,246,0.12)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.25)",

    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },

  emptyIconText: {
    color: "#c4b5fd",
    fontSize: 34,
    fontWeight: "600",
  },

  emptyTitle: {
    color: "#f1f5f9",
    fontSize: 19,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 9,
  },

  emptyText: {
    color: "#94a3b8",
    fontSize: 12,
    lineHeight: 21,
    textAlign: "center",
  },

  emptyButton: {
    backgroundColor: "#7c3aed",
    borderRadius: 12,
    paddingHorizontal: 21,
    paddingVertical: 14,
    marginTop: 22,

    borderWidth: 1,

    borderColor:
      "rgba(196,181,253,0.25)",
  },

  emptyButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
  },


  // ========================================
  // FOOTER
  // ========================================

  footerContainer: {
    marginTop: 24,
    paddingTop: 23,
    paddingBottom: 10,
    alignItems: "center",

    borderTopWidth: 1,

    borderTopColor:
      "rgba(255,255,255,0.08)",
  },

  footerCount: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginBottom: 19,
  },

  footerText: {
    color: "#94a3b8",
    fontSize: 11,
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

  footerCaption: {
    color: "#94a3b8",
    fontSize: 11,
    textAlign: "center",
    marginTop: 8,
  },

  copyright: {
    color: "#78869e",
    fontSize: 10,
    textAlign: "center",
    marginTop: 8,
  },

});