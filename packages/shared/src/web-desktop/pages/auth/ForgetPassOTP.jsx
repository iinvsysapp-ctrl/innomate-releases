import React, { useEffect, useState } from "react";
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
import { AuthLayout } from "../../layouts";
import { ROUTE_PATHS } from "../../routes/routePaths";

const ForgetPassOTP = () => {
	const navigate = useNavigate();
	const location = useLocation();

	const [phoneNumber, setPhoneNumber] = useState("");
	const [selectedCountry] = useState(DEFAULT_COUNTRY);
	const [email, setEmail] = useState("");
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [type, setType] = useState(location?.state?.Type || "Mobile");

	useEffect(() => {
		setType(location?.state?.Type || "Mobile");
	}, [location?.state?.Type]);

	// Validation
	const isPhoneValid = () => {
		if (!phoneNumber.trim()) return false;
		const result = validatePhoneNumberByCountry(
			phoneNumber,
			selectedCountry.dialCode,
			COUNTRIES,
		);
		return result.isValid;
	};

	const isEmailValid = () => {
		if (!email.trim()) return false;
		const result = validateEmail(email);
		return result.isValid;
	};

	const handleSendOTP = async () => {
		if (type === "Mobile") {
			setPhoneError("");
			const result = validatePhoneNumberByCountry(
				phoneNumber,
				selectedCountry.dialCode,
				COUNTRIES,
			);

			if (!result.isValid) {
				setPhoneError(result.error);
				return;
			}

			const payload = await createPayload(AUTH_SUB_URL.SENDOTP, {
				key: "mobile",
				value: selectedCountry.dialCode + phoneNumber,
			});

			console.log("Phone OTP Payload:", payload);

			navigate(ROUTE_PATHS.OTP_VERIFICATION, {
				state: {
					phoneNumber: selectedCountry.dialCode + " " + phoneNumber,
					tag: "ForgetPass",
				},
			});
		} else {
			setEmailError("");
			const result = validateEmail(email);

			if (!result.isValid) {
				setEmailError(result.error);
				return;
			}

			const payload = await createPayload(AUTH_SUB_URL.SENDOTP, {
				key: "email",
				value: email,
			});

			console.log("Email OTP Payload:", payload);

			navigate(ROUTE_PATHS.OTP_VERIFICATION, {
				state: {
					email: email,
					tag: "ForgetPass",
				},
			});
		}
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
									<span className="mr-2 text-lg">🇮🇳</span>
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
						onClick={handleSendOTP}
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
