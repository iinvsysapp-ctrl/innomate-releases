import React, { useCallback, useState } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
} from "react-native";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import {
	COUNTRIES,
	validateEmail,
	validatePhoneNumberByCountry,
	Send_OTP_Payload,
	DEFAULT_COUNTRY,
} from "@repo/auth";
import { useFocusEffect } from "@react-navigation/native";

const ForgetPass_OTP = ({ navigation, route }) => {
	const [phoneNumber, setPhoneNumber] = useState("");
	const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
	const [email, setEmail] = useState("");
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [type, setType] = useState(route?.params?.Type || "Mobile");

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
		if (!email || email.trim() === "") return false;
		const result = validateEmail(email);
		return result.isValid;
	};

	const handleSendOTP = (type) => {
		if (type === "Mobile") {
			handleSendPhoneOTP();
		} else if (type === "Email") {
			handleSendEmailOTP();
		}
	};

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

		console.error("Payload for sending phone OTP:", payload);

		navigation.navigate("otpScreen", {
			phoneNumber: selectedCountry.dialCode + " " + phoneNumber,
			tag: "ForgetPass",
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
		console.error("Payload for sending email OTP:", payload);
		navigation.navigate("otpScreen", {
			email: email,
			tag: "ForgetPass",
		});
	};

	return (
		<SafeAreaView style={styles.container}>
			<View style={styles.content}>
				{type === "Mobile" ? (
					<View>
						<Text style={styles.title}>Enter your mobile number</Text>
						<Text style={styles.subtitle}>We will send a 4-digit verification code</Text>
						<Text style={styles.label}>Mobile Number</Text>
						<View style={styles.inputContainer}>
							<TouchableOpacity style={styles.countryCodeButton}>
								<Text style={styles.flag}>🇮🇳</Text>
								<Text style={styles.countryCode}>{selectedCountry.code}</Text>
							</TouchableOpacity>

							<TextInput
								style={styles.input}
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
						<Text style={styles.title}>Enter your email address</Text>
						<Text style={styles.subtitle}>We will send a 4-digit verification code</Text>
						<Text style={styles.label}>Email Address</Text>
						<View style={styles.inputContainer}>
							<TextInput
								style={styles.input}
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
					style={
						isPhoneValid() || isEmailValid()
							? styles.button
							: [styles.button, { backgroundColor: "#ccc" }]
					}
					onPress={() => handleSendOTP(type)}
					activeOpacity={0.8}
					disabled={!(isPhoneValid() || isEmailValid())}
				>
					<FontAwesome
						name={"send"}
						size={20}
						color={isPhoneValid() || isEmailValid() ? "#ffffff" : "#ffffff"}
					/>
					<Text style={styles.buttonText}>Send OTP</Text>
				</TouchableOpacity>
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
		alignContent: "center",
		justifyContent: "center",
	},
	title: {
		fontSize: 24,
		fontWeight: "500",
		color: "#C9A97E",
		marginBottom: 8,
	},
	subtitle: {
		fontSize: 14,
		color: "#666",
		marginBottom: 40,
	},
	label: {
		fontSize: 14,
		color: "#333",
		marginBottom: 8,
		fontWeight: "500",
	},
	inputContainer: {
		flexDirection: "row",
		alignItems: "center",
		// gap: 12,
		marginBottom: 24,
		backgroundColor: "#FFF",
		borderRadius: 8,
		borderWidth: 1,
		borderColor: "#E0E0E0",
		// paddingHorizontal: 12,
		paddingVertical: 2,
	},
	countryCodeButton: {
		flexDirection: "row",
		alignItems: "center",
		// backgroundColor: "#FFF",
		paddingHorizontal: 12,
		paddingVertical: 14,
		// borderRadius: 8,
		// borderWidth: 1,
		// borderColor: "#E0E0E0",
		gap: 6,
		borderRightWidth: 1,
		borderRightColor: "#E0E0E0",
	},
	flag: {
		fontSize: 20,
	},
	countryCode: {
		fontSize: 16,
		color: "#333",
		fontWeight: "500",
	},
	dropdown: {
		fontSize: 10,
		color: "#666",
	},
	input: {
		flex: 1,
		backgroundColor: "#FFF",
		paddingHorizontal: 16,
		paddingVertical: 14,
		borderRadius: 8,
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

export default ForgetPass_OTP;
