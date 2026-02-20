import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import {
	createSignInSchema,
	createForgotPasswordSchema,
	createSignUpSchema,
	createSecurityQuestionSchema,
	createResetPasswordSchema,
	AUTH_REGEX,
	USERNAME_MAX_LENGTH,
} from "@repo/auth";
import * as Yup from "yup";

const REGEX = {
	...AUTH_REGEX,
	SCENE_NAME: /^[a-zA-Z0-9]+([ '-][a-zA-Z0-9]+)*$/,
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
		.min(
			1,
			Globalstrings.formatString(
				"Scene name must be between {0}-{1} character",
				1,
				USERNAME_MAX_LENGTH,
			),
		)
		.max(
			USERNAME_MAX_LENGTH,
			Globalstrings.formatString(
				"Enter a scene name under 15 characters",
				1,
				USERNAME_MAX_LENGTH,
			),
		)
		.matches(REGEX.SCENE_NAME, Globalstrings.nameInvalidFormat),
});

export {
	signInSchema,
	forgotPasswordSchema,
	signUpSchema,
	securityQuestionSchema,
	resetPasswordSchema,
	sceneCreationSchema,
};
