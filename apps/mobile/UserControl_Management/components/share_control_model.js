import { BlurView } from "@react-native-community/blur";
import {
	Animated,
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";
import TextInputComponent from "../../components/textinput_component";
import ButtonComponent from "../../components/btn_Component";
import { Formik } from "formik";
import { forgotPasswordSchema } from "../../config/validator";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, width } from "../../config/theme";
import Icon from "react-native-vector-icons/Feather";
import UserName_SVG from "../../assets/Svg/user_name_svg";
import { useEffect, useRef } from "react";
import { elementProps } from "../../helper/elementid";

const ShareControlModel = ({
	assignedTo,
	isVisible,
	onClose,
	onGenerateQR,
	onHandleShare,
}) => {
	const slideAnim = useRef(new Animated.Value(0)).current;
	const opacityAnim = useRef(new Animated.Value(0)).current;
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const inputField = [
		{
			name: "username",
			placeholder: "Username",
			icon: <UserName_SVG />,
			password: false,
		},
	];

	const handleSend = (e) => {
		const usernameLowerCase = e.username?.toLowerCase();
		onHandleShare(usernameLowerCase);
	};

	const hanldeQRShare = () => {
		onClose();
		onGenerateQR();
	};

	useEffect(() => {
		if (isVisible) {
			Animated.parallel([
				Animated.timing(slideAnim, {
					toValue: 1,
					duration: 300,
					useNativeDriver: true,
				}),
				Animated.timing(opacityAnim, {
					toValue: 1,
					duration: 300,
					useNativeDriver: true,
				}),
			]).start();
		} else {
			Animated.parallel([
				Animated.timing(slideAnim, {
					toValue: 0,
					duration: 300,
					useNativeDriver: true,
				}),
				Animated.timing(opacityAnim, {
					toValue: 0,
					duration: 300,
					useNativeDriver: true,
				}),
			]).start();
		}
	}, [isVisible]);

	const translateY = slideAnim.interpolate({
		inputRange: [0, 1],
		outputRange: [300, 0],
	});

	const styles = StyleSheet.create({
		overlay: {
			flex: 1,
			backgroundColor: "rgba(255, 255, 255, 0.6)",
			alignItems: "center",
			justifyContent: "center",
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			zIndex: 999,
		},
		popupView: {
			// height: hpFromPx(350),
			borderTopLeftRadius: 30,
			borderTopRightRadius: 30,
			paddingHorizontal: wpFromPx(isTablet ? 60 : 20),
			paddingTop: hpFromPx(isTablet ? 46 : 28),
			width: width,
		},
		title: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 22 : 16),
			textAlign: "center",
		},
		descrp: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 12),
			// fontWeight: "500",
			color: "#797979",
			textAlign: "center",
			marginTop: hpFromPx(isTablet ? 24 : 14),
		},
		orText: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			// fontWeight: "400",
			textAlign: "center",
			marginVertical: hpFromPx(isTablet ? 16 : 12),
		},
		generateQR: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			// fontWeight: "500",
			textAlign: "center",
			textDecorationLine: "underline",
			marginBottom: hpFromPx(isTablet ? 46 : 30),
		},
	});

	return (
		<>
			{isVisible && (
				<Animated.View
					{...elementProps("ShareControl_Overlay")}
					style={[
						styles.overlay,
						{
							opacity: opacityAnim,
							transform: [{ translateY }],
							backgroundColor:
								app_theme?.mode == "dark" ? "rgba(0, 0, 0, 0.6)" : "rgba(255, 255, 255, 0.6)",
						},
					]}
				>
					<BlurView
						{...elementProps("ShareControl_BlurView")}
						blurType="light"
						blurAmount={10}
						reducedTransparencyFallbackColor="white"
						pointerEvents="none"
					/>
					<KeyboardAvoidingView
						{...elementProps("ShareControl_KeyboardAvoidingView")}
						style={{ flex: 1 }}
						behavior={"padding"}
						keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
						enabled
					>
						<ScrollView
							{...elementProps("ShareControl_ScrollView")}
							contentContainerStyle={{
								flexGrow: 1,
								justifyContent: "flex-end",
							}}
							keyboardShouldPersistTaps="handled"
						>
							<TouchableOpacity
								{...elementProps("ShareControl_CloseButton")}
								style={{
									alignItems: "center",
									justifyContent: "center",
									width: wpFromPx(50),
									height: wpFromPx(50),
									borderRadius: wpFromPx(25),
									backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#F2F2F2",
									marginBottom: hpFromPx(10),
									// justifyContent:'center'
									alignSelf: "center",
								}}
								onPress={() => {
									onClose();
									//  setPopUpMangement(0);
								}}
							>
								<Icon
									{...elementProps("ShareControl_CloseIcon")}
									name={"x"}
									size={wpFromPx(30)}
									color={app_theme.text}
								/>
							</TouchableOpacity>
							<View
								{...elementProps("ShareControl_PopupView")}
								style={[styles.popupView, { backgroundColor: app_theme.background }]}
							>
								<Text
									{...elementProps("ShareControl_Title")}
									style={[styles.title, { color: app_theme.text }]}
								>
									Share
								</Text>
								<Text {...elementProps("ShareControl_Description")} style={styles.descrp}>
									Share your username or use the QR code to grant access to someone.
								</Text>
								<Formik
									initialValues={{ username: assignedTo }}
									validationSchema={forgotPasswordSchema}
									onSubmit={handleSend}
								>
									{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
										<View
											{...elementProps("ShareControl_FormContainer")}
											style={{ marginTop: hpFromPx(28) }}
										>
											<TextInputComponent
												{...elementProps("ShareControl_UsernameInput")}
												inputField={inputField}
												handleChange={handleChange}
												handleBlur={handleBlur}
												values={values}
												errors={errors}
												touched={touched}
											/>
											<Text
												{...elementProps("ShareControl_OrText")}
												style={[styles.orText, { color: app_theme.text }]}
											>
												Or
											</Text>
											<TouchableOpacity
												{...elementProps("ShareControl_GenerateQR")}
												onPress={hanldeQRShare}
											>
												<Text
													{...elementProps("ShareControl_GenerateQRText")}
													style={[styles.generateQR, { color: app_theme.text }]}
												>
													Generate QR Code
												</Text>
											</TouchableOpacity>
											<View
												{...elementProps("ShareControl_SendButtonContainer")}
												style={{ marginBottom: hpFromPx(25) }}
											>
												<ButtonComponent
													{...elementProps("ShareControl_SendButton")}
													buttonName={"Send"}
													onPress={handleSubmit}
													loader={false}
												/>
											</View>
										</View>
									)}
								</Formik>
							</View>
						</ScrollView>
					</KeyboardAvoidingView>
				</Animated.View>
			)}
		</>
	);
};

export default ShareControlModel;
