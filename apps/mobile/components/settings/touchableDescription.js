import React from "react";
import { width, PADDING, MARGIN, FONT_FAMILY_SEMIBOLD } from "../../config/theme";
import { Text, StyleSheet, Pressable, Touchable, TouchableOpacity } from "react-native";
import withPreventDoubleClick from "../../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import { elementProps } from "@packages/shared";

const PressableEx = withPreventDoubleClick(TouchableOpacity);
const TouchableDescription = (props) => {
  var elementId = props.elementId;
  var viewId = props.viewId;

  const updateData = () => {
    props.dataUpdate(true, elementId, viewId);
  };

  return (
    <PressableEx
      style={{
        borderRadius: 25,
        width: width,
        paddingVertical: 15,
        margin: 0,
        color: "grey",
      }}
      onPress={() => updateData()}
      // activeOpacity= {0.5}
      // android_ripple={{ color: "#101010", borderless: false }}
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
        {Globalstrings[props.title]}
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
        {Globalstrings[props.description]}
      </Text>
    </PressableEx>
  );
};

const styles = StyleSheet.create({});

export default TouchableDescription;
