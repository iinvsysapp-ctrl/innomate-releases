import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Dialog from "react-native-dialog";
//*************Dependent Module change for multi product**************//
import { BUTTON_TEXT_COLOR, PRIMARY, width, isDarkMode, descriptionColor, FONT_FAMILY_REGULAR } from "../../../config/theme";
import Globalstrings from "../../Localisation/Localisation";
import { elementProps } from "@packages/shared";

export const OpenPasswordAlert = (props) => {
 return (
  <View
          {...elementProps("OpenPasswordAlert_Container")}>
   <Dialog.Container
    contentStyle={{ backgroundColor: "#FFFFFF" }}
    visible={props.nullPassword}
    onRequestClose={() => {
     // saveConsole("onRequestClose={(")
     props.navigation.pop();
    }}
    //   onBackdropPress={() => {
    //   // saveConsole("onBackdropPress = ")
    //   props.navigation.pop();
    // }}
   >
    <Dialog.Description
     style={{
      fontSize: 16,
      color: descriptionColor,
      fontFamily: FONT_FAMILY_REGULAR,
     }}
    >
     {/* Are You Sure That {props.ssid} Has No Password */}
     {Globalstrings.formatString(Globalstrings.AreYouSureThatHasNoPassword, props.ssid)}
    </Dialog.Description>
    <View
     style={{
      flexDirection: "row",
      justifyContent: "space-evenly",
      paddingVertical: "5%",
     }}
    >
     <View>
      <TouchableOpacity
      	{...elementProps("OpenPasswordAlert_Button1")}
       style={{
        borderWidth: 1,
        alignItems: "center",
        backgroundColor: "#ffffff",
        padding: "2%",
        width: width * 0.3,
        borderRadius: 25,
       }}
       onPress={props.nullPasswordNo} // onPress ={this.combinedFunction()}
      >
       <Text
        style={{
         color: "#000000",
         fontFamily: FONT_FAMILY_REGULAR,
         fontSize: 18,
         fontWeight: "normal",
         top: 3,
        }}
       >
        {Globalstrings.no}
       </Text>
      </TouchableOpacity>
     </View>
     <View>
      <TouchableOpacity
      	{...elementProps("OpenPasswordAlert_Button2")}
       style={{
        alignItems: "center",
        backgroundColor: PRIMARY,
        padding: "2%",
        width: width * 0.3,
        borderRadius: 25,
       }}
       onPress={props.nullPasswordYes}
      >
       <Text
        style={{
         color: BUTTON_TEXT_COLOR,
         fontFamily: FONT_FAMILY_REGULAR,
         fontSize: 18,
         fontWeight: "normal",
         top: 3,
        }}
       >
        {Globalstrings.yes}
       </Text>
      </TouchableOpacity>
     </View>
    </View>
   </Dialog.Container>
  </View>
 );
};
