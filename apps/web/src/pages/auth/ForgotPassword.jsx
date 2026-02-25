/**
 * Forgot Password Page
 * Password reset request screen with Tailwind CSS
 */

import { use, useState } from "react";
import { Link } from "react-router-dom";
import { LucideIdCard, Mail, User } from "lucide-react";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useNavigate } from "react-router-dom";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import { useDispatch } from "react-redux";
import AuthLayout from "../../layouts/AuthLayout";
import { apiService } from "@packages/shared/src/api/Api_Service";
import { setUserId } from "@packages/shared/src/redux/slice/user_slice";
import { useTheme } from "@innomate/theme";

const ForgotPassword = () => {
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const [username, setUsername] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const navigation = useNavigate();

	const handleSubmit = async (e) => {
		e.preventDefault();
		setIsLoading(true);
		setError("");
		setMessage("");

		try {
			const payload = await createPayload({
				url: AUTH_SUB_URL.CHECK_USER(username, false),
				method: "get",
			});

			console.log("Forgot Password payload:", payload);

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				const { user_id } = response.data;
				dispatch(setUserId(user_id));
				// localStorage.setItem("user_id", user_id);

				navigation(ROUTE_PATHS.SECURITY_QUESTION, {
					state: { username: username, forget: true, user_id: user_id, isRegister: false },
				});
			}
			setIsLoading(false);
		} catch (err) {
			setError(err.message || "Failed to send reset link");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<AuthLayout>
			<div className="w-full max-w-md space-y-8 px-6">
				{/* Header */}
				<div className="text-left">
					<h2 style={{ color: theme.colors.textSecondary }} className="text-3xl font-semibold mb-2">
						Forgot Password?
					</h2>
					{/* <p style={{ color: theme.colors.text }}>Enter your Name to reset your password</p> */}
				</div>

				{/* Error Message */}
				{error && (
					<div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
						{error}
					</div>
				)}

				{/* Success Message */}
				{message && (
					<div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
						{message}
					</div>
				)}

				{/* Form */}
				<form onSubmit={handleSubmit} className="space-y-5">
					{/* Email Field */}
					<div className="space-y-2">
						{/* <label
							htmlFor="email"
							className="block text-sm font-medium"
							style={{ color: theme.colors.text }}
						>
							UserName
						</label> */}
						<div className="relative">
							<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ">
								<LucideIdCard size={25} style={{ color: theme.colors.icon.primary }} />
							</div>
							<input
								type="text"
								id="username"
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								className="block w-full pl-12 pr-3 py-3 placeholder-gray-400 transition-colors "
								placeholder=" Username"
								required
								autoComplete="off"
								autoFocus="off"
								style={{
									borderRadius: theme.buttons.inputsField.radius,
									backgroundColor: theme.colors.inputcolors.background,
									color: theme.colors.text,
									outlineColor: theme.colors.textSecondary,
								}}
							/>
						</div>
					</div>

					{/* Submit Button */}
					<button
						type="submit"
						style={{
							background: theme.colors.button.background,
							color: theme.colors.button.primaryText,
							borderRadius: theme.buttons.borderRadius,
						}}
						className="w-full py-3 px-4 font-medium transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
						disabled={isLoading}
					>
						{isLoading ? "Verifying..." : "Verify"}
					</button>
				</form>

				{/* Footer */}
				<p className="text-center text-sm" style={{ color: theme.colors.text }}>
					Remember your password?{" "}
					<Link
						to={ROUTE_PATHS.LOGIN}
						className="font-medium transition-colors"
						style={{ color: theme.colors.textSecondary }}
					>
						Sign In
					</Link>
				</p>
			</div>
		</AuthLayout>
	);
};

export default ForgotPassword;
