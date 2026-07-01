import React, { Component } from "react";
import { Text, Dimensions, View, TouchableOpacity, Image, Platform } from "react-native";
import LottieView from "lottie-react-native";
import CheckBox from "@react-native-community/checkbox";
import { BUTTON_TEXT_COLOR, height, width } from "../../../config/theme";
import withPreventDoubleClick from "../../commonScreen/withPreventDoubleClick";
import Globalstrings from "../../Localisation/Localisation";
import { elementProps } from "@packages/shared";
import MobileWifiSvg from "../../commonAssets/svg/MobileWifi_Svg";
import PairingClickSvg from "../../commonAssets/svg/PairingClick_Svg";
import { PRODUCT_TYPE } from "../../../constants";
import { connect } from "react-redux";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../common_constants";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { useTheme } from "@packages/shared";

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

	componentDidMount() {}
	componentDidUpdate(prevProps) {}
	componentWillUnmount() {
		this.setState = (state, callback) => {
			return;
		};
	}
	changeStep = () => {
		this.setState({ step: 2 });
	};
	render() {
		const { isTablet, theme } = this.props;
		const { rfFromPx, hpFromPx } = useResponsive("class");
		return (
			<View
				style={{
					height: windowHeight / 1.25,
					width: windowWidth - 40,
					backgroundColor: theme.colors.card1,

					position: "absolute",
					zIndex: 1,
					alignItems: "center",
					justifyContent: "center",
					top: Platform.OS === "ios" ? windowHeight / 20 : windowHeight / 12,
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
									color: theme.colors.textPrimary,
									fontSize: rfFromPx(isTablet ? 22 : 16),
									fontFamily: FONT_FAMILY_BOLD,
								}}
							>
								{Globalstrings.switchDeviceIntoPairingMode}
							</Text>
						</View>
						<View>
							<Text
								{...elementProps("Pairing_mode_Desciption")}
								style={{
									color: theme.colors.textPrimary,
									paddingHorizontal: "5%",
									alignItems: "center",
									fontSize: rfFromPx(isTablet ? 18 : 14),
									fontFamily: FONT_FAMILY_REGULAR,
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
										color: theme.colors.textSecondary,
										paddingTop: 10,
										paddingHorizontal: "5%",
										// alignItems: "center",
										fontSize: 13,
										fontFamily: FONT_FAMILY_REGULAR,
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
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							{PRODUCT_TYPE === "5" ? (
								Platform.OS === "android" ? (
									<LottieView
										source={require("lottieAssets/ON_OFF_switch.json")}
										autoPlay
										loop
										style={{
											width: 200,
											height: 200,
										}}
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
								marginHorizontal: 20,
								flexDirection: "row",
								alignItems: "center",
							}}
						>
							<CheckBox
								{...elementProps("Pairing_mode_Checkbox")}
								type={"checkbox"}
								tintColors={{ true: theme.colors.primaryBrand, false: "#aaa" }}
								name="red"
								style={{ color: "#333", borderColor: "#fff" }} //, borderWidth: 1}}
								value={this.state.checkbox1}
								onValueChange={(nextValue) => this.setState({ checkbox1: nextValue })}
							/>
							<Text
								{...elementProps("Pairing_mode_Text")}
								style={{
									color: this.state.checkbox1 ? theme.colors.textPrimary : theme.colors.textSecondary,
									fontSize: rfFromPx(isTablet ? 18 : 14),
									fontFamily: FONT_FAMILY_REGULAR,
									marginLeft: "2%",
								}}
							>
								{Globalstrings.deviceInBlinkState}
							</Text>
						</View>

						<View
							style={{
								overflow: "hidden",
								width: "100%",
								borderRadius: BORDER_RADIUS.sm,
								margin: 30,
								alignSelf: "center",
								flexDirection: "row",
								justifyContent: "space-between",
								paddingHorizontal: "5%",
							}}
						>
							<TouchableOpacity
								style={{
									backgroundColor: theme.colors.card1,
									height: hpFromPx(isTablet ? 62 : 55),
									width: "45%",
									borderRadius: BORDER_RADIUS.md,
									borderColor: this.state.checkbox1
										? theme.colors.primaryBrand
										: theme.colors.cardPassive,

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
								{...elementProps("Pairing_mode_Button1")}
							>
								<Text
									{...elementProps("Pairing_mode_ButtonText1")}
									style={{
										fontFamily: FONT_FAMILY_REGULAR,
										alignSelf: "center",
										fontSize: rfFromPx(isTablet ? 20 : 16),
										color: this.state.checkbox1 ? theme.colors.primaryBrand : theme.colors.textSecondary,
									}}
								>
									{Globalstrings.cancelSmall}
								</Text>
							</TouchableOpacity>

							<TouchableOpacity
								style={{
									backgroundColor: this.state.checkbox1
										? theme.colors.primaryBrand
										: theme.colors.cardPassive,
									height: hpFromPx(isTablet ? 62 : 55),
									width: "45%",
									borderColor: this.state.checkbox1
										? theme.colors.primaryBrand
										: theme.colors.cardPassive,
									borderWidth: 1,
									borderRadius: BORDER_RADIUS.md,
									alignItems: "center",
									justifyContent: "center",
									shadowOffset: { width: 2, height: 2 },
									shadowColor: "black",
									shadowOpacity: 0.2,
								}}
								onPress={() => (this.state.checkbox1 ? this.changeStep() : false)}
								{...elementProps("Pairing_mode_Button")}
							>
								<Text
									{...elementProps("Pairing_mode_ButtonText")}
									style={{
										fontFamily: FONT_FAMILY_REGULAR,
										alignSelf: "center",
										fontSize: rfFromPx(isTablet ? 20 : 16),
										color: this.state.checkbox1 ? theme.colors.textButton : theme.colors.textSecondary,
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
						}}
					>
						<Text
							{...elementProps("Pairing_mode_MobileCloser")}
							style={{
								paddingTop: 45,
								paddingHorizontal: 30,
								paddingBottom: 10,
								color: theme.colors.textPrimary,
								fontSize: rfFromPx(isTablet ? 22 : 16),
								fontFamily: FONT_FAMILY_BOLD,
								textAlign: "center",
							}}
						>
							{Globalstrings.holdDeviceClose}
						</Text>
						<View>
							<Text
								{...elementProps("Start_Pairing_Description")}
								style={{
									color: theme.colors.textPrimary,
									paddingHorizontal: 30,
									alignItems: "center",
									fontSize: rfFromPx(isTablet ? 18 : 14),
									fontFamily: FONT_FAMILY_REGULAR,
								}}
							>
								{Globalstrings.checkYouAreCloseToDevice}
							</Text>
							<Text
								{...elementProps("Start_Pairing_Note")}
								style={{
									paddingTop: 10,
									color: theme.colors.textPrimary,
									paddingHorizontal: 30,
									alignItems: "center",
									fontSize: rfFromPx(isTablet ? 18 : 14),
									fontFamily: FONT_FAMILY_REGULAR,
								}}
							>
								{Globalstrings.dontTurnBlluetoothOrWifi}
							</Text>
						</View>

						<View style={{ marginTop: Platform.OS === "ios" ? 20 : 70, marginLeft: 25 }}>
							<MobileWifiSvg width={width * 0.6} height={height * 0.25} />
						</View>

						<View
							style={{
								overflow: "hidden",
								width: "100%",
								borderRadius: BORDER_RADIUS.lg,
								alignSelf: "center",
								flexDirection: "row",
								justifyContent: "space-between",
								paddingHorizontal: "5%",
								marginTop: Platform.OS === "ios" ? 20 : 50,
							}}
						>
							<PressableEx
								{...elementProps("Start_Pairing_Button")}
								style={{
									backgroundColor: theme.colors.card1,

									borderColor: this.state.checkbox1 ? theme.colors.primaryBrand : "#d4cfcf",

									borderWidth: 1,
									color: theme.colors.card1,
									height: hpFromPx(isTablet ? 62 : 55),
									width: "45%",
									alignItems: "center",
									justifyContent: "center",
									borderRadius: BORDER_RADIUS.md,

									shadowOffset: { width: 2, height: 2 },
									shadowColor: "black",
									shadowOpacity: 0.2,
								}}
								onPress={() => {
									this.props.navigation.pop();
								}}
							>
								<Text
									{...elementProps("Start_Pairing_Button_Text")}
									style={{
										fontFamily: FONT_FAMILY_REGULAR,
										alignSelf: "center",
										fontSize: rfFromPx(isTablet ? 20 : 16),
										color: this.state.checkbox1 ? theme.colors.primaryBrand : "#6b6868",
									}}
								>
									{Globalstrings.cancelSmall}
								</Text>
							</PressableEx>
							<PressableEx
								{...elementProps("Start_Pairing_Button")}
								style={{
									backgroundColor: theme.colors.primaryBrand,

									color: theme.colors.textButton,
									height: hpFromPx(isTablet ? 62 : 55),
									width: "45%",

									alignItems: "center",
									justifyContent: "center",
									borderRadius: BORDER_RADIUS.md,

									shadowOffset: { width: 2, height: 2 },
									shadowColor: "black",
									shadowOpacity: 0.2,
								}}
								onPress={this.props.startPairing}
							>
								<Text
									{...elementProps("Start_Pairing_Button_Text")}
									style={{
										fontFamily: FONT_FAMILY_REGULAR,
										alignSelf: "center",
										fontSize: rfFromPx(isTablet ? 20 : 16),
										color: BUTTON_TEXT_COLOR,
									}}
								>
									{Globalstrings.startPairing}
								</Text>
							</PressableEx>
						</View>

						<View
							style={{
								overflow: "hidden",
								// width: windowWidth / 2,
								borderRadius: 35,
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
	isTablet: state.ui_state.isTablet,
});

const AddNewDeviceWrapper = (props) => {
	const { theme } = useTheme();
	return <BlinkingPrompt {...props} theme={theme} />;
};

export default connect(mapStateToProps)(AddNewDeviceWrapper);
