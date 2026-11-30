import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import { Ionicons } from "@expo/vector-icons";

import TicketBadge from "./TicketBadge";
import Button from "./Button";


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


// ==========================================
// SEVERITY COLORS
// ==========================================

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


// ==========================================
// ASSIGNMENT COLORS
// ==========================================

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


// Default Colors

const defaultColors = {
  color: "#94a3b8",
  background: "rgba(148,163,184,0.12)",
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

    <View style={styles.cardWrapper}>

      <View style={styles.ticketCard}>

        {/* Glass Gradient Background */}

        <LinearGradient

          pointerEvents="none"

          colors={[
            "rgba(139,92,246,0.09)",
            "rgba(255,255,255,0.015)",
            "rgba(34,211,238,0.035)",
          ]}

          start={{ x: 0, y: 0 }}

          end={{ x: 1, y: 1 }}

          style={StyleSheet.absoluteFillObject}

        />


        {/* Decorative Top Highlight */}

        <LinearGradient

          pointerEvents="none"

          colors={[
            "transparent",
            ticketTheme.color,
            "transparent",
          ]}

          start={{ x: 0, y: 0 }}

          end={{ x: 1, y: 0 }}

          style={styles.topHighlight}

        />


        {/* =====================================
            TICKET HEADER
        ===================================== */}

        <View style={styles.cardHeader}>

          <View style={styles.ticketReference}>

            <View
              style={[
                styles.ticketIcon,

                {
                  backgroundColor:
                    `${ticketTheme.color}12`,

                  borderColor:
                    `${ticketTheme.color}30`,
                },
              ]}
            >

              <Ionicons
                name="ticket-outline"
                size={22}
                color={ticketTheme.color}
              />

            </View>


            <View style={styles.referenceContent}>

              <Text style={styles.referenceLabel}>

                SUPPORT REQUEST

              </Text>

              <Text style={styles.ticketId}>

                TICKET #{ticket.id}

              </Text>

            </View>

          </View>


          {/* Severity Badge */}

          <TicketBadge

            value={ticket.severity}

            colors={severityColors}

            style={styles.badgeAlignment}

          />

        </View>


        {/* =====================================
            TICKET BODY
        ===================================== */}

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


          {/* =====================================
              SERVICE INFORMATION
          ===================================== */}

          <View style={styles.serviceRow}>

            <View style={styles.serviceInfo}>

              <View style={styles.serviceIcon}>

                <Ionicons
                  name="server-outline"
                  size={19}
                  color="#c4b5fd"
                />

              </View>

              <Text style={styles.serviceLabel}>

                Service ID

              </Text>

            </View>


            <View style={styles.serviceValueBox}>

              <Text style={styles.serviceValue}>

                #{ticket.serviceId}

              </Text>

            </View>

          </View>


          <View style={styles.divider} />


          {/* =====================================
              CURRENT STATUS
          ===================================== */}

          <View style={styles.detailRow}>

            <View style={styles.detailLabelRow}>

              <Ionicons
                name="pulse-outline"
                size={20}
                color="#a78bfa"
              />

              <Text style={styles.detailLabel}>

                Current Status

              </Text>

            </View>


            <TicketBadge

              value={ticket.status}

              colors={statusColors}

              style={styles.badgeAlignment}

            />

          </View>


          {/* =====================================
              ASSIGNMENT STATUS
          ===================================== */}

          <View style={styles.detailRow}>

            <View style={styles.detailLabelRow}>

              <Ionicons
                name="person-circle-outline"
                size={20}
                color="#a78bfa"
              />

              <Text style={styles.detailLabel}>

                Assignment

              </Text>

            </View>


            <TicketBadge

              value={ticket.assignmentStatus}

              colors={assignmentColors}

              style={styles.badgeAlignment}

            />

          </View>


          {/* =====================================
              PENDING ASSIGNMENT INFORMATION
          ===================================== */}

          {ticket.assignmentStatus === "pending" ? (

            <View style={styles.pendingBox}>

              <View style={styles.pendingIcon}>

                <Ionicons
                  name="hourglass-outline"
                  size={21}
                  color="#fbbf24"
                />

              </View>


              <View style={styles.pendingContent}>

                <Text style={styles.pendingTitle}>

                  Awaiting Assignment

                </Text>

                <Text style={styles.pendingText}>

                  Waiting for an available engineer.

                </Text>

              </View>

            </View>

          ) : null}


          <View style={styles.divider} />


          {/* =====================================
              TICKET ACTIVITY
          ===================================== */}

          <View style={styles.activityHeading}>

            <Ionicons
              name="time-outline"
              size={16}
              color="#94a3b8"
            />

            <Text style={styles.activityLabel}>

              TICKET ACTIVITY

            </Text>

          </View>


          {/* Created Date */}

          <View style={styles.dateRow}>

            <View style={styles.dateLabelRow}>

              <Ionicons
                name="calendar-outline"
                size={16}
                color="#94a3b8"
              />

              <Text style={styles.dateLabel}>

                Created

              </Text>

            </View>


            <Text style={styles.dateText}>

              {formatDate(ticket.createdAt)}

            </Text>

          </View>


          {/* Resolved Date */}

          {ticket.resolvedAt ? (

            <View style={styles.dateRow}>

              <View style={styles.dateLabelRow}>

                <Ionicons
                  name="checkmark-circle-outline"
                  size={16}
                  color="#4ade80"
                />

                <Text style={styles.dateLabel}>

                  Resolved

                </Text>

              </View>


              <Text style={styles.resolvedDate}>

                {formatDate(ticket.resolvedAt)}

              </Text>

            </View>

          ) : null}

        </View>


        {/* =====================================
            VIEW DETAILS BUTTON
        ===================================== */}

        <View style={styles.cardFooter}>

          <LinearGradient

            colors={[
              "#7c3aed",
              "#6366f1",
              "#4f46e5",
            ]}

            start={{ x: 0, y: 0 }}

            end={{ x: 1, y: 1 }}

            style={styles.buttonGradient}

          >

            <Button

              style={styles.detailsButton}

              activeOpacity={0.8}

              onPress={onPress}

              accessibilityRole="button"

              accessibilityLabel={
                `View details for ticket ${ticket.id}`
              }

            >

              <View style={styles.buttonContent}>

                <Ionicons
                  name="document-text-outline"
                  size={20}
                  color="#ffffff"
                />

                <Text style={styles.detailsButtonText}>

                  View Ticket Details

                </Text>

              </View>


              <View style={styles.arrowContainer}>

                <Ionicons
                  name="arrow-forward-outline"
                  size={19}
                  color="#ffffff"
                />

              </View>

            </Button>

          </LinearGradient>

        </View>

      </View>

    </View>

  );

}


// ==========================================
// DARK AURORA TICKET CARD STYLES
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // CARD WRAPPER
  // ========================================

  cardWrapper: {

    marginBottom: 20,

    borderRadius: 22,

    shadowColor: "#000000",

    shadowOffset: {
      width: 0,
      height: 6,
    },

    shadowOpacity: 0.25,

    shadowRadius: 15,

    elevation: 4,

  },


  // ========================================
  // MAIN GLASS CARD
  // ========================================

  ticketCard: {

    position: "relative",

    backgroundColor:
      "rgba(24,29,50,0.85)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.20)",

    borderRadius: 22,

    overflow: "hidden",

  },


  topHighlight: {

    position: "absolute",

    top: 0,

    left: 20,

    right: 20,

    height: 1.5,

    opacity: 0.7,

  },


  // ========================================
  // CARD HEADER
  // ========================================

  cardHeader: {

    backgroundColor:
      "rgba(255,255,255,0.025)",

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    paddingHorizontal: 17,

    paddingVertical: 16,

    borderBottomWidth: 1,

    borderBottomColor:
      "rgba(255,255,255,0.08)",

    gap: 10,

  },


  ticketReference: {

    flex: 1,

    minWidth: 0,

    flexDirection: "row",

    alignItems: "center",

    gap: 11,

  },


  ticketIcon: {

    width: 43,

    height: 43,

    borderRadius: 13,

    borderWidth: 1,

    alignItems: "center",

    justifyContent: "center",

  },


  referenceContent: {

    flex: 1,

    minWidth: 0,

  },


  referenceLabel: {

    color: "#94a3b8",

    fontSize: 8,

    fontWeight: "700",

    letterSpacing: 0.8,

    marginBottom: 5,

  },


  ticketId: {

    color: "#c4b5fd",

    fontSize: 12,

    fontWeight: "700",

    letterSpacing: 0.5,

  },


  // ========================================
  // CARD BODY
  // ========================================

  cardBody: {

    paddingHorizontal: 17,

    paddingTop: 19,

    paddingBottom: 12,

  },


  ticketTitle: {

    color: "#f8fafc",

    fontSize: 21,

    fontWeight: "800",

    letterSpacing: -0.4,

    lineHeight: 29,

    marginBottom: 9,

  },


  description: {

    color: "#94a3b8",

    fontSize: 13,

    lineHeight: 22,

    marginBottom: 19,

  },


  // ========================================
  // SERVICE INFORMATION
  // ========================================

  serviceRow: {

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "space-between",

    backgroundColor:
      "rgba(8,15,30,0.35)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.07)",

    borderRadius: 12,

    padding: 10,

    gap: 10,

  },


  serviceInfo: {

    flex: 1,

    flexDirection: "row",

    alignItems: "center",

    gap: 9,

  },


  serviceIcon: {

    width: 35,

    height: 35,

    borderRadius: 10,

    backgroundColor:
      "rgba(139,92,246,0.12)",

    alignItems: "center",

    justifyContent: "center",

  },


  serviceLabel: {

    flexShrink: 1,

    color: "#94a3b8",

    fontSize: 12,

    fontWeight: "500",

  },


  serviceValueBox: {

    backgroundColor:
      "rgba(139,92,246,0.10)",

    borderRadius: 7,

    paddingHorizontal: 11,

    paddingVertical: 7,

  },


  serviceValue: {

    color: "#c4b5fd",

    fontSize: 12,

    fontWeight: "700",

  },


  // ========================================
  // DIVIDER
  // ========================================

  divider: {

    height: 1,

    backgroundColor:
      "rgba(255,255,255,0.08)",

    marginVertical: 17,

  },


  // ========================================
  // STATUS INFORMATION
  // ========================================

  detailRow: {

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    gap: 10,

    marginBottom: 12,

  },


  detailLabelRow: {

    flex: 1,

    flexDirection: "row",

    alignItems: "center",

    gap: 9,

  },


  detailLabel: {

    flexShrink: 1,

    color: "#cbd5e1",

    fontSize: 12,

    fontWeight: "500",

  },


  badgeAlignment: {

    alignSelf: "auto",

  },


  // ========================================
  // PENDING ASSIGNMENT BOX
  // ========================================

  pendingBox: {

    flexDirection: "row",

    alignItems: "flex-start",

    backgroundColor:
      "rgba(251,191,36,0.06)",

    borderWidth: 1,

    borderColor:
      "rgba(251,191,36,0.20)",

    borderLeftWidth: 3,

    borderLeftColor: "#fbbf24",

    borderRadius: 12,

    padding: 12,

    marginTop: 6,

    gap: 10,

  },


  pendingIcon: {

    width: 38,

    height: 38,

    borderRadius: 11,

    backgroundColor:
      "rgba(251,191,36,0.12)",

    alignItems: "center",

    justifyContent: "center",

  },


  pendingContent: {

    flex: 1,

    minWidth: 0,

  },


  pendingTitle: {

    color: "#fbbf24",

    fontSize: 12,

    fontWeight: "700",

    marginBottom: 5,

  },


  pendingText: {

    color: "#cbd5e1",

    fontSize: 11,

    lineHeight: 19,

  },


  // ========================================
  // TICKET ACTIVITY
  // ========================================

  activityHeading: {

    flexDirection: "row",

    alignItems: "center",

    gap: 7,

    marginBottom: 14,

  },


  activityLabel: {

    color: "#94a3b8",

    fontSize: 9,

    fontWeight: "700",

    letterSpacing: 1.1,

  },


  // ========================================
  // DATE INFORMATION
  // ========================================

  dateRow: {

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "flex-start",

    gap: 10,

    marginBottom: 10,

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


  dateText: {

    flex: 1,

    textAlign: "right",

    color: "#cbd5e1",

    fontSize: 11,

    fontWeight: "500",

    lineHeight: 19,

  },


  resolvedDate: {

    flex: 1,

    textAlign: "right",

    color: "#4ade80",

    fontSize: 11,

    fontWeight: "600",

    lineHeight: 19,

  },


  // ========================================
  // CARD FOOTER
  // ========================================

  cardFooter: {

    paddingHorizontal: 17,

    paddingBottom: 17,

    paddingTop: 4,

  },


  // ========================================
  // GRADIENT BUTTON
  // ========================================

  buttonGradient: {

    borderRadius: 13,

    borderWidth: 1,

    borderColor:
      "rgba(196,181,253,0.25)",

    overflow: "hidden",

  },


  detailsButton: {

    flexDirection: "row",

    justifyContent: "space-between",

    alignItems: "center",

    paddingHorizontal: 14,

    paddingVertical: 10,

    minHeight: 53,

    gap: 10,

  },


  buttonContent: {

    flex: 1,

    flexDirection: "row",

    alignItems: "center",

    gap: 10,

  },


  detailsButtonText: {

    flexShrink: 1,

    color: "#ffffff",

    fontSize: 13,

    fontWeight: "700",

    letterSpacing: 0.2,

  },


  arrowContainer: {

    width: 31,

    height: 31,

    borderRadius: 9,

    backgroundColor:
      "rgba(255,255,255,0.13)",

    alignItems: "center",

    justifyContent: "center",

  },

});