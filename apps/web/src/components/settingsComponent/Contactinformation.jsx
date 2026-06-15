import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiCheckCircle } from "react-icons/fi";
import { HiOutlineDeviceMobile } from "react-icons/hi";
import { MdOutlineEmail } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { useTheme } from "@innomate/theme";
import { apiService, getUserInfo, setProfileInfo, elementProps } from "@packages/shared";
import {
	validateEmail,
	validatePhoneNumberByCountry,
	COUNTRIES,
	DEFAULT_COUNTRY,
	createPayload,
	AUTH_SUB_URL,
} from "@repo/auth";
import OTPVerificationModal from "./OTPVerificationModal";

const ContactCard = ({
	icon,
	title,
	description,
	children,
	error,
	isVerified,
	canVerify,
	onVerify,
	onPrimaryAction,
	primaryActionLabel,
	theme,
}) => (
	<motion.div
		// whileHover={{ scale: 1.01 }}
		style={{ backgroundColor: theme.colors.card1 }}
		className="rounded-[36px] p-6 flex items-center justify-between shadow-sm"
	>
		<div className="flex items-start gap-4 w-full">
			<div style={{ color: theme.colors.primaryBrand }} className="bg-[#f3e8d7] p-3 rounded-xl">
				{icon}
			</div>

			<div className="w-full">
				<h3 style={{ color: theme.colors.textPrimary }} className="font-semibold">
					{title}
				</h3>
				<p className="text-sm text-gray-500">{description}</p>
				{children}
				{error && (
					<p className="text-xs mt-1" style={{ color: theme.colors.red }}>
						{error}
					</p>
				)}
			</div>
		</div>

		<div className="flex flex-col items-end gap-3 ml-4">
			{isVerified ? (
				<div className="flex items-center gap-1 text-green-600 text-16">
					<FiCheckCircle /> Verified
				</div>
			) : (
				canVerify && (
					<button
						{...elementProps("Contactinformation_Verify_Button")}
						onClick={onVerify}
						className=" text-sm cursor-pointer"
						style={{
							color: theme.colors.blue,
							backgroundColor: theme.colors.greenLight,
							fontWeight: 600,
							borderRadius: "16px",
							padding: "4px 10px",
						}}
					>
						Verify
					</button>
				)
			)}

			<motion.button
				whileTap={{ scale: 1.01 }}
				whileHover={{ scale: 1.05 }}
				onClick={onPrimaryAction}
				className="border px-5 py-1.5 rounded-full text-sm hover:bg-[#c6a15b] hover:!text-white cursor-pointer "
				style={{
					border: `1px solid ${theme.colors.primaryBrand}`,
					color: theme.colors.primaryBrand,
				}}
			>
				{primaryActionLabel}
			</motion.button>
		</div>
	</motion.div>
);

const ContactInformation = () => {
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const [selectedCountry] = useState(DEFAULT_COUNTRY);

	const [isEditingPhone, setIsEditingPhone] = useState(false);
	const [isEditingEmail, setIsEditingEmail] = useState(false);

	const [tempPhone, setTempPhone] = useState("");
	const [tempEmail, setTempEmail] = useState("");

	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");

	const hasPhone = Boolean(profileInfo?.mobile_no?.trim());
	const hasEmail = Boolean(profileInfo?.email?.trim());
	const [otpOpen, setOtpOpen] = useState(false);
	const [otpType, setOtpType] = useState(null);
	const [otpValue, setOtpValue] = useState("");

	useEffect(() => {
		const fetchProfileInfo = async () => {
			const result = await getUserInfo();
			dispatch(setProfileInfo(result));
		};
		fetchProfileInfo();
	}, [dispatch]);

	const updateContactField = async (field, newValue) => {
		const payload = await createPayload({
			url: AUTH_SUB_URL.USER_INFO_UPDATE,
			method: "put",
			data: { [field]: newValue },
		});

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			dispatch(
				setProfileInfo({
					[field]: newValue,
					[field === "email" ? "is_email_verified" : "is_mobile_verified"]: false,
				}),
			);
			return true;
		}

		throw new Error("Failed to update contact information");
	};

	const handleChangePhone = async () => {
		if (!isEditingPhone) {
			setTempPhone(profileInfo?.mobile_no ? profileInfo.mobile_no.slice(-10) : "");
			setPhoneError("");
			setIsEditingPhone(true);
			return;
		}

		const sanitized = tempPhone.trim();
		const validation = validatePhoneNumberByCountry(sanitized, selectedCountry.code, COUNTRIES);
		if (!validation.isValid) {
			setPhoneError(validation.error);
			return;
		}

		const fullNumber = "91" + sanitized;
		if (fullNumber === profileInfo?.mobile_no) {
			setPhoneError("No changes made to phone number");
			return;
		}

		try {
			setPhoneError("");
			await updateContactField("mobile_no", fullNumber);
			setIsEditingPhone(false);
			setTempPhone("");
		} catch (error) {
			setPhoneError("Failed to update phone number. Please try again.");
		}
	};

	const handleChangeEmail = async () => {
		if (!isEditingEmail) {
			setTempEmail(profileInfo?.email ?? "");
			setEmailError("");
			setIsEditingEmail(true);
			return;
		}

		const sanitized = tempEmail.trim();
		const validation = validateEmail(sanitized);
		if (!validation.isValid) {
			setEmailError(validation.error);
			return;
		}

		if (sanitized === profileInfo?.email) {
			setEmailError("No changes made to email");
			return;
		}

		try {
			setEmailError("");
			await updateContactField("email", sanitized.toLowerCase());
			setIsEditingEmail(false);
			setTempEmail("");
		} catch (error) {
			setEmailError("Failed to update email. Please try again.");
		}
	};

	const handleSendPhoneOTP = async (resend = false) => {
		setPhoneError("");
		const fallbackTemp = tempPhone.trim();
		const phoneToVerify = profileInfo?.mobile_no || (fallbackTemp ? "91" + fallbackTemp : "");

		if (!phoneToVerify) {
			setPhoneError("Add a phone number before requesting OTP");
			return;
		}

		const validation = validatePhoneNumberByCountry(
			phoneToVerify.slice(-10),
			selectedCountry.code,
			COUNTRIES,
		);
		if (!validation.isValid) {
			setPhoneError(validation.error);
			return;
		}

		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.SENDOTP_ENTITY("mobile_no"),
				data: { entity_value: phoneToVerify },
			});
			const response = await apiService(payload);
			if (response?.status == 200) {
				setOtpType("phone");
				setOtpValue(phoneToVerify);
				console.log("OTP sent successfully to email:", resend);
				if (!resend) {
					setOtpOpen(true);
				}
			} else {
				setPhoneError("Failed to send OTP. Please try again.");
			}
		} catch (error) {
			console.error("Error sending OTP:", error);
		}
	};

	const handleSendEmailOTP = async (resend = false) => {
		setEmailError("");
		const rawEmailToVerify = (profileInfo?.email || tempEmail || "").trim();
		const emailToVerify = rawEmailToVerify.toLowerCase();

		if (!rawEmailToVerify) {
			setEmailError("Add an email address before requesting OTP");
			return;
		}

		const validation = validateEmail(emailToVerify);
		if (!validation.isValid) {
			setEmailError(validation.error);
			return;
		}

		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.SENDOTP_ENTITY("email"),
				data: { entity_value: emailToVerify },
			});
			const response = await apiService(payload);
			if (response?.status === 200) {
				setOtpType("email");
				setOtpValue(rawEmailToVerify);

				if (!resend) {
					setOtpOpen(true);
				}
			} else {
				setEmailError("Wait a few minutes and try again. Failed to send OTP.");
			}
		} catch (error) {
			setEmailError("Wait a few minutes and try again. Failed to send OTP.");
		}
	};

	const handleOtpClose = async (success) => {
		setOtpOpen(false);
		setOtpType(null);
		setOtpValue("");
		if (success) {
			try {
				const result = await getUserInfo();
				dispatch(setProfileInfo(result));
			} catch (error) {
				console.error("Failed to refresh profile info", error);
			}
		}
	};

	const phoneActionLabel = isEditingPhone ? "Save" : hasPhone ? "Change" : "Add";
	const emailActionLabel = isEditingEmail ? "Save" : hasEmail ? "Change" : "Add";

	return (
		<div {...elementProps("Contactinformation_Container")} className="space-y-4">
			<div>
				<h2 style={{ color: theme.colors.textPrimary }} className="text-xl font-semibold mt-4">
					Contact Information
				</h2>
				<p className="text-sm text-gray-500 mt-1">
					Manage your verified communication channels for notifications and recovery.
				</p>
			</div>
			<div className="grid grid-cols-1 gap-5 mt-6">
				<ContactCard
					icon={<HiOutlineDeviceMobile />}
					title="Mobile Number"
					description="Primary contact for SMS alerts"
					error={phoneError}
					isVerified={Boolean(profileInfo?.is_mobile_verified)}
					canVerify={hasPhone}
					onVerify={() => handleSendPhoneOTP(false)}
					onPrimaryAction={handleChangePhone}
					primaryActionLabel={phoneActionLabel}
					theme={theme}
				>
					{isEditingPhone ? (
						<div className="mt-2 flex items-center gap-3">
							<span style={{ color: theme.colors.textSecondary }} className="text-sm font-medium">
								+{selectedCountry.dialCode}
							</span>
							<input
								{...elementProps("Contactinformation_EnterPhoneNumber_Input")}
								value={tempPhone}
								onChange={(e) => {
									setTempPhone(e.target.value.replace(/\D/g, ""));
									setPhoneError("");
								}}
								maxLength={10}
								className="border rounded-2xl px-3 py-2 w-full"
								placeholder="Enter phone number"
								inputMode="numeric"
								style={{ color: theme.colors.textPrimary }}
							/>
						</div>
					) : (
						<p style={{ color: theme.colors.textPrimary }} className="mt-2 font-medium">
							{hasPhone
								? `+${selectedCountry.dialCode} ${profileInfo?.mobile_no?.slice(-10)}`
								: "Not added"}
						</p>
					)}
				</ContactCard>

				<ContactCard
					icon={<MdOutlineEmail />}
					title="Email Address"
					description="For account updates and password resets"
					error={emailError}
					isVerified={Boolean(profileInfo?.is_email_verified)}
					canVerify={hasEmail}
					onVerify={() => handleSendEmailOTP(false)}
					onPrimaryAction={handleChangeEmail}
					primaryActionLabel={emailActionLabel}
					theme={theme}
				>
					{isEditingEmail ? (
						<input
							{...elementProps("Contactinformation_EnterEmailAddress_Input")}
							value={tempEmail}
							onChange={(e) => {
								setTempEmail(e.target.value);
								setEmailError("");
							}}
							className="mt-2 border rounded-2xl px-3 py-2 w-full"
							placeholder="Enter email address"
							type="email"
							style={{ color: theme.colors.textPrimary }}
						/>
					) : (
						<p
							style={{ color: theme.colors.textPrimary }}
							className="mt-2 font-medium overflow-hidden text-ellipsis"
						>
							{profileInfo?.email || "Not added"}
						</p>
					)}
				</ContactCard>
			</div>
			<OTPVerificationModal
				open={otpOpen}
				onClose={handleOtpClose}
				phoneNumber={otpType === "phone" ? otpValue : ""}
				email={otpType === "email" ? otpValue : ""}
				resentOtp={
					otpType === "phone" ? () => handleSendPhoneOTP(true) : () => handleSendEmailOTP(true)
				}
			/>
		</div>
	);
};

export default ContactInformation;
