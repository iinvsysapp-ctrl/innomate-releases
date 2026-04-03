import React, { Component } from "react";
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
} from "react-native";
import { connect } from "react-redux";
import { Formik } from "formik";
import { AuthContext } from "../Store/context";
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
import { uploadFilesApi } from "../Application_Configuration_Modules/applicationLog/console";
import { CONSOLE } from "../Application_Configuration_Modules/api/base_url";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { elementProps } from "../helper/elementid";
import messaging from "@react-native-firebase/messaging";
import { apiService, setUserId, setUserToken, storage } from "@packages/shared";
import { store } from "@packages/shared";
// import AsyncStorage from "@react-native-async-storage/async-storage";
import { AUTH_SUB_URL, createPayload } from "@repo/auth";
import { getSocketInfo } from "@packages/shared";
import DeviceLimitModal from "../components/model/DeviceLimitModal";
import { useTheme } from "@innomate/theme";
import Entypo from "react-native-vector-icons/Entypo";
import Fontisto from "react-native-vector-icons/Fontisto";

class SignIn extends Component {
	static contextType = AuthContext;

	constructor(props) {
		super(props);
		this.state = {
			keyboardView: false,
			tabIndex: 0,
			loader: false,
			limit_reached: false,
			session_list: [],
			max_sessions: 0,
			token: "",
			user_id: "",
		};
	}

	componentDidMount() {
		this.keyboardDidShowListener = Keyboard.addListener("keyboardDidShow", () => {
			this.setState({ keyboardView: true });
		});
		this.keyboardDidHideListener = Keyboard.addListener("keyboardDidHide", () => {
			this.setState({ keyboardView: false });
		});
		this.netInfoUnsubscribe = NetInfo.addEventListener(this.handleConnectivityChange);
	}

	componentWillUnmount() {
		this.keyboardDidHideListener.remove();
		this.keyboardDidShowListener.remove();
		if (this.netInfoUnsubscribe) this.netInfoUnsubscribe();
	}

	handleConnectivityChange = (state) => {
		this.setState({ connection_Status: state.isInternetReachable });
	};

	keyBoardDismiss = () => {
		if (this.state.keyboardView) {
			Keyboard.dismiss();
		}
	};

	onSubmit = async (e, { resetForm }) => {
		this.setState({ loader: true });
		this.keyBoardDismiss();

		try {
			let username = e?.UserName?.toLowerCase();
			let notification_token = await messaging().getToken();
			const payload = await createPayload({
				url: AUTH_SUB_URL.LOGIN,
				data: {
					username: username,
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
			console.error("Login response:", user_id); // Debug log for login response
			// const { signIn } = this.context;

			if (response?.status >= 200 && response?.status <= 299) {
				if (response?.data?.data?.limit_reached) {
					this.setState({
						limit_reached: true,
						session_list: response?.data?.data?.session_limit_info?.sessions || [],
						max_sessions: response?.data?.data?.session_limit_info?.max_sessions || 0,
						token: jwt_token,
						user_id: user_id,
					});
					return;
				} else {
					storage.multiSet([
						[USERTOKEN, jwt_token],
						[USERID, user_id],
						["session_id", session_id],
					]);

					store.dispatch(setUserToken(jwt_token));
					store.dispatch(setUserId(user_id));
					resetForm();
					this.props.navigation.navigate("Home");
				}
			}
		} catch (error) {
			console.warn("Error during login:", error);
		} finally {
			this.setState({ loader: false });
		}
	};

	handleForgotPassword = () => {
		this.props.navigation.navigate("forgotPassword");
	};

	render() {
		const { app_theme, isTablet, theme } = this.props;
		const { wpFromPx, rfFromPx, hpFromPx } = useResponsive("class");
		// const { theme } = useTheme();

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
			container: {
				flex: 1,
				// justifyContent: "center",
			},
			form_body: {
				flex: 1,
				// backgroundColor: "red",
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
				marginTop: hpFromPx(20),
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
		});

		return (
			<SafeAreaView
				{...elementProps("SignIn_SafeAreaView")}
				style={[styles.container, { backgroundColor: theme.colors.background }]}
			>
				<TouchableWithoutFeedback
					{...elementProps("SignIn_TouchableWithoutFeedback")}
					onPress={this.keyBoardDismiss}
				>
					<KeyboardAvoidingView
						{...elementProps("SignIn_KeyboardAvoidingView")}
						style={{ flex: 1 }}
						behavior={Platform.OS === "ios" ? "padding" : ""}
					>
						{CONSOLE && (
							<TouchableOpacity
								{...elementProps("SignIn_ShareIconButton")}
								style={{
									paddingTop: hpFromPx(20),
									paddingLeft: wpFromPx(20),
								}}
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
							visible={this.state.limit_reached}
							sessionList={this.state.session_list}
							max_sessions={this.state.max_sessions}
							token={this.state.token}
							user_id={this.state.user_id}
							onClose={() => this.setState({ limit_reached: false })}
							theme={theme}
						/>
						<Formik
							initialValues={{ UserName: "", password: "" }}
							validationSchema={signInSchema}
							onSubmit={this.onSubmit}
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
										style={{
											marginBottom: hpFromPx(34),
											alignSelf: "flex-end",
										}}
										onPress={this.handleForgotPassword}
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
										loader={this.state.loader}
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
											Don’t have an account?
										</Text>
										<TouchableOpacity
											{...elementProps("SignUpButton")}
											onPress={() => this.props.navigation.navigate("Register")}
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
										style={{
											flexDirection: "column",
											justifyContent: "center",
											alignItems: "center",
										}}
									>
										<TouchableOpacity
											style={[styles.OTP_button, { borderColor: theme.colors.divider1 }]}
											onPress={() => {
												this.props.navigation.navigate("ForgetPass_OTP", {
													Type: "Mobile",
													signIn: true,
												});
											}}
										>
											<Entypo name="mobile" size={20} color={theme.colors.textPrimary} />
											<Text style={{ color: theme.colors.textPrimary }}>SignIn via Mobile</Text>
										</TouchableOpacity>

										<TouchableOpacity
											style={[styles.OTP_button, { borderColor: theme.colors.divider1 }]}
											onPress={() => {
												this.props.navigation.navigate("ForgetPass_OTP", {
													Type: "Email",
													signIn: true,
												});
											}}
										>
											<Fontisto color={theme.colors.textPrimary} name="email" size={20} />
											<Text style={{ color: theme.colors.textPrimary }}>SignIn via Email</Text>
										</TouchableOpacity>
									</View>
								</View>
							)}
						</Formik>
					</KeyboardAvoidingView>
				</TouchableWithoutFeedback>
			</SafeAreaView>
		);
	}
}

const mapStateToProps = (state) => {
	const { theme } = useTheme();
	return {
		app_theme: state.ui_state.app_theme,
		isTablet: state.ui_state.isTablet,
		theme: theme,
	};
};

const mapDispatchToProps = (dispatch) => ({
	setUserToken: async (token) => dispatch(setUserToken(token)),
});

export default connect(mapStateToProps, mapDispatchToProps)(SignIn);
