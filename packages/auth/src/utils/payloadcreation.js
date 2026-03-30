import { getAuthDeviceInfo } from "../device_info";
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

		// const platform = getCurrentPlatform();

		// Add device info if requested
		if (includeDeviceInfo) {
			try {
				const deviceInfo = await getAuthDeviceInfo();
				let client_name = "";

				if (deviceInfo.platform === "web") {
					// Web: "Google Chrome 120 Windows"
					client_name = `${deviceInfo.browser} ${deviceInfo.os}`;
				} else if (deviceInfo.platform === "desktop") {
					// Desktop: "Windows 10/11" or "macOS 14.2"
					client_name = deviceInfo.osVersion
						? `${deviceInfo.os} ${deviceInfo.osVersion}`
						: deviceInfo.os;
				}

				requestBody.platform_flag = deviceInfo.platform;
				requestBody.client_name = client_name;
			} catch (error) {
				//console.error("Failed to get device info for payload:", error);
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

// Export AUTH_SUB_URL for easy access
export { AUTH_SUB_URL };

// Legacy function for backward compatibility
export const PayLoadCreation = (data, device_info = false) => {
	return createPayloadSync({
		url: AUTH_SUB_URL.CHECK_USER(data?.username, data?.signup),
		method: "get",
	});
};
