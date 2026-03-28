import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import { apiService, setUserToken, storage, toastSuccess } from "@packages/shared";
import { USERTOKEN } from "../../constant";

const EyeIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={1.8}
		className="w-5 h-5"
	>
		<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
		<circle cx="12" cy="12" r="3" />
	</svg>
);
const EyeOffIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={1.8}
		className="w-5 h-5"
	>
		<path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" />
	</svg>
);
const ShieldIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={1.8}
		className="w-5 h-5"
	>
		<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
	</svg>
);

const ArrowLeftIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		className="w-4 h-4"
	>
		<polyline points="15 18 9 12 15 6" />
	</svg>
);
const XIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={2}
		className="w-4 h-4"
	>
		<line x1="18" y1="6" x2="6" y2="18" />
		<line x1="6" y1="6" x2="18" y2="18" />
	</svg>
);

const passwordRules = [
	{ label: "At least 8 characters", test: (v) => v.length >= 8 },
	{ label: "Contains uppercase letter", test: (v) => /[A-Z]/.test(v) },
	{ label: "Contains number", test: (v) => /\d/.test(v) },
	{ label: "Contains special character", test: (v) => /[!@#$%^&*]/.test(v) },
];

function PasswordStrength({ password }) {
	const passed = passwordRules.filter((r) => r.test(password)).length;
	const colors = ["bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-emerald-400"];
	const labels = ["Weak", "Fair", "Good", "Strong"];
	return (
		<div className="mt-2 space-y-2">
			<div className="flex gap-1">
				{[0, 1, 2, 3].map((i) => (
					<motion.div
						key={i}
						className={`h-1 flex-1 rounded-full transition-all duration-500 ${i < passed ? colors[passed - 1] : "bg-stone-200"}`}
						initial={{ scaleX: 0 }}
						animate={{ scaleX: 1 }}
						transition={{ delay: i * 0.05 }}
					/>
				))}
			</div>
			{password && (
				<p
					className={`text-xs font-medium ${["text-red-400", "text-orange-400", "text-yellow-500", "text-emerald-500"][passed - 1] || "text-stone-400"}`}
				>
					{passed > 0 ? labels[passed - 1] : ""}
				</p>
			)}
		</div>
	);
}

function PasswordField({ label, placeholder, value, onChange, error, show, onToggle, id }) {
	return (
		<div className="space-y-1.5">
			<label
				htmlFor={id}
				className="block text-xs font-semibold tracking-widest uppercase text-stone-500"
			>
				{label}
			</label>
			<div className="relative group">
				<input
					id={id}
					type={show ? "text" : "password"}
					value={value}
					onChange={onChange}
					placeholder={placeholder}
					className={`w-full bg-stone-50 border rounded-xl px-4 py-3.5 pr-12 text-sm text-stone-800 placeholder-stone-400
            focus:outline-none focus:ring-2 transition-all duration-200
            ${error ? "border-red-300 focus:ring-red-200" : "border-stone-200 focus:ring-amber-200 focus:border-amber-400"}`}
				/>
				<button
					type="button"
					onClick={onToggle}
					className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-amber-600 transition-colors"
				>
					{show ? <EyeIcon /> : <EyeOffIcon />}
				</button>
			</div>
			<AnimatePresence>
				{error && (
					<motion.p
						initial={{ opacity: 0, y: -4 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -4 }}
						className="text-xs text-red-500 flex items-center gap-1"
					>
						<XIcon /> {error}
					</motion.p>
				)}
			</AnimatePresence>
		</div>
	);
}

function ChangePasswordPage({ onForgot, onSubmit, theme }) {
	const [fields, setFields] = useState({ current: "", new: "", confirm: "" });
	const [show, setShow] = useState({ current: false, new: false, confirm: false });
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const [globalError, setGlobalError] = useState("");

	const toggle = (key) => setShow((p) => ({ ...p, [key]: !p[key] }));
	const set = (key) => (e) => {
		const { value } = e.target;
		setFields((p) => ({ ...p, [key]: value }));
		setErrors((prev) => ({ ...prev, [key]: undefined }));
		setGlobalError("");
	};

	const validate = () => {
		const e = {};
		if (!fields.current) e.current = "Current password is required";
		if (fields.new.length < 8) e.new = "Must be at least 8 characters";
		else if (!/[A-Z]/.test(fields.new)) e.new = "Must contain an uppercase letter";
		else if (!/\d/.test(fields.new)) e.new = "Must contain a number";
		else if (!/[!@#$%^&*]/.test(fields.new))
			e.new = "Must contain a special character (!@#$%^&*)";
		else if (fields.new === fields.current) e.new = "New password must differ from current";
		if (fields.confirm !== fields.new) e.confirm = "Passwords do not match";
		return e;
	};

	const handleSubmit = async () => {
		const e = validate();
		if (Object.keys(e).length) {
			setErrors(e);
			return;
		}
		setLoading(true);
		setGlobalError("");
		try {
			await onSubmit({ currentPassword: fields.current, newPassword: fields.new });
			setFields({ current: "", new: "", confirm: "" });
			setShow({ current: false, new: false, confirm: false });
			setErrors({});
		} catch (err) {
			setGlobalError(err?.message || "Unable to update password");
		} finally {
			setLoading(false);
		}
	};

	return (
		<motion.div
			key="change"
			initial={{ opacity: 0, x: 30 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: -30 }}
			transition={{ duration: 0.3, ease: "easeInOut" }}
			className="space-y-4  max-w-lg"
		>
			{/* <StepBar current={0} /> */}
			<PasswordField
				label="Current Password"
				placeholder="Enter current password"
				id="current"
				value={fields.current}
				onChange={set("current")}
				show={show.current}
				onToggle={() => toggle("current")}
				error={errors.current}
			/>
			<div>
				<PasswordField
					label="New Password"
					placeholder="Enter new password"
					id="new"
					value={fields.new}
					onChange={set("new")}
					show={show.new}
					onToggle={() => toggle("new")}
					error={errors.new}
				/>
				{fields.new && <PasswordStrength password={fields.new} />}
			</div>
			<PasswordField
				label="Confirm Password"
				placeholder="Re-enter new password"
				id="confirm"
				value={fields.confirm}
				onChange={set("confirm")}
				show={show.confirm}
				onToggle={() => toggle("confirm")}
				error={errors.confirm}
			/>

			<div className="flex items-end justify-end pt-1 ">
				<button
					onClick={onForgot}
					style={{ color: theme.colors.primaryBrand }}
					className="text-xs  font-medium underline underline-offset-2 transition-colors"
				>
					Forgot password?
				</button>
			</div>
			{/* {globalError && (
				<p className="text-xs text-red-500 flex items-center gap-1">
					<XIcon /> {globalError}
				</p>
			)} */}

			<motion.button
				onClick={handleSubmit}
				whileTap={{ scale: 0.97 }}
				style={{ backgroundColor: theme.colors.primaryBrand }}
				disabled={loading}
				className="w-full 
          text-white font-semibold py-3.5 rounded-xl transition-all duration-200 
		          flex items-center justify-center gap-2 text-sm tracking-wide disabled:opacity-60"
			>
				{loading ? (
					<motion.div
						animate={{ rotate: 360 }}
						transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
						className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
					/>
				) : (
					<>
						<ShieldIcon /> Update Password
					</>
				)}
			</motion.button>
		</motion.div>
	);
}

function SecurityPage({ onVerified, onBack, theme }) {
	const [answers, setAnswers] = useState({ school: "", movie: "" });
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const [globalError, setGlobalError] = useState("");

	const questions = [
		{ key: "school", label: "What is your school name?" },
		{ key: "movie", label: "What is the name of your favorite movie?" },
	];

	const handleAnswerChange = (key) => (e) => {
		const value = e.target.value;
		setAnswers((p) => ({ ...p, [key]: value }));
		setErrors((prev) => ({ ...prev, [key]: undefined }));
		setGlobalError("");
	};

	const validate = () => {
		const e = {};
		if (!answers.school.trim()) e.school = "Answer is required";
		if (!answers.movie.trim()) e.movie = "Answer is required";
		return e;
	};

	const handleVerify = async () => {
		const e = validate();
		if (Object.keys(e).length) {
			setErrors(e);
			return;
		}
		setLoading(true);
		setGlobalError("");
		try {
			await onVerified({
				school: answers.school.trim(),
				movie: answers.movie.trim(),
			});
			setErrors({});
		} catch (err) {
			setGlobalError(err?.message || "Unable to verify answers");
		} finally {
			setLoading(false);
		}
	};

	return (
		<motion.div
			key="security"
			initial={{ opacity: 0, x: 30 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: -30 }}
			transition={{ duration: 0.3, ease: "easeInOut" }}
			className="space-y-3  max-w-lg"
		>
			{questions.map((q, i) => (
				<div key={q.key} className="space-y-1.5">
					<p className="text-sm text-stone-700 font-medium ">{q.label}</p>
					<input
						type="text"
						value={answers[q.key]}
						onChange={handleAnswerChange(q.key)}
						placeholder="Your answer"
						className={`w-full bg-stone-50 border rounded-xl px-4 py-3.5 text-sm text-stone-800 placeholder-stone-400
              focus:outline-none focus:ring-2 transition-all duration-200
              ${errors[q.key] ? "border-red-300 focus:ring-red-200" : "border-stone-200 focus:ring-amber-200 focus:border-amber-400"}`}
					/>
					{errors[q.key] && (
						<p className="text-xs text-red-500 flex items-center gap-1">
							<XIcon />
							{errors[q.key]}
						</p>
					)}
				</div>
			))}

			<motion.button
				onClick={handleVerify}
				whileTap={{ scale: 0.97 }}
				disabled={loading}
				style={{ backgroundColor: theme.colors.primaryBrand }}
				className="w-full 
          text-white font-semibold py-3.5 rounded-xl transition-all duration-200 
		          flex items-center justify-center gap-2 text-sm tracking-wide disabled:opacity-60"
			>
				{loading ? (
					<motion.div
						animate={{ rotate: 360 }}
						transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
						className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
					/>
				) : (
					"Verify Identity"
				)}
			</motion.button>
			{globalError && (
				<p className="text-xs text-red-500 flex items-center gap-1 justify-center">
					<XIcon /> {globalError}
				</p>
			)}

			<button
				onClick={onBack}
				className="w-full flex items-center justify-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 transition-colors"
			>
				<ArrowLeftIcon /> Back to Change Password
			</button>
		</motion.div>
	);
}

function ResetPage({ onDone, onBack, theme, onReset }) {
	const [fields, setFields] = useState({ new: "", confirm: "" });
	const [show, setShow] = useState({ new: false, confirm: false });
	const [errors, setErrors] = useState({});
	const [loading, setLoading] = useState(false);
	const [success, setSuccess] = useState(false);
	const [globalError, setGlobalError] = useState("");

	const toggle = (k) => setShow((p) => ({ ...p, [k]: !p[k] }));
	const set = (k) => (e) => {
		const value = e.target.value;
		setFields((p) => ({ ...p, [k]: value }));
		setErrors((prev) => ({ ...prev, [k]: undefined }));
		setGlobalError("");
	};

	const validate = () => {
		const e = {};
		if (fields.new.length < 8) e.new = "Must be at least 8 characters";
		if (fields.confirm !== fields.new) e.confirm = "Passwords do not match";
		return e;
	};

	const handleReset = async () => {
		const e = validate();
		if (Object.keys(e).length) {
			setErrors(e);
			return;
		}
		setLoading(true);
		setGlobalError("");
		try {
			await onReset(fields.new);
			setFields({ new: "", confirm: "" });
			setShow({ new: false, confirm: false });
			setErrors({});
			setSuccess(true);
			setTimeout(() => {
				onDone();
			}, 1500);
		} catch (err) {
			setGlobalError(err?.message || "Unable to reset password");
		} finally {
			setLoading(false);
		}
	};

	if (success) {
		return (
			<motion.div
				initial={{ scale: 0.8, opacity: 0 }}
				animate={{ scale: 1, opacity: 1 }}
				className="flex flex-col items-center justify-center py-10 space-y-4 max-w-lg"
			>
				<motion.div
					initial={{ scale: 0 }}
					animate={{ scale: 1 }}
					transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
					className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center"
				>
					<svg
						viewBox="0 0 24 24"
						fill="none"
						stroke="#10b981"
						strokeWidth={2.5}
						className="w-8 h-8"
					>
						<polyline points="20 6 9 17 4 12" />
					</svg>
				</motion.div>
				<p className="text-stone-700 font-semibold text-base">Password Reset Successfully!</p>
				<p className="text-stone-400 text-sm text-center">You'll be redirected shortly.</p>
			</motion.div>
		);
	}

	return (
		<motion.div
			key="reset"
			initial={{ opacity: 0, x: 30 }}
			animate={{ opacity: 1, x: 0 }}
			exit={{ opacity: 0, x: -30 }}
			transition={{ duration: 0.3, ease: "easeInOut" }}
			className="space-y-4 max-w-lg"
		>
			{/* <StepBar current={2} /> */}
			<div>
				<PasswordField
					label="New Password"
					placeholder="Enter new password"
					id="reset-new"
					value={fields.new}
					onChange={set("new")}
					show={show.new}
					onToggle={() => toggle("new")}
					error={errors.new}
				/>
				{fields.new && <PasswordStrength password={fields.new} />}
			</div>
			<PasswordField
				label="Confirm Password"
				placeholder="Re-enter new password"
				id="reset-confirm"
				value={fields.confirm}
				onChange={set("confirm")}
				show={show.confirm}
				onToggle={() => toggle("confirm")}
				error={errors.confirm}
			/>

			<motion.button
				onClick={handleReset}
				whileTap={{ scale: 0.97 }}
				disabled={loading}
				style={{ backgroundColor: theme.colors.primaryBrand }}
				className="w-full 
          text-white font-semibold py-3.5 rounded-xl transition-all duration-200 
			          flex items-center justify-center gap-2 text-sm tracking-wide mt-2 disabled:opacity-60"
			>
				{loading ? (
					<motion.div
						animate={{ rotate: 360 }}
						transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
						className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
					/>
				) : (
					<>
						<ShieldIcon /> Reset Password
					</>
				)}
			</motion.button>
			{globalError && (
				<p className="text-xs text-red-500 flex items-center gap-1 justify-center">
					<XIcon /> {globalError}
				</p>
			)}

			<button
				onClick={onBack}
				className="w-full flex items-center justify-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 transition-colors"
			>
				<ArrowLeftIcon /> Back to Start
			</button>
		</motion.div>
	);
}

export default function Changepass() {
	const [step, setStep] = useState(0);
	const { theme } = useTheme();
	const dispatch = useDispatch();
	const userState = useSelector((state) => state.user_state || {});
	const { user_id: storedUserId, profileInfo } = userState;
	const resolvedUserId = storedUserId ?? profileInfo?._id ?? profileInfo?.user_id;

	const handleChangePassword = useCallback(async ({ currentPassword, newPassword }) => {
		const payload = await createPayload({
			url: AUTH_SUB_URL.CHANGE_PASSWORD,
			method: "patch",
			data: {
				old_password: currentPassword,
				new_password: newPassword,
			},
		});

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			toastSuccess(response?.data?.message ?? "Password updated successfully");
			return true;
		}

		throw new Error(response?.data?.message ?? "Unable to update password");
	}, []);

	const handleSecurityVerification = useCallback(
		async ({ school, movie }) => {
			if (!resolvedUserId) {
				throw new Error("User information unavailable. Please try logging in again.");
			}

			const payload = await createPayload({
				url: AUTH_SUB_URL.FORGOT_PASSWORD,
				method: "post",
				data: {
					user_id: resolvedUserId,
					security_questions: [
						{ qn: "What is your school name", ans: school },
						{ qn: "What is the name of your favorite movie", ans: movie },
					],
				},
			});

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				toastSuccess("Security answers verified");
				setStep(2);
				return true;
			}

			throw new Error(response?.data?.message ?? "Unable to verify answers");
		},
		[resolvedUserId],
	);

	const handleResetPassword = useCallback(
		async (newPassword) => {
			if (!resolvedUserId) {
				throw new Error("User information unavailable. Please try logging in again.");
			}

			const payload = await createPayload({
				url: AUTH_SUB_URL.RESET_PASSWORD,
				method: "patch",
				data: {
					user_id: resolvedUserId,
					new_password: newPassword,
				},
			});

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				const token = response?.data?.token;
				if (token) {
					await storage.setItem(USERTOKEN, token);
					dispatch(setUserToken(token));
				}
				toastSuccess(response?.data?.message ?? "Password reset successfully");
				return true;
			}

			throw new Error(response?.data?.message ?? "Unable to reset password");
		},
		[dispatch, resolvedUserId],
	);

	return (
		<motion.div
			initial={{ opacity: 0, y: 24 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.5, ease: "easeOut" }}
			className="relative w-full "
		>
			{/* Card */}
			<div className=" overflow-hidden">
				{/* Header band */}
				<div className="   pb-8">
					<div className="flex items-center gap-3">
						<div>
							<h2
								style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
								className=" tracking-tight"
							>
								{step === 0 ? "Change Password" : step === 1 ? "Verify Identity" : "Reset Password"}
							</h2>
							{/* <p style={{ color: theme.colors.textSecondary }} className="text-xs">
								{step === 0
									? "Keep your account secure"
									: step === 1
										? "Answer your security questions"
										: "Set a new password"}
							</p> */}
						</div>
					</div>
				</div>

				<div className=" pb-8">
					<AnimatePresence mode="wait">
						{step === 0 && (
							<ChangePasswordPage
								key="step0"
								onForgot={() => setStep(1)}
								onSubmit={handleChangePassword}
								theme={theme}
							/>
						)}
						{step === 1 && (
							<SecurityPage
								theme={theme}
								key="step1"
								onVerified={handleSecurityVerification}
								onBack={() => setStep(0)}
							/>
						)}
						{step === 2 && (
							<ResetPage
								theme={theme}
								key="step2"
								onDone={() => setStep(0)}
								onBack={() => setStep(0)}
								onReset={handleResetPassword}
							/>
						)}
					</AnimatePresence>
				</div>
			</div>

			{/* Password requirements hint */}
			{/* {step !== 1 && (
				<motion.div
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					transition={{ delay: 0.4 }}
					className="mt-4 bg-white/70 backdrop-blur-sm rounded-xl px-5 py-4 border border-stone-200/60"
				>
					<p className="text-xs font-semibold text-stone-500 uppercase tracking-widest mb-2">
						Password Requirements
					</p>
					<div className="grid grid-cols-2 gap-1.5">
						{passwordRules.map((r) => (
							<div key={r.label} className="flex items-center gap-1.5 text-xs text-stone-500">
								<div className="w-3.5 h-3.5 rounded-full bg-stone-100 flex items-center justify-center flex-shrink-0">
									<div className="w-1.5 h-1.5 rounded-full bg-stone-300" />
								</div>
								{r.label}
							</div>
						))}
					</div>
				</motion.div>
			)} */}
		</motion.div>
	);
}
