import React from "react";
import { View, Text } from "react-native";
import { PRIMARY, SECONDARY, descriptionColor, isDarkMode, textColor, FONT_FAMILY_SEMIBOLD, FONT_FAMILY_REGULAR } from "../config/theme";
import LocalStrings from "../config/localization";
import Dialog from "react-native-dialog";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { elementProps } from "@packages/shared";

const RemoveDevicePopup = (props) => {
  return (
    <View
          {...elementProps("popupAlerts_Container")}>
      <Dialog.Container
        contentStyle={{ backgroundColor: "#FFFFFF" }}
        visible={props.remove_device}
      >
        <Dialog.Title
          style={{
            color: textColor,
            fontSize: 18,
            fontFamily: FONT_FAMILY_SEMIBOLD,
          }}
        >
          {Globalstrings.removeDevice}
        </Dialog.Title>
        <Dialog.Description>
          <Text
            style={{
              fontSize: 16,
              color: descriptionColor,
              fontFamily: FONT_FAMILY_REGULAR,
            }}
          >
            {Globalstrings.doYouWantToRemoveThe}{" "}
            <Text style={{ fontWeight: "bold" }}>{props.name}</Text> {Globalstrings.from}{" "}
            {props.UserName ? props.UserName : "Your Account"} {Globalstrings.questionMark}
          </Text>
        </Dialog.Description>
        <Dialog.Button
          style={{
            fontFamily: FONT_FAMILY_SEMIBOLD,
          }}
          label={Globalstrings.no}
          onPress={() => props.setRemoveDevice(false)}
        />
        <Dialog.Button
          style={{
            fontFamily: FONT_FAMILY_SEMIBOLD,
          }}
          label={Globalstrings.yes}
          onPress={() => props.remove_device_func()}
        />
      </Dialog.Container>
    </View>
  );
};

const LogoutPopup = (props) => {
  return (
    <View>
      <Dialog.Container contentStyle={{ backgroundColor: "#FFFFFF" }} visible={props.visible}>
        <Dialog.Title
          style={{
            color: textColor,
            fontSize: 18,
            fontFamily: FONT_FAMILY_SEMIBOLD,
          }}
        >
          {Globalstrings.logout}
        </Dialog.Title>
        <Dialog.Description>
          <Text
            style={{
              fontSize: 16,
              color: descriptionColor,
              fontFamily: FONT_FAMILY_REGULAR,
            }}
          >
            {Globalstrings.doYouWantToLogout}
          </Text>
        </Dialog.Description>
        <View style={{ flexDirection: "row", justifyContent: "space-around" }}>
          <Dialog.Button
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
              color: SECONDARY,
              borderColor: PRIMARY,
              borderWidth: 1,
            }}
            label={Globalstrings.cancel}
            onPress={() => props.setVisible(false)}
          />
          <Dialog.Button
            style={{
              fontFamily: FONT_FAMILY_SEMIBOLD,
            }}
            label={Globalstrings.logout}
            onPress={() => props.logout()}
          />
        </View>
      </Dialog.Container>
    </View>
  );
};

const ExitPopup = (props) => {
  return (
    <View>
      <Dialog.Container
        contentStyle={{ backgroundColor: "#FFFFFF" }}
        visible={props.closeApp}
        onRequestClose={() => {}}
        onBackdropPress={() => {}}
      >
        <Dialog.Title
          style={{
            color: textColor,
            fontSize: 18,
            fontFamily: FONT_FAMILY_SEMIBOLD,
          }}
        >
          {LocalStrings.exitSmaZer}
        </Dialog.Title>
        <Dialog.Description>
          <Text
            style={{
              fontSize: 16,
              color: descriptionColor,
              fontFamily: FONT_FAMILY_REGULAR,
            }}
          >
            {LocalStrings.exitSmaZerDescription}
          </Text>
        </Dialog.Description>
        <Dialog.Button
          style={{
            fontFamily: FONT_FAMILY_SEMIBOLD,
          }}
          label={Globalstrings.cancel}
          onPress={() => props.setCloseApp(false)}
        />
        <Dialog.Button
          style={{
            fontFamily: FONT_FAMILY_SEMIBOLD,
          }}
          label={Globalstrings.exit}
          onPress={() => props.closeApplication()}
        />
      </Dialog.Container>
    </View>
  );
};

export { RemoveDevicePopup, LogoutPopup, ExitPopup };
