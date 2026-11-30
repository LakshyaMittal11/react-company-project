import React from "react";

import {
  View,
  Text,
  ActivityIndicator,
} from "react-native";


export default function Loader({

  message = "Loading...",

  color = "#34495e",

  size = "large",

  containerStyle,

  textStyle,

}) {

  return (

    <View style={containerStyle}>

      {/* Loading Indicator */}

      <ActivityIndicator
        size={size}
        color={color}
      />


      {/* Loading Message */}

      <Text style={textStyle}>

        {message}

      </Text>

    </View>

  );

}