import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Dialog from "react-native-dialog";
import CheckBox from "@react-native-community/checkbox";
import Entypo from "react-native-vector-icons/Entypo";
import Globalstrings from "../../Localisation/Localisation";
//*************Dependent Module change for multi product**************//
import { height, PRIMARY, width, SECONDARY, BUTTON_TEXT_COLOR, isDarkMode, textColor, descriptionColor, FONT_FAMILY_REGULAR } from "../../../config/theme";
import { elementProps } from "@packages/shared";

export const WifiRouterPasswordPopup = (props) => {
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
            fontFamily: FONT_FAMILY_REGULAR,
          }}
        >
          {props.wifiFrequency == 5
            ? Globalstrings.wifi5GIncompatible
            : Globalstrings.toProvideInternet}
        </Dialog.Title>
        <Dialog.Description>
          <Text
            style={{
              fontSize: 16,
              color: descriptionColor,
              fontFamily: FONT_FAMILY_REGULAR,
            }}
          >
            {props.ssid}
          </Text>
        </Dialog.Description>
        {props.wifiFrequency == 2 && (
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
                  fontFamily: FONT_FAMILY_REGULAR,
                  borderBottomColor: SECONDARY,
                  //  borderBottomWidth: 2,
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
                  fontFamily: FONT_FAMILY_REGULAR,
                  marginLeft: "2%",
                }}
              >
                {Globalstrings.showPassword}
              </Text>
            </View>
          </View>
        )}
        <View
          style={{
            padding: "2%",
          }}
        >
          <Text
            {...elementProps("Wifi_RouterPasswerd_Description")}
            style={{
              color: "black",
              fontFamily: FONT_FAMILY_REGULAR,
              fontSize: 13,
              textAlign: "left",
              fontFamily: FONT_FAMILY_REGULAR,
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
              onPress={() => {
                props.routerCancelButton();
              }}
              style={{
                borderWidth: 1,
                alignItems: "center",
                backgroundColor: "#FFFFFF",
                padding: "2%",
                // width: width * 0.3,
                width: 125,
                borderRadius: 25,
              }}
            >
              <Text
                {...elementProps("Wifi_RouterPasswerd_Cancel_Text")}
                style={{
                  color: "black",
                  fontFamily: FONT_FAMILY_REGULAR,
                  fontSize: 18,
                  fontWeight: "normal",
                  top: 2,
                }}
              >
                {Globalstrings.cancel}
              </Text>
            </TouchableOpacity>
          </View>
          {props.wifiFrequency == 2 && (
            <View>
              <TouchableOpacity
                {...elementProps("Wifi_RouterPasswerd_Enter")}
                onPress={props.routerPassword}
                style={{
                  alignItems: "center",
                  backgroundColor: PRIMARY,
                  padding: "2%",
                  // width: width * 0.3,
                  borderRadius: 25,
                  width: 125,
                }}
              >
                <Text
                  {...elementProps("Wifi_RouterPasswerd_Enter_Text")}
                  style={{
                    color: BUTTON_TEXT_COLOR,
                    fontFamily: FONT_FAMILY_REGULAR,
                    fontSize: 18,
                    fontWeight: "normal",
                    top: 2,
                  }}
                >
                  {Globalstrings.enter}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </Dialog.Container>
    </View>
  );
};
