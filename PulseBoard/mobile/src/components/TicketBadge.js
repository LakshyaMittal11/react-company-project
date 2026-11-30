import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";


// Default Badge Colors

const defaultColors = {
  color: "#68737e",
  background: "#eef2f5",
};


// Reusable Ticket Badge Component

export default function TicketBadge({

  value,

  colors,

  style,

  dotStyle,

  textStyle,

}) {

  const theme = colors?.[value] || defaultColors;


  return (

    <View
      style={[
        styles.badge,
        {
          backgroundColor: theme.background,
        },
        style,
      ]}
    >

      {/* Badge Status Dot */}

      <View
        style={[
          styles.badgeDot,
          {
            backgroundColor: theme.color,
          },
          dotStyle,
        ]}
      />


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
// STYLES
// ==========================================

const styles = StyleSheet.create({

  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 3,
  },

  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },

  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    textTransform: "capitalize",
  },

});