import { getAuthDeviceInfo } from "../device_info/index.native";
import { AUTH_SUB_URL } from "../constants/authUrls";

/**
 * Get device name based on device info
 * @param {Object} deviceInfo - Device information object
 * @returns {string} Device name (tab, mobile, desktop, or unknown)
 */
const getDeviceName = (deviceInfo = {}) => {
	if (deviceInfo.isTablet) return "tab";
	if (deviceInfo.isMobile) return "mobile";
	if (deviceInfo.isDesktop) return "desktop";
	return "unknown";
};

/**
 * Universal payload creation for API requests
 *
 * @typedef {Object} PayloadOptions
 * @property {string} url - API endpoint URL (can use AUTH_SUB_URL constants or dynamic URL functions)
 * @property {'get' | 'post' | 'put' | 'patch' | 'delete'} [method='post'] - HTTP method
 * @property {Object} [data] - Request body data (optional)
 * @property {boolean} [includeDeviceInfo=false] - Whether to include device info in the payload
 * @property {Object} [headers] - Additional headers (optional)
 * @property {Object} [params] - URL query parameters (optional)
 *
 * @param {PayloadOptions} options
 * @returns {Promise<Object>} Constructed payload object
 *
 * @example
 * // Simple GET request
 * const payload = await createPayload({ url: AUTH_SUB_URL.PROFILE, method: 'get' });
 *
 * @example
 * // POST with data only
 * const payload = await createPayload({
 *   url: AUTH_SUB_URL.REGISTER,
 *   data: { username: 'john', password: '***' }
 * });
 *
 * @example
 * // POST with data and device info
 * const payload = await createPayload({
 *   url: AUTH_SUB_URL.LOGIN,
 *   data: { username: 'john', password: '***' },
 *   includeDeviceInfo: true
 * });
 *
 * @example
 * // Using dynamic URL
 * const payload = await createPayload({
 *   url: AUTH_SUB_URL.CHECK_USER('john', true),
 *   method: 'get'
 * });
 */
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
				// Add platform-specific fields commonly needed with device info
				requestBody.platform_flag =
					requestBody.platform_flag || deviceInfo.platform || deviceInfo.os || "";
				requestBody.device_name = requestBody.device_name || getDeviceName(deviceInfo);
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

/**
 * Synchronous payload creation (without device info)
 * Use when you don't need device info and want synchronous behavior
 *
 * @param {Object} options - Payload options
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

// Export AUTH_SUB_URL for easy access
export { AUTH_SUB_URL };

// Legacy function for backward compatibility
export const PayLoadCreation = (data, device_info = false) => {
	return createPayloadSync({
		url: AUTH_SUB_URL.CHECK_USER(data?.username, true),
		method: "get",
	});
};
