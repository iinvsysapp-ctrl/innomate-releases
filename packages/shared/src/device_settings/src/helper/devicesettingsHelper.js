// // import {
// // 	auto_OnOff_Temperature,
// // 	let_quiet_mode,
// // 	deviceFactoryReset,
// // 	Energy_Configuration_Feature,
// // 	Energy_driver_Config_Data,
// // 	saveConsole,
// // 	Globalstrings,
// // 	toastShowONOFF,
// // 	storage,
// // 	// getSwitchesDetails_Temp,
// // 	updateDeviceSettings,
// // } from "@packages/shared";
// // import {
// // 	getAllDeviceList,
// // 	getRouterConnectionStatus,
// // 	getRouterdetails,
// // 	getTransaction,
// // 	getTransaction_info,
// // 	setGeyserSocketTemp,
// // 	setIsModifyRouter,
// // 	setRouterdetails,
// // 	setSelectedDeviceinPojo,
// // 	setTransaction_info,
// // 	store,
// // } from "@packages/shared";

// import {
// 	findIndexConfig,
// 	getAllDeviceList,
// 	getSwitchesDetails_Temp,
// 	saveConsole,
// 	store,
// 	time_sync_request,
// 	// updateDeviceSettings,
// } from "@packages/shared";

import { findIndexConfig } from "../../../commonService/helper/common_helper";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../../../commonService/commonConfiguration/commonConstants";
import { sendSocketIOMessage } from "../../../commonService/messageTransfer/sendSocketIOMessage";
import { updateDeviceSettings } from "../../../commonService/redux/slice/settings_slice";
import {
	getAllDeviceList,
	getoffline_buffer_api,
	getSwitchesDetails_Temp,
	getTransaction,
	getTransaction_info,
	setAuthStatus,
	setoffline_buffer_api,
	setTransaction_info,
} from "../../../commonService/commonPojo/common_pojo";

import { saveConsole } from "../../../commonService/applicationLog/console";
import {
	app_id_encode,
	auto_OnOff_Temperature,
	deviceFactoryReset,
	Energy_Configuration_Feature,
	Energy_driver_Config_Data,
	let_quiet_mode,
	time_sync_request,
} from "../../../commonService/helper/functionJson";
// import { sendSocketIOMessage } from "../../../commonService/messageTransfer/sendSocketIOMessage";
import { Globalstrings } from "../../../commonService/languageConfig/languageConfig";
import { toastShowONOFF } from "../../../commonService/toast/All_Toast";
// import { storage } from "../../../commonService/storage/storage";
// import { updateDeviceSettings } from "../../../commonService/redux/slice/settings_slice";
// import { getSwitchesDetails_Temp } from "../../../commonService/commonPojo/common_pojo";
// import {
// 	auto_OnOff_Temperature,
// 	let_quiet_mode,
// 	deviceFactoryReset,
// 	Energy_Configuration_Feature,
// 	Energy_driver_Config_Data,
// 	time_sync_request,
// } from "../../../commonService/helper/functionJson";

// import {
// 	getAllDeviceList,
// 	getRouterConnectionStatus,
// 	getRouterdetails,
// 	getTransaction,
// 	getTransaction_info,
// 	setGeyserSocketTemp,
// 	setIsModifyRouter,
// 	setRouterdetails,
// 	setSelectedDeviceinPojo,
// 	setTransaction_info,
// } from "../../../commonService/commonPojo/common_pojo";

// import {
// 	CONSOLE_MODE,
// 	Energy_Saving_Config,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// 	PRODUCT_TYPE,
// } from "../../../commonService/commonConfiguration/commonConstants";
import { apiService, appEventEmitter, setAsyncStorage, store } from "../../../commonService";
import { useDispatch, useSelector } from "react-redux";
import RetrySocketMsg_Timer from "../../../commonService/communicationModule/helper/communicationRetryHelper";
// import DialogService from "../../../../../../apps/mobile/Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
// import { EventEmitter } from "node:stream";

// import { sendMessage } from "../../../../../../apps/mobile/Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";

var transactionID = null;
let remove_device_MultiCall = true;
let factory_params = {};
let remove_device_var;

const RedirectButtonFunc = async (updatedData, serial_no) => {
	let associative_devices = getAllDeviceList();
	let selectedDeviceIndex = findIndexConfig(associative_devices, serial_no);
	let deviceIDLocal = associative_devices[selectedDeviceIndex]?.serial_no;

	let selectedDevice = associative_devices?.[selectedDeviceIndex]?.serial_no;

	// const dispatch = store.dispatch;
	const dispatch = useDispatch();

	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[8] + "15",
		`Data: ${JSON.stringify(updatedData)}`,
	);

	const { Key, updatedValue } = updatedData;

	switch (Key) {
		// ─────────────────────────────
		case "AutoONtemperature": {
			const modifyData = {
				auto_onoff_enable: updatedValue?.toggleValue,
				high_temp_thrs: updatedValue?.InputValue,
				low_temp_thrs: updatedValue?.InputValue1,
			};

			// ✅ Redux update
			store.dispatch(
				updateDeviceSettings({
					serial_no: deviceIDLocal,
					settings: modifyData,
				}),
			);

			let data = {
				high_temp_thrs: Number(updatedValue?.InputValue),
				auto_onoff_enable: updatedValue?.toggleValue,
				sch_ovr_auto_onoff: associative_devices[selectedDeviceIndex]?.sch_ovr_auto_onoff,
				low_temp_thrs: Number(updatedValue?.InputValue1),
				setorquery: 1,
			};

			const { frame } = await auto_OnOff_Temperature(data);

			sendSocketIOMessage(frame, deviceIDLocal, undefined, undefined, undefined, 48, "", "");

			updatedValue?.toggleValue
				? toastShowONOFF(Globalstrings.autoOnTemperatureUpdateSuccessfully)
				: toastShowONOFF(Globalstrings.autoPowerOnfeatureDisabled);

			break;
		}

		// ─────────────────────────────
		case "heatingDurationOn": {
			const modifyData = {
				heating_dur_usg_limit: updatedValue?.duration_Value,
				infinityOn_Toggle: updatedValue?.infinity_Toggle_Value,
			};

			store.dispatch(
				updateDeviceSettings({
					serial_no: deviceIDLocal,
					settings: modifyData,
				}),
			);

			toastShowONOFF(Globalstrings.HearingDurationDataUpdatedLocally);
			break;
		}

		// ─────────────────────────────
		case "heatingDurationOff": {
			const modifyData = {
				inverse_schedule_dur: updatedValue?.duration_Value,
				infinityOn_Toggle: updatedValue?.infinity_Toggle_Value,
			};

			store.dispatch(
				updateDeviceSettings({
					serial_no: deviceIDLocal,
					settings: modifyData,
				}),
			);

			toastShowONOFF(Globalstrings.HearingDurationDataUpdatedLocally);
			break;
		}

		// ─────────────────────────────
		case "lowVoltageConfig": {
			const modifyData = {
				enable_low_volt: updatedValue?.toggleValue,
				low_volt_thrs: updatedValue?.InputValue,
			};

			store.dispatch(
				updateDeviceSettings({
					serial_no: deviceIDLocal,
					settings: modifyData,
				}),
			);

			let data = {
				low_volt_thrs: updatedValue?.InputValue,
				high_volt_thrsh: associative_devices[selectedDeviceIndex]?.high_volt_thrsh,
				enable_low_volt: Number(updatedValue?.toggleValue),
				enable_high_volt: Number(associative_devices[selectedDeviceIndex]?.enable_high_volt),
			};

			const { frame, trancact, data: payload } = await Energy_driver_Config_Data(data);

			sendSocketIOMessage(
				frame,
				deviceIDLocal,
				undefined,
				undefined,
				undefined,
				61,
				trancact,
				payload,
			);

			updatedValue?.toggleValue
				? toastShowONOFF(Globalstrings.lowVoltageEnableToast)
				: toastShowONOFF(Globalstrings.lowVoltageDisableToast);

			break;
		}

		// ─────────────────────────────
		case "highVoltageConfig": {
			const modifyData = {
				enable_high_volt: updatedValue?.toggleValue,
				high_volt_thrsh: updatedValue?.InputValue,
			};

			store.dispatch(
				updateDeviceSettings({
					serial_no: deviceIDLocal,
					settings: modifyData,
				}),
			);

			let data = {
				low_volt_thrs: associative_devices[selectedDeviceIndex]?.low_volt_thrs,
				high_volt_thrsh: updatedValue?.InputValue,
				enable_low_volt: Number(associative_devices[selectedDeviceIndex]?.enable_low_volt),
				enable_high_volt: Number(updatedValue?.toggleValue),
			};

			const { frame } = await Energy_driver_Config_Data(data);

			sendSocketIOMessage(frame, deviceIDLocal, undefined, undefined, undefined, 61);

			updatedValue?.toggleValue
				? toastShowONOFF(Globalstrings.highVoltageEnableToast)
				: toastShowONOFF(Globalstrings.highVoltageDisableToast);

			break;
		}

		// ─────────────────────────────
		case "Energy_Saving": {
			let final_update_Value;

			if (updatedValue == 0) final_update_Value = Energy_Saving_Config.E_Default;
			else if (updatedValue == 1) final_update_Value = Energy_Saving_Config.E_Mode1;
			else if (updatedValue == 2) final_update_Value = Energy_Saving_Config.E_Mode2;
			else if (updatedValue == 3) final_update_Value = Energy_Saving_Config.E_Mode3;

			const modifyData = {
				energy_config_mode: final_update_Value?.energy_config_mode,
			};

			store.dispatch(
				updateDeviceSettings({
					serial_no: selectedDevice,
					settings: modifyData,
				}),
			);

			let data = {
				serial_no: selectedDevice,
				...final_update_Value,
			};

			const { frame } = await Energy_Configuration_Feature(data);

			sendSocketIOMessage(frame, deviceIDLocal, undefined, undefined, undefined, 69);

			toastShowONOFF(Globalstrings.Energysaving_toast);

			break;
		}

		default:
	}
};

// const factoryResetAlert = async (
// 	allDevices,
// 	deviceIndex,
// 	deviceIDLocal,
// 	associative_devices,
// 	selectedDeviceIndex,
// 	removeDevice,
// 	removeDeviceData,
// 	navigation,
// ) => {
// 	sendFactoryResetData(
// 		allDevices,
// 		deviceIndex,
// 		deviceIDLocal,
// 		associative_devices,
// 		selectedDeviceIndex,
// 		removeDevice,
// 		removeDeviceData,
// 		navigation,
// 	);
// };

// let factory_params = {};

// const sendFactoryResetData = async (
// 	allDevices,
// 	deviceIndex,
// 	deviceIDLocal,
// 	associative_devices,
// 	selectedDeviceIndex,
// 	removeDevice,
// 	removeDeviceData,
// 	navigation,
// 	callback = () => {},
// ) => {
// 	const connectivity =
// 		store.getState().deviceStatus_state.connection[allDevices[deviceIndex]?.serial_no]
// 			?.connection;

// 	if (allDevices[deviceIndex]?.is_admin === true || PRODUCT_TYPE == 5) {
// 		if (connectivity == true) {
// 			var { frame } = await deviceFactoryReset();
// 			transactionID = getTransaction();

// 			factory_params = {
// 				allDevices: allDevices,
// 				deviceIndex: deviceIndex,
// 				deviceIDLocal: deviceIDLocal,
// 				associative_devices: associative_devices,
// 				selectedDeviceIndex: selectedDeviceIndex,
// 				removeDevice: removeDevice,
// 				removeDeviceData: removeDeviceData,
// 				navigation: navigation,
// 			};

// 			sendSocketIOMessage(frame, deviceIDLocal);
// 		} else {
// 			toastShowONOFF(Globalstrings.ConnectWithYourDeviceAndTryAgain);
// 		}
// 	} else {
// 		toastShowONOFF(Globalstrings.AdminUsersOnlyCanChangeDeviceConfigurations);
// 	}
// };

const receiveFrameAck = async (ack, serialNo) => {
	let msg_id = getTransaction_info()?.msg_id;
	let trans_id = getTransaction_info()?.transId;
	let serial_no = getTransaction_info()?.serial_no;

	if ((transactionID == ack || trans_id == ack) && serialNo == factory_params?.deviceIDLocal) {
		transactionID = null;
		const device = factory_params?.associative_devices[factory_params?.selectedDeviceIndex];

		if (device?.name) {
		} else {
			saveConsole("Missing device info during Siri removal", factory_params);
		}
		remove_schedule(factory_params.deviceIDLocal);
		// remove_geyzerdata(factory_params.deviceIDLocal);
		appEventEmitter.emit("factoryresetsuccess", { serial_no: serialNo, success: true });
		// deviceFactoryResetAPI(factory_params.deviceIDLocal);
		// await factory_params.removeDevice(
		// 	factory_params.removeDeviceData,
		// 	factory_params.associative_devices,
		// 	MODULE_NUMBER[8] + "39",
		// 	false,
		// );

		toastShowONOFF(Globalstrings.YourDeviceResetSuccessfully);

		// window.alert(Globalstrings.YourDeviceResetSuccessfully);
		// if (PRODUCT_TYPE == "5") {
		// } else {
		// 	factory_params.navigation.pop();
		// }
		factory_params = {};
		setTransaction_info({});
	} else if (trans_id == ack && serialNo == serial_no) {
		setTransaction_info({});
	} else {
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[6],
			MODULE_NUMBER[8] + "44",
			`Data: transactionID ${transactionID} ` + `ack ${ack}`,
		);
	}
};

// // const energy_drive_config_update1 = async (data) => {
// // 	// driverAbstraction_Func(data, getLatestState, deviceStateUpdate);
// // 	panelSettingsUpdate(data);
// // };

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

const TimeSyncStatus = async (data, forceSet = 0) => {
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

		const isReactNative =
			typeof navigator !== "undefined" && navigator.product === "ReactNative";
		if (isReactNative) {
			appEventEmitter.emit(
				"SendBLEMessage",
				frame,
				data.serial_no,
				undefined,
				undefined,
				undefined,
				17,
			);
		} else {
			sendSocketIOMessage(frame, data.serial_no, undefined, undefined, undefined, 17);
		}
	}
};

const panelSettingsUpdate = async (data) => {
	if (data?.serial_no) {
		let prevSettingInfo = store.getState().settings_state.settings_data[data?.serial_no];
		let settings_Switches = JSON.parse(JSON.stringify(prevSettingInfo || {}));
		let listOfSwitches = getSwitchesDetails_Temp(data?.serial_no);
		let voltage_settings = {
			low_volt_thrs:
				data?.low_volt_thrs !== undefined
					? data?.low_volt_thrs
					: (prevSettingInfo?.low_volt_thrs ?? "160"),
			high_volt_thrsh:
				data?.high_volt_thrsh !== undefined
					? data.high_volt_thrsh
					: (prevSettingInfo?.high_volt_thrsh ?? "275"),
			enable_low_volt:
				data?.enable_low_volt !== undefined
					? data.enable_low_volt
					: (prevSettingInfo?.enable_low_volt ?? 0),
			enable_high_volt:
				data?.enable_high_volt !== undefined
					? data.enable_high_volt
					: (prevSettingInfo?.enable_high_volt ?? 0),
			periodic_on_off: listOfSwitches?.periodic_on_off || false,
		};

		if (listOfSwitches && listOfSwitches?.switches?.length) {
			settings_Switches = { ...voltage_settings };
			const manualLockSwitchNumbers = Array.isArray(data?.manual_lock)
				? data.manual_lock.map((value) => Number(value)).filter((value) => Number.isFinite(value))
				: [];
			listOfSwitches?.switches.forEach((ele, index) => {
				const {
					switch_name,
					switch_type,
					switch_image,
					src_name,
					enrg_id,
					is_dimmer_supported,
					switch_id,
					...rest
				} = ele;
				const prevRelaySettings = prevSettingInfo?.[switch_id] ?? {};
				settings_Switches[ele?.switch_id] = {
					...rest,
					timer_dur: ele?.timer_dur || 0,
					set_timer: ele?.set_timer || false,
					lock_on: manualLockSwitchNumbers.includes(index + 1),
					app_switch_lock:
						ele?.app_switch_lock !== undefined
							? ele.app_switch_lock
							: (prevRelaySettings.app_switch_lock ?? false),
				};
				//node type == 2 means force the energy id config same for all
			});
			let updateData = {
				serial_no: data?.serial_no,
				settings: settings_Switches,
			};

			store.dispatch(updateDeviceSettings(updateData));
		}
	}
};

// const deviceFactoryResetAPI = (serial_no) => {
// 	let payload = {
// 		serial_no: serial_no,
// 	};
// };

const remove_schedule = async (serial_no) => {
	return new Promise(async (resolve, reject) => {
		try {
			var scheduleconfig = await storage.getItem("ScheduleConfig");
			scheduleconfig = scheduleconfig ? scheduleconfig : {};

			if (scheduleconfig && scheduleconfig[serial_no]) {
				scheduleconfig[serial_no] = [];

				await storage.setItem("ScheduleConfig", scheduleconfig);
			}
			resolve(true);
		} catch (e) {
			7;
			reject(false);
		}
	});
};

const user_control_params_update2 = async (data) => {
	try {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[8] + "40",
			`Data: ${JSON.stringify(data)}`,
		);

		let associative_devices = await getAllDeviceList();
		const ind = findIndexConfig(associative_devices, data.serial_no);

		if (ind === -1) return;

		let updatedSettings = { ...data.data };

		// handle parameter-specific mapping
		if (data?.data?.parameterID != null) {
			const { parameterID } = data.data;

			if (parameterID === 4) {
				updatedSettings.dev_led_quiet_mode = data.data.dev_led_quiet_mode;
			}

			delete updatedSettings.parameterID;
		}

		//  Redux update (replaces deviceStateUpdate)
		if (Object.keys(updatedSettings).length) {
			store.dispatch(
				updateDeviceSettings({
					serial_no: data.serial_no,
					settings: updatedSettings,
				}),
			);
		}
	} catch (error) {
		saveConsole("error", "user_control_params_update2", MODULE_NUMBER[8] + "ERR", error);
	}
};

const onPeriodicNotify = (datas) => {
	if (datas?.serial_no !== serial_no) return;
	if (datas?.setorQuery !== 0) return;
	const paramID = datas?.data?.[0];
	const reasonCode = datas?.data?.[1];
	// reason 17 → Dry Run
	if (paramID === 7 || reasonCode === 17) {
		toastShowONOFF("Dry run detected! Device has been auto-shut.");
	}
	// Phase fault
	if (paramID === 8) {
		if (reasonCode === 19) toastShowONOFF("Phase reverse detected! Check R-Y-B sequence.");
		else toastShowONOFF("Phase fault detected! Check phase connections.");
	}
	// Over/Under current
	if (paramID === 6 && reasonCode === 20) toastShowONOFF("Higher load protection triggered!");
	if (paramID === 6 && reasonCode === 21) toastShowONOFF("Lower load protection triggered!");
};

const updateNewOfflineBuffer = async (storageData) => {
	//  saveConsole(" api buffer storage", storageData);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "4",
		`Data : ${JSON.stringify(storageData)}`,
	);
	// var offline_buffer_api = await getoffline_buffer_api();
	//  offline_buffer_api.push(data);
	//  saveConsole("storageData ------------->", storageData);
	setoffline_buffer_api(storageData);
	await setAsyncStorage(
		["offlinebuffer_api"],
		[storageData],
		"updateNewOfflineBuffer " + js,
		MODULE_NUMBER[7] + "9",
	);
};
const api_buffer_storage = async (data) => {
	try {
		var offline_buffer_api = await getoffline_buffer_api();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[7] + "7",
			`Data : ${JSON.stringify(data)} Offline_buffer_api : ${JSON.stringify(offline_buffer_api)}`,
		);
		if (Array.isArray(offline_buffer_api)) {
			offline_buffer_api.push(data);
			setoffline_buffer_api(offline_buffer_api);
			await setAsyncStorage(
				["offlinebuffer_api"],
				[offline_buffer_api],
				"api_buffer_storage " + js,
				MODULE_NUMBER[7] + "11",
			);
		}
	} catch (err) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[7] + "8",
			`Data : ${JSON.stringify(err)}`,
		);
	}
};

const offline_replace_storage = async (geyser_data) => {
	//  saveConsole("geyser_data ====> calling.....", geyser_data);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "1",
		`Data : ${JSON.stringify(geyser_data)}`,
	);
	var buffer = await getoffline_buffer_api();
	//  saveConsole("buffer.length", buffer.length);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[7] + "2",
		`Data length : ${buffer.length} Data : ${JSON.stringify(buffer)}`,
	);
	if (buffer.length) {
		var index = buffer?.findIndexConfig(
			(element, index) =>
				element.data.serial_no == geyser_data.data.serial_no && element.id == geyser_data.id,
		);
		// saveConsole("index buffer  ==> ", index);
		saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[7] + "3", `Data : ${index}`);
		if (index != -1) {
			Object.assign(buffer[index].data, geyser_data.data);

			await updateNewOfflineBuffer(buffer);
		} else {
			api_buffer_storage(geyser_data);
		}
	} else {
		api_buffer_storage(geyser_data);
	}
};

const settings_API_update_func1 = async (updateValue) => {
	try {
		const response = await apiService({
			url: "devices/deviceDetials", // same API
			data: updateValue,
		});

		// ── Case 1: No response (timeout / cancelled) ─────────────
		if (!response) {
			offline_replace_storage({
				data: updateValue,
				id: 4,
			});
			return;
		}

		// ── Case 2: Success response ─────────────────────────────
		if (response?.data?.status === "success") {
			// do nothing (same as existing logic)
			return;
		}

		// ── Case 3: Server error response ────────────────────────
		if (response?.data?.status_code === 1001) {
			saveConsole(
				infoLog,
				fileName,
				"serialNumberUnauthorisedByServer called by API ",
				updateValue?.serial_no,
			);
		} else {
			// store in buffer for retry
			api_buffer_storage({
				data: updateValue,
				id: 1,
			});
		}
	} catch (err) {
		// ── Case 4: Network / unexpected error ───────────────────
		offline_replace_storage({
			data: updateValue,
			id: 4,
		});
	}
};
const SwitchButtonFunc1 = async (updatedData, viewId, elementId) => {
	let dispatch = useDispatch();
	let allDevices = getAllDeviceList();
	let associative_devices = getAllDeviceList();
	let selectedDeviceIndex = findIndexConfig(allDevices, deviceIDLocal);

	let deviceIDLocal = associative_devices[selectedDeviceIndex]?.serial_no;

	const { Key, ToggleData } = updatedData;
	if (allDevices[selectedDeviceIndex]?.is_admin) {
		const connectivity = useSelector(
			(state) => state.deviceStatus_state?.connection?.[deviceIDLocal]?.connection,
		);

		if (connectivity) {
			switch (Key) {
				case "schedule_overide_for_auto_on_off": {
					const deviceDetailsServerSync = {
						serial_no: deviceIDLocal,
						sch_ovr_auto_onoff: ToggleData,
						name: device?.name,
					};

					// API sync
					settings_API_update_func1(deviceDetailsServerSync);

					// Redux update
					store.dispatch(
						updateDeviceSettings({
							serial_no: deviceIDLocal,
							settings: {
								sch_ovr_auto_onoff: ToggleData,
							},
						}),
					);

					// Device message
					const data = {
						high_temp_thrs: Number(device?.high_temp_thrs),
						auto_onoff_enable: device?.auto_onoff_enable,
						low_temp_thrs: Number(device?.low_temp_thrs),
						sch_ovr_auto_onoff: ToggleData,
						setorquery: 1,
					};

					const { frame } = await auto_OnOff_Temperature(data);

					sendSocketIOMessage(frame, deviceIDLocal, undefined, undefined, undefined, 48);

					ToggleData
						? toastShowONOFF(Globalstrings.scheduleOverrideForAutoOffUpdatedSuccessfully)
						: toastShowONOFF(Globalstrings.scheudleOverrideFeatureDisabled);

					break;
				}

				case "dev_led_quiet_mode": {
					const modifyData = {
						dev_led_quiet_mode: ToggleData,
					};

					store.dispatch(
						updateDeviceSettings({
							serial_no: deviceIDLocal,
							settings: modifyData,
						}),
					);

					const { frame, trancact, datas } = await let_quiet_mode(modifyData);

					sendSocketIOMessage(
						frame,
						associative_devices[selectedDeviceIndex].serial_no,
						undefined,
						undefined,
						undefined,
						48,
					);

					ToggleData
						? toastShowONOFF(Globalstrings.QuietModeEnabled)
						: toastShowONOFF(Globalstrings.QuietModeDisabled);

					break;
				}
				default:
			}
		} else {
			toastShowONOFF(Globalstrings.ConnectWithDeviceAndUpdateDataAgain);
		}
	} else {
		toastShowONOFF(Globalstrings.AdminUerOnlyCanChangeDeviceConfigurations);
	}
};

export const remove_appId = async (data, serial_no) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "18",
		`Data: Remove app id response recieved from the device ${JSON.stringify(data)} ${serial_no}`,
	);
	if (data.remove_status) {
		try {
			appEventEmitter.emit(
				"removeDevice_redirection",
				{
					device_redirected: true,
					serial_no: serial_no,
					alertType: 1,
				},
				data,
			);
			remove_device_var ? clearTimeout(remove_device_var) : null;
		} catch (e) {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "19",
				`Error : Error occured in  Remove app_Id response ${JSON.stringify(e)}`,
			);
		}
	}
};

// export const removeDevice_clearalldata = async function (
// 	serial_no,
// 	userid,
// 	removeDevice,
// 	alldevice,
// ) {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[1],
// 		MODULE_NUMBER[13] + "2",
// 		`DEVICE_DETAILS Serial_No: ${serial_no} CURR_ASSO_DATA: ${JSON.stringify(
// 			alldevice,
// 		)} UPDATE_VALUE: ${JSON.stringify({
// 			serial_no: serial_no,
// 			user_id: userid,
// 		})}`,
// 	);
// 	return new Promise(async (resolve, reject) => {
// 		try {
// 			await removeDevice(
// 				{
// 					serial_no: serial_no,
// 					// user_id: userid,
// 				},
// 				alldevice,
// 				MODULE_NUMBER[13] + "35",
// 			);
// 			remove_allbuffer(serial_no);
// 			removeall_schedules(1, serial_no);
// 			offline_index_remove(serial_no);
// 			removeNotificationData(serial_no);
// 			resolve(true);
// 		} catch (e) {
// 			reject(e);
// 		}
// 	});
// };

// const remove_device_success_panel = async (data, alldevice, _id, removeDevice) => {
// 	removeDevice_clearalldata(data.serial_no, _id, removeDevice, alldevice)
// 		.then((res) => {
// 			//  deviceLoadingControl_Panel(data.serial_no, false, undefined, "remove_device_success");
// 			//  authStatusControl(data.serial_no, true, 2, undefined);
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[13] + "38",
// 				`Data: Remove device alert type ${data.alertType}`,
// 			);
// 			EventEmitter.emit("removedevice_Listener", data?.serial_no);

// 			switch (data.alertType) {
// 				case 0:
// 					showAlertWithoutCancel(
// 						Globalstrings.alertRemoveRouterTitle,
// 						LocalStrings.deviceRemovedOnwithoutConnection,
// 					);
// 					break;
// 				case 1:
// 					toastShow(Globalstrings.DeviceRemovedSuccessfully);
// 					break;
// 				case 2:
// 					showAlertWithoutCancel("ALERT", Globalstrings.deviceRemovedOnTimeout);
// 					break;
// 				default:
// 					saveConsole(
// 						LOG_TYPE[0],
// 						CONSOLE_MODE[6],
// 						MODULE_NUMBER[13] + "39",
// 						`Data: Show no alert to user since unmatched value found ${data.alertType}`,
// 					);
// 			}
// 		})
// 		.catch((e) => {
// 			saveConsole(
// 				LOG_TYPE[2],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[13] + "40",
// 				`Data: Show no alert to user since unmatched value found ${JSON.stringify(e)}`,
// 			);
// 		});
// };

// const remove_device_Else_Func_Panel = async (alldevice, data, data1, _id, removeDevice) => {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[13] + "41",
// 		"How many times calling===>",
// 	);
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[13] + "33",
// 		`Data: Device removed by device response ${JSON.stringify(data1)} ${JSON.stringify(
// 			alldevice,
// 		)}}`,
// 	);
// 	if (data1?.serial_no) {
// 		//  var ind = alldevice.findIndex((index) => index.serial_no == data1.serial_no);

// 		let ind = findIndexConfig(alldevice, data1.serial_no);

// 		if (ind != -1) {
// 			if (data1.serial_no == alldevice[ind].serial_no && alldevice[ind].app_id == data1.app_id) {
// 				remove_device_success_panel(data, alldevice, _id, removeDevice);
// 			} else {
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[13] + "34",
// 					`Data: Un_authorizated attempt to remove devices step 1`,
// 				);
// 			}
// 		} else {
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[13] + "35",
// 				`Data: Un_authorizated attempt to remove devices step 2 ${ind}`,
// 			);
// 		}
// 	} else {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[13] + "36",
// 			`Data: App removed device else part ${JSON.stringify(data)}}`,
// 		);
// 		remove_device_success_panel(data, alldevice, _id, removeDevice);
// 	}
// };

// const Timer_Starting = async () => {
// 	setTimeout(() => {
// 		remove_device_MultiCall = true;
// 	}, 300);
// };

export const remove_device_callback = (time, serial_no) => {
	let remove_device_serial_no = serial_no;
	remove_device_var = setTimeout(() => {
		appEventEmitter.emit("removeDevice_redirection", {
			device_redirected: true,
			serial_no: remove_device_serial_no,
			alertType: 2,
		});
		// remove_device_func_panel({
		// 	device_redirected: true,
		// 	serial_no: remove_device_serial_no,
		// 	alertType: 2,
		// });
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[13] + "30",
			`Data: Remove device fallback executed ${serial_no}`,
		);
	}, time);
};
export const remove_device_func_panel = async (data, data1, _id) => {
	try {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[13] + "31",
			`Data: Remove Device Func ${JSON.stringify(data)} ${JSON.stringify(data1)}`,
		);
		var alldevice = await getAllDeviceList();

		let selectedDeviceIndex = findIndexConfig(alldevice, data?.serial_no);
		let deviceIDLocal = alldevice[selectedDeviceIndex]?.serial_no;

		let selectedDevice = findIndexConfig(alldevice, data?.serial_no);
		let SELECTED_device = selectedDevice;

		// const connectivity = useSelector(
		// 	(state) => state.deviceStatus_state?.connection?.[deviceIDLocal]?.connection,
		// );
		// const connectivity = data?.connectivity;
		if (
			// connectivity &&
			alldevice[SELECTED_device].app_id > 0 &&
			alldevice[SELECTED_device].token_key > 0 &&
			data.device_redirected == false
		) {
			var { frame, trancact, data0 } = await app_id_encode(
				2,
				1,
				0,
				alldevice[SELECTED_device].app_id,
				alldevice[SELECTED_device].token_key,
				1,
			);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "32",
				`Data: Remove Device Removing appid ${JSON.stringify(data0)}`,
			);
			sendSocketIOMessage(
				frame,
				alldevice[SELECTED_device].serial_no,
				undefined,
				undefined,
				undefined,
				13,
				trancact,
				data,
			);
			remove_device_callback(5000, alldevice[SELECTED_device].serial_no);

			//  deviceLoadingControl_Panel(
			//   alldevice[SELECTED_device].serial_no,
			//   true,
			//   undefined,
			//   "remove_device_func"
			//  );
		}
		//  else {
		// 	saveConsole(
		// 		LOG_TYPE[0],
		// 		CONSOLE_MODE[6],
		// 		MODULE_NUMBER[13] + "40",
		// 		"Before calling events===>",
		// 	);
		// 	const promise_Check = new Promise(async (resolve, reject) => {
		// 		let value = remove_device_MultiCall;
		// 		if (value) {
		// 			remove_device_MultiCall = false;
		// 			await Timer_Starting();
		// 			resolve(true);
		// 		} else {
		// 			resolve(false);
		// 		}
		// 	});
		// 	promise_Check
		// 		.then((isCheck) => {
		// 			if (isCheck) {
		// 				remove_device_Else_Func_Panel(alldevice, data, data1, _id, "");
		// 			} else {
		// 				saveConsole(
		// 					LOG_TYPE[0],
		// 					CONSOLE_MODE[6],
		// 					MODULE_NUMBER[13] + "42",
		// 					"Invalid case no need to call another time",
		// 				);
		// 			}
		// 		})
		// 		.catch((err) => {
		// 			saveConsole(
		// 				LOG_TYPE[0],
		// 				CONSOLE_MODE[6],
		// 				MODULE_NUMBER[13] + "43",
		// 				"err in calling events===>" + err,
		// 			);
		// 		});
		// }
	} catch (err) {
		saveConsole("ERROR IN remove_device_func_panel", err);
	}
};

const Energy_Saving_Update_Func1 = async (data) => {
	const modifyData = {
		energy_config_mode: data.energy_config_mode,
	};

	store.dispatch(
		updateDeviceSettings({
			serial_no: data?.serial_no,
			settings: modifyData,
		}),
	);
};

const sendFactoryResetData = async (
	serial_no,
	connectivityStatus,
	// allDevices,
	// deviceIndex,
	// deviceIDLocal,
	// associative_devices,
	// selectedDeviceIndex,
	// removeDevice,
	// removeDeviceData,
	// navigation,
	callback = () => {},
) => {
	let associative_devices = getAllDeviceList();
	let deviceIDLocal = serial_no;
	let selectedDeviceIndex = findIndexConfig(associative_devices, deviceIDLocal);
	const connectivity = connectivityStatus;
	console.log(
		associative_devices,
		deviceIDLocal,
		selectedDeviceIndex,
		connectivity,
		"sendFactoryResetData===================>",
	);
	if (connectivity == true) {
		var { frame } = await deviceFactoryReset();
		transactionID = getTransaction();

		factory_params = {
			// allDevices: allDevices,
			// deviceIndex: deviceIndex,
			deviceIDLocal: deviceIDLocal,
			associative_devices: associative_devices,
			selectedDeviceIndex: selectedDeviceIndex,
			// removeDevice: removeDevice,
			// removeDeviceData: removeDeviceData,
			// navigation: navigation,
		};
		await RetrySocketMsg_Timer.retries_Message_Function(
			frame,
			deviceIDLocal,
			transactionID,
			11,
			undefined,
			true,
			callback,
		);
		// await sendSocketIOMessage(frame, deviceIDLocal, undefined, 11, undefined, true, callback);
	} else {
		// toastShow(Globalstrings.ConnectWithYourDeviceAndTryAgain);
	}
};

export {
	RedirectButtonFunc,
	user_control_params_update2,
	panelSettingsUpdate,
	SwitchButtonFunc1,
	offline_replace_storage,
	settings_API_update_func1,
	api_buffer_storage,
	updateNewOfflineBuffer,
	getTimezoneOffsetHours,
	TimeSyncStatus,
	Energy_Saving_Update_Func1,
	sendFactoryResetData,
	receiveFrameAck,
	onPeriodicNotify,
};
