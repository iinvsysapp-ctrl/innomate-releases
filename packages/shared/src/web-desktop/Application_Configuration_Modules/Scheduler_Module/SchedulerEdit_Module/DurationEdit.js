import { View, Text } from "react-native";
import React from "react";
import { elementProps } from "../../../helper/elementid";
import Globalstrings from "../../Localisation/Localisation";
import { COLORED_TEXT, height, PRIMARY, width } from "../../../config/theme";
import { SCHEDULE_DURATION_HOURS, SCHEDULE_DURATION_MINUTES } from "../Schedule_Constant";
import { FlatList } from "react-native-gesture-handler";
import ScheduleInfo from "../../../assets/Svg/ScheduleInfo";
import { header } from "../../encode_decode_Module/encode/metadata";

const DurationEdit = (props) => {
 return (
  <View
   style={{
    paddingHorizontal: 20,

    display: "flex",
    justifyContent: "space-around",
    height: height / 6,
    width: width,
   }}
  >
   <View
    style={{
     flexDirection: "row",
     display: "flex",
     alignItems: "center",
     justifyContent: "flex-start",
     width: "60%",
     //  height: "20%",
    }}
   >
    <View
     style={{
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "flex-end",
     }}
    >
     <Text
      {...elementProps("Edit_Schedule_HeatingDuration")}
      style={{
       textAlign: "left",

       fontFamily: "ApercuPro-Medium",
       color: "#fff",
       fontSize: 18,
       fontWeight: "600",

       width: "100%",
      }}
     >
      {Globalstrings.HeatingDuration}
     </Text>
    </View>
    <View
     style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      //   height: "70%",
      width: "45%",
     }}
    >
     <Text
      {...elementProps("Edit_Schedule_Duration_Hours_Minutes")}
      style={{
       textAlign: "center",
       fontFamily: "ApercuPro-Medium",
       color: COLORED_TEXT,
       fontWeight: "600",
       fontSize: 18,
       borderRadius: 8,
       borderColor: PRIMARY,
       borderWidth: 1,
       padding: 1,
       width: "90%",
      }}
     >
      {props.hourss + "h:"}
      {props.minutess + "m"}
     </Text>
    </View>
   </View>
   <View
    style={{
     flexDirection: "column",
     //  height: "60%",
     display: "flex",
     alignItems: "center",
     justifyContent: "center",
     //  borderBottomColor: "#908181",
     //  borderBottomWidth: 1,
     paddingTop: 0,
    }}
   >
    <View
     style={{
      flexDirection: "column",
      display: "flex",
      alignItems: "start",
      justifyContent: "center",
      width: "100%",
     }}
    >
     <View
      style={{
       display: "flex",
       alignItems: "center",
       justifyContent: "flex-start",
       flexDirection: "row",
       //    height: "45%",
       width: "90%",
      }}
     >
      <View style={{ marginRight: 13 }}>
       <ScheduleInfo />
      </View>
      <Text
       {...elementProps("Edit_Schedule_Hours")}
       style={{
        textAlign: "left",
        fontFamily: "ApercuPro-Medium",
        color: "white",
        // fontWeight: "400",
        fontSize: 12,
        // width: width / 5.3,
       }}
      >
       {Globalstrings.schedulerInfotext}
      </Text>
      {/* <View
       style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",

        width: "90%",
       }}
      > */}
      {/* <FlatList
        data={SCHEDULE_DURATION_HOURS}
        horizontal
        scrollEnabled={true}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.value.toString()}
        renderItem={({ item }) => (
         <View style={{ justifyContent: "center", alignItems: "center" }}>
          <props.Item1 index={item.value} value={item.value} label={item.label} />
         </View>
        )}
       /> */}
      {/* </View> */}
     </View>
     {/* <View
      style={{
       display: "flex",
       alignItems: "center",
       justifyContent: "flex-start",
       flexDirection: "row",
       height: "45%",
       width: "100%",
      }}
     >
      <Text
       {...elementProps("Edit_Schedule_Minutes")}
       style={{
        textAlign: "left",
        fontFamily: "ApercuPro-Medium",
        color: COLORED_TEXT,
        fontWeight: "400",
        fontSize: 16,
        width: width / 5.3,
       }}
      >
       {Globalstrings.Minutes}
      </Text>
      <View
       style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "80%",
       }}
      >
       <FlatList
        data={SCHEDULE_DURATION_MINUTES}
        horizontal
        scrollEnabled={true}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.value.toString()}
        renderItem={({ item }) => (
         <View style={{ justifyContent: "center", alignItems: "center" }}>
          <props.Item2 index={item.value} value={item.value} label={item.label} />
         </View>
        )}
       />
      </View>
     </View> */}
    </View>
   </View>
  </View>
 );
};

export default DurationEdit;
