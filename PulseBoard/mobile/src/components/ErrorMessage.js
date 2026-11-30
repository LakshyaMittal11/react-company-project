import React from "react";

import {
  View,
  Text,
} from "react-native";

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

    <View style={style}>

      {/* Optional Error Title */}

      {title ? (

        <Text style={titleStyle}>

          {title}

        </Text>

      ) : null}


      {/* Error Message */}

      <Text style={textStyle}>

        {message}

      </Text>


      {/* Optional Error Description */}

      {description ? (

        <Text style={textStyle}>

          {description}

        </Text>

      ) : null}


      {/* Optional Reusable Retry Button */}

      {onRetry ? (

        <Button

          title={retryText}

          onPress={onRetry}

          disabled={disabled}

          textStyle={retryStyle}

        />

      ) : null}

    </View>

  );

}