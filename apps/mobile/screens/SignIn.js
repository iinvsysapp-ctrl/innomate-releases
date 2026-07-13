import React, { useState, useEffect, useCallback } from "react";
import {
	View,
	KeyboardAvoidingView,
	TouchableWithoutFeedback,
	Text,
	StyleSheet,
	Keyboard,
	Platform,
	TouchableOpacity,
	SafeAreaView,
	ScrollView,
} from "react-native";
import { useSelector, useDispatch } from "react-redux";
import { Formik } from "formik";
import NetInfo from "@react-native-community/netinfo";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../config/theme";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import TextInputComponent from "../components/textinput_component";
import { useResponsive } from "../config/responsiveConvert";
import Lock_SVG from "../assets/Svg/lock_svg";
import ButtonComponent from "../components/btn_Component";
import { signInSchema } from "../config/validator";
import { USERID, USERTOKEN } from "../constants";
import UserName_SVG from "../assets/Svg/user_name_svg";
import ShareIconSVG from "../assets/Svg/share_svg";
import { CONSOLE } from "../Application_Configuration_Modules/api/base_url";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import messaging from "@react-native-firebase/messaging";
import {
	apiService,
	getDeviceZone,
	getUserBasedPayload,
	setUserId,
	setUserToken,
	storage,
	elementProps,
	store,
	getSocketInfo,
	uploadFilesApi,
} from "@packages/shared";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";

import DeviceLimitModal from "../components/model/DeviceLimitModal";
import { useTheme } from "@innomate/theme";
import Entypo from "react-native-vector-icons/Entypo";
import Fontisto from "react-native-vector-icons/Fontisto";
import { getNotificationToken } from "../helper/notificationHandler";

const SignIn = ({ navigation }) => {
	// ✅ All hooks called at the top level of a functional component
	const { theme } = useTheme();
	const dispatch = useDispatch();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive("class");

	const [keyboardView, setKeyboardView] = useState(false);
	const [loader, setLoader] = useState(false);
	const [limitReached, setLimitReached] = useState(false);
	const [sessionList, setSessionList] = useState([]);
	const [maxSessions, setMaxSessions] = useState(0);
	const [token, setToken] = useState("");
	const [userId, setUserIdState] = useState("");

	useEffect(() => {
		const showListener = Keyboard.addListener("keyboardDidShow", () => setKeyboardView(true));
		const hideListener = Keyboard.addListener("keyboardDidHide", () => setKeyboardView(false));
		const netUnsub = NetInfo.addEventListener((state) => {
			// handle connectivity if needed
		});
		return () => {
			showListener.remove();
			hideListener.remove();
			netUnsub();
		};
	}, []);

	const keyBoardDismiss = useCallback(() => {
		if (keyboardView) Keyboard.dismiss();
	}, [keyboardView]);

	const onSubmit = async (e, { resetForm }) => {
		setLoader(true);
		keyBoardDismiss();
		try {
			const username = e?.UserName?.toLowerCase();
			const notification_token = await getNotificationToken();
			console.error(notification_token);
			const payload = await createPayload({
				url: AUTH_SUB_URL.LOGIN,
				data: {
					username,
					password: e?.password,
					push_notification_token: notification_token,
					socket_id: getSocketInfo(),
				},
				includeDeviceInfo: true,
			});

			const response = await apiService(payload);
			const jwt_token = response?.data?.data?.jwt_token;
			const user_id = response?.data?.data?.user_id;
			const session_id = response?.data?.data?.session_id;

			if (response?.status >= 200 && response?.status <= 299) {
				if (response?.data?.data?.limit_reached) {
					setLimitReached(true);
					setSessionList(response?.data?.data?.session_limit_info?.sessions || []);
					setMaxSessions(response?.data?.data?.session_limit_info?.max_sessions || 0);
					setToken(jwt_token);
					setUserIdState(user_id);
					return;
				} else {
					storage.multiSet([
						[USERTOKEN, jwt_token],
						[USERID, user_id],
						["session_id", session_id],
					]);
					dispatch(setUserToken(jwt_token));
					dispatch(setUserId(user_id));
					getDeviceZone(getUserBasedPayload());
					resetForm();
					navigation.navigate("initalScreen");
				}
			}
		} catch (error) {
			console.warn("Error during login:", error);
		} finally {
			setLoader(false);
		}
	};

	const inputField = [
		{
			name: "UserName",
			placeholder: "Username",
			icon: <UserName_SVG color={theme.colors.textSecondary} />,
			password: false,
		},
		{
			name: "password",
			placeholder: "Password",
			icon: <Lock_SVG color={theme.colors.textSecondary} />,
			password: true,
		},
	];

	const styles = StyleSheet.create({
		container: { flex: 1 },
		form_body: {
			flex: 1,
			width: isTablet ? wpFromPx(664) : wpFromPx(380),
			alignSelf: "center",
			justifyContent: "center",
		},
		title: {
			color: PRIMARY_COLOR,
			fontSize: rfFromPx(isTablet ? 40 : 26),
			fontFamily: FONT_FAMILY_BOLD,
			paddingBottom: hpFromPx(35),
		},
		forgotPassword: {
			textDecorationLine: "underline",
			color: PRIMARY_COLOR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
			padding: 5,
		},
		dont_have_account: {
			color: "#5C6672",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		OTP_button: {
			marginTop: hpFromPx(20),
			borderWidth: 1,
			width: "100%",
			height: 50,
			borderRadius: 50,
			justifyContent: "center",
			alignItems: "center",
			flexDirection: "row",
			gap: 10,
			backgroundColor: "transparent",
		},
	});

	return (
		<SafeAreaView
			{...elementProps("SignIn_SafeAreaView")}
			style={[styles.container, { backgroundColor: theme.colors.background }]}
		>
			<TouchableWithoutFeedback
				{...elementProps("SignIn_TouchableWithoutFeedback")}
				onPress={keyBoardDismiss}
			>
				<KeyboardAvoidingView
					{...elementProps("SignIn_KeyboardAvoidingView")}
					style={{ flex: 1 }}
					behavior={Platform.OS === "ios" ? "padding" : ""}
				>
					<ScrollView
						contentContainerStyle={{ flexGrow: 1 }}
						keyboardShouldPersistTaps="handled"
						showsVerticalScrollIndicator={false}
					>
						{CONSOLE && (
							<TouchableOpacity
								{...elementProps("SignIn_ShareIconButton")}
								style={{ paddingTop: hpFromPx(20), paddingLeft: wpFromPx(20) }}
								onPress={() => uploadFilesApi()}
							>
								<ShareIconSVG
									{...elementProps("SignIn_ShareIconSVG")}
									width={wpFromPx(40)}
									height={hpFromPx(40)}
								/>
							</TouchableOpacity>
						)}
						<DeviceLimitModal
							visible={limitReached}
							sessionList={sessionList}
							max_sessions={maxSessions}
							token={token}
							user_id={userId}
							onClose={() => setLimitReached(false)}
							theme={theme}
						/>
						<Formik
							initialValues={{ UserName: "", password: "" }}
							validationSchema={signInSchema}
							onSubmit={onSubmit}
						>
							{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
								<View {...elementProps("SignIn_FormContainer")} style={styles.form_body}>
									<Text
										{...elementProps("SignInText")}
										style={[styles.title, { color: theme.colors.primaryBrand }]}
									>
										Sign In
									</Text>
									<TextInputComponent
										inputField={inputField}
										handleChange={handleChange}
										handleBlur={handleBlur}
										values={values}
										errors={errors}
										touched={touched}
										theme={theme}
									/>
									<TouchableOpacity
										{...elementProps("Sign_In_Forgot_Password")}
										style={{ marginBottom: hpFromPx(34), alignSelf: "flex-end" }}
										onPress={() => navigation.navigate("forgotPassword")}
									>
										<Text
											{...elementProps("Sign_In_ForgotPasswordText")}
											style={[styles.forgotPassword, { color: theme.colors.primaryBrand }]}
										>
											Forgot Password ?
										</Text>
									</TouchableOpacity>
									<ButtonComponent
										{...elementProps("SignInButton")}
										buttonName={Globalstrings.signIn}
										onPress={handleSubmit}
										loader={loader}
										theme={theme}
									/>
									<View
										{...elementProps("SignIn_FooterContainer")}
										style={{
											flexDirection: "row",
											justifyContent: "center",
											alignItems: "center",
											marginTop: hpFromPx(18),
										}}
									>
										<Text
											{...elementProps("DontHaveAccountText")}
											style={[styles.dont_have_account, { color: theme.colors.textSecondary }]}
										>
											Don't have an account?
										</Text>
										<TouchableOpacity
											{...elementProps("SignUpButton")}
											onPress={() => navigation.navigate("Register")}
										>
											<Text
												{...elementProps("SignUpButtonText")}
												style={[
													styles.forgotPassword,
													{ paddingLeft: wpFromPx(5), color: theme.colors.primaryBrand },
												]}
											>
												{" "}
												Sign Up
											</Text>
										</TouchableOpacity>
									</View>
									<View
										style={{ flexDirection: "column", justifyContent: "center", alignItems: "center" }}
									>
										<TouchableOpacity
											{...elementProps("SignIn_ForgetPassOTP_Button")}
											style={[styles.OTP_button, { borderColor: theme.colors.divider1 }]}
											onPress={() =>
												navigation.navigate("ForgetPass_OTP", { Type: "Mobile", signIn: true })
											}
										>
											<Entypo name="mobile" size={20} color={theme.colors.textPrimary} />
											<Text style={{ color: theme.colors.textPrimary }}>SignIn via Mobile</Text>
										</TouchableOpacity>
										<TouchableOpacity
											{...elementProps("SignIn_ForgetPassOTP_Button")}
											style={[styles.OTP_button, { borderColor: theme.colors.divider1 }]}
											onPress={() =>
												navigation.navigate("ForgetPass_OTP", { Type: "Email", signIn: true })
											}
										>
											<Fontisto color={theme.colors.textPrimary} name="email" size={20} />
											<Text style={{ color: theme.colors.textPrimary }}>SignIn via Email</Text>
										</TouchableOpacity>
									</View>
								</View>
							)}
						</Formik>
					</ScrollView>
				</KeyboardAvoidingView>
			</TouchableWithoutFeedback>
		</SafeAreaView>
	);
};

export default SignIn;
