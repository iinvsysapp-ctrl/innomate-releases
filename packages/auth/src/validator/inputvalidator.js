import * as Yup from "yup";
import { AUTH_REGEX } from "../constants/regex";
import {
	USERNAME_MIN_LENGTH,
	USERNAME_MAX_LENGTH,
	NAME_MIN_LENGTH,
	NAME_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	PASSWORD_MAX_LENGTH,
} from "../constants/constants";
import { current } from "@reduxjs/toolkit";

/**
 * Default error messages for auth validation.
 * Apps can override these by passing custom messages (e.g., for localization).
 */
const DEFAULT_MESSAGES = {
	userNameFieldEmpty: "Username is required",
	usernameMinChar: `Username must be between {0}-{1} characters`,
	usernameInvalidFormat:
		"Username must start with a letter and contain only letters, numbers, and underscores",
	nameFieldEmpty: "Name is required",
	nameMinChar: `Name must be between {0}-{1} characters`,
	nameInvalidFormat: "Name can only contain letters, spaces, hyphens, and apostrophes",
	passwordFieldEmpty: "Password is required",
	passwordMinChar: `Password must be at least {0} characters`,
	passwordMaxChar: `Password must not exceed {0} characters`,
	passwordInvalidFormat:
		"Password must contain at least one uppercase, one lowercase, one number, and one special character",
	confirmPasswordFieldEmpty: "Confirm password is required",
	passwordsMustMatch: "Passwords must match",
	emailFieldEmpty: "Email is required",
	emailInvalidFormat: "Please enter a valid email address",
	phoneFieldEmpty: "Phone number is required",
	phoneInvalidFormat: "Please enter a valid phone number",
	phoneInvalidLength: "Phone number must be between {0}-{1} digits",
	currentPasswordFieldEmpty: "Current password is required",
	newPasswordFieldEmpty: "New password is required",
	confirmNewPasswordFieldEmpty: "Confirm new password is required",
};

/**
 * Simple format string helper: replaces {0}, {1}, etc. with provided args.
 */
const formatString = (template, ...args) => {
	return args.reduce((str, val, i) => str.replace(`{${i}}`, val), template);
};

/**
 * Creates sign-in validation schema.
 * @param {object} [messages] - Optional custom error messages
 */
export const createSignInSchema = (messages = {}) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };
	return Yup.object().shape({
		UserName: Yup.string().trim().required(m.userNameFieldEmpty),
		password: Yup.string().required(m.passwordFieldEmpty),
	});
};

/**
 * Creates forgot-password validation schema.
 * @param {object} [messages] - Optional custom error messages
 */
export const createForgotPasswordSchema = (messages = {}) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };
	return Yup.object().shape({
		username: Yup.string()
			.trim()
			.required(m.userNameFieldEmpty)
			.min(
				USERNAME_MIN_LENGTH,
				formatString(m.usernameMinChar, USERNAME_MIN_LENGTH, USERNAME_MAX_LENGTH),
			)
			.max(
				USERNAME_MAX_LENGTH,
				formatString(m.usernameMinChar, USERNAME_MIN_LENGTH, USERNAME_MAX_LENGTH),
			)
			.matches(AUTH_REGEX.USERNAME, m.usernameInvalidFormat),
	});
};

/**
 * Creates sign-up validation schema.
 * @param {object} [messages] - Optional custom error messages
 */

export const createSignUpSchema = (messages = {}) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };
	return Yup.object().shape({
		username: Yup.string()
			.trim()
			.required(m.userNameFieldEmpty)
			.min(
				USERNAME_MIN_LENGTH,
				formatString(m.usernameMinChar, USERNAME_MIN_LENGTH, USERNAME_MAX_LENGTH),
			)
			.max(
				USERNAME_MAX_LENGTH,
				formatString(m.usernameMinChar, USERNAME_MIN_LENGTH, USERNAME_MAX_LENGTH),
			)
			.matches(AUTH_REGEX.USERNAME, m.usernameInvalidFormat),
		name: Yup.string()
			.trim()
			.required(m.nameFieldEmpty)
			.min(NAME_MIN_LENGTH, formatString(m.nameMinChar, NAME_MIN_LENGTH, NAME_MAX_LENGTH))
			.max(NAME_MAX_LENGTH, formatString(m.nameMinChar, NAME_MIN_LENGTH, NAME_MAX_LENGTH))
			.matches(AUTH_REGEX.NAME, m.nameInvalidFormat),
		password: Yup.string()
			.required(m.passwordFieldEmpty)
			.min(PASSWORD_MIN_LENGTH, formatString(m.passwordMinChar, PASSWORD_MIN_LENGTH))
			.max(PASSWORD_MAX_LENGTH, formatString(m.passwordMaxChar, PASSWORD_MAX_LENGTH))
			.matches(AUTH_REGEX.PASSWORD, m.passwordInvalidFormat),
		confirm_password: Yup.string()
			.required(m.confirmPasswordFieldEmpty)
			.oneOf([Yup.ref("password"), null], m.passwordsMustMatch),
		terms_condition: Yup.boolean().oneOf([true], "Terms and conditions must be accepted"),
	});
};
export const passwordValidationSchema = (messages = {}) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };
	return Yup.object().shape({
		currentPassword: Yup.string().required(m.currentPasswordFieldEmpty),
		// .min(PASSWORD_MIN_LENGTH, formatString(m.passwordMinChar, PASSWORD_MIN_LENGTH))
		// .max(PASSWORD_MAX_LENGTH, formatString(m.passwordMaxChar, PASSWORD_MAX_LENGTH))
		// .matches(AUTH_REGEX.PASSWORD, m.passwordInvalidFormat),
		newPassword: Yup.string()
			.required(m.newPasswordFieldEmpty)
			.min(PASSWORD_MIN_LENGTH, formatString(m.passwordMinChar, PASSWORD_MIN_LENGTH))
			.max(PASSWORD_MAX_LENGTH, formatString(m.passwordMaxChar, PASSWORD_MAX_LENGTH))
			.matches(AUTH_REGEX.PASSWORD, m.passwordInvalidFormat),
		confirmPassword: Yup.string()
			.required(m.confirmNewPasswordFieldEmpty)
			.oneOf([Yup.ref("newPassword"), null], m.passwordsMustMatch),
	});
};

/**
 * Creates security-question validation schema.
 * @param {object} [messages] - Optional custom error messages
 */
export const createSecurityQuestionSchema = (messages = {}) => {
	return Yup.object().shape({
		school: Yup.string()
			.trim()
			.required("School name is required")
			.min(1, "School name must be at least 1 character")
			.max(50, "School name must not exceed 50 characters")
			.matches(
				AUTH_REGEX.SECURITY_QUESTION,
				"School name can only contain letters, numbers, spaces, hyphens, and apostrophes",
			),
		movie: Yup.string()
			.trim()
			.required("Movie name is required")
			.min(1, "Movie name must be at least 1 character")
			.max(50, "Movie name must not exceed 50 characters")
			.matches(
				AUTH_REGEX.SECURITY_QUESTION,
				"Movie name can only contain letters, numbers, spaces, hyphens, and apostrophes",
			),
	});
};

/**
 * Creates reset-password validation schema.
 * @param {object} [messages] - Optional custom error messages
 */
export const createResetPasswordSchema = (messages = {}) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };
	return Yup.object().shape({
		password: Yup.string()
			.required(m.newPasswordFieldEmpty)
			.min(PASSWORD_MIN_LENGTH, formatString(m.passwordMinChar, PASSWORD_MIN_LENGTH))
			.max(PASSWORD_MAX_LENGTH, formatString(m.passwordMaxChar, PASSWORD_MAX_LENGTH))
			.matches(AUTH_REGEX.PASSWORD, m.passwordInvalidFormat),
		confirm_password: Yup.string()
			.required(m.confirmNewPasswordFieldEmpty)
			.oneOf([Yup.ref("password"), null], m.passwordsMustMatch),
	});
};

// Pre-built schemas with default messages for convenience
export const signInSchema = createSignInSchema();
export const forgotPasswordSchema = createForgotPasswordSchema();
export const signUpSchema = createSignUpSchema();
export const securityQuestionSchema = createSecurityQuestionSchema();
export const resetPasswordSchema = createResetPasswordSchema();

/**
 * Validates an email address.
 * @param {string} email - The email to validate
 * @returns {object} - { isValid: boolean, error?: string }
 */
export const validateEmail = (email, messages = {}) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };

	if (!email || email.trim() === "") {
		return { isValid: false, error: m.emailFieldEmpty };
	}

	if (!AUTH_REGEX.EMAIL.test(email.trim())) {
		return { isValid: false, error: m.emailInvalidFormat };
	}

	return { isValid: true };
};

/**
 * Validates a phone number.
 * @param {string} phoneNumber - The phone number to validate (digits only)
 * @param {number} [minLength=6] - Minimum number of digits
 * @param {number} [maxLength=15] - Maximum number of digits
 * @param {object} [messages] - Optional custom error messages
 * @returns {object} - { isValid: boolean, error?: string }
 */
export const validatePhoneNumber = (
	phoneNumber,
	minLength = 6,
	maxLength = 15,
	messages = {},
) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };

	if (!phoneNumber || phoneNumber.trim() === "") {
		return { isValid: false, error: m.phoneFieldEmpty };
	}

	// Remove all non-digit characters for validation
	const digitsOnly = phoneNumber.replace(/\D/g, "");

	if (digitsOnly.length < minLength || digitsOnly.length > maxLength) {
		return {
			isValid: false,
			error: formatString(m.phoneInvalidLength, minLength, maxLength),
		};
	}

	if (!AUTH_REGEX.PHONE.test(digitsOnly)) {
		return { isValid: false, error: m.phoneInvalidFormat };
	}

	return { isValid: true };
};

/**
 * Validates phone number based on country code.
 * @param {string} phoneNumber - The phone number to validate (digits only)
 * @param {string} countryCode - The country code (e.g., "US", "IN", "GB")
 * @param {object} countryData - Country data object with phoneLength property
 * @param {object} [messages] - Optional custom error messages
 * @returns {object} - { isValid: boolean, error?: string }
 */
export const validatePhoneNumberByCountry = (
	phoneNumber,
	countryCode,
	countryData,
	messages = {},
) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };

	if (!phoneNumber || phoneNumber.trim() === "") {
		return { isValid: false, error: m.phoneFieldEmpty };
	}

	const country = countryData[countryCode];
	if (!country) {
		// Fallback to general validation if country not found
		return validatePhoneNumber(phoneNumber, 6, 15, messages);
	}

	const digitsOnly = phoneNumber.replace(/\D/g, "");
	const expectedLength = country.phoneLength;

	// Handle countries with variable phone lengths
	if (Array.isArray(expectedLength)) {
		if (digitsOnly.length < expectedLength[0] || digitsOnly.length > expectedLength[1]) {
			return {
				isValid: false,
				error: formatString(m.phoneInvalidLength, expectedLength[0], expectedLength[1]),
			};
		}
	} else {
		if (digitsOnly.length !== expectedLength) {
			return {
				isValid: false,
				error: `Phone number must be exactly ${expectedLength} digits`,
			};
		}
	}

	return { isValid: true };
};

/**
 * Creates email validation schema.
 * @param {object} [messages] - Optional custom error messages
 */
export const createEmailSchema = (messages = {}) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };
	return Yup.object().shape({
		email: Yup.string()
			.trim()
			.required(m.emailFieldEmpty)
			.matches(AUTH_REGEX.EMAIL, m.emailInvalidFormat),
	});
};

/**
 * Creates phone validation schema.
 * @param {number} [minLength=6] - Minimum number of digits
 * @param {number} [maxLength=15] - Maximum number of digits
 * @param {object} [messages] - Optional custom error messages
 */
export const createPhoneSchema = (minLength = 6, maxLength = 15, messages = {}) => {
	const m = { ...DEFAULT_MESSAGES, ...messages };
	return Yup.object().shape({
		phone: Yup.string()
			.trim()
			.required(m.phoneFieldEmpty)
			.test("phone-length", formatString(m.phoneInvalidLength, minLength, maxLength), (value) => {
				if (!value) return false;
				const digitsOnly = value.replace(/\D/g, "");
				return digitsOnly.length >= minLength && digitsOnly.length <= maxLength;
			})
			.matches(AUTH_REGEX.PHONE, m.phoneInvalidFormat),
	});
};

// Pre-built email and phone schemas
export const emailSchema = createEmailSchema();
export const phoneSchema = createPhoneSchema();
