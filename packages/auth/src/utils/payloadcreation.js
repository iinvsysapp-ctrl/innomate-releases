import { getAuthDeviceInfo } from "../device_info";
import { AUTH_SUB_URL } from "../constants/authUrls";

/**
 * Universal payload creation for API requests
 *
 * @typedef {Object} PayloadOptions
 * @property {string} url - API endpoint URL
 * @property {'get' | 'post' | 'put' | 'patch' | 'delete'} [method='post'] - HTTP method
 * @property {Object} [data] - Request body data (optional)
 * @property {boolean} [includeDeviceInfo=false] - Whether to include device info
 * @property {Object} [headers] - Additional headers (optional)
 * @property {Object} [params] - URL query parameters (optional)
 *
 * @param {PayloadOptions} options
 * @returns {Promise<Object>} Constructed payload object
 *
 * @example
 * // Simple GET request - no data, no device info
 * const payload = await createPayload({ url: '/users/list', method: 'get' });
 *
 * @example
 * // POST with data only
 * const payload = await createPayload({
 *   url: '/users/create',
 *   method: 'post',
 *   data: { name: 'John', email: 'john@example.com' }
 * });
 *
 * @example
 * // POST with data and device info
 * const payload = await createPayload({
 *   url: '/auth/login',
 *   method: 'post',
 *   data: { username: 'john', password: '***' },
 *   includeDeviceInfo: true
 * });
 *
 * @example
 * // POST with device info only (no data)
 * const payload = await createPayload({
 *   url: '/auth/device-register',
 *   method: 'post',
 *   includeDeviceInfo: true
 * });
 */
export async function createPayload(options) {
	const {
		url,
		method = "post",
		data = null,
		includeDeviceInfo = false,
		// headers = null,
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
	// if (headers) {
	// 	payload.headers = headers;
	// }

	// Add params if provided
	if (params) {
		payload.params = params;
	}

	return payload;
}

/**
 * Synchronous payload creation (without device info)
 * Use when you don't need device info and want synchronous behavior
 *
 * @param {Omit<PayloadOptions, 'includeDeviceInfo'>} options
 * @returns {Object} Constructed payload object
 */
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

/**
 * Helper to create GET payload with query params
 */
export function createGetPayload(url, params = null) {
	return createPayloadSync({ url, method: "get", params });
}

/**
 * Helper to create POST payload with data
 */
export async function createPostPayload(url, data, includeDeviceInfo = false) {
	return createPayload({ url, method: "post", data, includeDeviceInfo });
}

/**
 * Helper to create authenticated payload with device info
 * Supports both options object and positional arguments
 *
 * @param {string|Object} urlOrOptions - URL string or options object
 * @param {Object} [data] - Request data (when using positional args)
 * @param {string} [method] - HTTP method (when using positional args)
 */
export async function createAuthPayload(urlOrOptions, data = null, method = "post") {
	// Support both options object and positional arguments
	if (typeof urlOrOptions === "object" && urlOrOptions !== null) {
		const { url, data: optData, method: optMethod = "post" } = urlOrOptions;
		return createPayload({ url, method: optMethod, data: optData, includeDeviceInfo: true });
	}
	return createPayload({ url: urlOrOptions, method, data, includeDeviceInfo: true });
}

/**
 * Create registration payload with specific required fields
 *
 * @typedef {Object} RegistrationData
 * @property {string} username
 * @property {string} password
 * @property {string} name
 * @property {Array} security_questions
 * @property {string} [socket_id]
 * @property {string} pushnotification_token - Firebase/notification token
 * @property {string} [client_id]
 * @property {string} [user_role]
 *
 * @param {Object} options
 * @param {string} options.url - API endpoint
 * @param {RegistrationData} options.data - Registration data
 * @param {string} [options.method='post'] - HTTP method
 * @returns {Promise<Object>} Formatted payload
 */

// const generateClientId = (deviceId) => {
// 	const timestamp = Date.now();
// 	const random1 = Math.random().toString(36).substring(2, 15);
// 	const random2 = Math.random().toString(36).substring(2, 15);
// 	return `${deviceId}_${timestamp}_${random1}${random2}`;
// };

export async function createRegistrationPayload(options) {
	const { url, data } = options;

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
		pushnotification_token: data?.pushnotification_token || "",
		platform_flag: deviceInfo.platform || deviceInfo.os || "",
		user_role: data?.user_role || "user",
		device_name: getDeviceName(),
	};

	return {
		url,
		data: requestBody,
	};
}

/**
 * Create login payload with device info fields
 *
 * @param {Object} options
 * @param {string} options.url - API endpoint
 * @param {Object} options.data - Login data (username, password)
 * @param {string} [options.method='post'] - HTTP method
 * @returns {Promise<Object>} Formatted payload
 */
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
		pushnotification_token: data?.pushnotification_token || data?.notification_token || "",
		platform_flag: deviceInfo.platform || deviceInfo.os || "",
		device_name: getDeviceName(),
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
