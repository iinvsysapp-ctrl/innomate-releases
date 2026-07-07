// import React, { useState } from "react";
// import {
// 	SafeAreaView,
// 	View,
// 	Text,
// 	TouchableOpacity,
// 	Keyboard,
// 	TouchableWithoutFeedback,
// } from "react-native";
// import BackIcon from "../Application_Configuration_Modules/screenComponents/BackIcon";
// import LinearGradient from "react-native-linear-gradient";
// import { height, PRIMARY, SECONDARY, width } from "../config/theme";
// import LottieView from "lottie-react-native";
// import OTPInput from "react-native-otp-textinput";
// import { secondUserToken } from "../Application_Configuration_Modules/api/auth/http_api";
// import { AuthContext } from "../Store/context";
// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
// import { StackActions } from "@react-navigation/native";
// import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
// import { elementProps, saveConsole } from "@packages/shared";
// import { PRODUCT_TYPE } from "../constants";

// const TokenEntry = ({ navigation }) => {
// 	const [token, setToken] = useState("");
// 	const [length, setLength] = useState(height);
// 	const [tokenError, setTokenError] = useState(false);
// 	const [buttonDisable, setButtonDisable] = useState(false);

// 	const { loginState, signOut, setOnOFFStatus, testDevice, EmailId, removeDevice, setDevice } =
// 		React.useContext(AuthContext);
// 	const { _id } =
// 		loginState.userToken == ""
// 			? loginState.guestDetails
// 				? loginState.guestDetails
// 				: {}
// 			: loginState.userDetails
// 			? loginState.userDetails
// 			: {};
// 	const handleTextChange = (e) => {
// 		setTokenError(false);
// 		setToken(e);
// 	};
// 	const check = () => {
// 		if (token.length == 6) {
// 			callSecondUserApi();
// 		} else {
// 			setTokenError(true);
// 		}
// 	};
// 	const callSecondUserApi = () => {
// 		setButtonDisable(true);
// 		var data = {
// 			token: token,
// 		};

// 		secondUserToken(data)
// 			.then(async (response) => {
// 				setButtonDisable(false);

// 				if (response?.status == "success") {
// 					saveConsole("tokenEntry.js", response, response.device.priority);
// 					saveConsole("admin shred info entered in new device", response);
// 					saveConsole("second admin", response.device.secondAdmin);
// 					var device = {
// 						serial_no: response.device.serial_no,
// 						name: response.device.name,
// 						is_admin: response.device.secondAdmin,
// 						router_ssid: response.device.router_ssid,
// 						router_mac: response.device.router_mac,
// 						cur_firm_vrs: 0,
// 						hw_vrs: 0,
// 						product_type: 1,
// 						svr_ota: PRODUCT_TYPE == "5" ? true : false,
// 						max_alaram_supported: 0,
// 						heating_dur_usg_limit: 20,
// 						flow_sess_duration: 20,
// 						water_usg_dur: 20,
// 						brand_name: "",
// 						model_name: "",
// 						capacity: "",
// 						hot_water_beyond_limitation: 1,
// 						// malfun_notify_recovery: false,
// 						hot_water_ready_notify: false,
// 						id: _id,
// 					};

// 					await setDevice(device);
// 					navigation.dispatch(StackActions.popToTop());
// 				} else if (response?.status == "failed") {
// 					toastShow(Globalstrings.InvalidCode);
// 				}
// 			})
// 			.catch((error) => {
// 				setButtonDisable(false);
// 			});
// 	};
// 	return (
// 		<SafeAreaView
// 			{...elementProps("TokenEntry_SafeAreaView")}
// 			style={{ flex: 1 }}
// 			onLayout={(event) => {
// 				setLength(event.nativeEvent.layout.height);
// 			}}
// 		>
// 			<TouchableWithoutFeedback
// 				{...elementProps("TokenEntry_TouchableWithoutFeedback")}
// 				style={{ zIndex: -1 }}
// 				onPress={() => {
// 					Keyboard.dismiss();
// 				}}
// 			>
// 				{/* <ScrollView style={{ flex: 1 }}> */}
// 				<LinearGradient
// 					{...elementProps("TokenEntry_LinearGradient")}
// 					start={{ x: 0, y: 0 }}
// 					end={{ x: 1, y: 1 }}
// 					colors={["#252837", "#212229"]}
// 					// style={{ flex: 1 }}
// 				>
// 					<BackIcon
// 						title={"Enter Token"}
// 						onPress={() => navigation.goBack()}
// 						{...elementProps("TokenEntry_BackButton")}
// 					/>
// 					<View
// 						{...elementProps("TokenEntry_MainContainer")}
// 						style={{
// 							height: length,
// 							width: width,
// 							// backgroundColor: "rgba(75,75,75,0.2)",
// 							justifyContent: "space-around",
// 							// alignItems: "center",
// 							// alignSelf: "center",
// 							// borderRadius: 10,
// 						}}
// 					>
// 						{height == length ? (
// 							<View
// 								{...elementProps("TokenEntry_LottieContainer")}
// 								style={{
// 									height: height * 0.35,
// 								}}
// 							>
// 								<LottieView
// 									{...elementProps("TokenEntry_Lottie")}
// 									style={{
// 										// width: width * 0.,
// 										// height: length * 0.35,
// 										alignSelf: "center",
// 										// backgroundColor: "black",
// 									}}
// 									source={require("../Application_Configuration_Modules/commonAssets/lottie/otp.json")}
// 									autoPlay={true}
// 									speed={1}
// 								/>
// 							</View>
// 						) : (
// 							<></>
// 						)}

// 						<View
// 							{...elementProps("TokenEntry_BottomContainer")}
// 							style={{
// 								height: length * 0.65,
// 								width: width,
// 								backgroundColor: "rgba(75,75,75,0.5)",
// 								justifyContent: "space-around",
// 								alignSelf: "center",
// 								// borderRadius: 10,
// 								borderTopRightRadius: length * 0.08,
// 								borderTopLeftRadius: length * 0.08,
// 								position: "relative",
// 							}}
// 						>
// 							<View
// 								{...elementProps("TokenEntry_OTPContainer")}
// 								style={{
// 									width: "100%",
// 									// paddingVertical: "5%",
// 									// width: width - width * 0.15,
// 									// backgroundColor: "white",
// 								}}
// 							>
// 								<OTPInput
// 									{...elementProps("TokenEntry_OTPInput")}
// 									inputCount={6}
// 									containerStyle={{
// 										// backgroundColor: "green",
// 										// height: "5%",
// 										marginHorizontal: "4%",
// 										// paddingLeft: "2%",
// 										// paddingRight: "20%",
// 									}}
// 									tintColor={PRIMARY}
// 									offTintColor={SECONDARY}
// 									textInputStyle={{
// 										// width: (width - 40) / 6 - 10,
// 										width: (width * 0.8) / 6,
// 										marginHorizontal: "1%",
// 										borderRadius: 6,
// 										borderWidth: 1,
// 										borderColor: "rgba(0,0,0,0.5)",
// 										borderBottomWidth: 1,
// 										backgroundColor: "#21212D",
// 										// opacity: 0.1,
// 										fontFamily: "ApercuPro-Medium",
// 										color: PRIMARY,
// 									}}
// 									keyboardType="email-address"
// 									// ref={e => (this.otpInput = e)}
// 									handleTextChange={handleTextChange}
// 								/>
// 								{tokenError ? (
// 									<View {...elementProps("TokenEntry_ErrorContainer")}>
// 										<Text
// 											{...elementProps("TokenEntry_ErrorText")}
// 											style={{
// 												fontSize: 15,
// 												color: "#F15927",
// 												marginHorizontal: 25,
// 												textAlign: "center",
// 											}}
// 										>
// 											Enter The Valid Code
// 										</Text>
// 									</View>
// 								) : (
// 									<></>
// 								)}
// 							</View>
// 							<View
// 								{...elementProps("TokenEntry_InfoContainer")}
// 								style={{
// 									justifyContent: "space-around",
// 									flexDirection: "column",
// 									width: width,
// 								}}
// 							>
// 								<Text
// 									{...elementProps("TokenEntry_InfoText")}
// 									style={{
// 										textAlign: "center",
// 										fontFamily: "ApercuPro-Medium",
// 										color: "white",
// 										marginHorizontal: "6%",
// 									}}
// 								>
// 									Please Enter The Code Generated By The Primary User To Add The Device
// 								</Text>
// 								<TouchableOpacity
// 									{...elementProps("TokenEntry_EnterButton")}
// 									style={{
// 										backgroundColor: buttonDisable ? "#87ffef" : "#39FFE7",
// 										height: 50,
// 										color: "#fff",
// 										marginHorizontal: "7%",
// 										borderRadius: 35,
// 										alignItems: "center",
// 										justifyContent: "center",
// 										shadowOffset: { width: 2, height: 2 },
// 										shadowColor: "black",
// 										shadowOpacity: 0.2,
// 										elevation: 5,
// 										// paddingHorizontal: 90,
// 										marginVertical: "5%",
// 										// paddingVertical: 10,
// 									}}
// 									disabled={buttonDisable}
// 									onPress={check}
// 								>
// 									<Text
// 										{...elementProps("TokenEntry_EnterButtonText")}
// 										style={{
// 											fontFamily: "ApercuPro-Medium",
// 											color: "rgba(0,0,0,0.61)",
// 											fontSize: 16,
// 										}}
// 									>
// 										Enter
// 									</Text>
// 								</TouchableOpacity>
// 							</View>
// 						</View>
// 					</View>
// 				</LinearGradient>
// 				{/* </ScrollView> */}
// 			</TouchableWithoutFeedback>
// 		</SafeAreaView>
// 	);
// };

// export default TokenEntry;
