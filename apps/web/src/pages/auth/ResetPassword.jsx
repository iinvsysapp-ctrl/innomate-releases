/**
 * Reset Password Page
 */

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { Formik } from "formik";
import { AUTH_SUB_URL, createPayload, createResetPasswordSchema } from "@repo/auth";
import { useSelector, useDispatch } from "react-redux";
import AuthLayout from "../../layouts/AuthLayout";
import { apiService } from "@packages/shared/src/api/Api_Service";
import { setUserId } from "@packages/shared/src/redux/slice/user_slice";
import { useTheme } from "@innomate/theme";

// ── Eye Icons ──────────────────────────────────────────────────────────────────
const EyeOpenIcon = () => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
		<circle cx="12" cy="12" r="3" />
	</svg>
);

const EyeClosedIcon = () => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
		<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
		<line x1="1" y1="1" x2="23" y2="23" />
	</svg>
);
// ──────────────────────────────────────────────────────────────────────────────

const ResetPassword = () => {
	const navigate = useNavigate();
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");
	const { theme } = useTheme();

	// ── Password visibility toggles ────────────────────────────────────────────
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirmPassword, setShowConfirmPassword] = useState(false);
	// ──────────────────────────────────────────────────────────────────────────
	const user_id = useSelector((state) => state.user_state.user_id);

	const handleSubmit = async (values, { setSubmitting }) => {
		setIsLoading(true);
		setError("");
		try {
			if (values.password !== values.confirm_password) {
				setError("Passwords do not match");
				setIsLoading(false);
				return;
			}
			const payload = await createPayload({
				url: AUTH_SUB_URL.RESET_PASSWORD,
				method: "patch",
				data: {
					user_id: user_id,
					new_password: values.password,
				},
			});
			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status <= 299) {
				const { token, user_id } = response.data;
				await localStorage.setItem(USERTOKEN, token);
				// dispatch(setUserToken(token));
				dispatch(setUserId(user_id));
				// signIn(response?.data, response.data?.token);
				navigate(ROUTE_PATHS.LOGIN);
			}

			// TODO: Implement actual reset password API call
		} catch (err) {
			setError(err.message || "Failed to reset password");
		} finally {
			setIsLoading(false);
			setSubmitting(false);
		}
	};

	const validationSchema = createResetPasswordSchema();

	return (
		<AuthLayout>
			<div className="w-full max-w-md px-6 pt-15">
				<h2 className="text-2xl font-semibold mb-4" style={{ color: theme.colors.textSecondary }}>
					Reset Password
				</h2>
				<p className="text-sm mb-10" style={{ color: theme.colors.text }}>
					Enter your new password
				</p>

				{error && <div className="text-red-500 text-sm mb-4">{error}</div>}

				<Formik
					initialValues={{ password: "", confirm_password: "" }}
					validationSchema={validationSchema}
					onSubmit={handleSubmit}
				>
					{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
						<form onSubmit={handleSubmit} className="space-y-6">
							{/* ── New Password ──────────────────────────────────────── */}
							<div>
								<div className="relative">
									<input
										type={showPassword ? "text" : "password"}
										name="password"
										placeholder="New Password"
										value={values.password}
										onChange={handleChange}
										onBlur={handleBlur}
										className="w-full px-4 py-3 pr-12 focus:outline-none"
										style={{
											borderRadius: theme.buttons.inputsField.radius,
											backgroundColor: theme.colors.inputcolors.background,
											color: theme.colors.text,
											// border: `1px solid ${theme.colors.border}`,
										}}
									/>
									{/* Eye Toggle Button */}
									<button
										type="button"
										onClick={() => setShowPassword((prev) => !prev)}
										className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200"
										style={{ color: theme.colors.icon.primary }}
									>
										{showPassword ? <EyeClosedIcon /> : <EyeOpenIcon />}
									</button>
								</div>
								{touched.password && errors.password && (
									<p className="text-red-500 text-sm mt-1">{errors.password}</p>
								)}
							</div>

							{/* ── Confirm Password ──────────────────────────────────── */}
							<div>
								<div className="relative">
									<input
										type={showConfirmPassword ? "text" : "password"}
										name="confirm_password"
										placeholder="Confirm Password"
										value={values.confirm_password}
										onChange={handleChange}
										onBlur={handleBlur}
										className="w-full px-4 py-3 pr-12 focus:outline-none"
										style={{
											borderRadius: theme.buttons.inputsField.radius,
											backgroundColor: theme.colors.inputcolors.background,
											color: theme.colors.text,
											// border: `1px solid ${theme.colors.border}`,
										}}
									/>
									{/* Eye Toggle Button */}
									<button
										type="button"
										onClick={() => setShowConfirmPassword((prev) => !prev)}
										className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors duration-200"
										style={{ color: theme.colors.icon.primary }}
									>
										{showConfirmPassword ? <EyeClosedIcon /> : <EyeOpenIcon />}
									</button>
								</div>
								{touched.confirm_password && errors.confirm_password && (
									<p className="text-red-500 text-sm mt-1">{errors.confirm_password}</p>
								)}
							</div>

							{/* ── Submit Button ─────────────────────────────────────── */}
							<button
								type="submit"
								className="w-full h-12.5 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
								disabled={isLoading}
								style={{
									background: theme.colors.button.background,
									color: theme.colors.button.primaryText,
									borderRadius: theme.buttons.borderRadius,
								}}
							>
								{isLoading ? "Resetting..." : "Reset Password"}
							</button>
						</form>
					)}
				</Formik>
			</div>
		</AuthLayout>
	);
};

export default ResetPassword;
