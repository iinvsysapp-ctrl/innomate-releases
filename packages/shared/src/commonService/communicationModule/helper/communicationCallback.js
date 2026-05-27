/**
 *
  @param {} serial_no
 * @description Only once App ID and authentication set in server connection.
 * This function having server related data send to device
 */

import { apiService } from "../../apiService";
import appEventEmitter from "../../appEventEmitter";
import { saveConsole } from "../../applicationLog";
import {
 CONSOLE_MODE,
 LOG_TYPE,
 MODULE_NUMBER,
 PRODUCT_TYPE,
} from "../../commonConfiguration/commonConstants";
import {
 get_auth_sync,
 getAllDeviceList,
 set_auth_sync,
 setAllDevicesList,
 setAuthStatus,
} from "../../commonPojo";
import {
 admin_provisioning,
 authenticationVerify,
 findIndexConfig,
 server_Intial_Querydata,
 test_Message,
} from "../../helper";
import { Globalstrings } from "../../languageConfig";
import { sendSocketIOMessage } from "../../messageTransfer/sendSocketIOMessage";
import { setLoader, store } from "../../redux";
import { toastShow } from "../../toast";
import { store_app_id } from "./communicationAppIdHelper";
import { SERVER } from "./communicationConfig";
import Siri_Shortcuts from "../../../virtualAssistance_module/SIRI-Shortcuts/SiriHelper";
import { DialogService } from "../../commonDialogService";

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

// /**
//  *
//  * @param {*} serial_No
//  */
// export const AI_ML_RequestCheck = async (serial_No) => {
// 	let Pre_AIML_Check = await getAsyncStorage("AI_ML_Schedule");
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[22] + "15",
// 		`Data: AI_ML_RequestCheck function ${serial_No} ${JSON.stringify(Pre_AIML_Check)}`,
// 	);
// 	if (Pre_AIML_Check && Pre_AIML_Check[serial_No]) {
// 		let diff_Value = new Date(Date.now()) - Pre_AIML_Check[serial_No].TimeStamp;
// 		diff_Value = Math.floor(diff_Value / (1000 * 60 * 60 * 24));
// 		if (diff_Value >= Cron_AI_ML_Diff_Date) {
// 			var { frame, trancact, data } = await device_info_query();
// 			sendMessage(frame, serial_No, undefined, undefined, undefined, 12, trancact, data)
// 				.then(async () => {
// 					Pre_AIML_Check[serial_No].TimeStamp = new Date(Date.now());
// 					await setAsyncStorage(["AI_ML_Schedule"], [Pre_AIML_Check]);
// 				})
// 				.catch((err) => {
// 					saveConsole(
// 						LOG_TYPE[2],
// 						CONSOLE_MODE[6],
// 						MODULE_NUMBER[22] + "16",
// 						`Error: Error occured AI_ML_Request Check ${JSON.stringify(err)}`,
// 					);
// 				});
// 		}
// 	} else {
// 		Pre_AIML_Check = Pre_AIML_Check ? Pre_AIML_Check : {};
// 		var { frame, trancact, data } = await device_info_query();
// 		sendMessage(frame, serial_No, undefined, undefined, undefined, 12, trancact, data)
// 			.then(async () => {
// 				Pre_AIML_Check[serial_No] = {
// 					TimeStamp: new Date(Date.now()),
// 				};
// 				await setAsyncStorage(["AI_ML_Schedule"], [Pre_AIML_Check]);
// 			})
// 			.catch((err) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[22] + "17",
// 					`Error : Error occured AI_ML_Request check ${JSON.stringify(err)}`,
// 				);
// 			});
// 	}
// };

export const initial_ServerConnection_Data1 = async (
 serial_no,
 token_key,
 app_id,
 product_id,
) => {
 // let { serial_no, token_key, app_id } = data;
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

 sendSocketIOMessage(
  frame,
  serial_no,
  SERVER,
  undefined,
  undefined,
  [46, 48, 47],
  trancact,
  "",
 );

 // device_buffer(serial_no);
 //QUERY admin user or not

 //Need serial number and product type mapping in redux
 // if (PRODUCT_TYPE != "5") {
 // 	let admin_verify = await admin_provisioning({
 // 		token: token_key,
 // 		app_id: app_id,
 // 		set1: 1,
 // 		set2: 1,
 // 	});
 // 	sendSocketIOMessage(
 // 		admin_verify.frame,
 // 		serial_no,
 // 		SERVER,
 // 		undefined,
 // 		undefined,
 // 		36,
 // 		admin_verify.trancact,
 // 		admin_verify.data,
 // 	);
 // }

 // // AI_ML_RequestCheck(serial_no);
 // setTimeout(() => {
 // 	Siri_Shortcuts.handleVAAction(serial_no);
 // }, 1000);
 //Need to integrate evenemitter for siri in mobile trigger.
};

// export const appIdResponce = async (data, serial_no) => {
// 	//need to change based on multi user server broadcasting message

// 	let authResponseCurrentState = await get_auth_sync(serial_no);

// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[13] + "7",
// 		`Data: App id fallback responce and Current state for authendication ${JSON.stringify(
// 			data
// 		)} ${serial_no} ${JSON.stringify(authResponseCurrentState)}`
// 	);
// 	if (authResponseCurrentState?.authState) {
// 		if (data.add_status || data.replace_status) {
// 			try {
// 				set_auth_sync(false, serial_no);
// 				var associative_devices = getAllDeviceList();
// 				var index = associative_devices?.findIndex(function (element) {
// 					return element.serial_no == serial_no;
// 				});
// 				if (index >= 0) {
// 					associative_devices[index].app_id = data.app_id;
// 					associative_devices[index].token_key = data.token_key;

// 					associative_devices[index].is_appid_exist = false;
// 					var app_id = associative_devices[index].app_id;
// 					var token_key = associative_devices[index].token_key;

// 					store_app_id(serial_no, data.app_id, data.token_key);
// 					// EventEmitter.emit("alldeviceUpdate", data);
// 					setAllDevicesList(associative_devices);
// 					const user_id = store.getState()?.user_state?.user_id;

// 					appidupdateAPI(serial_no, user_id, data.app_id, data.token_key);
// 					// var { frame, data } = await admin_provisioning({
// 					// 	token: token_key,
// 					// 	app_id: app_id,
// 					// 	set1: 0,
// 					// 	set2: 1,
// 					// });
// 					// app_id && associative_devices[index].is_admin ? (admin_paylaod[serial_no] = frame) : null;
// 					// let currentConnection = ConnectionHandler.messageSendingStatus.get(serial_no);
// 					// if (PRODUCT_TYPE == "5" && currentConnection == false) {
// 					initial_ServerConnection_Data1(
// 						serial_no,
// 						token_key,
// 						app_id,
// 						associative_devices[index]?.product_id
// 					);
// 					// } else {
// 					// 	var authVerification = await authenticationVerify(
// 					// 		app_id,
// 					// 		token_key,
// 					// 		associative_devices[index]?.is_admin,
// 					// 		serial_no,
// 					// 	);
// 					// 	saveConsole(
// 					// 		LOG_TYPE[0],
// 					// 		CONSOLE_MODE[6],
// 					// 		MODULE_NUMBER[13] + "30",
// 					// 		`Data: Authendication payload  ${JSON.stringify(authVerification)} ${serial_no}`,
// 					// 	);
// 					// 	sendMessage(
// 					// 		authVerification.frame,
// 					// 		serial_no,
// 					// 		data?.interFace,
// 					// 		1,
// 					// 		undefined,
// 					// 		35,
// 					// 		authVerification.trancact,
// 					// 		authVerification.data,
// 					// 	);
// 					// }
// 				}
// 			} catch (e) {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[13] + "9",
// 					`Error : Error occured App_Id Responce ${JSON.stringify(e)}`
// 				);
// 			}
// 		}
// 	} else {
// 		saveConsole(
// 			LOG_TYPE[1],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[13] + "10",
// 			`Data: Un_authorized response received in app_id response ${JSON.stringify(
// 				data
// 			)} ${serial_no}`
// 		);
// 	}
// };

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
   //Dialog service needs to be in packages
   toastShow(
    Globalstrings.UsersInTheDeviceHasReachedMaximumLimitDoYouWantToRemoveRarelyUsedUserAndAddYour,
   );

   // DialogService.show({
   // 	model: 3,
   // 	title: Globalstrings.UsersLimitReached,
   // 	desc:
   // 		Globalstrings.UsersInTheDeviceHasReachedMaximumLimitDoYouWantToRemoveRarelyUsedUserAndAddYour,
   // 	but2Text: Globalstrings.ok,
   // 	but2Func: async () => {
   // 		appEventEmitter.emit("removeDevice_redirection", {
   // 			device_redirected: true,
   // 			serial_no: serial_no,
   // 			alertType: 3,
   // 		});
   // 	},
   // });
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
 toastShow(
  Globalstrings.UsersInTheDeviceHasReachedMaximumLimitDoYouWantToRemoveRarelyUsedUserAndAddYour,
 );

 // DialogService.show({
 // 	model: 3,
 // 	title: Globalstrings.UsersLimitReached,
 // 	desc:
 // 		Globalstrings.UsersInTheDeviceHasReachedMaximumLimitDoYouWantToRemoveRarelyUsedUserAndAddYour,
 // 	but2Text: Globalstrings.ok,
 // 	but2Func: async () => {
 // 		saveConsole(
 // 			LOG_TYPE[0],
 // 			CONSOLE_MODE[6],
 // 			MODULE_NUMBER[13] + "14",
 // 			`Data: Ok pressed for app id full notification`,
 // 		);
 // 	},
 // });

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

export const appidupdateAPI = async (serial_no, userid, app_id, token_key) => {
 const data1 = {
  serial_no: serial_no,
  user_id: userid,
  app_id: app_id,
  token_key: token_key,
 };
 const payload = {
  method: "post",
  url: `v3/devices/app-id-token`,
  data: data1,
 };
 const response = await apiService(payload);
 if (response?.status >= 200 && response?.status <= 299) {
  console.error(
   "commounicationCallback.js",
   "serialNumber updated called by API ",
   data1?.serial_no,
  );
  // const deviceList = response.data.deviceResponse;
  // return deviceList;
 } else if (response.status_code == 1001) {
  // serialNumberUnauthorisedByServer(data?.serial_no);
  console.error(
   "commounicationCallback.js",
   "serialNumberUnauthorisedByServer called by API ",
   data1?.serial_no,
  );
 }

 // addAppidAPI(payload, API_IDS[6] + "2")
 // 	.then((response) => {
 // 		if (!response) {
 // 			// api_buffer_storage({ data: payload, id: 3 });
 // 		} else if (response.status_code == 1001) {
 // 			// serialNumberUnauthorisedByServer(data?.serial_no);
 // 			saveConsole(
 // 				infoLog,
 // 				fileName,
 // 				"serialNumberUnauthorisedByServer called by API ",
 // 				data?.serial_no,
 // 			);
 // 		} else {
 // 		}
 // 		//    !response ? api_buffer_storage({ data: payload, id: 3 }) : "";
 // 	})
 // 	.catch((error) => {
 // 		saveConsole(
 // 			LOG_TYPE[2],
 // 			CONSOLE_MODE[6],
 // 			MODULE_NUMBER[13] + "29",
 // 			`Error : Error occured in  App_ID API response ${JSON.stringify(error)}`,
 // 		);
 // 	});
};

/**
 * @description Validates device status based on provided data; navigates to "ShareDevice"
 * if conditions are met or triggers a max user alert.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data object containing device information.
 * @param {string} data.serial_no - The device's serial number.
 * @param {string} data.app_id - The associated application ID.
 * @param {number} data.max_user_count - Maximum allowed users for the device.
 * @param {number} data.current_filled_user_count - Current registered users for the device.
 * @returns {void} This function does not return a value.
 */

export const App_ID_Full_Status_Check1 = async (data) => {
 saveConsole(
  LOG_TYPE[0],
  CONSOLE_MODE[6],
  MODULE_NUMBER[13] + "40",
  `Data: App id full status check ${JSON.stringify(data)}`,
 );

 let associative_devices = await getAllDeviceList();
 let index = findIndexConfig(associative_devices, data.serial_no);
 let Selected_device = index;
 if (
  data.serial_no == associative_devices[Selected_device].serial_no &&
  data.app_id == associative_devices[Selected_device].app_id
 ) {
  if (data.max_user_count == data.current_filled_user_count) {
   maxuser_reached();
  } else {
   // navigation.navigate("ShareDevice", associative_devices[Selected_device]);
  }
 } else {
  saveConsole(
   LOG_TYPE[0],
   CONSOLE_MODE[6],
   MODULE_NUMBER[13] + "41",
   `Data: Serial number or app_id not matched ${JSON.stringify(data)} ${JSON.stringify(
    associative_devices[Selected_device].serial_no,
   )} ${JSON.stringify(associative_devices[Selected_device].app_id)}`,
  );
 }
};

export const authCallBack1 = async (data, serial_no) => {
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
   const isReactNative =
    typeof navigator !== "undefined" && navigator.product === "ReactNative";
   if (isReactNative) {
    appEventEmitter.emit(
     "SendBLEMessage",
     frame,
     serial_no,
     data?.interFace,
     undefined,
     undefined,
     [26, 48, 47, 46, 11],
     trancact,
     "",
    );
    setTimeout(() => {
     Siri_Shortcuts.handleVAAction(serial_no);
    }, 1000);
   } else {
    sendSocketIOMessage(
     frame,
     serial_no,
     data?.interFace,
     undefined,
     undefined,
     [26, 48, 47, 46, 11],
     trancact,
     "",
    );
   }
   // device_buffer(serial_no);
   // saveConsole(
   // 	LOG_TYPE[0],
   // 	CONSOLE_MODE[6],
   // 	MODULE_NUMBER[13] + "22",
   // 	`Data: Admin provision payload info ${JSON.stringify(admin_paylaod)} ${JSON.stringify(
   // 		admin_paylaod[serial_no],
   // 	)}`,
   // );
   // admin_paylaod[serial_no]
   // 	? sendMessage(
   // 			admin_paylaod[serial_no],
   // 			serial_no,
   // 			data?.interFace,
   // 			undefined,
   // 			undefined,
   // 			36,
   // 			0,
   // 			"",
   // 		)
   // 	: null;
   // AI_ML_RequestCheck(serial_no);
   // }
   appEventEmitter.emit("loaderCallFunc", serial_no, false, 0, 1);
   appEventEmitter.emit("deviceAuthStatusCallFunc", serial_no, false, 1);

   store.dispatch(setLoader(false));
  } else if (data.sts == 3) {
   // unmathced serial number
   //close socket connection for the serial number
   // destroyParticularClient(serial_no);
   //update the establishcommunication status
   let associative_devices = getAllDeviceList();
   associative_devices = associative_devices ? associative_devices : [];
   let index = associative_devices?.findIndex(function (element) {
    return element.serial_no == serial_no;
   });
   if (index != -1) {
    associative_devices[index].IP_add = "";
   }
   // await updateCommuniation(associative_devices);
   setAllDevicesList(associative_devices);
   appEventEmitter.emit("updateCommunication", serial_no, associative_devices);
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
   //NEED TO DO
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
  }
 } catch (e) {
  saveConsole(
   LOG_TYPE[1],
   CONSOLE_MODE[6],
   MODULE_NUMBER[13] + "23",
   `Error: Error occured in Authentication response ${JSON.stringify(e)}`,
  );
 }
};

export const sendTestMessage1 = async (data, serialNumber) => {
 saveConsole(LOG_TYPE[1], CONSOLE_MODE[6], "Data received for BLE PING Message ", data);
 if (data.msg_type == "5") {
  let { frame } = await test_Message(data.num_pkt_req);
  saveConsole(
   LOG_TYPE[1],
   CONSOLE_MODE[6],
   "PING Message frame to be sent to device",
   frame + " " + serialNumber,
  );
  const isReactNative =
   typeof navigator !== "undefined" && navigator.product === "ReactNative";
  if (isReactNative) {
   appEventEmitter
    .emit("SendBLEMessage", frame, serialNumber)
    .then((res) => {
     saveConsole("PING Message sent to device", res);
    })
    .catch((err) => {
     saveConsole("Error : Error occured in PING Message sending ", err);
    });
  } else {
   sendSocketIOMessage(frame, serialNumber);
  }
 } else {
  saveConsole(
   LOG_TYPE[1],
   CONSOLE_MODE[6],
   "Test message is not sent, invalid msg type received",
   data.msg_type,
  );
 }
};

export const updateDeviceIPFromDevice1 = async (payload, serial_no) => {
 let associative_devices = getAllDeviceList();
 associative_devices = associative_devices ? associative_devices : [];
 let index = associative_devices?.findIndex(function (element) {
  return element.serial_no == serial_no;
 });
 saveConsole(
  "infoLog",
  "JSFile",
  "The application has received the Device_IP from the device",
  index,
  payload,
  serial_no,
 );
 if (index != -1) {
  saveConsole(
   "infoLog",
   "JSFile",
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
   saveConsole(
    "JSFile",
    "New device_IP update into application state",
    source,
    associative_devices,
   );
   // await updateCommuniation(associative_devices);
   appEventEmitter.emit("updateCommunication", serial_no, associative_devices, true);
  } else {
   saveConsole(
    "infoLog",
    "JSFile",
    "The application recieved the same Device_IP from device, So application skipped to update.",
   );
  }
 }
};
