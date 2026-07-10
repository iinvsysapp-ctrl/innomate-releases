import React, { useState } from "react";
import {
	SafeAreaView,
	View,
	Text,
	StyleSheet,
	KeyboardAvoidingView,
	Platform,
	Keyboard,
	TouchableWithoutFeedback,
	TouchableOpacity,
	ScrollView,
} from "react-native";
import { Formik } from "formik";
import { useDispatch, useSelector } from "react-redux";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../config/theme";
import TextInputComponent from "../components/textinput_component";
import ButtonComponent from "../components/btn_Component";
import { securityQuestionSchema } from "../config/validator";
import { USERID, USERTOKEN } from "../constants";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import messaging from "@react-native-firebase/messaging";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import {
	getSocketInfo,
	storage,
	elementProps,
	setUserToken,
	setUserId,
	apiService,
	setAsyncStorage,
	setIsOnboarding,
} from "@packages/shared";
import Entypo from "react-native-vector-icons/Entypo";
import Fontisto from "react-native-vector-icons/Fontisto";
import { useTheme } from "@innomate/theme";
import { getNotificationToken } from "../helper/notificationHandler";

const Security_Question = ({ navigation, route }) => {
	const dispatch = useDispatch();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { username, name, password, isRegister, user_id } = route.params?.data;
	const [loader, setLoader] = useState(false);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const { theme } = useTheme();

	console.log("Received route params:", route.params);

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
		try {
			Keyboard.dismiss();
			setLoader(true);
			let notification_token = await getNotificationToken();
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
					push_notification_token: notification_token,
					user_role: "user",
					socket_id: getSocketInfo(), // Get socket ID from common_pojo
				},
				includeDeviceInfo: true,
			});

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				const responseData = response.data?.data || response.data;
				const { jwt_token, user_id, session_id } = responseData;
				dispatch(setIsOnboarding(true));
				dispatch(setUserToken(jwt_token));

				dispatch(setUserId(user_id));
				storage.multiSet([
					[USERTOKEN, jwt_token],
					[USERID, user_id],
					["session_id", session_id],
				]);

				navigation.navigate("Verification", { jwt_token, user_id });
			}
		} catch (error) {
			console.error("Error in handleRegister:", error);
		} finally {
			setLoader(false);
		}
	};

	const handleForgotPassword = async (values) => {
		try {
			Keyboard.dismiss();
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
				url: AUTH_SUB_URL.FORGOT_PASSWORD,
				data: value,
			};

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				navigation.navigate("resetPassword", { value });
			}
		} catch (error) {
			console.error("Error in handleForgotPassword:", error);
		} finally {
			setLoader(false);
		}
	};

	const handleVerify = (values) => {
		isRegister ? handleRegister(values) : handleForgotPassword(values);
		// navigation.navigate("resetPassword");
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
		},
		inner: {
			flex: 1,
			width: wpFromPx(isTablet ? 664 : 380),
			alignSelf: "center",
			justifyContent: "center",
		},
		title: {
			fontSize: rfFromPx(isTablet ? 40 : 26),
			fontFamily: FONT_FAMILY_BOLD,
			color: PRIMARY_COLOR,
			marginBottom: hpFromPx(12),
		},
		subtitle: {
			// color: "#FFFFFF",
			fontSize: rfFromPx(isTablet ? 16 : 14),
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
			marginBottom: hpFromPx(27),
		},
		backToSignIn: {
			flexDirection: "row",
			justifyContent: "center",
			marginTop: hpFromPx(18),
		},
		backText: {
			color: "#5C6672",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		linkText: {
			color: PRIMARY_COLOR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "400",
			textDecorationLine: "underline",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		forgotPassword: {
			textDecorationLine: "underline",
			color: PRIMARY_COLOR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
			// backgroundColor: "red",
			padding: 5,
		},
		dont_have_account: {
			color: "#5C6672",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		OTP_button: {
			marginTop: hpFromPx(33),
			borderTopWidth: 1,
			borderBottomWidth: 1,
			borderLeftWidth: 1,
			borderRightWidth: 1,
			width: "100%",
			height: 50,
			borderRadius: 50,
			justifyContent: "center",
			alignItems: "center",
			flexDirection: "row",
			gap: 10,
			backgroundColor: "transparent",
		},
		container1: {
			flexDirection: "row",
			alignItems: "center",
			paddingHorizontal: 12,
			paddingVertical: 8,
			marginTop: hpFromPx(33),
		},
		line: {
			flex: 1,
			height: 1,
		},
		text: {
			fontSize: 14, // equivalent to sm
			fontWeight: "600",
			paddingHorizontal: 8,
		},
	});

	return (
		<SafeAreaView
			{...elementProps("security_SafeAreaView")}
			style={[styles.container, { backgroundColor: theme.colors.background }]}
		>
			<KeyboardAvoidingView
				{...elementProps("security_KeyboardAvoidingView")}
				style={{ flex: 1 }}
				behavior={Platform.OS === "ios" ? "padding" : undefined}
				keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
			>
				<ScrollView
					contentContainerStyle={{
						flexGrow: 1,
						justifyContent: "flex-end",
					}}
					keyboardShouldPersistTaps="handled"
					showsVerticalScrollIndicator={false}
				>
					<TouchableWithoutFeedback
						{...elementProps("security_TouchableWithoutFeedback")}
						onPress={Keyboard.dismiss}
					>
						<Formik
							initialValues={{ school: "", movie: "" }}
							validationSchema={securityQuestionSchema}
							onSubmit={handleVerify}
						>
							{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
								<View {...elementProps("security_InnerContainer")} style={styles.inner}>
									<Text
										{...elementProps("security_TitleText")}
										style={[styles.title, { color: theme.colors.primaryBrand }]}
									>
										Security Question
									</Text>
									<Text
										{...elementProps("security_SubtitleText")}
										style={[styles.subtitle, { color: theme.colors.text }]}
									>
										Please answer the following questions to verify your identity
									</Text>

									<TextInputComponent
										{...elementProps("security_InputFields")}
										inputField={inputField}
										handleChange={handleChange}
										handleBlur={handleBlur}
										values={values}
										errors={errors}
										touched={touched}
										theme={theme}
									/>

									<View
										{...elementProps("security_ButtonContainer")}
										style={{ marginTop: hpFromPx(33) }}
									>
										<ButtonComponent
											{...elementProps(isRegister ? "security_SignUpButton" : "security_VerifyButton")}
											buttonName={isRegister ? "Sign Up" : "Verify"}
											onPress={handleSubmit}
											loader={loader}
											theme={theme}
										/>
									</View>
									{!isRegister && (
										<View {...elementProps("security_ForgotPasswordContainer")}>
											<View style={styles.container1}>
												<View style={[styles.line, { backgroundColor: theme.colors.divider1 }]} />
												<View
													style={{
														backgroundColor: theme.colors.divider1,
														paddingHorizontal: wpFromPx(10),
														borderRadius: theme.buttons.inputsField.radius,
													}}
												>
													<Text style={[styles.text, { color: theme.colors.primaryBrand }]}>Or</Text>
												</View>
												<View style={[styles.line, { backgroundColor: theme.colors.divider1 }]} />
											</View>

											<View
												style={{
													flexDirection: "column",
													justifyContent: "center",
													alignItems: "center",
												}}
											>
												<TouchableOpacity
													{...elementProps("SecurityQuestion_ForgetPassOTP_Button")}
													style={[styles.OTP_button, { borderColor: theme.colors.divider1 }]}
													onPress={() =>
														navigation.navigate("ForgetPass_OTP", { Type: "Mobile", user_id: user_id })
													}
												>
													<Entypo name="mobile" size={20} color={theme.colors.textPrimary} />
													<Text style={{ color: theme.colors.textPrimary }}>
														Change Password via Mobile
													</Text>
												</TouchableOpacity>

												<TouchableOpacity
													{...elementProps("SecurityQuestion_ForgetPassOTP_Button")}
													style={[styles.OTP_button, { borderColor: theme.colors.divider1 }]}
													onPress={() =>
														navigation.navigate("ForgetPass_OTP", { Type: "Email", user_id: user_id })
													}
												>
													<Fontisto color={theme.colors.textPrimary} name="email" size={20} />
													<Text style={{ color: theme.colors.textPrimary }}>Change Password via Email</Text>
												</TouchableOpacity>
											</View>
										</View>
									)}
									<View
										{...elementProps("security_BackContainer")}
										style={{
											flexDirection: "row",
											justifyContent: "center",
											alignItems: "center",
											marginTop: hpFromPx(18),
										}}
									>
										<Text
											{...elementProps("security_BackToText")}
											style={[styles.dont_have_account, { color: theme.colors.textSecondary }]}
										>
											Back to
										</Text>
										<TouchableOpacity
											{...elementProps("security_BackToSignInLink")}
											onPress={() => navigation.navigate("SignIn")}
										>
											<Text
												{...elementProps("security_BackToSignInText")}
												style={[
													styles.forgotPassword,
													{ paddingLeft: wpFromPx(5), color: theme.colors.primaryBrand },
												]}
											>
												{" "}
												Sign In
											</Text>
										</TouchableOpacity>
									</View>
								</View>
							)}
						</Formik>
					</TouchableWithoutFeedback>
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

export default Security_Question;
