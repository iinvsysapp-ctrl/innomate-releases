import { useState } from "react";
import { Formik } from "formik";
import { useDispatch } from "react-redux";
import { AUTH_SUB_URL, createPayload, securityQuestionSchema } from "@repo/auth";
import { DynamicForm, Button } from "@packages/ui";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { ArrowLeft, Mail, Smartphone } from "lucide-react";
import { useGoBack } from "../../utils/navigation";
import AuthLayout from "../../layouts/AuthLayout";
import { useTheme } from "@innomate/theme";
import {
	apiService,
	elementProps,
	setUserToken,
	setUserId,
	setIsOnboarding,
	storage,
	getSocketInfo,
} from "@packages/shared";

const SecurityQuestion = () => {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const [loader, setLoader] = useState(false);
	const location = useLocation();
	const { theme, mode } = useTheme();
	const goBack = useGoBack();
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
		const soclet_id = getSocketInfo();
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

			storage.setItem("userToken", jwt_token);
			storage.setItem("session_id", session_id);
			storage.setItem("user_id", user_id);
			navigate(ROUTE_PATHS.VERIFICATION, {
				state: { jwt_token, user_id },
				replace: true,
			});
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

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			navigate(ROUTE_PATHS.RESET_PASSWORD, { state: { value } });
		}
		setLoader(false);
	};

	// const handleVerify = (values) => {
	// 	isRegister ? handleRegister(values) : handleForgotPassword(values);
	// 	// navigation.navigate("resetPassword");
	// };
	return (
		<AuthLayout>
			<div
				{...elementProps("SecurityQuestion_Container")}
				className="w-full max-w-lg items-baseline px-4 flex justify-around py-10"
			>
				{/* Back arrow */}
				<button
					{...elementProps("SecurityQuestion_Back_Button")}
					onClick={goBack}
					className="flex items-center gap-1 mb-6 transition-opacity hover:opacity-70 w-[10%]"
					style={{ color: theme.colors.textPrimary }}
				>
					<ArrowLeft size={20} />
				</button>

				<div className="w-[90%] ">
					<h2
						style={{ color: theme.colors.primaryBrand }}
						className="text-2xl sm:text-3xl font-semibold mb-2"
					>
						Security Question
					</h2>

					{/* Form */}
					<Formik
						initialValues={{ school: "", movie: "" }}
						validationSchema={securityQuestionSchema}
						onSubmit={handleSubmit}
					>
						{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
							<form {...elementProps("SecurityQuestion_Form")} onSubmit={handleSubmit}>
								<DynamicForm
									fields={inputField}
									values={values}
									errors={errors}
									touched={touched}
									onChange={handleChange}
									onBlur={handleBlur}
									containerStyle={{ marginTop: 30, color: theme.colors.textPrimary }}
								/>

								<Button
									title={`${isRegister ? "Signup" : "Verify"}`}
									onClick={handleSubmit}
									type="submit"
									loading={loader}
									variant="primary"
									fullWidth
									className="mt-10"
									style={{
										background: theme.colors.primaryBrand,
										color: theme.colors.textButton,
										borderRadius: theme.buttons.borderRadius,
									}}
								/>
							</form>
						)}
					</Formik>
					{forget && (
						<div className="flex items-center gap-3 px-3 mt-6">
							<div className="flex-1 h-px" style={{ backgroundColor: theme.colors.divider1 }} />
							<span
								className="text-[3.5vw] sm:text-sm font-semibold px-2"
								style={{
									color: theme.colors.primaryBrand,
									backgroundColor: theme.colors.divider1,
									borderRadius: theme.buttons.borderRadius,
									padding: "2px 18px",
								}}
							>
								Or
							</span>
							<div className="flex-1 h-px" style={{ backgroundColor: theme.colors.divider1 }} />
						</div>
					)}

					{forget && (
						<div className="mt-6 flex flex-col  gap-4">
							<button
								{...elementProps("SecurityQuestion_MobileButton")}
								onClick={() => {
									navigate(ROUTE_PATHS.SECURITY_OTP, {
										state: { Type: "Mobile", user_id: user_id },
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
								<div className="w-[30%] flex justify-end">
									<Smartphone size={20} color={theme.colors.textPrimary} />
								</div>
								<div className="w-[70%] flex justify-start">
									<span style={{ color: theme.colors.textPrimary }} className="text-left">
										Change Password Via Mobile
									</span>
								</div>
							</button>

							<button
								{...elementProps("SecurityQuestion_EmailButton")}
								onClick={() => {
									navigate(ROUTE_PATHS.SECURITY_OTP, {
										state: { Type: "Email", user_id: user_id },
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
								<div className="w-[30%] flex justify-end">
									<Mail size={20} color={theme.colors.textPrimary} />
								</div>
								<div className="w-[70%] flex justify-start">
									<span style={{ color: theme.colors.textPrimary }} className="text-left">
										Change Password Via Email
									</span>
								</div>
							</button>
						</div>
					)}
				</div>

				{/* Header */}
			</div>
		</AuthLayout>
	);
};

export default SecurityQuestion;
