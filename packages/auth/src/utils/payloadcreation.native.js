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

	const payload = {
		method: method.toLowerCase(),
		url,
	};

	let requestBody = null;

	if (data || includeDeviceInfo) {
		requestBody = {};

		if (data) {
			requestBody = { ...data };
		}

		if (includeDeviceInfo) {
			try {
				// Lazy require to avoid circular dependency during module initialization
				const { getMobileDeviceInfo } = require("../device_info/mobile");
				const deviceInfo = await getMobileDeviceInfo();
				requestBody.platform_flag = requestBody.device_name || "Mobile";
				requestBody.client_name =
					`${deviceInfo.deviceBrand} ${deviceInfo.os} ${deviceInfo.osVersion}` || "";
			} catch (error) {
				//console.error("Failed to get device info for payload:", error);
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

	// // Add params if provided
	// if (params) {
	// 	payload.params = params;
	// }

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

// Export AUTH_SUB_URL for easy access
export { AUTH_SUB_URL };

// Legacy function for backward compatibility
export const PayLoadCreation = (data, device_info = false) => {
	return createPayloadSync({
		url: AUTH_SUB_URL.CHECK_USER(data?.username, data?.signup),
		method: "get",
	});
};
