import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import TicketBadge from "./TicketBadge";
import Button from "./Button";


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


// Default Colors

const defaultColors = {
  color: "#68737e",
  background: "#eef2f5",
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
// REUSABLE TICKET CARD
// ==========================================

export default function TicketCard({

  ticket,

  onPress,

}) {

  const ticketTheme =
    statusColors[ticket.status] || defaultColors;


  return (

    <View style={styles.ticketCard}>

      {/* Ticket Header */}

      <View style={styles.cardHeader}>

        <View style={styles.ticketReference}>

          <View
            style={[
              styles.ticketIndicator,
              {
                backgroundColor: ticketTheme.color,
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
          style={styles.badgeAlignment}
        />

      </View>


      {/* Ticket Body */}

      <View style={styles.cardBody}>

        {/* Ticket Title */}

        <Text style={styles.ticketTitle}>

          {ticket.title}

        </Text>


        {/* Ticket Description */}

        <Text
          style={styles.description}
          numberOfLines={2}
        >

          {ticket.description}

        </Text>


        {/* Service */}

        <View style={styles.serviceRow}>

          <Text style={styles.serviceLabel}>

            Service ID

          </Text>

          <Text style={styles.serviceValue}>

            #{ticket.serviceId}

          </Text>

        </View>


        <View style={styles.divider} />


        {/* Current Status */}

        <View style={styles.detailRow}>

          <Text style={styles.detailLabel}>

            Current Status

          </Text>

          <TicketBadge
            value={ticket.status}
            colors={statusColors}
            style={styles.badgeAlignment}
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
            style={styles.badgeAlignment}
          />

        </View>


        {/* Pending Assignment */}

        {ticket.assignmentStatus === "pending" ? (

          <View style={styles.pendingBox}>

            <Text style={styles.pendingTitle}>

              Awaiting Assignment

            </Text>

            <Text style={styles.pendingText}>

              Waiting for an available engineer.

            </Text>

          </View>

        ) : null}


        <View style={styles.divider} />


        {/* Created Date */}

        <View style={styles.dateRow}>

          <Text style={styles.dateLabel}>

            Created

          </Text>

          <Text style={styles.dateText}>

            {formatDate(ticket.createdAt)}

          </Text>

        </View>


        {/* Resolved Date */}

        {ticket.resolvedAt ? (

          <View style={styles.dateRow}>

            <Text style={styles.dateLabel}>

              Resolved

            </Text>

            <Text style={styles.resolvedDate}>

              {formatDate(ticket.resolvedAt)}

            </Text>

          </View>

        ) : null}

      </View>


      {/* Reusable View Details Button */}

      <Button

        style={styles.detailsButton}

        activeOpacity={0.8}

        onPress={onPress}

        accessibilityRole="button"

        accessibilityLabel={
          `View details for ticket ${ticket.id}`
        }

      >

        <Text style={styles.detailsButtonText}>

          View Ticket Details

        </Text>

        <Text style={styles.arrow}>

          ›

        </Text>

      </Button>

    </View>

  );

}


// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({

  ticketCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#dce0e5",
    borderRadius: 4,
    marginBottom: 14,
    overflow: "hidden",
  },

  cardHeader: {
    backgroundColor: "#fafbfc",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#dce0e5",
    gap: 10,
  },

  ticketReference: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },

  ticketIndicator: {
    width: 4,
    height: 19,
    borderRadius: 1,
  },

  ticketId: {
    color: "#68737e",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.5,
  },

  cardBody: {
    padding: 15,
  },

  ticketTitle: {
    color: "#25313c",
    fontSize: 17,
    fontWeight: "600",
    lineHeight: 24,
    marginBottom: 7,
  },

  description: {
    color: "#68737e",
    fontSize: 12,
    lineHeight: 20,
    marginBottom: 13,
  },

  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },

  serviceLabel: {
    color: "#68737e",
    fontSize: 12,
  },

  serviceValue: {
    color: "#344150",
    fontSize: 12,
    fontWeight: "600",
  },

  divider: {
    height: 1,
    backgroundColor: "#e5e8eb",
    marginVertical: 13,
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },

  detailLabel: {
    color: "#68737e",
    fontSize: 12,
    fontWeight: "500",
  },

  badgeAlignment: {
    alignSelf: "auto",
  },

  pendingBox: {
    backgroundColor: "#fbf6eb",
    borderWidth: 1,
    borderColor: "#eadfc7",
    borderLeftWidth: 3,
    borderLeftColor: "#c28a26",
    borderRadius: 3,
    padding: 11,
    marginTop: 5,
  },

  pendingTitle: {
    color: "#94661d",
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 5,
  },

  pendingText: {
    color: "#94661d",
    fontSize: 11,
    lineHeight: 18,
  },

  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 7,
  },

  dateLabel: {
    color: "#68737e",
    fontSize: 11,
  },

  dateText: {
    flex: 1,
    textAlign: "right",
    color: "#344150",
    fontSize: 11,
    lineHeight: 17,
  },

  resolvedDate: {
    flex: 1,
    textAlign: "right",
    color: "#27834d",
    fontSize: 11,
    fontWeight: "500",
    lineHeight: 17,
  },

  detailsButton: {
    backgroundColor: "#f8f9fa",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#dce0e5",
    paddingHorizontal: 15,
    paddingVertical: 11,
    minHeight: 46,
  },

  detailsButtonText: {
    color: "#34495e",
    fontSize: 13,
    fontWeight: "600",
  },

  arrow: {
    color: "#34495e",
    fontSize: 25,
  },

});