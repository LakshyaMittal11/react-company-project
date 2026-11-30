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
import TicketCard from "../components/TicketCard";
import Loader from "../components/Loader";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";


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


  // Manage API Request Cancellation

  const requestRef = useRef(null);


  // ==========================================
  // 1. FETCH MOBILE USER TICKETS
  // ==========================================

  const fetchTickets = useCallback(
    async (isRefresh = false) => {

      // Cancel previous request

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
    },
    {
      value: "active",
      label: "Active",
      count: activeTickets,
    },
    {
      value: "resolved",
      label: "Resolved",
      count: resolvedTickets,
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
  // 7. MY TICKETS SCREEN UI
  // ==========================================

  return (

    <SafeAreaView
      style={styles.safeArea}
      edges={["left", "right", "bottom"]}
    >

      <View style={styles.container}>

        {/* Screen Heading */}

        <View style={styles.pageHeading}>

          <Text style={styles.sectionLabel}>
            CUSTOMER SUPPORT
          </Text>

          <Text style={styles.title}>
            Your Support Tickets
          </Text>

          <Text style={styles.subtitle}>
            Track your reported issues and
            engineer updates.
          </Text>

        </View>


        {/* Ticket Summary */}

        <View style={styles.summaryPanel}>

          <View style={styles.summaryItem}>

            <Text style={styles.summaryLabel}>
              Total
            </Text>

            <Text style={styles.totalCount}>
              {hasLoaded ? totalTickets : "–"}
            </Text>

          </View>


          <View style={styles.summaryDivider} />


          <View style={styles.summaryItem}>

            <Text style={styles.summaryLabel}>
              Active
            </Text>

            <Text style={styles.activeCount}>
              {hasLoaded ? activeTickets : "–"}
            </Text>

          </View>


          <View style={styles.summaryDivider} />


          <View style={styles.summaryItem}>

            <Text style={styles.summaryLabel}>
              Resolved
            </Text>

            <Text style={styles.resolvedCount}>
              {hasLoaded ? resolvedTickets : "–"}
            </Text>

          </View>

        </View>


        {/* Search Input */}

        <View style={styles.searchContainer}>

          <Text style={styles.searchIcon}>
            ⌕
          </Text>

          <TextInput
            style={styles.searchInput}
            placeholder="Search by ticket ID, title..."
            placeholderTextColor="#89939e"
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            accessibilityLabel="Search tickets"
          />


          {/* Reusable Clear Button */}

          {search ? (

            <Button
              title="Clear"
              onPress={() => setSearch("")}
              style={styles.clearButton}
              textStyle={styles.clearText}
            />

          ) : null}

        </View>


        {/* Filter Buttons */}

        <View style={styles.filterRow}>

          {filterOptions.map((option) => {

            const isSelected =
              filter === option.value;

            return (

              <Button
                key={option.value}
                title={`${option.label} (${
                  hasLoaded ? option.count : "–"
                })`}
                style={[
                  styles.filterButton,
                  isSelected &&
                    styles.selectedFilter,
                ]}
                textStyle={[
                  styles.filterText,
                  isSelected &&
                    styles.selectedFilterText,
                ]}
                onPress={() =>
                  setFilter(option.value)
                }
                accessibilityRole="button"
                accessibilityState={{
                  selected: isSelected,
                }}
              />

            );

          })}

        </View>


        {/* Ticket List Heading */}

        <View style={styles.listHeader}>

          <View style={styles.listHeadingInfo}>

            <Text style={styles.listTitle}>
              Ticket List
            </Text>

            <Text style={styles.listSubtitle}>

              {hasLoaded
                ? `${filteredTickets.length} of ${totalTickets} tickets`
                : "Your submitted requests"}

            </Text>

          </View>


          {/* Reusable Refresh Button */}

          <Button
            title={
              refreshing
                ? "Refreshing..."
                : "↻ Refresh"
            }
            style={[
              styles.refreshButton,
              (loading || refreshing) &&
                styles.disabledButton,
            ]}
            textStyle={styles.refreshText}
            onPress={() => fetchTickets(true)}
            disabled={loading || refreshing}
          />

        </View>


        {/* Reusable Error Message */}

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


        {/* Reusable Loading State */}

        {loading ? (

          <Loader
            message="Loading tickets..."
            size="large"
            color="#34495e"
            containerStyle={styles.loadingBox}
            textStyle={styles.loadingText}
          />

        ) : (

          /* Ticket List */

          <FlatList
            style={styles.ticketList}
            data={filteredTickets}
            keyExtractor={(item) =>
              String(item.id)
            }
            renderItem={renderTicket}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={
              styles.listContent
            }

            refreshControl={

              <RefreshControl
                refreshing={refreshing}
                onRefresh={() =>
                  fetchTickets(true)
                }
                colors={["#34495e"]}
                tintColor="#34495e"
              />

            }


            /* Reusable Empty State */

            ListEmptyComponent={

              !error ? (

                <EmptyState
                  icon="≡"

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


            /* List Footer */

            ListFooterComponent={

              filteredTickets.length > 0 ? (

                <View style={styles.footerContainer}>

                  <Text style={styles.footerText}>

                    Showing {filteredTickets.length}
                    {" of "}
                    {totalTickets} tickets

                  </Text>

                  <Text style={styles.footerBrand}>
                    PulseBoard | Service Support Portal
                  </Text>

                </View>

              ) : null

            }

          />

        )}

      </View>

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
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
  },


  // ========================================
  // PAGE HEADING
  // ========================================

  pageHeading: {
    marginBottom: 19,
  },

  sectionLabel: {
    color: "#68737e",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1.3,
    marginBottom: 8,
  },

  title: {
    color: "#202b36",
    fontSize: 25,
    fontWeight: "600",
    marginBottom: 7,
  },

  subtitle: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 20,
  },


  // ========================================
  // TICKET SUMMARY
  // ========================================

  summaryPanel: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    marginBottom: 18,
  },

  summaryItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  summaryLabel: {
    color: "#68737e",
    fontSize: 11,
    fontWeight: "500",
    marginBottom: 7,
  },

  totalCount: {
    color: "#25313c",
    fontSize: 25,
    fontWeight: "600",
  },

  activeCount: {
    color: "#a87520",
    fontSize: 25,
    fontWeight: "600",
  },

  resolvedCount: {
    color: "#27834d",
    fontSize: 25,
    fontWeight: "600",
  },

  summaryDivider: {
    width: 1,
    height: 39,
    backgroundColor: "#dce0e5",
  },


  // ========================================
  // SEARCH INPUT
  // ========================================

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    paddingHorizontal: 12,
    marginBottom: 12,
  },

  searchIcon: {
    color: "#68737e",
    fontSize: 25,
    marginRight: 9,
  },

  searchInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 47,
    fontSize: 13,
    color: "#25313c",
    paddingVertical: 10,
  },

  clearButton: {
    paddingVertical: 10,
    paddingLeft: 10,
  },

  clearText: {
    color: "#34495e",
    fontSize: 12,
    fontWeight: "600",
  },


  // ========================================
  // STATUS FILTERS
  // ========================================

  filterRow: {
    flexDirection: "row",
    gap: 7,
    marginBottom: 20,
  },

  filterButton: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    paddingVertical: 12,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
  },

  selectedFilter: {
    backgroundColor: "#34495e",
    borderColor: "#34495e",
  },

  filterText: {
    color: "#344150",
    fontSize: 11,
    fontWeight: "600",
  },

  selectedFilterText: {
    color: "#ffffff",
  },


  // ========================================
  // LIST HEADING
  // ========================================

  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 13,
  },

  listHeadingInfo: {
    flex: 1,
  },

  listTitle: {
    color: "#25313c",
    fontSize: 17,
    fontWeight: "600",
  },

  listSubtitle: {
    color: "#68737e",
    fontSize: 11,
    marginTop: 5,
  },

  refreshButton: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cdd4db",
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 9,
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
  // TICKET LIST
  // ========================================

  ticketList: {
    flex: 1,
  },

  listContent: {
    flexGrow: 1,
    paddingBottom: 25,
  },


  // ========================================
  // LOADING STATE
  // ========================================

  loadingBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
    borderRadius: 3,
    padding: 13,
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
    lineHeight: 19,
  },

  retryText: {
    color: "#bf4444",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 11,
  },


  // ========================================
  // EMPTY STATE
  // ========================================

  emptyBox: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    padding: 25,
    alignItems: "center",
    marginTop: 10,
  },

  emptyIcon: {
    width: 47,
    height: 47,
    backgroundColor: "#eef2f5",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  emptyIconText: {
    color: "#34495e",
    fontSize: 27,
    fontWeight: "600",
  },

  emptyTitle: {
    color: "#25313c",
    fontSize: 17,
    fontWeight: "600",
    marginBottom: 9,
  },

  emptyText: {
    color: "#68737e",
    fontSize: 12,
    textAlign: "center",
    lineHeight: 21,
  },

  emptyButton: {
    backgroundColor: "#34495e",
    borderRadius: 4,
    paddingHorizontal: 20,
    paddingVertical: 13,
    marginTop: 20,
  },

  emptyButtonText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "600",
  },


  // ========================================
  // FOOTER
  // ========================================

  footerContainer: {
    borderTopWidth: 1,
    borderTopColor: "#dce0e5",
    paddingTop: 17,
    paddingBottom: 10,
    marginTop: 8,
    alignItems: "center",
  },

  footerText: {
    color: "#68737e",
    fontSize: 11,
    marginBottom: 9,
  },

  footerBrand: {
    color: "#89939e",
    fontSize: 10,
    textAlign: "center",
  },

});