import { v4 as uuid } from "uuid";

function isElectron() {
	// Check for Electron in userAgent
	if (typeof navigator !== "undefined" && navigator.userAgent.includes("Electron")) {
		return true;
	}
	// Check for window.electron (exposed via preload)
	if (typeof window !== "undefined" && window.electron) {
		return true;
	}
	return false;
}

function getPlatformType() {
	if (isElectron()) {
		return "desktop";
	}
	return "web";
}

export async function getWebDeviceInfo() {
	const ua = navigator.userAgent;
	const platform = getPlatformType();
	const isDesktopApp = platform === "desktop";

	return {
		platform,
		os: navigator.platform,
		osVersion: null,
		deviceModel: null,
		deviceBrand: null,
		appVersion: null,
		deviceId: getOrCreateDeviceId(),
		isMobile: !isDesktopApp && /Mobi|Android/i.test(ua),
		isTablet: !isDesktopApp && /iPad|Tablet/i.test(ua),
		isDesktop: isDesktopApp || !/Mobi|Android/i.test(ua),
		browser: isDesktopApp ? null : getBrowserName(),
		userAgent: ua,
	};
}

function getOrCreateDeviceId() {
	let id = localStorage.getItem("auth_device_id");
	if (!id) {
		id = uuid();
		localStorage.setItem("auth_device_id", id);
	}
	return id;
}

function getBrowserName() {
	const ua = navigator.userAgent;

	if (ua.includes("Edg")) {
		const version = ua.match(/Edg\/([\d.]+)/)?.[1];
		return `Microsoft Edge ${version}`;
	}

	if (ua.includes("Chrome")) {
		const version = ua.match(/Chrome\/([\d.]+)/)?.[1];
		return `Google Chrome ${version}`;
	}

	if (ua.includes("Firefox")) {
		const version = ua.match(/Firefox\/([\d.]+)/)?.[1];
		return `Mozilla Firefox ${version}`;
	}

	if (ua.includes("Safari") && !ua.includes("Chrome")) {
		const version = ua.match(/Version\/([\d.]+)/)?.[1];
		return `Safari ${version}`;
	}

	return "Unknown";
}
