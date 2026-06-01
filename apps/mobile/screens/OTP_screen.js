import React, { useState, useRef, useEffect, useCallback, memo } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	SafeAreaView,
	Platform,
	BackHandler,
	ActivityIndicator,
} from "react-native";
import Animated, {
	useSharedValue,
	useAnimatedStyle,
	withSequence,
	withTiming,
	withSpring,
	interpolateColor,
	Easing,
	runOnJS,
} from "react-native-reanimated";
import { AUTH_SUB_URL, createPayload, DEFAULT_COUNTRY, USERID, USERTOKEN } from "@repo/auth";
import { useFocusEffect } from "@react-navigation/native";
import { useDispatch } from "react-redux";
import {
	apiService,
	setProfileInfo,
	toastShow,
	storage,
	setUserToken,
	setUserId,
	elementProps,
	log,
} from "@packages/shared";
import { useTheme } from "@innomate/theme";
import RNOtpVerify from "react-native-otp-verify";
import { wpFromPx } from "../config/responsiveConvert";
import DeviceLimitModal from "../components/model/DeviceLimitModal";

const OtpCell = memo(
	({ index, digit, hasError, inputRef, onChangeText, onKeyPress, theme }) => {
		// 0 = idle, 1 = filled, 2 = error
		const borderProgress = useSharedValue(0);
		const scaleValue = useSharedValue(1);

		useEffect(() => {
			if (hasError) {
				borderProgress.value = withTiming(2, { duration: 120 });
			} else if (digit !== "") {
				borderProgress.value = withTiming(1, { duration: 150 });
				// Subtle pop when a digit lands
				scaleValue.value = withSequence(
					withSpring(1.08, { damping: 10, stiffness: 300 }),
					withSpring(1.0, { damping: 12, stiffness: 300 }),
				);
			} else {
				borderProgress.value = withTiming(0, { duration: 200 });
			}
		}, [digit, hasError]);

		const animatedCellStyle = useAnimatedStyle(() => {
			const borderColor = interpolateColor(
				borderProgress.value,
				[0, 1, 2],
				["transparent", theme.colors.primaryBrand, "#FF3B30"],
			);
			return {
				borderColor,
				transform: [{ scale: scaleValue.value }],
			};
		});

		return (
			<Animated.View
				style={[
					styles.otpInputWrapper,
					{ backgroundColor: theme.colors.card1 },
					animatedCellStyle,
				]}
			>
				<TextInput
					{...elementProps("OTPScreen_Input")}
					ref={inputRef}
					style={[styles.otpInput, { color: theme.colors.text }]}
					value={digit}
					onChangeText={(v) => onChangeText(v, index)}
					onKeyPress={(e) => onKeyPress(e, index)}
					keyboardType="number-pad"
					maxLength={1}
					selectTextOnFocus
					autoComplete="one-time-code"
					textContentType="oneTimeCode"
				/>
			</Animated.View>
		);
	},
	// Custom equality: only re-render if digit or error state changed
	(prev, next) =>
		prev.digit === next.digit && prev.hasError === next.hasError && prev.theme === next.theme,
);

const OTP_Screen = ({ route, navigation }) => {
	const phoneNumber = route?.params?.phoneNumber || "";
	const email = route?.params?.email || "";
	const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
	const tag = route?.params?.tag || "signup";
	const user_id = route?.params?.user_id || "";

	const smsPermissionGranted = route?.params?.smsPermissionGranted || false;
	const [limitData, setLimitData] = useState({
		limit_reached: false,
		session_list: [],
		max_sessions: 0,
		token: null,
		user_id: null,
		session_id: null,
		session_override_token: null,
	});

	// ── State ────────────────────────────────────────────────────────────────
	const [otp, setOtp] = useState(["", "", "", ""]);
	const [isResendDisabled, setIsResendDisabled] = useState(true);
	const [timer, setTimer] = useState(90);
	const [hasError, setHasError] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [isVerifying, setIsVerifying] = useState(false);

	const [maxAtempts, setMaxAttempts] = useState(false);

	const [selectedCountry] = useState(DEFAULT_COUNTRY);

	// ── Refs ─────────────────────────────────────────────────────────────────
	const inputRefs = useRef([]);
	const otpRef = useRef(["", "", "", ""]); // always up-to-date, no stale closures
	const hasAutoVerifiedRef = useRef(false);
	const isVerifyingRef = useRef(false); // shadow of isVerifying for sync checks

	const dispatch = useDispatch();
	const { theme } = useTheme();

	const rowShake = useSharedValue(0);
	const rowShakeStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: rowShake.value }],
	}));

	useFocusEffect(
		useCallback(() => {
			const onBackPress = () => true;
			BackHandler.addEventListener("hardwareBackPress", onBackPress);
			return () => BackHandler.removeEventListener("hardwareBackPress", onBackPress);
		}, []),
	);

	useEffect(() => {
		if (timer <= 0) {
			setIsResendDisabled(false);
			return;
		}
		const id = setInterval(() => setTimer((p) => p - 1), 1000);
		return () => clearInterval(id);
	}, [timer]);
	useEffect(() => {
		if (Platform.OS !== "android" || !smsPermissionGranted || !phoneNumber) return;

		RNOtpVerify.getHash().catch((e) => log.err("OTP_screen RNOtpVerify.getHash", e));
		RNOtpVerify.getOtp()
			.then(() => {
				RNOtpVerify.addListener((message) => {
					try {
						const match = message.match(/(\d{4})/);
						if (match?.[1]) {
							const digits = match[1].split("");
							otpRef.current = digits;
							setOtp(digits);
							inputRefs.current[3]?.focus();
						}
					} catch {}
				});
			})
			.catch((e) => log.err("OTP_screen RNOtpVerify.getOtp", e));

		return () => RNOtpVerify.removeListener();
	}, [smsPermissionGranted, phoneNumber]);

	useEffect(() => {
		const canAutoVerify =
			otp.every((d) => d !== "") &&
			!hasError &&
			!hasAutoVerifiedRef.current &&
			!isVerifyingRef.current &&
			!maxAtempts;
		if (canAutoVerify) {
			const snapshot = [...otp];
			const id = setTimeout(() => {
				hasAutoVerifiedRef.current = true;
				handleVerify(snapshot);
			}, 400);
			return () => clearTimeout(id);
		}
		if (otp.some((d) => d === "")) {
			hasAutoVerifiedRef.current = false;
		}
	}, [otp, hasError, maxAtempts, handleVerify]);
	const triggerShake = useCallback(() => {
		rowShake.value = withSequence(
			withTiming(10, { duration: 55, easing: Easing.out(Easing.quad) }),
			withTiming(-10, { duration: 55, easing: Easing.out(Easing.quad) }),
			withTiming(8, { duration: 50, easing: Easing.out(Easing.quad) }),
			withTiming(-8, { duration: 50, easing: Easing.out(Easing.quad) }),
			withTiming(4, { duration: 45, easing: Easing.out(Easing.quad) }),
			withTiming(0, { duration: 45, easing: Easing.out(Easing.quad) }),
		);
	}, []);

	const triggerErrorAnimation = useCallback(
		(message = "Invalid verification code. Please try again.") => {
			setHasError(true);
			setErrorMessage(message);
			triggerShake();
		},
		[triggerShake],
	);

	const clearError = useCallback(() => {
		setHasError(false);
		setErrorMessage("");
	}, []);

	const handleOtpChange = useCallback(
		(value, index) => {
			const digits = value.replace(/\D/g, "");
			if (digits === "" && value !== "") return; // non-numeric

			if (digits.length > 1) {
				const newOtp = [...otpRef.current];
				digits
					.slice(0, 4 - index)
					.split("")
					.forEach((d, i) => {
						newOtp[index + i] = d;
					});
				otpRef.current = newOtp;

				// Single batched state update
				setOtp([...newOtp]);
				if (hasError) clearError();

				const nextFocus = Math.min(index + digits.length, 3);
				// Defer focus so the render triggered by setOtp has committed
				requestAnimationFrame(() => {
					inputRefs.current[nextFocus]?.focus();
				});

				if (newOtp.every((d) => d !== "") && !isVerifyingRef.current && !maxAtempts) {
					hasAutoVerifiedRef.current = true;
					handleVerify(newOtp);
				}
				return;
			}

			const newOtp = [...otpRef.current];
			newOtp[index] = digits;
			otpRef.current = newOtp;

			setOtp([...newOtp]);

			if (hasError && newOtp.some((d) => d === "")) clearError();

			if (digits !== "" && index < 3) {
				requestAnimationFrame(() => {
					inputRefs.current[index + 1]?.focus();
				});
			}

			if (newOtp.every((d) => d !== "") && !isVerifyingRef.current && !maxAtempts) {
				hasAutoVerifiedRef.current = true;
				handleVerify(newOtp);
			}
		},
		[hasError, clearError, maxAtempts],
	);

	const handleKeyPress = useCallback((e, index) => {
		if (e.nativeEvent.key === "Backspace" && otpRef.current[index] === "" && index > 0) {
			const newOtp = [...otpRef.current];
			newOtp[index - 1] = "";
			otpRef.current = newOtp;
			setOtp([...newOtp]);
			requestAnimationFrame(() => {
				inputRefs.current[index - 1]?.focus();
			});
		}
	}, []);
	const isVerifyEnabled =
		otp.every((d) => d !== "") && !hasError && !isVerifying && !maxAtempts;

	const handleConfirmRemove = useCallback(
		async (selectedDevices) => {
			try {
				const payload = await createPayload({
					url: AUTH_SUB_URL.REMOVE_SESSION,
					method: "post",
					data: { sessions: selectedDevices },
				});
				const response = await apiService(payload);
				if (!(response?.status >= 200 && response?.status < 300)) {
					toastShow("Unable to remove sessions. Please try again.", "error");
					return;
				}

				let overrideData = {};
				if (limitData.session_override_token) {
					setLimitData((prev) => ({ ...prev, token: limitData.session_override_token }));

					const payload = await createPayload({
						url: AUTH_SUB_URL.ADD_SESSION,
						method: "post",
						data: { session_override_token: limitData.session_override_token },
						includeDeviceInfo: true,
					});
					const response = await apiService(payload);
					if (response?.status === 200) {
						overrideData = response.data?.data || response.data || {};
					} else {
						toastShow("Session override failed. Please log in again.", "error");
						return;
					}
				}

				const resolvedToken = overrideData.jwt_token;
				const resolvedUserId = overrideData.user_id;
				const resolvedSessionId = overrideData.session_id;

				if (resolvedToken && resolvedUserId) {
					dispatch(setUserToken(resolvedToken));
					dispatch(setUserId(resolvedUserId));
					storage.setItem("userToken", resolvedToken);
					storage.setItem(USERID, resolvedUserId);
					if (resolvedSessionId) {
						storage.setItem("session_id", resolvedSessionId);
					}
					navigation.reset({ index: 0, routes: [{ name: "initalScreen" }] });
				} else {
					toastShow("Selected sessions removed. Please log in again.", "success");
				}
			} catch (error) {
				toastShow("Unable to remove sessions. Please try again.", "error");
			} finally {
				setLimitData({
					limit_reached: false,
					session_list: [],
					max_sessions: 0,
					token: null,
					user_id: null,
					session_id: null,
					session_override_token: null,
				});
			}
		},
		[dispatch, limitData, navigation, limitData.session_override_token],
	);

	const handleVerify = useCallback(
		async (otpArray) => {
			const otpCode = (otpArray || otp).join("");
			if (otpCode.length !== 4) return;

			isVerifyingRef.current = true;
			setIsVerifying(true);

			try {
				if (tag === "ForgetPass") {
					const payload = await createPayload({
						url: AUTH_SUB_URL.VERIFY_OTP_FORGOT_PASSWORD(normalizedEmail ? "email" : "mobile_no"),
						data: { entity_value: normalizedEmail || phoneNumber, otp: otpCode, user_id },
					});
					const response = await apiService(payload);
					if (response?.status === 200) {
						navigation.navigate("resetPassword", { value: { user_id } });
					} else {
						hasAutoVerifiedRef.current = false;
						triggerErrorAnimation("Invalid verification code. Please try again.");
					}
					return;
				}
				if (tag === "SignIn") {
					const payload = await createPayload({
						url: AUTH_SUB_URL.VERIFY_OTP_FORGOT_PASSWORD(normalizedEmail ? "email" : "mobile_no"),
						data: {
							entity_value: normalizedEmail || phoneNumber,
							otp: otpCode,
							use_for_login: true,
						},
						includeDeviceInfo: true,
					});
					const response = await apiService(payload);
					if (response?.status === 200) {
						const responseData = response.data?.data || response.data;

						if (responseData?.limit_reached) {
							setLimitData({
								limit_reached: true,
								session_list: responseData.session_limit_info?.sessions || [],
								max_sessions: responseData.session_limit_info?.max_sessions ?? 0,
								token: responseData.jwt_token,
								user_id: responseData.user_id,
								session_id: responseData.session_id ?? null,
								session_override_token: responseData.session_override_token ?? null,
							});
							return;
						}

						const { jwt_token, user_id, session_id } = responseData;
						dispatch(setUserToken(jwt_token));
						dispatch(setUserId(user_id));
						storage.multiSet([
							[USERTOKEN, jwt_token],
							[USERID, user_id],
							["session_id", session_id],
						]);

						navigation.reset({ index: 0, routes: [{ name: "initalScreen" }] });
					} else {
						setMaxAttempts(true);
					}
					return;
				}

				const payload = await createPayload({
					url: AUTH_SUB_URL.VERIFYOTP_ENTITY(normalizedEmail ? "email" : "mobile_no"),
					data: { entity_value: normalizedEmail || phoneNumber, otp: otpCode },
				});
				const response = await apiService(payload);

				if (response?.status !== 200) {
					hasAutoVerifiedRef.current = false;
					triggerErrorAnimation("Invalid verification code. Please try again.");
					return;
				}

				const verifiedField = normalizedEmail ? "is_email_verified" : "is_mobile_verified";
				dispatch(setProfileInfo({ [verifiedField]: true }));

				if (tag === "ContactInfo_EmailVerification") {
					navigation.goBack();
				} else {
					dispatch(
						setProfileInfo({
							[normalizedEmail ? "email" : "mobile_no"]:
								normalizedEmail || phoneNumber.slice(selectedCountry.dialCode.length),
						}),
					);
					navigation.navigate("Verification");
				}
			} catch (error) {
				const responseMessage = error?.response?.data?.message || "";
				if (/maximum attempts/i.test(responseMessage)) {
					setMaxAttempts(true);
					setHasError(false);
					dispatch(
						setProfileInfo({
							[normalizedEmail ? "email" : "mobile_no"]:
								normalizedEmail || phoneNumber.slice(selectedCountry.dialCode.length),
						}),
					);
					setErrorMessage(responseMessage || "Maximum attempts reached. Please try again later.");
					return;
				}
				hasAutoVerifiedRef.current = false;
				if (responseMessage) {
					triggerErrorAnimation(responseMessage);
					return;
				}

				triggerErrorAnimation("Verification failed. Please try again.");
			} finally {
				isVerifyingRef.current = false;
				setIsVerifying(false);
			}
		},
		[
			tag,
			normalizedEmail,
			phoneNumber,
			user_id,
			selectedCountry,
			dispatch,
			navigation,
			triggerErrorAnimation,
		],
	);

	const handleResendOTP = useCallback(async () => {
		if (isResendDisabled) return;
		setTimer(90);
		setIsResendDisabled(true);
		otpRef.current = ["", "", "", ""];
		setOtp(["", "", "", ""]);
		clearError();
		hasAutoVerifiedRef.current = false;
		requestAnimationFrame(() => inputRefs.current[0]?.focus());

		const entityValue = normalizedEmail || phoneNumber.replace(/\s+/g, "");
		if (!entityValue) {
			toastShow("Missing contact details. Please try again.", "error");
			return;
		}

		try {
			const useForgotPasswordFlow = tag === "ForgetPass" || tag === "SignIn";
			const payload = await createPayload({
				url: useForgotPasswordFlow
					? AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD(normalizedEmail ? "email" : "mobile_no")
					: AUTH_SUB_URL.SENDOTP_ENTITY(normalizedEmail ? "email" : "mobile_no"),
				data: {
					entity_value: entityValue,
					...(tag === "ForgetPass" && user_id ? { user_id } : {}),
				},
			});

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status < 300) {
				toastShow("A new verification code has been sent");
			} else {
				toastShow("Failed to resend OTP. Please try again.", "error");
			}
		} catch (error) {
			toastShow("Failed to resend OTP. Please try again.", "error");
		}
	}, [isResendDisabled, clearError, normalizedEmail, phoneNumber, tag, user_id]);
	return (
		<SafeAreaView
			{...elementProps("OTP_screen_Container")}
			style={[styles.container, { backgroundColor: theme.colors.background }]}
		>
			<View style={styles.content}>
				<Text style={[styles.title, { color: theme.colors.primaryBrand }]}>
					Enter Verification Code
				</Text>
				<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
					We've sent a 4-digit verification code to{"\n"}
					<Text style={[styles.phoneNumber, { color: theme.colors.textSecondary }]}>
						{phoneNumber ? "+" + phoneNumber : normalizedEmail}
					</Text>
					{"\n"}Enter the code below to confirm{"\n"}your account and continue{" "}
					<Text
						onPress={() => navigation.goBack()}
						style={{ color: theme.colors.primaryBrand, textDecorationLine: "underline" }}
					>
						Go Back
					</Text>
				</Text>

				<Animated.View style={[styles.otpContainer, rowShakeStyle]}>
					{otp.map((digit, index) => (
						<OtpCell
							key={index}
							index={index}
							digit={digit}
							hasError={hasError}
							inputRef={(r) => (inputRefs.current[index] = r)}
							onChangeText={handleOtpChange}
							onKeyPress={handleKeyPress}
							theme={theme}
						/>
					))}
				</Animated.View>

				{(hasError || maxAtempts) && (
					<Text style={styles.errorText}>
						{maxAtempts
							? errorMessage || "Maximum attempts reached. Please try again later."
							: errorMessage}
					</Text>
				)}

				<TouchableOpacity
					{...elementProps("OTPScreen_Button1")}
					style={[
						styles.verifyButton,
						{
							borderRadius: theme.buttons.inputsField.radius,
							backgroundColor: theme.colors.primaryBrand,
						},
					]}
					onPress={() => handleVerify()}
					disabled={!isVerifyEnabled}
					activeOpacity={0.82}
				>
					{isVerifying ? (
						<View style={styles.verifyingContainer}>
							<ActivityIndicator size="small" color="#FFFFFF" style={{ marginRight: 8 }} />
							<Text style={styles.verifyButtonText}>Verifying...</Text>
						</View>
					) : (
						<Text style={styles.verifyButtonText}>Verify</Text>
					)}
				</TouchableOpacity>

				<DeviceLimitModal
					visible={limitData.limit_reached}
					sessionList={limitData.session_list}
					max_sessions={limitData.max_sessions}
					token={limitData.token}
					user_id={limitData.user_id}
					onClose={() =>
						setLimitData((prev) => ({
							...prev,
							limit_reached: false,
						}))
					}
					theme={theme}
					onConfirmRemove={handleConfirmRemove}
					loginviaverification={true}
				/>

				<View style={styles.resendContainer}>
					<Text style={[styles.resendText, { color: theme.colors.textSecondary }]}>
						Didn't receive the code?{" "}
					</Text>
					<TouchableOpacity
						{...elementProps("OTPScreen_ResendOTP_Button")}
						onPress={handleResendOTP}
						disabled={isResendDisabled}
					>
						<Text
							style={[
								styles.resendLink,
								isResendDisabled && { color: theme.colors.primaryBrand + "80" },
							]}
						>
							Resend OTP{" "}
						</Text>
					</TouchableOpacity>

					{isResendDisabled && !maxAtempts && (
						<Text style={[styles.resendText, { color: theme.colors.textSecondary }]}>
							({timer}s)
						</Text>
					)}
				</View>
			</View>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: { flex: 1 },
	content: {
		flex: 1,
		paddingHorizontal: 24,
		paddingTop: 60,
		alignItems: "center",
	},
	title: {
		fontSize: 24,
		fontWeight: "600",
		marginBottom: 16,
		textAlign: "center",
	},
	subtitle: {
		fontSize: 14,
		textAlign: "center",
		lineHeight: 20,
		marginBottom: 40,
	},
	phoneNumber: { fontWeight: "500" },
	otpContainer: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 8,
		gap: 10,
	},
	otpInputWrapper: {
		width: wpFromPx(58),
		height: wpFromPx(64),
		minWidth: 44,
		minHeight: 48,
		maxWidth: 56,
		maxHeight: 62,
		borderRadius: 14,
		borderWidth: 1,
		justifyContent: "center",
		alignItems: "center",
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
		fontSize: 22,
		fontWeight: "400",
		borderRadius: 14,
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
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 20,
		marginTop: 24,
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
	resendContainer: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
	},
	resendText: { fontSize: 14 },
	resendLink: {
		fontSize: 14,
		color: "#C4A574",
		fontWeight: "600",
		textDecorationLine: "underline",
	},
});

export default OTP_Screen;
