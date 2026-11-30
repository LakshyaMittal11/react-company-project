import React from "react";

import {
  View,
  Text,
  StyleSheet,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";

import { Ionicons } from "@expo/vector-icons";

import Button from "./Button";


export default function ErrorMessage({

  message,

  title,

  description,

  onRetry,

  retryText = "Try Again",

  disabled = false,

  style,

  titleStyle,

  textStyle,

  retryStyle,

}) {

  // Do not display if there is no error

  if (!message) return null;


  return (

    <View
      style={[
        styles.container,
        style,
      ]}
      accessibilityLiveRegion="polite"
    >

      {/* Red Glass Gradient Background */}

      <LinearGradient

        pointerEvents="none"

        colors={[
          "rgba(244,63,94,0.10)",
          "rgba(244,63,94,0.025)",
        ]}

        start={{ x: 0, y: 0 }}

        end={{ x: 1, y: 1 }}

        style={StyleSheet.absoluteFillObject}

      />


      <View style={styles.contentRow}>

        {/* Warning Icon */}

        <View style={styles.iconContainer}>

          <Ionicons
            name="alert-circle-outline"
            size={25}
            color="#fb7185"
          />

        </View>


        <View style={styles.content}>

          {/* Optional Error Title */}

          {title ? (

            <Text
              style={[
                styles.title,
                titleStyle,
              ]}
            >

              {title}

            </Text>

          ) : null}


          {/* Error Message */}

          <Text
            style={[
              styles.message,
              textStyle,
            ]}
          >

            {message}

          </Text>


          {/* Optional Error Description */}

          {description ? (

            <Text
              style={[
                styles.description,
                textStyle,
              ]}
            >

              {description}

            </Text>

          ) : null}


          {/* Optional Reusable Retry Button */}

          {onRetry ? (

            <Button

              onPress={onRetry}

              disabled={disabled}

              activeOpacity={0.8}

              style={styles.retryButton}

              accessibilityLabel={retryText}

            >

              <Ionicons
                name="refresh-outline"
                size={17}
                color="#fda4af"
              />

              <Text
                style={[
                  styles.retryText,
                  retryStyle,
                ]}
              >

                {retryText}

              </Text>

            </Button>

          ) : null}

        </View>

      </View>

    </View>

  );

}


// ==========================================
// DARK AURORA ERROR MESSAGE STYLES
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // GLASS ERROR CONTAINER
  // ========================================

  container: {

    position: "relative",

    backgroundColor:
      "rgba(244,63,94,0.055)",

    borderWidth: 1,

    borderColor:
      "rgba(251,113,133,0.25)",

    borderLeftWidth: 3,

    borderLeftColor: "#fb7185",

    borderRadius: 16,

    padding: 15,

    marginBottom: 16,

    overflow: "hidden",

  },


  // ========================================
  // CONTENT ROW
  // ========================================

  contentRow: {

    flexDirection: "row",

    alignItems: "flex-start",

    gap: 12,

  },


  // ========================================
  // WARNING ICON
  // ========================================

  iconContainer: {

    width: 43,

    height: 43,

    borderRadius: 13,

    backgroundColor:
      "rgba(244,63,94,0.12)",

    borderWidth: 1,

    borderColor:
      "rgba(251,113,133,0.22)",

    alignItems: "center",

    justifyContent: "center",

  },


  // ========================================
  // ERROR CONTENT
  // ========================================

  content: {

    flex: 1,

    minWidth: 0,

  },


  // ========================================
  // ERROR TITLE
  // ========================================

  title: {

    color: "#fda4af",

    fontSize: 14,

    fontWeight: "700",

    lineHeight: 21,

    marginBottom: 7,

  },


  // ========================================
  // ERROR MESSAGE
  // ========================================

  message: {

    color: "#fecdd3",

    fontSize: 12,

    lineHeight: 21,

  },


  // ========================================
  // ERROR DESCRIPTION
  // ========================================

  description: {

    color: "#94a3b8",

    fontSize: 11,

    lineHeight: 19,

    marginTop: 8,

  },


  // ========================================
  // RETRY BUTTON
  // ========================================

  retryButton: {

    alignSelf: "flex-start",

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    gap: 7,

    minHeight: 42,

    backgroundColor:
      "rgba(244,63,94,0.10)",

    borderWidth: 1,

    borderColor:
      "rgba(251,113,133,0.25)",

    borderRadius: 10,

    paddingHorizontal: 14,

    paddingVertical: 10,

    marginTop: 13,

  },


  // ========================================
  // RETRY BUTTON TEXT
  // ========================================

  retryText: {

    color: "#fda4af",

    fontSize: 12,

    fontWeight: "700",

    textAlign: "center",

  },

});