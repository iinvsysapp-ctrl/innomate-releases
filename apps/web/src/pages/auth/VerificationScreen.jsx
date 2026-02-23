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
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useDispatch, useSelector } from "react-redux";
import AuthLayout from "../../layouts/AuthLayout";
import { apiService } from "@packages/shared/src/api/Api_Service";
import { setProfileInfo } from "@packages/shared/src/redux/slice/user_slice";

const VerificationScreen = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const dispatch = useDispatch();
	const [phoneNumber, setPhoneNumber] = useState("");
	const [email, setEmail] = useState("");
	const [countries, setCountries] = useState(COUNTRIES_LIST);
	const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [isPhoneVerified, setIsPhoneVerified] = useState(false);
	const [isEmailVerified, setIsEmailVerified] = useState(false);

	const { user_id } = location.state || {};

	const profileInfo = useSelector((state) => state.user_state.profileInfo);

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

	useEffect(() => {
		const fetchProfile = async () => {
			const payload = {
				url: AUTH_SUB_URL.PROFILE,
				method: "get",
			};

			const profileResponse = await apiService(payload);
			if (profileResponse?.status >= 200 && profileResponse?.status <= 299) {
				dispatch(setProfileInfo(profileResponse?.data?.data));
			}
		};

		fetchProfile();
		console.log("User profile fetched on VerificationScreen:", profileInfo);
	}, []);

	useEffect(() => {
		// Push fake entry so popstate fires when back is clicked
		window.history.pushState(null, "", window.location.href);

		const handleBack = () => {
			console.log("Back arrow clicked on /verification!"); // ✅ track it

			// ✅ Use navigate — no reload, state preserved
			navigate("/home", { replace: true });
		};

		window.addEventListener("popstate", handleBack);
		return () => window.removeEventListener("popstate", handleBack);
	}, [navigate]);

	useEffect(() => {
		console.warn("Profile info on verification screen:", profileInfo);
		if (profileInfo?.is_mobile_verified) {
			setPhoneNumber(profileInfo.mobile_no);
			setIsPhoneVerified(true);
		}
		if (profileInfo?.is_email_verified) {
			console.warn("Email verified, setting email state:", profileInfo.email);
			setEmail(profileInfo.email);
			setIsEmailVerified(true);
		}
	}, [profileInfo]);

	const handleSendPhoneOTP = async () => {
		// dispatch(setProfileInfo({ mobile: { address: phoneNumber, verified: false } }));

		setPhoneError("");
		const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}
		const payload = await createPayload({
			url: AUTH_SUB_URL.SENDOTP_ENTITY("mobile_no"),
			data: {
				entity_value: selectedCountry.dialCode + phoneNumber,
				// user_id: user_id,
			},
		});

		const response = await apiService(payload);
		if (response?.status === 200) {
			navigate(ROUTE_PATHS.OTP_VERIFICATION, {
				state: {
					phoneNumber: selectedCountry.dialCode + phoneNumber,
					user_id: user_id,
				},
			});
		} else {
			setPhoneError("Failed to send OTP. Please try again.");
		}
	};

	const handleSendEmailOTP = async () => {
		// dispatch(setProfileInfo({ email: { address: email, verified: false } }));
		setEmailError("");
		const result = validateEmail(email);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}

		const payload = await createPayload({
			url: AUTH_SUB_URL.SENDOTP_ENTITY("email"),
			data: {
				entity_value: email,
				// user_id: user_id,
			},
		});

		const response = await apiService(payload);
		if (response?.status === 200) {
			navigate(ROUTE_PATHS.OTP_VERIFICATION, {
				state: {
					email: email,
					user_id: user_id,
				},
			});
		}
	};

	const handleContinue = async () => {
		if (isPhoneVerified || isEmailVerified) {
			navigate(ROUTE_PATHS.HOME, {
				state: { auth: true },
			});
			return;
		}
		const payload = await createPayload({
			url: AUTH_SUB_URL.USER_INFO_UPDATE,
			method: "put",
			data: {
				mobile_no: phoneNumber != "" ? selectedCountry.dialCode + phoneNumber : "",
				email: email,
			},
		});
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status < 300) {
			console.warn("User info updated successfully:", response);
			// navigate(ROUTE_PATHS.CREATE_HIERARCHY, {
			// 	auth: true,
			// });
		} else {
			console.error("Failed to update user info:", response);
		}
	};

	const handleSkip = () => {
		// navigate(ROUTE_PATHS.CREATE_HIERARCHY, { auth: true });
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
								{selectedCountry.dialCode}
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
