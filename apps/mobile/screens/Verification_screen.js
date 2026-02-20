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
} from "react-native";
// import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import {
	COUNTRIES,
	COUNTRIES_LIST,
	DEFAULT_COUNTRY,
	validateEmail,
	validatePhoneNumberByCountry,
	Send_OTP_Payload,
} from "@repo/auth";
import { useNavigation, useRoute, useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
const { width, height } = Dimensions.get("window");

const Verification_Screen = () => {
	const navigation = useNavigation();
	const route = useRoute();
	const [phoneNumber, setPhoneNumber] = useState("");
	const [email, setEmail] = useState("");
	const [countries, setCountries] = useState(COUNTRIES_LIST);
	const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [isPhoneVerified, setIsPhoneVerified] = useState(false);
	const [isEmailVerified, setIsEmailVerified] = useState(false);

	// Check if phone number is valid
	const isPhoneValid = () => {
		if (!phoneNumber || phoneNumber.trim() === "") return false;
		const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		return result.isValid;
	};

	// Check if email is valid
	const isEmailValid = () => {
		if (!email || email.trim() === "") return false;
		const result = validateEmail(email);
		return result.isValid;
	};

	// Listen for verification result when coming back from OTP screen
	useEffect(() => {
		if (route.params?.phoneVerified) {
			setIsPhoneVerified(true);
			// Clear the param to prevent re-triggering
			navigation.setParams({ phoneVerified: undefined });
		}
		if (route.params?.emailVerified) {
			setIsEmailVerified(true);
			// Clear the param to prevent re-triggering
			navigation.setParams({ emailVerified: undefined });
		}
	}, [route.params?.phoneVerified, route.params?.emailVerified]);

	const handleSendPhoneOTP = async () => {
		setPhoneError("");
		const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}
		const payload = await Send_OTP_Payload({
			key: "mobile",
			value: selectedCountry.dialCode + phoneNumber,
		});
		navigation.navigate("otpScreen", {
			phoneNumber: selectedCountry.dialCode + " " + phoneNumber,
		});
	};

	const handleSendEmailOTP = async () => {
		setEmailError("");
		const result = validateEmail(email);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}

		const payload = await Send_OTP_Payload({
			key: "email",
			value: email,
		});

		navigation.navigate("otpScreen", {
			email: email,
		});
	};

	const handleContinue = () => {
		navigation.navigate("creatHierarchy", {
			auth: true,
		});
	};

	const handleSkip = () => {
		navigation.navigate("creatHierarchy", { auth: true });
	};

	return (
		<SafeAreaView style={styles.container}>
			<StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
			<KeyboardAvoidingView
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				style={styles.keyboardView}
			>
				<ScrollView
					contentContainerStyle={styles.scrollContent}
					showsVerticalScrollIndicator={false}
					keyboardShouldPersistTaps="handled"
				>
					<View style={styles.content}>
						{/* Header */}
						<Text style={styles.header}>Contact Verification</Text>

						{/* Mobile Number Section */}
						<View style={styles.section}>
							<Text style={styles.label}>Mobile Number</Text>
							<View style={styles.phoneInputContainer}>
								<TouchableOpacity style={styles.countryCodeButton} disabled={isPhoneVerified}>
									<Text style={styles.countryCodeText}>
										{selectedCountry.flag} {selectedCountry.dialCode}
									</Text>
								</TouchableOpacity>
								<TextInput
									style={[styles.phoneInput, isPhoneVerified && styles.inputDisabled]}
									placeholder="Phone number"
									placeholderTextColor="#999"
									value={phoneNumber}
									onChangeText={(text) => {
										setPhoneNumber(text);
										setPhoneError("");
									}}
									keyboardType="phone-pad"
									maxLength={15}
									editable={!isPhoneVerified}
								/>
							</View>
							{phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
							<TouchableOpacity
								style={[
									styles.sendOTPButton,
									!isPhoneValid() && !isPhoneVerified && styles.buttonDisabled,
									isPhoneVerified && styles.verifiedButton,
								]}
								onPress={handleSendPhoneOTP}
								disabled={!isPhoneValid() || isPhoneVerified}
							>
								<View
									style={{
										flexDirection: "row",
										alignItems: "center",
										justifyContent: "center",
										gap: 5,
									}}
								>
									<FontAwesome
										name={isPhoneVerified ? "check-circle" : "send"}
										size={20}
										color={isPhoneVerified ? "#C4A574" : isPhoneValid() ? "#C4A574" : "#ccc"}
									/>
									<Text
										style={[
											styles.sendOTPText,
											isPhoneVerified && styles.verifiedText,
											isPhoneValid() && !isPhoneVerified && styles.activeText,
										]}
									>
										{isPhoneVerified ? "Verified" : "Send OTP"}
									</Text>
								</View>
							</TouchableOpacity>
						</View>

						{/* Email Address Section */}
						<View style={styles.section}>
							<Text style={styles.label}>Email Address</Text>
							<TextInput
								style={[styles.input, isEmailVerified && styles.inputDisabled]}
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
									!isEmailValid() && !isEmailVerified && styles.buttonDisabled,
									isEmailVerified && styles.verifiedButton,
								]}
								onPress={handleSendEmailOTP}
								disabled={!isEmailValid() || isEmailVerified}
							>
								<View
									style={{
										flexDirection: "row",
										alignItems: "center",
										justifyContent: "center",
										gap: 5,
									}}
								>
									<FontAwesome
										name={isEmailVerified ? "check-circle" : "send"}
										size={20}
										color={isEmailVerified ? "#C4A574" : isEmailValid() ? "#C4A574" : "#ccc"}
									/>
									<Text
										style={[
											styles.sendOTPText,
											isEmailVerified && styles.verifiedText,
											isEmailValid() && !isEmailVerified && styles.activeText,
										]}
									>
										{isEmailVerified ? "Verified" : "Send OTP"}
									</Text>
								</View>
							</TouchableOpacity>
						</View>

						{/* Continue Button */}
						<TouchableOpacity
							style={styles.continueButton}
							onPress={handleContinue}
							activeOpacity={0.8}
						>
							<Text style={styles.continueText}>Continue</Text>
						</TouchableOpacity>

						{/* Skip Link */}

						{!(isEmailVerified && isPhoneVerified) && (
							<TouchableOpacity onPress={handleSkip} style={styles.skipButton} activeOpacity={0.7}>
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
		// backgroundColor: "#FFFFFF",
		// borderRadius: 12,
		// padding: width * 0.06,
		marginVertical: 20,
		// ...Platform.select({
		// 	ios: {
		// 		shadowColor: "#000",
		// 		shadowOffset: { width: 0, height: 2 },
		// 		shadowOpacity: 0.1,
		// 		shadowRadius: 8,
		// 	},
		// 	android: {
		// 		elevation: 4,
		// 	},
		// }),
	},
	header: {
		fontSize: width * 0.07,
		fontWeight: "700",
		color: "#C4A574",
		marginBottom: height * 0.04,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	section: {
		marginBottom: height * 0.03,
		backgroundColor: "#FFFFFF",
		borderRadius: 12,
		padding: width * 0.03,
	},
	label: {
		fontSize: width * 0.038,
		color: "#666",
		marginBottom: height * 0.01,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
		fontWeight: "700",
	},
	phoneInputContainer: {
		flexDirection: "row",
		alignItems: "center",
		borderWidth: 1,
		borderColor: "#E0E0E0",
		borderRadius: 8,
		backgroundColor: "#FFFFFF",
		marginBottom: height * 0.015,
	},
	countryCodeButton: {
		paddingHorizontal: width * 0.04,
		paddingVertical: height * 0.018,
		borderRightWidth: 1,
		borderRightColor: "#E0E0E0",
	},
	countryCodeText: {
		fontSize: width * 0.04,
		color: "#333",
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	phoneInput: {
		flex: 1,
		paddingHorizontal: width * 0.04,
		paddingVertical: Platform.OS === "ios" ? height * 0.018 : height * 0.015,
		fontSize: width * 0.04,
		color: "#333",
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	input: {
		borderWidth: 1,
		borderColor: "#E0E0E0",
		borderRadius: 8,
		paddingHorizontal: width * 0.04,
		paddingVertical: Platform.OS === "ios" ? height * 0.018 : height * 0.015,
		fontSize: width * 0.04,
		color: "#333",
		backgroundColor: "#FFFFFF",
		marginBottom: height * 0.015,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	sendOTPButton: {
		width: "100%",
		textAlign: "center",
		alignItems: "center",
		borderRadius: 8,
		alignSelf: "flex-start",
		paddingVertical: height * 0.01,
		borderWidth: 1,
		borderColor: "#E0E0E0",
		borderRadius: 8,
		// paddingHorizontal: width * 0.04,
		paddingVertical: Platform.OS === "ios" ? height * 0.018 : height * 0.015,
		fontSize: width * 0.04,
		color: "#333",
		backgroundColor: "#FFFFFF",
		marginBottom: height * 0.015,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	sendOTPText: {
		color: "#999",
		fontSize: width * 0.035,
		fontFamily: Platform.OS === "ios" ? "System" : "Roboto",
	},
	continueButton: {
		backgroundColor: "#C4A574",
		borderRadius: 8,
		paddingVertical: height * 0.02,
		alignItems: "center",
		marginTop: height * 0.02,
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
		borderColor: "#C4A574",
	},
	verifiedText: {
		color: "#C4A574",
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
