import React, { useState, useContext } from "react";
import { Formik } from "formik";
import * as Yup from "yup";
import { useDispatch, useSelector } from "react-redux";
import { Phone, Mail } from "lucide-react";
// Import your existing modules (adjust paths as needed)
// import TextInputComponent from "../components/textinput_component";
// import ButtonComponent from "../components/btn_Component";
// import { securityQuestionSchema } from "../config/validator";
// import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
// import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
// import { MODULE_NUMBER } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
// import { setAsyncStorage } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
// import { SUB_URL, USERTOKEN } from "../constants";
// import { setUserToken } from "../Redux_Architecture/actions";
// import { apiService } from "../Application_Configuration_Modules/api/api_service";
// import { setUserDetails } from "../Application_Configuration_Modules/pojoFile/common_pojo";
// import { login_Handler } from "../Store/appStateHandler";
// import { AuthContext } from "../Store/context";
import { createRegistrationPayload } from "@repo/auth";
// import { getSocketInfo } from "../Application_Configuration_Modules/pojoFile/common_pojo";

const SecurityQuestion = ({ navigation, route }) => {
	const dispatch = useDispatch();
	// const { app_theme } = useSelector((state) => state.App_Theme);
	const { username, name, password, isRegister, user_id } = route?.params?.data || {};
	const [loader, setLoader] = useState(false);
	const { isTablet } = useSelector((state) => state.SystemInfo);

	const { signIn } = useContext(AuthContext);

	const inputField = [
		{
			name: "school",
			placeholder: "Your answer",
			label: "1. What is your school name?",
			password: false,
		},
		{
			name: "movie",
			placeholder: "Your answer",
			label: "2. What is the name of your favorite movie?",
			password: false,
		},
	];

	const handleRegister = async (values) => {
		setLoader(true);
		
		// For web, you might use a different notification token method
		// let notification_token = await messaging().getToken();
		let notification_token = ""; // Placeholder for web
		
		const payload = await createRegistrationPayload({
			url: SUB_URL.REGISTER,
			data: {
				username: username,
				password: password,
				name: name,
				security_questions: [
					{ qn: "What is your school name", ans: values?.school },
					{ qn: "What is the name of your favorite movie", ans: values?.movie },
				],
				pushnotification_token: notification_token,
				user_role: "user",
				// socket_id: getSocketInfo(),
			},
		});

		navigation.navigate("Verification");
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

		const payload = {
			url: SUB_URL.FORGOT_PASSWORD,
			data: value,
		};

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			navigation.navigate("resetPassword", { value });
		}
		setLoader(false);
	};

	const handleVerify = (values) => {
		isRegister ? handleRegister(values) : handleForgotPassword(values);
	};

	return (
		<div 
			className="min-h-screen flex items-center justify-center"
			style={{ backgroundColor: app_theme.background }}
		>
			<div className={`w-full ${isTablet ? 'max-w-[664px]' : 'max-w-[380px]'} px-4`}>
				<Formik
					initialValues={{ school: "", movie: "" }}
					validationSchema={securityQuestionSchema}
					onSubmit={handleVerify}
				>
					{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
						<div className="flex flex-col">
							<h1 
								className={`${isTablet ? 'text-[40px]' : 'text-[26px]'} font-bold mb-3`}
								style={{ color: app_theme.primary || '#007AFF' }}
							>
								Security Question
							</h1>
							
							<p 
								className={`${isTablet ? 'text-base' : 'text-sm'} font-normal mb-7`}
								style={{ color: app_theme.text }}
							>
								Please answer the following questions to verify your identity
							</p>

							<TextInputComponent
								inputField={inputField}
								handleChange={handleChange}
								handleBlur={handleBlur}
								values={values}
								errors={errors}
								touched={touched}
							/>

							<div className="mt-8">
								<ButtonComponent
									buttonName={isRegister ? "Sign Up" : "Verify"}
									onPress={handleSubmit}
									loader={loader}
								/>
							</div>

							{!isRegister && (
								<div className="mt-7">
									<div className="flex justify-center mb-8">
										<span className="text-gray-600">OR</span>
									</div>

									<div className="flex flex-col items-center space-y-8">
										<button
											type="button"
											className="w-full h-[50px] rounded-full border border-gray-300 flex items-center justify-center gap-2.5 bg-transparent hover:bg-gray-50 transition-colors"
											onClick={() => navigation.navigate("ForgetPass_OTP", { Type: "Mobile" })}
										>
											<Phone size={20} className="text-gray-700" />
											<span className={`${isTablet ? 'text-lg' : 'text-sm'} text-gray-700`}>
												Change Password via Mobile
											</span>
										</button>

										<button
											type="button"
											className="w-full h-[50px] rounded-full border border-gray-300 flex items-center justify-center gap-2.5 bg-transparent hover:bg-gray-50 transition-colors"
											onClick={() => navigation.navigate("ForgetPass_OTP", { Type: "Email" })}
										>
											<Mail size={20} className="text-gray-700" />
											<span className={`${isTablet ? 'text-lg' : 'text-sm'} text-gray-700`}>
												Change Password via Email
											</span>
										</button>
									</div>
								</div>
							)}

							<div className="flex justify-center items-center mt-5">
								<span 
									className={`${isTablet ? 'text-lg' : 'text-sm'} text-gray-600`}
								>
									Back to
								</span>
								<button
									type="button"
									className={`${isTablet ? 'text-lg' : 'text-sm'} underline ml-1 p-1`}
									style={{ color: app_theme.primary || '#007AFF' }}
									onClick={() => navigation.navigate("SignIn")}
								>
									Sign In
								</button>
							</div>
						</div>
					)}
				</Formik>
			</div>
		</div>
	);
};

export default SecurityQuestion;