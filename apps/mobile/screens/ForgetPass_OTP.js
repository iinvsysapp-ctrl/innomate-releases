import React, { useCallback, useEffect, useState } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	ActivityIndicator,
	Keyboard,
	TouchableWithoutFeedback,
} from "react-native";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import {
	COUNTRIES,
	validateEmail,
	validatePhoneNumberByCountry,
	Send_OTP_Payload,
	DEFAULT_COUNTRY,
	createPayload,
	AUTH_SUB_URL,
} from "@repo/auth";
import { useFocusEffect } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { useTheme } from "@innomate/theme";
import Ionicons from "react-native-vector-icons/Ionicons";
import { apiService, elementProps } from "@packages/shared";
import { checkAndRequestPermission } from "../helper/permission_helper";
import SimpleLineIcons from "react-native-vector-icons/SimpleLineIcons";
import Fontisto from "react-native-vector-icons/Fontisto";
import { rfFromPx } from "../config/responsiveConvert";

const ForgetPass_OTP = ({ navigation, route }) => {
	const [phoneNumber, setPhoneNumber] = useState("");
	const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
	const [email, setEmail] = useState("");
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [type, setType] = useState(route?.params?.Type || "Mobile");
	const user_id = route?.params?.user_id || "";
	const { signIn } = route?.params || {};
	const [SMSPermissionGranted, setSMSPermissionGranted] = useState(false);
	const [isSendingOTP, setIsSendingOTP] = useState(false);
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const normalizeEmail = useCallback((value = "") => value.trim().toLowerCase(), []);

	useFocusEffect(
		useCallback(() => {
			setType(route?.params?.Type || "Mobile");
		}, [route?.params?.Type]),
	);

	// Check if phone number is valid
	const isPhoneValid = () => {
		if (!phoneNumber || phoneNumber.trim() === "") return false;
		const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		return result.isValid;
	};

	// Check if email is valid
	const isEmailValid = () => {
		const normalizedEmail = normalizeEmail(email);
		if (!normalizedEmail) return false;
		const result = validateEmail(normalizedEmail);
		return result.isValid;
	};

	const handleSendOTP = (type) => {
		if (type === "Mobile") {
			handleSendPhoneOTP();
		} else if (type === "Email") {
			handleSendEmailOTP();
		}
	};

	const requestSMSPermission = async () => {
		const result = await checkAndRequestPermission();
		console.log("SMS Permission Granted:", result);
		setSMSPermissionGranted(result);
		return result;
	};

	useEffect(() => {
		setTimeout(() => {
			requestSMSPermission();
		}, 2000);
	}, []);

	const handleSendPhoneOTP = async () => {
		setPhoneError("");
		const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}
		setIsSendingOTP(true);
		try {
			if (signIn) {
				const payload = await createPayload({
					url: AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD("mobile_no"),
					data: {
						entity_value: selectedCountry.dialCode + phoneNumber,
						// user_id: user_id,
					},
				});

				const response = await apiService(payload);
				if (response?.status >= 200 && response?.status <= 299) {
					navigation.navigate("otpScreen", {
						phoneNumber: selectedCountry.dialCode + phoneNumber,
						tag: "SignIn",
					});
				}
			} else {
				const payload = await createPayload({
					url: AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD("mobile_no"),
					data: {
						entity_value: selectedCountry.dialCode + phoneNumber,
						user_id: user_id,
					},
				});
				const response = await apiService(payload);
				if (response?.status >= 200 && response?.status <= 299) {
					navigation.navigate("otpScreen", {
						phoneNumber: selectedCountry.dialCode + phoneNumber,
						tag: "ForgetPass",
						user_id: user_id,
						smsPermissionGranted: SMSPermissionGranted,
					});
				}
			}
		} finally {
			setIsSendingOTP(false);
		}
	};

	const handleSendEmailOTP = async () => {
		setEmailError("");
		const rawEmail = (email || "").trim();
		const normalizedEmail = normalizeEmail(email);
		const result = validateEmail(normalizedEmail);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}
		setIsSendingOTP(true);
		if (signIn) {
			const payload = await createPayload({
				url: AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD("email"),
				data: {
					entity_value: normalizedEmail,
					// user_id: user_id,
				},
			});
			try {
				const response = await apiService(payload);
				if (response?.status >= 200 && response?.status <= 299) {
					navigation.navigate("otpScreen", {
						email: rawEmail,
						tag: "SignIn",
					});
				}
			} finally {
				setIsSendingOTP(false);
			}
		}

		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD("email"),
				data: {
					entity_value: normalizedEmail,
					user_id: user_id,
				},
			});
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				navigation.navigate("otpScreen", {
					email: rawEmail,
					tag: "ForgetPass",
					user_id: user_id,
				});
			}
		} finally {
			setIsSendingOTP(false);
		}
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			paddingHorizontal: rfFromPx(isTablet ? 90 : 10),
		},
		content: {
			flex: 1,
			paddingHorizontal: 24,
			alignContent: "center",
			justifyContent: "center",
		},
		title: {
			fontSize: rfFromPx(isTablet ? 30 : 26),
			fontWeight: "500",
			color: "#C9A97E",
			marginBottom: 8,
		},
		subtitle: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#666",
			marginBottom: 40,
		},
		label: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#333",
			marginBottom: 8,
			fontWeight: "500",
		},
		inputContainer: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
			marginBottom: 15,
			// backgroundColor: "#FFF",
			// borderRadius: 8,
			// borderWidth: 1,
			// borderColor: "#E0E0E0",
			// paddingHorizontal: 12,
			paddingVertical: rfFromPx(isTablet ? 8 : 5),
		},
		countryCodeButton: {
			flexDirection: "row",
			alignItems: "center",
			padding: rfFromPx(isTablet ? 18 : 10),
			// backgroundColor: "#FFF",

			// borderRadius: 8,
			// borderWidth: 1,
			// borderColor: "#E0E0E0",
			// gap: 6,
			// borderRightWidth: 1,
			// borderRightColor: "#E0E0E0",
		},
		flag: {
			fontSize: 20,
		},
		countryCode: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#333",
			fontWeight: "500",
		},
		dropdown: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#666",
		},
		input: {
			flex: 1,
			// backgroundColor: "#FFF",
			padding: rfFromPx(isTablet ? 18 : 10),
			// borderRadius: 8,
			fontSize: 16,
			// borderWidth: 1,
			// borderColor: "#E0E0E0",
			color: "#333",
		},
		button: {
			backgroundColor: "#C9A97E",
			paddingVertical: 16,
			borderRadius: 8,
			alignItems: "center",
			justifyContent: "center",
			flexDirection: "row",
			gap: 8,
			marginTop: 16,
		},
		buttonText: {
			color: "#FFF",
			fontSize: 16,
			fontWeight: "600",
		},
	});

	return (
		<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
			<SafeAreaView
          {...elementProps("ForgetPass_OTP_Container")} style={[styles.container, { backgroundColor: theme.colors.background }]}>
				<View style={styles.content}>
					{type === "Mobile" ? (
						<View>
							<Text style={[styles.title, { color: theme.colors.primaryBrand }]}>
								Enter your mobile number
							</Text>
							<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
								We will send a 4-digit verification code
							</Text>

							<View
								style={{
									flexDirection: "row",
									alignItems: "flex-start",
									gap: 8,
									marginBottom: 2,
								}}
							>
								<SimpleLineIcons name="phone" color={theme.colors.primaryBrand} size={20} />
								<Text style={[styles.label, { color: theme.colors.text }]}>Mobile Number</Text>
							</View>
							<View style={[styles.inputContainer]}>
								<TouchableOpacity
									{...elementProps("ForgetPassOTP_Button1")}
									style={[
										styles.countryCodeButton,
										{
											color: theme.colors.text,
											borderRadius: theme.buttons.inputsField.radius,
											backgroundColor: theme.colors.card1,
											shadowColor: theme.mode === "light" ? theme.colors.shadow6 : theme.colors.shadow8,
											shadowOffset: { width: 0, height: 0 },
											shadowOpacity: theme.mode === "light" ? 0.6 : 0.8,
											shadowRadius: theme.colors.blur,
											elevation: 10,
										},
									]}
									activeOpacity={0.8}
								>
									{/* <Text style={styles.flag}>🇮🇳</Text> */}
									<Text style={{ fontSize: 16, color: theme.colors.textSecondary }}>+91</Text>
								</TouchableOpacity>

								<TextInput
									{...elementProps("ForgetPassOTP_EnterYourNumber_Input")}
									style={[
										styles.input,
										{
											color: theme.colors.text,
											borderRadius: theme.buttons.inputsField.radius,
											backgroundColor: theme.colors.card1,
											shadowColor: theme.mode === "light" ? theme.colors.shadow6 : theme.colors.shadow8,
											shadowOffset: { width: 0, height: 0 },
											shadowOpacity: theme.mode === "light" ? 0.6 : 0.8,
											shadowRadius: theme.colors.blur,
											elevation: 10,
										},
									]}
									placeholder="Enter your number"
									placeholderTextColor="#999"
									keyboardType="phone-pad"
									value={phoneNumber}
									onChangeText={(text) => setPhoneNumber(text)}
									maxLength={10}
								/>
							</View>
						</View>
					) : (
						<View>
							<Text style={[styles.title, { color: theme.colors.primaryBrand }]}>
								Enter your email address
							</Text>
							<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
								We will send a 4-digit verification code
							</Text>
							<View
								style={{
									flexDirection: "row",
									alignItems: "flex-start",
									gap: 8,
									marginBottom: 2,
								}}
							>
								<Fontisto name="email" color={theme.colors.primaryBrand} size={20} />
								<Text style={[styles.label, { color: theme.colors.textPrimary }]}>Email Address</Text>
							</View>
							<View
								style={[
									styles.inputContainer,
									{
										color: theme.colors.text,
										borderRadius: theme.buttons.inputsField.radius,
										backgroundColor: theme.colors.card1,
										shadowColor: theme.mode === "light" ? theme.colors.shadow6 : theme.colors.shadow8,
										shadowOffset: { width: 0, height: 0 },
										shadowOpacity: theme.mode === "light" ? 0.6 : 0.8,
										shadowRadius: theme.colors.blur,
										elevation: 10,
									},
								]}
							>
								<TextInput
									{...elementProps("ForgetPassOTP_EnterYourEmail_Input")}
									style={[
										styles.input,
										{
											color: theme.colors.textPrimary,
										},
									]}
									placeholder="Enter your email"
									placeholderTextColor="#999"
									keyboardType="email-address"
									value={email}
									onChangeText={(text) => setEmail(text)}
								/>
							</View>
						</View>
					)}

					<TouchableOpacity
						{...elementProps("ForgetPassOTP_Button2")}
						style={
							isPhoneValid() || isEmailValid()
								? [
										styles.button,
										{
											backgroundColor: theme.colors.primaryBrand,
											borderRadius: theme.buttons.borderRadius,
										},
								  ]
								: [
										styles.button,
										{
											backgroundColor: theme.colors.primaryBrand,
											borderRadius: theme.buttons.borderRadius,
											opacity: 0.6,
										},
								  ]
						}
						onPress={() => handleSendOTP(type)}
						activeOpacity={0.8}
						disabled={!(isPhoneValid() || isEmailValid()) || isSendingOTP}
					>
						{isSendingOTP ? (
							<ActivityIndicator size="small" color="#ffffff" />
						) : (
							<FontAwesome name={"send"} size={20} color="#ffffff" />
						)}
						<Text style={styles.buttonText}>{isSendingOTP ? "Sending..." : "Send OTP"}</Text>
					</TouchableOpacity>
				</View>
			</SafeAreaView>
		</TouchableWithoutFeedback>
	);
};

export default ForgetPass_OTP;
