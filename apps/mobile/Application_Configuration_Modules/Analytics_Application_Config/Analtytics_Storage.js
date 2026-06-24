// import { groupBy, mergeMap, throttle } from "@react-native-community/rxjs/operators";
// import { interval, Subject } from "@react-native-community/rxjs";

// import // Geyser_data_availability,
// // Geyser_Session_Preparation,
// // Socket_Session_Preparation,
// "./Analytics_Helper";
// import {
// 	getAllDeviceList,
// 	getGeyserSocketTemp,
// 	getGeyserTemp,
// 	getGeyserWaterTemp,
// 	getLoginState,
// 	setGeyserSocketTemp,
// 	setGeyserWaterTemp,
// 	setGeysertemp,
// 	set_analytics_sync,
// 	saveConsole,
// } from "@packages/shared";
// import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
// import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender";
// // import { Geyser_session_data_sync_with_server } from "./usage_Analytics";
// import EventEmitter from "react-native-eventemitter";
// import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
// var Js = "Analyticalstorage.js";
// var TimerId = {};
// const analytics_index_waiting_subject = new Subject();
// const result = analytics_index_waiting_subject.pipe(
// 	groupBy((selector) => selector.serialNo),
// 	mergeMap((group$) =>
// 		group$.pipe(throttle(() => interval(2000), { leading: false, trailing: true })),
// 	),
// );

// /**
//  *
//  * @param {*} data Socket session data
//  * @description Function used to store the data in async storage
//  * @returns
//  */
// export const geyser_session_store = async (data) => {
// 	try {
// 		const current = Math.round(new Date().getTime() / 1000);
// 		var geyser_temp;

// 		var new_record = await Socket_Session_Preparation(data);
// 		geyser_temp = await getGeyserSocketTemp();
// 		if (geyser_temp == null) {
// 			// geyser_temp = await Geyser_data_availability(0);
// 		}
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[6] + "13",
// 			"Analytics step 11 : Received serial number data fetching from the application local storage" +
// 				JSON.stringify(geyser_temp) +
// 				"Data[serial_no]" +
// 				JSON.stringify(geyser_temp[data.serial_no]) +
// 				"Session Data" +
// 				JSON.stringify(data),
// 		);
// 		if (data.serial_no && geyser_temp[data.serial_no]) {
// 			geyser_temp[data.serial_no] = geyser_temp[data.serial_no].filter(function (element) {
// 				return element.skt_on_time > current - 2629743;
// 			});
// 			let isRepeat = geyser_temp[data.serial_no]?.findIndex(
// 				(ele) => ele.skt_on_time == data.data.relay_start_time,
// 			);
// 			if (isRepeat == -1) {
// 				geyser_temp[data.serial_no].push(new_record);
// 				// await setAsyncStorage(
// 				//   ["GeyzerSocketData"],
// 				//   [geyser_temp],
// 				//   "geyser_session_store " + Js,
// 				//   MODULE_NUMBER[6] + "40"
// 				// );
// 				await setGeyserSocketTemp(geyser_temp);
// 			} else {
// 				saveConsole(
// 					LOG_TYPE[1],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[6] + "16",
// 					"Serial_NO:" +
// 						data.serial_no +
// 						"Analytics step 13 : Newly recieved session was duplicate, so application dropped" +
// 						data +
// 						"isRepeat" +
// 						isRepeat,
// 				);
// 			}
// 			// return geyser_temp;
// 		} else {
// 			geyser_temp[data.serial_no] = [];
// 			geyser_temp[data.serial_no].push(new_record);
// 			// await setAsyncStorage(
// 			//   ["GeyzerSocketData"],
// 			//   [geyser_temp],
// 			//   "geyser_session_store " + Js,
// 			//   MODULE_NUMBER[6] + "41"
// 			// );
// 			await setGeyserSocketTemp(geyser_temp);
// 			// return geyser_temp;
// 		}
// 	} catch (e) {
// 		saveConsole(
// 			LOG_TYPE[2],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[6] + "42",
// 			"Error : Error ocurred in the socket session data storage" + JSON.stringify(e),
// 		);
// 	}
// };
// export const usage_session_store = async (data) => {
// 	try {
// 		const current = Math.round(new Date().getTime() / 1000);
// 		// var new_record = await Geyser_Session_Preparation(data);
// 		var new_record = "";
// 		var geyzerWaterTemp = await getGeyserWaterTemp();
// 		if (geyzerWaterTemp == null) {
// 			// geyzerWaterTemp = await Geyser_data_availability(1);
// 		}
// 		// sync with patchaiappan about the below code
// 		data.data.relay_start_time =
// 			data.data.relay_start_time > 0
// 				? data.data.relay_start_time
// 				: data.data.tap_open_time > 0
// 				? data.data.tap_open_time
// 				: data.data.relay_start_time;
// 		if (data.serial_no && geyzerWaterTemp[data.serial_no]) {
// 			geyzerWaterTemp[data.serial_no] = geyzerWaterTemp[data.serial_no].filter(function (
// 				element,
// 			) {
// 				return element.tap_open_time > current - 2629743;
// 			});
// 			let isRepeat = geyzerWaterTemp[data.serial_no]?.findIndex(
// 				(ele) => ele.tap_open_time == data.data.tap_open_time,
// 			);
// 			if (isRepeat == -1) {
// 				geyzerWaterTemp[data.serial_no].push(new_record);
// 				// await setAsyncStorage(
// 				//   ["GeyzerWaterData"],
// 				//   [geyzerWaterTemp],
// 				//   "geyser_session_store " + Js
// 				// );
// 				await setGeyserWaterTemp(geyzerWaterTemp);
// 			} else {
// 				saveConsole(
// 					LOG_TYPE[1],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[6] + "78",
// 					"Analytics step 17 : Newly received session data stored to application storag" +
// 						JSON.stringify(isRepeat),
// 				);
// 			}
// 			// return geyzerWaterTemp;
// 		} else {
// 			geyzerWaterTemp[data.serial_no] = [];
// 			geyzerWaterTemp[data.serial_no].push(new_record);
// 			// await setAsyncStorage(
// 			//   ["GeyzerWaterData"],
// 			//   [geyzerWaterTemp],
// 			//   "usage_session_store " + Js
// 			// );
// 			await setGeyserWaterTemp(geyzerWaterTemp);
// 			// return geyzerWaterTemp;
// 		}
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[6] + "77",
// 			"Analytics step 18 : Newly received session data stored to application storage" +
// 				JSON.stringify(geyzerWaterTemp) +
// 				JSON.stringify(data),
// 		);
// 	} catch (e) {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[6] + "80",
// 			"Error:" + JSON.stringify(e),
// 		);
// 	}
// };

// export const energy_saved_wasted = async (data, initial) => {
// 	try {
// 		const current = Math.round(new Date().getTime() / 1000);
// 		var loginState = await getLoginState();
// 		var geyzertemp = getGeyserTemp();
// 		const token = loginState.userToken == "" ? true : false;
// 		if (geyzertemp == null) {
// 			geyzertemp = token
// 				? await getAsyncStorage("GuestGeyzerData")
// 				: await getAsyncStorage("Geyzerdata");
// 			geyzertemp = geyzertemp ? geyzertemp : {};
// 			setGeysertemp(geyzertemp);
// 		}
// 		if (geyzertemp && geyzertemp[data.serial_no]) {
// 			initial = {
// 				power_consumption: {
// 					energy_used: null,
// 					heater_on_time: current,
// 					heater_duration: null,
// 				},
// 				water_consumption: {
// 					water_used: null,
// 					tap_on_time: null,
// 					water_duration: null,
// 				},
// 				energy_wasted: data.energy_saved ? data.energy_saved : 0,
// 				energy_saved: data.energy_wasted ? data.energy_wasted : 0,
// 				app_id: data.app_id,
// 				serial_number: data.serial_no,
// 				date: locale_date(current),
// 			};
// 			geyzertemp[data.serial_no].push(initial);
// 			token
// 				? await setAsyncStorage(["GuestGeyzerData"], [geyzertemp], "energy_saved_wasted " + Js)
// 				: await setAsyncStorage(["Geyzerdata"], [geyzertemp], "energy_saved_wasted " + Js);
// 			setGeysertemp(geyzertemp);
// 		}
// 	} catch (e) {
// 		saveConsole("infolog", "analyticsstorage", "energysaved error");
// 	}
// };
