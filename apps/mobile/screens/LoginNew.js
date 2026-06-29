// import React, { Component } from "react";
// import {
// 	View,
// 	KeyboardAvoidingView,
// 	TouchableWithoutFeedback,
// 	Text,
// 	TextInput,
// 	StyleSheet,
// 	TouchableOpacity,
// 	Keyboard,
// 	Platform,
// 	Dimensions,
// } from "react-native";
// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";

// import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
// import { AuthContext } from "../Store/context";
// import Svg, { Circle, ClipPath, Image } from "react-native-svg";
// // import Animated, { color, Easing } from "react-native-reanimated";
// import LinearGradient from "react-native-linear-gradient";

// const { width, height } = Dimensions.get("window");
// import {
// 	BUTTON_BACKGROUND_COLOR,
// 	BUTTON_BORDER_COLOR,
// 	BUTTON_TEXT_COLOR,
// 	Button_Text_Font,
// 	COLORED_TEXT,
// 	COLOR_1,
// 	COLOR_2,
// 	COLOR_3,
// 	PRIMARY,
// 	PRIMARY_COLOR,
// } from "../config/theme";
// // import { info } from 'fancy-log';
// import { setAsyncStorage } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
// import { elementProps, saveConsole } from "@packages/shared";
// var infoLog = "[info] ";

// // const {
// //  Value,
// //  event,
// //  block,
// //  cond,
// //  eq,
// //  set,
// //  Clock,
// //  startClock,
// //  stopClock,
// //  debug,
// //  timing,
// //  clockRunning,
// //  interpolate,
// //  Extrapolate,
// //  concat,
// //  Language,
// // } = Animated;

// const PressableEx = withPreventDoubleClick(TouchableOpacity);

// // function runTiming(clock, value, dest) {
// //  const state = {
// //   finished: new Value(0),
// //   position: new Value(0),
// //   time: new Value(0),
// //   frameTime: new Value(0),
// //  };

// //  const config = {
// //   duration: 500,
// //   toValue: new Value(0),
// //   easing: Easing.inOut(Easing.ease),
// //  };

// //  return block([
// //   cond(clockRunning(clock), 0, [
// //    set(state.finished, 0),
// //    set(state.time, 0),
// //    set(state.position, value),
// //    set(state.frameTime, 0),
// //    set(config.toValue, dest),
// //    startClock(clock),
// //   ]),
// //   timing(clock, state, config),
// //   cond(state.finished, debug("stop clock", stopClock(clock))),
// //   state.position,
// //  ]);
// // }

// // const validationSchema = Yup.object().shape({
// //   // MobileNumber: Yup.string()
// //   //   .matches(/(\d){10}\b/, Globalstrings.mobileNumberMustBe)
// //   //   .required(Globalstrings.mobileNumberFieldEmpty),
// //   // red: Yup
// //   // .boolean()
// //   // .oneOf([true],'Accept Terms And Conditions')
// //   EmailId: Yup.string()
// //     .required(Globalstrings.emailFieldEmpty)
// //     .email(Globalstrings.validEmail),
// // });

// // const validationSchemaUserName = Yup.object().shape({
// //   UserName: Yup.string().required(Globalstrings.userNameFieldEmpty),

// //   // .oneOf([true],'Accept Terms And Conditions')
// // });

// class LoginNew extends Component {
// 	static contextType = AuthContext;
// 	constructor(props) {
// 		super(props);
// 		// this.buttonOpacity = new Value(1);
// 		this.state = {
// 			connection_Status: "",
// 		};
// 		// this.doubleTapRef = React.createRef();
// 		// this.onStateChange = event([
// 		//  {
// 		//   nativeEvent: ({ state }) =>
// 		//    block([
// 		//     cond(eq(state, State.END), set(this.buttonOpacity, runTiming(new Clock(), 1, 0))),
// 		//    ]),
// 		//  },
// 		// ]);

// 		// this.onCloseState = event([
// 		//  {
// 		//   nativeEvent: ({ state }) =>
// 		//    block([
// 		//     cond(eq(state, State.END), set(this.buttonOpacity, runTiming(new Clock(), 0, 1))),
// 		//    ]),
// 		//  },
// 		// ]);
// 		// const [Enable , setEnable]  = useState("0");

// 		// this.buttonY = interpolate(this.buttonOpacity, {
// 		//  inputRange: [0, 1],
// 		//  outputRange: [100, 0],
// 		//  extrapolate: Extrapolate.CLAMP,
// 		// });

// 		// this.bgY = interpolate(this.buttonOpacity, {
// 		//  inputRange: [0, 1],
// 		//  outputRange: [-height / 3 + 30, 0],
// 		//  extrapolate: Extrapolate.CLAMP,
// 		// });

// 		// this.textInputZindex = interpolate(this.buttonOpacity, {
// 		//  inputRange: [0, 1],
// 		//  outputRange: [1, -1],
// 		//  extrapolate: Extrapolate.CLAMP,
// 		// });
// 		// this.textInputY = interpolate(this.buttonOpacity, {
// 		//  inputRange: [0, 1],
// 		//  outputRange: [0, 100],
// 		//  extrapolate: Extrapolate.CLAMP,
// 		// });
// 		// this.textInputOpacity = interpolate(this.buttonOpacity, {
// 		//  inputRange: [0, 1],
// 		//  outputRange: [1, 0],
// 		//  extrapolate: Extrapolate.CLAMP,
// 		// });
// 		// this.rotateCross = interpolate(this.buttonOpacity, {
// 		//  inputRange: [0, 1],
// 		//  outputRange: [180, 360],
// 		//  extrapolate: Extrapolate.CLAMP,
// 		// });

// 		this.state = {
// 			keyboardView: false,
// 			isEmailorMobile: "MobileNumber",
// 			// EmailId: "",
// 			tabIndex: 0,
// 			count: 0,
// 			//red:false
// 		};
// 	}

// 	setlanguageFunc = async (itemValue, itemIndex) => {
// 		saveConsole(infoLog, itemIndex, itemValue);
// 		Globalstrings.setLanguage(itemValue);
// 		this.setState({
// 			count: 1,
// 		});
// 		await setAsyncStorage(["Language"], [itemValue], "setlanguageFunc LoginNew.js");
// 	};
// 	async componentDidMount() {}
// 	// async componentDidMount() {
// 	//   let lang = await AsyncStorage.getItem("Language");

// 	//   saveConsole(infoLog, "lang!!!!!", lang);
// 	//   if (lang) {
// 	//     Globalstrings.setLanguage(lang);
// 	//     this.setState({});
// 	//   }
// 	//   this.keyboardDidShowListener = Keyboard.addListener(
// 	//     "keyboardDidShow",
// 	//     () => {
// 	//       this.setState({
// 	//         keyboardView: true,
// 	//       });
// 	//     }
// 	//   );
// 	//   this.keyboardDidHideListener = Keyboard.addListener(
// 	//     "keyboardDidHide",
// 	//     () => {
// 	//       this.setState({
// 	//         keyboardView: false,
// 	//       });
// 	//     }
// 	//   );
// 	//   subscribe = NetInfo.addEventListener(this.handleConnectivityChange);

// 	//   // BackHandler.addEventListener("hardwareBackPress", this.backAction);
// 	// }
// 	// componentWillUnmount() {
// 	//   this.keyboardDidHideListener.remove();
// 	//   this.keyboardDidShowListener.remove();
// 	//   if (subscribe) subscribe();

// 	//   // BackHandler.removeEventListener("hardwareBackPress", this.backAction);
// 	// }
// 	// backAction = () => {
// 	//   this.onCloseState;
// 	//   this.keyBoardDismiss();

// 	// };

// 	handleTabsChange = (index) => {
// 		this.setState({
// 			tabIndex: index,
// 		});
// 	};
// 	// handleConnectivityChange = (state) => {

// 	//   if (state.isConnected) {
// 	//     this.setState({ connection_Status: true });
// 	//   } else {
// 	//     this.setState({ connection_Status: false });
// 	//   }
// 	// };

// 	handleGuestLogin = () => {
// 		const { guestUser, loginState } = this.context;

// 		saveConsole("loginState-->", loginState, loginState.guestDetails != null);
// 		if (loginState.guestDetails != null) {
// 			guestUser(loginState.guestAssociativeDevices);
// 		} else {
// 			var associative_devices = [];
// 			guestUser(associative_devices);
// 		}
// 	};

// 	// gmailValidation = (value) => {
// 	//   // const regex = /^([+]?[\s0-9]+)?(\d{3}|[(]?[0-9]+[)])?([-]?[\s]?[0-9])+$/i;
// 	//   const RegEmail = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
// 	//   return RegEmail.test(value) === true;
// 	// };
// 	// onSubmit = (e) => {
// 	//   this.keyBoardDismiss();

// 	//   saveConsole(infoLog, e, "e");
// 	//   var data = {
// 	//     field: this.state.tabIndex == 0 ? "EmailId" : "UserName",
// 	//     value: this.state.tabIndex == 0 ? e.EmailId : e.UserName,
// 	//   };

// 	//   login(data)
// 	//     .then((response) => {

// 	//       saveConsole(infoLog, "login response", response);
// 	//       //var a = response.data.MobileNumber
// 	//       if (response.status == "success") {
// 	//         this.props.navigation.navigate("OTP", response);

// 	//         saveConsole(infoLog, response, "response");
// 	//
// 	//
// 	//       } else {
// 	//         toastShow(Globalstrings.userNotFound);
// 	//       }
// 	//     })
// 	//     .catch((error) => {

// 	//       if (this.state.connection_Status == false) {
// 	//         toastShow("Check your internet connection");
// 	//       } else {

// 	//         saveConsole(errorLog, error, "error");
// 	//         //alert("something went wrong")
// 	//         toastShow("Something went wrong");
// 	//       }
// 	//     });
// 	// };
// 	keyBoardDismiss = () => {
// 		if (this.state.keyboardView) {
// 			saveConsole(infoLog, "keyboard", "dismissed");
// 			Keyboard.dismiss();
// 		}
// 	};

// 	render() {
// 		return (
// 			<KeyboardAvoidingView
// 				{...elementProps("Launch_KeyboardAvoidingView")}
// 				behavior={Platform.OS === "ios" ? "padding" : "height"}
// 				style={styles.container}
// 			>
// 				<TouchableWithoutFeedback
// 					{...elementProps("Launch_TouchableWithoutFeedback")}
// 					style={{ zIndex: -1 }}
// 					onPress={this.keyBoardDismiss}
// 				>
// 					<View
// 						{...elementProps("Launch_MainContainer")}
// 						style={{
// 							flex: 1,
// 							backgroundColor: PRIMARY_COLOR,
// 							justifyContent: "flex-end",
// 						}}
// 					>
// 						<View
// 							{...elementProps("Launch_BackgroundContainer")}
// 							style={{ ...StyleSheet.absoluteFill }}
// 						>
// 							{!this.state.keyboardView && (
// 								<Svg {...elementProps("Launch_LogoSvg")} height={550} width={width}>
// 									<ClipPath id="clip">
// 										<Circle {...elementProps("Launch_LogoClipCircle")} r={550} cx={width / 2} />
// 									</ClipPath>
// 									<Image
// 										{...elementProps("Launch_LogoImage")}
// 										href={require("../assets/images/logo.png")}
// 										y={200}
// 										width={width}
// 										height={200}
// 										preserveAspectRatio="xMidYMid"
// 										clipPath="url(#clip)"
// 									></Image>
// 								</Svg>
// 							)}
// 						</View>
// 						<View
// 							{...elementProps("Launch_ButtonContainer")}
// 							style={{ height: height / 3, justifyContent: "center" }}
// 						>
// 							{/* <TapGestureHandler onHandlerStateChange={this.onStateChange}> */}
// 							<PressableEx
// 								onPress={async () => {
// 									this.props.navigation.navigate("SignIn");
// 								}}
// 								{...elementProps("Launch_SignInButton")}
// 							>
// 								<LinearGradient
// 									{...elementProps("Launch_SignInGradient")}
// 									colors={[COLOR_1, COLOR_2]}
// 									style={{
// 										...styles.button,
// 										marginHorizontal: 20,
// 									}}
// 								>
// 									<Text
// 										{...elementProps("Launch_SignInText")}
// 										style={{
// 											fontFamily: Button_Text_Font,
// 											fontSize: 20,
// 											color: BUTTON_TEXT_COLOR,
// 										}}
// 									>
// 										{Globalstrings.signIn}
// 									</Text>
// 								</LinearGradient>
// 							</PressableEx>
// 							<View
// 								{...elementProps("Launch_GuestButtonContainer")}
// 								style={{
// 									overflow: "hidden",
// 									borderRadius: 35,
// 									marginHorizontal: 20,
// 								}}
// 							>
// 								{/* <PressableEx

//                   // style={{
//                   //   ...styles.button,
//                   //   backgroundColor: BUTTON_BACKGROUND_COLOR,
//                   // }}

//                   onPress={() => this.handleGuestLogin()}

//                   // android_ripple={{
//                   //   color: "rgba(0,0,0,0.1)",
//                   //   borderless: false,
//                   // }}

//                 >
//                   <LinearGradient

//                     // start={{ x: 0, y: 0}}
//                     // end={{ x: 1, y: 1}}

//                     colors={[COLOR_1, COLOR_2]}
//                      style={{
//                         ...styles.button,

//                         // backgroundColor: BUTTON_BACKGROUND_COLOR,

//                       }}
//                   >
//                   <Text
//                     style={{
//                       fontFamily: Button_Text_Font,
//                       fontSize: 20,
//                       color: BUTTON_TEXT_COLOR,
//                     }}
//                   >
//                     {Globalstrings.guestUser}
//                   </Text>
//                   </LinearGradient>
//                 </PressableEx> */}
// 							</View>
// 							<View
// 								{...elementProps("Launch_SignUpContainer")}
// 								style={{
// 									alignItems: "center",
// 									justifyContent: "center",
// 									marginVertical: 15,
// 								}}
// 							>
// 								<Text
// 									{...elementProps("Launch_SignUp_Instruct")}
// 									style={{ color: "#fff", fontFamily: "ApercuPro-Regular" }}
// 								>
// 									{Globalstrings.DontHaveAnAccountYet}
// 								</Text>
// 								<PressableEx
// 									{...elementProps("Launch_SignUpLinkButton")}
// 									onPress={() => this.props.navigation.navigate("Register")}
// 								>
// 									<Text
// 										{...elementProps("Launch_SignUpLink")}
// 										style={{
// 											color: COLORED_TEXT,
// 											fontFamily: "ApercuPro-Regular",
// 										}}
// 									>
// 										{Globalstrings.signUp}
// 									</Text>
// 								</PressableEx>
// 							</View>
// 							{/* <Animated.View
//                 style={{
//                   zIndex: this.textInputZindex,
//                   opacity: this.textInputOpacity,
//                   transform: [{ translateY: this.textInputY }],
//                   height: height / 3,
//                   ...StyleSheet.absoluteFill,
//                   justifyContent: "center",
//                   top: null,
//                 }}
//                 >
//                 {!this.state.keyboardView && (
//                   <TapGestureHandler
//                     // ref={this.doubleTapRef}
//                     onHandlerStateChange={this.onCloseState}
//                   >
//                     <Animated.View style={styles.closeButton}>
//                       <Animated.Text
//                         style={{
//                           fontSize: 15,
//                           color: "#fff",
//                           transform: [
//                             { rotate: concat(this.rotateCross, "deg") },
//                           ],
//                         }}
//                       >
//                         X
//                       </Animated.Text>
//                     </Animated.View>
//                   </TapGestureHandler>
//                 )} */}

// 							{/* {this.backAction && (
//                 <TapGestureHandler
//                   ref={this.doubleTapRef}
//                   onHandlerStateChange={this.onCloseState}
//                 >
//                   <Animated.View style={styles.closeButton}>
//                     <Animated.Text
//                       style={{
//                         fontSize: 15,
//                         transform: [
//                           { rotate: concat(this.rotateCross, "deg") },
//                         ],
//                       }}
//                     >
//                       X
//                     </Animated.Text>
//                   </Animated.View>
//                 </TapGestureHandler>
//                 )} */}

// 							{/* <Formik
//                   initialValues={{
//                     EmailId: "",
//                     MobileNumber: "",
//                     UserName: "",
//                   }}
//                   validationSchema={
//                     this.state.tabIndex == 0
//                       ? validationSchema
//                       : validationSchemaUserName
//                   }
//                   onSubmit={this.onSubmit}
//                 >
//                   {({
//                     handleChange,
//                     handleBlur,
//                     handleSubmit,
//                     setFieldValue,
//                     isValid,
//                     isSubmitting,
//                     values,
//                     touched,
//                     errors,
//                   }) => (
//                     <>
//                       <TextInput
//                       	{...elementProps("LoginNew_Input")}
//                         placeholder={Globalstrings.UsernameOrEmail}
//                         name={
//                           this.state.tabIndex == 0 ? " EmailId:" : "Username"
//                         }
//                         placeholderTextColor="#fff"
//                         onChangeText={(value) => {
//                           // if (isNaN(value)) {
//                           //   this.setState({
//                           //     tabIndex: 1,
//                           //   });
//                           //   setFieldValue("UserName", value);
//                           // } else {
//                           //   this.setState({
//                           //     tabIndex: 0,
//                           //   });
//                           //   setFieldValue("EmailId", value);
//                           // }
//                           var gmail = this.gmailValidation(value);
//                           if (!gmail) {
//                             this.setState({
//                               tabIndex: 1,
//                             });
//                             setFieldValue("UserName", value);
//                             setFieldValue("EmailId", "");
//                           } else {
//                             this.setState({
//                               tabIndex: 0,
//                             });
//                             setFieldValue("EmailId", value);
//                             setFieldValue("UserName", "");
//                           }
//                         }}
//                         style={styles.textInput}
//                         keyboardType="default"
//                         returnKeyLabel="Done"
//                         returnKeyType="done"
//                         onSubmitEditing={Keyboard.dismiss}
//                       ></TextInput>
//                       {this.state.tabIndex == 0
//                         ? errors.EmailId && (
//                             <Text style={styles.errorText}>
//                               {errors.EmailId}
//                             </Text>
//                           )
//                         : errors.UserName && (
//                             <Text style={styles.errorText}>
//                               {errors.UserName}
//                             </Text>
//                           )}

//                       <Animated.View
//                         style={{
//                           overflow: "hidden",
//                           borderRadius: 35,
//                           marginHorizontal: 20,
//                         }}
//                       >
//                         <PressableEx
//                           style={styles.button}
//                           onPress={handleSubmit}
//                           android_ripple={{
//                             color: "rgba(0,0,0,0.1)",
//                             borderless: false,
//                           }}
//                         >
//                           <Text
//                             style={{
//                               fontFamily: "ApercuPro-Medium",
//                               fontSize: 20,
//                               color: "black",
//                             }}
//                           >
//                             {Globalstrings.signIn}
//                           </Text>
//                         </PressableEx>
//                       </Animated.View>
//                     </>
//                   )}
//                 </Formik>
//               </Animated.View> */}
// 						</View>
// 						{/* <View style={{backgroundColor:'white'}}>
//             <Picker
//             selectedValue = {Globalstrings.getLanguage()}
//           initialValues={Globalstrings.getLanguage()}
//           style={{height: 50, justifyContent: 'center'}}
//           mode={"dialog"}
//           onValueChange={this.setlanguageFunc}
//         >
//           <Picker.Item label="English" value="English" />
//           <Picker.Item label="Hindi" value="Hindi" />
//           <Picker.Item label="Telugu" value="Telugu" />
//           <Picker.Item label="Tamil" value="Tamil" />
//           <Picker.Item label="Malayalam" value="Malayalam" />
//         </Picker>
//               </View> */}
// 					</View>
// 				</TouchableWithoutFeedback>
// 			</KeyboardAvoidingView>
// 		);
// 	}
// }

// const styles = StyleSheet.create({
// 	container: {
// 		flex: 1,
// 	},
// 	button: {
// 		height: 50,
// 		color: "#fff",
// 		borderRadius: 35,
// 		alignItems: "center",
// 		justifyContent: "center",
// 		marginVertical: 5,
// 		shadowProp: {
// 			shadowOffset: { width: 50, height: 50 },
// 			shadowColor: "#00C2FF",
// 			shadowOpacity: 0.55,
// 			shadowRadius: 3,
// 		},
// 		// shadowOffset: { width: 4, height: 2 },
// 		// shadowColor: "#00C2FF",
// 		// shadowOpacity: 0.55,
// 		// borderColor: BUTTON_BORDER_COLOR,
// 		// borderWidth:1
// 	},
// 	// textInput: {
// 	//   color: "#fff",
// 	//   height: 50,
// 	//   fontFamily: "ApercuPro-Regular",
// 	//   borderRadius: 25,
// 	//   paddingHorizontal: 20,
// 	//   borderWidth: 0.5,
// 	//   marginHorizontal: 20,
// 	//   paddingLeft: 10,
// 	//   marginVertical: 5,
// 	//   borderColor: PRIMARY,
// 	// },
// 	// closeButton: {
// 	//   height: 40,
// 	//   width: 40,
// 	//   backgroundColor: "#020202",
// 	//   borderRadius: 20,
// 	//   alignItems: "center",
// 	//   justifyContent: "center",
// 	//   position: "absolute",
// 	//   top: -20,
// 	//   left: width / 2 - 20,
// 	//   shadowOffset: { width: 2, height: 2 },
// 	//   shadowColor: "black",
// 	//   shadowOpacity: 0.2,
// 	//   elevation: 5,
// 	// },
// 	// errorText: {
// 	//   marginHorizontal: 25,
// 	//   fontFamily: "ApercuPro-Regular",
// 	//   fontSize: 10,
// 	//   color: "red",
// 	// },

// 	// inner: {
// 	//   padding: 24,
// 	//   flex: 1,
// 	//   justifyContent: "space-around",
// 	// },
// });
// export default LoginNew;
