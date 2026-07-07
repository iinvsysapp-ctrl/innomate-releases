import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Dialog from "react-native-dialog";
import { PRIMARY, width, isDarkMode, textColor, descriptionColor, FONT_FAMILY_REGULAR } from "../config/theme";
import LocalizedStrings from "react-native-localization";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { elementProps } from "@packages/shared";
export function CancelPairingPopup(props) {
 return (
  <View  {...elementProps("CancelPairingPopup_Container")}>
   <Dialog.Container {...elementProps("CancelPairingPopup_DialogContainer")} contentStyle={{ backgroundColor: "#FFFFFF" }} visible={props.Isshow}>
    <Dialog.Title  {...elementProps("CancelPairingPopup_Title")}
     style={{
      color: textColor,
      fontSize: 18,
      fontWeight: "bold",
      fontFamily: FONT_FAMILY_REGULAR,
     }}
    >
     {Globalstrings.ExitPairing}
    </Dialog.Title>
    <Dialog.Description {...elementProps("CancelPairingPopup_Description")}>
     <Text {...elementProps("CancelPairingPopup_DescriptionText")}
      style={{
       fontSize: 16,
       color: descriptionColor,
       fontFamily: FONT_FAMILY_REGULAR,
      }}
     >
      {Globalstrings.AreYouSureDoYouWantToExitPairing}
     </Text>
    </Dialog.Description>
    <View  {...elementProps("CancelPairingPopup_ButtonContainer")}
     style={{
      flexDirection: "row",
      justifyContent: "space-evenly",
      paddingVertical: "5%",
     }}
    >
     <View>
      <TouchableOpacity
        {...elementProps("CancelPairingPopup_CancelButton")}
       onPress={props.cancelPairing} // this.props.navigation.pop()
       style={{
        borderWidth: 1,
        alignItems: "center",
        backgroundColor: "#ffffff",
        padding: "2%",
        width: width * 0.3,
        borderRadius: 25,
       }}
      >
       <Text
           {...elementProps("CancelPairingPopup_CancelText")}
        style={{
         color: "#000000",
         fontFamily: FONT_FAMILY_REGULAR,
         fontSize: 18,
         fontWeight: "normal",
         top: 1.5,
        }}
       >
        {Globalstrings.cancel}
       </Text>
      </TouchableOpacity>
     </View>
     <View>
      <TouchableOpacity
        {...elementProps("CancelPairingPopup_OkButton")}
       onPress={props.pop}
       style={{
        alignItems: "center",
        backgroundColor: PRIMARY,
        padding: "2%",
        width: width * 0.3,
        borderRadius: 25,
       }}
      >
       <Text
           {...elementProps("CancelPairingPopup_OkText")}
        style={{
         color: "#000000",
         fontFamily: FONT_FAMILY_REGULAR,
         fontSize: 18,
         fontWeight: "normal",
         top: 1.5,
        }}
       >
        {Globalstrings.ok}
       </Text>
      </TouchableOpacity>
     </View>
    </View>
   </Dialog.Container>
  </View>
 );
}
