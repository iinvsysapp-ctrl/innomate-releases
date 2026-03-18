export const themeConfig = async (val) => {
	switch (val) {
		case "1":
			return "dark";
		case "2":
			return "light";
		case "auto":
			return;
		default:
			return "auto";
	}
};

export const themeConfigCheck = async (val) => {
	switch (val) {
		case "dark":
			return "1";
		case "light":
			return "2";
		case "auto":
			return "3";
		default:
			return "auto";
	}
};

export const CHANGE_PASSWORD_VALIDATION = {
	MIN_LENGTH: 8,
	MAX_LENGTH: 16,
	PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/,
	MIN_STRING: "Minimum 8 characters",
	MAX_STRING: "Maxinum 16 characters",
	CURRENT_PASS_REQ_STRING: "Current password is required",
	NEW_PASS_REQ_STRING: "New password is required",
	NEW_PASS_DIFF_STRING: "New password must be different",
	CONFIRM_PASS_REQ_STRING: "Confirm password is required",
	CONFIRM_PASS_NOT_MATCH: "Confirm password does not match the new password.",
	NEW_PASS_REQ_STRING: "New password is required",
	PASS_MUST_INCLUDES:
		"Password should contain at least one uppercase letter and special characters.",
};

export const getFirstLetter = (name) => {
	if (!name || typeof name !== "string") return "";
	return name.trim().charAt(0).toUpperCase();
};
