import React, { useEffect, useState } from "react";
import { Send, CheckCircle } from "lucide-react";
import {
	COUNTRIES,
	COUNTRIES_LIST,
	DEFAULT_COUNTRY,
	validateEmail,
	validatePhoneNumberByCountry,
	createPayload,
	AUTH_SUB_URL,
} from "@repo/auth";
import { useNavigate, useLocation } from "react-router-dom";
import { AuthLayout } from "../../layouts";
import { ROUTE_PATHS } from "../../routes/routePaths";

const VerificationScreen = () => {
	const navigate = useNavigate();
	const location = useLocation();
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
		const phoneNumberFromState = location.state?.phoneVerified || "";
		const emailFromState = location.state?.emailVerified || "";
		const phoneNumberForDisplay = location.state?.phoneNumber || "";
		const emailForDisplay = location.state?.email || "";
		console.log("Verification result received:", {
			phoneNumber: phoneNumberFromState,
			email: emailFromState,
			phoneNumberForDisplay: phoneNumberForDisplay,
			emailForDisplay: emailForDisplay,
		});
		console.log("Verification result state:", {
			phoneNumber: phoneNumberFromState,
			email: emailFromState,
		});
		if (phoneNumberFromState) {
			setIsPhoneVerified(true);
			setPhoneNumber(phoneNumberForDisplay);
		}
		if (emailFromState) {
			setIsEmailVerified(true);
			setEmail(emailForDisplay);
		}
	}, [location.state]);

	const handleSendPhoneOTP = async () => {
		console.log("Attempting to send OTP to phone number:", phoneNumber);
		setPhoneError("");
		// const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		// if (!result.isValid) {
		// 	setPhoneError(result.error);
		// 	return;
		// }
		const payload = await createPayload({
			url: AUTH_SUB_URL.SENDOTP,
			data: {
				key: "mobile",
				value: selectedCountry.dialCode + phoneNumber,
			},
		});
		navigate(ROUTE_PATHS.OTP_VERIFICATION, {
			state: { phoneNumber: selectedCountry.dialCode + " " + phoneNumber },
		});
	};

	const handleSendEmailOTP = async () => {
		setEmailError("");
		const result = validateEmail(email);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}

		const payload = await createPayload({
			url: AUTH_SUB_URL.VERIFYOTP,
			data: {
				key: "email",
				value: email,
			},
		});

		navigate(ROUTE_PATHS.OTP_VERIFICATION, {
			state: { email: email },
		});
	};

	const handleContinue = () => {
		navigate(ROUTE_PATHS.CREATE_HIERARCHY, {
			state: { auth: true },
		});
	};

	const handleSkip = () => {
		navigate(ROUTE_PATHS.LOGIN);
	};

	return (
		<AuthLayout>
			<div className=" w-full md:max-w-[30vw]">
				<div className="my-5 ">
					{/* Header */}
					<h1 className="text-[7vw] sm:text-3xl md:text-4xl font-bold text-[#C4A574]  mb-8">
						Contact Verification
					</h1>

					{/* Mobile Number Section */}
					<div className="mb-6 bg-white rounded-xl p-3">
						<label className="block text-[3.8vw] sm:text-sm text-[#666] mb-2 font-bold">
							Mobile Number
						</label>
						<div className="flex items-center border border-[#E0E0E0] p-1 rounded-lg bg-white mb-3">
							<button
								type="button"
								className=" border-r py-2 px-1 border-[#E0E0E0] text-[4vw] sm:text-base text-[#333]"
								disabled={isPhoneVerified}
							>
								{selectedCountry.flag} {selectedCountry.dialCode}
							</button>
							<input
								type="tel"
								className={`pl-3 py-3 text-[4vw] sm:text-base text-[#333] bg-white outline-none ${
									isPhoneVerified ? "bg-[#F5F5F5] text-[#999]" : ""
								}`}
								placeholder="Phone number"
								value={phoneNumber}
								onChange={(e) => {
									setPhoneNumber(e.target.value);
									setPhoneError("");
								}}
								maxLength={15}
								disabled={isPhoneVerified}
							/>
						</div>
						{phoneError && (
							<p className="text-[#E74C3C] text-[3.2vw] sm:text-xs mb-2">{phoneError}</p>
						)}
						<button
							type="button"
							className={`w-full text-center rounded-lg border border-[#E0E0E0] py-3 px-4 text-[4vw] sm:text-base bg-white mb-3 ${
								!isPhoneValid() && !isPhoneVerified ? "opacity-50 bg-[#F5F5F5]" : ""
							} ${isPhoneVerified ? "bg-white border-[#C4A574]" : ""}`}
							onClick={handleSendPhoneOTP}
							disabled={!isPhoneValid() || isPhoneVerified}
						>
							<div className="flex items-center justify-center gap-1">
								{isPhoneVerified ? (
									<CheckCircle size={20} className="text-[#C4A574]" />
								) : (
									<Send size={20} className={isPhoneValid() ? "text-[#C4A574]" : "text-[#ccc]"} />
								)}
								<span
									className={`text-[3.5vw] sm:text-sm ${
										isPhoneVerified
											? "text-[#C4A574] font-semibold"
											: isPhoneValid() && !isPhoneVerified
												? "text-[#C4A574] font-medium"
												: "text-[#999]"
									}`}
								>
									{isPhoneVerified ? "Verified" : "Send OTP"}
								</span>
							</div>
						</button>
					</div>

					{/* Email Address Section */}
					<div className="mb-6 bg-white rounded-xl p-3">
						<label className="block text-[3.8vw] sm:text-sm text-[#666] mb-2 font-bold">
							Email Address
						</label>
						<input
							type="email"
							className={`w-full border border-[#E0E0E0] rounded-lg px-4 py-3 text-[4vw] sm:text-base text-[#333] bg-white mb-3 outline-none ${
								isEmailVerified ? "bg-[#F5F5F5] text-[#999]" : ""
							}`}
							placeholder="Email address"
							value={email}
							onChange={(e) => {
								setEmail(e.target.value);
								setEmailError("");
							}}
							autoCapitalize="none"
							autoCorrect="off"
							disabled={isEmailVerified}
						/>
						{emailError && (
							<p className="text-[#E74C3C] text-[3.2vw] sm:text-xs mb-2">{emailError}</p>
						)}
						<button
							type="button"
							className={`w-full text-center rounded-lg border border-[#E0E0E0] py-3 px-4 text-[4vw] sm:text-base bg-white mb-3 ${
								!isEmailValid() && !isEmailVerified ? "opacity-50 bg-[#F5F5F5]" : ""
							} ${isEmailVerified ? "bg-white border-[#C4A574]" : ""}`}
							onClick={handleSendEmailOTP}
							disabled={!isEmailValid() || isEmailVerified}
						>
							<div className="flex items-center justify-center gap-1">
								{isEmailVerified ? (
									<CheckCircle size={20} className="text-[#C4A574]" />
								) : (
									<Send size={20} className={isEmailValid() ? "text-[#C4A574]" : "text-[#ccc]"} />
								)}
								<span
									className={`text-[3.5vw] sm:text-sm ${
										isEmailVerified
											? "text-[#C4A574] font-semibold"
											: isEmailValid() && !isEmailVerified
												? "text-[#C4A574] font-medium"
												: "text-[#999]"
									}`}
								>
									{isEmailVerified ? "Verified" : "Send OTP"}
								</span>
							</div>
						</button>
					</div>

					{/* Continue Button */}
					<button
						type="button"
						className="w-full bg-[#C4A574] rounded-lg py-4 text-center mt-4 hover:bg-[#b39565] active:bg-[#a38556] transition-colors"
						onClick={handleContinue}
					>
						<span className="text-white text-[4.2vw] sm:text-base font-semibold">Continue</span>
					</button>

					{/* Skip Link */}
					{!(isEmailVerified && isPhoneVerified) && (
						<button type="button" className="w-full text-center mt-4 py-2" onClick={handleSkip}>
							<span className="text-[#666] text-[3.8vw] sm:text-sm underline">Skip</span>
						</button>
					)}
				</div>
			</div>
		</AuthLayout>
	);
};

export default VerificationScreen;
