import { View, Text } from "react-native";
import React from "react";
import { BUTTON_TEXT_COLOR, PRIMARY, SECONDARY, FONT_FAMILY_SEMIBOLD } from "../../config/theme";
import { TouchableOpacity } from "react-native-gesture-handler";
import { elementProps } from "@packages/shared";
import Globalstrings from "../Localisation/Localisation";

const ScheduleNav = (props) => {
 return (
  <View
   style={{
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderColor: PRIMARY,
    borderWidth: 2,
    borderRadius: 20,
    marginHorizontal: 10,
    height: 60,
   }}
  >
   <View
    style={{
     width: "50%",

     alignItems: "center",
     justifyContent: "center",
    }}
   >
    <TouchableOpacity
    	{...elementProps("ScheduleNavbar_Button1")}
     style={{ width: "100%" }}
     onPress={() => {
      props.setSelectedindex(0);
     }}
    >
     <Text
      {...elementProps("Scheduler_YourSchedules")}
      style={{
       fontFamily: FONT_FAMILY_SEMIBOLD,
       fontWeight: "bold",
       color: props.indexselected == 0 ? SECONDARY : BUTTON_TEXT_COLOR,
       fontSize: 13,
       textAlign: "center",
      }}
     >
      {Globalstrings.YourSchedules}
     </Text>
    </TouchableOpacity>
   </View>
   <View style={{ width: "50%", alignItems: "center", justifyContent: "center" }}>
    <TouchableOpacity
    	{...elementProps("ScheduleNavbar_Button2")}
     style={{ width: "100%" }}
     onPress={() => {
      props.Otherschedulesclick();
     }}
    >
     <Text
      {...elementProps("Scheduler_OtherUsersSchedules")}
      style={{
       fontFamily: FONT_FAMILY_SEMIBOLD,
       fontWeight: "bold",
       color: props.indexselected == 1 ? SECONDARY : BUTTON_TEXT_COLOR,
       fontSize: 13,
       textAlign: "center",
      }}
     >
      {Globalstrings.OtherUsersSchedules}
     </Text>
    </TouchableOpacity>
   </View>
  </View>
 );
};

export default ScheduleNav;
