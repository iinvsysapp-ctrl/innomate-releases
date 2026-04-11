import React, { useEffect, useState, useCallback } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	Platform,
	Dimensions,
	KeyboardAvoidingView,
	ScrollView,
	StatusBar,
	ActivityIndicator,
} from "react-native";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import {
	COUNTRIES,
	COUNTRIES_LIST,
	DEFAULT_COUNTRY,
	validateEmail,
	validatePhoneNumberByCountry,
	createPayload,
	AUTH_SUB_URL,
} from "@repo/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useDispatch, useSelector } from "react-redux";
import { apiService, storage } from "@packages/shared";

const { width, height } = Dimensions.get("window");
import { useTheme } from "@innomate/theme";
import Ionicons from "react-native-vector-icons/Ionicons";
import { hpFromPx, wpFromPx } from "../config/responsiveConvert";
import { isTablet } from "react-native-device-info";
import ConfirmationModal from "../components/model/ConfirmationModal";
import { checkAndRequestPermission } from "../helper/permission_helper";
import SimpleLineIcons from "react-native-vector-icons/SimpleLineIcons";
import Fontisto from "react-native-vector-icons/Fontisto";

const Verification_Screen = ({ navigation, route }) => {
	const [phoneNumber, setPhoneNumber] = useState("");
	const [email, setEmail] = useState("");
	const [countries, setCountries] = useState(COUNTRIES_LIST);
	const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [isPhoneVerified, setIsPhoneVerified] = useState(false);
	const [isEmailVerified, setIsEmailVerified] = useState(false);
	const [SMSPermissionGranted, setSMSPermissionGranted] = useState(false);
	const [isSendingPhoneOTP, setIsSendingPhoneOTP] = useState(false);
	const [isSendingEmailOTP, setIsSendingEmailOTP] = useState(false);

	const [alertVisible, setAlertVisible] = useState(false);
	const dispatch = useDispatch();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { theme } = useTheme();

	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const { user_id } = route?.params || "";

	const isPhoneValid = () => {
		if (!phoneNumber || phoneNumber.trim() === "") return false;
		const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		return result.isValid;
	};

	const isEmailValid = () => {
		if (!email || email.trim() === "") return false;
		const result = validateEmail(email);
		return result.isValid;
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
		}, 2000); // Delay to ensure it runs after initial render
		// Request SMS permission on mount so it's ready before user taps Send OTP
	}, []);

	useEffect(() => {
		if (profileInfo?.is_mobile_verified) {
			setPhoneNumber(profileInfo.mobile_no);
			setIsPhoneVerified(true);
		}
		if (profileInfo?.is_email_verified) {
			setEmail(profileInfo.email);
			setIsEmailVerified(true);
		}
	}, [profileInfo]);

	const updateProfileInfo = async (field, entity) => {
		const payload = await createPayload({
			url: AUTH_SUB_URL.USER_INFO_UPDATE,
			method: "put",
			data: {
				[field]: entity,
			},
		});
		//console.error("Updating profile info with payload:", payload);

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status < 300) {
			return response.data;
		}
		return null;
	};

	const handleSendPhoneOTP = async () => {
		setPhoneError("");
		const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}
		setIsSendingPhoneOTP(true);
		try {
			await updateProfileInfo("mobile_no", selectedCountry.dialCode + phoneNumber);
			const payload = await createPayload({
				url: AUTH_SUB_URL.SENDOTP_ENTITY("mobile_no"),
				data: {
					entity_value: selectedCountry.dialCode + phoneNumber,
				},
			});
			const response = await apiService(payload);
			if (response?.status === 200) {
				navigation.navigate("otpScreen", {
					phoneNumber: selectedCountry.dialCode + phoneNumber,
					user_id: user_id,
					smsPermissionGranted: SMSPermissionGranted,
				});
			} else {
				setPhoneError("Failed to send OTP. Please try again.");
			}
		} finally {
			setIsSendingPhoneOTP(false);
		}
	};

	const handleSendEmailOTP = async () => {
		setEmailError("");
		const result = validateEmail(email);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}
		setIsSendingEmailOTP(true);
		try {
			await updateProfileInfo("email", email);
			const payload = await createPayload({
				url: AUTH_SUB_URL.SENDOTP_ENTITY("email"),
				data: {
					entity_value: email,
				},
			});
			const response = await apiService(payload);
			if (response?.status === 200) {
				navigation.navigate("otpScreen", {
					email: email,
					user_id: user_id,
					smsPermissionGranted: false,
				});
			}
		} finally {
			setIsSendingEmailOTP(false);
		}
	};

	const handleContinue = async () => {
		// if (isPhoneVerified || isEmailVerified) {
		// 	// navigation.navigate("creatHierarchy", {
		// 	// 	auth: true,
		// 	// });
		// 	navigation.navigate("Home");
		// 	return;
		// }
		// const payload = await createPayload({
		// 	url: AUTH_SUB_URL.USER_INFO_UPDATE,
		// 	method: "put",
		// 	data: {
		// 		mobile_no: phoneNumber != "" ? selectedCountry.dialCode + phoneNumber : "",
		// 		email: email,
		// 		is_mobile_verified: isPhoneVerified,
		// 		is_email_verified: isEmailVerified,
		// 	},
		// });
		// const response = await apiService(payload);

		// if (response?.status >= 200 && response?.status < 300) {
		navigation.navigate("creatHierarchy", {
			auth: true,
		});
		// navigation.navigate("Home");
		// }
	};

	const handleSkip = () => {
		navigation.navigate("creatHierarchy", { auth: true });
		// navigation.navigate("Home");
	};

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<KeyboardAvoidingView
				// behavior={Platform.OS === "ios" ? "padding" : "height"}
				style={styles.keyboardView}
			>
				<ScrollView
					contentContainerStyle={styles.scrollContent}
					showsVerticalScrollIndicator={false}
					keyboardShouldPersistTaps="handled"
				>
					<View style={styles.content}>
						{/* Header */}
						<Text style={[styles.header, { color: theme.colors.primaryBrand }]}>
							Contact Verification
						</Text>

						<View
							style={{
								backgroundColor: theme.colors.card1,
								borderRadius: 12,
								padding: width * 0.04,
							}}
						>
							<View style={[styles.section]}>
								<View
									style={{
										flexDirection: "row",
										alignItems: "flex-start",
										gap: 8,
										marginBottom: height * 0.01,
									}}
								>
									<SimpleLineIcons name="phone" color={theme.colors.primaryBrand} size={20} />
									<Text style={[styles.label, { color: theme.colors.textPrimary }]}>Mobile Number</Text>
								</View>
								<View style={[styles.phoneInputContainer]}>
									<TouchableOpacity
										style={[
											styles.countryCodeButton,
											{
												color: theme.colors.text,
												borderRadius: theme.buttons.inputsField.radius,
												backgroundColor: theme.mode === "light" ? theme.colors.card1 : theme.colors.card2,
												shadowColor: theme.mode === "light" ? theme.colors.blur : theme.colors.blur,
												shadowOffset: { width: 0, height: 0 },
												shadowOpacity: theme.mode === "light" ? 0.6 : 0.8,
												// shadowRadius: theme.colors.blur,
												elevation: 10,
											},
										]}
										disabled={isPhoneVerified}
									>
										<Text style={[styles.countryCodeText, { color: theme.colors.text }]}>
											{"+" + selectedCountry.dialCode}
										</Text>
									</TouchableOpacity>
									<TextInput
										style={[
											styles.phoneInput,
											{
												// backgroundColor: theme.colors.card1,
												color: theme.colors.text,
												borderRadius: theme.buttons.inputsField.radius,
												backgroundColor: theme.mode === "light" ? theme.colors.card1 : theme.colors.card2,
												shadowColor: theme.mode === "light" ? theme.colors.blur : theme.colors.blur,
												shadowOffset: { width: 0, height: 0 },
												shadowOpacity: theme.mode === "light" ? 0.6 : 0.8,
												// shadowRadius: theme.colors.blur,
												elevation: 10,
											},
											isPhoneVerified && styles.inputDisabled,
											isPhoneVerified && { backgroundColor: theme.colors.card1 },
										]}
										placeholder="Phone number"
										placeholderTextColor="#999"
										value={phoneNumber}
										onChangeText={(text) => {
											setPhoneNumber(text);
											setPhoneError("");
										}}
										keyboardType="phone-pad"
										maxLength={10}
										editable={!isPhoneVerified}
									/>
								</View>
								{phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
								<TouchableOpacity
									style={[
										styles.sendOTPButton,
										{
											backgroundColor: theme.colors.card1,
											borderRadius: theme.buttons.inputsField.radius,
											borderWidth: 1,
											borderColor: theme.colors.primaryBrand,
										},
										!isPhoneValid() &&
											!isPhoneVerified && {
												backgroundColor: theme.colors.card1,
												opacity: 0.5,
											},
										isPhoneVerified && { borderColor: theme.colors.green },
										{ backgroundColor: theme.colors.card1 },
									]}
									onPress={handleSendPhoneOTP}
									disabled={!isPhoneValid() || isPhoneVerified || isSendingPhoneOTP}
								>
									<View
										style={{
											flexDirection: "row",
											alignItems: "center",
											justifyContent: "center",
											gap: 5,
										}}
									>
										{/* ✅ Show ActivityIndicator when sending */}
										{isSendingPhoneOTP ? (
											<>
												<ActivityIndicator size="small" color={theme.colors.primaryBrand} />
												<Text style={[styles.sendOTPText, { color: theme.colors.primaryBrand }]}>
													Sending...
												</Text>
											</>
										) : (
											<>
												<FontAwesome
													name={isPhoneVerified ? "check-circle" : "send"}
													size={20}
													color={isPhoneVerified ? theme.colors.green : theme.colors.primaryBrand}
												/>
												<Text
													style={[
														styles.sendOTPText,
														{ color: theme.colors.primaryBrand },
														isPhoneVerified && { color: theme.colors.green, fontWeight: "600" },
													]}
												>
													{isPhoneVerified ? "Verified" : "Send OTP"}
												</Text>
											</>
										)}
									</View>
								</TouchableOpacity>
							</View>
							<View style={styles.container1}>
								<View style={[styles.line, { backgroundColor: theme.colors.divider1 }]} />
								<View
									style={[
										{
											backgroundColor: theme.colors.divider1,
											borderRadius: theme.buttons.inputsField.radius,
										},
									]}
								>
									<Text style={[styles.text, { color: theme.colors.primaryBrand }]}>And</Text>
								</View>
								<View style={[styles.line, { backgroundColor: theme.colors.divider1 }]} />
							</View>

							{/* Email Address Section */}
							<View style={[styles.section]}>
								<View
									style={{
										flexDirection: "row",
										alignItems: "flex-start",
										gap: 8,
										marginBottom: height * 0.01,
									}}
								>
									<Fontisto name="email" color={theme.colors.primaryBrand} size={20} />
									<Text style={[styles.label, { color: theme.colors.textPrimary }]}>Email Address</Text>
								</View>

								<TextInput
									style={[
										styles.input,
										{
											color: theme.colors.text,
											borderColor: isEmailVerified ? theme.colors.green : theme.colors.primaryBrand,
											borderRadius: theme.buttons.inputsField.radius,
											backgroundColor: theme.mode === "light" ? theme.colors.card1 : theme.colors.card2,
											shadowColor: theme.mode === "light" ? theme.colors.blur : theme.colors.blur,
											shadowOffset: { width: 0, height: 0 },
											shadowOpacity: theme.mode === "light" ? 0.6 : 0.8,
											// shadowRadius: theme.colors.blur,
											elevation: 10,
										},

										isEmailVerified && styles.inputDisabled,

										isEmailVerified && {
											backgroundColor: theme.colors.card1,
										},
									]}
									placeholder="Email address"
									placeholderTextColor="#999"
									value={email}
									onChangeText={(text) => {
										setEmail(text);
										setEmailError("");
									}}
									keyboardType="email-address"
									autoCapitalize="none"
									autoCorrect={false}
									editable={!isEmailVerified}
								/>
								{emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
								<TouchableOpacity
									style={[
										styles.sendOTPButton,
										{
											backgroundColor: theme.colors.card1,
											borderRadius: theme.buttons.inputsField.radius,
											borderWidth: 1,
											borderColor: isEmailVerified ? theme.colors.green : theme.colors.primaryBrand,
										},
										!isEmailValid() &&
											!isEmailVerified && {
												backgroundColor: theme.colors.card1,
												opacity: 0.5,
											},
										isEmailVerified && styles.verifiedButton,
										{ backgroundColor: theme.colors.card1 },
									]}
									onPress={handleSendEmailOTP}
									disabled={!isEmailValid() || isEmailVerified || isSendingEmailOTP}
								>
									<View
										style={{
											flexDirection: "row",
											alignItems: "center",
											justifyContent: "center",
											gap: 5,
										}}
									>
										{/* ✅ Show ActivityIndicator when sending */}
										{isSendingEmailOTP ? (
											<>
												<ActivityIndicator size="small" color={theme.colors.primaryBrand} />
												<Text style={[styles.sendOTPText, { color: theme.colors.primaryBrand }]}>
													Sending...
												</Text>
											</>
										) : (
											<>
												<FontAwesome
													name={isEmailVerified ? "check-circle" : "send"}
													size={20}
													color={isEmailVerified ? theme.colors.green : theme.colors.primaryBrand}
												/>
												<Text
													style={[
														styles.sendOTPText,
														{ color: theme.colors.primaryBrand },
														isEmailVerified && { color: theme.colors.green, fontWeight: "600" },
														isEmailValid() && !isEmailVerified && styles.activeText,
													]}
												>
													{isEmailVerified ? "Verified" : "Send OTP"}
												</Text>
											</>
										)}
									</View>
								</TouchableOpacity>
							</View>
						</View>
						<ConfirmationModal
							visible={alertVisible}
							onConfirm={() => {
								setAlertVisible(false);
								handleSkip();
							}}
							onCancel={() => setAlertVisible(false)}
							theme={theme}
							title="Skip Verification?"
							message="Are you sure you want to skip verification? You can verify your contact details later from settings."
							button1="Yes, Skip"
							button2="No, Verify Now"
						/>

						{/* Continue Button */}
						<TouchableOpacity
							style={[
								styles.continueButton,
								{
									backgroundColor: theme.colors.primaryBrand,
									borderRadius: theme.buttons.inputsField.radius,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									// borderWidth: 1,
									// borderColor: theme.colors.border,
								},
								isEmailVerified || isPhoneVerified
									? { backgroundColor: theme.colors.primaryBrand }
									: { backgroundColor: theme.colors.primaryBrand + "90", opacity: 0.8 },
							]}
							onPress={isEmailVerified || isPhoneVerified ? handleContinue : undefined}
							activeOpacity={0.8}
						>
							<Text style={styles.continueText}>Continue</Text>
						</TouchableOpacity>

						{/* Skip Link */}
						{!(isEmailVerified || isPhoneVerified) && (
							<TouchableOpacity
								onPress={() => setAlertVisible(true)}
								style={styles.skipButton}
								activeOpacity={0.7}
							>
								<Text style={styles.skipText}>Skip</Text>
							</TouchableOpacity>
						)}
					</View>
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F5F5F5",
	},
	keyboardView: {
		flex: 1,
	},
	scrollContent: {
		flexGrow: 1,
		justifyContent: "center",
		paddingHorizontal: width * 0.05,
		paddingVertical: 20,
	},
	content: {
		marginVertical: 20,
	},
	container1: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 12,
		paddingVertical: 4,
	},
	line: {
		flex: 1,
		height: 1,
	},
	text: {
		fontSize: 14, // equivalent to sm
		fontWeight: "600",
		paddingHorizontal: 8,
	},
	header: {
		fontSize: width * 0.07,
		fontWeight: "700",
		color: "#C4A574",
		marginBottom: height * 0.04,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	section: {
		// marginBottom: height * 0.03,
		borderRadius: 12,
		padding: width * 0.03,
	},
	label: {
		fontSize: width * 0.038,
		color: "#666",
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
		fontWeight: "700",
		marginBottom: height * 0.012,
	},
	// ✅ PHONE INPUT CONTAINER WITH SHADOW
	phoneInputContainer: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		paddingVertical: Platform.OS === "ios" ? height * 0.018 : height * 0.015,
		// borderColor: "#E0E0E0",
		// borderRadius: 10,
		// backgroundColor: "#FFFFFF",
		// marginBottom: height * 0.015,

		// // ...Platform.select({
		// // 	ios: {
		// // 		shadowColor: "#000",
		// // 		shadowOffset: { width: 0, height: 2 },
		// // 		shadowOpacity: 0.08,
		// // 		shadowRadius: 4,
		// // 	},
		// // 	android: {
		// // 		elevation: 3,
		// // 	},
		// }),
	},
	countryCodeButton: {
		paddingHorizontal: width * 0.04,
		paddingVertical: height * 0.018,
		...Platform.select({
			ios: {
				shadowColor: "#000",
				shadowOffset: { width: 0, height: 2 },
				shadowOpacity: 0.08,
				shadowRadius: 4,
			},
			android: {
				elevation: 3,
			},
		}),
	},
	countryCodeText: {
		fontSize: width * 0.04,
		color: "#333",
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
		fontWeight: "600",
	},
	phoneInput: {
		flex: 1,
		paddingHorizontal: width * 0.04,
		paddingVertical: Platform.OS === "ios" ? height * 0.018 : height * 0.015,
		fontSize: width * 0.04,
		// color: "#333",
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
		// borderRadius: 8,
		...Platform.select({
			ios: {
				shadowColor: "#000",
				shadowOffset: { width: 0, height: 2 },
				shadowOpacity: 0.08,
				shadowRadius: 4,
			},
			android: {
				elevation: 3,
			},
		}),
	},
	// ✅ INPUT WITH SHADOW
	input: {
		borderWidth: 0,
		borderColor: "#E0E0E0",
		// borderRadius: 10,
		paddingHorizontal: width * 0.04,
		paddingVertical: Platform.OS === "ios" ? height * 0.018 : height * 0.015,
		fontSize: width * 0.04,
		// color: "#333",
		// backgroundColor: "#FFFFFF",
		marginBottom: height * 0.015,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
		// ✅ SHADOW EFFECT
		...Platform.select({
			ios: {
				shadowColor: "#000",
				shadowOffset: { width: 0, height: 2 },
				shadowOpacity: 0.08,
				shadowRadius: 4,
			},
			android: {
				elevation: 3,
			},
		}),
	},
	// ✅ SEND OTP BUTTON WITH SHADOW
	sendOTPButton: {
		width: "100%",
		alignItems: "center",
		// borderRadius: 10,
		paddingVertical: Platform.OS === "ios" ? height * 0.018 : height * 0.015,
		// borderWidth: 0,
		// borderColor: "#E0E0E0",
		// backgroundColor: "#FFFFFF",
		marginBottom: height * 0.015,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
		// ✅ SHADOW EFFECT
		// ...Platform.select({
		// 	ios: {
		// 		shadowColor: "#000",
		// 		shadowOffset: { width: 0, height: 2 },
		// 		shadowOpacity: 0.08,
		// 		shadowRadius: 4,
		// 	},
		// 	android: {
		// 		elevation: 3,
		// 	},
		// }),
	},
	sendOTPText: {
		color: "#999",
		fontSize: width * 0.035,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
		fontWeight: "500",
	},
	continueButton: {
		height: hpFromPx(isTablet ? 62 : 55),
		// width: wpFromPx(isTablet ? 460 : 380),
		// backgroundColor: "#C4A574",
		// borderRadius: 12,

		alignItems: "center",
		marginTop: height * 0.02,
		// ✅ SHADOW EFFECT FOR BUTTON
		// ...Platform.select({
		// 	ios: {
		// 		shadowColor: "#C4A574",
		// 		shadowOffset: { width: 0, height: 4 },
		// 		shadowOpacity: 0.15,
		// 		shadowRadius: 6,
		// 	},
		// 	android: {
		// 		elevation: 5,
		// 	},
		// }),
	},
	continueText: {
		color: "#FFFFFF",
		fontSize: width * 0.042,
		fontWeight: "600",
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	skipButton: {
		alignItems: "center",
		marginTop: height * 0.02,
		paddingVertical: 8,
	},
	skipText: {
		color: "#666",
		fontSize: width * 0.038,
		textDecorationLine: "underline",
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	errorText: {
		color: "#E74C3C",
		fontSize: width * 0.032,
		marginBottom: height * 0.01,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	buttonDisabled: {
		opacity: 0.5,
		backgroundColor: "#F5F5F5",
	},
	verifiedButton: {
		backgroundColor: "#fff",
	},
	verifiedText: {
		// color: "#C4A574",
		fontWeight: "600",
	},
	activeText: {
		color: "#C4A574",
		fontWeight: "500",
	},
	inputDisabled: {
		backgroundColor: "#F5F5F5",
		color: "#999",
	},
});

export default Verification_Screen;
