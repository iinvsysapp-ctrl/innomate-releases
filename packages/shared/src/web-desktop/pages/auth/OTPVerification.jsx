/**
 * OTP Verification Page
 */

import { useEffect, useRef, useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { AuthLayout } from "../../layouts";
// import './Auth.css';

const OTPVerification = () => {
	const navigate = useNavigate();
	const location = useLocation();

	// Get data from navigation state
	const phoneNumber = location.state?.phoneNumber || "";
	const email = location.state?.email || "";
	const tag = location.state?.tag || "signup";
	const setData = location.state?.setData;
	const data = location.state?.data;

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
		if (e.key === "Backspace" && otp[index] === "" && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}
	};

	const handleVerify = async () => {
		// For web, you might use web push notification API or leave empty
		let notification_token = ""; // Placeholder for web push token

		const otpCode = otp.join("");
		if (otpCode.length !== 4) {
			window.alert("Please enter the complete verification code");
			return;
		}

		// const payload = await Verify_OTP_Payload({
		// 	key: email ? "email" : "mobile",
		// 	value: otpCode,
		// 	socket_id: getSocketInfo(),
		// 	pushnotification_token: notification_token,
		// });
		// console.error("OTP verification payload:", JSON.stringify(payload));

		// Add your verification logic here
		console.log("Verifying OTP:", otpCode);
		window.alert("Verification successful!");
		console.error("Verification successful, navigating to next screen with tag:", tag);

		// Navigate based on tag
		if (tag === "ForgetPass") {
			navigate(ROUTE_PATHS.RESET_PASSWORD, { state: { value: data } });
			return;
		} else if (tag === "ContactInfo_EmailVerification") {
			console.error("Navigating back to Contact Information with email verification result");
			if (setData) {
				setData((prev) => ({
					...prev,
					email: {
						...prev.email,
						isVerified: true,
					},
				}));
			}
			navigate(-1); // Go back
			return;
		}

		navigate(ROUTE_PATHS.VERIFICATION, {
			state: {
				phoneNumber: phoneNumber.slice(3),
				email: email,
				phoneVerified: email ? false : true,
				emailVerified: email ? true : false,
			},
		});
	};

	const handleResendOTP = () => {
		if (isResendDisabled) return;

		// Add your resend OTP logic here
		console.log("Resending OTP to:", phoneNumber || email);
		window.alert("A new verification code has been sent");

		// Reset timer
		setTimer(90);
		setIsResendDisabled(true);
		setOtp(["", "", "", ""]);
		inputRefs.current[0]?.focus();
	};

	return (
		<AuthLayout>
			<div className="w-full max-w-md px-6 pt-15 flex flex-col items-center">
				<h1 className="text-2xl font-semibold text-[#C4A574] mb-4 text-center">
					Enter Verification Code
				</h1>

				<p className="text-sm text-[#8B8B8B] text-center leading-5 mb-10">
					We've sent a 4-digit verification code to
					<br />
					<span className="text-[#4A4A4A] font-medium">{phoneNumber || email}</span> Enter the code
					below to confirm
					<br />
					your account and continue
				</p>

				{/* OTP Input Fields */}
				<div className="flex justify-center items-center mb-10 gap-3">
					{otp.map((digit, index) => (
						<input
							key={index}
							ref={(ref) => (inputRefs.current[index] = ref)}
							type="text"
							inputMode="numeric"
							pattern="[0-9]*"
							className={`w-[45px] h-[55px] border rounded-lg text-center text-2xl font-semibold text-[#2C2C2C] bg-white shadow-sm outline-none focus:ring-2 focus:ring-[#C4A574] ${
								digit !== "" ? "border-[#C4A574] border-2" : "border-[#D4D4D4] border"
							}`}
							value={digit}
							onChange={(e) => handleOtpChange(e.target.value, index)}
							onKeyDown={(e) => handleKeyPress(e, index)}
							maxLength={1}
							onFocus={(e) => e.target.select()}
						/>
					))}
				</div>

				{/* Verify Button */}
				<button
					type="button"
					className={`w-full h-12.5 rounded-lg flex justify-center items-center mb-5 transition-colors ${
						otp.join("").length !== 4
							? "bg-white border border-[#C5A77D] text-[#C4A574] font-normal"
							: "bg-[#C4A574] text-white font-semibold hover:bg-[#b39565] active:bg-[#a38556]"
					}`}
					onClick={handleVerify}
				>
					<span
						className={`text-base tracking-wide ${
							otp.join("").length !== 4 ? "font-normal" : "font-semibold"
						}`}
					>
						Verify
					</span>
				</button>

				{/* Resend OTP */}
				<div className="flex items-center justify-center">
					<span className="text-sm text-[#8B8B8B]">Didn't receive the code? </span>
					<button
						type="button"
						onClick={handleResendOTP}
						disabled={isResendDisabled}
						className={`text-sm font-semibold ml-1 ${
							isResendDisabled ? "text-[#B0B0B0] cursor-not-allowed" : "text-[#C4A574] cursor-pointer"
						}`}
					>
						Resend OTP {isResendDisabled && `(${timer}s)`}
					</button>
				</div>
			</div>
		</AuthLayout>
	);
};

export default OTPVerification;
