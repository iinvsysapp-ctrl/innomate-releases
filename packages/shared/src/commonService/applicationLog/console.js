import { APP_CONFIG } from "../config";
import {
	APPLOG_NAME,
	CONSOLE_MODE,
	ConsoleStorageSize,
	LOG_TYPE,
	consoleCropSize,
} from "../commonConfiguration/commonConstants";
import { safeStringify } from "../storage";

const LOG_STORAGE_KEY = `${APPLOG_NAME}-applog-web`;
const logTypeValues = new Set(Object.values(LOG_TYPE));
const consoleModeValues = new Set(Object.values(CONSOLE_MODE));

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

const stringifyArg = (arg) => {
	if (typeof arg === "string") return arg;
	return safeStringify(arg);
};

const formatLogEntry = (args) => {
	const now = new Date();
	const day = now.getDate();
	const month = now.getMonth() + 1;
	const year = now.getFullYear();
	const hour = now.getHours();
	const minute = now.getMinutes();
	const seconds = now.getSeconds();
	const milliseconds = now.getMilliseconds();
	const merid = hour >= 12 ? "PM" : "AM";
	const utcDay = now.getUTCDate();
	const utcMonth = now.getUTCMonth() + 1;
	const utcYear = now.getUTCFullYear();
	const utcHour = now.getUTCHours();
	const utcMinute = now.getUTCMinutes();
	const utcSeconds = now.getUTCSeconds();
	const utcMilliseconds = now.getUTCMilliseconds();
	const utcMerid = utcHour >= 12 ? "PM" : "AM";
	const logDateTime =
		"[D: " +
		day +
		"/" +
		month +
		"/" +
		year +
		" " +
		"T: " +
		hour +
		":" +
		minute +
		":" +
		seconds +
		":" +
		milliseconds +
		" " +
		merid +
		" ] ";
	const logDateTimeUTC =
		"[UTC_D: " +
		utcDay +
		"/" +
		utcMonth +
		"/" +
		utcYear +
		" " +
		"UTC_T: " +
		utcHour +
		":" +
		utcMinute +
		":" +
		utcSeconds +
		":" +
		utcMilliseconds +
		" " +
		utcMerid +
		" ] ";

	let logType = "";
	let consoleMode = "";
	let moduleNumber = "";
	let actualData = "";

	if (args.length >= 3 && logTypeValues.has(args[0]) && consoleModeValues.has(args[1])) {
		logType = args[0];
		consoleMode = args[1];
		moduleNumber = args[2];
		actualData = args.length > 3 ? args.slice(3).map(stringifyArg).join(" ") : "";
	} else {
		actualData = args.map(stringifyArg).join(" ");
	}

	return (
		logDateTime +
		logDateTimeUTC +
		" [Tc:  ] " +
		JSON.stringify(logType) +
		JSON.stringify(consoleMode) +
		JSON.stringify(moduleNumber) +
		" " +
		actualData
	);
};

const restoreLogs = () => {
	try {
		if (typeof window === "undefined" || !window.sessionStorage) return;
		const raw = window.sessionStorage.getItem(LOG_STORAGE_KEY);
		if (!raw) return;
		const parsed = JSON.parse(raw);
		if (Array.isArray(parsed)) {
			logs = parsed;
		}
	} catch (err) {}
};

const persistLogs = () => {
	try {
		if (typeof window === "undefined" || !window.sessionStorage) return;
		window.sessionStorage.setItem(LOG_STORAGE_KEY, safeStringify(logs));
	} catch (err) {}
};

const trimLogs = () => {
	if (logs.length > ConsoleStorageSize) {
		logs = logs.slice(-consoleCropSize);
	}
};

restoreLogs();

export const saveConsole = async (...args) => {
	try {
		const entry = formatLogEntry(args);
		logs.push(entry);
		trimLogs();
		persistLogs();
		if (APP_CONFIG?.CONSOLE === true) {
			console.log(entry);
		}
	} catch (err) {}
};

export const uploadFilesApi = async () => {
	console.warn("[uploadFilesApi] Not supported on web.");
};

export const clear_console = () => {
	logs = [];
	try {
		if (typeof window !== "undefined" && window.sessionStorage) {
			window.sessionStorage.removeItem(LOG_STORAGE_KEY);
		}
	} catch (err) {}
};

export const deviceLogStorage = async (log) => {
	// No-op on web
};
export const uploadDeviceLogApi = async () => {
	// No-op on web — file sharing is not supported via react-native-share
	console.warn("[uploadDeviceLogApi] Not supported on web.");
};
