/**
 * Auth-related constants shared across all apps.
 */

// Validation length constraints
export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 15;
export const NAME_MIN_LENGTH = 3;
export const NAME_MAX_LENGTH = 30;
export const PASSWORD_MIN_LENGTH = 3;
export const PASSWORD_MAX_LENGTH = 30;
export const SECURITY_QUESTION_MIN_LENGTH = 3;
export const SECURITY_QUESTION_MAX_LENGTH = 30;

// Storage keys
export const USERTOKEN = "userToken";

// Auth error codes
export const AUTH_ERRORS = {
	INVALID_CREDENTIALS: "INVALID_CREDENTIALS",
	USER_NOT_FOUND: "USER_NOT_FOUND",
};

const INPUT_QUESTIONS = [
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
