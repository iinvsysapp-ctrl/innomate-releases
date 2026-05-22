// import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
// import React from "react";
// import TitleDescription from "../dialogueBox_Wrapper/titleDescription";
// import { elementProps } from "@packages/shared";

// const SingleButTitleDesc = (props) => {
//   return (
//     <>
//       <TitleDescription Title={props.title} Description={props.desc} />

//       <View style={styles.iconGroup}>
//         {props.icon}
//         <Text style={{ marginLeft: "2%" }}>{props.iconText}</Text>
//       </View>
//       <View
//         style={{
//           width: "95%",
//           flexDirection: "row",
//           justifyContent: "center",
//           alignItems: "center",
//           paddingTop: "5%",
//           marginBottom: "5%",
//         }}
//       >
//         <TouchableOpacity
//         	{...elementProps("SingleButIconTitleDesc_Button")}
//           onPress={props.cancel_dismissModal}
//           style={{
//             borderWidth: 1,
//             alignItems: "center",
//             backgroundColor: "#FFFFFF",
//             padding: "2%",
//             width: 125,
//             borderRadius: 25,
//           }}
//         >
//           <Text
//             style={{
//               color: "black",
//               fontFamily: "OpenSans-Regular",
//               fontSize: 18,
//               fontWeight: "normal",
//               top: 2,
//             }}
//           >
//             Cancel
//           </Text>
//         </TouchableOpacity>
//       </View>
//     </>
//   );
// };

// const styles = StyleSheet.create({
//   iconGroup: {
//     display: "flex",
//     width: "90%",
//     flexDirection: "row",
//     alignItems: "center",
//   },
// });

// export default SingleButTitleDesc;
