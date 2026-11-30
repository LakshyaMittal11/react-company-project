import React from "react";

import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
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

  activeOpacity,

  spinnerOnly = false,

  children,

  ...rest

}) {

  return (

    <TouchableOpacity

      accessibilityRole="button"

      {...rest}

      style={style}

      onPress={onPress}

      disabled={disabled || loading}

      activeOpacity={activeOpacity}

    >

      {loading ? (

        spinnerOnly ? (

          <ActivityIndicator
            size="small"
            color={indicatorColor}
          />

        ) : (

          <View style={loadingStyle}>

            <ActivityIndicator
              size="small"
              color={indicatorColor}
            />

            <Text style={textStyle}>

              {loadingText || title}

            </Text>

          </View>

        )

      ) : children != null ? (

        children

      ) : (

        <Text style={textStyle}>

          {title}

        </Text>

      )}

    </TouchableOpacity>

  );

}