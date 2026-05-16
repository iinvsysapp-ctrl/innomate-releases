import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";
import { useTheme } from "@innomate/theme";
import {
	API_SUB_URL,
	apiService,
	setUserToken,
	storage,
	elementProps,
} from "@packages/shared";
import { AUTH_SUB_URL } from "@repo/auth";
import { useDispatch, useSelector } from "react-redux";

const CHANGE_PASSWORD_VALIDATION = {
	MIN_LENGTH: 8,
	MAX_LENGTH: 32,
	MIN_STRING: "Must be at least 8 characters",
	MAX_STRING: "Must be at most 32 characters",
	CURRENT_PASS_REQ_STRING: "Current password is required",
	NEW_PASS_REQ_STRING: "New password is required",
	NEW_PASS_DIFF_STRING: "New password must differ from current password",
	CONFIRM_PASS_REQ_STRING: "Please confirm your password",
	CONFIRM_PASS_NOT_MATCH: "Passwords do not match",
	PASS_MUST_INCLUDES: "Must include a number, letter and special character (!%$@#&*)",
	PASSWORD: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[!%$@#&*])[A-Za-z\d!%$@#&*]{8,}$/,
};

const EyeIcon = () => (
	<svg
		width="18"
		height="18"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.8"
	>
		<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
		<circle cx="12" cy="12" r="3" />
	</svg>
);
const EyeOffIcon = () => (
	<svg
		width="18"
		height="18"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.8"
	>
		<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
		<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
		<line x1="1" y1="1" x2="23" y2="23" />
	</svg>
);
const XIcon = ({ theme }) => (
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke={theme.colors.textPrimary}
		strokeWidth="2"
	>
		<line x1="18" y1="6" x2="6" y2="18" />
		<line x1="6" y1="6" x2="18" y2="18" />
	</svg>
);
const LockIcon = () => (
	<svg
		width="28"
		height="28"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.5"
	>
		<rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
		<path d="M7 11V7a5 5 0 0 1 10 0v4" />
	</svg>
);
const ShieldCheckIcon = () => (
	<svg
		width="28"
		height="28"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.5"
	>
		<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
		<polyline points="9 12 11 14 15 10" />
	</svg>
);
const KeyIcon = () => (
	<svg
		width="28"
		height="28"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="1.5"
	>
		<circle cx="7.5" cy="15.5" r="5.5" />
		<path d="M21 2L13 10" />
		<path d="M21 2L19 4l-2.5-2.5L18 0l3 2z" />
		<path d="M15 8l-3.5 3.5" />
	</svg>
);
const SpinnerIcon = () => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
		className="animate-spin"
	>
		<path d="M21 12a9 9 0 1 1-6.219-8.56" />
	</svg>
);
const ArrowLeftIcon = () => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
	>
		<line x1="19" y1="12" x2="5" y2="12" />
		<polyline points="12 19 5 12 12 5" />
	</svg>
);
const CheckIcon = () => (
	<svg
		width="16"
		height="16"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2.5"
	>
		<polyline points="20 6 9 17 4 12" />
	</svg>
);

// ── Validation Schemas ────────────────────────────────────────────────────────
const changePasswordSchema = Yup.object({
	currentPassword: Yup.string()
		.required(CHANGE_PASSWORD_VALIDATION.CURRENT_PASS_REQ_STRING)
		.min(CHANGE_PASSWORD_VALIDATION.MIN_LENGTH, CHANGE_PASSWORD_VALIDATION.MIN_STRING)
		.max(CHANGE_PASSWORD_VALIDATION.MAX_LENGTH, CHANGE_PASSWORD_VALIDATION.MAX_STRING),
	newPassword: Yup.string()
		.required(CHANGE_PASSWORD_VALIDATION.NEW_PASS_REQ_STRING)
		.min(CHANGE_PASSWORD_VALIDATION.MIN_LENGTH, CHANGE_PASSWORD_VALIDATION.MIN_STRING)
		.max(CHANGE_PASSWORD_VALIDATION.MAX_LENGTH, CHANGE_PASSWORD_VALIDATION.MAX_STRING)
		.notOneOf([Yup.ref("currentPassword")], CHANGE_PASSWORD_VALIDATION.NEW_PASS_DIFF_STRING)
		.matches(CHANGE_PASSWORD_VALIDATION.PASSWORD, CHANGE_PASSWORD_VALIDATION.PASS_MUST_INCLUDES),
	confirmPassword: Yup.string()
		.required(CHANGE_PASSWORD_VALIDATION.CONFIRM_PASS_REQ_STRING)
		.oneOf([Yup.ref("newPassword")], CHANGE_PASSWORD_VALIDATION.CONFIRM_PASS_NOT_MATCH),
});

const securityQuestionSchema = Yup.object({
	school: Yup.string().required("School name is required"),
	movie: Yup.string().required("Movie name is required"),
});

const resetPasswordSchema = Yup.object({
	newPassword: Yup.string()
		.required(CHANGE_PASSWORD_VALIDATION.NEW_PASS_REQ_STRING)
		.min(CHANGE_PASSWORD_VALIDATION.MIN_LENGTH, CHANGE_PASSWORD_VALIDATION.MIN_STRING)
		.max(CHANGE_PASSWORD_VALIDATION.MAX_LENGTH, CHANGE_PASSWORD_VALIDATION.MAX_STRING)
		.matches(CHANGE_PASSWORD_VALIDATION.PASSWORD, CHANGE_PASSWORD_VALIDATION.PASS_MUST_INCLUDES),
	confirmPassword: Yup.string()
		.required(CHANGE_PASSWORD_VALIDATION.CONFIRM_PASS_REQ_STRING)
		.oneOf([Yup.ref("newPassword")], CHANGE_PASSWORD_VALIDATION.CONFIRM_PASS_NOT_MATCH),
});

// ── Shared PasswordField ──────────────────────────────────────────────────────
const PasswordField = ({
	label,
	name,
	register,
	error,
	show,
	onToggle,
	placeholder,
	autoFocus,
	theme,
}) => (
	<div className="w-full mb-4 ">
		{/* {label && (
			<label
				style={{ color: theme.colors.textPrimary }}
				className="block text-xs font-semibold tracking-widest  mb-2 uppercase"
			>
				{label}
			</label>
		)} */}
		<div
			style={{ backgroundColor: theme.colors.card1 }}
			className={`
        flex items-center gap-3 px-4 py-3.5 rounded-xl
     transition-all duration-200
        ${
									error
										? "border-red-500/50 focus-within:border-red-500/80 focus-within:shadow-[0_0_0_3px_rgba(239,68,68,0.1)]"
										: "border-[#2A2820] focus-within:border-[#C4A574]/60 focus-within:shadow-[0_0_0_3px_rgba(196,165,116,0.1)]"
								}
      `}
		>
			<input
				{...elementProps("ChangePasswordMobile_Input1")}
				{...register(name)}
				type={show ? "text" : "password"}
				placeholder={placeholder}
				style={{ color: theme.colors.textPrimary }}
				// autoFocus={autoFocus}
				className="
          flex-1 bg-transparent   text-sm outline-none
           
        "
			/>
			<button
				{...elementProps("ChangePasswordMobile_Toggle_Button")}
				type="button"
				onClick={onToggle}
				style={{ color: theme.colors.textSecondary }}
				className=" transition-colors shrink-0"
			>
				{show ? <EyeIcon /> : <EyeOffIcon />}
			</button>
		</div>
		<AnimatePresence>
			{error && (
				<motion.p
					initial={{ opacity: 0, height: 0, marginTop: 0 }}
					animate={{ opacity: 1, height: "auto", marginTop: 6 }}
					exit={{ opacity: 0, height: 0, marginTop: 0 }}
					className="text-red-400 text-xs px-1 leading-relaxed"
				>
					{error.message}
				</motion.p>
			)}
		</AnimatePresence>
	</div>
);

// ── TextField (for security questions) ───────────────────────────────────────
const TextField = ({ label, name, register, error, placeholder, theme }) => (
	<div className="w-full mb-4">
		{label && (
			<label
				style={{ color: theme.colors.textPrimary }}
				className="block text-sm tracking-wide  mb-2"
			>
				{label}
			</label>
		)}
		<div
			style={{ backgroundColor: theme.colors.card1 }}
			className={`
        flex items-center px-4 py-3.5 rounded-xl
         transition-all duration-200
        ${
									error
										? "border-red-500/50 focus-within:border-red-500/80 focus-within:shadow-[0_0_0_3px_rgba(239,68,68,0.1)]"
										: "border-[#2A2820] focus-within:border-[#C4A574]/60 focus-within:shadow-[0_0_0_3px_rgba(196,165,116,0.1)]"
								}
      `}
		>
			<input
				{...elementProps("ChangePasswordMobile_Input2")}
				{...register(name)}
				type="text"
				placeholder={placeholder}
				style={{ color: theme.colors.textPrimary }}
				className="
          flex-1 bg-transparent  text-md outline-none
          
        "
			/>
		</div>
		<AnimatePresence>
			{error && (
				<motion.p
					initial={{ opacity: 0, height: 0, marginTop: 0 }}
					animate={{ opacity: 1, height: "auto", marginTop: 6 }}
					exit={{ opacity: 0, height: 0, marginTop: 0 }}
					className="text-red-400 text-xs px-1 leading-relaxed"
				>
					{error.message}
				</motion.p>
			)}
		</AnimatePresence>
	</div>
);

// ── GoldButton ────────────────────────────────────────────────────────────────
const GoldButton = ({ children, loading, type = "submit", onClick, disabled, theme }) => (
	<motion.button
		type={type}
		onClick={onClick}
		disabled={loading || disabled}
		whileTap={{ scale: 0.97 }}
		className="
      w-full flex items-center justify-center gap-2.5
      py-3.5  text-sm font-bold tracking-wide
      transition-opacity duration-200
      disabled:opacity-70 disabled:cursor-not-allowed rounded-full
    "
		style={{
			background: theme.colors.primaryBrand,
			color: theme.colors.buttonText,
			// boxShadow: "0 8px 24px rgba(196,165,116,0.2)",
		}}
	>
		{loading ? <SpinnerIcon /> : null}
		{children}
	</motion.button>
);

// ── Step 0 — Change Password ──────────────────────────────────────────────────
const StepChangePassword = ({ onForgot, onSuccess, userDetails, theme }) => {
	const [show, setShow] = useState({ current: false, new: false, confirm: false });
	const [loading, setLoading] = useState(false);
	const [apiError, setApiError] = useState("");

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm({ resolver: yupResolver(changePasswordSchema) });

	const onSubmit = async (values) => {
		setApiError("");
		setLoading(true);
		try {
			const payload = {
				url: AUTH_SUB_URL.CHANGE_PASSWORD,
				method: "patch",
				data: {
					user_id: userDetails?.user_id,
					old_password: values.currentPassword,
					new_password: values.newPassword,
				},
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				onSuccess?.("Password changed successfully");
			} else {
				setApiError("Failed to change password. Please try again.");
			}
		} catch {
			setApiError("Something went wrong. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-3">
			<PasswordField
				label="Current Password"
				name="currentPassword"
				register={register}
				error={errors.currentPassword}
				show={show.current}
				onToggle={() => setShow((s) => ({ ...s, current: !s.current }))}
				placeholder="Enter current password"
				autoFocus
				theme={theme}
			/>
			<PasswordField
				label="New Password"
				name="newPassword"
				register={register}
				error={errors.newPassword}
				show={show.new}
				onToggle={() => setShow((s) => ({ ...s, new: !s.new }))}
				placeholder="Enter new password"
				theme={theme}
			/>
			<PasswordField
				label="Confirm Password"
				name="confirmPassword"
				register={register}
				error={errors.confirmPassword}
				theme={theme}
				show={show.confirm}
				onToggle={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
				placeholder="Re-enter new password"
			/>

			<div {...elementProps("ChangePasswordMobile_Container")} className="flex justify-end pt-1">
				<button
					{...elementProps("ChangePasswordMobile_Forgot_Button")}
					type="button"
					onClick={onForgot}
					style={{ color: theme.colors.primaryBrand }}
					className="text-xs font-semibold ] transition-colors hover:underline"
				>
					Forgot Password?
				</button>
			</div>

			<AnimatePresence>
				{apiError && (
					<motion.p
						initial={{ opacity: 0, y: -4 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0 }}
						className="text-red-400 text-xs text-center pb-1"
					>
						{apiError}
					</motion.p>
				)}
			</AnimatePresence>

			<div style={{ color: theme.colors.textButton }} className="pt-2">
				<GoldButton theme={theme} loading={loading}>
					{!loading && <LockIcon />}
					Change Password
				</GoldButton>
			</div>
		</form>
	);
};

// ── Step 1 — Security Questions ───────────────────────────────────────────────
const StepSecurityQuestions = ({ onBack, onVerified, userDetails, theme }) => {
	const [loading, setLoading] = useState(false);
	const [apiError, setApiError] = useState("");

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm({ resolver: yupResolver(securityQuestionSchema) });

	const onSubmit = async (values) => {
		setApiError("");
		setLoading(true);
		try {
			const payload = {
				url: AUTH_SUB_URL.FORGOT_PASSWORD,
				data: {
					user_id: userDetails?._id,
					security_questions: [
						{ qn: "What is your school name", ans: values.school },
						{ qn: "What is the name of your favorite movie", ans: values.movie },
					],
				},
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				onVerified();
			} else {
				setApiError("Incorrect answers. Please try again.");
			}
		} catch {
			setApiError("Something went wrong. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-3">
			<TextField
				label="1. What is your school name?"
				name="school"
				register={register}
				error={errors.school}
				placeholder="Your answer"
				autoFocus
				theme={theme}
			/>
			<TextField
				label="2. What is the name of your favourite movie?"
				name="movie"
				register={register}
				error={errors.movie}
				placeholder="Your answer"
				theme={theme}
			/>

			<AnimatePresence>
				{apiError && (
					<motion.p
						initial={{ opacity: 0, y: -4 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0 }}
						className="text-red-400 text-xs text-center"
					>
						{apiError}
					</motion.p>
				)}
			</AnimatePresence>

			<div style={{ color: theme.colors.textButton }} className="pt-2 space-y-3">
				<GoldButton theme={theme} loading={loading}>
					{!loading && <ShieldCheckIcon />}
					Verify Identity
				</GoldButton>
				<button
					{...elementProps("ChangePasswordMobile_Back_Button")}
					type="button"
					onClick={onBack}
					style={{ color: theme.colors.textSecondary }}
					className="
            w-full flex items-center justify-center underline gap-2 py-3
            text-sm  
          "
				>
					{/* <ArrowLeftIcon /> */}
					Go Back
				</button>
			</div>
		</form>
	);
};

// ── Step 2 — Reset Password ───────────────────────────────────────────────────
const StepResetPassword = ({ onBack, onSuccess, userDetails, dispatch, theme }) => {
	const [show, setShow] = useState({ new: false, confirm: false });
	const [loading, setLoading] = useState(false);
	const [apiError, setApiError] = useState("");

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm({ resolver: yupResolver(resetPasswordSchema) });

	const onSubmit = async (values) => {
		setApiError("");
		setLoading(true);
		try {
			const payload = {
				url: AUTH_SUB_URL.RESET_PASSWORD,
				method: "patch",
				data: {
					user_id: userDetails?._id,
					new_password: values.newPassword,
					notification_token: "",
				},
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				// await storage.setItem(, response.data?.token);
				// dispatch(setUserToken(response.data?.token));
				// onSuccess?.("Password reset successfully");
				onSuccess();
			} else {
				setApiError("Failed to reset password. Please try again.");
			}
		} catch {
			setApiError("Something went wrong. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	return (
		<form onSubmit={handleSubmit(onSubmit)} className="w-full space-y-3">
			<PasswordField
				label="New Password"
				name="newPassword"
				register={register}
				error={errors.newPassword}
				show={show.new}
				onToggle={() => setShow((s) => ({ ...s, new: !s.new }))}
				placeholder="Enter new password"
				autoFocus
				theme={theme}
			/>
			<PasswordField
				label="Confirm Password"
				name="confirmPassword"
				register={register}
				error={errors.confirmPassword}
				show={show.confirm}
				onToggle={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}
				placeholder="Re-enter new password"
				theme={theme}
			/>

			<AnimatePresence>
				{apiError && (
					<motion.p
						initial={{ opacity: 0, y: -4 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0 }}
						className="text-red-400 text-xs text-center"
					>
						{apiError}
					</motion.p>
				)}
			</AnimatePresence>

			<div style={{ color: theme.colors.textButton }} className="pt-2 space-y-3">
				<GoldButton loading={loading} theme={theme}>
					{!loading && <KeyIcon />}
					Set New Password
				</GoldButton>
				<button
					{...elementProps("ChangePasswordMobile_Back_Button")}
					type="button"
					onClick={onBack}
					style={{ color: theme.colors.textSecondary }}
					className="
            w-full flex items-center justify-center gap-2 py-3
            text-sm  transition-colors
            
          "
				>
					<ArrowLeftIcon />
					Go Back
				</button>
			</div>
		</form>
	);
};

// ── Step metadata ─────────────────────────────────────────────────────────────
const STEPS = [
	{
		icon: <LockIcon />,
		title: "Change Password",
		subtitle: "Must be 8+ chars with letters, numbers & symbols",
	},
	{
		icon: <ShieldCheckIcon />,
		title: "Security Questions",
		subtitle: "Verify your identity to recover access",
	},
	{
		icon: <KeyIcon />,
		title: "Reset Password",
		subtitle: "Choose a strong password you haven't used before",
	},
];

// ── Main Modal Component ──────────────────────────────────────────────────────
export default function ChangePasswordMobile({ isVisible, onClose, submitButtonFunc }) {
	// Replace with real hooks in your project:

	const userDetails = useSelector((state) => state.user_state.profileInfo);
	console.log("User Details in ChangePasswordMobile:", userDetails);
	const [step, setStep] = useState(0);
	const { theme } = useTheme();
	const dispatch = useDispatch();

	const handleClose = () => {
		onClose?.();
		setTimeout(() => setStep(0), 400);
	};

	const handleSuccess = () => {
		handleClose();
	};

	const slideVariants = {
		enter: (dir) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
		center: () => ({ x: 0, opacity: 1 }),
		exit: (dir) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
	};
	const [dir, setDir] = useState(1);

	const goTo = (next) => {
		setDir(next > step ? 1 : -1);
		setStep(next);
	};

	return (
		<>
			{/* Fonts */}

			<AnimatePresence>
				{isVisible && (
					<>
						{/* Backdrop */}
						<motion.div
							key="backdrop"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.3 }}
							onClick={handleClose}
							className="fixed inset-0 z-40"
							style={{ background: theme.colors.textPrimary + "50" }}
						/>

						{/* Sheet — slides up from bottom, same as RN animationIn="slideInUp" */}
						<motion.div
							key="sheet"
							initial={{ y: "100%" }}
							animate={{ y: 0 }}
							exit={{ y: "100%" }}
							transition={{ type: "spring", stiffness: 280, damping: 34 }}
							className="fixed bottom-0 left-0 right-0 z-50 flex flex-col items-center"
							style={{ fontFamily: "'DM Sans', sans-serif" }}
						>
							{/* Close button — floats above sheet like the RN version */}
							<motion.button
								initial={{ opacity: 0, scale: 0.8 }}
								animate={{ opacity: 1, scale: 1 }}
								transition={{ delay: 0.15 }}
								whileTap={{ scale: 0.9 }}
								onClick={handleClose}
								className="
                  mb-3 w-11 h-11 rounded-full flex items-center justify-center
                  
                  hover:border-[#C4A574]/50 hover:text-[#C4A574] transition-all
                "
								style={{ background: theme.colors.card1 }}
							>
								<XIcon theme={theme} />
							</motion.button>

							{/* Card */}
							<div
								className="
                  w-full max-w-xl rounded-t-[28px]
                  
                  flex flex-col
                "
								style={{
									background: theme.colors.background,
									boxShadow: "0 -24px 80px rgba(0,0,0,0.6)",
									maxHeight: "92dvh",
								}}
							>
								{/* Top shimmer bar */}
								{/* <div
									className="h-0.5 w-full"
									style={{
										background:
											"linear-gradient(90deg, transparent, rgba(196,165,116,0.5), transparent)",
									}}
								/> */}

								{/* Drag handle */}
								{/* <div className="flex justify-center pt-3 pb-1">
									<div className="w-10 h-1 rounded-full bg-[#2A2820]" />
								</div> */}

								{/* Scrollable content */}
								<div className="overflow-y-auto flex-1">
									<div className="px-6 pt-4 pb-8 max-w-sm mx-auto w-full">
										{/* Step icon + title */}
										<div className="flex flex-col items-center mb-6">
											{/* <div
												className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
												style={{
													background: "rgba(196,165,116,0.08)",
													border: "1px solid rgba(196,165,116,0.2)",
													color: "#C4A574",
												}}
											>
												{STEPS[step].icon}
											</div> */}

											<AnimatePresence mode="wait" custom={dir}>
												<motion.div
													key={step}
													custom={dir}
													variants={slideVariants}
													initial="enter"
													animate="center"
													exit="exit"
													transition={{ duration: 0.22, ease: "easeOut" }}
													className="text-center"
												>
													<h2
														className="text-[#F5F0E8] text-xl font-bold tracking-tight"
														style={{ color: theme.colors.textPrimary }}
													>
														{STEPS[step].title}
													</h2>
													<p
														style={{ color: theme.colors.textSecondary }}
														className=" text-xs mt-1.5 leading-relaxed"
													>
														{STEPS[step].subtitle}
													</p>
												</motion.div>
											</AnimatePresence>
										</div>

										{/* Step dots */}
										{/* <StepDots current={step} /> */}

										{/* Step content */}
										<AnimatePresence mode="wait" custom={dir}>
											<motion.div
												key={step}
												custom={dir}
												variants={slideVariants}
												initial="enter"
												animate="center"
												exit="exit"
												transition={{ duration: 0.22, ease: "easeOut" }}
											>
												{step === 0 && (
													<StepChangePassword
														onForgot={() => goTo(1)}
														onSuccess={handleSuccess}
														userDetails={userDetails}
														submitButtonFunc={submitButtonFunc}
														theme={theme}
													/>
												)}
												{step === 1 && (
													<StepSecurityQuestions
														onBack={() => goTo(0)}
														onVerified={() => goTo(2)}
														userDetails={userDetails}
														theme={theme}
													/>
												)}
												{step === 2 && (
													<StepResetPassword
														onBack={() => goTo(0)}
														onSuccess={handleSuccess}
														userDetails={userDetails}
														dispatch={dispatch}
														theme={theme}
													/>
												)}
											</motion.div>
										</AnimatePresence>
									</div>
								</div>

								{/* Bottom shimmer */}
								{/* <div
									className="h-px w-full"
									style={{ background: "linear-gradient(90deg, transparent, #2A2820, transparent)" }}
								/> */}
							</div>
						</motion.div>
					</>
				)}
			</AnimatePresence>

			{/* Toast */}
		</>
	);
}

/**
 * ── Integration Checklist ─────────────────────────────────────────────────────
 *
 * 1. Install peer deps (if not already):
 *      npm i react-hook-form @hookform/resolvers yup framer-motion
 *
 * 2. Replace stub imports at the top with your real project imports:

 *      import { useDispatch, useSelector }          from "react-redux";
 *      import { SUB_URL, USERTOKEN }                from "../../constants";
 *      import { CHANGE_PASSWORD_VALIDATION }        from "../Config/Config";
 *
 * 3. Replace mock hooks in the component body:
 *      const dispatch     = useDispatch();
 *      const userDetails  = useSelector((s) => s.user_state.userDetails);
 *
 * 4. Wire FCM token in StepResetPassword → onSubmit → notification_token:
 *      import messaging from "@react-native-firebase/messaging"; // or your web FCM SDK
 *      const notification_token = await messaging().getToken();
 *
 * 5. Usage:
 *      <ChangePasswordModal
 *        isVisible={showModal}
 *        onClose={() => setShowModal(false)}
 *        submitButtonFunc={(values) => console.log(values)}
 *      />
 * ─────────────────────────────────────────────────────────────────────────────
 */
