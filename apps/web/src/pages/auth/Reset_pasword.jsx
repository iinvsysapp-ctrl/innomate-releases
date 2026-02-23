import React, { useContext, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Formik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { resetPasswordSchema } from "../config/validator";
import { SUB_URL, USERTOKEN } from "../constants";
import { setUserToken } from "@packages/shared/src/redux/slice/user_slice";
import { AuthContext } from "../Store/context";
import { setAsyncStorage } from "../commonFunctions/common_appStateHandler";
import { toastShow } from "../screenComponents/All_toast";
import { apiService } from "@packages/shared/src/api/Api_Service";

const ResetPassword = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const dispatch = useDispatch();
	const { signIn } = useContext(AuthContext);

	const app_theme = useSelector((state) => state.ui_state.app_theme);

	const user_id = location?.state?.value?.user_id;
	const [loader, setLoader] = useState(false);

	const handleReset = async (values) => {
		try {
			setLoader(true);

			const payload = {
				url: SUB_URL.RESET_PASSWORD,
				method: "patch",
				data: {
					user_id: user_id,
					new_password: values.password,
					notification_token: "", // Web doesn't use Firebase messaging
				},
			};

			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status <= 299) {
				toastShow("Password changed successfully");

				await setAsyncStorage([USERTOKEN], [response.data?.token]);

				dispatch(setUserToken(response.data?.token));
				signIn(response?.data, response.data?.token);

				navigate("/signin");
			}
		} catch (error) {
			console.error(error);
		} finally {
			setLoader(false);
		}
	};

	return (
		<div
			className="min-h-screen flex items-center justify-center px-6"
			style={{ backgroundColor: app_theme?.background }}
		>
			<div className="w-full max-w-md bg-white p-8 rounded-xl shadow-lg">
				<h2 className="text-2xl font-bold text-[#C9A97E] mb-6">Reset Password</h2>

				<Formik
					initialValues={{ password: "", confirm_password: "" }}
					validationSchema={resetPasswordSchema}
					onSubmit={handleReset}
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
								disabled={loader}
								className="w-full py-3 bg-[#C9A97E] text-white rounded-lg font-semibold hover:opacity-90 transition"
							>
								{loader ? "Please wait..." : "Continue"}
							</button>

							{/* Back to Sign In */}
							<div className="text-center mt-4">
								<span className="text-gray-600">Back to </span>
								<button
									type="button"
									onClick={() => navigate("/signin")}
									className="text-[#C9A97E] underline ml-1"
								>
									Sign In
								</button>
							</div>
						</form>
					)}
				</Formik>
			</div>
		</div>
	);
};

export default ResetPassword;
