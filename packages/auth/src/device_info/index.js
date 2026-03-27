import { getWebDeviceInfo } from "./web";
import { getDesktopDeviceInfo } from "./desktop";

function isElectron() {
	if (typeof navigator !== "undefined" && navigator.userAgent.includes("Electron")) {
		return true;
	}
	if (typeof window !== "undefined" && (window.electronAPI?.isElectron || window.electron)) {
		return true;
	}
	return false;
}

/**
 * Gets device info for the current platform.
 * - Electron renderer → desktop.js
 * - Browser → web.js
 * - React Native → index.native.js (auto-resolved by Metro)
 * @returns {Promise<DeviceInfo>}
 */
export async function getAuthDeviceInfo() {
	try {
		if (isElectron()) {
			return await getDesktopDeviceInfo();
		}
		return await getWebDeviceInfo();
	} catch (error) {
		//console.error("Failed to get device info:", error);
		return {
			platform: "unknown",
			os: "unknown",
			osVersion: null,
			deviceModel: null,
			deviceBrand: null,
			appVersion: null,
			deviceId: `fallback-${Date.now()}`,
			isMobile: false,
			isTablet: false,
			isDesktop: false,
			browser: null,
			userAgent: null,
		};
	}
}

export function getCurrentPlatform() {
	return isElectron() ? "desktop" : "web";
}
