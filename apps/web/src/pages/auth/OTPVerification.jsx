import React, { useState, useRef, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useAnimationControls } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { apiService, elementProps, setProfileInfo, setUserId, setUserToken, storage, toastSuccess, toastWarning } from "@packages/shared";
import { AUTH_SUB_URL, createPayload, SessionOverrideLogin } from "@repo/auth";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useTheme } from "@innomate/theme";
import AuthLayout from "../../layouts/AuthLayout";
import { useGoBack } from "../../utils/navigation";
import { ArrowLeft } from "lucide-react";
import DeviceLimitModal from "../../components/common/DeviceLimitModal";

// ─── Util ─────────────────────────────────────────────────────────────────────
const DEFAULT_COUNTRY = { dialCode: "91" };

const OTPVerification = () => {
	const location = useLocation();
	const navigate = useNavigate();
	const dispatch = useDispatch();

	const phoneNumber = location.state?.phoneNumber || "";
	const email = location.state?.email || "";
	const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
	const tag = location.state?.tag || "signup";
	const user_id = location.state?.user_id || "";
	const jwt_token = location.state?.jwt_token || "";

	const [otp, setOtp] = useState(["", "", "", ""]);
	const [isResendDisabled, setIsResendDisabled] = useState(true);
	const [timer, setTimer] = useState(90);
	const [hasError, setHasError] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [selectedCountry] = useState(DEFAULT_COUNTRY);
	const [isLoading, setIsLoading] = useState(false);
	const [isResending, setIsResending] = useState(false);
	const [maxAttempts, setMaxAttempts] = useState(false);
	const [limitData, setLimitData] = useState({});
	const [overrideToken, setoverrideToken] = useState(null);

	// const { theme } = useTheme();

	const inputRefs = useRef([]);
	const hasAutoVerifiedRef = useRef(false);
	const shakeControl = useAnimationControls();
	const { theme } = useTheme();
	const goBack = useGoBack();

	// ── Block hardware/browser back ────────────────────────────────────────────
	// useEffect(() => {
	// 	window.history.pushState(null, "", window.location.href);
	// 	const handleBack = () => {
	// 		window.location.replace("/home");
	// 	};
	// 	window.addEventListener("popstate", handleBack);
	// 	return () => window.removeEventListener("popstate", handleBack);
	// }, []);

	// ── Timer ──────────────────────────────────────────────────────────────────
	useEffect(() => {
		if (timer <= 0) {
			setIsResendDisabled(false);
			return;
		}
		const id = setInterval(() => setTimer((p) => p - 1), 1000);
		return () => clearInterval(id);
	}, [timer]);

	// ── Error animations ───────────────────────────────────────────────────────
	const triggerErrorAnimation = (message = "Invalid verification code. Please try again.") => {
		setHasError(true);
		setErrorMessage(message);
		shakeControl.start({
			x: [0, 10, -10, 8, -8, 5, 0],
			transition: { duration: 0.4, ease: "easeInOut" },
		});
	};

	const clearError = () => {
		setHasError(false);
		setErrorMessage("");
	};

	// ── OTP handlers ───────────────────────────────────────────────────────────
	const handleOtpChange = (value, index) => {
		if (!/^\d*$/.test(value)) return;
		const newOtp = [...otp];
		newOtp[index] = value;
		setOtp(newOtp);

		if (hasError && newOtp.some((d) => d === "")) clearError();
		if (value !== "" && index < 3) inputRefs.current[index + 1]?.focus();

		// Auto-verify when all 4 digits are filled
		if (newOtp.every((d) => d !== "") && !isLoading && !maxAttempts) {
			setTimeout(() => {
				hasAutoVerifiedRef.current = true;
				handleVerify(newOtp);
			}, 500);
		}
	};

	const handleKeyPress = (e, index) => {
		if (e.key === "Backspace" && otp[index] === "" && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
	};

	const handlePaste = (e) => {
		const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
		if (pasted.length === 4) {
			const newOtp = pasted.split("");
			setOtp(newOtp);
			inputRefs.current[3]?.focus();
			clearError();
			// Auto-verify on paste
			if (!isLoading && !maxAttempts) {
				hasAutoVerifiedRef.current = true;
				handleVerify(newOtp);
			}
		}
	};

	const isVerifyEnabled = otp.every((d) => d !== "") && !hasError && !isLoading && !maxAttempts;

	// ── Verify ─────────────────────────────────────────────────────────────────
	const handleVerify = async (otpArray) => {
		const otpCode = (otpArray || otp).join("");
		if (otpCode.length !== 4) return;

		setIsLoading(true);

		try {
			if (tag === "ForgetPass") {
				const payload = await createPayload({
					url: AUTH_SUB_URL.VERIFY_OTP_FORGOT_PASSWORD(normalizedEmail ? "email" : "mobile_no"),
					data: { entity_value: normalizedEmail || phoneNumber, otp: otpCode, user_id: user_id },
				});
				const response = await apiService(payload);
				if (response?.status === 200) {
					navigate(ROUTE_PATHS.RESET_PASSWORD, { state: user_id });
				}
				setIsLoading(false);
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
					setoverrideToken(responseData.session_override_token || null);
					if (responseData?.limit_reached) {
						setLimitData({
							limit_reached: true,
							session_list: responseData.session_limit_info?.sessions || [],
							max_sessions: responseData.session_limit_info?.max_sessions ?? 0,
							token: responseData.jwt_token,
							user_id: responseData.user_id,
							session_id: responseData.session_id ?? null,
						});
						return;
					}
					const { jwt_token, user_id, session_id } = responseData;
					dispatch(setUserToken(jwt_token));
					dispatch(setUserId(user_id));
					storage.setItem("userToken", jwt_token);
					storage.setItem("user_id", user_id);
					storage.setItem("session_id", session_id);
					navigate(ROUTE_PATHS.HOME, { replace: true });
				}
				setIsLoading(false);
				return;
			}

			// Shared payload for all other cases
			const payload = await createPayload({
				url: AUTH_SUB_URL.VERIFYOTP_ENTITY(normalizedEmail ? "email" : "mobile_no"),
				data: { entity_value: normalizedEmail || phoneNumber, otp: otpCode },
				// includeDeviceInfo: true,
			});
			console.log("Verification payload:", payload);
			const response = await apiService(payload);
			if (response?.status !== 200) {
				hasAutoVerifiedRef.current = false;
				triggerErrorAnimation("Invalid verification code. Please try again.");
				setIsLoading(false);
				return;
			}

			if (tag === "ContactInfo_EmailVerification") {
				const verifiedField = normalizedEmail ? "is_email_verified" : "is_mobile_verified";
				dispatch(setProfileInfo({ [verifiedField]: true }));
				navigate(-1);
			} else {
				const verifiedField = normalizedEmail ? "is_email_verified" : "is_mobile_verified";
				dispatch(setProfileInfo({ [verifiedField]: true }));
				dispatch(
					setProfileInfo({
						[normalizedEmail ? "email" : "mobile_no"]:
							email || phoneNumber.slice(selectedCountry.dialCode.length),
					}),
				);
				navigate(-1);
			}
		} catch (error) {
			//console.error("OTP verification failed:", error);
			hasAutoVerifiedRef.current = false;
			const responseMessage = error?.response?.data?.message || "";
			if (/maximum attempts/i.test(responseMessage)) {
				setMaxAttempts(true);
				setHasError(false);
				setErrorMessage(responseMessage || "Maximum attempts reached. Please try again later.");
				return;
			}
			if (responseMessage) {
				triggerErrorAnimation(responseMessage);
				return;
			}
			triggerErrorAnimation("Verification failed. Please try again.");
		} finally {
			setIsLoading(false);
		}
	};

	const handleConfirmRemove = async (selectedDevices) => {
		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.REMOVE_SESSION,
				method: "post",
				data: { sessions: selectedDevices },
			});

			const response = await apiService(payload);
			if (!(response?.status >= 200 && response?.status < 300)) {
				toastWarning("Unable to remove sessions. Please try again.");
				return;
			}

			let overrideData = {};
			if (overrideToken) {
				setLimitData((prev) => ({ ...prev, token: overrideToken }));
				const overrideResponse = await SessionOverrideLogin({
					session_override_token: overrideToken,
				});
				console.error("Session override response:", overrideResponse);
				overrideData = overrideResponse?.data?.data || overrideResponse?.data || {};
			}

			const resolvedToken = overrideData.jwt_token || limitData.token || jwt_token;
			const resolvedUserId = overrideData.user_id || limitData.user_id || user_id;
			const resolvedSessionId = overrideData.session_id || limitData.session_id;

			if (resolvedToken && resolvedUserId) {
				dispatch(setUserToken(resolvedToken));
				dispatch(setUserId(resolvedUserId));
				storage.setItem("userToken", resolvedToken);
				storage.setItem("user_id", resolvedUserId);
				if (resolvedSessionId) {
					storage.setItem("session_id", resolvedSessionId);
				}
				navigate(ROUTE_PATHS.HOME, { replace: true });
			} else {
				toastWarning("Sessions removed. Please log in again.");
			}
		} catch (error) {
			toastWarning("Unable to remove sessions. Please try again.");
		} finally {
			setLimitData({
				limit_reached: false,
				session_list: [],
				max_sessions: 0,
				token: null,
				user_id: null,
				session_id: null,
			});
		}
	};
	const sendOtp = async () => {
		const entityValue = normalizedEmail || phoneNumber.replace(/\s+/g, "");
		if (!entityValue) {
			toastWarning("Missing contact details. Please try again.");
			return null;
		}

		const entity = normalizedEmail ? "email" : "mobile_no";
		const useForgotPasswordFlow = tag === "ForgetPass" || tag === "SignIn";
		const payload = await createPayload({
			url: useForgotPasswordFlow
				? AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD(entity)
				: AUTH_SUB_URL.SENDOTP_ENTITY(entity),
			data: {
				entity_value: entityValue,
				...(tag === "ForgetPass" && user_id ? { user_id } : {}),
			},
		});

		return apiService(payload);
	};

	// ── Resend ─────────────────────────────────────────────────────────────────
	const handleResendOTP = async () => {
		if (isResendDisabled || isResending) return;

		setTimer(90);
		setIsResendDisabled(true);
		setOtp(["", "", "", ""]);
		clearError();
		inputRefs.current[0]?.focus();

		setIsResending(true);
		try {
			const response = await sendOtp();
			if (!response) return;
			if (response?.status >= 200 && response?.status < 300) {
				toastSuccess("A new verification code has been sent.");
			} else {
				toastWarning("Failed to resend OTP. Please try again.");
			}
		} catch (error) {
			toastWarning("Failed to resend OTP. Please try again.");
		} finally {
			setIsResending(false);
		}
	};

	// ── Border color per box ───────────────────────────────────────────────────
	const getBoxBorder = (digit) => {
		if (hasError || maxAttempts) return { border: "2px solid #D32F2F" };
		if (digit !== "") return { border: `2px solid ${theme.colors.primaryBrand}` };
	};

	return (
		<AuthLayout>
			<div {...elementProps("OTPVerification_Container")} className=" flex  max-w-lg flex-row items-baseline w-full  ">
				<motion.button
					onClick={goBack}
					className="flex items-center gap-1 mb-6 transition-opacity hover:opacity-70 pr-3"
					style={{ color: theme.colors.text }}
				>
					<ArrowLeft size={20} />
				</motion.button>
				{/* Card */}
				<motion.div
					initial={{ opacity: 0, y: 32 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
					className="rounded-2xl  py-10 w-full max-w-lg mx-4"
					// style={{ backgroundColor: theme.colors.inputcolors.background }}
				>
					{/* Icon */}
					{/* <motion.div
						initial={{ scale: 0, opacity: 0 }}
						animate={{ scale: 1, opacity: 1 }}
						transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
						className="flex justify-center mb-6"
					>
						<div
							className="w-16 h-16 rounded-full flex items-center justify-center"
							style={{ backgroundColor: theme.colors.background }}
						>
							<svg width="32" height="32" viewBox="0 0 24 24" fill="none">
								<path
									d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"
									fill={theme.colors.primaryBrand}
								/>
							</svg>
						</div>
					</motion.div> */}

					{/* Title */}
					<motion.h1
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.2 }}
						className="text-2xl font-semibold  "
						style={{ color: theme.colors.primaryBrand }}
					>
						Enter Verification Code
					</motion.h1>

					{/* Subtitle */}
					<motion.p
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ delay: 0.28 }}
						className="text-sm text-left leading-6 mb-8"
						style={{ color: theme.colors.text }}
					>
						We've sent a 4-digit verification code to{" "}
						<span className="font-medium" style={{ color: theme.colors.primaryBrand }}>
							{phoneNumber || email}{" "}
						</span>
						Enter the code below to confirm your account and continue
					</motion.p>

					{/* OTP Boxes */}
					<motion.div
						animate={shakeControl}
						className="flex justify-center gap-3 mb-2"
						onPaste={handlePaste}
					>
						{otp.map((digit, index) => (
							<motion.div
								key={index}
								initial={{ opacity: 0, scale: 0.8 }}
								animate={{ opacity: 1, scale: 1 }}
								transition={{ delay: 0.3 + index * 0.07, type: "spring", stiffness: 200 }}
							>
								<input
									{...elementProps(`OTPVerification_OTPInput_${index}`)}
									ref={(el) => (inputRefs.current[index] = el)}
									type="text"
									inputMode="numeric"
									maxLength={1}
									value={digit}
									onChange={(e) => handleOtpChange(e.target.value, index)}
									onKeyDown={(e) => handleKeyPress(e, index)}
									className="w-[52px] h-[60px] rounded-xl text-center text-2xl font-semibold outline-none shadow-sm transition-all duration-200"
									style={{
										...getBoxBorder(digit),
										color: theme.colors.text,
										backgroundColor: theme.colors.card1,
										transition: "background-color 0.2s, color 0.2s",
									}}
								/>
							</motion.div>
						))}
					</motion.div>

					{/* Error message */}
					<AnimatePresence>
						{(hasError || maxAttempts) && (
							<motion.p
								key="error"
								initial={{ opacity: 0, y: -6 }}
								animate={{ opacity: 1, y: 0 }}
								exit={{ opacity: 0, y: -6 }}
								transition={{ duration: 0.2 }}
								className="text-xs text-red-500 text-center mt-2 mb-1"
							>
								{maxAttempts
									? errorMessage || "Maximum attempts reached. Please try again later."
									: errorMessage}
							</motion.p>
						)}
					</AnimatePresence>

					{/* Verify Button */}
					<motion.button
						{...elementProps("OTPVerification_VerifyButton")}
						initial={{ opacity: 0, y: 10 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.45 }}
						whileTap={isVerifyEnabled ? { scale: 0.97 } : {}}
						onClick={handleVerify}
						disabled={!isVerifyEnabled}
						className="w-full h-[50px] rounded-xl text-base font-semibold tracking-wide mt-6 mb-5 transition-all duration-200 flex items-center justify-center gap-2 disabled:cursor-not-allowed cursor-pointer"
						style={{
							background: theme.colors.primaryBrand,
							color: theme.colors.textButton,
							borderRadius: theme.buttons.borderRadius,
							opacity: isVerifyEnabled ? 1 : 0.6,
						}}
					>
						{isLoading ? (
							<span className="flex items-center gap-2">
								<motion.div
									animate={{ rotate: 360 }}
									transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
									className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
								/>
								Verifying...
							</span>
						) : (
							"Verify"
						)}
					</motion.button>

					{/* Resend */}
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ delay: 0.5 }}
						className="flex items-center justify-center gap-1 text-sm"
					>
						<span style={{ color: theme.colors.text }}>Didn't receive the code?</span>
						<button
							{...elementProps("OTPVerification_ResendOTPButton")}
							onClick={handleResendOTP}
							disabled={isResendDisabled}
							className="font-semibold transition-colors duration-200 disabled:cursor-not-allowed underline"
							style={{
								color: isResendDisabled ? theme.colors.primaryBrand + "80" : theme.colors.primaryBrand,
							}}
						>
							Resend OTP
						</button>
						{isResendDisabled && <span style={{ color: theme.colors.text }}>({timer}s)</span>}
					</motion.div>
				</motion.div>
			</div>
			<DeviceLimitModal
				visible={limitData.limit_reached}
				onClose={() => setLimitData((prev) => ({ ...prev, limit_reached: false }))}
				sessionList={limitData.session_list}
				max_sessions={limitData.max_sessions}
				token={limitData.token}
				user_id={limitData.user_id}
				onConfirmRemove={handleConfirmRemove}
			/>
		</AuthLayout>
	);
};

export default OTPVerification;