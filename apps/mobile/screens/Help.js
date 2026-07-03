import { FONT_FAMILY_REGULAR, FONT_FAMILY_LIGHT } from "../config/theme";
import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
import { elementProps } from "@packages/shared";
const Help = ({ navigation }) => {
  return (
    <View {...elementProps("Help_Container")}  style={{ flex: 1, backgroundColor: "rgba(173,216,230,0)" }}>
      <BackIcon {...elementProps("Help_BackIcon")} onPress={() => navigation.goBack()} />
      <View  {...elementProps("Help_HeaderContainer")}>
        <Text  {...elementProps("Help_HeaderText")}
          style={{
            fontFamily: FONT_FAMILY_LIGHT,
            fontSize: 25,
            color: "rgba(0,0,0,1)",
            paddingHorizontal: "5%",
          }}
        >
          Help
        </Text>
        <View {...elementProps("Help_OptionsContainer")} style={{ paddingHorizontal: "6%" }}>
          <TouchableOpacity {...elementProps("Help_ReportProblem")}>
            <Text
              style={{
                fontFamily: FONT_FAMILY_REGULAR,
                fontSize: 18,
                color: "rgba(0,0,0,1)",
                paddingTop: 25,
              }}
            >
              Report Problem
            </Text>
          </TouchableOpacity>
          <TouchableOpacity { ...elementProps("Help_CheckForUpdate")}>
            <Text  {...elementProps("Help_CheckForUpdate_Text")}
              style={{
                fontFamily: FONT_FAMILY_REGULAR,
                fontSize: 18,
                color: "rgba(0,0,0,1)",
                paddingTop: 25,
              }}
            >
              Check for update
            </Text>
          </TouchableOpacity>
          <TouchableOpacity  {...elementProps("Help_ContactUs")}>
            <Text  {...elementProps("Help_ContactUs_Text")}
              style={{
                fontFamily: FONT_FAMILY_REGULAR,
                fontSize: 18,
                color: "rgba(0,0,0,1)",
                paddingTop: 25,
              }}
            >
              Contact us
            </Text>
          </TouchableOpacity>
          <TouchableOpacity {...elementProps("Help_TermsAndCondition")}>
            <Text {...elementProps("Help_TermsAndCondition_Text")}
              style={{
                fontFamily: FONT_FAMILY_REGULAR,
                fontSize: 18,
                color: "rgba(0,0,0,1)",
                paddingTop: 25,
              }}
            >
              Terms and Condition
            </Text>
          </TouchableOpacity>
          <TouchableOpacity {...elementProps("Help_About")}>
            <Text {...elementProps("Help_About_Text")}
              style={{
                fontFamily: FONT_FAMILY_REGULAR,
                fontSize: 18,
                color: "rgba(0,0,0,1)",
                paddingTop: 25,
              }}
            >
              About
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const Style = StyleSheet.create({
  container: {
    flex: 1,
  },
});
export default Help;
