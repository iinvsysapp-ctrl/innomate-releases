import React, { useEffect } from "react";
import { View, Text, TouchableOpacity, BackHandler, Platform } from "react-native";
import { BlurView } from "@react-native-community/blur";
import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import {
  BUTTON_TEXT_COLOR,
  COLOR_1,
  COLOR_2,
  PRIMARY,
  PRIMARY_COLOR,
  height,
  width,
} from "../config/theme";
import LinearGradient from "react-native-linear-gradient";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { elementProps } from "../helper/elementid";

const PressableEx = withPreventDoubleClick(TouchableOpacity);
const ScheduleSelector = (props) => {
  const backAction = () => {
    props.closeView();
    return true;
  };

  useEffect(() => {
    const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => {
      backHandler.remove();
    };
  }, []);
  return (
    <View
      style={{
        display: "flex",
        justifyContent: "space-evenly",
        alignItems: "center",
        backgroundColor: "blue",
        height: Platform.OS == "ios" ? height / 2.5 : height / 2,
        width: width / 1.2,
      }}
    >
      <View
        style={{
          borderRadius: 15,
          borderColor: PRIMARY,
          borderWidth: 0.5,
          width: "100%",
          height: "70%",
          justifyContent: "space-evenly",
          alignItems: "center",
        }}
      >
        <View style={{ width: "80%" }}>
          <PressableEx
            style={{
              width: "100%",
            }}
            onPress={props.normal_Schedule}
          >
            <LinearGradient
              colors={[COLOR_1, COLOR_2]}
              style={{
                borderRadius: 15,
              }}
            >
              <Text
                {...elementProps("SelectSchedule_ScheduleOn_Button")}
                style={{
                  textAlign: "center",
                  color: BUTTON_TEXT_COLOR,
                  fontSize: 16,
                  fontWeight: "400",
                  paddingVertical: 8,
                  paddingHorizontal: 30,
                }}
              >
                {Globalstrings.scheduleForOn}
              </Text>
            </LinearGradient>
          </PressableEx>
        </View>
        <View style={{ width: "80%" }}>
          <PressableEx
            style={{
              width: "100%",
            }}
            onPress={props.Inverse_Schedule}
          >
            <LinearGradient
              colors={[COLOR_1, COLOR_2]}
              style={{
                borderRadius: 15,
                top: 10,
              }}
            >
              <Text
                {...elementProps("SelectSchedule_ScheduleOF_Button")}
                style={{
                  textAlign: "center",
                  color: BUTTON_TEXT_COLOR,
                  fontSize: 16,
                  fontWeight: "400",
                  paddingVertical: 8,
                  paddingHorizontal: 30,
                }}
              >
                {Globalstrings.inverseSchedule}
              </Text>
            </LinearGradient>
          </PressableEx>
        </View>
      </View>
    </View>
  );
};

export default ScheduleSelector;
