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
	getSwitchesDetails_Temp,
} from "../../../commonService/commonPojo/common_pojo";

import { saveConsole } from "../../../commonService/applicationLog/console";
import { let_quiet_mode, time_sync_request } from "../../../commonService/helper/functionJson";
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
import { store } from "../../../commonService";
// import { sendMessage } from "../../../../../../apps/mobile/Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";

// var transactionID = null;
// const RedirectButtonFunc = async (
// 	updatedData,
// 	deviceStateUpdate,
// 	associative_devices,
// 	deviceIDLocal,
// 	selectedDeviceIndex,
// 	pairedDeviceId_Array,
// 	selectedDevice,
// ) => {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[8] + "15",
// 		`Data: ${JSON.stringify(updatedData)}`,
// 	);
// 	const { Key, updatedValue } = updatedData;
// 	switch (Key) {
// 		case "AutoONtemperature":
// 			var modifyData = {
// 				auto_onoff_enable: updatedValue?.toggleValue,
// 				high_temp_thrs: updatedValue?.InputValue,
// 				low_temp_thrs: updatedValue?.InputValue1,
// 			};
// 			await deviceStateUpdate(
// 				associative_devices,
// 				modifyData,
// 				deviceIDLocal,
// 				MODULE_NUMBER[8] + "7",
// 			);
// 			var data = {
// 				high_temp_thrs: Number(updatedValue?.InputValue),
// 				auto_onoff_enable: updatedValue?.toggleValue,
// 				sch_ovr_auto_onoff: associative_devices[selectedDeviceIndex]?.sch_ovr_auto_onoff,
// 				low_temp_thrs: Number(updatedValue?.InputValue1),
// 			};
// 			data.setorquery = 1;
// 			var { frame, trancact } = await auto_OnOff_Temperature(data);

// 			sendSocketIOMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
// 			updatedValue?.toggleValue
// 				? toastShowONOFF(Globalstrings.autoOnTemperatureUpdateSuccessfully)
// 				: toastShowONOFF(Globalstrings.autoPowerOnfeatureDisabled);
// 			updatedValue?.toggleValue
// 				? toastShowONOFF(Globalstrings.autoOnTemperatureUpdateSuccessfully)
// 				: toastShowONOFF(Globalstrings.autoPowerOnfeatureDisabled);
// 			break;
// 		case "heatingDurationOn":
// 			var modifyData = {
// 				heating_dur_usg_limit: updatedValue?.duration_Value,
// 				infinityOn_Toggle: updatedValue?.infinity_Toggle_Value,
// 			};
// 			await deviceStateUpdate(
// 				associative_devices,
// 				modifyData,
// 				deviceIDLocal,
// 				MODULE_NUMBER[8] + "8",
// 			);
// 			var data = {
// 				serial_no: selectedDevice,
// 				HeatingDuration: updatedValue?.duration_Value,
// 			};
// 			toastShowONOFF(Globalstrings.HearingDurationDataUpdatedLocally);
// 			break;
// 		case "heatingDurationOff":
// 			var modifyData = {
// 				inverse_schedule_dur: updatedValue?.duration_Value,
// 				infinityOn_Toggle: updatedValue?.infinity_Toggle_Value,
// 			};
// 			deviceStateUpdate(associative_devices, modifyData, deviceIDLocal, MODULE_NUMBER[8] + "9");
// 			var data = {
// 				serial_no: selectedDevice,
// 				inverse_schedule_dur: updatedValue?.duration_Value,
// 			};
// 			toastShowONOFF(Globalstrings.HearingDurationDataUpdatedLocally);
// 			break;
// 		case "lowVoltageConfig":
// 			var modifyData = {
// 				enable_low_volt: updatedValue?.toggleValue,
// 				low_volt_thrs: updatedValue?.InputValue,
// 			};
// 			await deviceStateUpdate(
// 				associative_devices,
// 				modifyData,
// 				deviceIDLocal,
// 				MODULE_NUMBER[8] + "8",
// 			);
// 			var data = {
// 				low_volt_thrs: updatedValue?.InputValue,
// 				high_volt_thrsh: associative_devices[selectedDeviceIndex]?.high_volt_thrsh,
// 				enable_low_volt: Number(updatedValue?.toggleValue), //0- disable 1-enable
// 				enable_high_volt: Number(associative_devices[selectedDeviceIndex]?.enable_high_volt),
// 			};

// 			var { frame, trancact, data } = await Energy_driver_Config_Data(data);
// 			sendSocketIOMessage(
// 				frame,
// 				pairedDeviceId_Array[selectedDeviceIndex],
// 				undefined,
// 				undefined,
// 				undefined,
// 				69,
// 				trancact,
// 				data,
// 			);
// 			updatedValue?.toggleValue
// 				? toastShowONOFF(Globalstrings.lowVoltageEnableToast)
// 				: toastShowONOFF(Globalstrings.lowVoltageDisableToast);
// 			break;

// 		case "highVoltageConfig":
// 			var modifyData = {
// 				enable_high_volt: updatedValue?.toggleValue,
// 				high_volt_thrsh: updatedValue?.InputValue,
// 			};
// 			await deviceStateUpdate(
// 				associative_devices,
// 				modifyData,
// 				deviceIDLocal,
// 				MODULE_NUMBER[8] + "9",
// 			);
// 			var data = {
// 				low_volt_thrs: associative_devices[selectedDeviceIndex]?.low_volt_thrs,
// 				high_volt_thrsh: updatedValue?.InputValue,
// 				enable_low_volt: Number(associative_devices[selectedDeviceIndex]?.enable_low_volt), //0- disable 1-enable
// 				enable_high_volt: Number(updatedValue?.toggleValue),
// 			};
// 			var { frame, trancact, datas } = await Energy_driver_Config_Data(data);
// 			sendSocketIOMessage(frame, pairedDeviceId_Array[selectedDeviceIndex]);
// 			updatedValue?.toggleValue
// 				? toastShowONOFF(Globalstrings.highVoltageEnableToast)
// 				: toastShowONOFF(Globalstrings.highVoltageDisableToast);
// 			break;
// 		case "Energy_Saving":
// 			let final_update_Value = 0;
// 			if (updatedValue == 0) {
// 				final_update_Value = Energy_Saving_Config.E_Default;
// 			} else if (updatedValue == 1) {
// 				final_update_Value = Energy_Saving_Config.E_Mode1;
// 			} else if (updatedValue == 2) {
// 				final_update_Value = Energy_Saving_Config.E_Mode2;
// 			} else if (updatedValue == 3) {
// 				final_update_Value = Energy_Saving_Config.E_Mode3;
// 			} else {
// 			}
// 			var modifyData = {
// 				energy_config_mode: final_update_Value?.energy_config_mode,
// 			};

// 			deviceStateUpdate(associative_devices, modifyData, selectedDevice, MODULE_NUMBER[8] + "13");
// 			var data = {
// 				serial_no: selectedDevice,
// 				energy_config_mode: final_update_Value?.energy_config_mode,
// 				initial_dur: final_update_Value?.initial_dur,
// 				rly_off_dur: final_update_Value?.rly_off_dur,
// 				rly_on_dur: final_update_Value?.rly_on_dur,
// 				low_tmp: final_update_Value?.low_tmp,
// 				high_tmp: final_update_Value?.high_tmp,
// 			};

// 			var { frame } = await Energy_Configuration_Feature(data);

// 			sendSocketIOMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
// 			toastShowONOFF(Globalstrings.Energysaving_toast);
// 			break;
// 		default:
// 	}
// };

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

// export const receiveFrameAck = async (ack, serialNo) => {
// 	let info = getTransaction_info();

// 	let msg_id = getTransaction_info()?.msg_id;
// 	let trans_id = getTransaction_info()?.transId;
// 	let serial_no = getTransaction_info()?.serial_no;

// 	if ((transactionID == ack || trans_id == ack) && serialNo == factory_params?.deviceIDLocal) {
// 		transactionID = null;
// 		const device = factory_params?.allDevices?.[factory_params.deviceIndex];

// 		if (device?.name) {
// 		} else {
// 			saveConsole("Missing device info during Siri removal", factory_params);
// 		}
// 		remove_schedule(factory_params.deviceIDLocal);
// 		remove_geyzerdata(factory_params.deviceIDLocal);

// 		deviceFactoryResetAPI(factory_params.deviceIDLocal);
// 		await factory_params.removeDevice(
// 			factory_params.removeDeviceData,
// 			factory_params.associative_devices,
// 			MODULE_NUMBER[8] + "39",
// 			false,
// 		);

// 		toastShowONOFF(Globalstrings.YourDeviceResetSuccessfully);
// 		if (PRODUCT_TYPE == "5") {
// 		} else {
// 			factory_params.navigation.pop();
// 		}
// 		factory_params = {};
// 		setTransaction_info({});
// 	} else if (trans_id == ack && serialNo == serial_no) {
// 		setTransaction_info({});
// 	} else {
// 		saveConsole(
// 			LOG_TYPE[1],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[8] + "44",
// 			`Data: transactionID ${transactionID} ` + `ack ${ack}`,
// 		);
// 	}
// };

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
		sendSocketIOMessage(frame, data.serial_no, undefined, undefined, undefined, 17);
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

			listOfSwitches?.switches.forEach((ele, index) => {
				settings_Switches[ele?.switch_id] = {
					...ele,
					timer_dur: ele?.timer_dur || 0,
					set_timer: ele?.set_timer || false,
					lock_on: (data?.manual_lock && !!data?.manual_lock?.[index]) || false,
					...(data.enrg_id === ele?.enrg_id ? { enrgy_id: data?.enrg_id } : {}),
				};
				//node type == 2 means force the energy id config same for all
			});
			// let updateSettingsInfo = {
			// 	...prevSettingInfo,
			// 	settings_Switches,
			// };

			console.log("updayeeeeeee settings", settings_Switches, data);
			let updateData = {
				serial_no: data?.serial_no,
				settings: settings_Switches,
			};

			store.dispatch(updateDeviceSettings(updateData));

			// store.dispatch(settingInfoUpdate(updateSettingsInfo));
		}
	}
};

// const deviceFactoryResetAPI = (serial_no) => {
// 	let payload = {
// 		serial_no: serial_no,
// 	};
// };

// const remove_schedule = async (serial_no) => {
// 	return new Promise(async (resolve, reject) => {
// 		try {
// 			var scheduleconfig = await storage.getItem("ScheduleConfig");
// 			scheduleconfig = scheduleconfig ? scheduleconfig : {};

// 			if (scheduleconfig && scheduleconfig[serial_no]) {
// 				scheduleconfig[serial_no] = [];

// 				await storage.setItem("ScheduleConfig", scheduleconfig);
// 			}
// 			resolve(true);
// 		} catch (e) {
// 			7;
// 			reject(false);
// 		}
// 	});
// };

const user_control_params_update2 = async (data, dispatch) => {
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
		dispatch(
			updateDeviceSettings({
				serial_no: data.serial_no,
				settings: updatedSettings,
			}),
		);
	} catch (error) {
		saveConsole("error", "user_control_params_update2", MODULE_NUMBER[8] + "ERR", error);
	}
};
const SwitchButtonFunc1 = async (
	updatedData,
	viewId,
	elementId,
	allDevices,
	selectedDeviceIndex,
	deviceStateUpdate,
	associative_devices,
	deviceIDLocal,
	connectivity,
	dispatch,
) => {
	const { Key, ToggleData } = updatedData;
	if (allDevices[selectedDeviceIndex]?.is_admin) {
		// const connectivity =
		// 	store.getState().deviceStatus_state.connection[allDevices[selectedDeviceIndex]?.serial_no]
		// 		?.connection;

		if (connectivity) {
			switch (Key) {
				// case "ServerOTA":
				// 	try {
				// 		var updateServerOTA_APIdata = {
				// 			serial_no: allDevices[selectedDeviceIndex].serial_no,
				// 			svr_ota: ToggleData,
				// 		};
				// 		UpdateServerOTA_API(updateServerOTA_APIdata, MODULE_NUMBER[8] + "10")
				// 			.then((res) => {
				// 				if (res?.status == "success") {
				// 					toastShow(
				// 						ToggleData === true
				// 							? Globalstrings.FirmwareUpdateThroughOnlineisEnable
				// 							: Globalstrings.FirmwareUpdateThroughOnlineisDisable,
				// 					);
				// 					let modifyData = {
				// 						svr_ota: ToggleData,
				// 					};
				// 					userDetailUpdate(userDetails, modifyData, MODULE_NUMBER[8] + "38");
				// 				} else if (response.status_code == 1001) {
				// 					serialNumberUnauthorisedByServer(data?.serial_no);
				// 					saveConsole(
				// 						infoLog,
				// 						fileName,
				// 						"serialNumberUnauthorisedByServer called by API ",
				// 						data?.serial_no,
				// 					);
				// 				} else {
				// 				}
				// 			})
				// 			.catch((err) => {
				// 				toastShow(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
				// 			});
				// 	} catch (e) {}
				// 	break;
				// case "schedule_overide_for_auto_on_off":
				// 	var deviceDetailsServerSync = {
				// 		serial_no: deviceIDLocal,
				// 		sch_ovr_auto_onoff: ToggleData,
				// 		name: associative_devices[selectedDeviceIndex].name,
				// 	};
				// 	settings_API_update_func1(deviceDetailsServerSync);
				// 	var modifyData = {
				// 		sch_ovr_auto_onoff: ToggleData,
				// 	};
				// 	await deviceStateUpdate(
				// 		associative_devices,
				// 		modifyData,
				// 		deviceIDLocal,
				// 		MODULE_NUMBER[8] + "11",
				// 	);
				// 	var data = {
				// 		high_temp_thrs: Number(associative_devices[selectedDeviceIndex]?.high_temp_thrs),
				// 		auto_onoff_enable: associative_devices[selectedDeviceIndex]?.auto_onoff_enable,
				// 		low_temp_thrs: Number(associative_devices[selectedDeviceIndex]?.low_temp_thrs),
				// 		sch_ovr_auto_onoff: ToggleData,
				// 	};
				// 	data.setorquery = 1;
				// 	var { frame, trancact, datas } = await auto_OnOff_Temperature(data);
				// 	sendMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
				// 	ToggleData
				// 		? toastShow(Globalstrings.scheduleOverrideForAutoOffUpdatedSuccessfully)
				// 		: toastShow(Globalstrings.scheudleOverrideFeatureDisabled);
				// 	break;

				// case "dev_led_quiet_mode":
				// 	var modifyData = {
				// 		dev_led_quiet_mode: ToggleData,
				// 	};
				// 	await deviceStateUpdate(
				// 		associative_devices,
				// 		modifyData,
				// 		deviceIDLocal,
				// 		MODULE_NUMBER[8] + "12",
				// 	);

				// 	var { frame, trancact, datas } = await let_quiet_mode(modifyData);
				// 	sendMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
				// 	ToggleData
				// 		? toastShow(Globalstrings.QuietModeEnabled)
				// 		: toastShow(Globalstrings.QuietModeDisabled);
				// 	break;
				case "dev_led_quiet_mode": {
					const modifyData = {
						dev_led_quiet_mode: ToggleData,
					};

					dispatch(
						updateDeviceSettings({
							serial_no: deviceIDLocal,
							settings: modifyData,
						}),
					);

					const { frame, trancact, datas } = await let_quiet_mode(modifyData);

					sendSocketIOMessage(frame, associative_devices[selectedDeviceIndex].serial_no);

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

export {
	// RedirectButtonFunc,
	// factoryResetAlert,
	// settings_API_update_func1,
	// settings_API_update_func1,

	// find_divice_Name_index1,
	// routerDetailsData_handler1,
	// router_credentials_update1,
	// sendFactoryResetData,
	user_control_params_update2,
	panelSettingsUpdate,
	SwitchButtonFunc1,
};
