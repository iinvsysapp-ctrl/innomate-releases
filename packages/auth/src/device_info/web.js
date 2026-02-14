import { v4 as uuid } from "uuid";

export async function getWebDeviceInfo() {
	const ua = navigator.userAgent;

	return {
		platform: "web",
		os: navigator.platform,
		osVersion: null,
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

function getBrowserName() {
	if (navigator.userAgentData?.brands?.length) {
		return navigator.userAgentData.brands[0].brand;
	}
	return "unknown";
}
