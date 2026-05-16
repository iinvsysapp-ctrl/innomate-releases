// contactInformation.js
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	ScrollView,
	TextInput,
} from "react-native";
import BackIcon_Component from "../AccountsManagement/Components/back_icon";
import { useDispatch, useSelector } from "react-redux";
import Entypo from "react-native-vector-icons/Entypo";
import Fontisto from "react-native-vector-icons/Fontisto";
import {
	Send_OTP_Payload,
	validateEmail,
	validatePhoneNumberByCountry,
	COUNTRIES,
	DEFAULT_COUNTRY,
	createPayload,
	AUTH_SUB_URL,
} from "@repo/auth";
import {
	apiService,
	saveConsole,
	setProfileInfo,
	elementProps,
	NetworkErrorScreen,
	useNetworkFetch,
} from "@packages/shared";
import { useTheme } from "@innomate/theme";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import { checkAndRequestPermission } from "../helper/permission_helper";
import { useFocusEffect } from "@react-navigation/native";

const Contactinformation = ({ navigation }) => {
	const dispatch = useDispatch();
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const user_id = useSelector((state) => state.user_state.user_id);

	const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
	const hasPhone = Boolean(profileInfo?.mobile_no?.trim());
	const hasEmail = Boolean(profileInfo?.email?.trim());

	// Edit states
	const [isEditingPhone, setIsEditingPhone] = useState(false);
	const [isEditingEmail, setIsEditingEmail] = useState(false);
	const [tempPhone, setTempPhone] = useState("");
	const [tempEmail, setTempEmail] = useState("");
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [SMSPermissionGranted, setSMSPermissionGranted] = useState(false);
	const { theme } = useTheme();
	const normalizeEmail = useCallback((value = "") => value.trim().toLowerCase(), []);
	const firstFocus = useRef(true);

	const fetchProfile = useCallback(async () => {
		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.PROFILE,
				method: "get",
			});
			const response = await apiService(payload);
			if (!response) throw new Error("Network error");
			if (response?.status >= 200 && response?.status <= 499) {
				const data = response?.data?.data ?? response?.data?.user ?? response?.data;
				if (data) dispatch(setProfileInfo(data));
			} else {
				throw new Error("Network error");
			}
		} catch (error) {
			saveConsole("Failed to fetch profile:", error);
			throw error;
		}
	}, [dispatch]);

	const { loading, error, retry } = useNetworkFetch(fetchProfile, []);

	useFocusEffect(
		useCallback(() => {
			if (firstFocus.current) {
				firstFocus.current = false;
				return;
			}
			retry();
		}, [retry]),
	);

	const updateContactField = async (field, newValue) => {
		const payload = await createPayload({
			url: AUTH_SUB_URL.USER_INFO_UPDATE,
			method: "put",
			data: { [field]: newValue },
		});

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			// Dynamically update only the changed field + reset its verification
			dispatch(
				setProfileInfo({
					[field]: newValue,
					// Map field → its verified flag key
					[field === "email" ? "is_email_verified" : "is_mobile_verified"]: false,
				}),
			);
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
		}, 2000); // Delay to ensure it runs after initial render
		// Request SMS permission on mount so it's ready before user taps Send OTP
	}, []);

	// ─── Phone handlers ─────────────────────────────────────────────────────────
	const handleChangePhone = async () => {
		if (!isEditingPhone) {
			setTempPhone(profileInfo?.mobile_no?.slice(-10) ?? "");
			setPhoneError("");
			setIsEditingPhone(true);
			return;
		}

		const result = validatePhoneNumberByCountry(tempPhone, selectedCountry.code, COUNTRIES);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}

		const fullNumber = "91" + tempPhone;
		if (fullNumber === profileInfo?.mobile_no) {
			setPhoneError("No changes made to phone number");
			return;
		}

		setPhoneError("");
		await updateContactField("mobile_no", fullNumber);
		setIsEditingPhone(false);
	};

	// ─── Email handlers ─────────────────────────────────────────────────────────
	const handleChangeEmail = async () => {
		if (!isEditingEmail) {
			setTempEmail(profileInfo?.email ?? "");
			setEmailError("");
			setIsEditingEmail(true);
			return;
		}

		const normalizedTempEmail = normalizeEmail(tempEmail);
		const result = validateEmail(normalizedTempEmail);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}

		if (normalizedTempEmail === normalizeEmail(profileInfo?.email || "")) {
			setEmailError("No changes made to email");
			return;
		}

		setEmailError("");
		await updateContactField("email", normalizedTempEmail);
		setIsEditingEmail(false);
	};

	// ─── Verification handlers (navigate to verification screen) ───────────────
	// ─── Verification handlers ───────────────────────────────────────────────────

	const handleSendPhoneOTP = async () => {
		setPhoneError("");

		// Use current profileInfo value if user hasn't entered a new one
		const phoneToVerify = profileInfo?.mobile_no || "91" + tempPhone;
		const fullNumber = phoneToVerify;

		const result = validatePhoneNumberByCountry(
			fullNumber.slice(-10),
			selectedCountry.code,
			COUNTRIES,
		);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}

		const payload = await createPayload({
			url: AUTH_SUB_URL.SENDOTP_ENTITY("mobile_no"),
			data: { entity_value: fullNumber },
		});

		const response = await apiService(payload);
		if (response?.status === 200) {
			navigation.navigate("otpScreen", {
				phoneNumber: fullNumber,
				user_id,
				tag: "ContactInfo_EmailVerification",
				smsPermissionGranted: SMSPermissionGranted, // Pass current permission status
			});
		} else {
			setPhoneError("Failed to send OTP. Please try again.");
		}
	};

	const handleSendEmailOTP = async () => {
		setEmailError("");

		// Use current profileInfo value if user hasn't entered a new one
		const rawEmailToVerify = (tempEmail || profileInfo?.email || "").trim();
		const emailToVerify = normalizeEmail(rawEmailToVerify);

		const result = validateEmail(emailToVerify);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}

		const payload = await createPayload({
			url: AUTH_SUB_URL.SENDOTP_ENTITY("email"),
			data: { entity_value: emailToVerify },
		});

		const response = await apiService(payload);
		if (response?.status === 200) {
			navigation.navigate("otpScreen", {
				email: rawEmailToVerify,
				user_id,
				tag: "ContactInfo_EmailVerification",
			});
		} else {
			setEmailError("Wait few mins and try again. Failed to send OTP.");
		}
	};

	// ─── Render ─────────────────────────────────────────────────────────────────
	return (
		<SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<BackIcon_Component
				title="Contact Information"
				onPressFunc={() => navigation.pop()}
				theme={theme}
				{...elementProps("Profile_BackButton")}
			/>

			<NetworkErrorScreen
				loading={loading}
				error={error}
				onRetry={retry}
				theme={theme}
				style={{ flex: 1 }}
			>
				<ScrollView
					style={styles.content}
					{...elementProps("ContactInformation_ScrollView")}
					showsVerticalScrollIndicator={false}
				>
					{/* ── Mobile Section ── */}
					<View
						style={{
							backgroundColor: theme.colors.card1,
							padding: 16,
							borderRadius: 12,
							marginBottom: 24,
						}}
					>
						<ContactSection
							icon={<Entypo name="mobile" size={18} color={theme.colors.primaryBrand} />}
							label="Mobile Number"
							isVerified={profileInfo?.is_mobile_verified}
							onVerify={handleSendPhoneOTP}
							theme={theme}
							verify={hasPhone}
						>
							<View style={styles.phoneRow}>
								<Text style={[styles.countryCode, { color: theme.colors.textSecondary }]}>
									{"+" + selectedCountry.dialCode}
								</Text>
								{isEditingPhone ? (
									<TextInput
										style={[
											styles.phoneInput,
											{
												color: theme.colors.text,
												borderColor: phoneError ? "#FF5252" : "#C4A574",
												backgroundColor: theme.colors.card1,
											},
										]}
										value={tempPhone}
										onChangeText={(t) => {
											setTempPhone(t);
											setPhoneError("");
										}}
										placeholder="Enter phone number"
										placeholderTextColor="#999"
										keyboardType="phone-pad"
										autoFocus
										maxLength={10}
									/>
								) : (
									<Text style={[styles.infoText, { color: theme.colors.text }]}>
										{profileInfo?.mobile_no ? profileInfo.mobile_no.slice(-10) : ""}
									</Text>
								)}
							</View>

							{phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}

							<TouchableOpacity
								{...elementProps("Contactinformation_ChangePhone_Button")}
								style={[
									styles.changeButton,
									{
										backgroundColor: theme.colors.card1,
										borderRadius: theme.buttons.borderRadius,
									},
								]}
								onPress={handleChangePhone}
							>
								<Text style={[styles.changeButtonText, { color: theme.colors.primaryBrand }]}>
									{isEditingPhone ? "Save" : hasPhone ? "Change" : "Add"}
								</Text>
							</TouchableOpacity>
						</ContactSection>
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

						{/* ── Email Section ── */}
						<ContactSection
							icon={<Fontisto name="email" size={18} color={theme.colors.primaryBrand} />}
							label="Email Address"
							isVerified={profileInfo?.is_email_verified}
							onVerify={handleSendEmailOTP}
							theme={theme}
							verify={hasEmail}
						>
							{isEditingEmail ? (
								<TextInput
									{...elementProps("Contactinformation_EnterPhoneNumber_Input")}
									style={[
										styles.textInput,
										{
											color: theme.colors.text,
											borderColor: emailError ? theme.colors.red : theme.colors.primaryBrand,
											backgroundColor: theme.colors.card1,
										},
									]}
									value={tempEmail}
									onChangeText={(t) => {
										setTempEmail(t);
										setEmailError("");
									}}
									placeholder="Enter email address"
									placeholderTextColor="#999"
									keyboardType="email-address"
									autoCapitalize="none"
									autoFocus
								/>
							) : (
								<Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
									{profileInfo?.email}
								</Text>
							)}

							{emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

							<TouchableOpacity
								{...elementProps("Contactinformation_EnterEmailAddress_Input")}
								style={[
									styles.changeButton,
									{
										backgroundColor: theme.colors.card1,
										borderRadius: theme.buttons.borderRadius,
									},
								]}
								onPress={handleChangeEmail}
							>
								<Text style={[styles.changeButtonText, { color: theme.colors.primaryBrand }]}>
									{isEditingEmail ? "Save" : hasEmail ? "Change" : "Add"}
								</Text>
							</TouchableOpacity>

							{!profileInfo?.email_verified && (
								<Text style={[styles.warningText, { color: theme.colors.textSecondary }]}>
									If not verified, this address cannot be used for login.
								</Text>
							)}
						</ContactSection>
					</View>
				</ScrollView>
			</NetworkErrorScreen>
		</SafeAreaView>
	);
};

const ContactSection = ({ icon, label, isVerified, onVerify, theme, children, verify }) => (
	<View style={[styles.section]}>
		<View style={styles.sectionHeader}>
			<View style={styles.labelContainer}>
				{icon}
				<Text style={[styles.label, { color: theme.colors.textPrimary }]}>{label}</Text>
			</View>
			{isVerified ? (
				<View
					style={[
						styles.verifiedBadge,
						{
							backgroundColor: theme.colors.greenLight,
							borderRadius: theme.buttons.borderRadius,
						},
					]}
				>
					<FontAwesome name={"check-circle"} size={20} color={theme.colors.green} />
					<Text style={[styles.verifiedText, { color: theme.colors.green }]}>Verified</Text>
				</View>
			) : (
				verify && (
					<TouchableOpacity
						{...elementProps("Contactinformation_Verify_Button")}
						style={[styles.verifyButton, { backgroundColor: theme.colors.blueVeryLight }]}
						onPress={onVerify}
					>
						<Text style={[styles.verifyButtonText, { color: theme.colors.blue }]}>Verify</Text>
					</TouchableOpacity>
				)
			)}
		</View>
		<View style={styles.infoContent}>{children}</View>
	</View>
);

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
	container1: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 12,
		paddingVertical: 14,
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
		// marginBottom: 15,
		// backgroundColor: "#FFF",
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
		// backgroundColor: "#E8F5E9",
		paddingHorizontal: 10,
		paddingVertical: 4,
		borderRadius: 12,
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
	},
	verifiedText: {
		fontSize: 12,
		fontWeight: "600",
		color: "#4CAF50",
	},
	verifyButton: {
		// backgroundColor: "#FFF3E0",
		paddingHorizontal: 10,
		paddingVertical: 4,
		borderRadius: 12,
		// borderWidth: 1,
		// borderColor: "#FF9800",
	},
	verifyButtonText: {
		fontSize: 12,
		fontWeight: "600",
		// color: "#FF9800",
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
		// borderRadius: 8,
		borderWidth: 1,
		borderColor: "#C4A574",
		// backgroundColor: "#FFF",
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
		// backgroundColor: "#ffffff",
		marginTop: 2,
	},
});

export default Contactinformation;
