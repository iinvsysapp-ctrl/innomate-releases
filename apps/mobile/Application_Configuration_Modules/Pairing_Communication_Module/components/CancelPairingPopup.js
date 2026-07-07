import React, { useEffect } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import Dialog from "react-native-dialog";
import Globalstrings from "../../Localisation/Localisation";
//*************Dependent Module change for multi product**************//

import { BUTTON_TEXT_COLOR, PRIMARY, width, isDarkMode, textColor, descriptionColor, FONT_FAMILY_REGULAR } from "../../../config/theme";
import { StringSchema } from "yup";
import { elementProps } from "@packages/shared";

export function CancelPairingPopup(props) {
  useEffect(() => {}, []);
  return (
    <View>
      <Dialog.Container contentStyle={{ backgroundColor: "#FFFFFF" }} visible={props.Isshow}>
        <Dialog.Title
          {...elementProps("ExitPairing_Title")}
          style={{
            color: textColor,
            fontSize: 18,
            fontWeight: "bold",
            fontFamily: FONT_FAMILY_REGULAR,
          }}
        >
          {!props.delay ? Globalstrings.ExitPairing : Globalstrings.alert}
        </Dialog.Title>
        <Dialog.Description {...elementProps("ExitPairing_Description")}>
          <Text
            style={{
              fontSize: 16,
              color: descriptionColor,
              fontFamily: FONT_FAMILY_REGULAR,
            }}
          >
            {!props.delay
              ? Globalstrings.AreYouSureDoYouWantToExitPairingPopUp
              : Globalstrings.pairingProcess}
          </Text>
        </Dialog.Description>
        {!props.delay ? (
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-evenly",
              paddingVertical: "5%",
            }}
          >
            <View>
              <TouchableOpacity
                {...elementProps("ExitPairing_CancelButton")}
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
                  {...elementProps("ExitPairing_CancelButton_Text")}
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
                {...elementProps("ExitPairing_Ok_Button")}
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
                  {...elementProps("ExitPairing_Ok_Button_Text")}
                  style={{
                    color: BUTTON_TEXT_COLOR,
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
        ) : null}
      </Dialog.Container>
    </View>
  );
}
