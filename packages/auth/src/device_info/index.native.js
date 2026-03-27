export async function getAuthDeviceInfo() {
	try {
		const { getMobileDeviceInfo } = require("./mobile");
		return await getMobileDeviceInfo();
	} catch (error) {
		//console.error("Failed to get mobile device info:", error);
		return {
			platform: "unknown",
			os: "unknown",
			osVersion: null,
			deviceModel: null,
			deviceBrand: null,
			appVersion: null,
			deviceId: `fallback-${Date.now()}`,
			isMobile: true,
			isTablet: false,
			isDesktop: false,
			browser: null,
			userAgent: null,
		};
	}
}

export function getCurrentPlatform() {
	return "mobile";
}
