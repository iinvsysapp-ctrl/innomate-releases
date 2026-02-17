import React, { useEffect, useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	ScrollView,
	TextInput,
	Alert,
} from "react-native";
import BackIcon_Component from "../AccountsManagement/Components/back_icon";
import { elementProps } from "../helper/elementid";
import { useSelector } from "react-redux";
import Entypo from "react-native-vector-icons/Entypo";
import Fontisto from "react-native-vector-icons/Fontisto";
import {
	Send_OTP_Payload,
	validateEmail,
	validatePhoneNumberByCountry,
	COUNTRIES,
	COUNTRIES_LIST,
	DEFAULT_COUNTRY,
} from "@repo/auth";
import { useFocusEffect } from "@react-navigation/native";

// Constant contact data - Replace with API data when ready
const CONTACT_DATA = {
	mobile: {
		number: "888444666201",
		isVerified: true, // Change to false to test unverified state
	},
	email: {
		address: "sarah.johnson@example.com",
		isVerified: false, // Change to true to test verified state
	},
};

// Validation functions
// const validatePhoneNumber = (phone) => {
// 	// Remove spaces and check for valid phone format
// 	const cleanPhone = phone.replace(/\s/g, "");
// 	const phoneRegex = /^\+?[1-9]\d{9,14}$/;
// 	return phoneRegex.test(cleanPhone);
// };

// const validateEmail = (email) => {
// 	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// 	return emailRegex.test(email);
// };

const Contactinformation = ({ navigation }) => {
	const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
	// const isPhoneValid = () => {
	// 	if (!phoneNumber || phoneNumber.trim() === "") return false;
	// 	const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
	// 	return result.isValid;
	// };

	// // Check if email is valid
	// const isEmailValid = () => {
	// 	if (!email || email.trim() === "") return false;
	// 	const result = validateEmail(email);
	// 	return result.isValid;
	// };
	const { app_theme } = useSelector((state) => state.App_Theme);
	const [data, setData] = useState(CONTACT_DATA);

	// Edit mode states
	const [isEditingPhone, setIsEditingPhone] = useState(false);
	const [isEditingEmail, setIsEditingEmail] = useState(false);

	// Temporary values while editing
	const [tempPhone, setTempPhone] = useState(data.mobile.number);
	const [tempEmail, setTempEmail] = useState(data.email.address);

	// Error states
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");

	useEffect(() => {}, [data, setData]);

	const handleChangePhone = () => {
		if (isEditingPhone) {
			// Validate before updating
			const result = validatePhoneNumberByCountry(tempPhone, selectedCountry.code, COUNTRIES);
			if (!result.isValid) {
				setPhoneError(result.error);
				return;
			}
			setPhoneError("");

			// Check if value changed
			const valueChanged = tempPhone !== data.mobile.number;

			setData((prev) => ({
				...prev,
				mobile: {
					number: tempPhone,
					// If value changed, set isVerified to false
					isVerified: valueChanged ? false : prev.mobile.isVerified,
				},
			}));
			setIsEditingPhone(false);
			console.log("Phone number updated");
		} else {
			// Enter edit mode
			setTempPhone(data.mobile.number);
			setPhoneError("");
			setIsEditingPhone(true);
			console.log("Editing phone number");
		}
	};

	const handleChangeEmail = () => {
		if (isEditingEmail) {
			// Validate before updating
			setEmailError("");
			const result = validateEmail(tempEmail);
			if (!result.isValid) {
				setEmailError(result.error);
				return;
			}

			setEmailError("");

			// Check if value changed
			const valueChanged = tempEmail !== data.email.address;

			setData((prev) => ({
				...prev,
				email: {
					address: tempEmail,
					// If value changed, set isVerified to false
					isVerified: valueChanged ? false : prev.email.isVerified,
				},
			}));
			setIsEditingEmail(false);
			console.log("Email address updated");
		} else {
			// Enter edit mode
			setTempEmail(data.email.address);
			setEmailError("");
			setIsEditingEmail(true);
			console.log("Editing email address");
		}
	};

	const handleVerifyPhone = () => {
		console.log("Navigate to phone verification page");
		// navigation.navigate('PhoneVerification');
	};

	const handleVerifyEmail = async () => {
		const payload = await Send_OTP_Payload({
			key: "email",
			value: data.email.address,
		});

		navigation.navigate("otpScreen", {
			email: data.email.address,
			tag: "ContactInfo_EmailVerification",
			setData,
			data,
		});

		console.error("Navigate to email verification page");
	};

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: app_theme.background }]}>
			{/* Header */}
			<BackIcon_Component
				title={"Contact Information"}
				onPressFunc={() => {
					navigation.pop();
				}}
				{...elementProps("Profile_BackButton")}
			/>

			<ScrollView style={styles.content}>
				{/* Mobile Number Section */}
				<View style={[styles.section, { backgroundColor: app_theme.profileBoxColor }]}>
					<View style={styles.sectionHeader}>
						<View style={styles.labelContainer}>
							<Entypo name="mobile" size={18} color={app_theme.text} />
							<Text style={[styles.label, { color: app_theme.text }]}>Mobile Number</Text>
						</View>
						{data.mobile.isVerified ? (
							<View style={styles.verifiedBadge}>
								<Text style={styles.verifiedText}>Verified</Text>
							</View>
						) : (
							<TouchableOpacity style={styles.verifyButton} onPress={handleVerifyPhone}>
								<Text style={styles.verifyButtonText}>Verify</Text>
							</TouchableOpacity>
						)}
					</View>

					<View>
						<View style={styles.infoContent}>
							<View style={styles.phoneRow}>
								<Text style={[styles.countryCode, { color: app_theme.text }]}>+91</Text>
								{isEditingPhone ? (
									<TextInput
										style={[
											styles.phoneInput,
											{ color: app_theme.text, borderColor: phoneError ? "#FF5252" : "#C4A574" },
										]}
										value={tempPhone}
										onChangeText={(text) => {
											setTempPhone(text);
											if (phoneError) setPhoneError("");
										}}
										placeholder="Enter phone number"
										placeholderTextColor="#999"
										keyboardType="phone-pad"
										autoFocus
									/>
								) : (
									<Text style={[styles.infoText, { color: app_theme.text }]}>{data.mobile.number}</Text>
								)}
							</View>

							{phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
							<TouchableOpacity
								style={[styles.changeButton, { backgroundColor: app_theme.profileBoxColor }]}
								onPress={handleChangePhone}
							>
								<Text style={styles.changeButtonText}>{isEditingPhone ? "Update" : "Change"}</Text>
							</TouchableOpacity>
						</View>
					</View>
				</View>

				{/* Email Address Section */}
				<View style={[styles.section, { backgroundColor: app_theme.profileBoxColor }]}>
					<View style={styles.sectionHeader}>
						<View style={styles.labelContainer}>
							<Fontisto name="email" size={18} color={app_theme.text} />
							<Text style={[styles.label, { color: app_theme.text }]}>Email Address</Text>
						</View>
						{data.email.isVerified ? (
							<View style={styles.verifiedBadge}>
								<Text style={styles.verifiedText}>Verified</Text>
							</View>
						) : (
							<TouchableOpacity style={styles.verifyButton} onPress={handleVerifyEmail}>
								<Text style={styles.verifyButtonText}>Verify</Text>
							</TouchableOpacity>
						)}
					</View>

					<View style={styles.infoCard}>
						<View style={styles.infoContent}>
							{isEditingEmail ? (
								<TextInput
									style={[
										styles.textInput,
										{ color: app_theme.text, borderColor: emailError ? "#FF5252" : "#C4A574" },
									]}
									value={tempEmail}
									onChangeText={(text) => {
										setTempEmail(text);
										if (emailError) setEmailError("");
									}}
									placeholder="Enter email address"
									placeholderTextColor="#999"
									keyboardType="email-address"
									autoCapitalize="none"
									autoFocus
								/>
							) : (
								<Text style={[styles.infoText, { color: app_theme.text }]}>{data.email.address}</Text>
							)}
							{emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
							<TouchableOpacity
								style={[styles.changeButton, { backgroundColor: app_theme.profileBoxColor }]}
								onPress={handleChangeEmail}
							>
								<Text style={styles.changeButtonText}>{isEditingEmail ? "Update" : "Change"}</Text>
							</TouchableOpacity>
						</View>
					</View>

					{!data.email.isVerified && (
						<Text style={styles.warningText}>
							If not verified, this address cannot be used for login.
						</Text>
					)}
				</View>
			</ScrollView>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F5F5F5",
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 12,
		backgroundColor: "#FFF",
		borderBottomWidth: 1,
		borderBottomColor: "#E0E0E0",
	},
	backButton: {
		width: 40,
		height: 40,
		justifyContent: "center",
		alignItems: "center",
	},
	backIcon: {
		fontSize: 32,
		color: "#333",
		fontWeight: "300",
	},
	headerTitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#333",
	},
	placeholder: {
		width: 40,
	},
	content: {
		flex: 1,
		padding: 16,
	},
	section: {
		marginBottom: 24,
		backgroundColor: "#FFF",
		borderRadius: 12,
		padding: 16,
		shadowColor: "#000",
		shadowRadius: 4,
	},
	sectionHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 12,
	},
	labelContainer: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
	},
	icon: {
		fontSize: 18,
	},
	label: {
		fontSize: 16,
		fontWeight: "600",
		color: "#333",
	},
	verifiedBadge: {
		backgroundColor: "#E8F5E9",
		paddingHorizontal: 10,
		paddingVertical: 4,
		borderRadius: 12,
	},
	verifiedText: {
		fontSize: 12,
		fontWeight: "600",
		color: "#4CAF50",
	},
	verifyButton: {
		backgroundColor: "#FFF3E0",
		paddingHorizontal: 10,
		paddingVertical: 4,
		borderRadius: 12,
		borderWidth: 1,
		borderColor: "#FF9800",
	},
	verifyButtonText: {
		fontSize: 12,
		fontWeight: "600",
		color: "#FF9800",
	},
	infoContent: {
		flex: 1,
		gap: 10,
	},
	infoText: {
		fontSize: 15,
		color: "#666",
		// marginBottom: 8,
	},
	changeButton: {
		alignSelf: "flex-start",
		paddingHorizontal: 24,
		paddingVertical: 12,
		borderRadius: 8,
		borderWidth: 1,
		borderColor: "#C4A574",
		backgroundColor: "#FFF",
		width: "100%",
	},
	changeButtonText: {
		fontSize: 14,
		color: "#C4A574",
		fontWeight: "500",
		textAlign: "center",
	},
	avatar: {
		width: 48,
		height: 48,
		borderRadius: 24,
		backgroundColor: "#FF5722",
		alignItems: "center",
		justifyContent: "center",
		marginLeft: 12,
	},
	avatarText: {
		fontSize: 20,
		fontWeight: "600",
		color: "#FFF",
	},
	warningText: {
		fontSize: 13,
		color: "#999",
		marginTop: 8,
		lineHeight: 18,
	},
	textInput: {
		fontSize: 15,
		// paddingVertical: 10,
		// paddingHorizontal: 12,
		// borderWidth: 1,
		// borderRadius: 8,
		// marginBottom: 8,
		backgroundColor: "#FFF",
	},
	errorText: {
		fontSize: 12,
		color: "#FF5252",
		marginBottom: 8,
	},
	phoneRow: {
		flexDirection: "row",
		alignItems: "center",
		minHeight: 40,
	},
	countryCode: {
		fontSize: 15,
		marginRight: 2,
	},
	phoneInput: {
		flex: 1,
		fontSize: 15,
		// paddingVertical: 8,
		// paddingHorizontal: 12,
		// borderWidth: 1,
		// borderRadius: 8,
		backgroundColor: "#ffffff",
		marginTop: 2,
	},
});

export default Contactinformation;
