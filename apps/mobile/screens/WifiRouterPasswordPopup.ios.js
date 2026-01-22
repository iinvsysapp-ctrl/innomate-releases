import React, { useState } from "react";
import { View, Text, TouchableOpacity, Image, Alert, Linking } from "react-native";
import Dialog from "react-native-dialog";
import CheckBox from "@react-native-community/checkbox";
import {
  height,
  PRIMARY,
  width,
  SECONDARY,
  isDarkMode,
  descriptionColor,
  textColor,
} from "../config/theme";
import Entypo from "react-native-vector-icons/Entypo";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { openSettings } from "react-native-permissions";
import { elementProps } from "../helper/elementid";
import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";

export const WifiRouterPasswordPopup = (props) => {
  const Check5G = () => {
    if (props.ssid.includes("5G") || props.ssid.includes("5g")) {
      DialogService.show({
        model: 3,
        title: Globalstrings.WifiNotSupportedSwitchWifi,
        desc: Globalstrings.YourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinueYourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinue,

        but1Text: Globalstrings.cancel,
        but2Text: Globalstrings.settings,
        but2Func: goToSettings,
      });
      //  Alert.alert(
      //   Globalstrings.WifiNotSupportedSwitchWifi,
      //   Globalstrings.YourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinueYourMobilePhoneIsConnectToIfTheDeviceDoesNotSupportsPleaseChangeContinue,
      //   [
      //    {
      //     text: Globalstrings.cancel,
      //    },
      //    {
      //     text: Globalstrings.settings,
      //     onPress: goToSettings,
      //    },
      //   ]
      //  );
    } else {
      props.routerPassword();
    }
  };

  const goToSettings = () => {
    props.navigation.pop();
    props.navigation.pop();
    openSettings();
  };

  return (
    <View>
      <Dialog.Container
        contentStyle={{ backgroundColor: "#FFFFFF" }}
        visible={props.routerPopupVisible}
        onRequestClose={() => {
          props.navigation.pop();
        }}
        // onBackdropPress={() => {
        //   props.navigation.pop();
        // }}
      >
        <Dialog.Title
          {...elementProps("Wifi_RouterPasswerd_Title")}
          style={{
            color: textColor,
            fontSize: 18,
            fontWeight: "bold",
            fontFamily: "OpenSans-Regular",
          }}
        >
          {props.wifiFrequency == 5
            ? Globalstrings.wifi5GIncompatible
            : Globalstrings.toProvideInternet}
        </Dialog.Title>
        <View style={{ alignItems: "center" }}>
          <Image
            source={require("../Application_Configuration_Modules/commonAssets/images/ios_wifiRouter_image.png")}
            style={{ width: 300, height: 150 }}
          />
        </View>
        <Dialog.Description>
          <Text
            style={{
              fontSize: 16,
              color: descriptionColor,
              fontFamily: "OpenSans-Regular",
            }}
          >
            {props.ssid}
          </Text>
        </Dialog.Description>

        <View>
          <View
            style={{
              paddingTop: "6%",
            }}
          >
            <Dialog.Input
              {...elementProps("Wifi_RouterPasswerd_Title1")}
              placeholder={Globalstrings.enterPassword}
              style={{
                color: "#000",
                fontFamily: "OpenSans-Regular",
                borderBottomColor: SECONDARY,
                // borderBottomWidth: 2,
              }}
              secureTextEntry={!props.checkbox}
              onChangeText={props.handleChangeInput}
              value={props.Password}
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <CheckBox
              {...elementProps("Wifi_RouterPasswerd_CheckBox")}
              value={props.checkbox}
              tintColors={{
                true: PRIMARY,
                false: SECONDARY,
              }}
              onValueChange={props.changeCheckBoxValue}
            />
            <Text
              {...elementProps("Wifi_RouterPasswerd_CheckBox_Text")}
              style={{
                marginLeft: "2%",
                color: "rgba(0,0,0,0.8)",
                fontFamily: "OpenSans-Regular",
                marginLeft: "2%",
              }}
            >
              {Globalstrings.showPassword}
            </Text>
          </View>
        </View>
        <View
          style={{
            padding: "2%",
          }}
        >
          <Text
            {...elementProps("Wifi_RouterPasswerd_Description")}
            style={{
              color: "black",
              fontFamily: "OpenSans-Regular",
              fontSize: 13,
              textAlign: "left",
              fontFamily: "OpenSans-Regular",
            }}
          >
            <Entypo name="info-with-circle" size={20} color={SECONDARY} />{" "}
            {Globalstrings.wifiCantConnectDesc}
            {/* {Globalstrings.ifYouDontWantToLink}
      <Text
       style={{
        fontWeight: "bold",
       }}
      >
       {props.ssid}
      </Text>{" "}
      {Globalstrings.WithDevice}{" "}
      <Text
       style={{
        fontWeight: "bold",
        fontSize: 15,
       }}
      >
       {Globalstrings.pressCancel}
      </Text>{" "}
      {Globalstrings.andProceed} */}
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-evenly",
            paddingTop: "5%",
            marginBottom: height * 0.02,
          }}
        >
          <View>
            <TouchableOpacity
              {...elementProps("Wifi_RouterPasswerd_Cancel")}
              style={{
                borderWidth: 1,
                alignItems: "center",
                backgroundColor: "#FFFFFF",
                padding: "2%",
                width: width * 0.3,
                borderRadius: 25,
              }}
              onPress={() => {
                props.routerCancelButton();
              }}
            >
              <Text
                {...elementProps("Wifi_RouterPasswerd_Cancel_Text")}
                style={{
                  color: "black",
                  fontFamily: "OpenSans-Regular",
                  fontSize: 18,
                  fontWeight: "normal",
                }}
              >
                {Globalstrings.cancel}
              </Text>
            </TouchableOpacity>
          </View>
          <View>
            <TouchableOpacity
              {...elementProps("Wifi_RouterPasswerd_Enter")}
              style={{
                alignItems: "center",
                backgroundColor: PRIMARY,
                padding: "2%",
                width: width * 0.3,
                borderRadius: 25,
              }}
              onPress={Check5G}
            >
              <Text
                {...elementProps("Wifi_RouterPasswerd_Enter_Text")}
                style={{
                  color: "#000000",
                  fontFamily: "OpenSans-Regular",
                  fontSize: 18,
                  fontWeight: "normal",
                }}
              >
                {Globalstrings.enter}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Dialog.Container>
    </View>
  );
};
