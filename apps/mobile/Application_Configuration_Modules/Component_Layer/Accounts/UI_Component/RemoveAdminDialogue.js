import React from "react";
import { View, Text } from "react-native";
import Dialog from "react-native-dialog";
import { elementProps } from "@packages/shared";

const RemoveAdminDialog = ({
 Remove_admin,
 onClose,
 onConfirm,
 textColor,
 descriptionColor,
 Globalstrings,
}) => {
 return (
  <View {...elementProps("RemoveAdminDialog_Container")}>
   <Dialog.Container contentStyle={{ backgroundColor: "#FFFFFF" }} visible={Remove_admin}>
    <Dialog.Title style={{ color: textColor, fontSize: 18, fontWeight: "bold" }}>
     {Globalstrings.RemoveAdminProvisioning}
    </Dialog.Title>
    <Dialog.Description>
     <Text style={{ fontSize: 16, color: descriptionColor }}>
      {Globalstrings.DoYouWantToRemoveYourGeyserAdminProvisioning}
     </Text>
    </Dialog.Description>
    <Dialog.Button label={Globalstrings.no} onPress={onClose} />
    <Dialog.Button label={Globalstrings.yes} onPress={onConfirm} />
   </Dialog.Container>
  </View>
 );
};

export default RemoveAdminDialog;
