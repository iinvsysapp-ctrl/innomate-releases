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
import { ROUTE_PATHS } from "../../routes/routePaths";
import AuthLayout from "../../layouts/AuthLayout";
import { apiService } from "../../../../../packages/shared/src/commonService/apiService/api_service";

const ForgetPassOTP = () => {
	const navigate = useNavigate();
	const location = useLocation();

	const [phoneNumber, setPhoneNumber] = useState("");
	const [selectedCountry] = useState(DEFAULT_COUNTRY);
	const [email, setEmail] = useState("");
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [type, setType] = useState(location?.state?.Type || "Mobile");
	const user_id = location?.state?.user_id || "";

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
		if (!email || email.trim() === "") return false;
		const result = validateEmail(email);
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
					phoneNumber: selectedCountry.dialCode + " " + phoneNumber,
					tag: "ForgetPass",
					user_id: user_id,
				},
			});
		} else {
			console.error("Failed to send OTP to phone:", response);
		}
	};

	const handleSendEmailOTP = async () => {
		setEmailError("");
		const result = validateEmail(email);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}

		const payload = await createPayload({
			url: AUTH_SUB_URL.SEND_OTP_FORGOT_PASSWORD("email"),
			data: {
				entity_value: email,
				user_id: user_id,
			},
		});

		// const response = await apiService(payload);
		// if (response?.status >= 200 && response?.status <= 299) {
		console.warn("OTP sent successfully to email:", email);

		navigate(ROUTE_PATHS.OTP_VERIFICATION, {
			state: {
				email: email,
				tag: "ForgetPass",
				user_id: user_id,
			},
		});
		// } else {
		// }
	};

	const isValid = type === "Mobile" ? isPhoneValid() : isEmailValid();

	return (
		<AuthLayout>
			<div className="min-h-screen bg-gray-100 flex items-center justify-center px-6">
				<div className="w-full max-w-md bg-white p-8 rounded-xl shadow-md">
					{type === "Mobile" ? (
						<>
							<h2 className="text-2xl font-medium text-[#C9A97E] mb-2">Enter your mobile number</h2>
							<p className="text-sm text-gray-600 mb-8">We will send a 4-digit verification code</p>

							<label className="text-sm font-medium text-gray-700 mb-2 block">Mobile Number</label>

							<div className="flex items-center border border-gray-300 rounded-lg bg-white mb-2">
								<div className="flex items-center px-3 py-3 border-r border-gray-300">
									<span className="font-medium text-gray-700">{selectedCountry.dialCode}</span>
								</div>

								<input
									type="tel"
									placeholder="Enter your number"
									className="flex-1 px-4 py-3 outline-none text-gray-800"
									value={phoneNumber}
									onChange={(e) => setPhoneNumber(e.target.value)}
									maxLength={10}
								/>
							</div>

							{phoneError && <p className="text-red-500 text-sm mt-1">{phoneError}</p>}
						</>
					) : (
						<>
							<h2 className="text-2xl font-medium text-[#C9A97E] mb-2">Enter your email address</h2>
							<p className="text-sm text-gray-600 mb-8">We will send a 4-digit verification code</p>

							<label className="text-sm font-medium text-gray-700 mb-2 block">Email Address</label>

							<div className="border border-gray-300 rounded-lg bg-white mb-2">
								<input
									type="email"
									placeholder="Enter your email"
									className="w-full px-4 py-3 outline-none text-gray-800"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
								/>
							</div>

							{emailError && <p className="text-red-500 text-sm mt-1">{emailError}</p>}
						</>
					)}

					<button
						onClick={() => {
							type === "Mobile" ? handleSendPhoneOTP() : handleSendEmailOTP();
						}}
						disabled={!isValid}
						className={`w-full mt-6 py-4 rounded-lg flex items-center justify-center gap-2 font-semibold text-white transition 
            ${isValid ? "bg-[#C9A97E] hover:opacity-90" : "bg-gray-300 cursor-not-allowed"}`}
					>
						<FaPaperPlane />
						Send OTP
					</button>
				</div>
			</div>
		</AuthLayout>
	);
};

export default ForgetPassOTP;
