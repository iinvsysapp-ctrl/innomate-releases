import React, { useState, useRef, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useAnimationControls } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { setProfileInfo } from "@packages/shared/src/redux/slice/user_slice";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { apiService } from "@packages/shared/src/api/Api_Service";

// ─── Util ─────────────────────────────────────────────────────────────────────
const DEFAULT_COUNTRY = { dialCode: "+91" };

const OTPVerification = () => {
	// ── Props from previous screen via React Router state ─────────────────────
	const location = useLocation();
	const navigate = useNavigate();
	const dispatch = useDispatch();

	const phoneNumber = location.state?.phoneNumber || "";
	const email = location.state?.email || "";
	const tag = location.state?.tag || "signup";
	const user_id = location.state?.user_id || "";
	const jwt_token = location.state?.jwt_token || "";
	// ──────────────────────────────────────────────────────────────────────────

	const [otp, setOtp] = useState(["", "", "", ""]);
	const [isResendDisabled, setIsResendDisabled] = useState(true);
	const [timer, setTimer] = useState(90);
	const [hasError, setHasError] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [selectedCountry] = useState(DEFAULT_COUNTRY);
	const [isLoading, setIsLoading] = useState(false);

	const inputRefs = useRef([]);
	const shakeControl = useAnimationControls();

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
		}
	};

	const isVerifyEnabled = otp.every((d) => d !== "") && !hasError && !isLoading;

	// ── Verify ─────────────────────────────────────────────────────────────────
	const handleVerify = async () => {
		const otpCode = otp.join("");
		if (otpCode.length !== 4) return;

		try {
			if (tag === "ForgetPass") {
				// const payload = await createPayload({
				// 	url: AUTH_SUB_URL.VERIFY_OTP_FORGOT_PASSWORD(email ? "email" : "mobile_no"),
				// 	data: { entity_value: email || phoneNumber, otp: otpCode, user_id: user_id },
				// });
				// const response = await apiService(payload);
				// if (response?.status === 200) {
				navigate(ROUTE_PATHS.RESET_PASSWORD, { state: user_id });
				// }
				return;
			}

			// Shared payload for all other cases
			const payload = await createPayload({
				url: AUTH_SUB_URL.VERIFYOTP_ENTITY(email ? "email" : "mobile_no"),
				data: { entity_value: email || phoneNumber, otp: otpCode },
			});
			const response = await apiService(payload);
			if (response?.status !== 200) return;

			if (tag === "ContactInfo_EmailVerification") {
				const verifiedField = email ? "is_email_verified" : "is_mobile_verified";
				dispatch(setProfileInfo({ [verifiedField]: true }));
				// setData((prev) => ({ ...prev, email: { ...prev.email, isVerified: true } }));
				navigate(-1);
			} else {
				const verifiedField = email ? "is_email_verified" : "is_mobile_verified";
				dispatch(setProfileInfo({ [verifiedField]: true }));
				dispatch(
					setProfileInfo({
						[email ? "email" : "mobile_no"]:
							email || phoneNumber.slice(selectedCountry.dialCode.length),
					}),
				);
				console.error("hdjshd", {
					[email ? "email" : "mobile_no"]:
						email || phoneNumber.slice(selectedCountry.dialCode.length),
				});
				navigate(-1);
			}
		} catch (error) {
			console.error("OTP verification failed:", error);
		}
	};

	// ── Resend ─────────────────────────────────────────────────────────────────
	const handleResendOTP = () => {
		if (isResendDisabled) return;
		setTimer(90);
		setIsResendDisabled(true);
		setOtp(["", "", "", ""]);
		clearError();
		inputRefs.current[0]?.focus();
	};

	// ── Border color per box ───────────────────────────────────────────────────
	const getBoxBorder = (digit) => {
		if (hasError) return "border-2 border-red-500";
		if (digit !== "") return "border-2 border-[#C4A574]";
		return "border border-gray-300";
	};

	return (
		<div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center font-sans">
			{/* Card */}
			<motion.div
				initial={{ opacity: 0, y: 32 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
				className="bg-white rounded-2xl shadow-xl px-8 py-10 w-full max-w-sm mx-4"
			>
				{/* Icon */}
				<motion.div
					initial={{ scale: 0, opacity: 0 }}
					animate={{ scale: 1, opacity: 1 }}
					transition={{ delay: 0.15, type: "spring", stiffness: 200 }}
					className="flex justify-center mb-6"
				>
					<div className="w-16 h-16 rounded-full bg-[#FDF6EC] flex items-center justify-center">
						<svg width="32" height="32" viewBox="0 0 24 24" fill="none">
							<path
								d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"
								fill="#C4A574"
							/>
						</svg>
					</div>
				</motion.div>

				{/* Title */}
				<motion.h1
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.2 }}
					className="text-2xl font-semibold text-[#C4A574] text-center mb-3"
				>
					Enter Verification Code
				</motion.h1>

				{/* Subtitle */}
				<motion.p
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ delay: 0.28 }}
					className="text-sm text-[#8B8B8B] text-center leading-6 mb-8"
				>
					We've sent a 4-digit verification code to{" "}
					<span className="text-[#4A4A4A] font-medium">{phoneNumber || email}</span>
					<br />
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
								ref={(el) => (inputRefs.current[index] = el)}
								type="text"
								inputMode="numeric"
								maxLength={1}
								value={digit}
								onChange={(e) => handleOtpChange(e.target.value, index)}
								onKeyDown={(e) => handleKeyPress(e, index)}
								className={`
                  w-[52px] h-[60px] rounded-xl text-center text-2xl font-semibold
                  text-[#2C2C2C] bg-white outline-none
                  shadow-sm transition-all duration-200
                  focus:ring-2 focus:ring-[#C4A574]/40
                  ${getBoxBorder(digit)}
                `}
							/>
						</motion.div>
					))}
				</motion.div>

				{/* Error message */}
				<AnimatePresence>
					{hasError && (
						<motion.p
							key="error"
							initial={{ opacity: 0, y: -6 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -6 }}
							transition={{ duration: 0.2 }}
							className="text-xs text-red-500 text-center mt-2 mb-1"
						>
							{errorMessage}
						</motion.p>
					)}
				</AnimatePresence>

				{/* Verify Button */}
				<motion.button
					initial={{ opacity: 0, y: 10 }}
					animate={{ opacity: 1, y: 0 }}
					transition={{ delay: 0.45 }}
					whileTap={isVerifyEnabled ? { scale: 0.97 } : {}}
					onClick={handleVerify}
					disabled={!isVerifyEnabled}
					className={`
            w-full h-[50px] rounded-xl text-base font-semibold tracking-wide mt-6 mb-5
            transition-all duration-200 flex items-center justify-center gap-2
            ${
													isVerifyEnabled
														? "bg-[#C4A574] text-white shadow-md hover:bg-[#b8965f] active:scale-95"
														: "bg-[#E0E0E0] text-[#B0B0B0] cursor-not-allowed border border-[#C5A77D]"
												}
          `}
				>
					{isLoading ? (
						<motion.div
							animate={{ rotate: 360 }}
							transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
							className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
						/>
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
					<span className="text-[#8B8B8B]">Didn't receive the code?</span>
					<button
						onClick={handleResendOTP}
						disabled={isResendDisabled}
						className={`font-semibold transition-colors duration-200 ${
							isResendDisabled
								? "text-[#B0B0B0] cursor-not-allowed"
								: "text-[#C4A574] hover:text-[#b8965f]"
						}`}
					>
						Resend OTP
					</button>
					{isResendDisabled && <span className="text-[#8B8B8B]">({timer}s)</span>}
				</motion.div>
			</motion.div>
		</div>
	);
};

export default OTPVerification;
