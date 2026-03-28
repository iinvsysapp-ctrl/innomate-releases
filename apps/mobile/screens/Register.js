import React, { Component } from "react";
import {
	View,
	Text,
	SafeAreaView,
	Keyboard,
	TouchableWithoutFeedback,
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	TouchableOpacity,
	StyleSheet,
} from "react-native";
import { Formik } from "formik";
import * as Yup from "yup";
import NetInfo from "@react-native-community/netinfo";
import { connect } from "react-redux";
import { register } from "../Application_Configuration_Modules/api/auth/http_api";
import { FONT_FAMILY_REGULAR, height, PRIMARY_COLOR, width } from "../config/theme";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import { getAsyncStorage } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { MODULE_NUMBER } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../config/responsiveConvert";
import ButtonComponent from "../components/btn_Component";
import TextInputComponent from "../components/textinput_component";
import User_SVG from "../assets/Svg/user_svg";
import Lock_SVG from "../assets/Svg/lock_svg";
import { signUpSchema } from "../config/validator";
import CheckBox from "@react-native-community/checkbox";
import PrivacyPolicy from "../components/PrivacyPolicy";
import UserName_SVG from "../assets/Svg/user_name_svg";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { elementProps } from "../helper/elementid";
import { PayLoadCreation } from "@repo/auth";
import { setUser } from "../Application_Configuration_Modules/pojoFile/common_pojo";
import { useTheme } from "@innomate/theme";
import { apiService } from "@packages/shared";

class Register extends Component {
	state = {
		connection_Status: true,
		keyboardView: false,
		loader: false,
		privacyPolicyView: false,
		username: "",
		name: "",
		password: "",
		confirm_password: "",
		terms_condition: false,
	};

	componentDidMount = async () => {
		const lang = await getAsyncStorage("Language", MODULE_NUMBER[17] + "6");
		if (lang) Globalstrings.setLanguage(lang);

		this.keyboardDidShowListener = Keyboard.addListener("keyboardDidShow", () =>
			this.setState({ keyboardView: true }),
		);
		this.keyboardDidHideListener = Keyboard.addListener("keyboardDidHide", () =>
			this.setState({ keyboardView: false }),
		);
		this.netInfoUnsubscribe = NetInfo.addEventListener(this.handleConnectivityChange);
	};

	componentWillUnmount() {
		this.keyboardDidShowListener.remove();
		this.keyboardDidHideListener.remove();
		if (this.netInfoUnsubscribe) this.netInfoUnsubscribe();
	}

	handleConnectivityChange = (state) => {
		this.setState({ connection_Status: state.isInternetReachable });
	};

	keyBoardDismiss = () => {
		Keyboard.dismiss();
	};

	onSubmit = async (values, { resetForm }) => {
		this.setState({ loader: true });
		this.keyBoardDismiss();

		try {
			const data = {
				user_role: "user",
				username: values.username.toLowerCase(),
				name: values.name,
				password: values.password,
				isRegister: true,
			};
			const payload = PayLoadCreation(data);

			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status <= 299) {
				setUser(data);
				this.props.navigation.navigate("Security", { data });
			}
		} catch (error) {
			//console.error("Error during registration:", error);
		} finally {
			this.setState({ loader: false });
		}
	};

	hidePrivacyView = () => {
		this.setState({ privacyPolicyView: false });
	};

	render() {
		const { app_theme, isTablet, theme } = this.props;
		const { wpFromPx, rfFromPx, hpFromPx } = useResponsive("class");

		const inputField = [
			{
				name: "username",
				placeholder: "Username",
				icon: <UserName_SVG color={theme.colors.textSecondary} />,
				password: false,
			},
			{
				name: "name",
				placeholder: "Name",
				icon: <User_SVG color={theme.colors.textSecondary} />,
				password: false,
			},
			{
				name: "password",
				placeholder: "Password",
				icon: <Lock_SVG color={theme.colors.textSecondary} />,
				password: true,
			},
			{
				name: "confirm_password",
				placeholder: "Confirm Password",
				icon: <Lock_SVG color={theme.colors.textSecondary} />,
				password: true,
			},
		];

		const styles = StyleSheet.create({
			container: {
				flex: 1,
				justifyContent: "center",
			},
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
				// backgroundColor: "red",
				padding: 5,
			},
			dont_have_account: {
				color: "#5C6672",
				fontSize: rfFromPx(isTablet ? 18 : 14),
				fontWeight: "400",
				fontFamily: FONT_FAMILY_REGULAR,
				textAlign: "center",
				// paddingTop: hpFromPx(18),
				flexDirection: "row",
			},
			terms_and_condition: {
				flexDirection: "row",
				alignItems: "center",
				gap: 10,
				marginTop: hpFromPx(24),
			},
			terms_and_condition_text: {
				// color: "#5C6672",
				fontSize: rfFromPx(isTablet ? 18 : 16),
				fontWeight: "400",
				fontFamily: FONT_FAMILY_REGULAR,
			},

			cardItem: {
				position: "absolute",
				zIndex: 1,
				height: height - 200,
				top: 100,
				flexDirection: "column",
				justifyContent: "center",
				alignItems: "center",
				alignSelf: "center",
				borderRadius: 10,
				width: width - 20,
				backgroundColor: "rgb(255,255,255)",
				// marginHorizontal: "5%",
			},
		});

		return (
			<SafeAreaView
				{...elementProps("Register_SafeAreaView")}
				style={[styles.container, { backgroundColor: theme.colors.background }]}
			>
				<TouchableWithoutFeedback
					{...elementProps("Register_TouchableWithoutFeedback")}
					onPress={this.keyBoardDismiss}
				>
					<View {...elementProps("Register_MainContainer")} style={styles.container}>
						<KeyboardAvoidingView
							{...elementProps("Register_KeyboardAvoidingView")}
							style={{ flex: 1 }}
							behavior={Platform.OS === "ios" ? "padding" : ""}
							showsVerticalScrollIndicator={false}
						>
							<ScrollView
								{...elementProps("Register_ScrollView")}
								contentContainerStyle={{ flexGrow: 1 }}
								keyboardShouldPersistTaps="handled"
							>
								<Formik
									initialValues={{
										username: "",
										name: "",
										password: "",
										confirm_password: "",
										terms_condition: false,
									}}
									validationSchema={signUpSchema}
									onSubmit={this.onSubmit}
								>
									{({
										handleChange,
										handleBlur,
										handleSubmit,
										setFieldValue,
										// setFieldTouched,
										values,
										errors,
										touched,
									}) => (
										<View style={styles.form_body}>
											<Text
												{...elementProps("Register_TitleText")}
												style={[styles.title, { color: theme.colors.primaryBrand }]}
											>
												Sign Up
											</Text>

											<TextInputComponent
												{...elementProps("Register_TextInputComponent")}
												inputField={inputField}
												handleChange={handleChange}
												handleBlur={handleBlur}
												values={""}
												errors={errors}
												touched={touched}
												theme={theme}
											/>

											<View
												{...elementProps("Register_TermsContainer")}
												style={styles.terms_and_condition}
											>
												<CheckBox
													{...elementProps("Register_CheckBox")}
													type={"checkbox"}
													tintColors={{
														true: theme.colors.primaryBrand,
														false: theme.colors.primaryBrand,
													}}
													name="terms_condition"
													disabled={false}
													value={values.terms_condition}
													onValueChange={(value) => {
														setFieldValue("terms_condition", value);
														// setFieldTouched("terms_condition", true);
													}}
												/>
												<TouchableOpacity
													{...elementProps("Register_AcceptTermsButton")}
													onPress={() => this.setState({ privacyPolicyView: true })}
												>
													<Text
														{...elementProps("Register_AcceptTermsText")}
														style={[
															styles.terms_and_condition_text,
															{
																color: theme.colors.primaryBrand,
																textDecorationLine: "underline",
															},
														]}
													>
														Accept Terms and Conditions
													</Text>
												</TouchableOpacity>
											</View>

											{errors.terms_condition && touched.terms_condition && (
												<Text
													{...elementProps("Register_TermsErrorText")}
													style={[
														styles.terms_and_condition_text,
														{ color: "#FF3B30", fontSize: rfFromPx(isTablet ? 14 : 12) },
													]}
												>
													{errors.terms_condition}
												</Text>
											)}

											<View
												{...elementProps("Register_NextButtonContainer")}
												style={{ paddingTop: hpFromPx(24) }}
											>
												<ButtonComponent
													{...elementProps("Register_NextButton")}
													buttonName={"Next"}
													onPress={handleSubmit}
													loader={this.state.loader}
													theme={theme}
												/>
											</View>

											<View
												{...elementProps("Register_FooterContainer")}
												style={{
													flexDirection: "row",
													justifyContent: "center",
													alignItems: "center",
													marginTop: hpFromPx(18),
													// backgroundColor: "blue",
												}}
											>
												<Text
													{...elementProps("Register_AlreadyAccountText")}
													style={[styles.dont_have_account, { color: theme.colors.textSecondary }]}
												>
													Already have an account?
												</Text>
												<TouchableOpacity
													{...elementProps("Register_SignInButton")}
													onPress={() => this.props.navigation.navigate("SignIn")}
												>
													<Text
														{...elementProps("Register_SignInText")}
														style={[
															styles.forgotPassword,
															{ paddingLeft: wpFromPx(5) },
															{ color: theme.colors.primaryBrand },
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
							</ScrollView>
						</KeyboardAvoidingView>
					</View>
				</TouchableWithoutFeedback>
				{this.state.privacyPolicyView && (
					<View style={styles.cardItem}>
						<PrivacyPolicy cancelView={this.hidePrivacyView} />
					</View>
				)}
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

export default connect(mapStateToProps)(Register);
