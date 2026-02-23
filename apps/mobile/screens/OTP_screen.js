import React, { useState, useRef, useEffect } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	Alert,
	Platform,
} from "react-native";
import { SECONDARY } from "../config/theme";
import { Verify_OTP_Payload } from "@repo/auth";
import { getSocketInfo } from "../Application_Configuration_Modules/pojoFile/common_pojo";
import messaging from "@react-native-firebase/messaging";

const OTP_Screen = ({ route, navigation }) => {
	// Get phone number from navigation params or use default
	const phoneNumber = route?.params?.phoneNumber || "";
	const email = route?.params?.email || "";
	const tag = route?.params?.tag || "signup";
	const { setData, data } = route.params;

	const [otp, setOtp] = useState(["", "", "", ""]);
	const [isResendDisabled, setIsResendDisabled] = useState(true);
	const [timer, setTimer] = useState(90);

	// Refs for input fields
	const inputRefs = useRef([]);

	// Timer for resend OTP
	useEffect(() => {
		let interval;
		if (timer > 0) {
			interval = setInterval(() => {
				setTimer((prev) => prev - 1);
			}, 1000);
		} else {
			setIsResendDisabled(false);
		}
		return () => clearInterval(interval);
	}, [timer]);

	const handleOtpChange = (value, index) => {
		// Only allow numbers
		if (!/^\d*$/.test(value)) return;

		const newOtp = [...otp];
		newOtp[index] = value;
		setOtp(newOtp);

		// Auto-focus next input
		if (value !== "" && index < 3) {
			inputRefs.current[index + 1]?.focus();
		}
	};

	const handleKeyPress = (e, index) => {
		// Handle backspace
		if (e.nativeEvent.key === "Backspace" && otp[index] === "" && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
	};

	const handleVerify = async () => {
		let notification_token = await messaging().getToken();
		const otpCode = otp.join("");
		if (otpCode.length !== 4) {
			Alert.alert("Error", "Please enter the complete verification code");
			return;
		}

		const payload = await Verify_OTP_Payload({
			key: email ? "email" : "mobile",
			value: otpCode,
			socket_id: getSocketInfo(),
			pushnotification_token: notification_token,
		});
		console.error("OTP verification payload:", JSON.stringify(payload));

		// Add your verification logic here
		console.log("Verifying OTP:", otpCode);
		Alert.alert("Success", "Verification successful!");
		console.error("Verification successful, navigating to next screen with tag:", tag);

		// Navigate back with verification result

		if (tag === "ForgetPass") {
			navigation.navigate("resetPassword", {
				value: {
					user_id: "cbjbcjdfvdjfvdj",
				},
			});
			return;
		} else if (tag === "ContactInfo_EmailVerification") {
			console.error("Navigating back to Contact Information with email verification result");
			setData((prev) => ({
				...prev, // keep existing state
				email: {
					...prev.email,
					isVerified: true,
				},
			}));

			navigation.goBack();
			return;
		}

		navigation.navigate("Verification", {
			phoneVerified: email ? false : true,
			emailVerified: email ? true : false,
		});

		// Navigate to next screen
		// navigation.navigate('Home');
	};

	const handleResendOTP = () => {
		if (isResendDisabled) return;

		// Add your resend OTP logic here
		console.log("Resending OTP to:", phoneNumber);
		Alert.alert("OTP Sent", "A new verification code has been sent");

		// Reset timer
		setTimer(90);
		setIsResendDisabled(true);
		setOtp(["", "", "", ""]);
		inputRefs.current[0]?.focus();
	};

	return (
		<SafeAreaView style={styles.container}>
			<View style={styles.content}>
				<Text style={styles.title}>Enter Verification Code</Text>

				<Text style={styles.subtitle}>
					We've sent a 6-digit verification code to{"\n"}
					<Text style={styles.phoneNumber}>{phoneNumber || email}</Text> Enter the code below to
					confirm
					{"\n"}
					your account and continue
				</Text>

				{/* OTP Input Fields */}
				<View style={styles.otpContainer}>
					{otp.map((digit, index) => (
						<TextInput
							key={index}
							ref={(ref) => (inputRefs.current[index] = ref)}
							style={[styles.otpInput, digit !== "" && styles.otpInputFilled]}
							value={digit}
							onChangeText={(value) => handleOtpChange(value, index)}
							onKeyPress={(e) => handleKeyPress(e, index)}
							keyboardType="number-pad"
							maxLength={1}
							selectTextOnFocus
						/>
					))}
				</View>

				{/* Verify Button */}
				<TouchableOpacity
					style={[styles.verifyButton, otp.join("").length !== 4 && styles.verifyButtonDisabled]}
					onPress={handleVerify}
					activeOpacity={0.8}
				>
					<Text
						style={[
							styles.verifyButtonText,
							otp.join("").length !== 4 && { color: SECONDARY, fontWeight: "400" },
						]}
					>
						Verify
					</Text>
				</TouchableOpacity>

				{/* Resend OTP */}
				<View style={styles.resendContainer}>
					<Text style={styles.resendText}>Didn't receive the code? </Text>
					<TouchableOpacity onPress={handleResendOTP} disabled={isResendDisabled}>
						<Text style={[styles.resendLink, isResendDisabled && styles.resendLinkDisabled]}>
							Resend OTP {isResendDisabled && `(${timer}s)`}
						</Text>
					</TouchableOpacity>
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
		marginBottom: 40,
		gap: 12,
	},
	otpInput: {
		width: 45,
		height: 55,
		borderWidth: 1,
		borderColor: "#D4D4D4",
		borderRadius: 8,
		textAlign: "center",
		fontSize: 24,
		fontWeight: "600",
		color: "#2C2C2C",
		backgroundColor: "#FFFFFF",
		...Platform.select({
			ios: {
				shadowColor: "#000",
				shadowOffset: { width: 0, height: 1 },
				shadowOpacity: 0.05,
				shadowRadius: 2,
			},
			android: {
				elevation: 1,
			},
		}),
	},
	otpInputFilled: {
		borderColor: "#C4A574",
		borderWidth: 2,
	},
	verifyButton: {
		width: "100%",
		height: 50,
		backgroundColor: "#C4A574",
		borderRadius: 8,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 20,
		// ...Platform.select({
		// 	ios: {
		// 		shadowColor: "#C4A574",
		// 		shadowOffset: { width: 0, height: 4 },
		// 		shadowOpacity: 0.3,
		// 		shadowRadius: 8,
		// 	},
		// 	android: {
		// 		elevation: 4,
		// 	},
		// }),
	},
	verifyButtonDisabled: {
		backgroundColor: "#ffffff",
		borderLeftWidth: 1,
		borderRightWidth: 1,
		borderTopWidth: 1,
		borderBottomWidth: 1,
		borderColor: "#C5A77D",
	},
	verifyButtonText: {
		color: "#FFFFFF",
		fontSize: 16,
		fontWeight: "600",
		letterSpacing: 0.5,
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
