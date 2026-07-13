import EventEmitter from "react-native-eventemitter";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import {
// 	// geyser_session_store,
// 	usage_session_store,
// } from "../Analytics_Application_Config/Analtytics_Storage";
// import { manitenance_evnt, notify_events } from "../../Appanalytics/notify";
// import {
// 	Device_ID_Sync_Check,
// 	// Geyser_session_data_sync_with_server,
// 	// Socket_session_data_sync_with_server,
// 	Water_session_data_sync_with_server,
// 	// decrease_rate,
// 	// increase_rate,
// 	// profile_device_analysis,
// 	session_data_syncwith_server,
// } from "../Analytics_Application_Config/usage_Analytics";
import {
	saveConsole,
	getAllDeviceList,
	getGeyserTemp,
	setGeysertemp,
	// getLoginState,
	getdatacount,
	getreceived_data,
	setreceived_data,
	setClearReceived_data,
	setdatacount,
	setoffline_info,
	getoffline_info,
	setlastSchedule_Synced,
	getlastSchedule_Synced,
	set_analytics_sync,
	getGeyserSocketTemp,
	getGeyserWaterTemp,
	setGeyserSocketTemp,
	setGeyserWaterTemp,
	getUserDetails,
	getFactoryDefault,
	getSerialNumbers,
	queryAlaram,
	time_sync_request,
	offline_msg_info_json,
	set_current_device_status,
	APP_CONFIG,
	storage,
	apiService,
	store,
	DialogService,
} from "@packages/shared";
import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender";
import { groupBy, mergeMap, throttle } from "@react-native-community/rxjs/operators";
import { interval, Subject } from "@react-native-community/rxjs";
import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
// import { Geyser_data_availability } from "../Analytics_Application_Config/Analytics_Helper";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
import { PRODUCT_TYPE } from "../../constants";
import { singleAlert } from "../screenComponents/All_toast";
import No_Load_Component from "../Component_Layer/dialogTypes/No_Load_Component";
import { USERID } from "@repo/auth";

var infoLog = "[infonotify] ";
var Js = "Listeners.js";
var TimerId = {};
const current_time = new Date();
const analytics_index_waiting_subject = new Subject();
const result = analytics_index_waiting_subject.pipe(
	groupBy((selector) => selector.serialNo),
	mergeMap((group$) =>
		group$.pipe(throttle(() => interval(2000), { leading: false, trailing: true })),
	),
);
result.subscribe((data) => {
	offline_index_sync_wait(data);
});

export const analytics_offline_session_sync = async (data) => {
	await geyzer_session(data);
};

const TimerFunc = (incoming_data, allDevices) => {
	if (TimerId[incoming_data?.serial_no]) {
		clearTimeout(TimerId[incoming_data?.serial_no]);
		delete TimerId[incoming_data?.serial_no];
	} else {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[6] + "8",
			"Analytics step 7 : session data timer ID not created" + TimerId,
		);
	}
	TimerId[incoming_data?.serial_no] = setTimeout(() => {
		EventEmitter.emit("Analytic_Sync_Check", false, incoming_data?.serial_no);
		set_analytics_sync(false, incoming_data?.serial_no);
		// Geyser_session_data_sync_with_server(allDevices);
		// Socket_session_data_sync_with_server(allDevices);
	}, 1000);
};
export const geyzer_session = async (incoming_data) => {
	try {
		// remove login state
		const allDevices = await Promise.all(getAllDeviceList());
		// timeout loader need to stop
		set_analytics_sync(true, incoming_data?.serial_no),
			EventEmitter.emit("Analytic_Sync_Check", true, incoming_data?.serial_no);
		TimerFunc(incoming_data, allDevices);
		await session_data_storage_decider(incoming_data, allDevices);
	} catch (e) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[6] + "68",
			`Error : Error occured in data received method from the device :  ${JSON.stringify(e)}`,
		);
	}
};

const session_data_storage_decider = async (over_all_data, allDevices) => {
	if (over_all_data.msg_id == 24) {
		// await geyser_session_store(over_all_data);
	} else {
		// await usage_session_store(over_all_data);
	}
};

export const Device_power_on = async (data) => {
	saveConsole(
		LOG_TYPE[1],
		CONSOLE_MODE[6],
		MODULE_NUMBER[19] + "101",
		`Device Power ON message recieved to app from device ${JSON.stringify(data)}`,
	);

	if (data.time_resync_req) {
		var { frame } = await time_sync_request(0, data, 0);
		sendMessage(frame, data.serial_no, data?.interFace, undefined, undefined, 17, "", "");
	}
};

const getTimezoneOffsetHours = (timeZone) => {
	if (!timeZone) return null;

	const safeTimeZone = timeZone.trim().replace(/\s+/g, "_");
	const now = new Date();
	const options = { timeZone: safeTimeZone, timeZoneName: "shortOffset" };
	const formatter = new Intl.DateTimeFormat("en-US", options);
	const parts = formatter.formatToParts(now);
	const offsetPart = parts.find((p) => p.type === "timeZoneName")?.value;

	if (!offsetPart) return null;

	const match = offsetPart.match(/GMT([+-]\d{1,2})(?::(\d{2}))?/);
	if (!match) return null;

	const hours = parseInt(match[1], 10);
	const minutes = match[2] ? parseInt(match[2], 10) : 0;

	return hours * 3600 + minutes * 60;
};

export const TimeSyncStatus = async (data, forceSet = 0) => {
	saveConsole(
		LOG_TYPE[1],
		CONSOLE_MODE[6],
		MODULE_NUMBER[19] + "101",
		`TimeSyncStatus message recieved to app from device ${JSON.stringify(data)}`,
	);

	if (data) {
		if (!forceSet) {
			const allDevice = await getAllDeviceList();

			const timezone = allDevice.find((el) => el.serial_no == data.serial_no)?.timezone;

			data = { ...data, offset: getTimezoneOffsetHours(timezone) };
		}

		var { frame } = await time_sync_request(1, data, data.time_zone == 0 ? 0 : 1);
		sendMessage(frame, data.serial_no, undefined, undefined, undefined, 17);
	}
};

// export const createNotify = async (data) => {
// 	const [allDevices, notification, maintenance] = await Promise.all([
// 		getAllDeviceList(),
// 		notify_events(data),
// 		manitenance_evnt(data),
// 	]);

// 	var name = data.serial_no;
// 	allDevices?.findIndex(function (el) {
// 		if (el.serial_no == data.serial_no) {
// 			name = el.name;
// 		}
// 	});

// 	last_schedule_updated_check(data);
// 	if (notification?.length) {
// 		var final = [];
// 		notification.forEach(function (element) {
// 			var event = {};
// 			event.id = element.id;
// 			event.title = element.message;
// 			event.time = new Date();
// 			event.name = name;
// 			event.serial_no = data.serial_no;
// 			if (Object.keys(event).length == 5) {
// 				final.push(event);
// 				if (event.id == 12 || event.id == 13) {
// 					Notification_ReAckowledgement.notification_Decider(
// 						event.id,
// 						allDevices,
// 						data.serial_no,
// 						data,
// 					);
// 				}
// 			}
// 		});
// 		Notification_storage(final);
// 	}
// };

/**
 * Notification_ReAckowledge message sends to device with alert
 */
class Notification_ReAckowledge {
	constructor() {}

	notification_Decider(notify_Id, allDevices, serial_no, data) {
		let index = allDevices?.findIndex(function (el) {
			return el.serial_no == serial_no;
		});

		switch (notify_Id) {
			case 12:
				singleAlert(Globalstrings.alert, Globalstrings.flowsensor_error);
				this.notification_reAck(
					{
						parameterID: 2,
						app_id: allDevices[index]?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			case 13:
				let notify_list = data.no_load_detected;
				let switch_details = store.getState().deviceDetails_state?.panel_info[serial_no];
				let device_name = allDevices[index].name;
				for (let i = 0; i < notify_list.length; i++) {
					let switch_name = switch_details?.switches[notify_list[i] - 1]?.switch_name;
					DialogService.show({
						model: 7,
						ispopup: false,
						component: No_Load_Component,
						title: `Your ${device_name} - ${switch_name} is not plugged with any equipment. Please ensure a device is plugged in before turning it on.`,
					});
				}
				this.notification_reAck(
					{
						parameterID: 7,
						app_id: allDevices[index]?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			case 100:
				singleAlert(Globalstrings.alert, Globalstrings.hw_onoff_dsisable_autotemp);
				this.notification_reAck(
					{
						parameterID: 1,
						app_id: allDevices[index]?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			case 101:
				this.notification_reAck(
					{
						parameterID: 6,
						app_id: allDevices[index]?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			// case 102:
			// 	this.notification_reAck(
			// 		{
			// 			parameterID: 8,
			// 			app_id: allDevices[index]?.app_id,
			// 			notify_reset: 0,
			// 		},
			// 		serial_no,
			// 	);
			// 	break;

			default:
				break;
		}
	}

	async notification_reAck(params, serial_no) {
		const { frame, data, trancact } = await set_current_device_status(params);
		sendMessage(frame, serial_no, undefined, undefined, undefined, 46, trancact, data);
	}
}

export const Notification_ReAckowledgement = new Notification_ReAckowledge();

export const analytics = async (data) => {
	saveConsole(" data recieved in alnalytics data procesing", data);
	if (data.data.id == 0) {
		data.data.serial_no = data.serialNo;
		// increase_rate(data.data);
	} else if (data.data.id == 1) {
		data.data.serial_no = data.serialNo;
		// decrease_rate(data.data);
	} else if (data.data.index == 2) {
		data.data.serial_no = data.serialNo;
		// profile_device_analysis(data.data);
	}
};

// export const Notification_storage = async (data) => {
// 	var temp = await getAsyncStorage("Notifications", MODULE_NUMBER[11] + "11");
// 	temp = temp ? temp : [];
// 	if (data.length) {
// 		data.forEach(async (el) => {
// 			if (temp.length >= 30) {
// 				temp.shift();
// 				temp.push(el);
// 				await setAsyncStorage(
// 					["Notifications"],
// 					[temp],
// 					"Notification_storage " + Js,
// 					MODULE_NUMBER[11] + "12",
// 				);
// 			} else {
// 				temp.push(el);
// 				await setAsyncStorage(
// 					["Notifications"],
// 					[temp],
// 					"Notification_storage " + Js,
// 					MODULE_NUMBER[11] + "13",
// 				);
// 			}
// 		});
// 		await setAsyncStorage(
// 			["Notifications"],
// 			[temp],
// 			"Notification_storage " + Js,
// 			MODULE_NUMBER[11] + "14",
// 		);
// 		var is_notify = await getAsyncStorage("is_unread", MODULE_NUMBER[11] + "15");
// 		is_notify = is_notify ? is_notify : { notification: false, maintenance: false };
// 		is_notify.notification = true;
// 		await setAsyncStorage(
// 			["is_unread"],
// 			[is_notify],
// 			"Notification_storage " + Js,
// 			MODULE_NUMBER[11] + "16",
// 		);
// 		EventEmitter.emit("Trigger", { notification: true });
// 	}
// };

// const last_schedule_updated_check = async (data) => {
// 	if (data?.last_sched_updt_time) {
// 		let get_last_synced = await getAsyncStorage("Scheduler_last_synced");
// 		get_last_synced = get_last_synced ? get_last_synced : {};
// 		saveConsole(
// 			infoLog,
// 			"RETRIEVE THE LAST TIMESTAMP",
// 			`LOCAL STORAGE : ${JSON.stringify(get_last_synced)}`,
// 			`DEVICE TIMESTAMP : ${JSON.stringify(data)}`,
// 		);
// 		if (get_last_synced && get_last_synced[data.serial_no]) {
// 			get_last_synced[data.serial_no] != data.last_sched_updt_time
// 				? (queryschedule(data),
// 				  (get_last_synced[data.serial_no] = data.last_sched_updt_time),
// 				  setlastSchedule_Synced(get_last_synced),
// 				  setAsyncStorage(["Scheduler_last_synced"], [get_last_synced]))
// 				: saveConsole(infoLog, "BOTH TIMESTAMPS ARE SAME");
// 		} else {
// 			saveConsole(infoLog, "NO PREVIOUS SCHEDULE TIMESTAMP FOUND", get_last_synced, "");
// 			queryschedule(data);
// 			get_last_synced[data.serial_no] = data.last_sched_updt_time;
// 			setlastSchedule_Synced(get_last_synced);
// 			setAsyncStorage(["Scheduler_last_synced"], [get_last_synced]);
// 		}
// 	}
// };

const Maintenance_storage = async (data) => {
	try {
		saveConsole(infoLog, "maitenance storage", data);
		var temp = await getAsyncStorage("maintenance_event");
		temp = temp ? temp : [];
		if (data.length) {
			data.forEach(async (element) => {
				if (temp.length >= 30) {
					temp.shift();
					temp.push(element);
					temp.reverse();
					await setAsyncStorage(["maintenance_event"], [temp], "Maintenance_storage" + Js);
				} else {
					temp.push(element);
					temp.reverse();
					await setAsyncStorage(["maintenance_event"], [temp], "Maintenance_storage" + Js);
				}
			});
			var is_notify = await getAsyncStorage("is_unread");
			is_notify = is_notify ? is_notify : { notification: false, maintenance: true };
			is_notify.maintenance = true;
			await setAsyncStorage(["is_unread"], [is_notify], "Maintenance_storage" + Js);
			EventEmitter.emit("Trigger", { maintenance: true });
		}
	} catch (e) {
		saveConsole("Maintenance_storage catch error", e);
	}
};

const queryschedule = async (datas) => {
	const encode_info = await queryAlaram();
	sendMessage(
		encode_info.frame,
		datas.serial_no,
		undefined,
		undefined,
		undefined,
		"19",
		encode_info.trancact,
		encode_info.data,
	);
};

// export const Schedule_update_from_device = async (data) => {
// 	const alldevices = await getAllDeviceList();
// 	var selectedDevice = alldevices?.findIndex(function (element) {
// 		return element.serial_no === data.serial_no;
// 	});
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[12] + "47",
// 		`SCHEDULES RECEIVED FROM DEVICE: ${JSON.stringify(data)}`,
// 	);
// 	if (data.setorquery === 0) {
// 		let lastSynced = getlastSchedule_Synced();
// 		lastSynced
// 			? (await setAsyncStorage(
// 					["Scheduler_last_synced"],
// 					[lastSynced],
// 					"Schedule_update_from_device " + Js,
// 			  ),
// 			  setlastSchedule_Synced({}))
// 			: null;
// 		data.schedule = data.schedule.filter(function (element) {
// 			return (element.hh > 0 || element.mm > 0) && element.enable_disable == 1;
// 		});
// 		var scheduleTemp = await getAsyncStorage("ScheduleConfig");
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[12] + "48",
// 			`LOCAL STORAGE SCHEDULES ${JSON.stringify(scheduleTemp)}`,
// 		);
// 		scheduleTemp = scheduleTemp ? scheduleTemp : {};
// 		var scheduledata =
// 			scheduleTemp[data.serial_no]?.length > 0 ? scheduleTemp[data.serial_no] : data.schedule;

// 		scheduledata = scheduledata.filter(function (element) {
// 			return element.appid === alldevices[selectedDevice].app_id;
// 		});

// 		data.schedule.forEach(function (element) {
// 			if (element.appid !== alldevices[selectedDevice].app_id) {
// 				scheduledata.push(element);
// 			}
// 		});
// 		scheduleTemp[data.serial_no] = scheduledata;
// 		saveConsole(
// 			LOG_TYPE[1],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[12] + "49",
// 			`BEFORE SAVING THE SCHEDULES TO THE LOCAL STORAGE: ${JSON.stringify(scheduleTemp)}`,
// 		);
// 		await setAsyncStorage(
// 			["ScheduleConfig"],
// 			[scheduleTemp],
// 			"Schedule_update_from_device " + Js,
// 		);
// 		EventEmitter.emit("device_schedule_updated", { updated: true });
// 	}
// };

export const offline_index_sync = async (data) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[6] + "2",
		"RECV Serial_No:" + data.serialNo + "Analytics step : " + JSON.stringify(data),
	);
	analytics_index_waiting_subject.next(data);
};

const waterAndEnergyTimeStamp = (geyzerSocketTemp, geyzerWaterTemp, decider, serialNo) => {
	var tap_on_time;
	var heater_on_time;
	if (geyzerSocketTemp[serialNo]) {
		let last_sync_Socket = {
			...geyzerSocketTemp[serialNo][geyzerSocketTemp[serialNo].length - 1],
		};
		heater_on_time = last_sync_Socket.skt_on_time + last_sync_Socket.skt_on_off_dur;
	}
	if (geyzerWaterTemp[serialNo]) {
		let last_sync_Water = {
			...geyzerWaterTemp[serialNo][geyzerWaterTemp[serialNo].length - 1],
		};
		tap_on_time = last_sync_Water.tap_open_time + last_sync_Water.tap_on_off_dur;
	}
	switch (decider) {
		case 0:
			if (heater_on_time > tap_on_time) {
				return heater_on_time;
			} else {
				return tap_on_time;
			}
		case 1:
			return heater_on_time;
		case 2:
			return tap_on_time;
		default:
			return null;
	}
};

const socketSessionData = async (
	geyzerSocketTemp,
	geyzerWaterTemp,
	smazerproduct,
	serialNo,
) => {
	let last_synced_time_stamp;
	if (smazerproduct) {
		if (
			geyzerSocketTemp[serialNo] &&
			geyzerSocketTemp[serialNo].length &&
			geyzerWaterTemp[serialNo] &&
			geyzerWaterTemp[serialNo].length
		) {
			last_synced_time_stamp = await waterAndEnergyTimeStamp(
				geyzerSocketTemp,
				geyzerWaterTemp,
				0,
				serialNo,
			);
		} else if (geyzerSocketTemp[serialNo] && geyzerSocketTemp[serialNo].length) {
			last_synced_time_stamp = await waterAndEnergyTimeStamp(geyzerSocketTemp, {}, 1, serialNo);
		} else if (geyzerWaterTemp[serialNo] && geyzerWaterTemp[serialNo].length) {
			last_synced_time_stamp = await waterAndEnergyTimeStamp({}, geyzerWaterTemp, 2, serialNo);
		}
	} else {
		if (geyzerSocketTemp[serialNo] && geyzerSocketTemp[serialNo].length) {
			last_synced_time_stamp = await waterAndEnergyTimeStamp(geyzerSocketTemp, {}, 1, serialNo);
		}
	}
	return last_synced_time_stamp;
};

// export const last_sync_timeStamp_cal = async (serialNo) => {
// 	try {
// 		let last_synced_time_stamp = 0;
// 		let geyzerSocketTemp = {};
// 		let geyzerWaterTemp = {};

// 		if (PRODUCT_TYPE == "1") {
// 			geyzerSocketTemp = await getGeyserSocketTemp();
// 			geyzerWaterTemp = await getGeyserWaterTemp();
// 			if (geyzerSocketTemp == null) {
// 				// geyzerSocketTemp = await Geyser_data_availability(0);
// 			}
// 			if (geyzerWaterTemp == null) {
// 				// geyzerWaterTemp = await Geyser_data_availability(1);
// 			}
// 		} else if (PRODUCT_TYPE == "5") {
// 			const associative_devices = await getAllDeviceList();
// 			const device = associative_devices.find((item) => item.serial_no === serialNo);
// 			const device_Id = device?.device_Id;
// 			if (device_Id) {
// 				// const user_Id = getUserDetails()?.user_id;
// 				const user_Id = await storage.getItem(USERID);
// 				let shareScreenInfo = store.getState().user_state.shareScreen;
// 				let isSharedScreen = shareScreenInfo?.isSharedScreen;
// 				let last_time_sync_data = isSharedScreen
// 					? {
// 							shared: true,
// 							assignedFrom: shareScreenInfo?.user_id,
// 							user_id: user_Id,
// 					  }
// 					: {
// 							shared: false,
// 							user_id: user_Id,
// 					  };
// 				// const payload = {
// 				// 	method: "post",
// 				// 	baseUrl: APP_CONFIG.BASEURL1,
// 				// 	url: "latest_timestamp",
// 				// 	data: last_time_sync_data,
// 				// };
// 				// let api_response = await apiService(payload);
// 				let api_response = await getSerialNumbers(last_time_sync_data);

// 				// if (api_response?.status === 200) {
// 				let response = api_response?.latest || [];

// 				const responseDeviceIds = response.map((item) => item._id);

// 				if (responseDeviceIds.includes(device_Id)) {
// 					const matched = response.find((r) => r._id === device_Id);

// 					if (matched) {
// 						saveConsole("last_synced_time_stamp", matched, "", "", "");
// 						return matched?.latest_swt_on_time + matched?.latest_swt_on_off_dur;
// 					}
// 				}
// 				// }
// 			} else {
// 				return 0;
// 			}
// 		} else {
// 			geyzerSocketTemp = await getGeyserSocketTemp();
// 			if (geyzerSocketTemp == null) {
// 				// geyzerSocketTemp = await Geyser_data_availability(0);
// 			}
// 		}
// 		if (
// 			(geyzerSocketTemp[serialNo] && geyzerSocketTemp[serialNo].length) ||
// 			(geyzerWaterTemp[serialNo] && geyzerWaterTemp[serialNo].length)
// 		) {
// 			last_synced_time_stamp = await socketSessionData(
// 				geyzerSocketTemp,
// 				geyzerWaterTemp,
// 				PRODUCT_TYPE == "1",
// 				serialNo,
// 			);
// 		} else {
// 			last_synced_time_stamp = 0;
// 		}
// 		saveConsole("last_synced_time_stamp", last_synced_time_stamp);
// 		return last_synced_time_stamp;
// 	} catch (e) {
// 		saveConsole(
// 			LOG_TYPE[2],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[6] + "67",
// 			`Error : Error in cumulating duration and energy used 4 : ${JSON.stringify(e)}`,
// 		);
// 	}
// };
// export const offline_index_sync_wait = async (data1) => {
// 	try {
// 		// remove unwanted loginState usage
// 		const allDevices = await Promise.all(
// 			// getLoginState(),
// 			getAllDeviceList(),
// 		);
// 		var index = allDevices?.findIndex(function (element) {
// 			return element.serial_no === data1.serialNo;
// 		});
// 		if (index != -1) {
// 			var final_last_synced_time_stamp = await last_sync_timeStamp_cal(data1.serialNo);
// 			saveConsole(
// 				"final_last_synced_time_stamp======================>",
// 				final_last_synced_time_stamp,
// 			);
// 			var { data, frame, trancact } = await offline_msg_info_json(
// 				final_last_synced_time_stamp,
// 				data1?.instantUpdate ? 1 : 0,
// 			);
// 			sendMessage(
// 				frame,
// 				allDevices[index].serial_no,
// 				undefined,
// 				undefined,
// 				undefined,
// 				26,
// 				trancact,
// 				data,
// 			);
// 		}
// 	} catch (e) {
// 		saveConsole(
// 			LOG_TYPE[2],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[6] + "66",
// 			`Error : Error sending the last session time stamp :  ${JSON.stringify(e)}`,
// 		);
// 	}
// };

// export const offline_index_remove = async (serial_no) => {
// 	//  saveConsole("offline index remove called while remove device", serial_no);
// 	saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[19] + "78", `Data : ${serial_no}`);

// 	try {
// 		var geyzerSocketTemp = await Geyser_data_availability(0);

// 		var periodic_data = await getAsyncStorage(
// 			"periodic_Compute_storage",
// 			MODULE_NUMBER[19] + "89",
// 		);
// 		periodic_data = periodic_data ? periodic_data : {};
// 		var temperature_data = await getAsyncStorage(
// 			"temperature_Compute_storage",
// 			MODULE_NUMBER[19] + "90",
// 		);
// 		temperature_data = temperature_data ? temperature_data : {};
// 		var Device_data = await getAsyncStorage(
// 			"Device_Info_Compute_storage",
// 			MODULE_NUMBER[19] + "91",
// 		);
// 		Device_data = Device_data ? Device_data : {};
// 		var Device_Disconnect = await getAsyncStorage(
// 			"Device_app_disconnect_Compute_storage",
// 			MODULE_NUMBER[19] + "92",
// 		);
// 		Device_Disconnect = Device_Disconnect ? Device_Disconnect : {};
// 		if (periodic_data && periodic_data[serial_no]) {
// 			delete periodic_data[serial_no];
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[19] + "79",
// 				`Data : ${JSON.stringify(periodic_data)}`,
// 			);
// 			await setAsyncStorage(
// 				["periodic_Compute_storage"],
// 				[periodic_data],
// 				"periodic_data " + Js,
// 				MODULE_NUMBER[19] + "80",
// 			);
// 		}
// 		if (temperature_data && temperature_data[serial_no]) {
// 			delete temperature_data[serial_no];
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[19] + "81",
// 				`Data : ${JSON.stringify(temperature_data)}`,
// 			);
// 			// setGeyserSocketTemp(geyzerSocketTemp);
// 			await setAsyncStorage(
// 				["temperature_Compute_storage"],
// 				[temperature_data],
// 				"temperature_data " + Js,
// 				MODULE_NUMBER[19] + "82",
// 			);
// 		}
// 		if (Device_data && Device_data[serial_no]) {
// 			delete Device_data[serial_no];
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[19] + "83",
// 				`Data : ${JSON.stringify(Device_data)}`,
// 			);
// 			// setGeyserSocketTemp(geyzerSocketTemp);
// 			await setAsyncStorage(
// 				["Device_Info_Compute_storage"],
// 				[Device_data],
// 				"Device_data " + Js,
// 				MODULE_NUMBER[19] + "84",
// 			);
// 		}
// 		if (Device_Disconnect && Device_Disconnect[serial_no]) {
// 			delete Device_Disconnect[serial_no];
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[19] + "85",
// 				`Data : ${JSON.stringify(Device_Disconnect)}`,
// 			);
// 			await setAsyncStorage(
// 				["Device_app_disconnect_Compute_storage"],
// 				[Device_Disconnect],
// 				"Device_Disconnect " + Js,
// 				MODULE_NUMBER[19] + "86",
// 			);
// 		}
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[6] + "58",
// 			`Data : ${JSON.stringify(geyzerSocketTemp)}`,
// 		);
// 		if (geyzerSocketTemp) {
// 			delete geyzerSocketTemp[serial_no];
// 			//  saveConsole(" After entering into geyzerSocketTemp ====>", geyzerSocketTemp);
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[6] + "59",
// 				`Data : ${JSON.stringify(geyzerSocketTemp)}`,
// 			);
// 			await setAsyncStorage(
// 				["GeyzerSocketData"],
// 				[geyzerSocketTemp],
// 				"offline_index_remove " + Js,
// 				MODULE_NUMBER[6] + "60",
// 			);
// 			await setGeyserSocketTemp(geyzerSocketTemp);
// 		}

// 		if (PRODUCT_TYPE == 1) {
// 			let geyzerWaterTemp = await Geyser_data_availability(1);
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[6] + "70",
// 				`Data : Smazer Data Clearance ${JSON.stringify(geyzerWaterTemp)}`,
// 			);

// 			if (geyzerWaterTemp) {
// 				delete geyzerWaterTemp[serial_no];
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[6] + "71",
// 					`Data : ${JSON.stringify(geyzerWaterTemp)}`,
// 				);
// 				await setAsyncStorage(
// 					["GeyzerWaterData"],
// 					[geyzerSocketTemp],
// 					"offline_index_remove " + Js,
// 					MODULE_NUMBER[6] + "72",
// 				);
// 				await setGeyserWaterTemp(geyzerSocketTemp);
// 			}
// 		}
// 	} catch (error) {
// 		saveConsole(LOG_TYPE[2], CONSOLE_MODE[6], MODULE_NUMBER[6] + "61", `Data :${error}`);
// 		// saveConsole(
// 		//  "listeners.js, offline_index_remove func ==>, index and geyser data not removed in local",
// 		//  error
// 		// );
// 	}
// };

// export const offline_index_remove = async device_id => {
//   saveConsole('offline index remove called while remove device', device_id);
//   try {
//     // var offline_info_json = getoffline_info();
//     // offline_info_json == null
//     //   ? ((offline_info_json = await getAsyncStorage('offline_info_json')),
//     //     (offline_info_json = offline_info_json ? offline_info_json : {}))
//     //   : null;
//     // saveConsole(
//     //   'listeners.js offline_index_remove func====>, offline_info_json ',
//     //   offline_info_json,
//     // );
//     // if (offline_info_json[device_id]) {
//     //   saveConsole(
//     //     'offline anlytics before index was removed',
//     //     offline_info_json[device_id],
//     //   );
//     //   offline_info_json[device_id] = null;
//     //   saveConsole(
//     //     'offline anlytics after index was removed',
//     //     offline_info_json[device_id],
//     //     'overall index',
//     //     offline_info_json,
//     //   );
//     //   setoffline_info(offline_info_json);
//     //   await setAsyncStorage(
//     //     ['offline_info_json'],
//     //     [offline_info_json],
//     //     'offline_index_remove',
//     //     Js,
//     //   );
//     // }
//     const loginState = await getLoginState();
//     const token = loginState.userToken == '' ? true : false;
//     saveConsole('token finding=========>', token)
//     var geyzertemp = await getGeyserTemp();
//     saveConsole('getting pojo data ============>', geyzertemp)
//     geyzertemp = geyzertemp
//       ? (geyzertemp = token
//           ? await getAsyncStorage('GuestGeyzerData')
//           : await getAsyncStorage('Geyzerdata'))
//       : null;
//     saveConsole(
//       'listeners.js offline_index_remove func====>, geyzertemp ',
//       geyzertemp,
//     );

//     if (geyzertemp) {
//       saveConsole('anlaytics stored before data removed', geyzertemp);
//       geyzertemp = geyzertemp ? geyzertemp : {};
//       geyzertemp[device_id] = null;
//       saveConsole(
//         'anlaytics stored after data removed============>',
//         geyzertemp[device_id],
//         'overall data-->',
//         geyzertemp,
//       );
//       setGeysertemp(geyzertemp);
//       token
//         ? await setAsyncStorage(
//             ['GuestGeyzerData'],
//             [geyzertemp],
//             'offline_index_remove ' + Js,
//           )
//         : await setAsyncStorage(
//             ['Geyzerdata'],
//             [geyzertemp],
//             'offline_index_remove ' + Js,
//           );
//     }
//   } catch (error) {
//     saveConsole(
//       'listeners.js, offline_index_remove func ==>, index and geyser data not removed in local',
//       error,
//     );
//   }
// };
// export const offline_index_remove = async device_id => {
//   saveConsole('offline index remove called while remove device', device_id);
//   try {
//     var offline_info_json = getoffline_info();
//     offline_info_json == null
//       ? ((offline_info_json = await getAsyncStorage('offline_info_json')),
//         (offline_info_json = offline_info_json ? offline_info_json : {}))
//       : null;
//     saveConsole(
//       'listeners.js offline_index_remove func====>, offline_info_json ',
//       offline_info_json,
//     );
//     if (offline_info_json[device_id]) {
//       saveConsole(
//         'offline anlytics before index was removed',
//         offline_info_json[device_id],
//       );
//       offline_info_json[device_id] = null;
//       saveConsole(
//         'offline anlytics after index was removed',
//         offline_info_json[device_id],
//         'overall index',
//         offline_info_json,
//       );
//       setoffline_info(offline_info_json);
//       await setAsyncStorage(
//         ['offline_info_json'],
//         [offline_info_json],
//         'offline_index_remove',
//         Js,
//       );
//     }
//     const loginState = await getLoginState();
//     const token = loginState.userToken == '' ? true : false;
//     var geyzertemp = await getGeyserTemp();
//     geyzertemp = geyzertemp
//       ? (geyzertemp = token
//           ? await getAsyncStorage('GuestGeyzerData')
//           : await getAsyncStorage('Geyzerdata'))
//       : null;
//     saveConsole(
//       'listeners.js offline_index_remove func====>, geyzertemp ',
//       geyzertemp,
//     );

//     if (geyzertemp) {
//       saveConsole('anlaytics stored before data removed', geyzertemp);
//       geyzertemp = geyzertemp ? geyzertemp : {};
//       geyzertemp[device_id] = null;
//       saveConsole(
//         'anlaytics stored after data removed',
//         geyzertemp[device_id],
//         'overall data-->',
//         geyzertemp,
//       );
//       setGeysertemp(geyzertemp);
//       token
//         ? await setAsyncStorage(
//             ['GuestGeyzerData'],
//             [geyzertemp],
//             'offline_index_remove ' + Js,
//           )
//         : await setAsyncStorage(
//             ['Geyzerdata'],
//             [geyzertemp],
//             'offline_index_remove ' + Js,
//           );
//     }
//   } catch (error) {
//     saveConsole(
//       'listeners.js, offline_index_remove func ==>, index and geyser data not removed in local',
//       error,
//     );
//   }
// };

export const removeall_schedules = async (loginState, serial_no) => {
	try {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "50",
			`Data1: ${JSON.stringify(serial_no)}`,
		);
		// saveConsole("remove all schedules", loginState, serial_no);
		var scheduleconfig = await getAsyncStorage("ScheduleConfig");
		scheduleconfig = scheduleconfig ? scheduleconfig : {};
		var get_last_synced = await getAsyncStorage("Scheduler_last_synced");
		get_last_synced = get_last_synced ? get_last_synced : {};
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "51",
			`Data: ${JSON.stringify(get_last_synced)}`,
		);
		// saveConsole("removeall_schedules || get_last_synced", get_last_synced);
		if (get_last_synced && get_last_synced[serial_no]) {
			delete get_last_synced[serial_no],
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[12] + "52",
					`Data: ${JSON.stringify(get_last_synced)}`,
				);
			// saveConsole("removeall_schedules || get_last_synced in if condition", get_last_synced);
			await setAsyncStorage(
				["Scheduler_last_synced"],
				[get_last_synced],
				"removeall_schedules " + Js,
			);
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "53",
				`Data: ${JSON.stringify(get_last_synced)}`,
			);
			//  saveConsole("removeall_schedules || get_last_synced in else condition", get_last_synced);
		}
		if (scheduleconfig && scheduleconfig[serial_no]) {
			scheduleconfig[serial_no] = [];
			await setAsyncStorage(["ScheduleConfig"], [scheduleconfig], "removeall_schedules " + Js);
		}
	} catch (e) {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "54",
			`Data: ${JSON.stringify(e)}`,
		);
	}
};

export const removeNotificationData = async (serial_no) => {
	var localtemp = await getAsyncStorage("Notifications");
	localtemp = localtemp ? localtemp : [];
	var bithandling = await getAsyncStorage("bithandling");
	bithandling = bithandling ? bithandling : {};
	var maintanence_data = await getAsyncStorage("maintenance_event");
	maintanence_data = maintanence_data ? maintanence_data : {};
	var precisionChange = await getAsyncStorage("PrecisionState");
	precisionChange = precisionChange ? precisionChange : false;
	setAsyncStorage(
		["PrecisionState"],
		[precisionChange],
		"precisionChange(PrecisionState) listeners.js",
	);
	if (bithandling[serial_no]) {
		saveConsole("file: Listeners.js:577 , removeNotificationData , bithandling:", bithandling);
		delete bithandling[serial_no];
		// await AsyncStorage.setItem("bithandling", JSON.stringify(bithandling));
		setAsyncStorage(
			["bithandling"],
			[bithandling],
			"removeNotificationData(bithandling) listeners.js",
		);
	} else {
		saveConsole("file: Listeners.js:581 , removeNotificationData , bithandling:", bithandling);
	}
	// var temp = [...localtemp]
	if (localtemp.length) {
		saveConsole(
			"file: Listeners.js:589 , removeNotificationData , localtemp: if",
			localtemp.length,
		);
		var temp = localtemp.filter((ele, index) => ele.serial_no != serial_no);
		saveConsole("file: Listeners.js:588 , removeNotificationData , temp:", temp);
		// await AsyncStorage.setItem("Notifications", JSON.stringify(temp));
		setAsyncStorage(["Notifications"], [temp], "removeNotificationData(temp) listeners.js");
	} else {
		saveConsole(
			"file: Listeners.js:596 , removeNotificationData , localtemp: else",
			localtemp.length,
		);
	}
	saveConsole(
		"file: Listeners.js:676 , remove maintanence_data , maintanence_data: if",
		maintanence_data,
	);
	if (maintanence_data.length) {
		var temp = maintanence_data.filter((ele, index) => {
			return ele.serial_no != serial_no;
		});
		await setAsyncStorage(
			["maintenance_event"],
			[temp],
			"removeNotificationData(maintanence_data)" + Js,
		);
	} else {
		saveConsole(
			"file: Listeners.js:690 , remove maintanence_data , localtemp: else",
			maintanence_data.length,
		);
	}
};
