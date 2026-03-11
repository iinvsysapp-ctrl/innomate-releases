/**
 * Auth-related URL endpoints.
 * Used across mobile, desktop, and web apps.
 */
export const AUTH_SUB_URL = {
	// Static URLs
	LOGIN: "v3/users/login",
	FORGOT_PASSWORD: "v3/users/match-security",
	RESET_PASSWORD: "v3/users/change-password",
	REGISTER: "v3/users/signup",
	PROFILE: "v3/users/get-user-details",
	CHANGE_PASSWORD: "users/profile/change-password",
	// LOGOUT: "v3/users/logout",
	ACCOUNT_DELETE: "users/delete-account",
	USER_INFO_UPDATE: "v3/users/update-user",
	ADD_SECURITY: "users/add-security-questions",
	REMOVE_SESSION: "v3/users/remove-session",
	ALL_SESSIONS: "v3/users/sessions",
	// SENDOTP: "users/send-otp",
	// VERIFYOTP: "users/verify-otp",

	// Dynamic URL generators
	CHECK_USER: (username, signup = true) =>
		`users/get-user?username=${username?.toLowerCase()}&signup=${signup}`,
	GET_USER_BY_ID: (userId) => `users/${userId}`,
	GET_USER_DETAILS: (username) => `users/details/${username?.toLowerCase()}`,

	SENDOTP_ENTITY: (entityType) => `v3/users/send-otp/${entityType}`,
	VERIFYOTP_ENTITY: (entityType) => `v3/users/verify-otp/${entityType}`,
	SEND_OTP_FORGOT_PASSWORD: (entityType) => `v3/users/forget-password/send-otp/${entityType}`,
	VERIFY_OTP_FORGOT_PASSWORD: (entityType) =>
		`v3/users/forget-password/verify-otp/${entityType}`,

	LOGOUT_SESSION: (sessionId) => `v3/users/logout/${sessionId}`,
};
