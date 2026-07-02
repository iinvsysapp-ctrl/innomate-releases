import { View, Text } from "react-native";
import React from "react";
import { elementProps } from "@packages/shared";
import { TouchableOpacity } from "react-native-gesture-handler";
import { COLORED_TEXT, height, PRIMARY, width, FONT_FAMILY_SEMIBOLD } from "../../../config/theme";
import Globalstrings from "../../Localisation/Localisation";
import Icon from "react-native-vector-icons/AntDesign";

const ScheduleButtons = (props) => {
 return (
  <View
   style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexDirection: "row",
    height: height / 11,
    width: width / 1.1,
    // borderBottomColor: "#908181",
    // borderBottomWidth: 1,
    paddingHorizontal: 10,
   }}
  >
   {!props.DeleteIcon && (
    <TouchableOpacity
     {...elementProps("SCH_EDIT_DELETE_BTN")}
     style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
     }}
     onPress={props.todelete}
    >
     <View
      style={{
       flexDirection: "row",
       display: "flex",
       alignItems: "center",
       justifyContent: "center",
      }}
     >
      <Icon name="delete" size={22} color="#919F91" />
      <Text
       style={{
        fontSize: 14,
        textAlign: "center",
        color: COLORED_TEXT,
        fontFamily: FONT_FAMILY_SEMIBOLD,
        paddingHorizontal: 3,
       }}
      >
       {Globalstrings.delete}
      </Text>
     </View>
    </TouchableOpacity>
   )}
   <View style={{ width: "30%" }}>
    <TouchableOpacity
     {...elementProps("Edit_Schedule_Cancel_Button")}
     style={{
      backgroundColor: PRIMARY,
      borderRadius: 15,
      paddingVertical: 10,
      width: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
     }}
     onPress={props.cancel}
    >
     <Text
      {...elementProps("Edit_Schedule_Cancel_ButtonText")}
      style={{
       fontSize: 14,
       fontWeight: "600",
       textAlign: "center",
       color: "#000000",
       fontFamily: FONT_FAMILY_SEMIBOLD,
      }}
     >
      {Globalstrings.cancel}
     </Text>
    </TouchableOpacity>
   </View>
   <View style={{ width: "30%" }}>
    <TouchableOpacity
     {...elementProps("Edit_Schedule_Save_Button")}
     style={{
      backgroundColor: PRIMARY,
      borderRadius: 15,
      paddingVertical: 10,
      width: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
     }}
     onPress={props.save}
    >
     <Text
      {...elementProps("Edit_Schedule_Save_ButtonText")}
      style={{
       fontSize: 14,
       textAlign: "center",
       color: "#000000",
       fontFamily: FONT_FAMILY_SEMIBOLD,
       fontWeight: "600",
      }}
     >
      {Globalstrings.save}
     </Text>
    </TouchableOpacity>
   </View>
  </View>
 );
};

export default ScheduleButtons;
