import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Formik } from "formik";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { Eye, EyeOff, Lock, User, IdCard, Mail, Smartphone } from "lucide-react";
import {
	createSignInSchema,
	AUTH_SUB_URL,
	createPayload,
	trimAllFieldsInObjectAndChildren,
} from "@repo/auth";
import DeviceLimitModal from "../../components/common/DeviceLimitModal"; // ← import the new modal

const signInSchema = createSignInSchema();
import { useTheme } from "@innomate/theme";
import AuthLayout from "../../layouts/AuthLayout";
import {
	apiService,
	elementProps,
	getSocketInfo,
	saveConsole,
	setUserId,
	setUserToken,
	storage,
	toastSuccess,
} from "@packages/shared";

const Login = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();

	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");
	const { theme, mode, setMode } = useTheme();

	// Device-limit state (replaces the broken this.setState calls)
	const [limitData, setLimitData] = useState({
		limit_reached: false,
		session_list: [],
		max_sessions: 0,
		token: null,
		user_id: null,
	});

	// Called by DeviceLimitModal after the user picks which sessions to remove
	const handleConfirmRemove = async (selectedDevices) => {
		const payload = await createPayload({
			url: AUTH_SUB_URL.REMOVE_SESSION,
			method: "post",
			data: { sessions: selectedDevices },
		});

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status < 300) {
			setLimitData({
				limit_reached: false,
				session_list: [],
				max_sessions: 0,
				token: null,
				user_id: null,
			});
			toastSuccess("Selected sessions removed. Please log in again.");
			// dispatch(setUserToken(token));
			// dispatch(setUserId(user_id));
			// storage.setItem("user_token", token);
			// storage.setItem("user_id", user_id);
			// navigate(ROUTE_PATHS.HOME, { state: { user_id, replace: true } });
		}
		// Reset modal state regardless
		setLimitData({
			limit_reached: false,
			session_list: [],
			max_sessions: 0,
			token: null,
			user_id: null,
		});
	};

	const handlesubmit = async (values, { setSubmitting }) => {
		setIsLoading(true);
		setError("");
		const socket_id = getSocketInfo();

		try {
			const trimmedData = trimAllFieldsInObjectAndChildren(values);
			const username = trimmedData.UserName.toLowerCase();

			const payload = await createPayload({
				url: AUTH_SUB_URL.LOGIN,
				data: {
					username,
					password: trimmedData.password,
					socket_id,
				},
				includeDeviceInfo: true,
			});

			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status < 300) {
				const responseData = response.data?.data;
				if (responseData?.limit_reached) {
					setLimitData({
						limit_reached: true,
						session_list: responseData.session_limit_info?.sessions || [],
						max_sessions: responseData.session_limit_info?.max_sessions ?? 0,
						token: responseData.jwt_token,
						user_id: responseData.user_id,
					});
					return;
				}

				// Normal login success
				const { jwt_token, user_id, session_id } = responseData;
				dispatch(setUserToken(jwt_token));
				dispatch(setUserId(user_id));
				await storage.multiSet([
					["userToken", jwt_token],
					["session_id", session_id],
					["user_id", user_id],
				]);

				navigate(ROUTE_PATHS.HOME, { state: { user_id, replace: true } });
			}
		} catch (err) {
			setError(err.message || "Login failed. Please try again.");
		} finally {
			setIsLoading(false);
			setSubmitting(false);
		}
	};
	return (
		<AuthLayout>
			<div
				{...elementProps("Login_Container")}
				className="w-full max-w-md space-y-6 px-4 sm:px-0 py-8 "
			>
				{/* Header */}
				<div className="text-left">
					<h2
						style={{ color: theme.colors.primaryBrand }}
						className="text-2xl sm:text-3xl font-semibold mb-2"
					>
						Sign In
					</h2>
				</div>

				{/* Formik Form */}
				<Formik
					initialValues={{ UserName: "", password: "" }}
					validationSchema={signInSchema}
					onSubmit={handlesubmit}
				>
					{({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting }) => (
						<form {...elementProps("Login_Form")} onSubmit={handleSubmit} className="space-y-5">
							{/* Username Field */}
							<div className="space-y-2">
								{/* <label htmlFor="UserName" className="block text-sm font-medium text-gray-700">
									Username
								</label> */}
								<div className="relative">
									<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
										<IdCard
											style={{
												color: theme.colors.textSecondary,
												height: "20px",
												width: "20px",
											}}
											// className="h-10 w-5 "
										/>
									</div>
									<input
										{...elementProps("Login_UsernameInput")}
										type="text"
										id="UserName"
										name="UserName"
										value={values.UserName}
										onChange={handleChange}
										onBlur={handleBlur}
										className={`block w-full pl-10 pr-3 py-2.5 sm:py-3  rounded-lg  bg-white text-gray-900 placeholder-gray-400 transition-colors text-sm sm:text-base ${
											errors.UserName ? "border-red-500 focus:border-red-500" : "border-gray-300 "
										}`}
										placeholder="Username"
										autoComplete="off"
										autoCorrect="off"
										style={{
											borderRadius: theme.buttons.inputsField.radius,
											backgroundColor: theme.colors.card1,
											color: theme.colors.textPrimary,
											"--placeholder-color": theme.colors.textSecondary,
										}}
									/>
								</div>
								{errors.UserName && touched.UserName && (
									<p className="text-red-600 text-xs sm:text-sm mt-1">{errors.UserName}</p>
								)}
							</div>

							{/* Password Field */}
							<div className="space-y-2">
								{/* <label htmlFor="password" className="block text-sm font-medium text-gray-700">
									Password
								</label> */}
								<div className="relative">
									<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
										<Lock
											style={{
												color: theme.colors.textSecondary,
												height: "20px",
												width: "20px",
											}}
										/>
									</div>
									<input
										{...elementProps("Login_PasswordInput")}
										type={showPassword ? "text" : "password"}
										id="password"
										name="password"
										value={values.password}
										onChange={handleChange}
										onBlur={handleBlur}
										className={`block w-full pl-10 pr-12 py-2.5 sm:py-3 rounded-lg  bg-white text-gray-900 placeholder-gray-400 transition-colors text-sm sm:text-base ${
											errors.password ? "border-red-500 focus:border-red-500" : "border-gray-300 "
										}`}
										placeholder="Password"
										autoComplete="off"
										autoCorrect="off"
										style={{
											borderRadius: theme.buttons.inputsField.radius,
											backgroundColor: theme.colors.card1,
											color: theme.colors.textPrimary,
											"--placeholder-color": theme.colors.textSecondary,
										}}
									/>
									<button
										{...elementProps("Login_Button_Button")}
										type="button"
										onClick={() => setShowPassword(!showPassword)}
										className="absolute inset-y-0 right-0 pr-3 flex items-center"
									>
										{showPassword ? (
											<EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
										) : (
											<Eye className="h-5 w-5 text-gray-400 hover:text-gray-600 transition-colors" />
										)}
									</button>
								</div>
								{errors.password && touched.password && (
									<p className="text-red-600 text-xs sm:text-sm mt-1">{errors.password}</p>
								)}
							</div>

							{/* Forgot Password */}
							<div className="flex justify-end">
								<Link
									to={ROUTE_PATHS.FORGOT_PASSWORD}
									className="text-sm text-amber-600 hover:text-amber-700 font-medium transition-colors"
									style={{ color: theme.colors.primaryBrand }}
								>
									Forgot Password?
								</Link>
							</div>

							{/* Submit */}
							<button
								{...elementProps("Login_SubmitButton")}
								type="submit"
								disabled={isSubmitting || isLoading}
								style={{
									background: theme.colors.primaryBrand,
									color: theme.colors.textButton,
									borderRadius: theme.buttons.borderRadius,
									// height: theme.buttons.sizes.medium.height,
									// padding: `${theme.buttons.sizes.medium.paddingVertical}px ${theme.buttons.sizes.medium.paddingHorizontal}px`,
									// fontSize: theme.buttons.sizes.medium.fontSize,
									// fontFamily: theme.typography.fontFamily.medium,
									// opacity: isSubmitting || isLoading ? 0.6 : 1,
									// cursor: isSubmitting || isLoading ? "not-allowed" : "pointer",
								}}
								className="w-full py-2.5 sm:py-3 px-4 bg-amber-200 hover:bg-amber-300 text-gray-800 font-medium  transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base cursor-pointer"
							>
								{isLoading ? "Signing in..." : "Sign In"}
							</button>
						</form>
					)}
				</Formik>

				{/* Footer */}
				<p
					className="text-center text-xs sm:text-sm text-gray-600"
					style={{ color: theme.colors.textSecondary }}
				>
					Don't have an account?{" "}
					<Link
						to={ROUTE_PATHS.REGISTER}
						className="text-amber-600 hover:text-amber-700 font-medium underline transition-colors"
						style={{ color: theme.colors.primaryBrand }}
					>
						Sign Up
					</Link>
				</p>

				<div className="mt-6 flex flex-col  gap-4">
					<button
						{...elementProps("Login_MobileLoginButton")}
						onClick={() => {
							navigate(ROUTE_PATHS.SECURITY_OTP, {
								state: { Type: "Mobile", signIn: true },
							});
						}}
						className="flex items-center gap-3 p-2  justify-center"
						style={{
							border: `1px solid ${theme.colors.textPrimary}`,
							borderRadius: theme.buttons.borderRadius,
							backgroundColor: mode === "light" ? theme.colors.card1 : theme.colors.card2,
							color: theme.colors.textPrimary,
						}}
					>
						<div className="w-[40%] flex justify-end ">
							<Smartphone size={20} color={theme.colors.textPrimary} />
						</div>
						<div className="w-[65%] flex justify-start">
							<span style={{ color: theme.colors.textPrimary }} className="text-left">
								Login via Mobile
							</span>
						</div>
					</button>

					<button
						{...elementProps("Login_EmailLoginButton")}
						onClick={() => {
							navigate(ROUTE_PATHS.SECURITY_OTP, {
								state: { Type: "Email", signIn: true },
							});
						}}
						className="flex items-center gap-3 p-2  justify-center"
						style={{
							border: `1px solid ${theme.colors.textPrimary}`,
							borderRadius: theme.buttons.borderRadius,
							backgroundColor: mode === "light" ? theme.colors.card1 : theme.colors.card2,
							color: theme.colors.textPrimary,
						}}
					>
						<div className="w-[40%] flex justify-end ">
							<Mail size={20} color={theme.colors.textPrimary} />
						</div>
						<div className="w-[65%] flex justify-start">
							<span style={{ color: theme.colors.textPrimary }} className="text-left">
								{`Login via Email \t      `}
							</span>
						</div>
					</button>
				</div>
			</div>

			<DeviceLimitModal
				visible={limitData.limit_reached}
				onClose={() => setLimitData((prev) => ({ ...prev, limit_reached: false }))}
				sessionList={limitData.session_list}
				max_sessions={limitData.max_sessions}
				token={limitData.token}
				user_id={limitData.user_id}
				onConfirmRemove={handleConfirmRemove}
			/>
		</AuthLayout>
	);
};

export default Login;
