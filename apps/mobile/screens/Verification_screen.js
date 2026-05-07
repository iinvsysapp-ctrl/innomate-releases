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
import { useDispatch, useSelector } from "react-redux";
import { apiService, storage, elementProps } from "@packages/shared";

const { width, height } = Dimensions.get("window");
import { useTheme } from "@innomate/theme";
import { hpFromPx, rfFromPx, wpFromPx } from "../config/responsiveConvert";
import ConfirmationModal from "../components/model/ConfirmationModal";
import { checkAndRequestPermission } from "../helper/permission_helper";
import SimpleLineIcons from "react-native-vector-icons/SimpleLineIcons";
import Fontisto from "react-native-vector-icons/Fontisto";
import { CommonActions, useFocusEffect } from "@react-navigation/native";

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
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const [alertVisible, setAlertVisible] = useState(false);
	const { theme } = useTheme();

	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	console.error("Profile info from Redux:", JSON.stringify(profileInfo));
	const { user_id } = route?.params || "";
	const normalizeEmail = useCallback((value = "") => value.trim().toLowerCase(), []);
	const normalizePhone = useCallback(
		(value = "") => String(value ?? "").replace(/\D/g, ""),
		[],
	);
	const getLocalPhoneNumber = useCallback(
		(value = "") => {
			const digitsOnly = normalizePhone(value);
			const countryDialCode = normalizePhone(selectedCountry.dialCode);
			return digitsOnly.startsWith(countryDialCode)
				? digitsOnly.slice(countryDialCode.length)
				: digitsOnly;
		},
		[normalizePhone, selectedCountry.dialCode],
	);

	const isPhoneValid = () => {
		const localPhoneNumber = getLocalPhoneNumber(phoneNumber);
		if (!localPhoneNumber) return false;
		const result = validatePhoneNumberByCountry(
			localPhoneNumber,
			selectedCountry.code,
			COUNTRIES,
		);
		return result.isValid;
	};

	const isEmailValid = () => {
		const normalizedEmail = normalizeEmail(email);
		if (!normalizedEmail) return false;
		const result = validateEmail(normalizedEmail);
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

	useFocusEffect(
		useCallback(() => {
			if (profileInfo?.mobile_no) {
				setPhoneNumber(getLocalPhoneNumber(profileInfo?.mobile_no || ""));
			} else {
				setPhoneNumber("");
			}
			setIsPhoneVerified(Boolean(profileInfo?.is_mobile_verified));

			if (profileInfo?.is_email_verified) {
				setEmail(profileInfo?.email || "");
				setIsEmailVerified(true);
			} else {
				setEmail("");
				setIsEmailVerified(false);
			}
		}, [profileInfo, getLocalPhoneNumber]),
	);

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
		const localPhoneNumber = getLocalPhoneNumber(phoneNumber);
		const profileLocalPhoneNumber = getLocalPhoneNumber(profileInfo?.mobile_no || "");
		const shouldUpdateMobile =
			!profileInfo?.mobile_no || profileLocalPhoneNumber !== localPhoneNumber;

		console.error("Profile phone number:", profileInfo?.mobile_no);
		console.error("Local phone number:", localPhoneNumber);
		console.error("Should update mobile:", shouldUpdateMobile);

		setPhoneError("");
		const result = validatePhoneNumberByCountry(
			localPhoneNumber,
			selectedCountry.code,
			COUNTRIES,
		);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}
		setIsSendingPhoneOTP(true);
		try {
			if (shouldUpdateMobile)
				await updateProfileInfo("mobile_no", selectedCountry.dialCode + localPhoneNumber);
			const payload = await createPayload({
				url: AUTH_SUB_URL.SENDOTP_ENTITY("mobile_no"),
				data: {
					entity_value: selectedCountry.dialCode + localPhoneNumber,
				},
			});
			const response = await apiService(payload);
			if (response?.status === 200) {
				navigation.navigate("otpScreen", {
					phoneNumber: selectedCountry.dialCode + localPhoneNumber,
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
		const normalizedEmail = normalizeEmail(email);
		const result = validateEmail(normalizedEmail);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}
		setIsSendingEmailOTP(true);
		try {
			if (!profileInfo?.email) await updateProfileInfo("email", normalizedEmail);
			const payload = await createPayload({
				url: AUTH_SUB_URL.SENDOTP_ENTITY("email"),
				data: {
					entity_value: normalizedEmail,
				},
			});
			const response = await apiService(payload);
			if (response?.status === 200) {
				navigation.navigate("otpScreen", {
					email: (email || "").trim(),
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
		navigation.dispatch(
			CommonActions.reset({
				index: 0,
				routes: [{ name: "creatHierarchy", params: { auth: true } }],
			}),
		);
	};

	const handleSkip = () => {
		navigation.dispatch(
			CommonActions.reset({
				index: 0,
				routes: [{ name: "creatHierarchy", params: { auth: true } }],
			}),
		);
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			paddingHorizontal: rfFromPx(isTablet ? 90 : 30),

			backgroundColor: "#F5F5F5",
		},
		keyboardView: {
			flex: 1,
		},
		scrollContent: {
			flexGrow: 1,
			justifyContent: "center",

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
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "600",
			paddingHorizontal: 8,
		},
		header: {
			fontSize: rfFromPx(isTablet ? 40 : 26),
			fontWeight: "700",
			color: "#C4A574",
			marginBottom: height * 0.04,
			fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
		},
		section: {
			// marginBottom: height * 0.03,
			borderRadius: 12,
			paddingVertical: rfFromPx(isTablet ? 20 : 15),
		},
		label: {
			fontSize: rfFromPx(isTablet ? 18 : 15),
			color: "#666",
			fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
			fontWeight: "700",
		},
		// ✅ PHONE INPUT CONTAINER WITH SHADOW
		phoneInputContainer: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
			paddingVertical: rfFromPx(isTablet ? 18 : 10),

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
			padding: rfFromPx(isTablet ? 18 : 10),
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
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#333",
			fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
			fontWeight: "600",
		},
		phoneInput: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			flex: 1,
			padding: rfFromPx(isTablet ? 18 : 10),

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
			fontSize: rfFromPx(isTablet ? 18 : 14),
			flex: 1,
			padding: rfFromPx(isTablet ? 18 : 10),
			borderWidth: 0,
			borderColor: "#E0E0E0",
			// borderRadius: 10,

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

			flex: 1,
			padding: rfFromPx(isTablet ? 18 : 10),
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
		sendOTPText: {
			color: "#999",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
			fontWeight: "500",
		},
		continueButton: {
			flex: 1,

			padding: rfFromPx(isTablet ? 18 : 14),
			fontSize: rfFromPx(isTablet ? 18 : 14),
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
			fontSize: rfFromPx(isTablet ? 18 : 14),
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
			fontSize: rfFromPx(isTablet ? 18 : 14),
			textDecorationLine: "underline",
			fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
		},
		errorText: {
			color: "#E74C3C",
			fontSize: rfFromPx(isTablet ? 18 : 14),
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

	return (
		<SafeAreaView
          {...elementProps("Verification_screen_Container")} style={[styles.container, { backgroundColor: theme.colors.background }]}>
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
										{...elementProps("VerificationScreen_Button1")}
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
										{...elementProps("VerificationScreen_PhoneNumber_Input")}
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
										value={getLocalPhoneNumber(phoneNumber)}
										onChangeText={(text) => {
											setPhoneNumber(normalizePhone(text).slice(0, 10));
											if (isPhoneVerified) setIsPhoneVerified(false);
											setPhoneError("");
										}}
										keyboardType="phone-pad"
										maxLength={10}
										editable
									/>
								</View>
								{phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
								<TouchableOpacity
									{...elementProps("VerificationScreen_SendPhoneOTP_Button")}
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
									{...elementProps("VerificationScreen_EmailAddress_Input")}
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
									{...elementProps("VerificationScreen_SendEmailOTP_Button")}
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
							{...elementProps("VerificationScreen_Button4")}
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
								{...elementProps("VerificationScreen_Button5")}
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

export default Verification_Screen;
