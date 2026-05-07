import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, useAnimationControls } from "framer-motion";
import { useDispatch } from "react-redux";
import { apiService, setProfileInfo, elementProps } from "@packages/shared";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import { useTheme } from "@innomate/theme";
import { X } from "lucide-react";

const DEFAULT_COUNTRY = { dialCode: "91" };

const OTPVerificationModal = ({
	open,
	onClose,
	phoneNumber = "",
	email = "",
	tag = "ContactInfo_EmailVerification",
	user_id = "",
	resentOtp,
}) => {
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const [selectedCountry] = useState(DEFAULT_COUNTRY);
	const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

	const [otp, setOtp] = useState(["", "", "", ""]);
	const [isResendDisabled, setIsResendDisabled] = useState(true);
	const [timer, setTimer] = useState(90);
	const [hasError, setHasError] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isResending, setIsResending] = useState(false);
	const [maxAttempts, setMaxAttempts] = useState(false);

	const inputRefs = useRef([]);
	const hasAutoVerifiedRef = useRef(false);
	const shakeControl = useAnimationControls();

	// Reset state whenever modal opens
	useEffect(() => {
		if (open) {
			setOtp(["", "", "", ""]);
			setTimer(90);
			setIsResendDisabled(true);
			setHasError(false);
			setErrorMessage("");
			setIsLoading(false);
			setIsResending(false);
			setMaxAttempts(false);
			hasAutoVerifiedRef.current = false;
			setTimeout(() => inputRefs.current[0]?.focus(), 150);
		}
	}, [open]);

	// Countdown timer
	useEffect(() => {
		if (!open) return;
		if (maxAttempts) {
			setIsResendDisabled(true);
			return;
		}
		if (timer <= 0) {
			setIsResendDisabled(false);
			return;
		}
		const id = setInterval(() => setTimer((p) => p - 1), 1000);
		return () => clearInterval(id);
	}, [timer, open, maxAttempts]);

	// Close on Escape
	useEffect(() => {
		const handler = (e) => {
			if (e.key === "Escape") onClose(false);
		};
		if (open) window.addEventListener("keydown", handler);
		return () => window.removeEventListener("keydown", handler);
	}, [open, onClose]);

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

	const handleOtpChange = (value, index) => {
		if (!/^\d*$/.test(value)) return;
		const newOtp = [...otp];
		newOtp[index] = value;
		setOtp(newOtp);
		if (hasError && newOtp.some((d) => d === "")) clearError();
		if (value !== "" && index < 3) inputRefs.current[index + 1]?.focus();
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
			if (!isLoading && !maxAttempts) {
				hasAutoVerifiedRef.current = true;
				handleVerify(newOtp);
			}
		}
	};

	const isVerifyEnabled = otp.every((d) => d !== "") && !hasError && !isLoading && !maxAttempts;

	const handleVerify = async (otpArray) => {
		const otpCode = (otpArray || otp).join("");
		if (otpCode.length !== 4 || maxAttempts) return;
		setIsLoading(true);

		try {
			if (tag === "ForgetPass") {
				const payload = await createPayload({
					url: AUTH_SUB_URL.VERIFY_OTP_FORGOT_PASSWORD(normalizedEmail ? "email" : "mobile_no"),
					data: { entity_value: normalizedEmail || phoneNumber, otp: otpCode, user_id },
				});
				const response = await apiService(payload);
				if (response?.status === 200) onClose(true);
				setIsLoading(false);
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
				setIsLoading(false);
				return;
			}

			const verifiedField = normalizedEmail ? "is_email_verified" : "is_mobile_verified";
			dispatch(setProfileInfo({ [verifiedField]: true }));
			dispatch(
				setProfileInfo({
					[normalizedEmail ? "email" : "mobile_no"]:
						email || phoneNumber.slice(selectedCountry.dialCode.length),
				}),
			);
			onClose(true);
		} catch (error) {
			console.error("OTP verification failed:", error);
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

	const handleResendOTP = async () => {
		if (isResendDisabled || isResending || maxAttempts) return;
		setIsResending(true);
		try {
			await Promise.resolve(resentOtp(true));
			setTimer(90);
			setIsResendDisabled(true);
			setOtp(["", "", "", ""]);
			clearError();
			inputRefs.current[0]?.focus();
		} finally {
			setIsResending(false);
		}
	};

	const getBoxBorder = (digit) => {
		if (hasError || maxAttempts) return { border: "2px solid #D32F2F" };
		if (digit !== "") return { border: `2px solid ${theme.colors.primaryBrand}` };
		return { border: `2px solid ${theme.colors.border || "#e5e7eb"}` };
	};

	return (
		<AnimatePresence>
			{open && (
				<div {...elementProps("OTPVerificationModal_Container")}>
					{/* Backdrop */}
					<motion.div
						key="backdrop"
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						exit={{ opacity: 0 }}
						transition={{ duration: 0.2 }}
						className="fixed inset-0 z-50 flex items-center justify-center"
						style={{ backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }}
						onClick={() => onClose(false)}
					>
						{/* Modal card */}
						<motion.div
							key="modal"
							initial={{ opacity: 0, scale: 0.92, y: 24 }}
							animate={{ opacity: 1, scale: 1, y: 0 }}
							exit={{ opacity: 0, scale: 0.92, y: 24 }}
							transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
							onClick={(e) => e.stopPropagation()}
							className="relative w-full max-w-sm mx-4 rounded-2xl p-8 shadow-2xl"
							style={{ backgroundColor: theme.colors.background || "#fff" }}
						>
							{/* Close button */}
							<button
								{...elementProps("OTPVerificationModal_Button1")}
								onClick={() => onClose(false)}
								className="absolute top-4 right-4 p-1 rounded-full opacity-50 hover:opacity-100 transition-opacity"
								style={{ color: theme.colors.text }}
							>
								<X size={18} />
							</button>

							{/* Title */}
							<motion.h2
								initial={{ opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: 0.1 }}
								className="text-xl font-semibold mb-2"
								style={{ color: theme.colors.primaryBrand }}
							>
								Enter Verification Code
							</motion.h2>

							{/* Subtitle */}
							<motion.p
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								transition={{ delay: 0.15 }}
								className="text-sm leading-6 mb-6"
								style={{ color: theme.colors.text }}
							>
								We've sent a 4-digit code to{" "}
								<span className="font-medium" style={{ color: theme.colors.primaryBrand }}>
									{phoneNumber || email}
								</span>
								. Enter it below to verify.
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
										transition={{ delay: 0.2 + index * 0.06, type: "spring", stiffness: 200 }}
									>
										<input
											{...elementProps("OTPVerificationModal_Input")}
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
											}}
										/>
									</motion.div>
								))}
							</motion.div>

							{/* Error */}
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
								initial={{ opacity: 0, y: 8 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ delay: 0.35 }}
								whileTap={isVerifyEnabled ? { scale: 0.97 } : {}}
								onClick={() => handleVerify()}
								disabled={!isVerifyEnabled}
								className="w-full h-[50px] rounded-xl text-base font-semibold tracking-wide mt-6 mb-4 transition-all duration-200 flex items-center justify-center gap-2 disabled:cursor-not-allowed cursor-pointer"
								style={{
									background: theme.colors.primaryBrand,
									color: theme.colors.textButton,
									borderRadius: theme.buttons?.borderRadius,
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
								transition={{ delay: 0.4 }}
								className="flex items-center justify-center gap-1 text-sm"
							>
								<span style={{ color: theme.colors.text }}>Didn't receive the code?</span>
								<button
									{...elementProps("OTPVerificationModal_ResendOTP_Button")}
									onClick={handleResendOTP}
									disabled={isResendDisabled || isResending || maxAttempts}
									className="font-semibold transition-colors duration-200 disabled:cursor-not-allowed underline"
									style={{
										color:
											isResendDisabled || maxAttempts
												? theme.colors.primaryBrand + "80"
												: theme.colors.primaryBrand,
									}}
								>
									Resend OTP
								</button>
								{isResendDisabled && timer > 0 && !maxAttempts && (
									<span style={{ color: theme.colors.text }}>({timer}s)</span>
								)}
							</motion.div>
						</motion.div>
					</motion.div>
				</div>
			)}
		</AnimatePresence>
	);
};

export default OTPVerificationModal;
