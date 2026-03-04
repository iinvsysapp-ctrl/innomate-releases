import React, { useState, useRef, useEffect, useCallback } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	Platform,
	BackHandler,
	Animated,
	ActivityIndicator,
} from "react-native";
import { AUTH_SUB_URL, createPayload, DEFAULT_COUNTRY } from "@repo/auth";
import { useFocusEffect } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { apiService, setProfileInfo, saveConsole, toastShow } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import RNOtpVerify from "react-native-otp-verify";

const OTP_Screen = ({ route, navigation }) => {
	const phoneNumber = route?.params?.phoneNumber || "";
	const email = route?.params?.email || "";
	const tag = route?.params?.tag || "signup";
	const { setData, data } = route.params;
	const user_id = route?.params?.user_id || "";
	const smsPermissionGranted = route?.params?.smsPermissionGranted || false;
	const app_theme = useSelector((state) => state.ui_state.app_theme);

	const [otp, setOtp] = useState(["", "", "", ""]);
	const [isResendDisabled, setIsResendDisabled] = useState(true);
	const [timer, setTimer] = useState(90);
	const [hasError, setHasError] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
	const [isVerifying, setIsVerifying] = useState(false);

	const dispatch = useDispatch();
	const inputRefs = useRef([]);
	const { theme } = useTheme();
	const hasAutoVerifiedRef = useRef(false);

	// Animated values
	const shakeAnim = useRef(new Animated.Value(0)).current;
	const borderColorAnim = useRef(new Animated.Value(0)).current;

	useFocusEffect(
		useCallback(() => {
			const onBackPress = () => true;
			BackHandler.addEventListener("hardwareBackPress", onBackPress);
			return () => BackHandler.removeEventListener("hardwareBackPress", onBackPress);
		}, []),
	);

	useEffect(() => {
		let interval;
		if (timer > 0) {
			interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
		} else {
			setIsResendDisabled(false);
		}
		return () => clearInterval(interval);
	}, [timer]);

	// ─── Auto-read SMS OTP when permission is granted (Android only) ─────────
	useEffect(() => {
		if (Platform.OS !== "android" || !smsPermissionGranted || !phoneNumber) return;

		// Get the app hash for SMS Retriever API
		RNOtpVerify.getHash()
			.then((hash) => console.log("SMS Retriever hash:", hash))
			.catch((err) => console.log("Hash error:", err));

		// Start listening for incoming SMS
		RNOtpVerify.getOtp()
			.then(() => {
				console.log("OTP listener started");
				RNOtpVerify.addListener((message) => {
					try {
						// Extract 4-digit OTP code from SMS body
						const otpMatch = message.match(/(\d{4})/);
						if (otpMatch && otpMatch[1]) {
							const otpDigits = otpMatch[1].split("");
							console.log("Auto-read OTP from SMS:", otpDigits);
							setOtp(otpDigits);
							// Focus the last input to show all filled
							inputRefs.current[3]?.focus();
						}
					} catch (err) {
						console.log("SMS parse error:", err);
					}
				});
			})
			.catch((err) => console.log("OTP listener error:", err));

		return () => {
			RNOtpVerify.removeListener();
		};
	}, [smsPermissionGranted, phoneNumber]);

	// ─── Auto-verify when OTP is auto-filled from SMS ───────────────────────
	useEffect(() => {
		// Only auto-verify when all 4 digits are filled and we haven't auto-verified yet
		if (otp.every((d) => d !== "") && !hasError && !hasAutoVerifiedRef.current && !isVerifying) {
			setTimeout(() => {
				hasAutoVerifiedRef.current = true;
				handleVerify(otp);
			}, 500); // slight delay to ensure state updates before verification
		}
		// Reset the flag if user clears any digit (allows retry)
		if (otp.some((d) => d === "")) {
			hasAutoVerifiedRef.current = false;
		}
	}, [otp]);

	// ─── Shake + red border animation ────────────────────────────────────────────
	const triggerErrorAnimation = (message = "Invalid verification code. Please try again.") => {
		setHasError(true);
		setErrorMessage(message);

		// Border → red instantly
		Animated.timing(borderColorAnim, {
			toValue: 1,
			duration: 150,
			useNativeDriver: false,
		}).start();

		// Shake sequence
		Animated.sequence([
			Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: 8, duration: 55, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: -8, duration: 55, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: 5, duration: 50, useNativeDriver: true }),
			Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
		]).start();
	};

	// Smoothly clear error state
	const clearError = () => {
		setHasError(false);
		setErrorMessage("");
		Animated.timing(borderColorAnim, {
			toValue: 0,
			duration: 250,
			useNativeDriver: false,
		}).start();
	};
	// ─────────────────────────────────────────────────────────────────────────────

	// Interpolated border colors
	const animatedBorderColor = borderColorAnim.interpolate({
		inputRange: [0, 1],
		outputRange: ["transparent", "transparent"],
	});
	const animatedFilledBorderColor = borderColorAnim.interpolate({
		inputRange: [0, 1],
		outputRange: [theme.colors.textSecondary, "transparent"],
	});

	const handleOtpChange = (value, index) => {
		if (!/^\d*$/.test(value)) return;

		const newOtp = [...otp];
		newOtp[index] = value;
		setOtp(newOtp);

		// ── Clear error ONLY when all 4 boxes are filled after a change ──────────
		if (hasError && newOtp.some((d) => d == "")) {
			clearError();
		}
		// ─────────────────────────────────────────────────────────────────────────

		if (value !== "" && index < 3) {
			inputRefs.current[index + 1]?.focus();
		}

		if (newOtp.length === 4 && newOtp.every((d) => d !== "") && !isVerifying) {
			// trigger when fully filled
			handleVerify(newOtp);
		}
	};

	const handleKeyPress = (e, index) => {
		if (e.nativeEvent.key === "Backspace" && otp[index] === "" && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
	};

	// Verify enabled only when: all 4 filled AND no active error AND not currently verifying
	const isVerifyEnabled = otp.every((d) => d !== "") && !hasError && !isVerifying;

	const handleVerify = async (otpArray) => {
		const otpCode = (otpArray || otp).join("");
		if (otpCode.length !== 4) return;

		setIsVerifying(true);

		try {
			if (tag === "ForgetPass") {
				const payload = await createPayload({
					url: AUTH_SUB_URL.VERIFY_OTP_FORGOT_PASSWORD(email ? "email" : "mobile_no"),
					data: { entity_value: email || phoneNumber, otp: otpCode, user_id: user_id },
				});
				const response = await apiService(payload);
				if (response?.status === 200) {
					navigation.navigate("resetPassword", { value: { user_id } });
				} else {
					hasAutoVerifiedRef.current = false;
					triggerErrorAnimation("Invalid verification code. Please try again.");
				}
				setIsVerifying(false);
				return;
			}

			// Shared payload for all other cases
			const payload = await createPayload({
				url: AUTH_SUB_URL.VERIFYOTP_ENTITY(email ? "email" : "mobile_no"),
				data: { entity_value: email || phoneNumber, otp: otpCode },
			});
			const response = await apiService(payload);
			if (response?.status !== 200) {
				hasAutoVerifiedRef.current = false;
				triggerErrorAnimation("Invalid verification code. Please try again.");
				setIsVerifying(false);
				return;
			}

			if (tag === "ContactInfo_EmailVerification") {
				const verifiedField = email ? "is_email_verified" : "is_mobile_verified";
				dispatch(setProfileInfo({ [verifiedField]: true }));
				navigation.goBack();
			} else {
				const verifiedField = email ? "is_email_verified" : "is_mobile_verified";
				dispatch(setProfileInfo({ [verifiedField]: true }));
				dispatch(
					setProfileInfo({
						[email ? "email" : "mobile_no"]:
							email || phoneNumber.slice(selectedCountry.dialCode.length),
					}),
				);

				navigation.navigate("Verification");
			}
		} catch (error) {
			saveConsole("OTP verification failed:", error);
			hasAutoVerifiedRef.current = false;
			triggerErrorAnimation("Verification failed. Please try again.");
		} finally {
			setIsVerifying(false);
		}
	};
	const handleResendOTP = () => {
		if (isResendDisabled) return;
		// Alert.alert("OTP Sent", "A new verification code has been sent");
		setTimer(90);
		setIsResendDisabled(true);
		setOtp(["", "", "", ""]);
		clearError();
		inputRefs.current[0]?.focus();
		toastShow("A new verification code has been sent");
	};

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<View style={styles.content}>
				<Text style={[styles.title, { color: theme.colors.textSecondary }]}>
					Enter Verification Code
				</Text>
				<Text style={[styles.subtitle, { color: theme.colors.text }]}>
					We've sent a 4-digit verification code to{"\n"}
					<Text style={[styles.phoneNumber, { color: theme.colors.text }]}>
						{phoneNumber || email}
					</Text>
					{"\n"}Enter the code below to confirm{"\n"}your account and continue{" "}
					<Text
						onPress={() => navigation.goBack()}
						style={{ color: theme.colors.textSecondary, textDecorationLine: "underline" }}
					>
						Back
					</Text>
				</Text>

				{/* OTP Input Fields */}
				<Animated.View
					style={[
						styles.otpContainer,
						{
							transform: [{ translateX: shakeAnim }],
						},
					]}
				>
					{otp.map((digit, index) => (
						<Animated.View
							key={index}
							style={[
								styles.otpInputWrapper,
								{
									borderColor: digit !== "" ? animatedFilledBorderColor : animatedBorderColor,
									borderWidth: digit !== "" || hasError ? 1 : 1,
									// backgroundColor: app_theme.profileBoxColor,
								},
							]}
						>
							<TextInput
								ref={(ref) => (inputRefs.current[index] = ref)}
								style={[
									styles.otpInput,
									{ color: theme.colors.text, backgroundColor: theme.colors.inputcolors.background },
								]}
								value={digit}
								onChangeText={(value) => handleOtpChange(value, index)}
								onKeyPress={(e) => handleKeyPress(e, index)}
								keyboardType="number-pad"
								maxLength={1}
								selectTextOnFocus
								autoComplete="one-time-code"
								textContentType="oneTimeCode"
							/>
						</Animated.View>
					))}
				</Animated.View>
				{/* Error message — shown only on failure, hidden once all 4 re-filled */}
				{hasError && <Text style={styles.errorText}>{errorMessage}</Text>}
				{/* Verify Button */}
				{/* backgroundColor: theme.colors.textSecondary, borderRadius:
				theme.buttons.inputsField.radius, */}
				<TouchableOpacity
					style={[
						styles.verifyButton,
						{
							borderRadius: theme.buttons.inputsField.radius,
							backgroundColor: theme.colors.textSecondary,
							borderColor: theme.colors.text,
						},

						// !isVerifyEnabled && {
						// 	...styles.verifyButtonDisabled,
						// 	backgroundColor: theme.colors.disabledButton,
						// },
					]}
					onPress={() => handleVerify()}
					disabled={!isVerifyEnabled}
				>
					{isVerifying ? (
						<View style={styles.verifyingContainer}>
							<ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
							<Text style={styles.verifyButtonText}>Verifying...</Text>
						</View>
					) : (
						<Text style={[styles.verifyButtonText]}>Verify</Text>
					)}
				</TouchableOpacity>
				{/* Resend OTP */}
				<View style={styles.resendContainer}>
					<Text style={styles.resendText}>Didn't receive the code? </Text>
					<TouchableOpacity onPress={handleResendOTP} disabled={isResendDisabled}>
						<Text style={[styles.resendLink, isResendDisabled && styles.resendLinkDisabled]}>
							Resend OTP{" "}
						</Text>
					</TouchableOpacity>
					{isResendDisabled && <Text style={styles.resendText}>({timer}s)</Text>}
				</View>
			</View>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F5F5F5",
	},
	content: {
		flex: 1,
		paddingHorizontal: 24,
		paddingTop: 60,
		alignItems: "center",
	},
	title: {
		fontSize: 24,
		fontWeight: "600",
		color: "#C4A574",
		marginBottom: 16,
		textAlign: "center",
	},
	subtitle: {
		fontSize: 14,
		color: "#8B8B8B",
		textAlign: "center",
		lineHeight: 20,
		marginBottom: 40,
	},
	phoneNumber: {
		color: "#4A4A4A",
		fontWeight: "500",
	},
	otpContainer: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 8,
		gap: 12,
	},
	otpInputWrapper: {
		width: 45,
		height: 55,
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		// backgroundColor: "#FFFFFF",
		...Platform.select({
			ios: {
				shadowColor: "#000",
				shadowOffset: { width: 0, height: 1 },
				shadowOpacity: 0.05,
				shadowRadius: 2,
			},
			android: { elevation: 1 },
		}),
	},
	otpInput: {
		width: "100%",
		height: "100%",
		textAlign: "center",
		fontSize: 24,
		fontWeight: "400",
		// color: "#2C2C2C",
		borderRadius: 8,
	},
	errorText: {
		fontSize: 12,
		color: "#FF3B30",
		marginTop: 6,
		marginBottom: 4,
		textAlign: "center",
	},
	verifyButton: {
		width: "100%",
		height: 50,
		backgroundColor: "#C4A574",
		// borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 20,
		marginTop: 24,
	},
	verifyButtonDisabled: {
		backgroundColor: "#ffffff",
		borderWidth: 1,
		// borderColor: "#C5A77D",
	},
	verifyingContainer: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
	},
	verifyButtonText: {
		color: "#FFFFFF",
		fontSize: 16,
		fontWeight: "600",
		letterSpacing: 0.5,
	},
	verifyButtonTextDisabled: {
		color: "#B0B0B0",
	},
	resendContainer: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
	},
	resendText: {
		fontSize: 14,
		color: "#8B8B8B",
	},
	resendLink: {
		fontSize: 14,
		color: "#C4A574",
		fontWeight: "600",
	},
	resendLinkDisabled: {
		color: "#B0B0B0",
	},
});

export default OTP_Screen;
