import React from "react";
import { View } from "react-native";
import { descriptionColor, isDarkMode, textColor, FONT_FAMILY_SEMIBOLD, FONT_FAMILY_REGULAR } from "./config/theme";
import { elementProps } from "@packages/shared";
import LocalStrings from "./config/localization";
import Dialog from "react-native-dialog";
import Globalstrings from "./Application_Configuration_Modules/Localisation/Localisation";

/**
 *
 * @param {*} props
 *
 * `forceUpdateAlert` - boolean for force update
 * `updateAvailableAlert` - boolean for optional update
 * `closeUpdateAlert` - cancel action
 * `forceAppUpdate` - update action
 *
 * Displays the popup if version updates availave
 */
export default function UpdateAvailableAlert(props) {
 
 return (
  <View {...elementProps("UpdateAvailableAlert_Container")}>
   <Dialog.Container contentStyle={{ backgroundColor: "#FFFFFF" }} visible={props.forceUpdateAlert || props.updateAvailableAlert}>
    <Dialog.Title
     style={{
      color: textColor,
      fontSize: 18,
      fontFamily: FONT_FAMILY_SEMIBOLD,
     }}
    >
     {Globalstrings.updateRequired}
    </Dialog.Title>
    <Dialog.Description
     style={{
      fontSize: 16,
      color: descriptionColor,
      fontFamily: FONT_FAMILY_REGULAR,
     }}
    >
     {props.forceUpdateAlert
      ? LocalStrings.AnUpdateToSmartGeyserIsRequiredToContinue
      : Globalstrings.thereIsANewVersionOfTheApp}
    </Dialog.Description>
    {props.updateAvailableAlert && (
     <Dialog.Button label={Globalstrings.notNow} onPress={props.closeUpdateAlert} />
    )}
    <Dialog.Button label={Globalstrings.update} onPress={props.forceAppUpdate} />
   </Dialog.Container>
  </View>
 );
}
