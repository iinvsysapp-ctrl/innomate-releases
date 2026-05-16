import { APP_CONFIG } from "../config";

// Web stub for console.js
// This file replaces the React Native-specific console.js for web builds.
// All RN-native file I/O, share, and rxjs functionality is no-op on web.

export var logs = [];

export const saveConsole = async (...args) => {
	try {
		if (APP_CONFIG?.CONSOLE !== true) {
			return;
		}
		const now = new Date();
		const timestamp = now.toLocaleString();
		console.log(`[${timestamp}]`, ...args);
	} catch (err) {}
};

export const uploadFilesApi = async () => {
	// No-op on web — file sharing is not supported via react-native-share
	console.warn("[uploadFilesApi] Not supported on web.");
};

export const clear_console = () => {
	logs = [];
};
