import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import {
	createSignInSchema,
	createForgotPasswordSchema,
	createSignUpSchema,
	createSecurityQuestionSchema,
	createResetPasswordSchema,
	AUTH_REGEX,
} from "@repo/auth";
import * as Yup from "yup";

const REGEX = {
	...AUTH_REGEX,
	SCENE_NAME: /^[A-Za-z0-9_-]+$/,
};

/**
 * Build localized error messages from Globalstrings for auth schemas.
 */
const getLocalizedMessages = () => ({
	userNameFieldEmpty: Globalstrings.userNameFieldEmpty,
	usernameMinChar: Globalstrings.usernameMinChar,
	usernameInvalidFormat: Globalstrings.usernameInvalidFormat,
	nameFieldEmpty: Globalstrings.nameFieldEmpty,
	nameMinChar: Globalstrings.nameMinChar,
	nameInvalidFormat: Globalstrings.nameInvalidFormat,
	passwordFieldEmpty: Globalstrings.passwordFieldEmpty,
	passwordMinChar: Globalstrings.passwordMinChar,
	passwordMaxChar: Globalstrings.passwordMaxChar,
	passwordInvalidFormat: Globalstrings.passwordInvalidFormat,
	confirmPasswordFieldEmpty: Globalstrings.confirmPasswordFieldEmpty,
	passwordsMustMatch: Globalstrings.passwordsMustMatch,
});

const messages = getLocalizedMessages();

const signInSchema = createSignInSchema(messages);
const forgotPasswordSchema = createForgotPasswordSchema(messages);
const signUpSchema = createSignUpSchema(messages);
const securityQuestionSchema = createSecurityQuestionSchema(messages);
const resetPasswordSchema = createResetPasswordSchema(messages);

const sceneCreationSchema = Yup.object().shape({
	sceneName: Yup.string()
		.trim()
		.required("Scene name is required")
		.min(2, "Scene name must be 2-20 characters")
		.max(20, "Scene name must be 2-20 characters")
		.matches(REGEX.SCENE_NAME, "Scene name can use only letters, numbers, - or _"),
});

export {
	signInSchema,
	forgotPasswordSchema,
	signUpSchema,
	securityQuestionSchema,
	resetPasswordSchema,
	sceneCreationSchema,
};
