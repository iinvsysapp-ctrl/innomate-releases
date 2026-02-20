/**
 * Login Page
 * User authentication login screen with Formik
 */

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Formik } from "formik";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { AuthLayout } from "../../layouts";
import { Eye, EyeOff, Lock, User } from "lucide-react";
import { useTheme, PRIMARY } from "@innomate/theme";
import {
	createSignInSchema,
	AUTH_SUB_URL,
	createPayload,
	trimAllFieldsInObjectAndChildren,
} from "@repo/auth";
import { storage } from "@repo/storage";

// Create validation schema using shared auth package
const signInSchema = createSignInSchema();

const Login = () => {
	const { theme, mode, setMode } = useTheme();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");

	console.log("Current Theme Mode:", mode);

	return (
		<AuthLayout>
			<div className="w-full max-w-md space-y-6 px-4 sm:px-0">
				{/* Header */}
				<div className="text-center lg:text-left">
					<h2 className="text-2xl sm:text-3xl font-semibold text-gray-800 mb-2">Sign In</h2>
				</div>

				{/* Error Message */}
				{error && (
					<div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
						{error}
					</div>
				)}

				{/* Formik Form */}
				<Formik
					initialValues={{
						UserName: "",
						password: "",
					}}
					validationSchema={signInSchema}
					onSubmit={async (values, { setSubmitting }) => {
						setIsLoading(true);
						setError("");

						try {
							// Trim all fields
							const trimmedData = trimAllFieldsInObjectAndChildren(values);
							const username = trimmedData.UserName.toLowerCase();

							// Create payload using shared auth function
							const payload = await createPayload({
								url: AUTH_SUB_URL.LOGIN,
								data: {
									username: username,
									password: trimmedData.password,
									notification_token: "", // Web doesn't need push notification token
								},
							});

							console.log("Login payload:", payload);

							// TODO: Implement actual API call
							// const response = await apiService(payload);
							// if (response?.status >= 200 && response?.status <= 299) {
							//     localStorage.setItem('auth_token', response.data.token);
							//     localStorage.setItem('user_id', response.data.user_id);
							//     navigate(ROUTE_PATHS.HOME);
							// }

							storage.setItem("login_payload", payload);
							const storedPayload = await storage.getItem("login_payload");
							console.log("Stored payload from storage:", storedPayload);
							setError("Login API not implemented yet - payload created successfully");
						} catch (err) {
							setError(err.message || "Login failed. Please try again.");
						} finally {
							setIsLoading(false);
							setSubmitting(false);
						}
					}}
				>
					{({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting }) => (
						<form onSubmit={handleSubmit} className="space-y-5">
							{/* Username Field */}
							<div className="space-y-2">
								<label htmlFor="UserName" className="block text-sm font-medium text-gray-700">
									Username
								</label>
								<div className="relative">
									<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
										<User className="h-5 w-5 text-gray-400" />
									</div>
									<input
										type="text"
										id="UserName"
										name="UserName"
										value={values.UserName}
										onChange={handleChange}
										onBlur={handleBlur}
										className={`block w-full pl-10 pr-3 py-2.5 sm:py-3 border rounded-lg focus:ring-2 focus:ring-amber-500 bg-white text-gray-900 placeholder-gray-400 transition-colors text-sm sm:text-base ${
											errors.UserName && touched.UserName
												? "border-red-500 focus:border-red-500"
												: "border-gray-300 focus:border-amber-500"
										}`}
										placeholder="Enter your username"
									/>
								</div>
								{errors.UserName && touched.UserName && (
									<p className="text-red-600 text-xs sm:text-sm mt-1">{errors.UserName}</p>
								)}
							</div>

							{/* Password Field */}
							<div className="space-y-2">
								<label htmlFor="password" className="block text-sm font-medium text-gray-700">
									Password
								</label>
								<div className="relative">
									<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
										<Lock className="h-5 w-5 text-gray-400" />
									</div>
									<input
										type={showPassword ? "text" : "password"}
										id="password"
										name="password"
										value={values.password}
										onChange={handleChange}
										onBlur={handleBlur}
										className={`block w-full pl-10 pr-12 py-2.5 sm:py-3 border rounded-lg focus:ring-2 focus:ring-amber-500 bg-white text-gray-900 placeholder-gray-400 transition-colors text-sm sm:text-base ${
											errors.password && touched.password
												? "border-red-500 focus:border-red-500"
												: "border-gray-300 focus:border-amber-500"
										}`}
										placeholder="Enter your password"
									/>
									<button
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

							{/* Forgot Password Link */}
							<div className="flex justify-end">
								<Link
									to={ROUTE_PATHS.FORGOT_PASSWORD}
									className="text-sm text-amber-600 hover:text-amber-700 font-medium transition-colors"
								>
									Forgot Password?
								</Link>
							</div>

							{/* Submit Button */}
							<button
								type="submit"
								disabled={isSubmitting || isLoading}
								className="w-full py-2.5 sm:py-3 px-4 bg-amber-200 hover:bg-amber-300 text-gray-800 font-medium rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
							>
								{isLoading ? "Signing in..." : "Sign In"}
							</button>
						</form>
					)}
				</Formik>

				{/* Footer */}
				<p className="text-center text-xs sm:text-sm text-gray-600">
					Don't have an account?{" "}
					<Link
						to={ROUTE_PATHS.REGISTER}
						className="text-amber-600 hover:text-amber-700 font-medium transition-colors"
					>
						Sign Up
					</Link>
				</p>
			</div>
		</AuthLayout>
	);
};

export default Login;
