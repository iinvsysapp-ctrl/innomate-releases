// Web stub for console.js
// This file replaces the React Native-specific console.js for web builds.
// All RN-native file I/O, share, and rxjs functionality is no-op on web.

export var logs = [];
export var deviceLogs = [];

export const saveConsole = async (...args) => {
	try {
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

export const deviceLogStorage = async (log) => {
	// No-op on web
};
export const uploadDeviceLogApi = async () => {
	// No-op on web — file sharing is not supported via react-native-share
	console.warn("[uploadDeviceLogApi] Not supported on web.");
};
