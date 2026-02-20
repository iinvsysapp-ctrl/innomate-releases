/**
 * Reset Password Page
 */

import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { AuthLayout } from "../../layouts";
import { Formik } from "formik";
import { createResetPasswordSchema } from "@repo/auth";
// import './Auth.css';

const ResetPassword = () => {
	const navigate = useNavigate();
	const [formData, setFormData] = useState({
		password: "",
		confirmPassword: "",
	});
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState("");

	const handleChange = (e) => {
		setFormData({
			...formData,
			[e.target.name]: e.target.value,
		});
	};

	const handleSubmit = async (values, { setSubmitting }) => {
		setIsLoading(true);
		setError("");

		console.log("Reset Password Values:", values);

		if (values.password !== values.confirm_password) {
			setError("Passwords do not match");
			setIsLoading(false);
			return;
		}

		try {
			// TODO: Implement actual reset password API call
			console.log("Reset password");
			setError("Reset password API not implemented yet");
		} catch (err) {
			setError(err.message || "Failed to reset password");
		} finally {
			setIsLoading(false);
		}
	};

	const validationSchema = createResetPasswordSchema();

	return (
		<AuthLayout>
			<div className="w-full max-w-md px-6 pt-15">
				<h2 className="text-2xl font-semibold text-[#C4A574] mb-4">Reset Password</h2>
				<p className="text-sm text-[#8B8B8B] mb-10">Enter your new password</p>

				{error && <div className="text-red-500">{error}</div>}

				<Formik
					initialValues={{ password: "", confirm_password: "" }}
					validationSchema={validationSchema}
					onSubmit={handleSubmit}
				>
					{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
						<form onSubmit={handleSubmit} className="space-y-6">
							{/* Password */}
							<div>
								<input
									type="password"
									name="password"
									placeholder="New Password"
									value={values.password}
									onChange={handleChange}
									onBlur={handleBlur}
									className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A97E]"
								/>
								{touched.password && errors.password && (
									<p className="text-red-500 text-sm mt-1">{errors.password}</p>
								)}
							</div>

							{/* Confirm Password */}
							<div>
								<input
									type="password"
									name="confirm_password"
									placeholder="Confirm Password"
									value={values.confirm_password}
									onChange={handleChange}
									onBlur={handleBlur}
									className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C9A97E]"
								/>

								{touched.confirm_password && errors.confirm_password && (
									<p className="text-red-500 text-sm mt-1">{errors.confirm_password}</p>
								)}
							</div>

							{/* Button */}
							<button
								type="submit"
								className="w-full h-12.5 rounded-lg bg-[#C4A574] text-white font-semibold hover:bg-[#b39565] active:bg-[#a38556] transition-colors"
								disabled={isLoading}
							>
								{isLoading ? "Resetting..." : "Reset Password"}
							</button>
						</form>
					)}
				</Formik>

				<p className="text-sm text-[#8B8B8B] mt-6">
					<Link to={ROUTE_PATHS.LOGIN}>Back to Sign In</Link>
				</p>
			</div>
		</AuthLayout>
	);
};

export default ResetPassword;
