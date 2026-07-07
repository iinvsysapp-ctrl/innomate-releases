import React, { useState } from "react";
import { View, Text, TouchableOpacity, TextInput, Platform } from "react-native";
import Dialog from "react-native-dialog";
import CheckBox from "@react-native-community/checkbox";
import { height, PRIMARY, width, SECONDARY, isDarkMode, infoColor, descriptionColor, textColor, FONT_FAMILY_REGULAR } from "../../config/theme";
import Entypo from "react-native-vector-icons/Entypo";
import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
import { elementProps } from "@packages/shared";
export const RouterPopUp = ({
 showAddRouterAlert,
 ssidEditable,
 wifiFrequency,
 ssid,
 checkbox,
 handleChangepassword,
 handleChangeSSID,
 Password,
 routerCancelButton,
 onEnter,
 changeCheckBoxValue,
}) => {
 return (
  <View>
   <Dialog.Container
    visible={showAddRouterAlert}
    onRequestClose={() => {
     routerCancelButton();
    }}
    contentStyle={{ backgroundColor: "#FFFFFF" }}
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
     {wifiFrequency == 5 ? Globalstrings.wifi5GIncompatible : Globalstrings.toProvideInternet}
    </Dialog.Title>
    {!ssidEditable && (
     <Dialog.Description>
      <Text
       style={{
        fontSize: 16,
        color: descriptionColor,
        fontFamily: FONT_FAMILY_REGULAR,
       }}
      >
       {ssid}
      </Text>
     </Dialog.Description>
    )}
    {ssidEditable && (
     <Dialog.Input
      style={{
       color: textColor,
       fontFamily: FONT_FAMILY_REGULAR,
       borderBottomColor: SECONDARY,
      }}
      onChangeText={handleChangeSSID}
      value={ssid}
     />
    )}
    {wifiFrequency == 2 && (
     <View>
      <View
       style={{
        paddingTop: "6%",
       }}
      >
       <Dialog.Input
        {...elementProps("Wifi_RouterPasswerd_Title1")}
        placeholder={Globalstrings.enterPassword}
        placeholderTextColor={descriptionColor}
        style={{
         color: textColor,
         fontFamily: FONT_FAMILY_REGULAR,
         borderBottomColor: SECONDARY,
        }}
        secureTextEntry={checkbox}
        onChangeText={handleChangepassword}
        value={Password}
       />
      </View>
      <View
       style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: Platform.OS == "android" ? 0 : "5%",
       }}
      >
       <CheckBox
        {...elementProps("Wifi_RouterPasswerd_CheckBox")}
        value={!checkbox}
        tintColors={{
         true: PRIMARY,
         false: SECONDARY,
        }}
        onValueChange={changeCheckBoxValue}
       />
       <Text
        {...elementProps("Wifi_RouterPasswerd_CheckBox_Text")}
        style={{
         marginLeft: "2%",
         color: descriptionColor,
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
      paddingHorizontal: Platform.OS == "android" ? 0 : "5%",
     }}
    >
     <Text
      {...elementProps("Wifi_RouterPasswerd_Description")}
      style={{
       color: infoColor,
       fontFamily: FONT_FAMILY_REGULAR,
       fontSize: 13,
       textAlign: "left",
      }}
     >
      <Entypo name="info-with-circle" size={20} color={SECONDARY} />{" "}
      {Globalstrings.wifiCantConnectDesc}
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
     <View
      style={{
       borderWidth: 1,
       alignItems: "center",
       backgroundColor: "#FFFFFF",
       padding: "2%",
       width: width * 0.3,
       borderRadius: 25,
      }}
     >
      <TouchableOpacity
       {...elementProps("Wifi_RouterPasswerd_Cancel")}
       onPress={() => {
        routerCancelButton();
       }}
      >
       <Text
        {...elementProps("Wifi_RouterPasswerd_Cancel_Text")}
        style={{
         //  color: textColor,
         color: "#000000",
         fontFamily: FONT_FAMILY_REGULAR,
         fontSize: 18,
         fontWeight: "normal",
        }}
       >
        {Globalstrings.cancel}
       </Text>
      </TouchableOpacity>
     </View>
     {wifiFrequency == 2 && (
      <TouchableOpacity {...elementProps("Wifi_RouterPasswerd_Enter")} onPress={onEnter}>
       <View
        style={{
         borderWidth: 1,
         alignItems: "center",
         backgroundColor: PRIMARY,
         padding: "2%",
         width: width * 0.3,
         borderRadius: 25,
        }}
       >
        <Text
         {...elementProps("Wifi_RouterPasswerd_Enter_Text")}
         style={{
          color: "#000000",
          fontFamily: FONT_FAMILY_REGULAR,
          fontSize: 18,
          fontWeight: "normal",
          top: 4,
         }}
        >
         {Globalstrings.enter}
        </Text>
       </View>
      </TouchableOpacity>
     )}
    </View>
   </Dialog.Container>
  </View>
 );
};

// export default RouterPopUp;
