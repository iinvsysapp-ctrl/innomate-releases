import React, { useEffect, useState } from "react";
import {
	View,
	Text,
	TextInput,
	TouchableOpacity,
	StyleSheet,
	Pressable,
	KeyboardAvoidingView,
	Platform,
	ScrollView,
} from "react-native";
import Modal from "react-native-modal";
import { Formik } from "formik";
import * as Yup from "yup";
import { BlurView } from "@react-native-community/blur";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import {
	CHILD_FONT_SIZE,
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
	TEXT_FONT_SIZE,
} from "../../config/theme";
import { useDispatch, useSelector } from "react-redux";
import ShowPasswordIcon from "../ProfileSvg/ShowPasswordIconSvg";
import HidePasswordIcon from "../ProfileSvg/HidePasswordIconSvg";
import TextInputComponent from "../../components/textinput_component";
import { securityQuestionSchema } from "../../config/validator";
import ButtonComponent from "../../components/btn_Component";
import { SUB_URL, USERTOKEN } from "../../constants";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import { AuthContext } from "../../Store/context";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import Icon from "react-native-vector-icons/Feather";
import { CHANGE_PASSWORD_VALIDATION } from "../Config/Config";
import { elementProps } from "../../helper/elementid";
import messaging from "@react-native-firebase/messaging";
import { setUserToken } from "@packages/shared/src/redux/slice/user_slice";

const ChangePasswordModal = ({ isVisible, onClose, submitButtonFuc }) => {
	const { loginState, changeBearerToken } = React.useContext(AuthContext);
	const { userDetails } = loginState;
	const [popUpMangement, setPopUpMangement] = useState(0);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [showCurrent, setShowCurrent] = useState(false);
	const [showNew, setShowNew] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);
	const [loader, setLoader] = useState(false);
	const dispatch = useDispatch();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	//    .max(16, "Minimum 16 characters"),
	//   newPassword: Yup.string()
	//    .min(8, "Minimum 8 characters")
	//    .notOneOf([Yup.ref("currentPassword")], "New password must be different")
	//    .matches(/[a-zA-Z]/, "Must include letters")
	//    .matches(/\d/, "Must include numbers")
	//    .matches(/[!@#$%^&*(),.?":{}|<>]/, "Must include a special character")
	//    .required("New password is required"),
	//   confirmPassword: Yup.string()
	//    .oneOf([Yup.ref("newPassword")], "Confirm password does not match the new password.")
	//    .required("Confirm password is required"),
	//  });

	//  const validationChangePassword = Yup.object().shape({
	//   newPassword: Yup.string()
	//    .min(6, "Minimum 6 characters")
	//    .matches(/[a-zA-Z]/, "Must include letters")
	//    .matches(/\d/, "Must include numbers")
	//    .matches(/[!@#$%^&*(),.?":{}|<>]/, "Must include a special character")
	//    .required("New password is required"),
	//   confirmPassword: Yup.string()
	//    .oneOf([Yup.ref("newPassword")], "Passwords do not match")
	//    .required("Confirm password is required"),
	//  });

	const validationSchema = Yup.object().shape({
		currentPassword: Yup.string()
			.min(CHANGE_PASSWORD_VALIDATION.MIN_LENGTH, CHANGE_PASSWORD_VALIDATION.MIN_STRING)
			.required(CHANGE_PASSWORD_VALIDATION.CURRENT_PASS_REQ_STRING)
			.max(CHANGE_PASSWORD_VALIDATION.MAX_LENGTH, CHANGE_PASSWORD_VALIDATION.MAX_STRING),
		newPassword: Yup.string()
			.min(CHANGE_PASSWORD_VALIDATION.MIN_LENGTH, CHANGE_PASSWORD_VALIDATION.MIN_STRING)
			.notOneOf([Yup.ref("currentPassword")], CHANGE_PASSWORD_VALIDATION.NEW_PASS_DIFF_STRING)
			//  .matches(/[a-zA-Z]/, "Must include letters")
			//  .matches(/\d/, "Must include numbers")
			//  .matches(/[!@#$%^&*(),.?":{}|<>]/, "Must include a special character")
			.matches(CHANGE_PASSWORD_VALIDATION.PASSWORD, CHANGE_PASSWORD_VALIDATION.PASS_MUST_INCLUDES)
			.required(CHANGE_PASSWORD_VALIDATION.NEW_PASS_REQ_STRING)
			.max(CHANGE_PASSWORD_VALIDATION.MAX_LENGTH, CHANGE_PASSWORD_VALIDATION.MAX_STRING),
		confirmPassword: Yup.string()
			.oneOf([Yup.ref("newPassword")], CHANGE_PASSWORD_VALIDATION.CONFIRM_PASS_NOT_MATCH)
			.required(CHANGE_PASSWORD_VALIDATION.CONFIRM_PASS_REQ_STRING),
	});

	const validationChangePassword = Yup.object().shape({
		newPassword: Yup.string()
			.min(CHANGE_PASSWORD_VALIDATION.MIN_LENGTH, CHANGE_PASSWORD_VALIDATION.MIN_STRING)
			//  .notOneOf([Yup.ref("currentPassword")], CHANGE_PASSWORD_VALIDATION.NEW_PASS_DIFF_STRING)
			//  .matches(/[a-zA-Z]/, "Must include letters")
			//  .matches(/\d/, "Must include numbers")
			//  .matches(/[!@#$%^&*(),.?":{}|<>]/, "Must include a special character")
			.matches(CHANGE_PASSWORD_VALIDATION.PASSWORD, CHANGE_PASSWORD_VALIDATION.PASS_MUST_INCLUDES)
			.max(CHANGE_PASSWORD_VALIDATION.MAX_LENGTH, CHANGE_PASSWORD_VALIDATION.MAX_STRING)
			.required(CHANGE_PASSWORD_VALIDATION.NEW_PASS_REQ_STRING),
		confirmPassword: Yup.string()
			.oneOf([Yup.ref("newPassword")], CHANGE_PASSWORD_VALIDATION.CONFIRM_PASS_NOT_MATCH)
			.required(CHANGE_PASSWORD_VALIDATION.CONFIRM_PASS_REQ_STRING),
	});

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

	const handleSubmit = (values) => {
		submitButtonFuc(values);
		//   onClose();
	};

	const handleForgotPassword = async (values) => {
		// setPopUpMangement(2);
		setLoader(true);
		const value = {
			user_id: userDetails?.user_id,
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
			setPopUpMangement(2);
		}
		setLoader(false);
	};

	const handleChangePassword = async (e) => {
		setLoader(true);
		let notification_token = await messaging().getToken();

		const payload = {
			url: SUB_URL.RESET_PASSWORD,
			method: "patch",
			data: {
				user_id: userDetails?.user_id,
				new_password: e.newPassword,
				notification_token: notification_token,
			},
		};

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			await setAsyncStorage([USERTOKEN], [response.data?.token]);
			dispatch(setUserToken(response.data?.token));
			await changeBearerToken(response.data?.token);
			toastShow("Password changed successfully", "success");
			onClose();
			setPopUpMangement(0);
		}
		setLoader(false);
	};

	const styles = StyleSheet.create({
		modal: { flex: 1, margin: 0, justifyContent: "flex-end" },
		blur: {
			//   ...StyleSheet.absoluteFillObject,
			zIndex: -1,
		},
		content: {
			backgroundColor: "rgba(242, 242, 242, 1)",
			borderTopLeftRadius: 20,
			borderTopRightRadius: 20,
			alignItems: "center",
			paddingTop: wpFromPx(isTablet ? 40 : 20),
			paddingBottom: hpFromPx(30),
			// padding: 20,
			// paddingBottom: hpFromPx(20),
		},
		title: {
			fontFamily: FONT_FAMILY_BOLD,
			textAlign: "center",
			color: app_theme.text,
			marginBottom: hpFromPx(20),
			fontSize: rfFromPx(isTablet ? 22 : 16),
		},
		subtitle: {
			// color: "#FFFFFF",
			fontSize: rfFromPx(14),
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
			marginBottom: hpFromPx(27),
		},
		info: {
			fontSize: rfFromPx(isTablet ? 16 : 12),
			color: "#797979",
			marginBottom: hpFromPx(isTablet ? 47 : 34),
			fontFamily: FONT_FAMILY_REGULAR,
			marginHorizontal: wpFromPx(isTablet ? 40 : 20),
			textAlign: "center",
			width: "80%",
		},
		inputWrapper: {
			position: "relative",
			justifyContent: "center",
			// backgroundColor: "red",
			// alignItems: "center",
			width: wpFromPx(isTablet ? 714 : 390),
			marginBottom: hpFromPx(10),

			height: hpFromPx(isTablet ? 70 : 56),
		},
		eyeIcon: {
			// position: "absolute",
			// right: wpFromPx(10),
			// top: hpFromPx(12),
			// alignItems: "center",
			// justifyContent: "center",
			position: "absolute",
			right: wpFromPx(20),

			// top: "50%",
			// transform: [{ translateY: -hpFromPx(5) }], // half of icon height
			// alignItems: "center",
			// justifyContent: "center",
		},
		input: {
			// borderWidth: 1,
			borderColor: "#ddd",
			borderRadius: 10,
			paddingHorizontal: wpFromPx(24),
			// paddingVertical: hpFromPx(16),
			// marginBottom: hpFromPx(10),
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(TEXT_FONT_SIZE),
			// fontWeight: "500",
			height: "100%",
			fontSize: rfFromPx(isTablet ? 16 : 14),
			paddingRight: wpFromPx(50),
		},
		error: {
			color: "red",
			fontSize: rfFromPx(isTablet ? 14 : 12),
			marginBottom: hpFromPx(8),
			width: wpFromPx(isTablet ? 714 : 390),
		},
		forgot: {
			width: wpFromPx(isTablet ? 714 : 390),
			alignItems: "flex-end",
			// backgroundColor: "red",
			// alignSelf: "flex-end",
			//   marginVertical: 20,

			// paddingTop: hpFromPx(5),
		},
		forgotText: {
			fontSize: rfFromPx(isTablet ? 16 : 12),
			color: "#af7f43",
			fontFamily: FONT_FAMILY_REGULAR,
			marginTop: hpFromPx(15),
			marginBottom: hpFromPx(25),
			// fontWeight: "400",
		},
		submitBtn: {
			// backgroundColor: "#af7f43",
			borderRadius: 8,
			paddingVertical: hpFromPx(16),
			marginTop: hpFromPx(12),
		},
		submitText: {
			textAlign: "center",
			color: "#fff",
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(16),
		},
	});

	return (
		<Modal
			{...elementProps("ChangePassword_Modal")}
			isVisible={isVisible}
			onBackdropPress={() => {
				onClose();
				setPopUpMangement(0);
			}}
			onBackButtonPress={() => {
				onClose();
				setPopUpMangement(0);
			}}
			animationIn="slideInUp"
			animationOut="slideOutDown"
			//  backdropTransitionOutTiming={0}
			animationInTiming={800}
			animationOutTiming={800}
			backdropTransitionInTiming={300}
			backdropTransitionOutTiming={200}
			style={styles.modal}
			backdropOpacity={0.5}
		>
			<BlurView
				{...elementProps("ChangePassword_BlurView")}
				style={styles.blur}
				blurType="light"
				blurAmount={10}
				reducedTransparencyFallbackColor="white"
				pointerEvents="none" // 👈 This makes it touch transparent
			/>
			<KeyboardAvoidingView
				{...elementProps("ChangePassword_KeyboardAvoidingView")}
				style={{ flex: 1 }}
				behavior={Platform.OS === "ios" ? "padding" : undefined} // Only apply to iOS
			>
				<ScrollView
					{...elementProps("ChangePassword_ScrollView")}
					contentContainerStyle={{
						flexGrow: 1,
						justifyContent: "flex-end", // Center the content
						// paddingHorizontal: 20,
					}}
					keyboardShouldPersistTaps="handled" // Ensures taps outside input fields dismiss the keyboard
				>
					<TouchableOpacity
						{...elementProps("ChangePassword_CloseButton")}
						style={{
							alignItems: "center",
							justifyContent: "center",
							width: wpFromPx(50),
							height: wpFromPx(50),
							borderRadius: wpFromPx(25),
							backgroundColor: app_theme.profileBoxColor,
							marginBottom: hpFromPx(10),
							// justifyContent:'center'
							alignSelf: "center",
						}}
						onPress={() => {
							onClose();
							setPopUpMangement(0);
						}}
					>
						<Icon
							{...elementProps("ChangePassword_CloseIcon")}
							name={"x"}
							size={wpFromPx(30)}
							color={app_theme.text}
						/>
					</TouchableOpacity>
					{popUpMangement == 0 && (
						<View
							{...elementProps("ChangePassword_View")}
							style={[
								styles.content,
								{
									backgroundColor: app_theme.background,
								},
							]}
						>
							<Text {...elementProps("ChangePassword_Title")} style={[styles.title]}>
								Change Password
							</Text>
							<Text {...elementProps("ChangePassword_Info")} style={[styles.info]}>
								Your password must be at least 8 characters and should include a combination of
								numbers, letters and special characters.
							</Text>

							<Formik
								initialValues={{
									currentPassword: "",
									newPassword: "",
									confirmPassword: "",
								}}
								validationSchema={validationSchema}
								onSubmit={handleSubmit}
							>
								{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
									<>
										<View
											{...elementProps("ChangePassword_CurrentPasswordWrapper")}
											style={[styles.inputWrapper]}
										>
											<TextInput
												{...elementProps("ChangePassword_CurrentPassword")}
												secureTextEntry={!showCurrent}
												placeholder="Current Password"
												style={[
													styles.input,
													{
														backgroundColor: app_theme.profileBoxColor,
														color: app_theme.text,
													},
												]}
												placeholderTextColor={app_theme.text}
												onChangeText={handleChange("currentPassword")}
												onBlur={handleBlur("currentPassword")}
												value={values.currentPassword}
											/>
											<TouchableOpacity
												{...elementProps("ChangePassword_ToggleCurrent")}
												onPress={() => setShowCurrent(!showCurrent)}
												style={styles.eyeIcon}
											>
												{showCurrent ? (
													<ShowPasswordIcon {...elementProps("ChangePassword_ShowCurrentIcon")} />
												) : (
													<HidePasswordIcon {...elementProps("ChangePassword_HideCurrentIcon")} />
												)}
											</TouchableOpacity>
										</View>
										{touched.currentPassword && errors.currentPassword && (
											<Text style={styles.error}>{errors.currentPassword}</Text>
										)}

										<View
											{...elementProps("ChangePassword_NewPasswordWrapper")}
											style={styles.inputWrapper}
										>
											<TextInput
												{...elementProps("ChangePassword_NewPassword")}
												secureTextEntry={!showNew}
												placeholder="New Password"
												style={[
													styles.input,
													{
														backgroundColor: app_theme.profileBoxColor,
														color: app_theme.text,
													},
												]}
												placeholderTextColor={app_theme.text}
												onChangeText={handleChange("newPassword")}
												onBlur={handleBlur("newPassword")}
												value={values.newPassword}
											/>
											<TouchableOpacity
												{...elementProps("ChangePassword_ToggleNew")}
												onPress={() => setShowNew(!showNew)}
												style={styles.eyeIcon}
											>
												{showNew ? (
													<ShowPasswordIcon {...elementProps("ChangePassword_ShowNewIcon")} />
												) : (
													<HidePasswordIcon {...elementProps("ChangePassword_HideNewIcon")} />
												)}
											</TouchableOpacity>
										</View>
										{touched.newPassword && errors.newPassword && (
											<Text style={styles.error}>{errors.newPassword}</Text>
										)}

										<View
											{...elementProps("ChangePassword_ConfirmPasswordWrapper")}
											style={styles.inputWrapper}
										>
											<TextInput
												{...elementProps("ChangePassword_ConfirmPassword")}
												secureTextEntry={!showConfirm}
												placeholder="Confirm Password"
												style={[
													styles.input,
													{
														backgroundColor: app_theme.profileBoxColor,
														color: app_theme.text,
													},
												]}
												placeholderTextColor={app_theme.text}
												onChangeText={handleChange("confirmPassword")}
												onBlur={handleBlur("confirmPassword")}
												value={values.confirmPassword}
											/>
											<TouchableOpacity
												{...elementProps("ChangePassword_ToggleConfirm")}
												onPress={() => setShowConfirm(!showConfirm)}
												style={styles.eyeIcon}
											>
												{showConfirm ? (
													<ShowPasswordIcon {...elementProps("ChangePassword_ShowConfirmIcon")} />
												) : (
													<HidePasswordIcon {...elementProps("ChangePassword_HideConfirmIcon")} />
												)}
											</TouchableOpacity>
										</View>
										{touched.confirmPassword && errors.confirmPassword && (
											<Text style={styles.error}>{errors.confirmPassword}</Text>
										)}

										<TouchableOpacity
											{...elementProps("ChangePassword_ForgotPassword")}
											onPress={() => {
												setPopUpMangement(1);
											}}
											style={{ alignSelf: "flex-end" }}
										>
											<Text
												{...elementProps("ChangePassword_ForgotPasswordText")}
												style={[styles.forgotText, { marginRight: wpFromPx(20) }]}
											>
												Forgot Password?
											</Text>
										</TouchableOpacity>

										<ButtonComponent
											{...elementProps("ChangePassword_Submit")}
											buttonName={" Change Password"}
											onPress={handleSubmit}
											loader={false}
										/>
									</>
								)}
							</Formik>
						</View>
					)}
					{popUpMangement == 1 && (
						<View
							{...elementProps("ChangePassword_Security_View")}
							style={[
								styles.content,
								{
									backgroundColor: app_theme.background,
								},
							]}
						>
							<Text {...elementProps("ChangePassword_Security_Title")} style={[styles.title, {}]}>
								Security Question
							</Text>

							<Formik
								initialValues={{ school: "", movie: "" }}
								validationSchema={securityQuestionSchema}
								onSubmit={handleForgotPassword}
							>
								{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
									<>
										<Text {...elementProps("ChangePassword_Security_Info")} style={[styles.info]}>
											Please answer the following questions to verify your identity
										</Text>
										<View
											{...elementProps("ChangePassword_Security_InputWrapper")}
											style={{
												width: wpFromPx(isTablet ? 714 : 390),
												marginBottom: hpFromPx(10),
											}}
										>
											<TextInputComponent
												{...elementProps("ChangePassword_Security_TextInputComponent")}
												inputField={inputField}
												handleChange={handleChange}
												handleBlur={handleBlur}
												values={values}
												errors={errors}
												touched={touched}
											/>
										</View>

										<View
											{...elementProps("ChangePassword_Security_ButtonWrapper")}
											style={{ paddingTop: hpFromPx(20) }}
										>
											<ButtonComponent
												{...elementProps("ChangePassword_VerifySecurity")}
												buttonName="Verify"
												onPress={handleSubmit}
												loader={loader}
											/>
										</View>

										<TouchableOpacity
											{...elementProps("ChangePassword_SecurityGoBack")}
											onPress={() => {
												setPopUpMangement(0);
											}}
											style={[
												styles.forgot,
												{
													alignItems: "center",
												},
											]}
										>
											<Text
												{...elementProps("ChangePassword_SecurityGoBackText")}
												style={[
													styles.forgotText,
													{
														color: app_theme.text,
														textDecorationLine: "underline",
													},
												]}
											>
												Go Back
											</Text>
										</TouchableOpacity>
									</>
								)}
							</Formik>
						</View>
					)}
					{popUpMangement == 2 && (
						<View
							{...elementProps("ChangePassword_Reset_View")}
							style={[
								styles.content,
								{
									backgroundColor: app_theme.background,
								},
							]}
						>
							<Text {...elementProps("ChangePassword_Reset_Title")} style={[styles.title]}>
								Reset Password
							</Text>
							<Text
								{...elementProps("ChangePassword_Reset_Info")}
								style={[styles.info, { color: app_theme.text }]}
							>
								Your password must be at least 6 characters and should include a combination of
								numbers, letters and special characters (!%8@).
							</Text>

							<Formik
								initialValues={{
									newPassword: "",
									confirmPassword: "",
								}}
								validationSchema={validationChangePassword}
								onSubmit={handleChangePassword}
							>
								{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
									<>
										<View
											{...elementProps("ChangePassword_ResetNewWrapper")}
											style={styles.inputWrapper}
										>
											<TextInput
												{...elementProps("ChangePassword_ResetNewPassword")}
												secureTextEntry={!showNew}
												placeholder="New Password"
												style={[
													styles.input,
													{
														backgroundColor: app_theme.profileBoxColor,
														color: app_theme.text,
													},
												]}
												placeholderTextColor={app_theme.text}
												onChangeText={handleChange("newPassword")}
												onBlur={handleBlur("newPassword")}
												value={values.newPassword}
											/>
											<TouchableOpacity
												{...elementProps("ChangePassword_ToggleResetNew")}
												onPress={() => setShowNew(!showNew)}
												style={styles.eyeIcon}
											>
												{/* <Ionicons name={showNew ? "eye" : "eye-off"} size={20} color="#666" /> */}
												{showNew ? (
													<ShowPasswordIcon {...elementProps("ChangePassword_ShowResetNewIcon")} />
												) : (
													<HidePasswordIcon {...elementProps("ChangePassword_HideResetNewIcon")} />
												)}
											</TouchableOpacity>
										</View>
										{touched.newPassword && errors.newPassword && (
											<Text {...elementProps("ChangePassword_ResetNewError")} style={styles.error}>
												{errors.newPassword}
											</Text>
										)}

										<View
											{...elementProps("ChangePassword_ResetConfirmWrapper")}
											style={styles.inputWrapper}
										>
											<TextInput
												{...elementProps("ChangePassword_ResetConfirmPassword")}
												secureTextEntry={!showConfirm}
												placeholder="Confirm Password"
												style={[
													styles.input,
													{
														backgroundColor: app_theme.profileBoxColor,
														color: app_theme.text,
													},
												]}
												placeholderTextColor={app_theme.text}
												onChangeText={handleChange("confirmPassword")}
												onBlur={handleBlur("confirmPassword")}
												value={values.confirmPassword}
											/>
											<TouchableOpacity
												{...elementProps("ChangePassword_ToggleResetConfirm")}
												onPress={() => setShowConfirm(!showConfirm)}
												style={styles.eyeIcon}
											>
												{showConfirm ? (
													<ShowPasswordIcon {...elementProps("ChangePassword_ShowResetConfirmIcon")} />
												) : (
													<HidePasswordIcon {...elementProps("ChangePassword_HideResetConfirmIcon")} />
												)}
											</TouchableOpacity>
										</View>
										{touched.confirmPassword && errors.confirmPassword && (
											<Text {...elementProps("ChangePassword_ResetConfirmError")} style={styles.error}>
												{errors.confirmPassword}
											</Text>
										)}

										<View
											{...elementProps("ChangePassword_ResetButtonWrapper")}
											style={{ paddingTop: hpFromPx(30) }}
										>
											<ButtonComponent
												{...elementProps("ChangePassword_ResetSubmit")}
												buttonName={"Change Password"}
												onPress={handleSubmit}
												loader={false}
											/>
										</View>
										<TouchableOpacity
											{...elementProps("ChangePassword_ResetGoBack")}
											onPress={() => {
												setPopUpMangement(0);
											}}
											style={[
												styles.forgot,
												{
													alignItems: "center",
												},
											]}
										>
											<Text
												{...elementProps("ChangePassword_ResetGoBackText")}
												style={[
													styles.forgotText,
													{
														color: app_theme.text,
														textDecorationLine: "underline",
													},
												]}
											>
												Go Back
											</Text>
										</TouchableOpacity>
									</>
								)}
							</Formik>
						</View>
					)}
				</ScrollView>
			</KeyboardAvoidingView>
		</Modal>
	);
};

export default ChangePasswordModal;
