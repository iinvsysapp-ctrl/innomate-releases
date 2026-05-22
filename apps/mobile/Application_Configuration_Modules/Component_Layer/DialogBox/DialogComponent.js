// // import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";
// import { View, Text } from "react-native";
// import Dialog from "react-native-dialog";
// import { elementProps } from "@packages/shared";
// import { width, BUTTON_TEXT_COLOR, textColor, descriptionColor } from "../../../config/theme";

// const DialogComponent = (props) => {
//   logout = props.logout;

//   return (
//     <View>
//       <Dialog.Container contentStyle={{ backgroundColor: "#FFFFFF" }} visible={props.visible}>
//         <Dialog.Title
//           style={{
//             color: textColor,
//             fontSize: 18,
//             fontFamily: "ApercuPro-Medium",
//           }}
//           {...elementProps("Logout_Title")}
//         >
//           {props.title}
//         </Dialog.Title>
//         <Dialog.Description {...elementProps("Logout_Text")}>
//           <Text
//             style={{
//               fontSize: 16,
//               color: descriptionColor,
//               fontFamily: "ApercuPro-Regular",
//             }}
//           >
//             {props.description}
//           </Text>
//         </Dialog.Description>
//         <Dialog.Button
//           {...elementProps("Logout_CANCEL")}
//           style={{ fontFamily: "ApercuPro-Medium" }}
//           label={props.label1}
//           onPress={props.onPress1}
//         />
//         <Dialog.Button
//           {...elementProps("Logout_LOGOUT")}
//           style={{ fontFamily: "ApercuPro-Medium" }}
//           label={props.label2}
//           onPress={props.onPress2}
//         />
//       </Dialog.Container>
//     </View>
//   );
// };

// export default DialogComponent;
