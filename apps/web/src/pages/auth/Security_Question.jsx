import React, { useState, useContext } from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";

// import { getSocketInfo } from "../../Application_Configuration_Modules/pojoFile/common_pojo";

import { AUTH_SUB_URL, createPayload, securityQuestionSchema } from "@repo/auth";
import { DynamicForm, Button } from "@packages/ui";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AuthLayout from "../../layouts/AuthLayout";
import { apiService } from "@packages/shared/src/api/Api_Service";
import { setUserToken } from "@packages/shared/src/redux/slice/user_slice";
import { setIsOnboarding } from "@packages/shared/src/redux/slice/ui_slice";

const SecurityQuestion = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const [loader, setLoader] = useState(false);
	const location = useLocation();
	const { username, name, password, isRegister, user_id, forget, user_role } =
		location.state || {};

	console.table("Received state in SecurityQuestion component:", {
		username,
		name,
		password,
		isRegister,
		user_id,
		forget,
		user_role,
	});

	const inputField = [
		{
			name: "school",
			placeholder: "Your answer",
			label: "1. What is your school name?",
			type: "text",
		},
		{
			name: "movie",
			placeholder: "Your answer",
			label: "2. What is the name of your favorite movie?",
			type: "text",
		},
	];

	const handleSubmit = (values) => {
		console.log("Form submitted with values:", values);
		// navigate(ROUTE_PATHS.VERIFICATION);
		// navigation.navigate("Verification");

		isRegister ? handleRegister(values) : handleForgotPassword(values);
	};

	const handleRegister = async (values) => {
		setLoader(true);
		// let notification_token = await messaging().getToken();
		const soclet_id = await localStorage.getItem("socket_id");
		const payload = await createPayload({
			url: AUTH_SUB_URL.REGISTER,
			data: {
				username: username,
				password: password,
				name: name,
				security_questions: [
					{ qn: "What is your school name", ans: values?.school },
					{ qn: "What is the name of your favorite movie", ans: values?.movie },
				],
				// pushnotification_token: notification_token,
				user_role: user_role,
				socket_id: soclet_id,
			},
			includeDeviceInfo: true,
		});
		console.log("Register payload:", payload);

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			console.warn("Registration successful:", response.data);
			const responseData = response.data?.data || response.data;
			const { jwt_token, user_id, session_id } = responseData;
			dispatch(setIsOnboarding(true));
			dispatch(setUserToken(jwt_token));
			// signIn(responseData, jwt_token);
			dispatch(setUserId(user_id));

			localStorage.setItem("user_token", jwt_token);
			localStorage.setItem("session_id", session_id);
			localStorage.setItem("user_id", user_id);
			navigate(ROUTE_PATHS.VERIFICATION, {
				state: { jwt_token, user_id },
				replace: true,
			});
			// const payload = {
			// 	url: AUTH_SUB_URL.PROFILE,
			// 	method: "get",
			// };
			// const profileResponse = await apiService(payload);
			// if (profileResponse?.status >= 200 && profileResponse?.status <= 299) {
			// 	dispatch(setProfileInfo(profileResponse?.data?.data));
			// 	// Handle profile data as needed
			// } else {
			// 	console.error("Failed to fetch profile data:", profileResponse);
			// }
		}
		setLoader(false);
	};

	const handleForgotPassword = async (values) => {
		setLoader(true);

		const value = {
			user_id: user_id,
			security_questions: [
				{
					qn: "What is your school name",
					ans: values?.school,
				},
				{
					qn: "What is the name of your favorite movie",
					ans: values?.movie,
				},
			],
		};

		const payload = await createPayload({
			url: AUTH_SUB_URL.FORGOT_PASSWORD,
			data: value,
		});

		// const payload = {
		// 	url: SUB_URL.FORGOT_PASSWORD,
		// 	data: value,
		// };

		console.log("Forgot Password payload:", payload);
		navigate(ROUTE_PATHS.RESET_PASSWORD, { state: { value } });

		// const response = await apiService(payload);
		// if (response?.status >= 200 && response?.status <= 299) {
		// }
		// setLoader(false);
	};

	// const handleVerify = (values) => {
	// 	isRegister ? handleRegister(values) : handleForgotPassword(values);
	// 	// navigation.navigate("resetPassword");
	// };
	return (
		<AuthLayout>
			<div
				style={{
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
					height: "100%",
				}}
			>
				<div className="">
					<h2 className="text-(--primary) font-bold text-2xl align-left font-semiboldmb-4">
						Security Question
					</h2>
					<p className="mb-4">Please answer the following questions to verify your identity</p>
				</div>
				<div className="flex items-center justify-center">
					<div className={`w-full px-4`}>
						<Formik
							initialValues={{ school: "", movie: "" }}
							validationSchema={securityQuestionSchema}
							onSubmit={handleSubmit}
						>
							{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
								<form onSubmit={handleSubmit}>
									<DynamicForm
										fields={inputField}
										values={values}
										errors={errors}
										touched={touched}
										onChange={handleChange}
										onBlur={handleBlur}
									/>

									<Button
										title="Submit"
										onClick={handleSubmit}
										type="submit"
										loading={loader}
										variant="primary"
										fullWidth
										className="mt-10"
									/>
								</form>
							)}
						</Formik>
					</div>
				</div>
				<div className="mt-4 text-sm">
					<p>
						Back to{" "}
						<Link to="/signin" className="text-(--primary) underline font-medium ">
							Sign In
						</Link>
					</p>
				</div>
				{forget && (
					<div className="mt-6 flex flex-col gap-4 px-5">
						<button
							onClick={() => {
								navigate(ROUTE_PATHS.SECURITY_OTP, { state: { Type: "Mobile", user_id: user_id } });
							}}
							className="border border-gray-200 p-2  rounded-md px-10"
						>
							Change Password Via Mobile
						</button>
						<button
							onClick={() => {
								navigate(ROUTE_PATHS.SECURITY_OTP, { state: { Type: "Email", user_id: user_id } });
							}}
							className="border border-gray-200 p-2  rounded-lg px-10"
						>
							Change Password Via Email
						</button>
					</div>
				)}
			</div>
		</AuthLayout>
	);
};

export default SecurityQuestion;
