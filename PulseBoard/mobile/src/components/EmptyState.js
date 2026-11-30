import React from "react";

import {
  View,
  Text,
} from "react-native";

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

    <View style={style}>

      {/* Optional Icon */}

      {icon ? (

        <View style={iconStyle}>

          <Text style={iconTextStyle}>

            {icon}

          </Text>

        </View>

      ) : null}


      {/* Empty State Title */}

      <Text style={titleStyle}>

        {title}

      </Text>


      {/* Empty State Message */}

      <Text style={messageStyle}>

        {message}

      </Text>


      {/* Optional Reusable Button */}

      {buttonText && onPress ? (

        <Button

          title={buttonText}

          onPress={onPress}

          style={buttonStyle}

          textStyle={buttonTextStyle}

        />

      ) : null}

    </View>

  );

}