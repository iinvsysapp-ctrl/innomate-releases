import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender";
import Globalstrings from "../Localisation/Localisation";
import ConnectionHandler from "../Pairing_Communication_Module/Communication_Module/establish_Communication";

import {
	get_auth_sync,
	getAllDeviceList,
	getAuthStatus,
	getEntered_SSID,
	getRouter_status,
	set_auth_sync,
	setAuthStatus,
	setEntered_SSID,
	saveConsole,
	store,
	setLoader,
	setAllDevicesList,
	panel_info_query,
	admin_provisioning,
	authenticationVerify,
	connectMessage,
	connectivityPriority,
	server_Intial_Querydata,
	test_Message,
	device_info_query,
	appEventEmitter,
	DialogService,
} from "@packages/shared";
import EventEmitter from "react-native-eventemitter";
import {
	api_buffer_storage,
	device_buffer,
	remove_api_buffer,
	remove_API_Buffer,
} from "../commonFunctions/offlineBuffer";
import { addAppidAPI, device_details_update_api, edit_admin } from "../api/auth/http_api";
import { store_app_id } from "../../components/Appid_handling";
import { showAlertWithoutCancel } from "../Pairing_Communication_Module/Worker_module/Wifi_manager";
import handler from "../Pairing_Communication_Module/Communication_Module/establish_Communication";
import { SERVER } from "../Pairing_Communication_Module/config/communicationConfig";
import { getAsyncStorage, setAsyncStorage } from "./common_appStateHandler";
import { Cron_AI_ML_Diff_Date, PRODUCT_TYPE } from "../../constants";
import { destroyParticularClient } from "../Pairing_Communication_Module/Communication_Module/tcpSocket/Socket";
import {
	API_IDS,
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../commonConfiguration/commonConstants";
import Siri_Shortcuts from "../Component_Layer/SIRI-Shortcuts/SiriHelper";
import { findIndexConfig } from "../Logic_Layer/logicMethod";
const infoLog = "[info] ";
const errorLog = "[err ] ";
const JSFile = "callBack.js ";
var admin_paylaod = {};
// var isauth_done = false;
var remove_device_var;
let remove_device_serial_no;
var router_provisioning_info = null;
var Js = "Callback.js";

export const remove_device_callback = (time, serial_no) => {
	remove_device_serial_no = serial_no;
	remove_device_var = setTimeout(() => {
		appEventEmitter.emit("removeDevice_redirection", {
			device_redirected: true,
			serial_no: remove_device_serial_no,
			alertType: 2,
		});
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[13] + "30",
			`Data: Remove device fallback executed ${serial_no}`,
		);
	}, time);
};

export const appIdResponce = async (data, serial_no) => {
	//need to change based on multi user server broadcasting message

	let authResponseCurrentState = await get_auth_sync(serial_no);

	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "7",
		`Data: App id fallback responce and Current state for authendication ${JSON.stringify(
			data,
		)} ${serial_no} ${JSON.stringify(authResponseCurrentState)}`,
	);
	if (authResponseCurrentState?.authState) {
		if (data.add_status || data.replace_status) {
			try {
				set_auth_sync(false, serial_no);
				var associative_devices = getAllDeviceList();
				var index = associative_devices?.findIndex(function (element) {
					return element.serial_no == serial_no;
				});
				if (index >= 0) {
					associative_devices[index].app_id = data.app_id;
					associative_devices[index].token_key = data.token_key;

					associative_devices[index].is_appid_exist = false;
					var app_id = associative_devices[index].app_id;
					var token_key = associative_devices[index].token_key;

					store_app_id(serial_no, data.app_id, data.token_key);
					// EventEmitter.emit("alldeviceUpdate", data);
					setAllDevicesList(associative_devices);
					const user_id = store.getState()?.user_state?.user_id;
					appidupdateAPI(serial_no, user_id, data.app_id, data.token_key);
					// var { frame, data } = await admin_provisioning({
					// 	token: token_key,
					// 	app_id: app_id,
					// 	set1: 0,
					// 	set2: 1,
					// });
					// app_id && associative_devices[index].is_admin ? (admin_paylaod[serial_no] = frame) : null;
					// let currentConnection = ConnectionHandler.messageSendingStatus.get(serial_no);

					let currentConnection =
						store.getState().deviceStatus_state.connection[associative_devices[index]?.serial_no]
							?.serverConnection;

					if (PRODUCT_TYPE == "5" && currentConnection == true) {
						initial_ServerConnection_Data1(
							serial_no,
							token_key,
							app_id,
							associative_devices[index]?.product_id,
						);
					} else {
						var authVerification = await authenticationVerify(
							app_id,
							token_key,
							associative_devices[index]?.is_admin,
							serial_no,
						);
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[6],
							MODULE_NUMBER[13] + "30",
							`Data: Authendication payload  ${JSON.stringify(authVerification)} ${serial_no}`,
						);
						appEventEmitter.emit(
							"SendBLEMessage",
							authVerification.frame,
							serial_no,
							data?.interFace,
							1,
							undefined,
							35,
							authVerification.trancact,
							authVerification.data,
						);
					}
				}
			} catch (e) {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[13] + "9",
					`Error : Error occured App_Id Responce ${JSON.stringify(e)}`,
				);
			}
		}
	} else {
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[6],
			MODULE_NUMBER[13] + "10",
			`Data: Un_authorized response received in app_id response ${JSON.stringify(
				data,
			)} ${serial_no}`,
		);
	}
};

/**
 *
  @param {} data
  @param {} serial_no
 */
export const appID_full = (data, serial_no) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "11",
		`Data: Max user limits reached ${JSON.stringify(data)} ${serial_no}`,
	);
	if (data.full_status) {
		try {
			DialogService.show({
				model: 3,
				title: Globalstrings.UsersLimitReached,
				desc:
					Globalstrings.UsersInTheDeviceHasReachedMaximumLimitDoYouWantToRemoveRarelyUsedUserAndAddYour,
				but2Text: Globalstrings.ok,
				but2Func: async () => {
					appEventEmitter.emit("removeDevice_redirection", {
						device_redirected: true,
						serial_no: serial_no,
						alertType: 3,
					});
				},
			});
			//  Alert.alert(
			//   Globalstrings.UsersLimitReached,
			//   Globalstrings.UsersInTheDeviceHasReachedMaximumLimitDoYouWantToRemoveRarelyUsedUserAndAddYour,
			//   [
			//    {
			//     text: Globalstrings.ok,
			//     onPress: async () => {
			//      appEventEmitter.emit("removeDevice_redirection", {
			//       device_redirected: true,
			//       serial_no: serial_no,
			//       alertType: 3,
			//      });
			//     },
			//    },
			//   ]
			//  );
		} catch (e) {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "12",
				`Error : Error occured in App_ID full status ${JSON.stringify(e)}`,
			);
		}
	}
};

export const maxuser_reached = async (data) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "13",
		`Data: Entering into Maxuser reached Alert call ${JSON.stringify(data)}`,
	);

	DialogService.show({
		model: 3,
		title: Globalstrings.UsersLimitReached,
		desc:
			Globalstrings.UsersInTheDeviceHasReachedMaximumLimitDoYouWantToRemoveRarelyUsedUserAndAddYour,
		but2Text: Globalstrings.ok,
		but2Func: async () => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "14",
				`Data: Ok pressed for app id full notification`,
			);
		},
	});

	//  Alert.alert(Globalstrings.UsersLimitReached, Globalstrings.Max_User_Limit_Text, [
	//   {
	//    text: Globalstrings.ok,
	//    onPress: async () => {
	//     saveConsole(
	//      LOG_TYPE[0],
	//      CONSOLE_MODE[6],
	//      MODULE_NUMBER[13] + "14",
	//      `Data: Ok pressed for app id full notification`
	//     );
	//    },
	//   },
	//  ]);
};

/**
 *
 * @param {*} serial_No
 */
export const AI_ML_RequestCheck = async (serial_No) => {
	let Pre_AIML_Check = await getAsyncStorage("AI_ML_Schedule");
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[22] + "15",
		`Data: AI_ML_RequestCheck function ${serial_No} ${JSON.stringify(Pre_AIML_Check)}`,
	);
	if (Pre_AIML_Check && Pre_AIML_Check[serial_No]) {
		let diff_Value = new Date(Date.now()) - Pre_AIML_Check[serial_No].TimeStamp;
		diff_Value = Math.floor(diff_Value / (1000 * 60 * 60 * 24));
		if (diff_Value >= Cron_AI_ML_Diff_Date) {
			var { frame, trancact, data } = await device_info_query();
			sendMessage(frame, serial_No, undefined, undefined, undefined, 12, trancact, data)
				.then(async () => {
					Pre_AIML_Check[serial_No].TimeStamp = new Date(Date.now());
					await setAsyncStorage(["AI_ML_Schedule"], [Pre_AIML_Check]);
				})
				.catch((err) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[22] + "16",
						`Error: Error occured AI_ML_Request Check ${JSON.stringify(err)}`,
					);
				});
		}
	} else {
		Pre_AIML_Check = Pre_AIML_Check ? Pre_AIML_Check : {};
		var { frame, trancact, data } = await device_info_query();
		sendMessage(frame, serial_No, undefined, undefined, undefined, 12, trancact, data)
			.then(async () => {
				Pre_AIML_Check[serial_No] = {
					TimeStamp: new Date(Date.now()),
				};
				await setAsyncStorage(["AI_ML_Schedule"], [Pre_AIML_Check]);
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[22] + "17",
					`Error : Error occured AI_ML_Request check ${JSON.stringify(err)}`,
				);
			});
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

export const authCallBack = async (data, serial_no) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "20",
		`Data: Authentication message response from the device ${JSON.stringify(data)} ${serial_no}`,
	);
	try {
		appEventEmitter.emit("AuthenticationSuccessCheck", serial_no);
		if (data.key_verified_sts) {
			//  isauth_done = true;
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "21",
				`Data: Authentication success response ${JSON.stringify(data)} ${serial_no}`,
			);
			appEventEmitter.emit("device_schedule_updated");
			if (data?.interFace != SERVER) {
				setAuthStatus(serial_no, 1);
			}

			let associative_devices = await getAllDeviceList();
			let index = findIndexConfig(associative_devices, serial_no);
			// if (PRODUCT_TYPE != "5") {
			var { frame, trancact } = await connectMessage(
				serial_no,
				associative_devices[index].product_id,
			);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "21",
				`Data: Application initiate the initial query ${JSON.stringify(frame)} ${serial_no}`,
			);
			sendMessage(
				frame,
				serial_no,
				data?.interFace,
				undefined,
				undefined,
				[26, 48, 47, 46, 11],
				trancact,
				"",
			);
			device_buffer(serial_no);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "22",
				`Data: Admin provision payload info ${JSON.stringify(admin_paylaod)} ${JSON.stringify(
					admin_paylaod[serial_no],
				)}`,
			);
			admin_paylaod[serial_no]
				? sendMessage(
						admin_paylaod[serial_no],
						serial_no,
						data?.interFace,
						undefined,
						undefined,
						36,
						0,
						"",
				  )
				: null;
			AI_ML_RequestCheck(serial_no);
			// }
			appEventEmitter.emit("loaderCallFunc", serial_no, false, 0, 1);
			appEventEmitter.emit("deviceAuthStatusCallFunc", serial_no, false, 1);

			setTimeout(() => {
				Siri_Shortcuts.handleVAAction(serial_no);
			}, 1000);

			store.dispatch(setLoader(false));
		} else if (data.sts == 3) {
			// unmathced serial number
			//close socket connection for the serial number
			destroyParticularClient(serial_no);
			//update the all device
			let source = {
				serial_no: serial_no,
				IP_add: "",
			};
			EventEmitter.emit("alldeviceUpdate", source);
			//update the establishcommunication status
			let associative_devices = getAllDeviceList();
			associative_devices = associative_devices ? associative_devices : [];
			let index = associative_devices?.findIndex(function (element) {
				return element.serial_no == serial_no;
			});
			if (index != -1) {
				associative_devices[index].IP_add = "";
			}
			await updateCommuniation(associative_devices);
		} else {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "23",
				`Data: Authentication failed response from the device ${JSON.stringify(
					data,
				)} ${serial_no} `,
			);
			setAuthStatus(serial_no, 0);
			// toastShow(Globalstrings.AuthenticationFailedByTheDeviceRemoveAndRepairTheDevice);

			DialogService.show({
				model: 3,
				title: Globalstrings.alert,
				desc: Globalstrings.AuthenticationFailedByTheDeviceRemoveAndRepairTheDevice,

				but2Text: Globalstrings.ok,
				but2Func: async () => {
					appEventEmitter.emit("removeDevice_redirection", {
						device_redirected: true,
						serial_no: serial_no,
						alertType: 3,
					});
				},
			});

			//  Alert.alert(
			//   Globalstrings.AuthenticationAlert,
			//   Globalstrings.AuthenticationFailedByTheDeviceRemoveAndRepairTheDevice,
			//   [
			//    {
			//     text: Globalstrings.ok,
			//     onPress: async () => {
			//      appEventEmitter.emit("removeDevice_redirection", {
			//       device_redirected: true,
			//       serial_no: serial_no,
			//       alertType: 3,
			//      });
			//     },
			//    },
			//   ]
			//  );
		}
	} catch (e) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[13] + "24",
			`Error: Error occured in Authentication response ${JSON.stringify(e)}`,
		);
	}
};

// export const device_config_storage = async (data) => {
//   saveConsole("callback js", "device config storage fucntion", data);
//   // EventEmitter.emit("alldeviceUpdate", data);
// };

export const admin_config_update = async (data, serialNO) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "24",
		`Data: Admin config storage fucntion ${JSON.stringify(data)} ${serialNO} `,
	);
	const user_id = store.getState()?.user_state?.user_id;
	data.added_success ? (admin_paylaod[serialNO] = null) : null;
	var associative_devices = getAllDeviceList();
	associative_devices = associative_devices ? associative_devices : [];
	var index = associative_devices?.findIndex(function (element) {
		return element.serial_no === serialNO;
	});
	if (index >= 0 && associative_devices[index]?.is_admin && data?.prime_mode_enable) {
		associative_devices[index].is_admin = data.prime_mode_enable;
		let admin_update = {
			prime_mode_enable: data.prime_mode_enable,
			serial_no: serialNO,
		};
		EventEmitter.emit("alldeviceUpdate", admin_update);
		admineditdetails(data.prime_mode_enable, serialNO, user_id);
	}
	//while removing admin user Device will assign the new admin then check our app_id then assigned to it
	if (index >= 0 && data?.added_success && associative_devices[index]?.app_id == data?.app_id) {
		associative_devices[index].is_admin = true;
		let admin_update = { prime_mode_enable: true, serial_no: serialNO };
		EventEmitter.emit("alldeviceUpdate", admin_update);
		admineditdetails(true, serialNO, user_id);
	} else {
		if (
			index >= 0 &&
			associative_devices[index]?.is_admin &&
			data?.remove_success &&
			associative_devices[index]?.app_id == data?.app_id
		) {
			associative_devices[index].is_admin = false;
			let admin_update = { prime_mode_enable: false, serial_no: serialNO };
			EventEmitter.emit("alldeviceUpdate", admin_update);
			EventEmitter.emit("adminRemove", data);
			admineditdetails(false, serialNO, user_id);
		} else {
			if (index >= 0 && associative_devices[index]?.app_id == data?.app_id) {
				EventEmitter.emit("adminRemove", data);
			} else {
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE[6],
					MODULE_NUMBER[13] + "25",
					`Invalid: This is not our app_id, admin message ${JSON.stringify(data)} ${
						associative_devices[index]?.app_id
					}`,
				);
			}
		}
	}
};

const admineditdetails = (is_admin, serial_no, user) => {
	var data = {
		serial_no: serial_no,
		user_id: user,
		is_admin: is_admin,
	};
	if (PRODUCT_TYPE !== "5") {
		edit_admin(data, API_IDS[5] + "1")
			.then((response) => {
				if (!response) {
					api_buffer_storage({ data: data, id: 2 });
				} else if (response.status_code == 1001) {
					// serialNumberUnauthorisedByServer(data?.serial_no);
					saveConsole(
						infoLog,
						fileName,
						"serialNumberUnauthorisedByServer called by API ",
						data?.serial_no,
					);
				} else {
				}
				//    !response ? api_buffer_storage({ data: data, id: 2 }) : "";
			})
			.catch((e) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[13] + "27",
					`Error : Error occured in Admin API response ${JSON.stringify(e)}`,
				);
			});
	}
};

export const appidupdateAPI = (serial_no, userid, app_id, token_key) => {
	var payload = {
		serial_no: serial_no,
		user_id: userid,
		app_id: app_id,
		token_key: token_key,
	};

	addAppidAPI(payload, API_IDS[6] + "2")
		.then((response) => {
			if (!response) {
				api_buffer_storage({ data: payload, id: 3 });
			} else if (response.status_code == 1001) {
				// serialNumberUnauthorisedByServer(data?.serial_no);
				saveConsole(
					infoLog,
					fileName,
					"serialNumberUnauthorisedByServer called by API ",
					data?.serial_no,
				);
			} else {
			}
			//    !response ? api_buffer_storage({ data: payload, id: 3 }) : "";
		})
		.catch((error) => {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "29",
				`Error : Error occured in  App_ID API response ${JSON.stringify(error)}`,
			);
		});
};

export const router_config_update = async (data, serial_no) => {
	var associative_devices = getAllDeviceList();
	associative_devices = associative_devices ? associative_devices : {};
	var index = associative_devices?.findIndex(function (element) {
		return element.serial_no == serial_no;
	});
	if (index >= 0 && associative_devices[index]) {
		associative_devices[index].router_ssid = data.action_cmd != 1 ? data.ssid : "";
		associative_devices[index].router_mac = data.action_cmd != 1 ? data.bssid : "";
		EventEmitter.emit("alldeviceUpdate", data);
		router_credentials_update(
			serial_no,
			data.action_cmd != 1 ? data.ssid : "",
			data.action_cmd != 1 ? data.bssid : "",
			associative_devices[index]?.name,
		);
	}
};

export const Routerinfo_availabilty = (cmd, data) => {
	if (cmd == 1) {
		router_provisioning_info = data;
	} else return router_provisioning_info;
};

const retryDelay = (ms) => new Promise((res) => setTimeout(res, ms));

const abstractRouterSwitch = async (associative_devices) => {
	switch (PRODUCT_TYPE) {
		case "5":
			await handler.demolishConnection();
			await retryDelay(2000);
			handler.establishCommunication(associative_devices);
			break;
		default:
			break;
	}
};

export const communicationStatusUpdate = (communicationStatusData) => {
	if (communicationStatusData?.router_conn_success == 0) {
		routerConnectionSuccess(communicationStatusData.serial_no, communicationStatusData);
	} else {
		routerConnectionFailAlert(communicationStatusData.serial_no, communicationStatusData);
	}
};

//connect_state 0 - means fail 1 - means success 255 - means inprogress
export const routerConnectionFailAlert = async (serialNumber, communicationStatusData) => {
	let wifi_ap_mode = 1;
	let wifi_AP_STA_mode = 0;
	let RouterName = "";
	let frame = await connectivityPriority((wifi_ap_mode = 1), (wifi_AP_STA_mode = 0));
	saveConsole(
		infoLog,
		JSFile,
		"Router connection response from the device ",
		JSON.stringify(communicationStatusData),
	);
	sendMessage(frame, serialNumber, undefined, undefined, undefined, 5, "", "");
	// let associative_devices = await getAsyncStorage("associativeDevices");
	let associative_devices = await getAllDeviceList();
	associative_devices = associative_devices ? associative_devices : [];
	let index = associative_devices?.findIndex(function (element) {
		return element.serial_no == serialNumber;
	});

	RouterName = associative_devices[index].router_ssid;

	if (index != -1 && communicationStatusData?.force_remove_flag) {
		associative_devices[index].router_ssid = "";
		associative_devices[index].router_mac = "";
		// EventEmitter.emit("RouterDetailsUpdateData", sourceData, serialNumber);

		let updateData = {
			serial_no: serialNumber,
			task: "routerfailupdate",
		};
		EventEmitter.emit("allDeviceStatus", updateData);
		abstractRouterSwitch(associative_devices);
	}

	let authStatus = await getAuthStatus(serialNumber);
	let RouterRepeat_State = getRouter_status();

	saveConsole(
		infoLog,
		JSFile,
		"Router information updated to the communication state " + RouterName + authStatus,
		JSON.stringify(RouterRepeat_State) + JSON.stringify(associative_devices),
	);

	if (
		!communicationStatusData?.router_conn_success == 0 &&
		RouterName == "" &&
		communicationStatusData?.connect_state != 255
		// &&
		// RouterRepeat_State[serialNumber]?.state == 1
	) {
		let entered_SSID = getEntered_SSID();
		EventEmitter.emit("SettingsLoader", false);
		showAlertWithoutCancel(
			Globalstrings.deviceCouldNotConnectWithRouter,
			Globalstrings.formatString(
				Globalstrings.deviceCouldNotConnectWithRouterDes,
				entered_SSID ? entered_SSID : RouterName,
			),
		);
	}

	RouterName != "" &&
		RouterName != communicationStatusData?.ssid &&
		abstractRouterSwitch(associative_devices);

	if (RouterName != "" && authStatus && communicationStatusData?.connect_state != 255) {
		saveConsole(
			"Router failed Update RouterName , authStatus , communicationStatusData?.connect_state",
			RouterName,
			authStatus,
			communicationStatusData?.connect_state,
		);
		communicationStatusData?.force_remove_flag &&
			(await router_credentials_update(serialNumber, "", "", associative_devices[index]?.name)); //modify router fail or remove forceflag
		// abstractRouterSwitch(associative_devices);// product 5 this function was triggering socket connection so I comment this // by thilak
		updateCommuniation(associative_devices);
		let entered_SSID = getEntered_SSID();
		EventEmitter.emit("SettingsLoader", false);

		showAlertWithoutCancel(
			Globalstrings.deviceCouldNotConnectWithRouter,
			Globalstrings.formatString(
				Globalstrings.deviceCouldNotConnectWithRouterDes,
				entered_SSID ? entered_SSID : RouterName,
			),
		)
			.then(
				(data) => {
					saveConsole(infoLog, JSFile, "router Connection fail alert called", data);
				},
				(err) => {
					saveConsole(
						errorLog,
						JSFile,
						"Error : Error occured in router connection fail alert call",
						err,
					);
				},
			)
			.catch((error) => {
				saveConsole(
					errorLog,
					JSFile,
					"Error : Error occured in router connection fail alert call",
					error,
				);
			})
			.finally(() => {
				saveConsole(infoLog, JSFile, "router connectionFailAlert finally called");
				setEntered_SSID("");
			});
	} else {
	}
};

// Un-used funcation
export const routerDetailsDelete = async (serialNumber) => {
	let wifi_ap_mode = 1;
	let wifi_AP_STA_mode = 0;
	let RouterName = "";
	let frame = await connectivityPriority((wifi_ap_mode = 1), (wifi_AP_STA_mode = 0));
	saveConsole(infoLog, JSFile, "frame in routerDetailsDelete", frame);

	sendMessage(frame, serialNumber, undefined, undefined, undefined, 5, "", "");
	var associative_devices = getAllDeviceList();
	associative_devices = associative_devices ? associative_devices : [];
	var index = associative_devices?.findIndex(function (element) {
		return element.serial_no == serialNumber;
	});
	if (index != -1) {
		RouterName = associative_devices[index].router_ssid;
		associative_devices[index].router_ssid = "";
		associative_devices[index].router_mac = "";
		var sourceData = {
			router_ssid: "",
			router_mac: "",
		};
		// EventEmitter.emit("RouterDetailsUpdateData", sourceData, serialNumber);
	}
	saveConsole(
		infoLog,
		JSFile,
		"details in updateCommuniation " + RouterName,
		associative_devices,
	);
	updateCommuniation(associative_devices);
	// toastShow("Failed to add router please be closer to router while adding");
};

export const updateCommuniation = async (allDevice) => {
	handler.updateCommunicationAlldevice(allDevice);
	handler.updateRouterStatus();
};

export const router_credentials_update = async (serial_no, ssid, macid, name) => {
	var data = {
		serial_no: serial_no,
		router_ssid: ssid,
		router_mac: macid,
		name: name,
	};
	device_details_update_api(data)
		.then((response) => {
			if (response?.status == "success") {
			} else if (response.status_code == 1001) {
				// serialNumberUnauthorisedByServer(data?.serial_no);
				saveConsole(
					infoLog,
					"callback.js",
					"serialNumberUnauthorisedByServer called by API ",
					data?.serial_no,
				);
			} else {
				api_buffer_storage({ data: data, id: 4 });
			}
		})

		.catch((error) => {
			api_buffer_storage({ data: data, id: 4 });
			saveConsole(JSFile, "Error : Error occured in router credentials API response", error);
		});
};

const routerConnectionSuccess = async (serialNumber, communicationStatusUpdate) => {
	saveConsole(
		"router connection success response from the device",
		serialNumber,
		communicationStatusUpdate,
	);

	var associative_devices = await getAllDeviceList();
	var index = associative_devices?.findIndex(function (element) {
		return element.serial_no == serialNumber;
	});
	if (index != -1) {
		if (communicationStatusUpdate.force_remove_flag == false) {
			associative_devices[index].router_ssid = communicationStatusUpdate.ssid;
		} else {
			associative_devices[index].router_ssid = "";
		}
	}
	saveConsole(
		"Router connection success update into application communication state",
		associative_devices,
	);
	updateCommuniation(associative_devices);
	communicationStatusUpdate.msg_stquery && abstractRouterSwitch(associative_devices); //Smart panel force router
};

export const panel_initial_query = async (serial_no) => {
	var { frame, trancact } = await panel_info_query();
	sendMessage(frame, serial_no, SERVER, undefined, undefined, 72, trancact, "");
};

/**
 *
  @param {} serial_no
 * @description Only once App ID and authentication set in server connection.
 * This function having server related data send to device
 */

let eventQueue = [];
let isProcessing = false;

const processQueue = () => {
	if (eventQueue.length === 0) {
		isProcessing = false;
		return;
	}

	isProcessing = true;

	initial_ServerConnection_Data1(eventQueue[0]);
	eventQueue.shift();

	setTimeout(() => {
		processQueue();
	}, 100);
};
export const initial_ServerConnection_Data = (serial_no, token_key, app_id, product_id) => {
	// Add the event data to the queue
	eventQueue.push({ serial_no, token_key, app_id, product_id });
	// Start processing if not already doing so
	if (!isProcessing) {
		processQueue();
	}
};

export const initial_ServerConnection_Data1 = async (
	serial_no,
	token_key,
	app_id,
	product_id,
) => {
	// let { serial_no, token_key, app_id, product_id } = data;
	// isauth_done = true;
	appEventEmitter.emit("AuthenticationSuccessCheck", serial_no);
	appEventEmitter.emit("device_schedule_updated");
	appEventEmitter.emit("loaderCallFunc", serial_no, false, 0, 0);
	appEventEmitter.emit("deviceAuthStatusCallFunc", serial_no, true, 2);
	store.dispatch(setLoader(false));
	var { frame, trancact } = await server_Intial_Querydata(serial_no, product_id);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "6",
		`APPLICATION INITIAL QUERY VIA SERVER CONNECTIVITY ${JSON.stringify(frame)} ${serial_no}`,
	);

	sendMessage(frame, serial_no, SERVER, undefined, undefined, [46, 48, 47], trancact, "");
	device_buffer(serial_no);
	//QUERY admin user or not
	if (PRODUCT_TYPE != "5") {
		let admin_verify = await admin_provisioning({
			token: token_key,
			app_id: app_id,
			set1: 1,
			set2: 1,
		});
		sendMessage(
			admin_verify.frame,
			serial_no,
			SERVER,
			undefined,
			undefined,
			36,
			admin_verify.trancact,
			admin_verify.data,
		);
	}

	AI_ML_RequestCheck(serial_no);
	setTimeout(() => {
		Siri_Shortcuts.handleVAAction(serial_no);
	}, 1000);
};

// Un- used  function
export const update_AddRouter_messages = async (serialNumber, associative_devices) => {
	let frame = await connectivityPriority((wifi_ap_mode = 0), (wifi_AP_STA_mode = 1));
	saveConsole(infoLog, JSFile, "frame in routerConnection success Alert", frame);
	sendMessage(frame, serialNumber, undefined, undefined, undefined, 5, "", "")
		.then((res) => {
			// saveConsole(":136 update_AddRouter_messages msg_id 5 sent => ", res);
			updateCommuniation(associative_devices);
		})
		.catch((err) => {
			// saveConsole(":138 update_AddRouter_messages msg_id 5 send Failed", err);
		});
};

export const sendTestMessage = async (data, serialNumber) => {
	saveConsole(infoLog, JSFile, "Data received for BLE PING Message ", data);
	if (data.msg_type == "5") {
		let { frame } = await test_Message(data.num_pkt_req);
		saveConsole(
			infoLog,
			JSFile,
			"PING Message frame to be sent to device",
			frame + " " + serialNumber,
		);
		sendMessage(frame, serialNumber, undefined, undefined, undefined, 42, "", "")
			.then((res) => {
				saveConsole("PING Message sent to device", res);
			})
			.catch((err) => {
				saveConsole("Error : Error occured in PING Message sending ", err);
			});
	} else {
		saveConsole(
			infoLog,
			JSFile,
			"Test message is not sent, invalid msg type received",
			data.msg_type,
		);
	}
};

// Un-used function
export const deviceAuthSuccess = async (serial_no, inter_face) => {
	// let { frame } = await connectMessage();
	// saveConsole("connect messsage frame after auth success", frame, serial_no);
	// sendMessage(frame, serial_no, inter_face);
	// appEventEmitter.emit("deviceAuthStatusCallFunc", serial_no, false, 1);
	// device_buffer(serial_no);
};

export const serialNumberUnauthorisedByServer = async (serial_no, buffer, i) => {
	saveConsole(infoLog, JSFile, "No matching serial number found on the server.", serial_no);
	setAuthStatus(serial_no, 0);
	// var all_device_data = getAllDeviceList();
	// setAllDevicesList([]);
	// var index = all_device_data?.findIndex((ele) => ele.serial_no == serial_no);
	// if (index != -1) {
	DialogService.show({
		model: 3,
		title: Globalstrings.serialNumberUnauthorisedByServerTitle,
		desc: Globalstrings.serialNumberUnauthorisedByServermessage,

		but2Text: Globalstrings.ok,
		but2Func: async () => {
			EventEmitter.emit("removeDevice_redirection", {
				device_redirected: true,
				serial_no: serial_no,
				alertType: 4,
			});
			EventEmitter.emit("Un_registered_serial_number");
			if (buffer) {
				await remove_API_Buffer(buffer, i);
				remove_api_buffer(0);
			}
		},
	});

	// Alert.alert(
	//  Globalstrings.serialNumberUnauthorisedByServerTitle,
	//  Globalstrings.serialNumberUnauthorisedByServermessage,
	//  [
	//   {
	//    text: Globalstrings.ok,
	//    onPress: async () => {
	//     EventEmitter.emit("removeDevice_redirection", {
	//      device_redirected: true,
	//      serial_no: serial_no,
	//      alertType: 4,
	//     });
	//     EventEmitter.emit("Un_registered_serial_number");
	//    },
	//   },
	//  ]
	// );
	// }
};

export const updateDeviceIPFromDevice = async (payload, serial_no) => {
	let associative_devices = getAllDeviceList();
	associative_devices = associative_devices ? associative_devices : [];
	let index = associative_devices?.findIndex(function (element) {
		return element.serial_no == serial_no;
	});
	saveConsole(
		infoLog,
		JSFile,
		"The application has received the Device_IP from the device",
		index,
		payload,
		serial_no,
	);
	if (index != -1) {
		saveConsole(
			infoLog,
			JSFile,
			"Verifying the previous Device_IP in the application state." +
				associative_devices[index].IP_add,
			payload.data.device_ip_address,
		);
		if (
			associative_devices[index].IP_add != payload.data.device_ip_address &&
			payload.data.device_ip_address != "0.0.0.0"
		) {
			let source = {
				serial_no: serial_no,
				IP_add: payload.data.device_ip_address,
			};
			associative_devices[index].IP_add = payload?.data?.device_ip_address;
			EventEmitter.emit("alldeviceUpdate", source);
			saveConsole(
				JSFile,
				"New device_IP update into application state",
				source,
				associative_devices,
			);
			await updateCommuniation(associative_devices);
		} else {
			saveConsole(
				infoLog,
				JSFile,
				"The application recieved the same Device_IP from device, So application skipped to update.",
			);
		}
	}
};

export const initial_LocalConnection_Data1 = async (serial_no, product_id) => {
	// isauth_done = true;
	setAuthStatus(serial_no, 1);
	appEventEmitter.emit("AuthenticationSuccessCheck", serial_no);
	appEventEmitter.emit("device_schedule_updated");
	appEventEmitter.emit("loaderCallFunc", serial_no, false, 0, 0);
	appEventEmitter.emit("deviceAuthStatusCallFunc", serial_no, true, 2);
	store.dispatch(setLoader(false));
	var { frame, trancact } = await server_Intial_Querydata(serial_no, product_id);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "6",
		`APPLICATION INITIAL QUERY VIA LOCAL CONNECTIVITY ${JSON.stringify(frame)} ${serial_no}`,
	);

	sendMessage(frame, serial_no, undefined, undefined, undefined, [46, 48, 47], trancact, "");
	device_buffer(serial_no);
	//QUERY admin user or not
	// if (PRODUCT_TYPE != "5") {
	// 	let admin_verify = await admin_provisioning({
	// 		token: token_key,
	// 		app_id: app_id,
	// 		set1: 1,
	// 		set2: 1,
	// 	});
	// 	sendMessage(
	// 		admin_verify.frame,
	// 		serial_no,
	// 		undefined,
	// 		undefined,
	// 		undefined,
	// 		36,
	// 		admin_verify.trancact,
	// 		admin_verify.data,
	// 	);
	// }

	AI_ML_RequestCheck(serial_no);
	setTimeout(() => {
		Siri_Shortcuts.handleVAAction(serial_no);
	}, 1000);
};
