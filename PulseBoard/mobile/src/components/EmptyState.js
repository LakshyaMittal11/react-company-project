import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import Button from "./Button";


export default function EmptyState({

  title,

  message,

  icon,

  buttonText,

  onPress,

  style,

  titleStyle,

  messageStyle,

  iconStyle,

  iconTextStyle,

  buttonStyle,

  buttonTextStyle,

}) {

  return (

    <View
      style={[
        styles.container,
        style,
      ]}
    >

      {/* Glass Gradient Background */}

      <LinearGradient

        pointerEvents="none"

        colors={[
          "rgba(139,92,246,0.08)",
          "rgba(255,255,255,0.015)",
          "rgba(34,211,238,0.04)",
        ]}

        start={{ x: 0, y: 0 }}

        end={{ x: 1, y: 1 }}

        style={StyleSheet.absoluteFillObject}

      />


      {/* Optional Icon */}

      {icon ? (

        <View
          style={[
            styles.iconContainer,
            iconStyle,
          ]}
        >

          <Text
            style={[
              styles.iconText,
              iconTextStyle,
            ]}
          >

            {icon}

          </Text>

        </View>

      ) : null}


      {/* Empty State Title */}

      <Text
        style={[
          styles.title,
          titleStyle,
        ]}
      >

        {title}

      </Text>


      {/* Empty State Message */}

      <Text
        style={[
          styles.message,
          messageStyle,
        ]}
      >

        {message}

      </Text>


      {/* Optional Reusable Button */}

      {buttonText && onPress ? (

        <Button

          title={buttonText}

          onPress={onPress}

          activeOpacity={0.8}

          style={[
            styles.actionButton,
            buttonStyle,
          ]}

          textStyle={[
            styles.actionButtonText,
            buttonTextStyle,
          ]}

        />

      ) : null}

    </View>

  );

}


// ==========================================
// DARK AURORA EMPTY STATE STYLES
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // GLASS CONTAINER
  // ========================================

  container: {

    position: "relative",

    backgroundColor:
      "rgba(255,255,255,0.035)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.18)",

    borderRadius: 22,

    paddingHorizontal: 22,

    paddingVertical: 32,

    alignItems: "center",

    justifyContent: "center",

    overflow: "hidden",

    marginVertical: 6,

  },


  // ========================================
  // ICON CONTAINER
  // ========================================

  iconContainer: {

    width: 72,

    height: 72,

    borderRadius: 22,

    backgroundColor:
      "rgba(139,92,246,0.12)",

    borderWidth: 1,

    borderColor:
      "rgba(167,139,250,0.30)",

    alignItems: "center",

    justifyContent: "center",

    marginBottom: 20,

    shadowColor: "#8b5cf6",

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.20,

    shadowRadius: 15,

  },


  // ========================================
  // ICON TEXT
  // ========================================

  iconText: {

    color: "#c4b5fd",

    fontSize: 34,

    fontWeight: "600",

    textAlign: "center",

  },


  // ========================================
  // TITLE
  // ========================================

  title: {

    color: "#f1f5f9",

    fontSize: 19,

    fontWeight: "700",

    textAlign: "center",

    letterSpacing: -0.3,

    marginBottom: 10,

  },


  // ========================================
  // MESSAGE
  // ========================================

  message: {

    color: "#94a3b8",

    fontSize: 13,

    lineHeight: 22,

    textAlign: "center",

    maxWidth: 300,

  },


  // ========================================
  // ACTION BUTTON
  // ========================================

  actionButton: {

    backgroundColor: "#7c3aed",

    borderWidth: 1,

    borderColor:
      "rgba(196,181,253,0.30)",

    borderRadius: 13,

    minHeight: 46,

    paddingHorizontal: 24,

    paddingVertical: 13,

    alignItems: "center",

    justifyContent: "center",

    marginTop: 22,

    shadowColor: "#8b5cf6",

    shadowOffset: {
      width: 0,
      height: 4,
    },

    shadowOpacity: 0.25,

    shadowRadius: 10,

    elevation: 3,

  },


  // ========================================
  // ACTION BUTTON TEXT
  // ========================================

  actionButtonText: {

    color: "#ffffff",

    fontSize: 13,

    fontWeight: "700",

    letterSpacing: 0.2,

    textAlign: "center",

  },

});