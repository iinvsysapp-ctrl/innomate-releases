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

import { getWebDeviceInfo } from "./web";

/**
 * Gets device information for the current platform
 * - React Native: Uses index.native.js automatically (Metro bundler)
 * - Web/Browser: Uses this file with web.js
 * - Desktop (Electron main): Import from './desktop' directly
 * @returns {Promise<DeviceInfo>}
 */
export async function getAuthDeviceInfo() {
	try {
		return await getWebDeviceInfo();
	} catch (error) {
		console.error("Failed to get web device info:", error);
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

/**
 * Gets the current platform type
 * @returns {'web'}
 */
export function getCurrentPlatform() {
	return "web";
}

// Re-export for direct imports
export { getWebDeviceInfo } from "./web";
// Note: Import these directly in platform-specific code:
// - Mobile: import { getMobileDeviceInfo } from '@auth/device_info/mobile'
// - Desktop: import { getDesktopDeviceInfo } from '@auth/device_info/desktop'
