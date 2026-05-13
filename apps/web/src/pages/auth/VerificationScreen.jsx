import React, { useEffect, useState } from "react";
import { Send, CheckCircle, ArrowLeft, Mail, Phone, Trash } from "lucide-react";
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
import { useTheme } from "@innomate/theme";
import { useGoBack } from "../../utils/navigation";
import { apiService, elementProps, setProfileInfo } from "@packages/shared";
import ConfirmationModal from "../../components/common/ConformationModel";

const VerificationScreen = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const [phoneNumber, setPhoneNumber] = useState("");
	const [email, setEmail] = useState("");
	const [countries, setCountries] = useState(COUNTRIES_LIST);
	const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [isPhoneVerified, setIsPhoneVerified] = useState(false);
	const [isEmailVerified, setIsEmailVerified] = useState(false);
	const [isSendingPhoneOTP, setIsSendingPhoneOTP] = useState(false);
	const [isSendingEmailOTP, setIsSendingEmailOTP] = useState(false);
	const [skipAlertVisible, setAlertVisible] = useState(false);
	const goBack = useGoBack();

	const { user_id } = location.state || {};
	const normalizeEmail = (value = "") => value.trim().toLowerCase();
	const normalizePhone = (value = "") => String(value ?? "").replace(/\D/g, "");
	const getLocalPhoneNumber = (value = "") => {
		const digitsOnly = normalizePhone(value);
		const countryDialCode = normalizePhone(selectedCountry.dialCode);
		return digitsOnly.startsWith(countryDialCode)
			? digitsOnly.slice(countryDialCode.length)
			: digitsOnly;
	};

	const profileInfo = useSelector((state) => state.user_state.profileInfo);

	const isPhoneValid = () => {
		const localPhoneNumber = getLocalPhoneNumber(phoneNumber);
		if (!localPhoneNumber) return false;
		const result = validatePhoneNumberByCountry(
			localPhoneNumber,
			selectedCountry.code,
			COUNTRIES,
		);
		return result.isValid;
	};

	const isEmailValid = () => {
		const normalizedEmail = normalizeEmail(email);
		if (!normalizedEmail) return false;
		const result = validateEmail(normalizedEmail);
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
	}, []);

	useEffect(() => {
		window.history.pushState(null, "", window.location.href);

		const handleBack = () => {
			navigate("/home", { replace: true });
		};

		window.addEventListener("popstate", handleBack);
		return () => window.removeEventListener("popstate", handleBack);
	}, [navigate]);

	useEffect(() => {
		if (profileInfo?.mobile_no) {
			setPhoneNumber(getLocalPhoneNumber(profileInfo.mobile_no));
		}
		if (profileInfo?.email) {
			setEmail(profileInfo.email);
		}
		setIsPhoneVerified(Boolean(profileInfo?.is_mobile_verified));
		setIsEmailVerified(Boolean(profileInfo?.is_email_verified));
	}, [profileInfo]);

	const updateProfileInfo = async (field, entity) => {
		const payload = await createPayload({
			url: AUTH_SUB_URL.USER_INFO_UPDATE,
			method: "put",
			data: {
				[field]: entity,
			},
		});

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status < 300) {
			return response.data;
		}
		return null;
	};

	const handleSendPhoneOTP = async () => {
		const localPhoneNumber = getLocalPhoneNumber(phoneNumber);
		const profileLocalPhoneNumber = getLocalPhoneNumber(profileInfo?.mobile_no || "");
		const shouldUpdateMobile =
			!profileInfo?.mobile_no || profileLocalPhoneNumber !== localPhoneNumber;
		setPhoneError("");
		const result = validatePhoneNumberByCountry(
			localPhoneNumber,
			selectedCountry.code,
			COUNTRIES,
		);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}
		setIsSendingPhoneOTP(true);
		try {
			if (shouldUpdateMobile)
				await updateProfileInfo("mobile_no", selectedCountry.dialCode + localPhoneNumber);
			const payload = await createPayload({
				url: AUTH_SUB_URL.SENDOTP_ENTITY("mobile_no"),
				data: {
					entity_value: selectedCountry.dialCode + localPhoneNumber,
				},
			});
			const response = await apiService(payload);
			if (response?.status === 200) {
				navigate(ROUTE_PATHS.OTP_VERIFICATION, {
					state: {
						phoneNumber: selectedCountry.dialCode + localPhoneNumber,
						user_id: user_id,
					},
				});
			} else {
				setPhoneError("Failed to send OTP. Please try again.");
			}
		} finally {
			setIsSendingPhoneOTP(false);
		}
	};

	const handleSendEmailOTP = async () => {
		setEmailError("");
		const normalizedEmail = normalizeEmail(email);
		const result = validateEmail(normalizedEmail);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}
		setIsSendingEmailOTP(true);
		try {
			if (!profileInfo?.email) await updateProfileInfo("email", normalizedEmail);
			const payload = await createPayload({
				url: AUTH_SUB_URL.SENDOTP_ENTITY("email"),
				data: {
					entity_value: normalizedEmail,
				},
			});
			const response = await apiService(payload);
			if (response?.status === 200) {
				navigate(ROUTE_PATHS.OTP_VERIFICATION, {
					state: {
						email: (email || "").trim(),
						user_id: user_id,
					},
				});
			}
		} finally {
			setIsSendingEmailOTP(false);
		}
	};

	const handleContinue = async () => {
		// if (isPhoneVerified || isEmailVerified) {
		// 	console.warn("At least one verified, navigating to home");
		// 	navigate(ROUTE_PATHS.HOME, {
		// 		state: { auth: true },
		// 	});
		// 	return;
		// }
		// const payload = await createPayload({
		// 	url: AUTH_SUB_URL.USER_INFO_UPDATE,
		// 	method: "put",
		// 	data: {
		// 		mobile_no: phoneNumber != "" ? selectedCountry.dialCode + phoneNumber : "",
		// 		email: email,
		// 		is_mobile_verified: isPhoneVerified,
		// 		is_email_verified: isEmailVerified,
		// 	},
		// });
		// const response = await apiService(payload);

		// if (response?.status >= 200 && response?.status < 300) {
		// 	console.warn("User info updated successfully:", response);
		navigate(ROUTE_PATHS.HIERARCHY_HOME);
		// navigate(ROUTE_PATHS.CREATE_HIERARCHY, {
		// 	auth: true,
		// });
		// } else {
		// 	//console.error("Failed to update user info:", response);
		// }
	};

	const handleSkip = () => {
		navigate(ROUTE_PATHS.HIERARCHY_HOME);
		// navigate(ROUTE_PATHS.HOME);
	};

	return (
		<AuthLayout>
			<div {...elementProps("VerificationScreen_Container")} className=" w-full max-w-lg">
				<div className="my-5 ">
					<div className="flex items-center gap-2 ">
						<button
							{...elementProps("VerificationScreen_Back_Button")}
							onClick={goBack}
							className="flex items-center gap-1 mb-6 transition-opacity hover:opacity-70 pr-3"
							style={{ color: theme.colors.textPrimary }}
						>
							<ArrowLeft size={20} />
						</button>
						{/* Header */}
						<h1
							className="text-2xl sm:text-3xl font-bold mb-8"
							style={{ color: theme.colors.primaryBrand }}
						>
							Contact Verification
						</h1>
					</div>

					<div
						className="rounded-2xl p-4 "
						style={{
							background: theme.colors.card1,
						}}
					>
						{/* Mobile Number Section */}
						<div className=" rounded-xl p-3 ">
							<div className="flex items-center gap-x-2  p-2">
								<Phone size={15} style={{ color: theme.colors.primaryBrand }} />
								<label
									className="block text-[3.8vw] sm:text-sm  font-bold"
									style={{ color: theme.colors.textPrimary }}
								>
									Mobile Number
								</label>
							</div>
							<div className="flex items-center p-1 rounded-lg mb-3 gap-2 ">
								<button
									{...elementProps("VerificationScreen_Button_Button")}
									type="button"
									className="py-2.5 px-4 text-[4vw]  shadow  sm:text-base"
									style={{
										color: theme.colors.textPrimary,
										borderRadius: theme.buttons.inputsField.radius,
										backgroundColor: theme.mode === "light" ? theme.colors.card1 : theme.colors.card2,
										shadowColor: theme.mode === "light" ? theme.colors.shadow6 : theme.colors.shadow8,
									}}
								>
									{"+" + selectedCountry.dialCode}
								</button>
								<input
									{...elementProps("VerificationScreen_PhoneInput")}
									type="tel"
									className={`block w-full  py-2.5 px-4 shadow  rounded-lg placeholder-gray-400 transition-colors text-sm sm:text-base ${
										isPhoneVerified ? "opacity-60" : ""
									}`}
									placeholder="Phone number"
									value={getLocalPhoneNumber(phoneNumber)}
									onChange={(e) => {
										setPhoneNumber(normalizePhone(e.target.value).slice(0, 10));
										setPhoneError("");
									}}
									maxLength={10}
									disabled={isPhoneVerified}
									style={{
										color: theme.colors.textPrimary,
										borderRadius: theme.buttons.inputsField.radius,
										backgroundColor: theme.mode === "light" ? theme.colors.card1 : theme.colors.card2,
										shadowColor: theme.mode === "light" ? theme.colors.shadow6 : theme.colors.shadow8,
										"--placeholder-color": theme.colors.textSecondary,
										// border: `1px solid ${theme.colors.border}`,
									}}
								/>
							</div>
							{phoneError && (
								<p className="text-red-500 text-[3.2vw] sm:text-xs mb-2">{phoneError}</p>
							)}
							<button
								{...elementProps("VerificationScreen_SendPhoneOTPButton")}
								type="button"
								className={`w-full shadow text-center rounded-lg py-3  cursor-pointer px-4 text-[4vw] sm:text-base mb-3 ${
									(!isPhoneValid() && !isPhoneVerified) || isSendingPhoneOTP ? "opacity-50" : ""
								}`}
								onClick={handleSendPhoneOTP}
								disabled={!isPhoneValid() || isPhoneVerified || isSendingPhoneOTP}
								style={{
									border: `1px solid ${
										isPhoneVerified
											? theme.colors.green // verified → one color
											: isPhoneValid()
												? theme.colors.primaryBrand // valid but not verified → different color
												: theme.colors.primaryBrand // neither → default
									}`,
									backgroundColor: theme.colors.card1,
									borderRadius: theme.buttons.inputsField.radius,
								}}
							>
								<div className="flex items-center justify-center gap-1">
									{isSendingPhoneOTP ? (
										<svg
											className="animate-spin"
											width="20"
											height="20"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth="2"
											style={{ color: theme.colors.primaryBrand }}
										>
											<circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
											<path d="M12 2a10 10 0 0 1 10 10" />
										</svg>
									) : isPhoneVerified ? (
										<CheckCircle size={20} style={{ color: theme.colors.green }} />
									) : (
										<Send size={20} style={{ color: theme.colors.primaryBrand }} />
									)}
									<span
										className="text-[3.5vw] sm:text-sm"
										style={{
											color: isPhoneVerified ? theme.colors.green : theme.colors.primaryBrand,
											fontWeight: isPhoneVerified ? 600 : isSendingPhoneOTP ? 500 : 400,
										}}
									>
										{isPhoneVerified ? "Verified" : isSendingPhoneOTP ? "Sending..." : "Send OTP"}
									</span>
								</div>
							</button>
						</div>
						<div className="flex items-center gap-3 px-3 py-1">
							<div className="flex-1 h-px" style={{ backgroundColor: theme.colors.divider1 }} />
							<span
								className="text-[3.5vw] sm:text-sm font-semibold px-2"
								style={{
									color: theme.colors.primaryBrand,
									backgroundColor: theme.colors.divider1,
									padding: "0 18px",
									borderRadius: theme.buttons.borderRadius,
								}}
							>
								And
							</span>
							<div className="flex-1 h-px" style={{ backgroundColor: theme.colors.divider1 }} />
						</div>

						{/* Email Address Section */}
						<div className=" rounded-xl p-3">
							<div className="flex items-center gap-x-2  px-2 py-3">
								<Mail size={15} style={{ color: theme.colors.primaryBrand }} />
								<label
									className="block text-[3.8vw] sm:text-sm  font-bold"
									style={{ color: theme.colors.textPrimary }}
								>
									Email Address
								</label>
							</div>
							<input
								{...elementProps("VerificationScreen_EmailInput")}
								type="email"
								className={`w-full shadow rounded-lg px-4 py-3 text-[4vw] sm:text-base mb-3 outline-none ${
									isEmailVerified ? "opacity-60" : ""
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
								style={{
									// border: `1px solid ${theme.colors.border}`,
									color: theme.colors.textPrimary,
									borderRadius: theme.buttons.inputsField.radius,
									backgroundColor: theme.mode === "light" ? theme.colors.card1 : theme.colors.card2,
									shadowColor: theme.mode === "light" ? theme.colors.shadow6 : theme.colors.shadow8,
									"--placeholder-color": theme.colors.textSecondary,
								}}
							/>
							{emailError && (
								<p className="text-red-500 text-[3.2vw] sm:text-xs mb-2">{emailError}</p>
							)}
							<button
								{...elementProps("VerificationScreen_SendEmailOTPButton")}
								type="button"
								className={`w-full text-center shadow rounded-lg py-3 cursor-pointer px-4 text-[4vw] sm:text-base mb-3 ${
									(!isEmailValid() && !isEmailVerified) || isSendingEmailOTP ? "opacity-50" : ""
								}`}
								onClick={handleSendEmailOTP}
								disabled={!isEmailValid() || isEmailVerified || isSendingEmailOTP}
								style={{
									// border: `1px solid ${isEmailVerified ? theme.colors.textSecondary : theme.colors.border}`,
									backgroundColor: theme.colors.card1,
									borderRadius: theme.buttons.inputsField.radius,
									border: `1px solid ${isEmailVerified ? theme.colors.green : isEmailValid() ? theme.colors.primaryBrand : theme.colors.primaryBrand}`,
								}}
							>
								<div className="flex items-center justify-center gap-1">
									{isSendingEmailOTP ? (
										<svg
											className="animate-spin"
											width="20"
											height="20"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth="2"
											style={{ color: theme.colors.primaryBrand }}
										>
											<circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
											<path d="M12 2a10 10 0 0 1 10 10" />
										</svg>
									) : isEmailVerified ? (
										<CheckCircle size={20} style={{ color: theme.colors.green }} />
									) : (
										<Send size={20} style={{ color: theme.colors.primaryBrand }} />
									)}
									<span
										className="text-[3.5vw] sm:text-sm"
										style={{
											color: isEmailVerified ? theme.colors.green : theme.colors.primaryBrand,
											fontWeight: isEmailVerified ? 600 : isSendingEmailOTP ? 500 : 400,
										}}
									>
										{isEmailVerified ? "Verified" : isSendingEmailOTP ? "Sending..." : "Send OTP"}
									</span>
								</div>
							</button>
						</div>
					</div>
					<ConfirmationModal
						visible={skipAlertVisible}
						onConfirm={handleSkip}
						onCancel={() => setAlertVisible(false)}
						theme={theme}
						icon={<Trash className="w-6 h-6 text-red-500" />}
						message={
							"Are you sure you want to skip verification? You can verify your contact details later from settings."
						}
						title={"Skip Verification"}
						button1={"Yes, Skip"}
						button2={"No, Go Back"}
					/>

					{/* Continue Button */}
					<button
						{...elementProps("VerificationScreen_ContinueButton")}
						type="button"
						className="w-full rounded-lg py-4 text-center mt-10 transition-colors cursor-pointer"
						onClick={handleContinue}
						style={{
							background: theme.colors.primaryBrand,
							borderRadius: theme.buttons.borderRadius,
							opacity: isPhoneVerified || isEmailVerified ? 1 : 0.5,
						}}
						disabled={!(isPhoneVerified || isEmailVerified)}
					>
						<span
							className="text-[4.2vw] sm:text-base font-semibold"
							style={{ color: theme.colors.textButton }}
						>
							Continue
						</span>
					</button>

					{/* Skip Link */}
					{!(isEmailVerified || isPhoneVerified) && (
						<button
							{...elementProps("VerificationScreen_SkipButton")}
							type="button"
							className="w-full text-center mt-4 py-2"
							onClick={() => {
								setAlertVisible(true);
							}}
						>
							<span
								className="text-[3.8vw] sm:text-sm underline"
								style={{ color: theme.colors.text }}
							>
								Skip
							</span>
						</button>
					)}
				</div>
			</div>
		</AuthLayout>
	);
};

export default VerificationScreen;
