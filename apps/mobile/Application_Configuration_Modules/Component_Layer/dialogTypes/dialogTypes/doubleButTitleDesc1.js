// import { View, Text, TouchableOpacity } from "react-native";
// import React from "react";
// import TitleDescription from "../../dialogueBox_Wrapper/titleDescription";
// import { elementProps } from "@packages/shared";

// const DoubleButTitleDesc1 = (props) => {
//  return (
//   <View
//           {...elementProps("doubleButTitleDesc1_Container")}
//    style={{
//     flex: 1,
//     justifyContent: "space-around",
//     alignItems: "center",
//     width: "100%",
//    }}
//   >
//    <TitleDescription Title={props.title} Description={props.desc} />
//    <View
//     style={{
//      width: "90%",
//      justifyContent: "flex-end",
//      flexDirection: "row",
//     }}
//    >
//     <TouchableOpacity
//     	{...elementProps("DoubleButTitleDesc1_Button1")}
//      onPress={props.cancel_dismissModal}
//      style={{
//       padding: 5,
//       paddingHorizontal: 10,
//       borderRadius: 5,
//      }}
//     >
//      <Text
//       style={{
//        textAlign: "center",
//        color: "rgba(25, 161, 169, 1)",
//        fontFamily: "Urbanist-Bold",
//        fontSize: 18,
//        fontWeight: "normal",
//       }}
//      >
//       {props.but1Text}
//      </Text>
//     </TouchableOpacity>
//     <TouchableOpacity
//     	{...elementProps("DoubleButTitleDesc1_Button2")}
//      onPress={props.submit_dismissModal}
//      style={{
//       padding: 5,
//       paddingHorizontal: 10,
//       borderRadius: 5,
//      }}
//     >
//      <Text
//       style={{
//        textAlign: "center",
//        color: "rgba(25, 161, 169, 1)",
//        fontFamily: "Urbanist-Bold",
//        fontSize: 18,
//        fontWeight: "normal",
//       }}
//      >
//       {props.but2Text}
//      </Text>
//     </TouchableOpacity>
//    </View>
//   </View>
//  );
// };

// export default DoubleButTitleDesc1;
