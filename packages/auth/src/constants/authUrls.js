/**
 * Auth-related URL endpoints.
 * Used across mobile, desktop, and web apps.
 */
export const AUTH_SUB_URL = {
	LOGIN: "users/login",
	FORGOT_PASSWORD: "users/match-security",
	RESET_PASSWORD: "users/change-password",
	REGISTER: "users/user_registeration",
	PROFILE: "users/userDetails",
	CHANGE_PASSWORD: "users/profile/change-password",
	LOGOUT: "users/logout",
	ACCOUNT_DELETE: "users/delete-account",
	USER_INFO_UPDATE: "users/update-user",
	ADD_SECURITY: "users/add-security-questions",
	SENDOTP: "users/send-otp",
	VERIFYOTP: "users/verify-otp",
};
