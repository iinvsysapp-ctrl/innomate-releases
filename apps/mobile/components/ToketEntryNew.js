// import React, { Component, useRef, useCallback, useState } from "react";
// import {
//   SafeAreaView,
//   StyleSheet,
//   View,
//   Text,
//   Button,
//   Alert,
//   StatusBar,
//   ToastAndroid,
//   TouchableOpacity,
//   TextInput,
//   Image,
//   DeviceEventEmitter,
//   ActivityIndicator,
//   Dimensions,
//   Animated,
//   Keyboard,
//   TouchableWithoutFeedback,
//   FlatList,
//   ScrollView,
// } from "react-native";
// import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
// import LinearGradient from "react-native-linear-gradient";
// import { height, PRIMARY, SECONDARY, width } from "../config/theme";
// import LottieView from "lottie-react-native";
// import OTPInput from "react-native-otp-textinput";
// import { AuthContext } from "./context";
// import { StackActions } from "@react-navigation/native";
// import { elementProps } from "@packages/shared";
// const TokenEntryNew = ({ navigation }) => {
//   //   const [token, setToken] = useState("");
//   //   const [length, setLength] = useState(height);
//   //   const [tokenError, setTokenError] = useState(false);
//   //   const [buttonDisable, setButtonDisable] = useState(false);
//   const boxNum = 6;
//   const [error, setError] = useState("");
//   const errorHeight = React.useRef(new Animated.Value(0)).current;
//   const errorValue = React.useRef(new Animated.Value(0)).current;
//   //   const scrollX = React.useRef(new Animated.Value(0)).current;

//   const { loginState } = React.useContext(AuthContext);
//   const { _id } =
//     loginState.userToken == ""
//       ? loginState.guestDetails
//         ? loginState.guestDetails
//         : {}
//       : loginState.userDetails
//       ? loginState.userDetails
//       : {};
//   const animateError = () => {
//     Animated.parallel([
//       Animated.spring(errorHeight, {
//         toValue: height * 0.07,
//         useNativeDriver: false,
//       }),
//       Animated.timing(errorValue, {
//         toValue: 1,
//         duration: 1500,
//         useNativeDriver: false,
//       }),
//     ]).start();
//     setError("Enter The Valid Code");
//   };
//   return (
//     <SafeAreaView
//       {...elementProps("TokenEntrySafeArea")}
//       style={{
//         width: width,
//         height: height,
//         backgroundColor: "#000000",
//       }}
//     >
//       <LinearGradient
//         {...elementProps("TokenEntryLinearGradient")}
//         start={{ x: 0, y: 0 }}
//         end={{ x: 1, y: 1 }}
//         colors={["#101010", "#101010"]}
//       >
//         <BackIcon
//           {...elementProps("TokenEntryBackIcon")}
//           name="arrow-back"
//           //   size={25}
//           //   style={{
//           //     padding: "1%",
//           //     marginLeft: "2%",
//           //     marginVertical: "2%",
//           //   }}
//           color="#fff"
//           onPress={() => {
//             navigation.pop();
//           }}
//           title={"Enter Token"}
//         />
//       </LinearGradient>
//       <TouchableWithoutFeedback
//         {...elementProps("TokenEntryTouchableDismiss")}
//         style={{ zIndex: -1 }}
//         onPress={() => {
//           // if (Keyboard) {
//           Keyboard.dismiss();
//           // }
//         }}
//       >
//         <View
//           {...elementProps("TokenEntryContainer")}
//           style={{
//             //   backgroundColor: "red",
//             height: height * 0.93,
//             justifyContent: "space-evenly",
//           }}
//         >
//           {/* <Text style={{ color: "#000" }}>HI</Text> */}
//           <View
//             {...elementProps("TokenInputContainer")}
//             style={{
//               // paddingVertical: height * 0.03,
//               // backgroundColor: "yellow",
//               height: height * 0.3,
//               justifyContent: "center",
//             }}
//           >
//             <View
//               {...elementProps("TokenInputRow")}
//               style={{
//                 // backgroundColor: "green",
//                 justifyContent: "space-evenly",
//                 flexDirection: "row",
//               }}
//               //   maxLength={1}
//             >
//               {[...Array(boxNum)].map((e, i) => {
//                 return (
//                   <TextInput
//                     {...elementProps(`TokenInput_${i}`)}
//                     style={{
//                       height: width * 0.13,
//                       width: width * 0.13,
//                       borderColor: PRIMARY,
//                       borderWidth: 1,
//                       borderRadius: 6,
//                       // backgroundColor: "red",
//                       color: "#FFF",
//                       shadowColor: "blue",
//                       shadowOffset: { width: 2, height: 2 },
//                       elevation: 5,
//                     }}
//                     maxLength={1}
//                     textAlign="center"
//                     selectionColor={PRIMARY}
//                     key={i}
//                     onChangeText={(e) => {}}
//                     onTouchStart={(e) => {}}
//                   />
//                 );
//               })}
//             </View>
//             <Animated.View
//               {...elementProps("TokenErrorContainer")}
//               style={{
//                 //  paddingVertical: height * 0.025,
//                 //   backgroundColor: "blue",
//                 height: errorHeight,
//                 justifyContent: "center",
//               }}
//             >
//               <Animated.Text
//                 {...elementProps("TokenErrorText")}
//                 style={{
//                   color: "white",
//                   textAlign: "center",
//                   opacity: errorValue,
//                 }}
//               >
//                 {error}
//               </Animated.Text>
//             </Animated.View>
//           </View>
//           <View
//             {...elementProps("TokenInstructionContainer")}
//             style={{
//               // paddingTop: height * 0.05,
//               // backgroundColor: "yellow",
//               height: height * 0.2,
//               justifyContent: "flex-end",
//             }}
//           >
//             <Text
//               {...elementProps("TokenInstructionText")}
//               style={{
//                 textAlign: "center",
//                 fontFamily: "ApercuPro-Medium",
//                 color: "green",
//                 marginHorizontal: width * 0.06,
//               }}
//             >
//               Please Enter The Code Generated By The Primary User To Add The Device
//             </Text>
//           </View>
//           <TouchableOpacity
//             {...elementProps("Token_Entry_Button")}
//             style={{
//               backgroundColor: PRIMARY,
//               height: 50,
//               color: "#fff",
//               marginHorizontal: "7%",
//               borderRadius: 35,
//               alignItems: "center",
//               justifyContent: "center",
//               shadowOffset: { width: 2, height: 2 },
//               shadowColor: "black",
//               shadowOpacity: 0.2,
//               elevation: 5,
//               // paddingHorizontal: 90,
//               marginVertical: "5%",
//               // paddingVertical: 10,
//             }}
//             onPress={animateError}
//           >
//             <Text
//               {...elementProps("Token_Entry_ButtonText")}
//               style={{
//                 fontFamily: "ApercuPro-Medium",
//                 color: "rgba(0,0,0,0.61)",
//                 fontSize: 16,
//               }}
//             >
//               Enter
//             </Text>
//           </TouchableOpacity>
//         </View>
//       </TouchableWithoutFeedback>
//     </SafeAreaView>
//   );
// };

// export default TokenEntryNew;
