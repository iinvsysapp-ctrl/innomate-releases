import React, { useState } from "react";
import { PADDING, MARGIN, width, FONT_FAMILY_SEMIBOLD } from "../../config/theme";
import { View, Text, StyleSheet, Pressable, SafeAreaView } from "react-native";
import { elementProps } from "@packages/shared";

const TouchableAlertInput = (props) => {
  const alertfun = (trueFalseStatus) => {
    let alertData = {
      title: props.value.title,
      description: props.value.description,
      showInputBox: props.value.showInputBox,
      noOfButtons: props.value.NumberOfButtons,
      buttonOne: props.value.buttonText.buttonOne,
      buttonTwo: props.value.buttonText.buttonTwo,
    };

    props.showInputAlert(trueFalseStatus, alertData);
  };

  return (
    <SafeAreaView
          {...elementProps("touchableAlertInput_Container")}>
      <View>
        <Pressable
        	{...elementProps("TouchableAlertInput_Button")}
          style={{
            borderRadius: 25,
            width: width,
            paddingVertical: 15,
            margin: 0,
            color: "grey",
          }}
          onPress={() => alertfun(true)}
          activeOpacity={0.5}
          android_ripple={{ color: "#101010", borderless: false }}
        >
          <Text
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
              fontSize: 15,
              color: "white",
              marginLeft: 15,
              marginVertical: 5,
            }}
          >
            {props.title}
          </Text>
          <Text
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
              fontSize: 13,
              color: "#9A9A9B",
              marginLeft: 15,
              marginVertical: 0,
              bottom: 7,
              width: width - PADDING * 4 - MARGIN * 4,
            }}
          >
            {props.description}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({});

export default TouchableAlertInput;
