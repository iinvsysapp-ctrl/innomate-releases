import React, { useRef } from "react";
import { View, Text, Animated } from "react-native";
import Entypo from "react-native-vector-icons/Entypo";
import LottieView from "lottie-react-native";
import { elementProps, FONT_FAMILY_SEMIBOLD } from "@packages/shared";

const ItemComponent = ({
 title,
 time,
 index,
 name,
 PRIMARY,
 SECONDARY,
 saveConsole,
 LOG_TYPE,
 CONSOLE_MODE,
 MODULE_NUMBER,
}) => {
 const monthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "June",
  "July",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
 ];

 const formatDate = (time) => {
  const t = new Date(time);
  const month = monthNames[t.getMonth()];
  const day = t.getDate();
  const year = t.getFullYear();

  const hour = ((t.getHours() + 11) % 12) + 1;
  const min = t.getMinutes();
  const minutes = min > 9 ? min : "0" + min;
  const merid = t.getHours() >= 12 ? "PM" : "AM";

  return `${day} ${month} ${year} ${hour}:${minutes} ${merid}`;
 };

 return (
  <View
   key={index}
   style={{
    flex: 1,
    height: "100%",
    margin: 5,
    marginHorizontal: 5,
    padding: 10,
    borderColor: PRIMARY,
    borderRadius: 20,
    borderWidth: 0.5,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 1,
    justifyContent: "space-around",
    backgroundColor: "black",
   }}
  >
   <Text
    style={{
     fontFamily: FONT_FAMILY_SEMIBOLD,
     fontSize: 13,
     color: SECONDARY,
     paddingBottom: 5,
    }}
   >
    {title}
   </Text>
   <View
    style={{
     alignItems: "flex-end",
     flexDirection: "row",
     justifyContent: "space-between",
     paddingHorizontal: 10,
    }}
   >
    <Text
     style={{
      fontFamily: FONT_FAMILY_SEMIBOLD,
      fontSize: 10,
      color: "white",
     }}
    >
     {name}
    </Text>
    <View style={{ alignItems: "flex-end", flexDirection: "row" }}>
     <Entypo style={{ paddingHorizontal: 3 }} name="back-in-time" color={PRIMARY} size={15} />
     <Text
      style={{
       fontFamily: FONT_FAMILY_SEMIBOLD,
       fontSize: 10,
       color: "white",
      }}
     >
      {formatDate(time)}
     </Text>
    </View>
   </View>
  </View>
 );
};

const EmptyComponent = ({ fadeAnim, animationSource, noDataText, PRIMARY, SECONDARY }) => (
 <View
  style={{
   flex: 1,
   justifyContent: "center",
   alignItems: "center",
   padding: 50,
  }}
 >
  <LottieView
   {...elementProps("Notification_Image")}
   style={{ width: 200, height: 200 }}
   source={animationSource}
   autoPlay
   loop={false}
   speed={1}
   colorFilters={[
    {
     keypath: "#Notif",
     color: PRIMARY,
    },
    {
     keypath: "#bell",
     color: SECONDARY,
    },
   ]}
  />
  <Animated.View style={[{ opacity: fadeAnim }]}>
   <Text
    {...elementProps("Notification_NoNotificationFound")}
    style={{
     color: PRIMARY,
     fontFamily: FONT_FAMILY_SEMIBOLD,
     fontSize: 14,
     padding: 20,
    }}
   >
    {noDataText}
   </Text>
  </Animated.View>
 </View>
);

export { ItemComponent, EmptyComponent };
