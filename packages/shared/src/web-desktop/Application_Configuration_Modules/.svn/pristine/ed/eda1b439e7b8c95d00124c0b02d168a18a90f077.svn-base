import React, { Component } from "react";
import {
	Text,
	Dimensions,
	View,
	Pressable,
	TouchableOpacity,
	Image,
	Platform,
} from "react-native";
import LottieView from "lottie-react-native";
import CheckBox from "@react-native-community/checkbox";
import {
	BUTTON_BACKGROUND_COLOR,
	BUTTON_TEXT_COLOR,
	height,
	width,
} from "../../../config/theme";
import withPreventDoubleClick from "../../commonScreen/withPreventDoubleClick";
import Globalstrings from "../../Localisation/Localisation";
import { elementProps } from "../../../helper/elementid";
import MobileWifiSvg from "../../commonAssets/svg/MobileWifi_Svg";
import PairingClickSvg from "../../commonAssets/svg/PairingClick_Svg";
import { PRODUCT_TYPE } from "../../../constants";
import LottiComponent from "../../../components/lottiComponent";
import { connect } from "react-redux";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../common_constants";

const PressableEx = withPreventDoubleClick(TouchableOpacity);

let windowWidth = Dimensions.get("window").width;
let windowHeight = Dimensions.get("window").height;
class BlinkingPrompt extends Component {
	constructor(props) {
		super(props);
		this.animationRef = React.createRef();
		this.state = {
			checkbox1: false,
			step: 1,
			checkbox2: false,
		};
	}

	componentDidMount() {
		// if (this.props.show) this.animation.play();
	}
	componentDidUpdate(prevProps) {
		// if (this.props.show !== prevProps.show) {
		//   this.props.show ? this.animation.play() : false;
		// }
	}
	componentWillUnmount() {
		this.setState = (state, callback) => {
			return;
		};
	}
	changeStep = () => {
		this.setState(
			{ step: 2 }
			// () => {
			// this.animation2.play();
			// }
		);
	};
	render() {
		const { app_theme, isTablet } = this.props;
		const { wpFromPx, rfFromPx, hpFromPx } = useResponsive("class");
		return (
			<View
				style={{
					height: windowHeight / 1.25,
					width: windowWidth - 40,
					backgroundColor:
						PRODUCT_TYPE == "5" ? (app_theme.mode == "dark" ? "#23262A" : "#FFFFFF") : "#fff",
					position: "absolute",
					zIndex: 1,
					alignItems: "center",
					justifyContent: "center",
					top: windowHeight / 8,
					borderRadius: 20,
					alignSelf: "center",
				}}
			>
				{this.state.step == 1 && (
					<View
						style={{
							height: windowHeight / 1.35,
							alignItems: "center",
							justifyContent: "space-between",
							// backgroundColor: "yellow",
						}}
					>
						<View>
							<Text
								{...elementProps("Pairing_mode_Title")}
								style={{
									paddingTop: 25,
									paddingHorizontal: 30,
									paddingBottom: 10,
									alignItems: "center",
									color: PRODUCT_TYPE == "5" ? app_theme.text : "#000",
									fontSize: rfFromPx(isTablet ? 22 : 16),
									fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_BOLD : "OpenSans-Bold",
								}}
							>
								{Globalstrings.switchDeviceIntoPairingMode}
							</Text>
						</View>
						<View>
							<Text
								{...elementProps("Pairing_mode_Desciption")}
								style={{
									color: PRODUCT_TYPE == "5" ? app_theme.text : "#000",
									paddingHorizontal: "5%",
									alignItems: "center",
									fontSize: rfFromPx(isTablet ? 18 : 14),
									fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
								}}
							>
								{PRODUCT_TYPE === "5"
									? "Please power on the device and quickly switch it on and off 7 times within 15 seconds to enter pairing mode."
									: `${Globalstrings.deviceBlinkingState}`}
							</Text>
							{PRODUCT_TYPE !== "5" ? (
								<Text
									{...elementProps("Pairing_mode_Note")}
									style={{
										color: PRODUCT_TYPE == "5" ? app_theme.text : "#888",
										paddingTop: 10,
										paddingHorizontal: "5%",
										// alignItems: "center",
										fontSize: 13,
										fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
									}}
								>
									{Globalstrings.tipDeviceIntoBlinkingMode}
								</Text>
							) : (
								<></>
							)}
						</View>
						<View
							style={{
								// marginTop: 30,
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							{PRODUCT_TYPE === "5" ? (
								Platform.OS === "android" ? (
									<LottieView
										source={require("../../commonAssets/lottie/ON_OFF_switch.json")}
										autoPlay
										loop
										style={{ width: 200, height: 200 }}
									/>
								) : (
									<Image
										source={require("../../commonAssets/gif/ON_OFF_switch.gif")}
										style={{ width: 200, height: 200 }}
									/>
								)
							) : (
								<PairingClickSvg width={width * 0.6} height={height * 0.25} />
							)}
						</View>
						<View
							style={{
								// height: Platform.OS == "ios" ? windowHeight / 13 : "auto",
								marginHorizontal: 20,
								flexDirection: "row",
								alignItems: "center",
								// backgroundColor: "blue",
							}}
						>
							<CheckBox
								{...elementProps("Pairing_mode_Checkbox")}
								type={"checkbox"}
								tintColors={{ true: "#F15927", false: "#aaa" }}
								name="red"
								style={{ color: "#333", borderColor: "#fff" }} //, borderWidth: 1}}
								value={this.state.checkbox1}
								onValueChange={(nextValue) => this.setState({ checkbox1: nextValue })}
								//onChange={()=>setFieldValue('red', true)}
							/>
							<Text
								{...elementProps("Pairing_mode_Text")}
								style={{
									color: this.state.checkbox1
										? PRODUCT_TYPE == "5"
											? app_theme.text
											: "#000"
										: "#888",
									fontSize: rfFromPx(isTablet ? 18 : 14),
									fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
									marginLeft: "2%",
								}}
							>
								{Globalstrings.deviceInBlinkState}
							</Text>
						</View>

						<View
							style={{
								// height: Platform.OS == "ios" ? windowHeight / 13 : "auto",
								overflow: "hidden",
								// width: PRODUCT_TYPE == "5" ? "100%" : wpFromPx(isTablet ? 460 : 272),
								width: "100%",
								borderRadius: PRODUCT_TYPE == "5" ? 10 : 35,
								margin: 30,
								alignSelf: "center",
								// backgroundColor: "blue",
								flexDirection: "row",
								justifyContent: "space-between",
								paddingHorizontal: "5%",
							}}
						>
							<TouchableOpacity
								style={{
									// backgroundColor: this.state.checkbox1
									// 	? PRODUCT_TYPE == "5"
									// 		? PRIMARY_COLOR
									// 		: BUTTON_BACKGROUND_COLOR
									// 	: "#fff",

									backgroundColor: "#fff",
									// opacity: this.state.checkbox1 ? 1 : 0.4,
									height: hpFromPx(isTablet ? 62 : 55),
									width: "45%",
									borderRadius: PRODUCT_TYPE == "5" ? 10 : 35,
									borderColor: this.state.checkbox1 ? BUTTON_BACKGROUND_COLOR : "#d4cfcf",

									borderWidth: 1,
									alignItems: "center",
									justifyContent: "center",
									shadowOffset: { width: 2, height: 2 },
									shadowColor: "black",
									shadowOpacity: 0.2,
								}}
								onPress={() => {
									this.props.navigation.pop();
								}}
								// android_ripple={{ color: "rgba(0,0,0,0.1)", borderless: false }}
								{...elementProps("Pairing_mode_Button1")}
							>
								<Text
									{...elementProps("Pairing_mode_ButtonText1")}
									style={{
										fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
										alignSelf: "center",
										fontSize: rfFromPx(isTablet ? 20 : 16),
										color: this.state.checkbox1 ? BUTTON_BACKGROUND_COLOR : "#6b6868",
										// color: "#6b6868",
									}}
								>
									{Globalstrings.cancelSmall}
								</Text>
							</TouchableOpacity>

							<TouchableOpacity
								style={{
									backgroundColor: this.state.checkbox1
										? PRODUCT_TYPE == "5"
											? PRIMARY_COLOR
											: BUTTON_BACKGROUND_COLOR
										: "#d4cfcf",
									// opacity: this.state.checkbox1 ? 1 : 0.4,
									height: hpFromPx(isTablet ? 62 : 55),
									width: "45%",
									// backgroundColor: "red",

									borderRadius: PRODUCT_TYPE == "5" ? 10 : 35,
									alignItems: "center",
									justifyContent: "center",
									shadowOffset: { width: 2, height: 2 },
									shadowColor: "black",
									shadowOpacity: 0.2,
								}}
								onPress={() => (this.state.checkbox1 ? this.changeStep() : false)}
								// android_ripple={{ color: "rgba(0,0,0,0.1)", borderless: false }}
								{...elementProps("Pairing_mode_Button")}
							>
								<Text
									{...elementProps("Pairing_mode_ButtonText")}
									style={{
										fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
										alignSelf: "center",
										fontSize: rfFromPx(isTablet ? 20 : 16),
										color: this.state.checkbox1 ? BUTTON_TEXT_COLOR : "#6b6868",
									}}
								>
									{Globalstrings.next}
								</Text>
							</TouchableOpacity>
						</View>
					</View>
				)}
				{this.state.step == 2 && (
					<View
						style={{
							flex: 1,
							alignItems: "center",
							justifyContent: "space-between",
							//  backgroundColor: "red",
						}}
					>
						<Text
							{...elementProps("Pairing_mode_MobileCloser")}
							style={{
								paddingTop: 45,
								paddingHorizontal: 30,
								paddingBottom: 10,
								// alignItems: "center",
								color: PRODUCT_TYPE == "5" ? app_theme.text : "#000",
								fontSize: rfFromPx(isTablet ? 22 : 16),
								fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_BOLD : "OpenSans-Bold",
								textAlign: "center",
							}}
						>
							{Globalstrings.holdDeviceClose}
						</Text>
						<View>
							<Text
								{...elementProps("Start_Pairing_Description")}
								style={{
									color: PRODUCT_TYPE == "5" ? app_theme.text : "#000",
									paddingHorizontal: 30,
									alignItems: "center",
									fontSize: rfFromPx(isTablet ? 18 : 14),
									fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
								}}
							>
								{Globalstrings.checkYouAreCloseToDevice}
							</Text>
							<Text
								{...elementProps("Start_Pairing_Note")}
								style={{
									paddingTop: 10,
									color: PRODUCT_TYPE == "5" ? app_theme.text : "#888",
									paddingHorizontal: 30,
									alignItems: "center",
									fontSize: rfFromPx(isTablet ? 18 : 14),
									fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
								}}
							>
								{Globalstrings.dontTurnBlluetoothOrWifi}
							</Text>
						</View>

						<View style={{ marginTop: PRODUCT_TYPE == "5" ? 70 : 20, marginLeft: 25 }}>
							<MobileWifiSvg width={width * 0.6} height={height * 0.25} />
						</View>

						<View
							style={{
								// overflow: "hidden",
								// // width: windowWidth / 2,
								// borderRadius: PRODUCT_TYPE == "5" ? 0 : 35,
								// width: PRODUCT_TYPE == "5" ? "100%" : wpFromPx(isTablet ? 460 : 272),

								// // marginTop: 50,
								// marginTop: PRODUCT_TYPE == "5" ? 55 : 30,
								// flexDirection: "row",

								// backgroundColor: "red",
								overflow: "hidden",
								width: "100%",
								borderRadius: PRODUCT_TYPE == "5" ? 10 : 35,
								// margin: 10,
								alignSelf: "center",
								// backgroundColor: "blue",
								flexDirection: "row",
								justifyContent: "space-between",
								paddingHorizontal: "5%",
								marginTop: 50,
							}}
						>
							<PressableEx
								{...elementProps("Start_Pairing_Button")}
								style={{
									// backgroundColor: PRODUCT_TYPE == "5" ? PRIMARY_COLOR : BUTTON_BACKGROUND_COLOR,
									backgroundColor: "#fff",
									// padding: 10,
									// height: 25,
									borderColor: this.state.checkbox1 ? BUTTON_BACKGROUND_COLOR : "#d4cfcf",

									borderWidth: 1,
									color: "#fff",
									height: hpFromPx(isTablet ? 62 : 55),
									// width: wpFromPx(isTablet ? 460 : 272),
									width: "45%",
									alignItems: "center",
									justifyContent: "center",
									borderRadius: PRODUCT_TYPE == "5" ? 10 : 30,

									shadowOffset: { width: 2, height: 2 },
									shadowColor: "black",
									shadowOpacity: 0.2,
								}}
								// onPress={this.props.startPairing}
								onPress={() => {
									this.props.navigation.pop();
								}}
								// android_ripple={{ color: "rgba(0,0,0,0.1)", borderless: false }}
							>
								<Text
									{...elementProps("Start_Pairing_Button_Text")}
									style={{
										fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
										alignSelf: "center",
										fontSize: rfFromPx(isTablet ? 20 : 16),
										color: this.state.checkbox1 ? BUTTON_BACKGROUND_COLOR : "#6b6868",

										// color: BUTTON_TEXT_COLOR,
										// height: 30,
									}}
								>
									{Globalstrings.cancelSmall}
								</Text>
							</PressableEx>
							<PressableEx
								{...elementProps("Start_Pairing_Button")}
								style={{
									backgroundColor: PRODUCT_TYPE == "5" ? PRIMARY_COLOR : BUTTON_BACKGROUND_COLOR,
									// padding: 10,
									// height: 25,
									color: "#fff",
									height: hpFromPx(isTablet ? 62 : 55),
									// width: wpFromPx(isTablet ? 460 : 272),
									width: "45%",

									alignItems: "center",
									justifyContent: "center",
									borderRadius: PRODUCT_TYPE == "5" ? 10 : 30,

									shadowOffset: { width: 2, height: 2 },
									shadowColor: "black",
									shadowOpacity: 0.2,
								}}
								onPress={this.props.startPairing}
								// android_ripple={{ color: "rgba(0,0,0,0.1)", borderless: false }}
							>
								<Text
									{...elementProps("Start_Pairing_Button_Text")}
									style={{
										fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
										alignSelf: "center",
										fontSize: rfFromPx(isTablet ? 20 : 16),
										color: BUTTON_TEXT_COLOR,
										// height: 30,
									}}
								>
									{Globalstrings.startPairing}
								</Text>
							</PressableEx>

							{/* {PRODUCT_TYPE == 5 && (
								<TouchableOpacity
									style={{
										// backgroundColor: this.state.checkbox1
										// 	? PRODUCT_TYPE == "5"
										// 		? PRIMARY_COLOR
										// 		: BUTTON_BACKGROUND_COLOR
										// 	: "#fff",
										backgroundColor: "#fff",
										// opacity: this.state.checkbox1 ? 1 : 0.4,
										height: hpFromPx(isTablet ? 62 : 55),

										borderRadius: PRODUCT_TYPE == "5" ? 10 : 35,
										borderColor: this.state.checkbox1 ? BUTTON_BACKGROUND_COLOR : "#d4cfcf",

										borderWidth: 1,
										alignItems: "center",
										justifyContent: "center",
										shadowOffset: { width: 2, height: 2 },
										shadowColor: "black",
										shadowOpacity: 0.2,
										marginTop: 10,
									}}
									onPress={() => {
										this.props.navigation.pop();
									}}
									// android_ripple={{ color: "rgba(0,0,0,0.1)", borderless: false }}
									{...elementProps("Pairing_mode_Button1")}
								>
									<Text
										{...elementProps("Pairing_mode_ButtonText1")}
										style={{
											fontFamily: PRODUCT_TYPE == "5" ? FONT_FAMILY_REGULAR : "ApercuPro-Medium",
											alignSelf: "center",
											fontSize: rfFromPx(isTablet ? 20 : 16),
											color: this.state.checkbox1 ? BUTTON_BACKGROUND_COLOR : "#6b6868",
											// color: "#6b6868",
										}}
									>
										{Globalstrings.cancelSmall}
									</Text>
								</TouchableOpacity>
							)} */}
						</View>

						<View
							style={{
								overflow: "hidden",
								// width: windowWidth / 2,
								borderRadius: PRODUCT_TYPE == "5" ? 10 : 35,
								marginBottom: 30,
							}}
						></View>
					</View>
				)}
			</View>
		);
	}
}

const mapStateToProps = (state) => ({
	app_theme: state.App_Theme.app_theme,
	isTablet: state.SystemInfo.isTablet,
});

export default connect(mapStateToProps)(BlinkingPrompt);
