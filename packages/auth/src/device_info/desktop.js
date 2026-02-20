import os from "os";
import { machineIdSync } from "node-machine-id";

export async function getDesktopDeviceInfo() {
	return {
		platform: "desktop",
		os: os.platform(),
		osVersion: os.release(),
		deviceModel: os.arch(),
		deviceBrand: null,
		appVersion: process.env.APP_VERSION || null,
		deviceId: machineIdSync(),
		isDesktop: true,
		isMobile: false,
		isTablet: false,
		browser: null,
		userAgent: null,
	};
}
