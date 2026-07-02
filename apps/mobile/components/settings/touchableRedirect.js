// import React from "react";
// import { width, PADDING, MARGIN, PRIMARY } from "../../config/theme";
// import { View, Text, StyleSheet, Pressable, TouchableOpacity } from "react-native";
// import Icon from "react-native-vector-icons/AntDesign";
// import DebounceButton from "../DebounceButton";
// import withPreventDoubleClick from "../../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
// import { elementProps } from "@packages/shared";

// const PressableEx = withPreventDoubleClick(TouchableOpacity);

// const TouchableRedirect = (props) => {
//   // var usageDescription = Globalstrings[props.pageData.description];
//   // var usageTitle = Globalstrings[props.pageData.title];

//   const onClick = () => {
//     let UsageLimitData = {
//       pageData: props.pageData,
//       viewId: props.viewId,
//       elementId: props.elementId,
//       onChangeFunction: onChangeFunc,
//       deviceIndex: props.deviceIndex,
//       // title: usageTitle,
//       // description: usageDescription,
//     };

//     // condition changed for guest user
//     if (props.value == "UsageLimit") {

//       props.navigation.push("UsageLimit", UsageLimitData);
//     }
//   };

//   const onChangeFunc = (data1, viewId, elementId) => {

//     props.dataUpdate(data1, viewId, elementId);
//   };

//   return (
//     <>
//       {/* overall view */}
//       <View style={{ flexDirection: "column" }}>
//         {/* View for pressable and dropdown icon */}
//         <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
//           {/* Pressable view */}
//           <PressableEx
//             style={{
//               width: width,
//               paddingVertical: 10,
//               paddingRight: 15,
//               flexDirection: "row",
//               justifyContent: "space-between",
//               // alignItems: "center"
//               // borderRadius: 25,
//               top: 7,
//             }}
//             // android_ripple={{ color: "#101010", borderless: false }}
//             onPress={() => onClick()}
//           >
//             <View
//             // activeOpacity={0.5}
//             // onPress={() => onClick()}
//             >
//               <Text
//                 style={{
//                   fontFamily: "ApercuPro-Medium",
//                   fontSize: 15,
//                   color: "white",
//                   marginLeft: 15,
//                   marginVertical: 5,
//                 }}
//               >
//                 {Globalstrings[props.title]}
//               </Text>
//               {/* <Text
//                 style={{
//                   fontFamily: "ApercuPro-Medium",
//                   fontSize: 13,
//                   color: "#9A9A9B",
//                   marginHorizontal: 15,
//                   paddingBottom: 5,
//                   bottom: 6,
//                 }}
//               >
//                 {Globalstrings[props.description]}
//               </Text> */}
//             </View>
//             {/* Icon view */}
//             <View
//               style={{
//                 flexDirection: "row",
//                 justifyContent: "flex-end",
//                 // borderRadius: 100,
//                 // backgroundColor: "red",
//               }}
//             >
//               <View
//                 style={{
//                   flexDirection: "row",
//                   justifyContent: "flex-end",
//                   borderRadius: 100,
//                   // backgroundColor: "red",
//                 }}
//               >
//                 <Icon
//                   name="right"
//                   size={15}
//                   style={{ padding: 15, zIndex: 0, top: 0 }}
//                   color={PRIMARY}
//                 />
//               </View>
//             </View>
//           </PressableEx>
//         </View>
//       </View>
//     </>
//   );
// };

// const styles = StyleSheet.create({
//   profile: {
//     width: width - PADDING * 2 - MARGIN * 2,
//     left: 0,
//     padding: 0,
//     paddingVertical: 0,
//     margin: 0,
//     borderRadius: 25,
//     // backgroundColor: "#2d303f",
//     color: "white",
//     textAlign: "left",
//     fontSize: 15,
//     fontWeight: "bold",
//     flexDirection: "column",
//     justifyContent: "flex-start",
//     flex: 1,
//   },
// });

// export default TouchableRedirect;
