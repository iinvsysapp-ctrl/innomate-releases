import React from "react";
import {
	saveConsole,
	APSTA_mdns_provisioning,
	auto_OnOff_Temperature,
	let_quiet_mode,
	wifi_config_encode,
	deviceFactoryReset,
	Energy_Configuration_Feature,
	Energy_driver_Config_Data,
	APSTA_WIFI_CONFIG_ENCODE,
	apiService,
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
	store,
	setFactoryParams,
	DialogService,
	updateDeviceSettings,
} from "@packages/shared";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";

import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender";
import Globalstrings from "../Localisation/Localisation";
import { toastShow } from "../screenComponents/All_toast";
import EventEmitter from "react-native-eventemitter";
import { Energy_Saving_Config, PRODUCT_TYPE } from "../../constants";
import {
	certVersCompare,
	device_details_update_api,
	updateDeviceBasedOnIdAPI,
	UpdateServerOTA_API,
} from "../api/auth/http_api";
import { api_buffer_storage, offline_replace_storage } from "../commonFunctions/offlineBuffer";
import { removeNotificationData } from "../commonFunctions/Listeners";
import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
import {
	routerDetailsDelete,
	Routerinfo_availabilty,
	serialNumberUnauthorisedByServer,
} from "../commonFunctions/CallBack";
import ConnectionHandler from "../Pairing_Communication_Module/Communication_Module/establish_Communication";
import { BLE } from "../Pairing_Communication_Module/config/communicationConfig";
import Siri_Shortcuts from "../Component_Layer/SIRI-Shortcuts/SiriHelper";
import RetrySocketMsg_Timer from "@packages/shared/src/commonService/communicationModule/helper/communicationRetryHelper";
// import RetryMsg_Timer from "../Pairing_Communication_Module/Communication_Module/retry_Message";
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
	const { Key, updatedValue } = updatedData;
	switch (Key) {
		case "AutoONtemperature":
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
				low_temp_thrs: Number(updatedValue?.InputValue1),
			};
			data.setorquery = 1;
			var { frame, trancact } = await auto_OnOff_Temperature(data);

			sendMessage(frame, associative_devices[selectedDeviceIndex].serial_no, undefined, undefined, undefined, 48);
			updatedValue?.toggleValue
				? toastShow(Globalstrings.autoOnTemperatureUpdateSuccessfully)
				: toastShow(Globalstrings.autoPowerOnfeatureDisabled);

			break;
		case "heatingDurationOn":
			var deviceDetailServerSync = {
				serial_no: deviceIDLocal,
				heating_dur_usg_limit: updatedValue,
			};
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
			EventEmitter.emit("alldeviceUpdate", data);
			toastShow(Globalstrings.HearingDurationDataUpdatedLocally);
			break;
		case "heatingDurationOff":
			var modifyData = {
				inverse_schedule_dur: updatedValue?.duration_Value,
				infinityOn_Toggle: updatedValue?.infinity_Toggle_Value,
			};
			deviceStateUpdate(associative_devices, modifyData, deviceIDLocal, MODULE_NUMBER[8] + "9");
			var data = {
				serial_no: selectedDevice,
				inverse_schedule_dur: updatedValue?.duration_Value,
			};
			EventEmitter.emit("alldeviceUpdate", data);
			toastShow(Globalstrings.HearingDurationDataUpdatedLocally);
			break;
		case "lowVoltageConfig":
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
			sendMessage(
				frame,
				pairedDeviceId_Array[selectedDeviceIndex],
				undefined,
				undefined,
				undefined,
				61,
				trancact,
				data,
			);
			updatedValue?.toggleValue
				? toastShow(Globalstrings.lowVoltageEnableToast)
				: toastShow(Globalstrings.lowVoltageDisableToast);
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
			sendMessage(frame, pairedDeviceId_Array[selectedDeviceIndex], undefined, undefined, undefined, 61);
			updatedValue?.toggleValue
				? toastShow(Globalstrings.highVoltageEnableToast)
				: toastShow(Globalstrings.highVoltageDisableToast);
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

			sendMessage(frame, associative_devices[selectedDeviceIndex].serial_no, undefined, undefined, undefined, 69);
			toastShow(Globalstrings.Energysaving_toast);
			break;
		default:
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
	DialogService.show({
		model: 3,
		title: Globalstrings.deviceFactoryReset,
		desc: Globalstrings.BySelectingSelectedDeviceDataWillBeDeleted,
		but1Text: Globalstrings.cancel,
		but1Func: () => {},
		but2Text: Globalstrings.yes,
		but2Func: () => {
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
		},
	});
};

let factory_params = {};

//used in common packages recieveframack function
// if we want to move the send also we need centralise the ble connectivity in shared module also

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
			var { frame } = await deviceFactoryReset();
			transactionID = getTransaction();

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
			//need to retry timer support ble and server also
			await RetrySocketMsg_Timer.retries_Message_Function(
				frame,
				deviceIDLocal,
				transactionID,
				11,
				undefined,
				true,
				callback,
			);
			setFactoryParams(factory_params);
		} else {
			toastShow(Globalstrings.ConnectWithYourDeviceAndTryAgain);
		}
	} else {
		toastShow(Globalstrings.AdminUsersOnlyCanChangeDeviceConfigurations);
	}
};

// const deviceFactoryResetAPI = (serial_no) => {
// 	let payload = {
// 		serial_no: serial_no,
// 	};
// 	updateDeviceBasedOnIdAPI(payload, MODULE_NUMBER[8] + "42")
// 		.then((response) => {
// 			if (response) {
// 				if (response?.status == "success") {
// 				} else {
// 				}
// 			} else {
// 				api_buffer_storage({ data: payload, id: 8 });
// 			}
// 		})
// 		.catch(async (err) => {
// 			api_buffer_storage({ data: payload, id: 8 });
// 		});
// };

// const remove_schedule = async (serial_no) => {
// 	return new Promise(async (resolve, reject) => {
// 		try {
// 			var scheduleconfig = await getAsyncStorage("ScheduleConfig", MODULE_NUMBER[8] + "24");
// 			scheduleconfig = scheduleconfig ? scheduleconfig : {};

// 			if (scheduleconfig && scheduleconfig[serial_no]) {
// 				scheduleconfig[serial_no] = [];

// 				await setAsyncStorage(
// 					["ScheduleConfig"],
// 					[scheduleconfig],
// 					"remove_schedule ",
// 					MODULE_NUMBER[8] + "30",
// 				);
// 			}
// 			resolve(true);
// 		} catch (e) {
// 			7;
// 			reject(false);
// 		}
// 	});
// };

// const remove_geyzerdata = async (serial_no) => {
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

// 			if (periodic_data && periodic_data[serial_no]) {
// 				delete periodic_data[serial_no];
// 				await setAsyncStorage(
// 					["periodic_Compute_storage"],
// 					[periodic_data],
// 					"periodic_data " + Js,
// 					MODULE_NUMBER[8] + "31",
// 				);
// 			}
// 			if (temperature_data && temperature_data[serial_no]) {
// 				delete temperature_data[serial_no];
// 				await setAsyncStorage(
// 					["temperature_Compute_storage"],
// 					[temperature_data],
// 					"temperature_data " + Js,
// 					MODULE_NUMBER[8] + "32",
// 				);
// 			}
// 			if (Device_data && Device_data[serial_no]) {
// 				delete Device_data[serial_no];
// 				await setAsyncStorage(
// 					["Device_Info_Compute_storage"],
// 					[Device_data],
// 					"Device_data " + Js,
// 					MODULE_NUMBER[8] + "33",
// 				);
// 			}
// 			if (Device_Disconnect && Device_Disconnect[serial_no]) {
// 				delete Device_Disconnect[serial_no];
// 				await setAsyncStorage(
// 					["Device_app_disconnect_Compute_storage"],
// 					[Device_Disconnect],
// 					"Device_Disconnect " + Js,
// 					MODULE_NUMBER[8] + "34",
// 				);
// 			}

// 			if (geyzerSocketTemp && geyzerSocketTemp[serial_no]) {
// 				delete geyzerSocketTemp[serial_no];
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
	device_details_update_api(updateValue, MODULE_NUMBER[8] + "6")
		.then((response) => {
			if (response) {
				if (response?.status == "success") {
				} else {
					if (response.status_code == 1001) {
						serialNumberUnauthorisedByServer(data?.serial_no);
						saveConsole(
							infoLog,
							fileName,
							"serialNumberUnauthorisedByServer called by API ",
							data?.serial_no,
						);
					} else {
						api_buffer_storage({ data: addDevieAPIData, id: 1 });
					}
				}
			} else {
				offline_replace_storage({
					data: updateValue,
					id: 4,
				});
			}
		})
		.catch(async (err) => {
			offline_replace_storage({
				data: updateValue,
				id: 4,
			});
		});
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
// 						UpdateServerOTA_API(updateServerOTA_APIdata, MODULE_NUMBER[8] + "10")
// 							.then((res) => {
// 								if (res?.status == "success") {
// 									toastShow(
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
// 								toastShow(Globalstrings.SomethingWentWrongPleaseCheckYourInternetConnection);
// 							});
// 					} catch (e) {}
// 					break;
// 				case "schedule_overide_for_auto_on_off":
// 					var deviceDetailsServerSync = {
// 						serial_no: deviceIDLocal,
// 						sch_ovr_auto_onoff: ToggleData,
// 						name: associative_devices[selectedDeviceIndex].name,
// 					};
// 					settings_API_update_func1(deviceDetailsServerSync);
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
// 					};
// 					data.setorquery = 1;
// 					var { frame, trancact, datas } = await auto_OnOff_Temperature(data);
// 					sendMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
// 					ToggleData
// 						? toastShow(Globalstrings.scheduleOverrideForAutoOffUpdatedSuccessfully)
// 						: toastShow(Globalstrings.scheudleOverrideFeatureDisabled);
// 					break;

// 				case "dev_led_quiet_mode":
// 					var modifyData = {
// 						dev_led_quiet_mode: ToggleData,
// 					};
// 					await deviceStateUpdate(
// 						associative_devices,
// 						modifyData,
// 						deviceIDLocal,
// 						MODULE_NUMBER[8] + "12",
// 					);

// 					var { frame, trancact, datas } = await let_quiet_mode(modifyData);
// 					sendMessage(frame, associative_devices[selectedDeviceIndex].serial_no);
// 					ToggleData
// 						? toastShow(Globalstrings.QuietModeEnabled)
// 						: toastShow(Globalstrings.QuietModeDisabled);
// 					break;
// 				default:
// 			}
// 		} else {
// 			toastShow(Globalstrings.ConnectWithDeviceAndUpdateDataAgain);
// 		}
// 	} else {
// 		toastShow(Globalstrings.AdminUerOnlyCanChangeDeviceConfigurations);
// 	}
// };

const find_divice_Name_index1 = async (
	allDevices,
	setNoOfDevicePaired,
	setPairedDeviceName_Array,
	setPairedDeviceId_Array,
	setSelctedDevice,
	setSelctedDeviceIndex,
	selectedDeviceIndex,
) => {
	var associative_device_length = allDevices.length;
	var paired_Device_Name = [];
	var paired_Device_ID = [];
	allDevices.forEach((element) => {
		paired_Device_Name.push(element.name);
		paired_Device_ID.push(element.serial_no);
	});

	setNoOfDevicePaired(associative_device_length);

	setPairedDeviceName_Array(paired_Device_Name);

	setPairedDeviceId_Array(paired_Device_ID);
	setSelctedDevice(paired_Device_ID[selectedDeviceIndex]);
	setSelctedDeviceIndex(selectedDeviceIndex);
};

// const routerDetailsData_handler1 = async (
// 	data,
// 	deviceStateUpdate,
// 	allDevices,
// 	setLoading,
// 	associative_devices,
// 	selectedDeviceIndex,
// ) => {
// 	let routerDetailsData = await getRouterdetails();

// 	switch (data?.status) {
// 		case 0:
// 			switch (routerDetailsData?.action_cmd) {
// 				case 0:
// 					break;
// 				case 1:
// 					var allDevicesTemp = allDevices ? [...allDevices] : [];
// 					try {
// 						deviceStateUpdate(
// 							allDevicesTemp,
// 							{ router_ssid: "", router_mac: "" },
// 							allDevicesTemp[selectedDeviceIndex].serial_no,
// 							MODULE_NUMBER[8] + "17",
// 						);
// 					} catch (e) {}
// 					routerDetailsDelete(allDevicesTemp[selectedDeviceIndex]?.serial_no);
// 					router_credentials_API(
// 						allDevices[selectedDeviceIndex]?.serial_no,
// 						routerDetailsData.ssid,
// 						routerDetailsData.bssid,
// 						associative_devices,
// 						selectedDeviceIndex,
// 					);
// 					toastShow(Globalstrings.routerDetailsDeletedSuccessfully);
// 					setLoading(false);
// 					clearTimeout(router_fallback);
// 					break;
// 				case 2:
// 					toastShow(Globalstrings.routerDetailsUpdatedSuccessfully);
// 					break;
// 				case 3:
// 					toastShow(Globalstrings.routerDetailsUpdatedSuccessfully);
// 					break;
// 				default:
// 			}
// 			break;
// 		case 1:
// 			setLoading(false);
// 			clearTimeout(router_fallback);
// 			toastShow(Globalstrings.routerDetailsIsNotMatched);
// 			break;
// 		case 2:
// 			setLoading(false);
// 			clearTimeout(router_fallback);
// 			toastShow(Globalstrings.routerDetailsIsNotMatched);
// 			break;
// 		case 3:
// 			setLoading(false);
// 			clearTimeout(router_fallback);
// 			toastShow(Globalstrings.routerDetailsIsNotMatched);
// 			break;
// 		default:
// 	}
// };

const router_credentials_update1 = async (
	communicationStatusData,
	deviceStateUpdate,
	setAllDevices,
	setLoading,
	allDevices,
	selectedDeviceIndex,
	loaderFalse,
) => {
	var data = await getRouterConnectionStatus();
	let routerDetailsData = await getRouterdetails();

	var All_Devices = await getAllDeviceList();

	var allDevicesTemp = All_Devices ? [...All_Devices] : [];

	if (
		communicationStatusData?.app_id == allDevicesTemp[selectedDeviceIndex]?.app_id &&
		routerDetailsData != null
	) {
		if (
			routerDetailsData.action_cmd == 1 ||
			(routerDetailsData.action_cmd == 0 && data.router_conn_success == 0)
		) {
			if (
				routerDetailsData.action_cmd == 0 &&
				data.router_conn_success == 0 &&
				!routerDetailsData.force_remove_flag
			) {
				try {
					let updateData = {
						serial_no: allDevicesTemp[selectedDeviceIndex].serial_no,
						settings: {
							router_ssid: routerDetailsData?.ssid,
							router_mac: routerDetailsData.bssid,
						},
					};
					store.dispatch(updateDeviceSettings(updateData));

					// await deviceStateUpdate(
					// 	allDevicesTemp,
					// 	{
					// 		router_ssid: routerDetailsData?.ssid,
					// 		router_mac: routerDetailsData.bssid,
					// 	},
					// 	allDevicesTemp[selectedDeviceIndex].serial_no,
					// 	MODULE_NUMBER[8] + "18",
					// );
				} catch (e) {}
			}
			if (routerDetailsData.action_cmd == 1 && routerDetailsData.force_remove_flag) {
				let updateData = {
					serial_no: allDevicesTemp[selectedDeviceIndex].serial_no,
					settings: {
						router_ssid: "",
						router_mac: "",
					},
				};
				store.dispatch(updateDeviceSettings(updateData));
				// var source = {
				// 	router_ssid: "",
				// 	router_mac: "",
				// };
				// await deviceStateUpdate(
				// 	All_Devices,
				// 	source,
				// 	All_Devices[selectedDeviceIndex]?.serial_no,
				// 	MODULE_NUMBER[8] + "19",
				// );
			}
			if (routerDetailsData.action_cmd == 0 && !routerDetailsData.force_remove_flag) {
				try {
					let updateData = {
						serial_no: allDevicesTemp[selectedDeviceIndex].serial_no,
						settings: {
							router_ssid: routerDetailsData?.ssid,
							router_mac: routerDetailsData.bssid,
						},
					};
					store.dispatch(updateDeviceSettings(updateData));
					// await deviceStateUpdate(
					// 	allDevicesTemp,
					// 	{
					// 		router_ssid: routerDetailsData?.ssid,
					// 		router_mac: routerDetailsData.bssid,
					// 	},
					// 	allDevicesTemp[selectedDeviceIndex].serial_no,
					// 	MODULE_NUMBER[8] + "20",
					// );
				} catch (e) {}
			}
			var allDevicesTemp = All_Devices ? [...All_Devices] : [];

			if (communicationStatusData.app_id == All_Devices[selectedDeviceIndex]?.app_id) {
				routerDetailsData.action_cmd == 1
					? toastShow(Globalstrings.RouterRemovedSuccessfully)
					: toastShow(Globalstrings.RouterAddedSuccessfully);
				setTimeout(() => {
					AbstractForceServerConnection(allDevices);
				}, 1000);
			}
			setAllDevices(allDevicesTemp);
			console.log("case 1", routerDetailsData, "data", data, allDevicesTemp);
		} else if (
			routerDetailsData.action_cmd == 2 &&
			data.router_conn_success == 0 &&
			!routerDetailsData.force_remove_flag
		) {
			allDevicesTemp = All_Devices ? [...All_Devices] : [];

			if (communicationStatusData.app_id == All_Devices[selectedDeviceIndex]?.app_id) {
				if (communicationStatusData?.previousSSID != routerDetailsData?.ssid) {
					//user given router credential (ssid) should not be in previousSSID, if it is there then device failed to connect that ssid and reverting to old router
					routerDetailsData.action_cmd == 2
						? toastShow(Globalstrings.CredentialsUpdatedSuccesfully)
						: null;
				}

				allDevicesTemp[selectedDeviceIndex].router_ssid = routerDetailsData?.ssid;
				allDevicesTemp[selectedDeviceIndex].router_mac = routerDetailsData?.bssid;
				console.log("case 2", routerDetailsData, "data", data, allDevicesTemp);
				setTimeout(() => {
					AbstractForceServerConnection(allDevicesTemp);
				}, 1000);
			}
			setAllDevices(allDevicesTemp);
			try {
				let updateData = {
					serial_no: allDevicesTemp[selectedDeviceIndex].serial_no,
					settings: {
						router_ssid: communicationStatusData?.ssid,
						router_mac: communicationStatusData?.bssid,
					},
				};
				store.dispatch(updateDeviceSettings(updateData));
				// await deviceStateUpdate(
				// 	allDevicesTemp,
				// 	{
				// 		router_ssid: communicationStatusData?.ssid,
				// 		router_mac: communicationStatusData?.bssid,
				// 	},
				// 	allDevicesTemp[selectedDeviceIndex].serial_no,
				// 	MODULE_NUMBER[8] + "21",
				// );
			} catch (e) {}
		} else if (routerDetailsData.action_cmd == 2 && !data.router_conn_success == 0) {
			if (communicationStatusData.app_id == All_Devices[selectedDeviceIndex]?.app_id) {
				toastShow(Globalstrings.CanConnectWithYourRouterTryAgain);
				setTimeout(() => {
					AbstractForceServerConnection(allDevices);
				}, 1000);
			}
			console.log("case 3", routerDetailsData, "data", data, allDevicesTemp);
		} else {
			var arr = [0, 2];
			routerDetailsData.action_cmd == 1
				? (setLoading(false), clearTimeout(router_fallback))
				: arr.includes(routerDetailsData?.action_cmd) && "fallback_check" in data
				? (setLoading(false), clearTimeout(router_fallback))
				: null;
			if (communicationStatusData.app_id == allDevices[selectedDeviceIndex]?.app_id) {
				routerDetailsData.action_cmd == 1
					? toastShow(Globalstrings.CanRemoveRouterTryAgain)
					: arr.includes(routerDetailsData.action_cmd) && data.router_conn_failure
					? toastShow(Globalstrings.CanConnectWithYourRouterTryAgain)
					: arr.includes(routerDetailsData.action_cmd) && data.router_conn_process
					? toastShow(Globalstrings.ConnectionInProgressPleaseWait)
					: null;
				setTimeout(() => {
					AbstractForceServerConnection(allDevices);
				}, 1000);
			}
			console.log("case 4", routerDetailsData, "data", data, allDevicesTemp);
		}

		router_credentials_API(
			All_Devices[selectedDeviceIndex]?.serial_no,
			routerDetailsData.ssid,
			routerDetailsData.bssid,
			allDevices,
			selectedDeviceIndex,
		);
	} else {
	}
	if (loaderFalse) {
		setLoading(false);
	}
	setRouterdetails(null);
};

const retryDelay = (ms) => new Promise((res) => setTimeout(res, ms));

const AbstractForceServerConnection = async (allDevices) => {
	switch (PRODUCT_TYPE) {
		case "5":
			console.log("Innomate Force Server Connection Restarting Socket", allDevices);
			await ConnectionHandler.demolishConnection();
			await retryDelay(2000);
			ConnectionHandler.establishCommunication([...allDevices], false);
			break;
		default:
			break;
	}
};

const router_credentials_API = (
	serial_no,
	ssid,
	macid,
	associative_devices,
	selectedDeviceIndex,
) => {
	var data = {
		serial_no: serial_no,
		router_ssid: ssid,
		router_mac: macid,
		name: associative_devices[selectedDeviceIndex].name,
	};

	device_details_update_api(data, MODULE_NUMBER[8] + "14")
		.then((response) => {
			if (response) {
				if (response?.status == "success") {
				} else {
					if (response.status_code == 1001) {
						serialNumberUnauthorisedByServer(data?.serial_no);
						saveConsole(
							infoLog,
							fileName,
							"serialNumberUnauthorisedByServer called by API ",
							data?.serial_no,
						);
					}
				}
			} else {
				offline_replace_storage({
					data: data,
					id: 4,
				});
			}
		})
		.catch((error) => {
			offline_replace_storage({
				data: data,
				id: 4,
			});
		});
};

const send_router_credentials1 = async (
	datas,
	allDevices,
	setLoading,
	forceUpdate,
	associative_devices,
	selectedDeviceIndex,
	startTimer,
) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[8] + "13",
		`send_router_credentials1 data: ${JSON.stringify(datas)} ` +
			`Associative_Device: ${JSON.stringify(associative_devices)} ` +
			`All_Device: ${JSON.stringify(allDevices)}`,
	);

	if (datas.bssid == null) {
		datas.bssid = "";
	}
	if (datas.wifiFrequency == null) {
		datas.wifiFrequency = 2;
	}
	if (datas?.action_cmd == 1) {
		datas.ssid = associative_devices[selectedDeviceIndex].router_ssid;
		datas.bssid = "0:0:0:0:0:0";
	}
	setRouterdetails(datas);
	var currentConnection = ConnectionHandler.connectionStatus.get(
		allDevices[selectedDeviceIndex]?.serial_no,
	);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[8] + "14",
		`Data: ${JSON.stringify(currentConnection)} data ${JSON.stringify(datas)}`,
	);
	const connectivity =
		store.getState().deviceStatus_state.connection[allDevices[selectedDeviceIndex]?.serial_no]
			?.connection;
	if (connectivity && currentConnection == BLE) {
		const encoder =
			datas.action_cmd === 0 && !datas.force_remove_flag
				? APSTA_WIFI_CONFIG_ENCODE
				: wifi_config_encode;
		var { frame } = await encoder(
			datas?.bssid,
			datas?.ssid,
			datas?.Password,
			datas?.action_cmd,
			allDevices[selectedDeviceIndex].app_id,
		);
		Routerinfo_availabilty(1, datas);
		saveConsole("ROUTER MESSAGE SEND 14", datas, "", "");
		setIsModifyRouter(true);
		startTimer();
		sendMessage(
			frame,
			allDevices[selectedDeviceIndex]?.serial_no,
			undefined,
			undefined,
			undefined,
			14,
		)
			.then(
				(res) => {},
				(err) => {},
			)
			.catch((err) => {});
	} else {
		currentConnection == BLE
			? (toastShow(Globalstrings.ConnectWithYourDeviceAndTryAgain), setLoading(false))
			: (toastShow(Globalstrings.PleaseConnectYourDeviceViaBluetoothTurnOffWifiConnection),
			  setLoading(false));
	}
};

const updateRouterDetails1 = async (data, deviceStateUpdate, forceUpdate) => {
	try {
		await deviceStateUpdate(
			associative_devices,
			data,
			data[selectedDeviceIndex]?.serial_no,
			MODULE_NUMBER[8] + "36",
		);
	} catch (e) {}
	forceUpdate();
};

const router_provisioning_fallback = (setLoading) => {
	router_fallback = setTimeout(() => {
		setLoading(false);
	}, 12000);
};

const dyn_version_check_API1 = (
	deviceStateUpdate,
	associative_devices,
	selectedDeviceIndex,
) => {
	certVersCompare(MODULE_NUMBER[8] + "22")
		.then(async (resp) => {
			var parsedResp = JSON.parse(resp);
			if (parsedResp?.status == "success") {
				await deviceStateUpdate(
					associative_devices,
					{
						latest_cert_vrs: parsedResp?.data[0]?.Cert_ver,
						srv_vrs: parsedResp?.data[0]?.server_ver,
						srv_typ: parsedResp?.data[0]?.servertype,
						cert_expiry: parsedResp?.data[0]?.expiration,
					},
					associative_devices[selectedDeviceIndex]?.serial_no,
					MODULE_NUMBER[8] + "16",
				);
			}
		})
		.catch((e) => {});
};

export {
	RedirectButtonFunc,
	factoryResetAlert,
	settings_API_update_func1,
	// SwitchButtonFunc1,
	find_divice_Name_index1,
	// routerDetailsData_handler1,
	router_credentials_update1,
	send_router_credentials1,
	updateRouterDetails1,
	dyn_version_check_API1,
	sendFactoryResetData,
};
