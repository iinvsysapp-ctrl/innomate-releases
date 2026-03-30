import {
	auto_OnOff_Temperature,
	let_quiet_mode,
	deviceFactoryReset,
	Energy_Configuration_Feature,
	Energy_driver_Config_Data,
	saveConsole,
	Globalstrings,
	toastShowONOFF,
	storage,
} from "@packages/shared";

// import Globalstrings from "../Localisation/Localisation";
// import EventEmitter from "react-native-eventemitter";
// import { Energy_Saving_Config, PRODUCT_TYPE } from "../../constants";
import {
	getAllDeviceList,
	getRouterConnectionStatus,
	getRouterdetails,
	getTransaction,
	getTransaction_info,
	setGeyserSocketTemp,
	setIsModifyRouter,
	setRouterdetails,
	setSelectedDeviceinPojo,
	setTransaction_info,
} from "@packages/shared";
// import {
// 	certVersCompare,
// 	device_details_update_api,
// 	updateDeviceBasedOnIdAPI,
// 	UpdateServerOTA_API,
// } from "../api/auth/http_api";
// import { api_buffer_storage, offline_replace_storage } from "../commonFunctions/offlineBuffer";
// import { removeNotificationData } from "../commonFunctions/Listeners";
// import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
// import { routerDetailsDelete, Routerinfo_availabilty } from "../commonFunctions/CallBack";
// import ConnectionHandler from "../Pairing_Communication_Module/Communication_Module/establish_Communication";
// import { BLE } from "../Pairing_Communication_Module/config/communicationConfig";
// import DialogService from "../Component_Layer/DialogBox/popUpClass";
// import Siri_Shortcuts from "../Component_Layer/SIRI-Shortcuts/SiriHelper";
// import RetryMsg_Timer from "../Pairing_Communication_Module/Communication_Module/retry_Message";
import { store } from "@packages/shared";
import {
	CONSOLE_MODE,
	Energy_Saving_Config,
	LOG_TYPE,
	MODULE_NUMBER,
	PRODUCT_TYPE,
} from "../../../commonService/commonConfiguration/commonConstants";
import { sendSocketIOMessage } from "../../../commonService/messageTransfer/sendSocketIOMessage";

// var deviceIDLocal = associative_devices[selectedDeviceIndex]?.serial_no;
// const deviceIDLocal = setSelectedDeviceinPojo(viewableItems[0][1]);

var transactionID = null;
const RedirectButtonFunc = async (
	updatedData,
	deviceStateUpdate,
	associative_devices,
	deviceIDLocal,
	selectedDeviceIndex,
	pairedDeviceId_Array,
	selectedDevice,
) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[8] + "15",
		`Data: ${JSON.stringify(updatedData)}`,
	);
	// saveConsole("**** redirect button function called in settings ****", updatedData);
	const { Key, updatedValue } = updatedData;
	switch (Key) {
		case "AutoONtemperature":
			// saveConsole("high_temp_threshold case ==> ", updatedValue);

			//  var deviceServerData = {
			//   serial_no: deviceIDLocal,
			//   auto_onoff_enable: updatedValue?.toggleValue,
			//   high_temp_thrs: updatedValue?.InputValue,
			//   low_temp_thrs: updatedValue?.InputValue1,
			//   name: associative_devices[selectedDeviceIndex].name,
			//  };
			//  settings_API_update_func1(deviceServerData);
			var modifyData = {
				auto_onoff_enable: updatedValue?.toggleValue,
				high_temp_thrs: updatedValue?.InputValue,
				low_temp_thrs: updatedValue?.InputValue1,
			};
			await deviceStateUpdate(
				associative_devices,
				modifyData,
				deviceIDLocal,
				MODULE_NUMBER[8] + "7",
			);
			var data = {
				high_temp_thrs: Number(updatedValue?.InputValue),
				auto_onoff_enable: updatedValue?.toggleValue,
				sch_ovr_auto_onoff: associative_devices[selectedDeviceIndex]?.sch_ovr_auto_onoff,
				// auto_off_enable: updatedValue?.toggleValue,
				low_temp_thrs: Number(updatedValue?.InputValue1),
			};
			data.setorquery = 1;
			var { frame, trancact } = await auto_OnOff_Temperature(data);

			sendSocketIOMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
			updatedValue?.toggleValue
				? toastShowONOFF(Globalstrings.autoOnTemperatureUpdateSuccessfully)
				: toastShowONOFF(Globalstrings.autoPowerOnfeatureDisabled);
			break;
		case "heatingDurationOn":
			var deviceDetailServerSync = {
				serial_no: deviceIDLocal,
				heating_dur_usg_limit: updatedValue,
			};
			// settings_API_update_func(deviceDetailServerSync);
			var modifyData = {
				heating_dur_usg_limit: updatedValue?.duration_Value,
				infinityOn_Toggle: updatedValue?.infinity_Toggle_Value,
			};
			await deviceStateUpdate(
				associative_devices,
				modifyData,
				deviceIDLocal,
				MODULE_NUMBER[8] + "8",
			);
			var data = {
				serial_no: selectedDevice,
				HeatingDuration: updatedValue?.duration_Value,
			};
			// EventEmitter.emit("alldeviceUpdate", data);
			toastShowONOFF(Globalstrings.HearingDurationDataUpdatedLocally);
			// saveConsole(infoLog, "Hearing Duration data is updated locally");
			break;
		case "heatingDurationOff":
			// var deviceDetailServerSync = {
			//   serial_no: deviceIDLocal,
			//     inverse_schedule_dur: updatedValue,
			// };
			// settings_API_update_func(deviceDetailServerSync);
			var modifyData = {
				inverse_schedule_dur: updatedValue?.duration_Value,
				infinityOn_Toggle: updatedValue?.infinity_Toggle_Value,
			};
			deviceStateUpdate(associative_devices, modifyData, deviceIDLocal, MODULE_NUMBER[8] + "9");
			var data = {
				serial_no: selectedDevice,
				inverse_schedule_dur: updatedValue?.duration_Value,
			};
			// EventEmitter.emit("alldeviceUpdate", data);
			toastShowONOFF(Globalstrings.HearingDurationDataUpdatedLocally);
			// saveConsole(infoLog, "Hearing Duration data is updated locally");
			break;
		case "lowVoltageConfig":
			// saveConsole("high_temp_threshold case ==> ", updatedValue);

			var modifyData = {
				enable_low_volt: updatedValue?.toggleValue,
				low_volt_thrs: updatedValue?.InputValue,
			};
			await deviceStateUpdate(
				associative_devices,
				modifyData,
				deviceIDLocal,
				MODULE_NUMBER[8] + "8",
			);
			var data = {
				low_volt_thrs: updatedValue?.InputValue,
				high_volt_thrsh: associative_devices[selectedDeviceIndex]?.high_volt_thrsh,
				enable_low_volt: Number(updatedValue?.toggleValue), //0- disable 1-enable
				enable_high_volt: Number(associative_devices[selectedDeviceIndex]?.enable_high_volt),
			};

			var { frame, trancact, data } = await Energy_driver_Config_Data(data);
			sendSocketIOMessage(
				frame,
				pairedDeviceId_Array[selectedDeviceIndex],
				undefined,
				undefined,
				undefined,
				69,
				trancact,
				data,
			);
			updatedValue?.toggleValue
				? toastShowONOFF(Globalstrings.lowVoltageEnableToast)
				: toastShowONOFF(Globalstrings.lowVoltageDisableToast);
			break;

		case "highVoltageConfig":
			var modifyData = {
				enable_high_volt: updatedValue?.toggleValue,
				high_volt_thrsh: updatedValue?.InputValue,
			};
			await deviceStateUpdate(
				associative_devices,
				modifyData,
				deviceIDLocal,
				MODULE_NUMBER[8] + "9",
			);
			var data = {
				low_volt_thrs: associative_devices[selectedDeviceIndex]?.low_volt_thrs,
				high_volt_thrsh: updatedValue?.InputValue,
				enable_low_volt: Number(associative_devices[selectedDeviceIndex]?.enable_low_volt), //0- disable 1-enable
				enable_high_volt: Number(updatedValue?.toggleValue),
			};
			var { frame, trancact, datas } = await Energy_driver_Config_Data(data);
			sendSocketIOMessage(frame, pairedDeviceId_Array[selectedDeviceIndex]);
			updatedValue?.toggleValue
				? toastShowONOFF(Globalstrings.highVoltageEnableToast)
				: toastShowONOFF(Globalstrings.highVoltageDisableToast);
			break;
		case "Energy_Saving":
			let final_update_Value = 0;
			if (updatedValue == 0) {
				final_update_Value = Energy_Saving_Config.E_Default;
			} else if (updatedValue == 1) {
				final_update_Value = Energy_Saving_Config.E_Mode1;
			} else if (updatedValue == 2) {
				final_update_Value = Energy_Saving_Config.E_Mode2;
			} else if (updatedValue == 3) {
				final_update_Value = Energy_Saving_Config.E_Mode3;
			} else {
				//Custom value not implemented currently
			}
			var modifyData = {
				energy_config_mode: final_update_Value?.energy_config_mode,
			};

			deviceStateUpdate(associative_devices, modifyData, selectedDevice, MODULE_NUMBER[8] + "13");
			var data = {
				serial_no: selectedDevice,
				energy_config_mode: final_update_Value?.energy_config_mode,
				initial_dur: final_update_Value?.initial_dur,
				rly_off_dur: final_update_Value?.rly_off_dur,
				rly_on_dur: final_update_Value?.rly_on_dur,
				low_tmp: final_update_Value?.low_tmp,
				high_tmp: final_update_Value?.high_tmp,
			};

			var { frame } = await Energy_Configuration_Feature(data);

			sendSocketIOMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
			toastShowONOFF(Globalstrings.Energysaving_toast);
			break;
		default:
		// saveConsole("RedirectButtonFunc default condition");
	}
};

const factoryResetAlert = async (
	allDevices,
	deviceIndex,
	deviceIDLocal,
	associative_devices,
	selectedDeviceIndex,
	removeDevice,
	removeDeviceData,
	navigation,
) => {
	// saveConsole("User have clicked facory reset alert");
	// DialogService.show({
	// 	model: 3,
	// 	title: Globalstrings.deviceFactoryReset,
	// 	desc: Globalstrings.BySelectingSelectedDeviceDataWillBeDeleted,
	// 	but1Text: Globalstrings.cancel,
	// 	but1Func: () => {},
	// 	but2Text: Globalstrings.yes,
	// 	but2Func: () => {
	sendFactoryResetData(
		allDevices,
		deviceIndex,
		deviceIDLocal,
		associative_devices,
		selectedDeviceIndex,
		removeDevice,
		removeDeviceData,
		navigation,
	);
	// },
	// });
};

let factory_params = {};

const sendFactoryResetData = async (
	allDevices,
	deviceIndex,
	deviceIDLocal,
	associative_devices,
	selectedDeviceIndex,
	removeDevice,
	removeDeviceData,
	navigation,
	callback = () => {},
) => {
	const connectivity =
		store.getState().deviceStatus_state.connection[allDevices[deviceIndex]?.serial_no]
			?.connection;

	if (allDevices[deviceIndex]?.is_admin === true || PRODUCT_TYPE == 5) {
		if (connectivity == true) {
			// if(getAuthStatus(allDevices[deviceIndex].device_Id)){
			var { frame } = await deviceFactoryReset();
			transactionID = getTransaction();
			// saveConsole(`"transaction id ==> ", ${transactionID}`);

			factory_params = {
				allDevices: allDevices,
				deviceIndex: deviceIndex,
				deviceIDLocal: deviceIDLocal,
				associative_devices: associative_devices,
				selectedDeviceIndex: selectedDeviceIndex,
				removeDevice: removeDevice,
				removeDeviceData: removeDeviceData,
				navigation: navigation,
			};
			// await RetryMsg_Timer.retries_Message_Function(
			// 	frame,
			// 	deviceIDLocal,
			// 	transactionID,
			// 	11,
			// 	undefined,
			// 	true,
			// 	callback,
			// );
			sendSocketIOMessage(frame, deviceIDLocal);

			// EventEmitter.on(
			// 	"frameAck",
			// 	(...args) =>
			// 		receiveFrameAck(
			// 			...args,
			// 			deviceIDLocal,
			// 			removeDevice,
			// 			removeDeviceData,
			// 			associative_devices,
			// 			navigation
			// 		),
			// 	associative_devices[selectedDeviceIndex]?.serial_no
			// );

			// }else{
			//   toastShowONOFF("Verification not done, Please try again later")
			// }
		} else {
			toastShowONOFF(Globalstrings.ConnectWithYourDeviceAndTryAgain);
		}
	} else {
		toastShowONOFF(Globalstrings.AdminUsersOnlyCanChangeDeviceConfigurations);
	}
};

export const receiveFrameAck = async (ack, serialNo) => {
	let info = getTransaction_info();

	let msg_id = getTransaction_info()?.msg_id;
	let trans_id = getTransaction_info()?.transId;
	let serial_no = getTransaction_info()?.serial_no;

	if ((transactionID == ack || trans_id == ack) && serialNo == factory_params?.deviceIDLocal) {
		// await RetryMsg_Timer.timer_Message_Data_Eliminator(
		// 	factory_params?.deviceIDLocal,
		// 	transactionID,
		// 	11,
		// );
		transactionID = null;
		const device = factory_params?.allDevices?.[factory_params.deviceIndex];

		if (device?.name) {
			// Siri_Shortcuts.removeOnOffIdentifier(device.name);
		} else {
			saveConsole("Missing device info during Siri removal", factory_params);
		}
		remove_schedule(factory_params.deviceIDLocal);
		remove_geyzerdata(factory_params.deviceIDLocal);
		// EventEmitter.emit("scroll_to_index_zero");
		// remove_offline_data(deviceIDLocal);
		// removeNotificationData(factory_params.deviceIDLocal);
		deviceFactoryResetAPI(factory_params.deviceIDLocal);
		await factory_params.removeDevice(
			factory_params.removeDeviceData,
			factory_params.associative_devices,
			MODULE_NUMBER[8] + "39",
			false,
		);

		// Siri_Shortcuts.removeOnOffIdentifier(
		//  factory_params.allDevices[factory_params.deviceIndex].name
		// );

		toastShowONOFF(Globalstrings.YourDeviceResetSuccessfully);
		if (PRODUCT_TYPE == "5") {
			// EventEmitter.emit("removedevice_Listener", serialNo);
		} else {
			factory_params.navigation.pop();
		}
		factory_params = {};
		setTransaction_info({});
		//  saveConsole(`${transactionID} == ${ack}`);
	} else if (trans_id == ack && serialNo == serial_no) {
		// await RetryMsg_Timer.timer_Message_Data_Eliminator(serialNo, trans_id, msg_id);
		setTransaction_info({});
	} else {
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[6],
			MODULE_NUMBER[8] + "44",
			`Data: transactionID ${transactionID} ` + `ack ${ack}`,
		);
		// saveConsole("settings.js || Check your if condition || transactionID == ack");
	}
};

const deviceFactoryResetAPI = (serial_no) => {
	// saveConsole("Req. serial_no = ############ " + serial_no);
	let payload = {
		serial_no: serial_no,
	};
	// updateDeviceBasedOnIdAPI(payload, MODULE_NUMBER[8] + "42")
	// 	.then((response) => {
	// 		if (response) {
	// 			if (response?.status == "success") {
	// 			} else {
	// 			}
	// 		} else {
	// 			api_buffer_storage({ data: payload, id: 8 });
	// 		}
	// 	})
	// 	.catch(async (err) => {
	// 		api_buffer_storage({ data: payload, id: 8 });
	// 		// saveConsole("deviceFactoryResetAPI error", err);
	// 	});
};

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

// ....................... Remove analytics
// const remove_geyzerdata = async (serial_no) => {
// 	// saveConsole("factory reset function trigger to remove all analytics data ===>", serial_no);
// 	return new Promise(async (resolve, reject) => {
// 		try {
// 			var geyzerSocketTemp = await Geyser_data_availability(0);
// 			var periodic_data = await getAsyncStorage(
// 				"periodic_Compute_storage",
// 				MODULE_NUMBER[8] + "25",
// 			);
// 			periodic_data = periodic_data ? periodic_data : {};
// 			var temperature_data = await getAsyncStorage(
// 				"temperature_Compute_storage",
// 				MODULE_NUMBER[8] + "26",
// 			);
// 			temperature_data = temperature_data ? temperature_data : {};
// 			var Device_data = await getAsyncStorage(
// 				"Device_Info_Compute_storage",
// 				MODULE_NUMBER[8] + "27",
// 			);
// 			Device_data = Device_data ? Device_data : {};
// 			var Device_Disconnect = await getAsyncStorage(
// 				"Device_app_disconnect_Compute_storage",
// 				MODULE_NUMBER[8] + "28",
// 			);
// 			Device_Disconnect = Device_Disconnect ? Device_Disconnect : {};
// 			// var Temp_Connect_Status = await getAsyncStorage(
// 			//  "Temperature_connect_status",
// 			//  MODULE_NUMBER[8] + "49"
// 			// );
// 			// Temp_Connect_Status = Temp_Connect_Status ? Temp_Connect_Status : {};

// 			if (periodic_data && periodic_data[serial_no]) {
// 				delete periodic_data[serial_no];
// 				// setGeyserSocketTemp(geyzerSocketTemp);
// 				await setAsyncStorage(
// 					["periodic_Compute_storage"],
// 					[periodic_data],
// 					"periodic_data " + Js,
// 					MODULE_NUMBER[8] + "31",
// 				);
// 			}
// 			if (temperature_data && temperature_data[serial_no]) {
// 				delete temperature_data[serial_no];
// 				// setGeyserSocketTemp(geyzerSocketTemp);
// 				await setAsyncStorage(
// 					["temperature_Compute_storage"],
// 					[temperature_data],
// 					"temperature_data " + Js,
// 					MODULE_NUMBER[8] + "32",
// 				);
// 			}
// 			if (Device_data && Device_data[serial_no]) {
// 				delete Device_data[serial_no];
// 				// setGeyserSocketTemp(geyzerSocketTemp);
// 				await setAsyncStorage(
// 					["Device_Info_Compute_storage"],
// 					[Device_data],
// 					"Device_data " + Js,
// 					MODULE_NUMBER[8] + "33",
// 				);
// 			}
// 			if (Device_Disconnect && Device_Disconnect[serial_no]) {
// 				delete Device_Disconnect[serial_no];
// 				// setGeyserSocketTemp(geyzerSocketTemp);
// 				await setAsyncStorage(
// 					["Device_app_disconnect_Compute_storage"],
// 					[Device_Disconnect],
// 					"Device_Disconnect " + Js,
// 					MODULE_NUMBER[8] + "34",
// 				);
// 			}
// 			// if (Temp_Connect_Status && Temp_Connect_Status[serial_no]) {
// 			//  delete Temp_Connect_Status[serial_no];
// 			//  // setGeyserSocketTemp(geyzerSocketTemp);
// 			//  await setAsyncStorage(
// 			//   ["Temperature_connect_status"],
// 			//   [Temp_Connect_Status],
// 			//   "Temp_Connect_Status " + Js,
// 			//   MODULE_NUMBER[8] + "56"
// 			//  );
// 			// }
// 			if (geyzerSocketTemp && geyzerSocketTemp[serial_no]) {
// 				delete geyzerSocketTemp[serial_no];
// 				// setGeyserSocketTemp(geyzerSocketTemp);
// 				await setAsyncStorage(
// 					["GeyzerSocketData"],
// 					[geyzerSocketTemp],
// 					"remove_geyzerdata " + Js,
// 					MODULE_NUMBER[8] + "35",
// 				);
// 				setGeyserSocketTemp(geyzerSocketTemp);
// 			}

// 			resolve(true);
// 		} catch (e) {
// 			reject(false);
// 		}
// 	});
// };

const settings_API_update_func1 = async (updateValue) => {
	// device_details_update_api(updateValue, MODULE_NUMBER[8] + "6")
	// 	.then((response) => {
	// 		if (response) {
	// 			if (response?.status == "success") {
	// 				// saveConsole("Settings.js device_details_edit_Func api hit success");
	// 			} else {
	// 				if (response.status_code == 1001) {
	// 					serialNumberUnauthorisedByServer(data?.serial_no);
	// 					saveConsole(
	// 						infoLog,
	// 						fileName,
	// 						"serialNumberUnauthorisedByServer called by API ",
	// 						data?.serial_no,
	// 					);
	// 				} else {
	// 					api_buffer_storage({ data: addDevieAPIData, id: 1 });
	// 				}
	// 			}
	// 		} else {
	// 			offline_replace_storage({
	// 				data: updateValue,
	// 				id: 4,
	// 			});
	// 		}
	// 	})
	// 	.catch(async (err) => {
	// 		offline_replace_storage({
	// 			data: updateValue,
	// 			id: 4,
	// 		});
	// 	});
};

// const SwitchButtonFunc1 = async (
// 	updatedData,
// 	viewId,
// 	elementId,
// 	allDevices,
// 	selectedDeviceIndex,
// 	deviceStateUpdate,
// 	associative_devices,
// 	deviceIDLocal,
// ) => {
// 	const { Key, ToggleData } = updatedData;
// 	if (allDevices[selectedDeviceIndex]?.is_admin) {
// 		const connectivity =
// 			store.getState().deviceStatus_state.connection[allDevices[selectedDeviceIndex]?.serial_no]
// 				?.connection;

// 		if (connectivity) {
// 			switch (Key) {
// 				case "ServerOTA":
// 					try {
// 						var updateServerOTA_APIdata = {
// 							serial_no: allDevices[selectedDeviceIndex].serial_no,
// 							svr_ota: ToggleData,
// 						};
// 						updateServerOTA_APIdata(updateServerOTA_APIdata, MODULE_NUMBER[8] + "10")
// 							.then((res) => {
// 								if (res?.status == "success") {
// 									toastShowONOFF(
// 										ToggleData === true
// 											? Globalstrings.FirmwareUpdateThroughOnlineisEnable
// 											: Globalstrings.FirmwareUpdateThroughOnlineisDisable,
// 									);
// 									let modifyData = {
// 										svr_ota: ToggleData,
// 									};
// 									userDetailUpdate(userDetails, modifyData, MODULE_NUMBER[8] + "38");
// 								} else if (response.status_code == 1001) {
// 									serialNumberUnauthorisedByServer(data?.serial_no);
// 									saveConsole(
// 										infoLog,
// 										fileName,
// 										"serialNumberUnauthorisedByServer called by API ",
// 										data?.serial_no,
// 									);
// 								} else {
// 								}
// 							})
// 							.catch((err) => {
// 								toastShowONOFF(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 							});
// 					} catch (e) {
// 						//  saveConsole("error while updating svr_ota settings.js", e, "", "");
// 					}
// 					break;
// 				case "schedule_overide_for_auto_on_off":
// 					var deviceDetailsServerSync = {
// 						serial_no: deviceIDLocal,
// 						sch_ovr_auto_onoff: ToggleData,
// 						name: associative_devices[selectedDeviceIndex].name,
// 					};
// 					// settings_API_update_func1(deviceDetailsServerSync);
// 					var modifyData = {
// 						sch_ovr_auto_onoff: ToggleData,
// 					};
// 					await deviceStateUpdate(
// 						associative_devices,
// 						modifyData,
// 						deviceIDLocal,
// 						MODULE_NUMBER[8] + "11",
// 					);
// 					var data = {
// 						high_temp_thrs: Number(associative_devices[selectedDeviceIndex]?.high_temp_thrs),
// 						auto_onoff_enable: associative_devices[selectedDeviceIndex]?.auto_onoff_enable,
// 						low_temp_thrs: Number(associative_devices[selectedDeviceIndex]?.low_temp_thrs),
// 						sch_ovr_auto_onoff: ToggleData,
// 						// auto_off_enable:
// 						//   associative_devices[selectedDeviceIndex]?.auto_onoff_enable,
// 					};
// 					data.setorquery = 1;
// 					var { frame, trancact, datas } = await auto_OnOff_Temperature(data);
// 					sendSocketIOMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
// 					ToggleData
// 						? toastShowONOFF(Globalstrings.scheduleOverrideForAutoOffUpdatedSuccessfully)
// 						: toastShowONOFF(Globalstrings.scheudleOverrideFeatureDisabled);
// 					break;

// 				case "dev_led_quiet_mode":
// 					// var deviceDetailsServerSync = {
// 					//   serial_no: deviceIDLocal,
// 					//   dev_led_quiet_mode: ToggleData,
// 					//   name: associative_devices[selectedDeviceIndex].name
// 					// };
// 					// settings_API_update_func(deviceDetailsServerSync);
// 					var modifyData = {
// 						dev_led_quiet_mode: ToggleData,
// 					};
// 					await deviceStateUpdate(
// 						associative_devices,
// 						modifyData,
// 						deviceIDLocal,
// 						MODULE_NUMBER[8] + "12",
// 					);
// 					// var data = {
// 					//   high_temp_thrs:
// 					//     Number(associative_devices[selectedDeviceIndex]?.high_temp_thrs),
// 					//     auto_onoff_enable:
// 					//     associative_devices[selectedDeviceIndex]?.auto_onoff_enable,
// 					//     low_temp_thrs:
// 					//     Number(associative_devices[selectedDeviceIndex]?.low_temp_thrs),
// 					//     sch_ovr_auto_onoff: ToggleData,
// 					//   // auto_off_enable:
// 					//   //   associative_devices[selectedDeviceIndex]?.auto_onoff_enable,
// 					// };
// 					// data.setorquery = 1;
// 					var { frame, trancact, datas } = await let_quiet_mode(modifyData);
// 					// saveConsole("frame====== ====================>", frame);
// 					sendSocketIOMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
// 					ToggleData
// 						? toastShowONOFF(Globalstrings.QuietModeEnabled)
// 						: toastShowONOFF(Globalstrings.QuietModeDisabled);
// 					break;
// 				default:
// 			}
// 		} else {
// 			toastShowONOFF(Globalstrings.ConnectWithDeviceAndUpdateDataAgain);
// 		}
// 	} else {
// 		toastShowONOFF(Globalstrings.AdminUerOnlyCanChangeDeviceConfigurations);
// 	}
// };

export {
	RedirectButtonFunc,
	factoryResetAlert,
	// settings_API_update_func1,
	SwitchButtonFunc1,
	find_divice_Name_index1,
	routerDetailsData_handler1,
	router_credentials_update1,
	sendFactoryResetData,
};
