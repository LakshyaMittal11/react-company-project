import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";


// ==========================================
// DEFAULT BADGE COLORS
// ==========================================

const defaultColors = {
  color: "#94a3b8",
  background: "rgba(148,163,184,0.12)",
};


// ==========================================
// DARK AURORA BADGE COLORS
// ==========================================

const badgeColors = {

  // Ticket Status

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


  // Ticket Severity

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


  // Assignment Status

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


  // Service Status

  operational: {
    color: "#4ade80",
    background: "rgba(74,222,128,0.12)",
  },

  degraded: {
    color: "#fbbf24",
    background: "rgba(251,191,36,0.12)",
  },

  outage: {
    color: "#fb7185",
    background: "rgba(251,113,133,0.12)",
  },

};


// ==========================================
// REUSABLE TICKET BADGE COMPONENT
// ==========================================

export default function TicketBadge({

  value,

  colors,

  style,

  dotStyle,

  textStyle,

}) {

  // Custom colors get first priority

  const theme =
    colors?.[value] ||
    badgeColors[value] ||
    defaultColors;


  return (

    <View

      accessible

      accessibilityLabel={value || "Unknown"}

      style={[
        styles.badge,

        {
          backgroundColor: theme.background,
          borderColor: theme.borderColor || theme.color,
        },

        style,
      ]}

    >

      {/* Outer Status Dot Ring */}

      <View
        style={[
          styles.dotRing,

          {
            borderColor: theme.color,
          },
        ]}
      >

        {/* Glowing Status Dot */}

        <View
          style={[
            styles.badgeDot,

            {
              backgroundColor: theme.color,
              shadowColor: theme.color,
            },

            dotStyle,
          ]}
        />

      </View>


      {/* Badge Text */}

      <Text
        style={[
          styles.badgeText,

          {
            color: theme.color,
          },

          textStyle,
        ]}
      >

        {value || "Unknown"}

      </Text>

    </View>

  );

}


// ==========================================
// DARK AURORA BADGE STYLES
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // GLASS BADGE CONTAINER
  // ========================================

  badge: {

    alignSelf: "flex-start",

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    gap: 7,

    paddingHorizontal: 10,

    paddingVertical: 6,

    borderRadius: 9,

    borderWidth: 0.7,

  },


  // ========================================
  // OUTER STATUS DOT RING
  // ========================================

  dotRing: {

    width: 12,

    height: 12,

    borderRadius: 6,

    borderWidth: 0.7,

    alignItems: "center",

    justifyContent: "center",

  },


  // ========================================
  // GLOWING STATUS DOT
  // ========================================

  badgeDot: {

    width: 6,

    height: 6,

    borderRadius: 3,

    shadowOffset: {
      width: 0,
      height: 0,
    },

    shadowOpacity: 0.8,

    shadowRadius: 5,

    elevation: 2,

  },


  // ========================================
  // BADGE TEXT
  // ========================================

  badgeText: {

    fontSize: 11,

    fontWeight: "700",

    letterSpacing: 0.2,

    textTransform: "capitalize",

  },

});