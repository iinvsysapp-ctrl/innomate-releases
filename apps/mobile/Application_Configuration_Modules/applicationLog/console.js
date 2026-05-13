// import { Platform } from "react-native";
// import RNFS from "react-native-fs";
// // import Share from 'react-native-share';
// import Share from "react-native-share";
// import axios from "axios";
// import { getTestCase } from "@packages/shared";
// import Globalstrings from "../Localisation/Localisation";
// import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
// import LocalStrings from "../../config/localization";
// var newLogPrint = 0;
// var newLogPrint1 = 0;
// import { APP_NAME, DEVICE_NAME } from "../../config/theme";
// import { APPLOG_NAME } from "../../constants";
// import { groupBy, mergeMap, throttle } from "@react-native-community/rxjs/operators";
// import { interval, Subject } from "@react-native-community/rxjs";
// import {
// 	CONSOLE_MODE,
// 	consoleCropSize,
// 	ConsoleStorageSize,
// 	DEVICE_LOG_NAME,
// 	deviceLogCropSize,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// } from "../commonConfiguration/commonConstants";
// import DeviceInfo from "react-native-device-info";
// // var logHit = false
// // let logSync=false
// // let isWriting = false;
// const log_crop_waiting_subject = new Subject();
// const device_log_waiting_subject = new Subject();

// const result = log_crop_waiting_subject.pipe(
// 	throttle(() => interval(15000), { leading: false, trailing: true }),
// );
// result.subscribe(() => {
// 	log_crop_hitting();
// });

// export var logs = [];
// var fixlength = 0;

// const log_crop_hitting = async () => {
// 	try {
// 		let filePath =
// 			Platform.select({
// 				android: RNFS.DocumentDirectoryPath,
// 				ios: RNFS.DocumentDirectoryPath,
// 			}) +
// 			"/" +
// 			APPLOG_NAME +
// 			".txt";

// 		let slicedData = logs.slice(consoleCropSize);
// 		logs = slicedData;
// 		const formattedLogs = logs.join("\n");

// 		await RNFS.writeFile(filePath, ...formattedLogs, "utf8");
// 	} catch (e) {}
// };

// const deviceLogResult = device_log_waiting_subject.pipe(
// 	throttle(() => interval(15000), { leading: false, trailing: true }),
// );
// deviceLogResult.subscribe(() => {
// 	deviceLogCrop();
// });

// const log_crop = async () => {
// 	try {
// 		if (logs.length > consoleCropSize) {
// 			log_crop_waiting_subject.next();
// 		}
// 	} catch (error) {}
// };

// export const saveConsole = async (logType, consoleMode, moduleNumber, actualData) => {
// 	let TestCase = getTestCase();
// 	try {
// 		let path =
// 			Platform.select({
// 				android: RNFS.DocumentDirectoryPath,
// 				ios: RNFS.DocumentDirectoryPath,
// 			}) +
// 			"/" +
// 			APPLOG_NAME +
// 			".txt";
// 		let today = new Date();
// 		let date = today.getDate();
// 		let month = today.getMonth() + 1;
// 		let year = today.getFullYear();
// 		let hour = today.getHours();
// 		let minute = today.getMinutes();
// 		let seconds = today.getSeconds();
// 		let milliseconds = today.getMilliseconds();
// 		let merid = hour >= 12 ? "PM" : "AM";
// 		let time = hour + ":" + minute + ":" + seconds + ":" + milliseconds + " " + merid;
// 		// UTC time calculation
// 		let utcDate = today.getUTCDate();
// 		let utcMonth = today.getUTCMonth() + 1;
// 		let utcYear = today.getUTCFullYear();
// 		let utcHour = today.getUTCHours();
// 		let utcMinute = today.getUTCMinutes();
// 		let utcSeconds = today.getUTCSeconds();
// 		let utcMilliseconds = today.getUTCMilliseconds();
// 		let utcMerid = utcHour >= 12 ? "PM" : "AM";
// 		let logDateTime =
// 			"[D: " +
// 			date +
// 			"/" +
// 			month +
// 			"/" +
// 			year +
// 			" " +
// 			"T: " +
// 			hour +
// 			":" +
// 			minute +
// 			":" +
// 			seconds +
// 			":" +
// 			milliseconds +
// 			" " +
// 			merid +
// 			" ] ";
// 		// UTC log date time format
// 		let logDateTimeUTC =
// 			"[UTC_D: " +
// 			utcDate +
// 			"/" +
// 			utcMonth +
// 			"/" +
// 			utcYear +
// 			" " +
// 			"UTC_T: " +
// 			utcHour +
// 			":" +
// 			utcMinute +
// 			":" +
// 			utcSeconds +
// 			":" +
// 			utcMilliseconds +
// 			" " +
// 			utcMerid +
// 			" ] ";
// 		console.log(logDateTime, logDateTimeUTC, logType, consoleMode, moduleNumber, actualData);
// 		if (newLogPrint === 0) {
// 			let init =
// 				"----------------------------- New Log Started------------------------------------\n" +
// 				"Operating System: " +
// 				Platform.OS +
// 				"\n" +
// 				"Version: " +
// 				Platform.Version +
// 				"\n" +
// 				"Mobile Details: " +
// 				JSON.stringify(Platform.constants);
// 			// Append all log data at once
// 			//  await RNFS.appendFile(path, init, "ascii");
// 			newLogPrint++;
// 		}
// 		let newLogEntry =
// 			logDateTime +
// 			logDateTimeUTC +
// 			" [Tc: " +
// 			TestCase +
// 			" ] " +
// 			JSON.stringify(logType) +
// 			JSON.stringify(consoleMode) +
// 			JSON.stringify(moduleNumber) +
// 			" " +
// 			actualData +
// 			"\n";
// 		if (!fixlength) {
// 			fixlength = 1;
// 			const stat = await RNFS.stat(path);
// 			const fileSize = stat.size;
// 			const startPosition = Math.max(0, fileSize - consoleCropSize);
// 			const data = await RNFS.read(path, consoleCropSize, startPosition, "utf8");
// 			// logs = JSON.parse(data);
// 			logs = data.split("\n");
// 			let platformConfig =
// 				"------------- APP CLOSE/OPEN TIME -------------\n" +
// 				"OPERATING SYSTEM: " +
// 				Platform.OS +
// 				"\n" +
// 				"OS VERSION: " +
// 				Platform.Version +
// 				"\n" +
// 				"MOBILE DETAILS: " +
// 				JSON.stringify(Platform.constants) +
// 				"\n" +
// 				"APPLICATION REVISION NO: " +
// 				DeviceInfo.getVersion() +
// 				"\n";
// 			logs.push(platformConfig);
// 		} else if (logs.length <= ConsoleStorageSize && fixlength == 1) {
// 			logs.push(newLogEntry);
// 		} else {
// 			log_crop();
// 		}
// 	} catch (err) {}
// };

// //upload file***************************

// export const uploadFilesApi = async () => {
// 	var path =
// 		Platform.select({
// 			android: "file://" + RNFS.DocumentDirectoryPath,
// 			ios: RNFS.DocumentDirectoryPath,
// 		}) +
// 		"/" +
// 		APPLOG_NAME +
// 		".txt";

// 	const formattedLogs = logs.join("\n");
// 	await RNFS.writeFile(path, formattedLogs, "utf8");

// 	let options = {
// 		url: path,
// 	};
// 	Share.open(options).then((res) => {});
// };

// export const clear_console = () => {
// 	try {
// 		var appLog =
// 			Platform.select({
// 				android: "file://" + RNFS.DocumentDirectoryPath,
// 				ios: RNFS.DocumentDirectoryPath,
// 			}) +
// 			"/" +
// 			APPLOG_NAME +
// 			".txt";
// 		RNFS.unlink(appLog)
// 			.then(() => {
// 				toastShow(Globalstrings.logCleared);
// 				saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[25] + "8", `deleted successfully`);
// 				// saveConsole("File deleted successfully======>");
// 			})
// 			.catch((error) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[25] + "6",
// 					`Data: ${JSON.stringify(error)}`,
// 				);
// 				// saveConsole("Error detected delet/ing file:", error);
// 			});
// 	} catch (e) {
// 		saveConsole(
// 			LOG_TYPE[2],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[25] + "7",
// 			`Data: ${JSON.stringify(e)}`,
// 		);
// 		// saveConsole("Error detected clearing logs");
// 	}
// };

// /**
//  * @description Get the device log current file and crop the last 10MB data and write into the same path
//  */
// const deviceLogCrop = async () => {
// 	try {
// 		let filePath =
// 			Platform.select({
// 				android: RNFS.DocumentDirectoryPath,
// 				ios: RNFS.DocumentDirectoryPath,
// 			}) +
// 			"/" +
// 			DEVICE_LOG_NAME +
// 			".txt";
// 		var fileSize = await RNFS.stat(filePath);
// 		const startPosition = fileSize.size - deviceLogCropSize;
// 		var last1MBContent = await RNFS.read(filePath, deviceLogCropSize, startPosition, "ascii");
// 		await RNFS.writeFile(filePath, last1MBContent, "ascii");
// 	} catch (e) {}
// };
// /**
//  * @param filePath
//  * @description device file storage size excites function
//  */
// const deviceLogFileSizeCheck = async (filePath) => {
// 	try {
// 		var fileSize = await RNFS.stat(filePath);
// 		if (fileSize.size > deviceLogCropSize) {
// 			device_log_waiting_subject.next();
// 		}
// 	} catch (e) {
// 		saveConsole(" return new Promise deviceLogFileSizeCheck , e:", e);
// 	}
// };
// /**
//  * @param console
//  * @description device sent their prints to app
//  */
// export const deviceLogStorage = async (log) => {
// 	let deviceLog =
// 		Platform.select({
// 			android: RNFS.DocumentDirectoryPath,
// 			ios: RNFS.DocumentDirectoryPath,
// 		}) +
// 		"/" +
// 		DEVICE_LOG_NAME +
// 		".txt";

// 	deviceLogFileSizeCheck(deviceLog);

// 	if (newLogPrint1 === 0) {
// 		let init =
// 			"----------------------------- New Log Started------------------------------------";
// 		RNFS.appendFile(deviceLog, "\n" + JSON.stringify(init));
// 		newLogPrint1 = newLogPrint1 + 1;
// 	}
// 	RNFS.appendFile(deviceLog, "\n" + log, "ascii");
// };

// export const retrieveDeviceLog = () => {
// 	let DeviceLogPath =
// 		Platform.select({
// 			android: "file://" + RNFS.DocumentDirectoryPath,
// 			ios: RNFS.DocumentDirectoryPath,
// 		}) +
// 		"/" +
// 		DEVICE_LOG_NAME +
// 		".txt";
// 	let option = {
// 		url: DeviceLogPath,
// 	};
// 	Share.open(option)
// 		.then((res) => {
// 			console.log("device log shared successfully", res);
// 		})
// 		.catch((err) => {
// 			console.log("device log share error", err);
// 		});
// };
