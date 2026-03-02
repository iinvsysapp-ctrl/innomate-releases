import { v4 as uuid } from "uuid";

export async function getWebDeviceInfo() {
	const ua = navigator.userAgent;
	const { name: osName, version: osVersion } = getOSInfo(ua);

	return {
		platform: "web",
		os: osName,
		osVersion,
		deviceModel: null,
		deviceBrand: null,
		appVersion: null,
		deviceId: getOrCreateDeviceId(),
		isMobile: /Mobi|Android/i.test(ua),
		isTablet: /iPad|Tablet/i.test(ua),
		isDesktop: !/Mobi|Android/i.test(ua),
		browser: getBrowserName(),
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
