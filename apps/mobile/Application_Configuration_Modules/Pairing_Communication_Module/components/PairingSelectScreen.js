import React from "react";
import { View, Text, Pressable } from "react-native";
//*************Dependent Module change for multi product**************//
import { BLE, WIFI } from "../config/pairingConfig";
import { PRIMARY, width, FONT_FAMILY_SEMIBOLD } from "../../../config/theme";
import { elementProps } from "@packages/shared";
export const PairingSelectScreen = (props) => {
  return (
    <View
          {...elementProps("PairingSelectScreen_Container")}
      style={{
        width: "100%",
        height: "100%",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <View>
        <Text
          style={{
            fontFamily: FONT_FAMILY_SEMIBOLD,
            fontSize: 20,
            color: PRIMARY,
            padding: 20,
          }}
        >
          Please Select The Pairing Type
        </Text>
      </View>
      <View
        style={{
          overflow: "hidden",
          borderRadius: 35,
          marginHorizontal: 20,
        }}
      >
        <Pressable
        	{...elementProps("PairingSelectScreen_Button1")}
          style={{
            backgroundColor: "#39FFE7",
            height: 50,
            color: "#fff",
            borderRadius: 35,
            alignItems: "center",
            justifyContent: "center",
            marginVertical: 5,
            shadowOffset: {
              width: 2,
              height: 2,
            },
            shadowColor: "black",
            shadowOpacity: 0.2,
            width: width * 0.37,
          }}
          onPressIn={() => {
            props.setPairType(BLE);
          }}
          android_ripple={{
            color: "rgba(0,0,0,0.1)",
            borderless: false,
          }}
        >
          <Text
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
              fontSize: 17,
              color: "black",
              paddingHorizontal: 20,
            }}
          >
            Bluetooth
          </Text>
        </Pressable>
      </View>
      <View
        style={{
          overflow: "hidden",
          borderRadius: 35,
          marginHorizontal: 20,
        }}
      >
        <Pressable
        	{...elementProps("PairingSelectScreen_Button2")}
          style={{
            marginVertical: 5,
            width: width * 0.37,
            height: 50,
            color: "#39FFE7",
            borderRadius: 35,
            borderColor: "#39FFE7",
            borderWidth: 1,
            alignItems: "center",
            justifyContent: "center",
            shadowOffset: {
              width: 2,
              height: 2,
            },
            shadowColor: "black",
          }}
          onPressIn={() => props.setPairType(WIFI)}
          android_ripple={{
            color: "rgba(0,0,0,0.1)",
            borderless: false,
          }}
        >
          <Text
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
              fontSize: 17,
              color: PRIMARY,
              paddingHorizontal: 20,
            }}
          >
            Wifi
          </Text>
        </Pressable>
      </View>
    </View>
  );
};
