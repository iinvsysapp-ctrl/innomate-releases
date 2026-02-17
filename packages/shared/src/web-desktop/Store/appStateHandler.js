import ConnectionHandler from "../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import { internetState } from "../Application_Configuration_Modules/Pairing_Communication_Module/helper/NetworkListner";
import { api_buffer_storage } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import { deleteDevice } from "../Application_Configuration_Modules/api/auth/http_api";
import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
import {
	getAsyncStorage,
	setAsyncStorage,
	removeAsyncStorage,
} from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import {
	Default_Duration_ON,
	Default_Infinity_Toggle,
	Energy_Saving_Config,
	PRODUCT_TYPE,
} from "../constants";
import {
	CONSOLE_MODE,
	LOG_TYPE,
} from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
var appStateHandlerLog = "appStateHandler.js";

/**
 * @description updates user details data and associative devices data separately after login
 * @param {*} userDetailsResp
 * @param {*} user_id
 */
export const login_Data_Handler = async (userDetailsResp, user_id) => {
	saveConsole(
		appStateHandlerLog + ":lineNo login_Data_Handler ",
		userDetailsResp,
		user_id,
		JSON.stringify(userDetailsResp?.associative_devices)
	);
	let associative_devices = userDetailsResp?.associative_devices;
	delete userDetailsResp.associative_devices;
	associative_devices.forEach((element, index) => {
		element.max_alaram_supported = 0;
		element.device_OTA_State = 0;
		element.update_Status = "NotUpdated";
		element.IP_add = "";
		element.energy_config_mode = Energy_Saving_Config.E_Default.energy_config_mode;
	});

	let source = {
		firmwareAutoUpload: false,
		firmwareAutoDownload: false,
		svr_ota: PRODUCT_TYPE == "5" ? true : false,
		currentOTAIndex: 0,
		curCacheBuildNum: 0,
		latest_Bin_File_Length: null,
		latest_firmware_vrs: null,
		age: userDetailsResp?.age ? userDetailsResp?.age : "",
		gender: userDetailsResp?.gender ? userDetailsResp?.gender : "",
	};
	let returnedTarget = Object.assign(userDetailsResp, source);

	var user_Details = returnedTarget;
	try {
		// await AsyncStorage.setItem("userToken", user_id);
		await setAsyncStorage(
			["userDetails", "associativeDevices"],
			[user_Details, associative_devices],
			"login_Data_Handler appStateHandler.js"
		);
		ConnectionHandler.establishCommunication(associative_devices);
	} catch (e) {
		saveConsole("app.js error in async multi set and add settings data", e);
	}

	return { user_Details, associative_devices };
};

/**
 * @description updates user details data and associative devices data separately after login
 * @param {*} userDetailsResp
 * @param {*} user_id
 */
export const login_Handler = async (userDetailsResp, user_id) => {
	// saveConsole(
	//   appStateHandlerLog + ":lineNo login_Data_Handler ",
	//   userDetailsResp,
	//   user_id,
	//   JSON.stringify(userDetailsResp?.associative_devices)
	// );
	let associative_devices = [];
	// delete userDetailsResp.associative_devices;
	associative_devices.forEach((element, index) => {
		element.max_alaram_supported = 0;
		element.device_OTA_State = 0;
		element.update_Status = "NotUpdated";
		element.IP_add = "";
		element.energy_config_mode = Energy_Saving_Config.E_Default.energy_config_mode;
	});

	let source = {
		_id: user_id,
		firmwareAutoUpload: false,
		firmwareAutoDownload: false,
		svr_ota: PRODUCT_TYPE == "5" ? true : false,
		currentOTAIndex: 0,
		curCacheBuildNum: 0,
		latest_Bin_File_Length: null,
		latest_firmware_vrs: null,
	};
	let returnedTarget = Object.assign(userDetailsResp, source);

	var user_Details = returnedTarget;
	try {
		//   await AsyncStorage.setItem("userToken", user_id);

		await setAsyncStorage(
			["userDetails", "associativeDevices"],
			[user_Details, associative_devices],
			"login_Data_Handler appStateHandler.js"
		);
		ConnectionHandler.establishCommunication(associative_devices);
	} catch (e) {
		saveConsole("app.js error in async multi set and add settings data", e);
	}

	return { user_Details, associative_devices };
};
/**
 * @description Modifies device settings data with  associative_devices , settingsData and serial_no parameter
 * @param {*} associative_devices
 * @param {*} settingsData
 * @param {*} serial_no
 */

export const modifyAssociative_devices = async (
	associative_devices,
	sourceData,
	serial_no,
	module_number
) => {
	return new Promise(async (resolve, reject) => {
		var index = associative_devices?.findIndex(
			(asso_device) => asso_device.serial_no == serial_no
		);

		try {
			if (index != -1 && associative_devices && sourceData && serial_no) {
				var temp = { ...associative_devices[index] };

				try {
					var keys = Object.keys(sourceData);

					keys.forEach((element, index) => {
						if (element != null) {
							if (typeof temp[element] != "object") {
								temp[element] = sourceData[element];
							} else {
								if (temp[element] != null) {
									var a = temp[element];

									a = Object.assign(a, sourceData[element]);

									temp[element] = a;
								}
							}
						}
					});
				} catch (e) {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[1],
						module_number,
						`Data: temp  ${JSON.stringify(temp)} ` + `${e} `
					);
					//  saveConsole("Temp not update error", temp, e);
				}
				var new_associative_devices = [...associative_devices];
				new_associative_devices[index] = temp;

				resolve(new_associative_devices);
			} else {
				reject("Setting data update failed inside the else condition");
				saveConsole(LOG_TYPE[1], CONSOLE_MODE[1], module_number, `Data: index  ${index} `);
				// saveConsole("modifyDeviceSettings => parameters(index)", index);
			}
		} catch (e) {
			reject("Setting data update failed inside the catch");
			saveConsole(LOG_TYPE[2], CONSOLE_MODE[1], module_number, `Data:  ${e} `);
			//  saveConsole("UpdateDeviceSettingsParameter ERROR Part", e);
		}
	});
};
/**
 * @description Modifies user details  data with  userDetails , and source
 * @param {*}  userDetails
 * @param {*} sourceData
 */
export const ModifyUserDetailsFunc = (userDetails, sourceData) => {
	//  saveConsole("UserDetails modify function", userDetails, sourceData);
	return new Promise(async (resolve, reject) => {
		if (userDetails && sourceData) {
			let update = Object.assign(userDetails, sourceData);
			resolve(update);
		} else {
			reject("Data not found in details or source");
		}
	});
};

export const remove_StateUpdate = async (prevData, serial_no) => {
	let updatedData = { ...prevData };
	delete updatedData[serial_no];

	return updatedData;
};

export const remove_Device_Handler = async (data, loginState) => {
	saveConsole("file: App.js:358 , removeDevice: , data:", data);
	try {
		var associative_devices = await getAsyncStorage("associativeDevices");
		await ConnectionHandler.demolishConnection();
		saveConsole("associative_devices", associative_devices);
		var index = associative_devices?.findIndex(
			(asso_device) => asso_device.serial_no == data.serial_no
		);
		saveConsole("index", index);
		associative_devices.splice(index, 1);
		await ConnectionHandler.establishCommunication(associative_devices);
		const associative_devices_update = ["associativeDevices", associative_devices];
		try {
			await AsyncStorage.setItem("userToken", data.user_id);
			await setAsyncStorage(
				[associative_devices_update[0]],
				[associative_devices_update[1]],
				"setDevice app.js"
			);
			await removeAsyncStorage("OTA_Resume_status");
		} catch (e) {}
		if (loginState.userToken != "") {
			saveConsole("infoLog", "entering API1", data);
			deleteDevice(data)
				.then(async (response) => {
					saveConsole("deleteDevice check 1", response);
					if (response) {
						if (response.status == "success") {
						} else {
							saveConsole(response.status);
							api_buffer_storage({ data: data, id: 5 });
						}
					} else {
						saveConsole("deleteDevice check 2", response);
						api_buffer_storage({ data: data, id: 5 });
					}
				})
				.catch((error) => {
					saveConsole("deleteDevice check 3", error);
					api_buffer_storage({ data: data, id: 5 });
					if (!internetState) {
						toastShow(Globalstrings.CheckYourInternetConnection);
					} else {
						toastShow(Globalstrings.somethingWentWrong);
					}
				});
		}
	} catch (e) {
		saveConsole("error in removeDeviceHandler", e);
	}
};

export const removeUnusedAssoPram = (associative_devices) => {
	let asso_devices = [];
	associative_devices.forEach((element, index) => {
		let ele = { ...element };
		delete ele.localConnection;
		delete ele.serverConnection;
		delete ele.connection;
		asso_devices.push(ele);
	});
	return asso_devices;
};

export const heatingDurationUpdate = async (userId, data, type) => {
	switch (type) {
		case 0:
			// var duration = await getAsyncStorage('Temp_Heating_Duration')
			// duration = duration ? duration : {}
			// duration.userId = { serial_no : data }
			// setAsyncStorage(['Temp_Heating_Duration'],[duration], 'heatingDurationUpdate')
			break;
		case 1:
			break;
		default:
	}
};

export const connectivityStateUpdate = async (serial_no, data, type, prevData) => {
	const updatedData = {
		...prevData,
		[serial_no]: {
			serverConnection: type === "server" ? data : false,
			localConnection: type === "local" ? data : false,
			connection: (type === "server" ? data : false) || (type === "local" ? data : false),
		},
	};

	return updatedData;
};

export const onOffStateUpdate = async (serial_no, data, prevData) => {
	const updatedData = {
		...prevData,
		[serial_no]: data,
	};
	return updatedData;
};

export const loadingStateUpdate = async (serial_no, data, prevData, switchId) => {
	const updatedData = {
		...prevData,
		[serial_no]: {
			...prevData[serial_no],
			[switchId]: { loading: data },
		},
	};
	return updatedData;
};

export const removeLoadingHandler = async (serial_no, prevData) => {
	try {
		let updatedData = { ...prevData };

		delete updatedData[serial_no];

		return updatedData;
	} catch {
		saveConsole("removeLoadingHandler", serial_no, prevData);
	}
};

export const panelStateUpdate = async (serial_no, switchesInfo, prevData) => {
	const updatedData = {
		...prevData,
		[serial_no]: {
			...prevData[serial_no],
			...switchesInfo,
		},
	};
	return updatedData;
};

export const allpanelStateUpdate = async (switchesInfo) => {
	const updatedData = { ...switchesInfo };
	return updatedData;
};
