import { Platform } from "react-native";
import DeviceInfo from "react-native-device-info";

export async function getMobileDeviceInfo() {
	return {
		platform: Platform.OS, // 'android' | 'ios'
		os: Platform.OS,
		osVersion: DeviceInfo.getSystemVersion(),
		deviceModel: DeviceInfo.getModel(),
		deviceBrand: Platform.OS === "android" ? DeviceInfo.getBrand() : "Apple",
		appVersion: DeviceInfo.getVersion(),
		deviceId: await getDeviceId(),
		isMobile: true,
		isTablet: DeviceInfo.isTablet(),
		isDesktop: false,
		browser: null,
		userAgent: null,
	};
}

async function getDeviceId() {
	// Best practice for auth (per-app, privacy safe)
	return DeviceInfo.getUniqueId();
}
