import { getAuthDeviceInfo } from "../device_info/index.native";
import { AUTH_SUB_URL } from "../constants/authUrls";

export async function createPayload(options) {
	const {
		url,
		method = "post",
		data = null,
		includeDeviceInfo = false,
		headers = null,
		params = null,
	} = options;

	// Build the payload object
	const payload = {
		method: method.toLowerCase(),
		url,
	};

	// Build request body based on options
	let requestBody = null;

	if (data || includeDeviceInfo) {
		requestBody = {};

		// Add data if provided
		if (data) {
			requestBody = { ...data };
		}

		// Add device info if requested
		if (includeDeviceInfo) {
			try {
				const deviceInfo = await getAuthDeviceInfo();
				requestBody.device_info = deviceInfo;
			} catch (error) {
				console.error("Failed to get device info for payload:", error);
				// Continue without device info rather than failing
			}
		}
	}

	// Only add data field if there's something to send
	if (requestBody && Object.keys(requestBody).length > 0) {
		payload.data = requestBody;
	}

	// Add headers if provided
	if (headers) {
		payload.headers = headers;
	}

	// Add params if provided
	if (params) {
		payload.params = params;
	}

	return payload;
}

export function createPayloadSync(options) {
	const { url, method = "post", data = null, headers = null, params = null } = options;

	const payload = {
		method: method.toLowerCase(),
		url,
	};

	if (data) {
		payload.data = data;
	}

	if (headers) {
		payload.headers = headers;
	}

	if (params) {
		payload.params = params;
	}

	return payload;
}

export function createGetPayload(url, params = null) {
	return createPayloadSync({ url, method: "get", params });
}

export async function createPostPayload(url, data, includeDeviceInfo = false) {
	return createPayload({ url, method: "post", data, includeDeviceInfo });
}

export async function createAuthPayload(urlOrOptions, data = null, method = "post") {
	// Support both options object and positional arguments
	if (typeof urlOrOptions === "object" && urlOrOptions !== null) {
		const { url, data: optData, method: optMethod = "post" } = urlOrOptions;
		return createPayload({ url, method: optMethod, data: optData, includeDeviceInfo: true });
	}
	return createPayload({ url: urlOrOptions, method, data, includeDeviceInfo: true });
}

// const generateClientId = (deviceId) => {
// 	const timestamp = Date.now();
// 	const random1 = Math.random().toString(36).substring(2, 15);
// 	const random2 = Math.random().toString(36).substring(2, 15);
// 	return `${deviceId}_${timestamp}_${random1}${random2}`;
// };

export async function createRegistrationPayload(options) {
	const { url, data, method = "post" } = options;

	// Get device info
	let deviceInfo = {};
	try {
		deviceInfo = await getAuthDeviceInfo();
	} catch (error) {
		console.error("Failed to get device info:", error);
	}

	// Determine device_name from device info
	const getDeviceName = () => {
		if (deviceInfo.isTablet) return "tab";
		if (deviceInfo.isMobile) return "mobile";
		if (deviceInfo.isDesktop) return "desktop";
		return "unknown";
	};

	// Build the specific payload structure
	const requestBody = {
		username: data?.username || "",
		password: data?.password || "",
		security_questions: data?.security_questions || [],
		name: data?.name || "",
		socket_id: data?.socket_id || "",
		pushnotification_token: data?.pushnotification_token || data?.notification_token || "",
		platform_flag: deviceInfo.platform || deviceInfo.os || "",
		user_role: data?.user_role || "user",
		device_name: getDeviceName(),
	};

	return {
		method: method.toLowerCase(),
		url,
		data: requestBody,
	};
}

export async function createLoginPayload(options) {
	const { data, method = "post" } = options;

	let deviceInfo = {};
	try {
		deviceInfo = await getAuthDeviceInfo();
	} catch (error) {
		console.error("Failed to get device info:", error);
	}

	const getDeviceName = () => {
		if (deviceInfo.isTablet) return "tab";
		if (deviceInfo.isMobile) return "mobile";
		if (deviceInfo.isDesktop) return "desktop";
		return "unknown";
	};

	const requestBody = {
		username: data?.username || "",
		password: data?.password || "",
		notification_token: data?.pushnotification_token || data?.notification_token || "",
		platform_flag: deviceInfo.platform || deviceInfo.os || "",
		device_name: getDeviceName(),
		socket_id: data?.socket_id || "",
	};

	return {
		method: method.toLowerCase(),
		url: AUTH_SUB_URL.LOGIN,
		data: requestBody,
	};
}

export async function Send_OTP_Payload(data) {
	const payload = {
		url: AUTH_SUB_URL.SENDOTP,
		data: {
			key: data?.key || "",
			value: data?.value || "",
		},
	};
	return payload;
}

export async function Verify_OTP_Payload(data) {
	const getDeviceName = () => {
		if (deviceInfo.isTablet) return "tab";
		if (deviceInfo.isMobile) return "mobile";
		if (deviceInfo.isDesktop) return "desktop";
		return "unknown";
	};

	let deviceInfo = {};
	try {
		deviceInfo = await getAuthDeviceInfo();
	} catch (error) {
		console.error("Failed to get device info:", error);
	}
	const payload = {
		url: AUTH_SUB_URL.VERIFYOTP,
		data: {
			key: data?.key || "",
			value: data?.value || "",
			socket_id: data?.socket_id || "",
			pushnotification_token: data?.pushnotification_token || "",
			platform_flag: deviceInfo.platform || deviceInfo.os || "",
			device_name: getDeviceName(),
		},
	};
	return payload;
}

// Legacy function for backward compatibility
export const PayLoadCreation = (data, device_info = false) => {
	const payload = {
		method: "get",
		url: `users/get-user?username=${data?.username?.toLowerCase()}&signup=true`,
		data: "",
	};
	return payload;
};
