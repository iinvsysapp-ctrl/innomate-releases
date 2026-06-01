import { Platform } from "react-native";
import RNFS from "react-native-fs";
import Share from "react-native-share";
import { throttle } from "@react-native-community/rxjs/operators";
import { interval, Subject } from "@react-native-community/rxjs";
import {
	consoleCropSize,
	ConsoleStorageSize,
	APPLOG_NAME,
} from "../commonConfiguration/commonConstants";
import DeviceInfo from "react-native-device-info";
import { enqueueServerLog } from "./logServerTransport";

const LOG_FILE = `${RNFS.DocumentDirectoryPath}/${APPLOG_NAME}.txt`;
const SHARE_PATH = `${Platform.OS === "android" ? "file://" : ""}${RNFS.DocumentDirectoryPath}/${APPLOG_NAME}.txt`;

export var logs = [];
let initialized = false;

const cropSubject = new Subject();
cropSubject
	.pipe(throttle(() => interval(15000), { leading: false, trailing: true }))
	.subscribe(() => cropLogFile());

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

const cropLogFile = async () => {
	try {
		logs = logs.slice(consoleCropSize);
		await RNFS.writeFile(LOG_FILE, logs.join("\n"), "utf8");
	} catch (_) {}
};

export const saveConsole = async (message) => {
	try {
		const text = message == null ? "" : String(message);
		const now = new Date();
		const line = `${formatTimestamp(now, true)} ${formatTimestamp(now, false)} ${text}`;
		console.log(line);
		enqueueServerLog(line);

		if (!initialized) {
			initialized = true;
			try {
				const { size } = await RNFS.stat(LOG_FILE);
				const start = Math.max(0, size - consoleCropSize);
				const tail = await RNFS.read(LOG_FILE, consoleCropSize, start, "utf8");
				logs = tail.split("\n");
			} catch (_) {
				logs = [];
			}
			logs.push(
				`--- APP OPEN --- OS:${Platform.OS} VER:${Platform.Version} APP:${DeviceInfo.getVersion()}\n`,
			);
		} else if (logs.length <= ConsoleStorageSize) {
			logs.push(`${line}\n`);
		} else {
			if (logs.length > consoleCropSize) cropSubject.next();
		}
	} catch (err) {
		console.log("ERR saveConsole " + String(err));
	}
};

export const uploadFilesApi = async () => {
	try {
		await RNFS.writeFile(SHARE_PATH, logs.join("\n"), "utf8");
	} catch (e) {
		console.log("ERR uploadFilesApi writeFile " + String(e));
	}
	Share.open({ url: SHARE_PATH }).catch((e) =>
		console.log("ERR uploadFilesApi Share.open " + String(e)),
	);
};

export const clear_console = () => {
	RNFS.unlink(SHARE_PATH)
		.then(() => console.log("SYS log file deleted successfully"))
		.catch((error) => console.log("ERR clear_console unlink " + String(error)));
};
