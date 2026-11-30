import React from "react";

import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";


export default function Loader({

  message = "Loading...",

  color = "#a78bfa",

  size = "large",

  containerStyle,

  textStyle,

}) {

  return (

    <View
      style={[
        styles.container,
        containerStyle,
      ]}

      accessibilityRole="progressbar"

      accessibilityLabel={message}

      accessibilityState={{
        busy: true,
      }}
    >

      {/* Outer Glow Container */}

      <View
        style={[
          styles.outerRing,
          {
            borderColor: color,
            shadowColor: color,
          },
        ]}
      >

        {/* Gradient Background */}

        <LinearGradient

          pointerEvents="none"

          colors={[
            "rgba(139,92,246,0.18)",
            "rgba(99,102,241,0.06)",
            "rgba(34,211,238,0.08)",
          ]}

          start={{ x: 0, y: 0 }}

          end={{ x: 1, y: 1 }}

          style={styles.gradient}

        />


        {/* Inner Glass Circle */}

        <View style={styles.innerRing}>

          {/* Animated Loading Indicator */}

          <ActivityIndicator

            size={size}

            color={color}

          />

        </View>

      </View>


      {/* Loading Message */}

      <Text
        style={[
          styles.loadingText,
          textStyle,
        ]}
      >

        {message}

      </Text>


      {/* Decorative Loading Dots */}

      <View
        style={styles.dotsContainer}
        accessible={false}
      >

        <View
          style={[
            styles.dot,
            styles.firstDot,
          ]}
        />

        <View
          style={[
            styles.dot,
            styles.secondDot,
          ]}
        />

        <View
          style={[
            styles.dot,
            styles.thirdDot,
          ]}
        />

      </View>

    </View>

  );

}


// ==========================================
// DARK AURORA LOADER STYLES
// ==========================================

const styles = StyleSheet.create({

  // ========================================
  // MAIN CONTAINER
  // ========================================

  container: {

    alignItems: "center",

    justifyContent: "center",

    paddingHorizontal: 15,

    paddingVertical: 25,

  },


  // ========================================
  // OUTER GLOW RING
  // ========================================

  outerRing: {

    position: "relative",

    width: 86,

    height: 86,

    borderRadius: 43,

    borderWidth: 1,

    backgroundColor:
      "rgba(139,92,246,0.06)",

    alignItems: "center",

    justifyContent: "center",

    shadowOffset: {
      width: 0,
      height: 0,
    },

    shadowOpacity: 0.30,

    shadowRadius: 18,

    elevation: 4,

  },


  // ========================================
  // GRADIENT BACKGROUND
  // ========================================

  gradient: {

    ...StyleSheet.absoluteFillObject,

    borderRadius: 43,

  },


  // ========================================
  // INNER GLASS CIRCLE
  // ========================================

  innerRing: {

    width: 66,

    height: 66,

    borderRadius: 33,

    backgroundColor:
      "rgba(8,11,25,0.65)",

    borderWidth: 1,

    borderColor:
      "rgba(255,255,255,0.10)",

    alignItems: "center",

    justifyContent: "center",

  },


  // ========================================
  // LOADING TEXT
  // ========================================

  loadingText: {

    color: "#cbd5e1",

    fontSize: 13,

    fontWeight: "600",

    letterSpacing: 0.3,

    textAlign: "center",

    lineHeight: 22,

    marginTop: 20,

  },


  // ========================================
  // DECORATIVE DOTS
  // ========================================

  dotsContainer: {

    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    gap: 7,

    marginTop: 14,

  },

  dot: {

    width: 6,

    height: 6,

    borderRadius: 3,

  },

  firstDot: {

    backgroundColor: "#8b5cf6",

  },

  secondDot: {

    backgroundColor: "#a78bfa",

  },

  thirdDot: {

    backgroundColor: "#22d3ee",

  },

});