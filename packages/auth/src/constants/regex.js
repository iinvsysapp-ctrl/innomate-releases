/**
 * Shared regex patterns for auth-related validation.
 * Used across mobile, desktop, and web apps.
 */
export const AUTH_REGEX = {
	USERNAME: /^[a-zA-Z][a-zA-Z0-9_]{2,14}$/,
	NAME: /^[a-zA-Z]+([ '-][a-zA-Z]+)*$/,
	PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/,
	SECURITY_QUESTION: /^[a-zA-Z0-9-'. ]+$/,
	EMAIL: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
	PHONE: /^[0-9]{6,15}$/,
};
