/**
 * React Native specific entry point for device_info
 * Metro bundler will automatically pick this over index.js for React Native builds
 */

import { getMobileDeviceInfo } from "./mobile";

/**
 * Common device info interface returned by all platforms:
 * @typedef {Object} DeviceInfo
 * @property {string} platform - 'android' | 'ios' | 'web' | 'desktop'
 * @property {string} os - Operating system name
 * @property {string|null} osVersion - OS version
 * @property {string|null} deviceModel - Device model
 * @property {string|null} deviceBrand - Device brand/manufacturer
 * @property {string|null} appVersion - Application version
 * @property {string} deviceId - Unique device identifier
 * @property {boolean} isMobile - Is mobile device
 * @property {boolean} isTablet - Is tablet device
 * @property {boolean} isDesktop - Is desktop device
 * @property {string|null} browser - Browser name (web only)
 * @property {string|null} userAgent - User agent string (web only)
 */

/**
 * Gets device information for the current platform (React Native)
 * @returns {Promise<DeviceInfo>}
 */
export async function getAuthDeviceInfo() {
	try {
		return await getMobileDeviceInfo();
	} catch (error) {
		console.error("Failed to get mobile device info:", error);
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

/**
 * Gets the current platform type
 * @returns {'mobile'}
 */
export function getCurrentPlatform() {
	return "mobile";
}

// Re-export for direct imports
export { getMobileDeviceInfo } from "./mobile";
