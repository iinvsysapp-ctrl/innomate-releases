import { useEffect, useState } from "react";
import {
	COUNTRIES,
	validateEmail,
	validatePhoneNumberByCountry,
	DEFAULT_COUNTRY,
	createPayload,
	AUTH_SUB_URL,
} from "@repo/auth";
import { useNavigate, useLocation } from "react-router-dom";
import { FaPaperPlane } from "react-icons/fa";
import { FaSpinner } from "react-icons/fa";
import { ROUTE_PATHS } from "../../routes/routePaths";
import AuthLayout from "../../layouts/AuthLayout";
import { apiService, elementProps } from "@packages/shared";
import { useTheme } from "@innomate/theme";
import { ArrowLeft } from "lucide-react";
import { useGoBack } from "../../utils/navigation";

const ForgetPassOTP = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const { theme } = useTheme();
	const goBack = useGoBack();

	const [phoneNumber, setPhoneNumber] = useState("");
	const [selectedCountry] = useState(DEFAULT_COUNTRY);
	const [email, setEmail] = useState("");
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [type, setType] = useState(location?.state?.Type || "Mobile");
	const user_id = location?.state?.user_id || "";
	const { signIn } = location?.state || {};
	console.error("Received state in ForgetPassOTP component:", {
		Type: location?.state?.Type,
		user_id: location?.state?.user_id,
		signIn: location?.state?.signIn,
	});
	const [isSendingOTP, setIsSendingOTP] = useState(false);
	const normalizeEmail = (value = "") => value.trim().toLowerCase();

	useEffect(() => {
		setType(location?.state?.Type || "Mobile");
	}, [location?.state?.Type]);

	// Validation
	const isPhoneValid = () => {
		if (!phoneNumber || phoneNumber.trim() === "") return false;
		const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		return result.isValid;
	};

	// Check if email is valid
	const isEmailValid = () => {
		const normalizedEmail = normalizeEmail(email);
		if (!normalizedEmail) return false;
		const result = validateEmail(normalizedEmail);
		return result.isValid;
	};

	// const handleSendOTP = (type) => {
	// 	if (type === "Mobile") {
	// 		handleSendPhoneOTP();
	// 	} else if (type === "Email") {
	// 		handleSendEmailOTP();
	// 	}
	// };

	const handleSendPhoneOTP = async () => {
		setPhoneError("");
		const result = validatePhoneNumberByCountry(phoneNumber, selectedCountry.code, COUNTRIES);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}
		setIsSendingOTP(true);
		try {
			if (signIn) {
				const payload = await createPayload({
					url: AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD("mobile_no"),
					data: {
						entity_value: selectedCountry.dialCode + phoneNumber,
					},
				});
				const response = await apiService(payload);
				if (response?.status >= 200 && response?.status <= 299) {
					navigate(ROUTE_PATHS.OTP_VERIFICATION, {
						state: {
							phoneNumber: selectedCountry.dialCode + phoneNumber,
							tag: "SignIn",
						},
					});
				}
			} else {
				const payload = await createPayload({
					url: AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD("mobile_no"),
					data: {
						entity_value: selectedCountry.dialCode + phoneNumber,
						user_id: user_id,
					},
				});
				const response = await apiService(payload);
				if (response?.status >= 200 && response?.status <= 299) {
					navigate(ROUTE_PATHS.OTP_VERIFICATION, {
						state: {
							phoneNumber: selectedCountry.dialCode + phoneNumber,
							tag: "ForgetPass",
							user_id: user_id,
						},
					});
				}
			}
		} finally {
			setIsSendingOTP(false);
		}
	};

	const handleSendEmailOTP = async () => {
		setEmailError("");
		const rawEmail = (email || "").trim();
		const normalizedEmail = normalizeEmail(email);
		const result = validateEmail(normalizedEmail);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}
		setIsSendingOTP(true);
		if (signIn) {
			const payload = await createPayload({
				url: AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD("email"),
				data: {
					entity_value: normalizedEmail,
				},
			});
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				navigate(ROUTE_PATHS.OTP_VERIFICATION, {
					state: {
						email: rawEmail,
						tag: "SignIn",
					},
				});
			}
		}
		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD("email"),
				data: {
					entity_value: normalizedEmail,
					user_id: user_id,
				},
			});
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				navigate(ROUTE_PATHS.OTP_VERIFICATION, {
					state: {
						email: rawEmail,
						tag: "ForgetPass",
						user_id: user_id,
					},
				});
			}
		} finally {
			setIsSendingOTP(false);
		}
	};

	const isValid = type === "Mobile" ? isPhoneValid() : isEmailValid();

	return (
		<AuthLayout>
			<div {...elementProps("ForgetPassOTP_Container")} className=" flex justify-center items-baseline gap-2 w-full px-6">
				<button
					{...elementProps("ForgetPassOTP_Back_Button")}
					onClick={goBack}
					className=" w-[5%] text-left gap-1 transition-opacity hover:opacity-70 "
					style={{ color: theme.colors.text }}
				>
					<ArrowLeft size={20} />
				</button>
				<div className=" w-full  max-w-md  rounded-xl  ">
					{type === "Mobile" ? (
						<>
							<div className="flex items-baseline-last gap-4">
								<h2 className="text-2xl font-medium mb-2" style={{ color: theme.colors.primaryBrand }}>
									Enter your mobile number
								</h2>
							</div>
							<p className="text-sm mt-1" style={{ color: theme.colors.textPrimary }}>
								We will send a 4-digit verification code
							</p>

							<label
								className="text-sm font-medium my-4  block"
								style={{ color: theme.colors.textPrimary }}
							>
								Mobile Number
							</label>

							<div
								className="flex items-center p-1 rounded-lg mb-3 gap-2 "
								// style={{
								// border: `1px solid ${theme.colors.border}`,
								// backgroundColor: theme.colors.inputcolors.background,
								// borderRadius: theme.buttons.inputsField.radius,
								// }}
							>
								<button
									{...elementProps("ForgetPassOTP_Button_Button")}
									type="button"
									className="py-2.5 px-4 text-[2.5vw] sm:text-base"
									style={{
										// border: `1px solid ${theme.colors.border}`,
										color: theme.colors.textPrimary,
										borderRadius: theme.buttons.inputsField.radius,
										backgroundColor: theme.mode === "light" ? theme.colors.card1 : theme.colors.card2,
										shadowColor: theme.mode === "light" ? theme.colors.shadow6 : theme.colors.shadow8,
									}}
								>
									{selectedCountry.dialCode}
								</button>
								<input
									{...elementProps("ForgetPassOTP_PhoneInput")}
									type="text"
									inputMode="numeric"
									pattern="[0-9]*"
									className="block w-full  py-2.5 px-4 shadow  rounded-lg placeholder-gray-400 transition-colors text-sm sm:text-base "
									placeholder="Phone number"
									value={phoneNumber}
									onChange={(e) => {
										const value = e.target.value.replace(/\D/g, "");
										setPhoneNumber(value);
										setPhoneError("");
									}}
									maxLength={10}
									// disabled={isPhoneVerified}
									style={{
										color: theme.colors.textPrimary,
										borderRadius: theme.buttons.inputsField.radius,
										backgroundColor: theme.mode === "light" ? theme.colors.card1 : theme.colors.card2,
										shadowColor: theme.mode === "light" ? theme.colors.shadow6 : theme.colors.shadow8,
										// border: `1px solid ${theme.colors.border}`,
									}}
								/>
							</div>
							{phoneError && (
								<p className="text-red-500 text-[3.2vw] sm:text-xs mb-2">{phoneError}</p>
							)}
						</>
					) : (
						<>
							<h2 className="text-2xl font-medium mb-2" style={{ color: theme.colors.primaryBrand }}>
								Enter your email address
							</h2>
							<p className="text-sm mb-8" style={{ color: theme.colors.text }}>
								We will send a 4-digit verification code
							</p>

							<label className="text-sm font-medium mb-2 block" style={{ color: theme.colors.text }}>
								Email Address
							</label>

							<div
								className="rounded-lg mb-2"
								style={{
									// border: `1px solid ${theme.colors.border}`,
									backgroundColor: theme.colors.card1,
									borderRadius: theme.buttons.inputsField.radius,
								}}
							>
								<input
									{...elementProps("ForgetPassOTP_EmailInput")}
									type="email"
									placeholder="Enter your email"
									className="w-full px-4 py-3 outline-none"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									style={{
										color: theme.colors.textPrimary,
										borderRadius: theme.buttons.inputsField.radius,
										backgroundColor: theme.mode === "light" ? theme.colors.card1 : theme.colors.card2,
										shadowColor: theme.mode === "light" ? theme.colors.shadow6 : theme.colors.shadow8,
									}}
								/>
							</div>

							{emailError && <p className="text-red-500 text-sm mt-1">{emailError}</p>}
						</>
					)}

					<button
						{...elementProps("ForgetPassOTP_SendOTPButton")}
						onClick={() => {
							type === "Mobile" ? handleSendPhoneOTP() : handleSendEmailOTP();
						}}
						disabled={!isValid || isSendingOTP}
						className="w-full mt-6 py-4 rounded-lg flex items-center justify-center gap-2 font-semibold text-white transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
						style={{
							background: theme.colors.primaryBrand,
							opacity: isValid && !isSendingOTP ? 1 : 0.6,
							color: theme.colors.textButton,
							borderRadius: theme.buttons.borderRadius,
						}}
					>
						{isSendingOTP ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
						{isSendingOTP ? "Sending..." : "Send OTP"}
					</button>
				</div>
			</div>
		</AuthLayout>
	);
};

export default ForgetPassOTP;
