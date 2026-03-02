import { v4 as uuid } from "uuid";

/**
 * Desktop device info — runs in Electron RENDERER process.
 * Uses navigator + window.electronAPI exposed via preload.js.
 * Does NOT use Node.js `os` module (unavailable in renderer with contextIsolation).
 */
export async function getDesktopDeviceInfo() {
	const ua = navigator.userAgent;
	const { name: osName, version: osVersion } = getOSInfo(ua);

	// Get app version from Electron IPC if available
	let appVersion = null;
	try {
		if (window.electronAPI?.getAppVersion) {
			appVersion = await window.electronAPI.getAppVersion();
		}
	} catch (_) {
		// Ignore — not critical
	}

	return {
		platform: "desktop",
		os: osName,
		osVersion,
		deviceModel: navigator.platform || null,
		deviceBrand: null,
		appVersion,
		deviceId: getOrCreateDeviceId(),
		isDesktop: true,
		isMobile: false,
		isTablet: false,
		browser: null,
		userAgent: ua,
	};
}

function getOSInfo(ua) {
	if (ua.includes("Windows NT")) {
		const ver = ua.match(/Windows NT ([\d.]+)/)?.[1];
		const versionMap = { "10.0": "10/11", 6.3: "8.1", 6.2: "8", 6.1: "7" };
		return { name: "Windows", version: versionMap[ver] || ver || null };
	}
	if (ua.includes("Mac OS X")) {
		const ver = ua.match(/Mac OS X ([\d_.]+)/)?.[1]?.replace(/_/g, ".");
		return { name: "macOS", version: ver || null };
	}
	if (ua.includes("Linux")) {
		return { name: "Linux", version: null };
	}
	return { name: navigator.platform || "Unknown", version: null };
}

function getOrCreateDeviceId() {
	let id = localStorage.getItem("auth_device_id");
	if (!id) {
		id = uuid();
		localStorage.setItem("auth_device_id", id);
	}
	return id;
}
