import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import { apiService, getUserInfo, setProfileInfo, elementProps } from "@packages/shared";
import {
	AUTH_SUB_URL,
	COUNTRIES,
	createPayload,
	DEFAULT_COUNTRY,
	validateEmail,
	validatePhoneNumberByCountry,
} from "@repo/auth";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../../config/fontConfig";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../../routes/routePaths";

const PhoneIcon = ({ className }) => (
	<svg
		className={className}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.8"
	>
		<rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
		<line x1="12" y1="18" x2="12.01" y2="18" strokeLinecap="round" strokeWidth="2.5" />
	</svg>
);
const MailIcon = ({ className }) => (
	<svg
		className={className}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.8"
	>
		<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
		<polyline points="22,6 12,13 2,6" />
	</svg>
);
const CheckCircleIcon = ({ className }) => (
	<svg
		className={className}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
	>
		<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
		<polyline points="22 4 12 14.01 9 11.01" />
	</svg>
);

const XIcon = ({ className }) => (
	<svg
		className={className}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
	>
		<line x1="18" y1="6" x2="6" y2="18" />
		<line x1="6" y1="6" x2="18" y2="18" />
	</svg>
);

const LoaderIcon = ({ className }) => (
	<svg
		className={className}
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
	>
		<path d="M21 12a9 9 0 1 1-6.219-8.56" />
	</svg>
);

// ─── OTP Modal ────────────────────────────────────────────────────────────────
// const OTPModal = ({ isOpen, onClose, onVerified, target, type, isVerifying, theme }) => {
// 	const [otp, setOtp] = useState(["", "", "", ""]);
// 	const [timer, setTimer] = useState(59);
// 	const [localLoading, setLocalLoading] = useState(false);
// 	const inputsRef = useRef([]);

// 	useEffect(() => {
// 		if (!isOpen) return;
// 		setOtp(["", "", "", ""]);
// 		setTimer(59);
// 		setLocalLoading(false);
// 		const interval = setInterval(() => setTimer((t) => (t > 0 ? t - 1 : 0)), 1000);
// 		return () => clearInterval(interval);
// 	}, [isOpen]);

// 	const handleChange = (val, idx) => {
// 		if (!/^\d?$/.test(val)) return;
// 		const next = [...otp];
// 		next[idx] = val;
// 		setOtp(next);
// 		if (val && idx < 4) inputsRef.current[idx + 1]?.focus();
// 	};

// 	const handleKeyDown = (e, idx) => {
// 		if (e.key === "Backspace" && !otp[idx] && idx > 0) {
// 			inputsRef.current[idx - 1]?.focus();
// 		}
// 	};

// 	const handlePaste = (e) => {
// 		const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 4);
// 		if (pasted.length === 4) {
// 			setOtp(pasted.split(""));
// 			inputsRef.current[3]?.focus();
// 		}
// 	};

// 	const handleVerify = async () => {
// 		setLocalLoading(true);
// 		await onVerified(otp.join(""));
// 		setLocalLoading(false);
// 	};

// 	const isComplete = otp.every((d) => d !== "");

// 	return (
// 		<AnimatePresence>
// 			{isOpen && (
// 				<>
// 					<motion.div
// 						initial={{ opacity: 0 }}
// 						animate={{ opacity: 1 }}
// 						exit={{ opacity: 0 }}
// 						style={{
// 							position: "fixed",
// 							inset: 0,
// 							backgroundColor: theme.colors.background + "40",
// 							backdropFilter: "blur(6px)",
// 							zIndex: 50,
// 						}}
// 						onClick={onClose}
// 					/>
// 					<motion.div
// 						initial={{ opacity: 0, scale: 0.88, y: 28 }}
// 						animate={{ opacity: 1, scale: 1, y: 0 }}
// 						exit={{ opacity: 0, scale: 0.88, y: 28 }}
// 						transition={{ type: "spring", stiffness: 320, damping: 30 }}
// 						style={{
// 							position: "fixed",
// 							inset: 0,
// 							zIndex: 51,
// 							display: "flex",
// 							alignItems: "center",
// 							justifyContent: "center",
// 							padding: "16px",
// 							pointerEvents: "none",
// 						}}
// 					>
// 						<div
// 							style={{
// 								background: "#1A1A18",
// 								border: "1px solid rgba(196,165,116,0.25)",
// 								borderRadius: "20px",
// 								padding: "36px 32px",
// 								width: "100%",
// 								maxWidth: "360px",
// 								pointerEvents: "auto",
// 								boxShadow: "0 32px 80px rgba(0,0,0,0.6)",
// 							}}
// 						>
// 							{/* Top gradient bar */}
// 							<div
// 								style={{
// 									height: "2px",
// 									background: "linear-gradient(90deg, transparent, #C4A574, transparent)",
// 									marginBottom: "28px",
// 									marginLeft: "-32px",
// 									marginRight: "-32px",
// 									marginTop: "-36px",
// 									borderRadius: "20px 20px 0 0",
// 								}}
// 							/>

// 							<div
// 								style={{
// 									display: "flex",
// 									justifyContent: "space-between",
// 									alignItems: "flex-start",
// 									marginBottom: "24px",
// 								}}
// 							>
// 								<div>
// 									<h3
// 										style={{
// 											color: "#F5F0E8",
// 											fontFamily: "'Playfair Display', serif",
// 											fontSize: "20px",
// 											fontWeight: 600,
// 											margin: 0,
// 										}}
// 									>
// 										Verify {type === "phone" ? "Mobile" : "Email"}
// 									</h3>
// 									<p
// 										style={{ color: "#8A8070", fontSize: "13px", marginTop: "6px", margin: "6px 0 0" }}
// 									>
// 										Code sent to <span style={{ color: "#C4A574", fontWeight: 500 }}>{target}</span>
// 									</p>
// 								</div>
// 								<button
// 									onClick={onClose}
// 									style={{
// 										background: "none",
// 										border: "none",
// 										cursor: "pointer",
// 										color: "#8A8070",
// 										padding: "4px",
// 										borderRadius: "8px",
// 										transition: "color 0.2s",
// 									}}
// 									onMouseEnter={(e) => (e.currentTarget.style.color = "#C4A574")}
// 									onMouseLeave={(e) => (e.currentTarget.style.color = "#8A8070")}
// 								>
// 									<XIcon className="" style={{ width: 20, height: 20, display: "block" }} />
// 								</button>
// 							</div>

// 							<div
// 								style={{
// 									display: "flex",
// 									gap: "10px",
// 									justifyContent: "center",
// 									marginBottom: "28px",
// 								}}
// 							>
// 								{otp.map((digit, i) => (
// 									<input
// 										key={i}
// 										ref={(el) => (inputsRef.current[i] = el)}
// 										type="text"
// 										inputMode="numeric"
// 										maxLength={1}
// 										value={digit}
// 										onChange={(e) => handleChange(e.target.value, i)}
// 										onKeyDown={(e) => handleKeyDown(e, i)}
// 										onPaste={i === 0 ? handlePaste : undefined}
// 										style={{
// 											width: "44px",
// 											height: "52px",
// 											textAlign: "center",
// 											fontSize: "22px",
// 											fontWeight: 700,
// 											background: "#111110",
// 											border: `1.5px solid ${digit ? "#C4A574" : "rgba(196,165,116,0.25)"}`,
// 											borderRadius: "10px",
// 											color: "#F5F0E8",
// 											outline: "none",
// 											transition: "border-color 0.2s, box-shadow 0.2s",
// 											boxShadow: digit ? "0 0 0 3px rgba(196,165,116,0.12)" : "none",
// 										}}
// 										onFocus={(e) => {
// 											e.target.style.borderColor = "#C4A574";
// 											e.target.style.boxShadow = "0 0 0 3px rgba(196,165,116,0.18)";
// 										}}
// 										onBlur={(e) => {
// 											e.target.style.borderColor = digit ? "#C4A574" : "rgba(196,165,116,0.25)";
// 											e.target.style.boxShadow = digit ? "0 0 0 3px rgba(196,165,116,0.12)" : "none";
// 										}}
// 									/>
// 								))}
// 							</div>

// 							<motion.button
// 								whileTap={{ scale: 0.97 }}
// 								onClick={handleVerify}
// 								disabled={!isComplete || localLoading}
// 								style={{
// 									width: "100%",
// 									padding: "13px",
// 									background: isComplete
// 										? "linear-gradient(135deg, #C4A574, #A88B5E)"
// 										: "rgba(196,165,116,0.2)",
// 									color: isComplete ? "#111110" : "#8A8070",
// 									border: "none",
// 									borderRadius: "12px",
// 									fontSize: "14px",
// 									fontWeight: 700,
// 									cursor: isComplete ? "pointer" : "not-allowed",
// 									letterSpacing: "0.04em",
// 									transition: "all 0.2s",
// 									display: "flex",
// 									alignItems: "center",
// 									justifyContent: "center",
// 									gap: "8px",
// 								}}
// 							>
// 								{localLoading ? (
// 									<>
// 										<LoaderIcon
// 											style={{ width: 16, height: 16, animation: "spin 1s linear infinite" }}
// 										/>
// 										Verifying…
// 									</>
// 								) : (
// 									"Verify & Continue"
// 								)}
// 							</motion.button>

// 							<div style={{ textAlign: "center", marginTop: "16px" }}>
// 								{timer > 0 ? (
// 									<span style={{ color: "#8A8070", fontSize: "13px" }}>
// 										Resend in <span style={{ color: "#C4A574", fontWeight: 600 }}>{timer}s</span>
// 									</span>
// 								) : (
// 									<button
// 										style={{
// 											background: "none",
// 											border: "none",
// 											cursor: "pointer",
// 											color: "#C4A574",
// 											fontSize: "13px",
// 											fontWeight: 500,
// 											textDecoration: "underline",
// 										}}
// 										onClick={() => setTimer(59)}
// 									>
// 										Resend OTP
// 									</button>
// 								)}
// 							</div>
// 						</div>
// 					</motion.div>
// 				</>
// 			)}
// 		</AnimatePresence>
// 	);
// };

const ContactField = ({
	icon,
	label,
	value,
	isVerified,
	isEditing,
	inputValue,
	onInputChange,
	onEdit,
	onSave,
	onCancel,
	onVerify,
	error,
	inputType,
	prefix,
	warning,
	hasValue,
	placeholder,
	isSaving,
	theme,
}) => {
	return (
		<div {...elementProps("ContactinformationMobile_Container")} style={{ padding: "22px 4px" }}>
			{/* Header */}
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					marginBottom: "16px",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
					<span style={{ color: theme.colors.textPrimary, display: "flex" }}>{icon}</span>
					<span
						style={{
							color: theme.colors.textPrimary,
							// fontFamily: "'Playfair Display', serif",
							fontSize: "15px",
							fontWeight: 600,
							letterSpacing: "0.02em",
						}}
					>
						{label}
					</span>
				</div>

				<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
					{isVerified ? (
						<motion.div
							initial={{ scale: 0.8, opacity: 0 }}
							animate={{ scale: 1, opacity: 1 }}
							style={{
								display: "flex",
								alignItems: "center",
								gap: "6px",
								backgroundColor: theme.colors.greenLight,
								borderRadius: theme.buttons.borderRadius,
								// borderRadius: "100px",
								padding: "4px 12px",
							}}
						>
							<CheckCircleIcon
								style={{ width: 13, height: 13, color: theme.colors.green, display: "block" }}
							/>
							<span
								style={{
									color: theme.colors.green,
									fontSize: "11px",
									fontWeight: 700,
									letterSpacing: "0.06em",
								}}
							>
								VERIFIED
							</span>
						</motion.div>
					) : (
						hasValue && (
							<motion.button
								whileTap={{ scale: 0.95 }}
								onClick={onVerify}
								style={{
									fontSize: "11px",
									fontWeight: 700,
									color: theme.colors.blue,
									backgroundColor: theme.colors.blueVeryLight,
									border: "1px solid rgba(56,189,248,0.2)",
									borderRadius: "100px",
									padding: "4px 12px",
									cursor: "pointer",
									letterSpacing: "0.06em",
									transition: "background 0.2s",
								}}
								onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(56,189,248,0.16)")}
								onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(56,189,248,0.08)")}
							>
								VERIFY
							</motion.button>
						)
					)}
				</div>
			</div>

			{/* Input / Display */}
			<AnimatePresence mode="wait">
				{isEditing ? (
					<motion.div
						key="editing"
						initial={{ opacity: 0, y: -6 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: 6 }}
						transition={{ duration: 0.18 }}
						style={{ marginBottom: "12px" }}
					>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								gap: "8px",
								background: "transparent",
								borderRadius: "12px",
								padding: "12px 16px",
								transition: "border-color 0.2s",
							}}
							onFocus={() => {}}
						>
							{prefix && (
								<span style={{ color: "#8A8070", fontSize: "14px", flexShrink: 0 }}>{prefix}</span>
							)}
							<input
								{...elementProps("ContactinformationMobile_Input")}
								autoFocus
								type={inputType || "text"}
								value={inputValue}
								onChange={(e) => onInputChange(e.target.value)}
								placeholder={placeholder}
								style={{
									background: "transparent",
									flex: 1,
									color: theme.colors.textPrimary,
									fontSize: "14px",
									border: "none",
									outline: "none",
									// fontFamily: "'DM Sans', sans-serif",
								}}
								onFocus={(e) => {
									e.target.parentElement.style.borderColor = "#C4A574";
									e.target.parentElement.style.boxShadow = "0 0 0 3px rgba(196,165,116,0.1)";
								}}
								onBlur={(e) => {
									e.target.parentElement.style.borderColor = error
										? "rgba(239,68,68,0.6)"
										: "rgba(196,165,116,0.5)";
									e.target.parentElement.style.boxShadow = "none";
								}}
							/>
						</div>
						<AnimatePresence>
							{error && (
								<motion.p
									initial={{ opacity: 0, height: 0 }}
									animate={{ opacity: 1, height: "auto" }}
									exit={{ opacity: 0, height: 0 }}
									style={{ color: "#f87171", fontSize: "12px", marginTop: "6px", padding: "0 4px" }}
								>
									{error}
								</motion.p>
							)}
						</AnimatePresence>
					</motion.div>
				) : (
					<motion.p
						key="display"
						initial={{ opacity: 0, y: 6 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -6 }}
						transition={{ duration: 0.18 }}
						style={{
							color: value ? "#8A8070" : "#4A4540",
							fontSize: "14px",
							marginBottom: "12px",
							padding: "0 4px",
							fontStyle: value ? "normal" : "italic",
						}}
					>
						{value || "Not set"}
					</motion.p>
				)}
			</AnimatePresence>

			{/* Action Buttons */}
			<div style={{ display: "flex", gap: "8px" }}>
				{isEditing ? (
					<>
						<motion.button
							whileTap={{ scale: 0.96 }}
							onClick={onSave}
							className="rounded-full w-full"
							disabled={isSaving}
							style={{
								flex: 1,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								gap: "8px",
								padding: "11px 20px",
								background: "transparent",
								color: theme.colors.primaryBrand,
								border: `1.5px solid ${theme.colors.primaryBrand}`,
								fontSize: "13px",
								fontWeight: 700,
								cursor: isSaving ? "not-allowed" : "pointer",
								opacity: isSaving ? 0.8 : 1,
								letterSpacing: "0.02em",
							}}
						>
							{isSaving ? "Saving…" : "Save"}
						</motion.button>
					</>
				) : (
					<motion.button
						whileTap={{ scale: 0.96 }}
						onClick={onEdit}
						className="w-full rounded-full text-center"
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: "8px",
							padding: "11px 20px",
							border: `1.5px solid ${theme.colors.primaryBrand}`,
							color: theme.colors.primaryBrand,

							background: "none",
							cursor: "pointer",
							fontSize: "13px",
							fontWeight: 500,
							transition: "all 0.2s",
						}}
						onMouseEnter={(e) => {
							e.currentTarget.style.background = `rgba(${theme.colors.primaryBrandRGB}, 0.06)`;
							e.currentTarget.style.borderColor = `rgba(${theme.colors.primaryBrandRGB}, 0.6)`;
						}}
						onMouseLeave={(e) => {
							e.currentTarget.style.background = "none";
							e.currentTarget.style.borderColor = `rgba(${theme.colors.primaryBrandRGB}, 0.3)`;
						}}
					>
						{hasValue ? "Change" : "Add"}
					</motion.button>
				)}
			</div>

			{warning && !isVerified && (
				<motion.p
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					style={{
						color: "#8A8070",
						fontSize: "12px",
						marginTop: "12px",
						padding: "0 4px",
						lineHeight: "1.6",
					}}
				>
					{warning}
				</motion.p>
			)}
		</div>
	);
};

export default function ContactInformation({ onBack }) {
	const dispatch = useDispatch();
	const profileInfoFromStore = useSelector((s) => s.user_state.profileInfo);
	const user_id = useSelector((s) => s.user_state.user_id);
	const { theme } = useTheme();

	const [isEditingPhone, setIsEditingPhone] = useState(false);
	const [isEditingEmail, setIsEditingEmail] = useState(false);
	const [tempPhone, setTempPhone] = useState("");
	const [tempEmail, setTempEmail] = useState("");
	const [phoneError, setPhoneError] = useState("");
	const [emailError, setEmailError] = useState("");
	const [isSavingPhone, setIsSavingPhone] = useState(false);
	const [isSavingEmail, setIsSavingEmail] = useState(false);
	const [profileInfo, setProfileInfoState] = useState(profileInfoFromStore || {});
	const [selectedCountry] = useState(DEFAULT_COUNTRY);
	const hasPhone = Boolean(profileInfo?.mobile_no?.trim());
	const hasEmail = Boolean(profileInfo?.email?.trim());

	// const [otpModal, setOtpModal] = useState({ open: false, type: null, target: "" });
	const [isSendingOtp, setIsSendingOtp] = useState(false);

	useEffect(() => {
		if (profileInfoFromStore && Object.keys(profileInfoFromStore).length) {
			setProfileInfoState(profileInfoFromStore);
		}
	}, [profileInfoFromStore]);
	const navigate = useNavigate();

	useEffect(() => {
		const fetchProfileInfo = async () => {
			try {
				const result = await getUserInfo();
				if (result && Object.keys(result).length) {
					setProfileInfoState(result);
					dispatch(setProfileInfo(result));
				}
			} catch (error) {
				console.error("Failed to fetch profile info", error);
			}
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
		return false;
	};

	// ── Phone handlers ──────────────────────────────────────────────────────────
	const handleEditPhone = () => {
		setTempPhone(profileInfo?.mobile_no?.slice(-10) ?? "");
		setPhoneError("");
		setIsEditingPhone(true);
	};

	const handleSavePhone = async () => {
		const result = validatePhoneNumberByCountry(tempPhone, selectedCountry.code, COUNTRIES);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}

		const fullNumber = selectedCountry.dialCode + tempPhone;
		if (fullNumber === profileInfo?.mobile_no) {
			setPhoneError("No changes made");
			return;
		}

		setIsSavingPhone(true);
		const ok = await updateContactField("mobile_no", fullNumber);
		setIsSavingPhone(false);

		if (ok) {
			setIsEditingPhone(false);
		} else {
			setPhoneError("Failed to update. Please try again.");
		}
	};

	const handleCancelPhone = () => {
		setIsEditingPhone(false);
		setPhoneError("");
	};

	const handleSendPhoneOTP = async () => {
		setPhoneError("");
		const phoneToVerify = profileInfo?.mobile_no || selectedCountry.dialCode + tempPhone;
		const result = validatePhoneNumberByCountry(
			phoneToVerify.slice(-10),
			selectedCountry.code,
			COUNTRIES,
		);
		if (!result.isValid) {
			setPhoneError(result.error);
			return;
		}

		setIsSendingOtp(true);
		const payload = await createPayload({
			url: AUTH_SUB_URL.SENDOTP_ENTITY("mobile_no"),
			data: { entity_value: phoneToVerify },
		});
		const response = await apiService(payload);
		setIsSendingOtp(false);

		if (response?.status === 200) {
			navigate(ROUTE_PATHS.OTP_VERIFICATION, {
				state: {
					phoneNumber: selectedCountry.dialCode + phoneToVerify,
					user_id: user_id,
				},
			});
			// setOtpModal({
			// 	open: true,
			// 	type: "phone",
			// 	target: `+${selectedCountry.dialCode} ${phoneToVerify.slice(-10)}`,
			// });
		} else {
			setPhoneError("Failed to send OTP. Please try again.");
		}
	};

	// ── Email handlers ──────────────────────────────────────────────────────────
	const handleEditEmail = () => {
		setTempEmail(profileInfo?.email ?? "");
		setEmailError("");
		setIsEditingEmail(true);
	};

	const handleSaveEmail = async () => {
		const normalizedTempEmail = (tempEmail || "").trim().toLowerCase();
		const result = validateEmail(normalizedTempEmail);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}
		if (normalizedTempEmail === (profileInfo?.email || "").trim().toLowerCase()) {
			setEmailError("No changes made");
			return;
		}

		setIsSavingEmail(true);
		const ok = await updateContactField("email", normalizedTempEmail);
		setIsSavingEmail(false);

		if (ok) {
			setIsEditingEmail(false);
		} else {
			setEmailError("Failed to update. Please try again.");
		}
	};

	const handleCancelEmail = () => {
		setIsEditingEmail(false);
		setEmailError("");
	};

	const handleSendEmailOTP = async () => {
		setEmailError("");
		const rawEmailToVerify = (profileInfo?.email || "").trim();
		const emailToVerify = rawEmailToVerify.toLowerCase();
		const result = validateEmail(emailToVerify);
		if (!result.isValid) {
			setEmailError(result.error);
			return;
		}

		setIsSendingOtp(true);
		const payload = await createPayload({
			url: AUTH_SUB_URL.SENDOTP_ENTITY("email"),
			data: { entity_value: emailToVerify },
		});
		const response = await apiService(payload);
		setIsSendingOtp(false);

		if (response?.status === 200) {
			navigate(ROUTE_PATHS.OTP_VERIFICATION, {
				state: {
					email: rawEmailToVerify,
					user_id: user_id,
				},
			});

			// setOtpModal({ open: true, type: "email", target: emailToVerify });
		} else {
			setEmailError("Wait a few minutes and try again.");
		}
	};

	// ── OTP verify ──────────────────────────────────────────────────────────────
	// const handleOTPVerified = async (otpCode) => {
	// 	// Replace with your real OTP verification API call
	// 	const payload = await createPayload({
	// 		url: AUTH_SUB_URL.VERIFYOTP_ENTITY(otpModal.type === "phone" ? "mobile_no" : "email"),
	// 		data: { otp: otpCode, user_id },
	// 	});
	// 	const response = await apiService(payload);
	// 	if (response?.status === 200) {
	// 		dispatch(
	// 			setProfileInfo({
	// 				[otpModal.type === "phone" ? "is_mobile_verified" : "is_email_verified"]: true,
	// 			}),
	// 		);
	// 		// setOtpModal({ open: false, type: null, target: "" });
	// 	}
	// };

	return (
		<>
			<div
				style={{
					backgroundColor: theme.colors.background,
				}}
				className=" h-full p-4"
			>
				<div className=" max-w-xl mx-auto">
					<motion.div
						initial={{ opacity: 0, y: -20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.45 }}
						className="flex justify-between py-3"
					>
						{onBack && (
							<motion.button
								onClick={onBack}
								style={{ color: theme.colors.textPrimary }}
								className=" hover:text-white transition-colors p-1"
							>
								<svg
									className="w-5 h-5"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth={2}
								>
									<path d="M19 12H5M12 5l-7 7 7 7" />
								</svg>
							</motion.button>
						)}
						<div>
							<h1
								className="font-semibold"
								style={{
									color: theme.colors.textPrimary,
									fontSize: FONT.SUBTITLE,
								}}
								className=" "
							>
								Contact Information
							</h1>
							{/* <p style={{ color: "#5A5248", fontSize: "12px", margin: "4px 0 0" }}>
								Manage your contact details
							</p> */}
						</div>
						<div className=""></div>
					</motion.div>

					<motion.div
						initial={{ opacity: 0, y: 28 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ delay: 0.2, duration: 0.55, type: "spring", stiffness: 200, damping: 28 }}
						className="mt-3 rounded-2xl"
						style={{
							backgroundColor: theme.colors.card1,
						}}
					>
						{/* Top shimmer */}

						<div style={{ padding: "0 20px" }}>
							{/* Phone */}
							<ContactField
								icon={<PhoneIcon style={{ width: 18, height: 18, display: "block" }} />}
								label="Mobile Number"
								value={
									hasPhone ? `+${selectedCountry.dialCode} ${profileInfo.mobile_no.slice(-10)}` : null
								}
								isVerified={profileInfo?.is_mobile_verified}
								isEditing={isEditingPhone}
								inputValue={tempPhone}
								onInputChange={(v) => {
									setTempPhone(v);
									setPhoneError("");
								}}
								onEdit={handleEditPhone}
								onSave={handleSavePhone}
								onCancel={handleCancelPhone}
								onVerify={handleSendPhoneOTP}
								error={phoneError}
								inputType="tel"
								prefix={`+${selectedCountry.dialCode}`}
								hasValue={hasPhone}
								placeholder="Enter 10-digit number"
								isSaving={isSavingPhone}
								theme={theme}
							/>

							{/* Divider */}
							<div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "4px 0" }}>
								<div
									style={{
										flex: 1,
										height: "1px",
										background: "linear-gradient(90deg, transparent, #2A2820)",
									}}
								/>
								<span
									style={{
										color: "#C4A574",
										fontSize: "12px",
										fontWeight: 700,
										background: "rgba(196,165,116,0.08)",
										border: "1px solid rgba(196,165,116,0.18)",
										borderRadius: "100px",
										padding: "4px 14px",
										letterSpacing: "0.04em",
									}}
								>
									And
								</span>
								<div
									style={{
										flex: 1,
										height: "1px",
										background: "linear-gradient(270deg, transparent, #2A2820)",
									}}
								/>
							</div>

							{/* Email */}
							<ContactField
								icon={<MailIcon style={{ width: 18, height: 18, display: "block" }} />}
								label="Email Address"
								value={profileInfo?.email || null}
								isVerified={profileInfo?.is_email_verified}
								isEditing={isEditingEmail}
								inputValue={tempEmail}
								onInputChange={(v) => {
									setTempEmail(v);
									setEmailError("");
								}}
								onEdit={handleEditEmail}
								onSave={handleSaveEmail}
								onCancel={handleCancelEmail}
								onVerify={handleSendEmailOTP}
								error={emailError}
								inputType="email"
								hasValue={hasEmail}
								placeholder="Enter email address"
								warning={
									!profileInfo?.is_email_verified
										? "If not verified, this address cannot be used for login."
										: null
								}
								isSaving={isSavingEmail}
								theme={theme}
							/>
						</div>

						{/* <div
							style={{
								height: "1px",
								background: "linear-gradient(90deg, transparent, #2A2820, transparent)",
							}}
						/> */}
					</motion.div>

					{/* ── Footer note ── */}
					<motion.p
						initial={{ opacity: 0 }}
						animate={{ opacity: 1 }}
						transition={{ delay: 0.5 }}
						style={{
							textAlign: "center",
							color: theme.colors.textPrimary,
							fontSize: "12px",
							margin: "24px 32px 32px",
							lineHeight: "1.7",
						}}
					>
						Keep at least one verified contact method to maintain access to your account.
					</motion.p>
				</div>
			</div>

			{/* OTP Modal */}
			{/* <OTPModal
				isOpen={otpModal.open}
				onClose={() => setOtpModal({ open: false, type: null, target: "" })}
				onVerified={handleOTPVerified}
				target={otpModal.target}
				type={otpModal.type}
				theme={theme}
			/> */}
		</>
	);
}
