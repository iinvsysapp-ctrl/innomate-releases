import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import * as Yup from "yup";
import {
	NAME_MAX_LENGTH,
	NAME_MIN_LENGTH,
	PASSWORD_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	USERNAME_MAX_LENGTH,
	USERNAME_MIN_LENGTH,
} from "../constants";

const REGEX = {
	USERNAME: /^[a-zA-Z][a-zA-Z0-9_]{2,14}$/,
	NAME: /^[a-zA-Z]+([ '-][a-zA-Z]+)*$/,
	PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/,
	SECURITY_QUESTION: /^[a-zA-Z0-9-' ]+$/,
	SCENE_NAME: /^[a-zA-Z0-9]+([ '-][a-zA-Z0-9]+)*$/,
};

const signInSchema = Yup.object().shape({
	UserName: Yup.string().trim().required(Globalstrings.userNameFieldEmpty),
	// .min(
	// 	USERNAME_MIN_LENGTH,
	// 	Globalstrings.formatString(
	// 		Globalstrings.usernameMinChar,
	// 		USERNAME_MIN_LENGTH,
	// 		USERNAME_MAX_LENGTH
	// 	)
	// )
	// .max(
	// 	USERNAME_MAX_LENGTH,
	// 	Globalstrings.formatString(
	// 		Globalstrings.usernameMinChar,
	// 		USERNAME_MIN_LENGTH,
	// 		USERNAME_MAX_LENGTH
	// 	)
	// )
	// .matches(REGEX.USERNAME, Globalstrings.usernameInvalidFormat),
	password: Yup.string().required(Globalstrings.passwordFieldEmpty),
	// .min(
	// 	PASSWORD_MIN_LENGTH,
	// 	Globalstrings.formatString(Globalstrings.passwordMinChar, PASSWORD_MIN_LENGTH)
	// )
	// .max(
	// 	PASSWORD_MAX_LENGTH,
	// 	Globalstrings.formatString(Globalstrings.passwordMaxChar, PASSWORD_MAX_LENGTH)
	// )
	// .matches(REGEX.PASSWORD, Globalstrings.passwordInvalidFormat),
});

const forgotPasswordSchema = Yup.object().shape({
	username: Yup.string()
		.trim()
		.required(Globalstrings.userNameFieldEmpty)
		.min(
			USERNAME_MIN_LENGTH,
			Globalstrings.formatString(
				Globalstrings.usernameMinChar,
				USERNAME_MIN_LENGTH,
				USERNAME_MAX_LENGTH
			)
		)
		.max(
			USERNAME_MAX_LENGTH,
			Globalstrings.formatString(
				Globalstrings.usernameMinChar,
				USERNAME_MIN_LENGTH,
				USERNAME_MAX_LENGTH
			)
		)
		.matches(REGEX.USERNAME, Globalstrings.usernameInvalidFormat),
});

const signUpSchema = Yup.object().shape({
	username: Yup.string()
		.trim()
		.required(Globalstrings.userNameFieldEmpty)
		.min(
			USERNAME_MIN_LENGTH,
			Globalstrings.formatString(
				Globalstrings.usernameMinChar,
				USERNAME_MIN_LENGTH,
				USERNAME_MAX_LENGTH
			)
		)
		.max(
			USERNAME_MAX_LENGTH,
			Globalstrings.formatString(
				Globalstrings.usernameMinChar,
				USERNAME_MIN_LENGTH,
				USERNAME_MAX_LENGTH
			)
		)
		.matches(REGEX.USERNAME, Globalstrings.usernameInvalidFormat),
	name: Yup.string()
		.trim()
		.required(Globalstrings.nameFieldEmpty)
		.min(
			NAME_MIN_LENGTH,
			Globalstrings.formatString(Globalstrings.nameMinChar, NAME_MIN_LENGTH, NAME_MAX_LENGTH)
		)
		.max(
			NAME_MAX_LENGTH,
			Globalstrings.formatString(Globalstrings.nameMinChar, NAME_MIN_LENGTH, NAME_MAX_LENGTH)
		)
		.matches(REGEX.NAME, Globalstrings.nameInvalidFormat),
	password: Yup.string()
		.required(Globalstrings.passwordFieldEmpty)
		// .min(
		// 	PASSWORD_MIN_LENGTH,
		// 	Globalstrings.formatString(Globalstrings.passwordMinChar, PASSWORD_MIN_LENGTH)
		// )
		.max(
			PASSWORD_MAX_LENGTH,
			Globalstrings.formatString(Globalstrings.passwordMaxChar, PASSWORD_MAX_LENGTH)
		)
		.matches(REGEX.PASSWORD, Globalstrings.passwordInvalidFormat),
	confirm_password: Yup.string()
		.required(Globalstrings.confirmPasswordFieldEmpty)
		.oneOf([Yup.ref("password"), null], Globalstrings.passwordsMustMatch),
	terms_condition: Yup.boolean().oneOf([true], "Terms and conditions must be accepted"),
});

const securityQuestionSchema = Yup.object().shape({
	school: Yup.string()
		.trim()
		.required("School name is required")
		.min(3, "School name must be at least 3 characters")
		.max(50, "School name must not exceed 50 characters")
		.matches(
			REGEX.SECURITY_QUESTION,
			"School name can only contain letters, numbers, spaces, hyphens, and apostrophes"
		),

	movie: Yup.string()
		.trim()
		.required("Movie name is required")
		.min(1, "Movie name must be at least 3 characters")
		.max(50, "Movie name must not exceed 50 characters")
		.matches(
			REGEX.SECURITY_QUESTION,
			"Movie name can only contain letters, numbers, spaces, hyphens, and apostrophes"
		),
});

const resetPasswordSchema = Yup.object().shape({
	password: Yup.string()
		.required(Globalstrings.passwordFieldEmpty)
		.min(
			PASSWORD_MIN_LENGTH,
			Globalstrings.formatString(Globalstrings.passwordMinChar, PASSWORD_MIN_LENGTH)
		)
		.max(
			PASSWORD_MAX_LENGTH,
			Globalstrings.formatString(Globalstrings.passwordMaxChar, PASSWORD_MAX_LENGTH)
		)
		.matches(REGEX.PASSWORD, Globalstrings.passwordInvalidFormat),
	confirm_password: Yup.string()
		.required(Globalstrings.confirmPasswordFieldEmpty)
		.oneOf([Yup.ref("password"), null], Globalstrings.passwordsMustMatch),
});

const sceneCreationSchema = Yup.object().shape({
	sceneName: Yup.string()
		.trim()
		.required("Scene name is required")
		.min(
			1,
			Globalstrings.formatString(
				"Scene name must be between {0}-{1} character",
				1,
				USERNAME_MAX_LENGTH
			)
		)
		.max(
			USERNAME_MAX_LENGTH,
			Globalstrings.formatString("Enter a scene name under 15 characters", 1, USERNAME_MAX_LENGTH)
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
