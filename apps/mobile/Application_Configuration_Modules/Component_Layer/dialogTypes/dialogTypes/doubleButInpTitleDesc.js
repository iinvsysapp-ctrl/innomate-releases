// import { View, Text, TextInput, StyleSheet } from "react-native";
// import React from "react";
// import TitleDescription from "../dialogueBox_Wrapper/titleDescription";
// import SingleButton from "../dialogueBox_Wrapper/singleButton";
// import { SECONDARY } from "../../config/theme";
// import { elementProps } from "@packages/shared";

// const DoubleButInpTitleDesc = (props) => {
//   return (
//     <>
//       <TitleDescription Title={props.title} Description={props.desc} />
//       <TextInput
//       	{...elementProps("DoubleButInpTitleDesc_Input")}
//         placeholder={props.placeholder}
//         style={{
//           color: "#000",
//           fontFamily: "OpenSans-Regular",
//           width: "90%",
//           borderBottomColor: SECONDARY,
//           borderBottomWidth: 1,
//           paddingVertical: 2,
//         }}
//         onChangeText={props.handleChange}
//         value={props.password}
//       />
//       <View style={{ marginTop: "5%", backgroundColor: "red" }}>
//         <View style={styles.buttonGroup}>
//           <SingleButton text={props.but1} onClick={props.cancel_dismissModal} />
//           <SingleButton
//             text={props.but2}
//             onClick={() => props.submit_dismissModal(props.password)}
//           />
//         </View>
//       </View>
//     </>
//   );
// };

// const styles = StyleSheet.create({
//   buttonGroup: {
//     display: "flex",
//     // backgroundColor: "yellow",
//     width: "100%",
//     flexDirection: "row",
//     justifyContent: "flex-end",
//   },
// });

// export default DoubleButInpTitleDesc;
