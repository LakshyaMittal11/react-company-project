import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";


export default function Button({

  title,

  onPress,

  disabled = false,

  loading = false,

  loadingText,

  style,

  textStyle,

  loadingStyle,

  indicatorColor = "#ffffff",

  activeOpacity = 0.75,

  spinnerOnly = false,

  children,

  ...rest

}) {

  const isDisabled = disabled || loading;

  return (

    <TouchableOpacity

      accessibilityRole="button"

      {...rest}

      accessibilityState={{
        ...rest.accessibilityState,
        disabled: isDisabled,
        busy: loading,
      }}

      style={[
        style == null ? styles.button : style,

        isDisabled && styles.disabledButton,
      ]}

      onPress={onPress}

      disabled={isDisabled}

      activeOpacity={activeOpacity}

    >

      {loading ? (

        spinnerOnly ? (

          <ActivityIndicator
            size="small"
            color={indicatorColor}
          />

        ) : (

          <View
            style={[
              styles.loadingContent,
              loadingStyle,
            ]}
          >

            <ActivityIndicator
              size="small"
              color={indicatorColor}
            />

            <Text
              style={[
                styles.buttonText,
                textStyle,
              ]}
            >

              {loadingText || title}

            </Text>

          </View>

        )

      ) : children != null ? (

        children

      ) : (

        <Text
          style={[
            styles.buttonText,
            textStyle,
          ]}
        >

          {title}

        </Text>

      )}

    </TouchableOpacity>

  );

}


// ==========================================
// DARK AURORA BUTTON STYLES
// ==========================================

const styles = StyleSheet.create({

  // Default Primary Button

  button: {
    minHeight: 52,

    backgroundColor: "#7c3aed",

    borderWidth: 1,

    borderColor: "rgba(196,181,253,0.30)",

    borderRadius: 14,

    paddingHorizontal: 20,

    paddingVertical: 14,

    alignItems: "center",

    justifyContent: "center",

    flexDirection: "row",

    gap: 10,

    shadowColor: "#8b5cf6",

    shadowOffset: {
      width: 0,
      height: 5,
    },

    shadowOpacity: 0.25,

    shadowRadius: 12,

    elevation: 4,
  },


  // Default Button Text

  buttonText: {
    color: "#ffffff",

    fontSize: 14,

    fontWeight: "700",

    letterSpacing: 0.2,

    textAlign: "center",
  },


  // Loading Content

  loadingContent: {
    flexDirection: "row",

    alignItems: "center",

    justifyContent: "center",

    gap: 10,
  },


  // Disabled Button

  disabledButton: {
    opacity: 0.5,
  },

});