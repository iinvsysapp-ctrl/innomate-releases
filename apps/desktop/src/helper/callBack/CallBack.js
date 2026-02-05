// import { Alert } from "bootstrap/dist/js/bootstrap.bundle.min";
import { postApiCall } from "../../auth/Api.js";
import {
	ALARM_SOUND,
	API,
	CONNECTION_STATUS,
	ERROR,
	GENERAL,
	INFO,
	SERVER,
} from "../../core/Constant.js";
import { saveConsoles } from "../../core/logManager.js";
import { createSound } from "../../customHooks/Buzzer.js";
import eventEmitter from "../../store/eventemitter.js";
import { store } from "@packages/shared";
import {
	admin_provisioning,
	authenticationVerify,
	connectMessage,
} from "../commonfunction/functionjson.js";
import { sendMessage } from "../messageSender/messageSender.js";
import {
	get_auth_sync,
	getAllDeviceList,
	getUser,
	set_auth_sync,
	setAuthStatus,
} from "../pojoFile/common_pojo.js";

// const storedValue = localStorage.getItem("selectedProduct");
// const sac_user_id = localStorage.getItem("sac_user_id");
// const max_user_id = localStorage.getItem("max_user_id");
// const smz_user_id = localStorage.getItem("smz_user_id");
// console.log(smz_user_id, sac_user_id, max_user_id, storedValue, "user_idcallbackjs");

export const remove_appId = async (data, serial_no) => {
	//  console.log(
	//   `Data: Remove app id response recieved from the device ${JSON.stringify(data)} ${serial_no}`
	//  );
	//  if (data.remove_status) {
	//   try {
	//    eventEmitter.emit(
	//     "removeDevice_redirection",
	//     {
	//      device_redirected: true,
	//      serial_no: serial_no,
	//      alertType: 1,
	//     },
	//     data
	//    );
	//    remove_device_var ? clearTimeout(remove_device_var) : null;
	//   } catch (e) {
	//    console.log(`Error : Error occured in  Remove app_Id response ${JSON.stringify(e)}`);
	//   }
	//  }
};

const appidupdateAPI = (serial_no, userid, app_id, token_key) => {
	var payload = {
		serial_no: serial_no,
		user_id: userid,
		app_id: app_id,
		token_key: token_key,
	};
	console.error("post api call");

	postApiCall(payload, "web/devices/appId_token")
		.then((response) => {
			console.log("appId response", response);
		})
		.catch((error) => {
			saveConsoles(
				`${INFO} ${API} Error : Error occured in  App_ID API response ${JSON.stringify(error)}`,
			);
		});
};

export const store_app_id = async function (serial_no, app_id, token) {
	//  var appid_storage = (await getLoginState().userToken)
	//   ? await getAsyncStorage("AppidStorage")
	//   : await getAsyncStorage("GuestAppidStorage");
	//  appid_storage = appid_storage ? appid_storage : {};
	//  appid_storage[serial_no] = { app_id: app_id, token_key: token };
	//  // saveConsole('while appid storing for the device', appid_storage[serial_no]);
	//  (await getLoginState().userToken)
	//   ? await setAsyncStorage(["AppidStorage"], [appid_storage], "store_app_id" + js)
	//   : await setAsyncStorage(["GuestAppidStorage"], [appid_storage], "store_app_if" + js);
};

export const appID_full = (data, serial_no) => {
	//  saveConsole(
	//   LOG_TYPE[0],
	//   CONSOLE_MODE[6],
	//   MODULE_NUMBER[13] + "11",
	//   `Data: Max user limits reached ${JSON.stringify(data)} ${serial_no}`
	//  );
	//  if (data.full_status) {
	//   try {
	//    Alert.alert(
	//     Globalstrings.UsersLimitReached,
	//     Globalstrings.UsersInTheDeviceHasReachedMaximumLimitDoYouWantToRemoveRarelyUsedUserAndAddYour,
	//     [
	//      {
	//       text: Globalstrings.ok,
	//       onPress: async () => {
	//        EventEmitter.emit("removeDevice_redirection", {
	//         device_redirected: true,
	//         serial_no: serial_no,
	//         alertType: 3,
	//        });
	//       },
	//      },
	//     ]
	//    );
	//   } catch (e) {
	//    console.log(`Error : Error occured in App_ID full status ${JSON.stringify(e)}`);
	//   }
	//  }
};

export const authCallBack = async (data, serial_no) => {
	saveConsoles(
		`${INFO} ${CONNECTION_STATUS} ${JSON.stringify(
			serial_no,
		)} authCallBack Authentication message response from the device ${JSON.stringify(data)}`,
	);
	try {
		//   eventEmitter.emit("AuthenticationSuccessCheck", serial_no);
		if (data.key_verified_sts) {
			// isauth_done = true;
			//    eventEmitter.emit("device_schedule_updated");
			if (data?.interFace != SERVER) {
				setAuthStatus(serial_no, 1);
			}
			var { frame, trancact } = await connectMessage(serial_no);
			sendMessage(
				frame,
				serial_no,
				data?.interFace,
				undefined,
				undefined,
				[47, 46, 72],
				trancact,
				"",
			);
			//  sendMessage(
			//   frame,
			//   serial_no,
			//   data?.interFace,
			//   undefined,
			//   undefined,
			//   [26, 48, 47, 46, 11],
			//   trancact,
			//   ""
			//  );
			//    device_buffer(serial_no);
			//    console.log(
			//     `Data: Admin provision payload info ${JSON.stringify(admin_paylaod)} ${JSON.stringify(
			//      admin_paylaod[serial_no]
			//     )}`
			//    );
			//    admin_paylaod[serial_no]
			//     ? sendMessage(
			//        admin_paylaod[serial_no],
			//        serial_no,
			//        data?.interFace,
			//        undefined,
			//        undefined,
			//        36,
			//        0,
			//        ""
			//       )
			//     : null;
			//    AI_ML_RequestCheck(serial_no);
			//    eventEmitter.emit("loaderCallFunc", serial_no, false, 0, 1);
			//    eventEmitter.emit("deviceAuthStatusCallFunc", serial_no, false, 1);
		} else if (data.sts == 3) {
			//    // unmathced serial number
			//    //close socket connection for the serial number
			//    destroyParticularClient(serial_no);
			//    //update the all device
			//    let source = {
			//     serial_no: serial_no,
			//     IP_add: "",
			//    };
			//    EventEmitter.emit("alldeviceUpdate", source);
			//    //update the establishcommunication status
			//    let associative_devices = (await getUser())
			//     ? await getAsyncStorage("associativeDevices")
			//     : await getAsyncStorage("guestAssociativeDevices");
			//    associative_devices = associative_devices ? associative_devices : [];
			//    let index = associative_devices.findIndex(function (element) {
			//     return element.serial_no == serial_no;
			//    });
			//    if (index != -1) {
			//     associative_devices[index].IP_add = "";
			//    }
			//    ConnectionHandler.updateRouterStatus();
			//    ConnectionHandler.updateCommunicationAlldevice(associative_devices);
		} else {
			// demolishConnection()
			//    saveConsole(
			//     LOG_TYPE[1],
			//     CONSOLE_MODE[6],
			//     MODULE_NUMBER[13] + "23",
			//     `Data: Authentication failed response from the device ${JSON.stringify(
			//      data
			//     )} ${serial_no} `
			//    );
			setAuthStatus(serial_no, 0);
			// toastShow(Globalstrings.AuthenticationFailedByTheDeviceRemoveAndRepairTheDevice);
			//    alert(
			//     Globalstrings.AuthenticationAlert,
			//     Globalstrings.AuthenticationFailedByTheDeviceRemoveAndRepairTheDevice,
			//     [
			//      {
			//       text: Globalstrings.ok,
			//       onPress: async () => {
			//        eventEmitter.emit("removeDevice_redirection", {
			//         device_redirected: true,
			//         serial_no: serial_no,
			//         alertType: 3,
			//        });
			//       },
			//      },
			//     ]
			//    );
		}
	} catch (e) {
		saveConsoles(
			`${ERROR} ${CONNECTION_STATUS} ${JSON.stringify(
				serial_no,
			)} authCallBack Error: Error occured in Authentication response ${JSON.stringify(e)}`,
		);
	}
};

export const appIdResponce = async (data, serial_no) => {
	//need to change based on multi user server broadcasting message

	let authResponseCurrentState = await get_auth_sync(serial_no);

	saveConsoles(
		`${INFO} ${CONNECTION_STATUS} ${JSON.stringify(
			serial_no,
		)} appIdResponce App id fallback responce and Current state for authendication ${JSON.stringify(
			data,
		)} ${JSON.stringify(authResponseCurrentState?.authState)}`,
	);
	if (authResponseCurrentState?.authState) {
		if (data.add_status || data.replace_status) {
			try {
				set_auth_sync(false, serial_no);
				var associative_devices = store.getState().deviceDetails_state.associativeDevice;
				var index = associative_devices.findIndex(function (element) {
					return element.serial_no == serial_no;
				});
				if (index >= 0) {
					associative_devices[index].app_id = data.app_id;
					associative_devices[index].token_key = data.token_key;
					associative_devices[index].is_appid_exist = false;
					var app_id = associative_devices[index].app_id;
					var token_key = associative_devices[index].token_key;
					//  store_app_id(serial_no, data.app_id, data.token_key);
					eventEmitter.emit("alldeviceUpdate", data);
					//  const UsrId =
					//   storedValue == "SmaZer"
					//    ? smz_user_id
					//    : storedValue == "SmAmp Max"
					//    ? max_user_id
					//    : sac_user_id;
					localStorage.setItem("associative_devices", JSON.stringify(associative_devices));
					var userToken = store.getState().user_state.user_id;
					appidupdateAPI(serial_no, userToken, data.app_id, data.token_key);
					//  var { frame, data } = await admin_provisioning({
					//   token: token_key,
					//   app_id: app_id,
					//   set1: 0,
					//   set2: 1,
					//  });
					//  app_id && associative_devices[index].is_admin ? (admin_paylaod[serial_no] = frame) : null;
					var authVerification = await authenticationVerify(
						app_id,
						token_key,
						associative_devices[index]?.is_admin,
						serial_no,
					);
					sendMessage(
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
			} catch (e) {
				saveConsoles(
					`${ERROR} ${CONNECTION_STATUS} ${serial_no} appIdResponce Error occured App_Id Responce ${JSON.stringify(
						e,
					)}`,
				);
			}
		}
	} else {
		console.log(
			`Data: Un_authorized response received in app_id response ${JSON.stringify(
				data,
			)} ${serial_no}`,
		);
	}
};

export const smokeResetResponse = async (data) => {
	//  const { start, stop } = createSound(ALARM_SOUND, { loop: true, volume: 0.8 });
	saveConsoles(
		` ${INFO} ${GENERAL} ${data.serial_no} smokeResetResponse function called ${JSON.stringify(
			data,
		)}`,
	);
	var associative_devices = store.getState().deviceDetails_state.associativeDevice;
	var index = associative_devices.findIndex(function (element) {
		return element.serial_no == data.serial_no;
	});
	if (index >= 0 && data.data.smoke_reset_sts) {
		// stop();
		eventEmitter.emit("alarmSound", {
			soundValue: false,
			serial_no: data.serial_no,
		});
		associative_devices[index].smokeDetector = false;
		await store.dispatch({
			type: "ASSOCIATIVEDEVICE",
			payload: associative_devices,
		});
	}
};
