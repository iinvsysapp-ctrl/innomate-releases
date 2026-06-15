import { APP_CONFIG } from "../config";
import { enqueueServerLog } from "./logServerTransport";
export var logs = [];
const formatTimestamp = (date, utc) => {
	const pad2 = (n) => String(n).padStart(2, "0");
	const pad3 = (n) => String(n).padStart(3, "0");
	const yy = String(utc ? date.getUTCFullYear() : date.getFullYear()).slice(-2);
	const mo = pad2((utc ? date.getUTCMonth() : date.getMonth()) + 1);
	const dd = pad2(utc ? date.getUTCDate() : date.getDate());
	const hh = pad2(utc ? date.getUTCHours() : date.getHours());
	const mi = pad2(utc ? date.getUTCMinutes() : date.getMinutes());
	const ss = pad2(utc ? date.getUTCSeconds() : date.getSeconds());
	const ms = pad3(utc ? date.getUTCMilliseconds() : date.getMilliseconds());
	return `${yy}-${mo}-${dd}T${hh}:${mi}:${ss}.${ms}${utc ? "Z" : ""}`;
};
export var deviceLogs = [];

export const saveConsole = async (message = "") => {
	try {
		if (APP_CONFIG?.CONSOLE !== true) return;
		const now = new Date();
		const line = `${formatTimestamp(now, true)} ${formatTimestamp(now, false)} ${message}`;
		console.log(line);
		enqueueServerLog(line);
	} catch (err) {
		console.log("ERR saveConsole " + String(err));
	}
};

export const uploadFilesApi = async () => {};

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
