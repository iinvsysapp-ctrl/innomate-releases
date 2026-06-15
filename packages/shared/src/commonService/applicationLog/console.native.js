import { Platform } from "react-native";
import RNFS from "react-native-fs";
import Share from "react-native-share";
import { throttle } from "@react-native-community/rxjs/operators";
import { interval, Subject } from "@react-native-community/rxjs";
import {
	CONSOLE_MODE,
	consoleCropSize,
	ConsoleStorageSize,
	LOG_TYPE,
	MODULE_NUMBER,
	APPLOG_NAME,
	DEVICE_LOG_NAME,
	deviceLogCropSize,
} from "../commonConfiguration/commonConstants";
import DeviceInfo from "react-native-device-info";
import { enqueueServerLog } from "./logServerTransport";
import { formatTimestamp } from "./helper_function";

const log_crop_waiting_subject = new Subject();
const result = log_crop_waiting_subject.pipe(
	throttle(() => interval(15000), { leading: false, trailing: true }),
);
result.subscribe(() => {
	log_crop_hitting();
});

export var logs = [];
export var deviceLogs = [];
var fixlength = 0;

const log_crop_hitting = async () => {
	try {
		let filePath =
			Platform.select({
				android: RNFS.DocumentDirectoryPath,
				ios: RNFS.DocumentDirectoryPath,
			}) +
			"/" +
			APPLOG_NAME +
			".txt";

		let slicedData = logs.slice(consoleCropSize);
		logs = slicedData;
		const formattedLogs = logs.join("\n");

		await RNFS.writeFile(filePath, ...formattedLogs, "utf8");
	} catch (e) {}
};

const log_crop = async () => {
	try {
		if (logs.length > consoleCropSize) {
			log_crop_waiting_subject.next();
		}
	} catch (error) {}
};

export const saveConsole = async (newLogEntry) => {
	try {
		const now = new Date();
		const line = `${formatTimestamp(now, true)} ${formatTimestamp(now, false)} ${newLogEntry}`;
		console.log(line);

		enqueueServerLog(line);

		if (!fixlength) {
			fixlength = 1;
			let path =
				Platform.select({
					android: RNFS.DocumentDirectoryPath,
					ios: RNFS.DocumentDirectoryPath,
				}) +
				"/" +
				APPLOG_NAME +
				".txt";

			const stat = await RNFS.stat(path);
			const fileSize = stat.size;
			const startPosition = Math.max(0, fileSize - consoleCropSize);
			const data = await RNFS.read(path, consoleCropSize, startPosition, "utf8");
			logs = JSON.parse(data);

			let platformConfig =
				"------------- APP CLOSE/OPEN TIME -------------\n" +
				"OPERATING SYSTEM: " +
				Platform.OS +
				"\n" +
				"OS VERSION: " +
				Platform.Version +
				"\n" +
				"MOBILE DETAILS: " +
				JSON.stringify(Platform.constants) +
				"\n" +
				"APPLICATION REVISION NO: " +
				DeviceInfo.getVersion() +
				"\n";

			logs.push(platformConfig);
		} else if (logs.length <= ConsoleStorageSize && fixlength == 1) {
			logs.push(line);
		} else {
			log_crop();
		}
	} catch (e) {
		console.log("ERR saveConsole " + String(e));
	}
};

export const clear_console = () => {
	try {
		var appLog =
			Platform.select({
				android: "file://" + RNFS.DocumentDirectoryPath,
				ios: RNFS.DocumentDirectoryPath,
			}) +
			"/" +
			APPLOG_NAME +
			".txt";
		RNFS.unlink(appLog)
			.then(() => {
				saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[25] + "8", `deleted successfully`);
			})
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[25] + "6",
					`Data: ${JSON.stringify(error)}`,
				);
			});
	} catch (e) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[25] + "7",
			`Data: ${JSON.stringify(e)}`,
		);
	}
};

const device_log_waiting_subject = new Subject();
const deviceLogResult = device_log_waiting_subject.pipe(
	throttle(() => interval(15000), { leading: false, trailing: true }),
);
deviceLogResult.subscribe(() => {
	devicelog_crop_hitting();
});

let newLogStarted = 0;

const deviceLogCrop = async () => {
	try {
		if (deviceLogs.length > deviceLogCropSize) {
			device_log_waiting_subject.next();
		}
	} catch (e) {}
};

const devicelog_crop_hitting = async () => {
	try {
		let filePath =
			Platform.select({
				android: RNFS.DocumentDirectoryPath,
				ios: RNFS.DocumentDirectoryPath,
			}) +
			"/" +
			DEVICE_LOG_NAME +
			".txt";

		let slicedData = deviceLogs.slice(deviceLogCropSize);
		deviceLogs = slicedData;
		const formattedLogs = deviceLogs.join("\n");

		await RNFS.writeFile(filePath, ...formattedLogs, "utf8");
	} catch (e) {}
};

export const deviceLogStorage = async (log) => {
	if (!newLogStarted) {
		newLogStarted = 1;
		let deviceLogpath =
			Platform.select({
				android: RNFS.DocumentDirectoryPath,
				ios: RNFS.DocumentDirectoryPath,
			}) +
			"/" +
			DEVICE_LOG_NAME +
			".txt";

		const stat = await RNFS.stat(deviceLogpath);
		const fileSize = stat.size;
		const startPosition = Math.max(0, fileSize - deviceLogCropSize);
		const data = await RNFS.read(deviceLogpath, deviceLogCropSize, startPosition, "utf8");

		deviceLogs = JSON.parse(data);
	} else if (deviceLogs?.length <= deviceLogCropSize && newLogStarted == 1) {
		deviceLogs.push(log);
	} else {
		deviceLogCrop();
	}
};

//upload file***************************

export const uploadFilesApi = async () => {
	var path =
		Platform.select({
			android: "file://" + RNFS.DocumentDirectoryPath,
			ios: RNFS.DocumentDirectoryPath,
		}) +
		"/" +
		APPLOG_NAME +
		".txt";

	const formattedLogs = logs.join("\n");
	await RNFS.writeFile(path, formattedLogs, "utf8");

	let options = {
		url: path,
	};
	Share.open(options).then((res) => {});
};

export const uploadDeviceLogApi = async () => {
	var path =
		Platform.select({
			android: "file://" + RNFS.DocumentDirectoryPath,
			ios: RNFS.DocumentDirectoryPath,
		}) +
		"/" +
		DEVICE_LOG_NAME +
		".txt";

	const formattedLogs = deviceLogs.join("\n");
	await RNFS.writeFile(path, formattedLogs, "utf8");

	let options = {
		url: path,
	};
	Share.open(options).then((res) => {});
};
