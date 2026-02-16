import toast from "react-hot-toast";
import { store } from "@packages/shared";
import { saveConsoles } from "./logManager.js";
import { postApiCall } from "../auth/Api.js";

let currentUpdateIndex;
let app_id;
let deviceID;

// message id 33 response
export const frim_Update_Info_Handler = async (data) => {
	console.error(`${JSON.stringify(data)} frim_Update_Info_Handler msg_id 33 resp ==>`);
	const All_Devices = (await store.getState?.associativeDevice) || [];
	var selectedDevice = All_Devices.findIndex(function (element) {
		return element?.serial_no == data.serial_no;
	});

	// await RetryMsg_Timer.timer_Message_Data_Eliminator(data.serial_no, data.transactionId, 33);

	if (selectedDevice != -1) {
		currentUpdateIndex = selectedDevice;
		saveConsoles(
			` frim_Update_Info_Handler currentUpdateIndex ==> ${
				(currentUpdateIndex, JSON.stringify(All_Devices))
			} `,
		);
		switch (data?.Status) {
			case 0:
				saveConsoles(` frim_Update_Info_Handler msg_id 33 case 0: success`);
				toast.success(
					"Firmware Update Started!,Firmware update has started. You may lose connection for a short time — usually between 2 to 10 minutes. Thanks for your patience!",
				);
				// DialogService.show({
				//   model: 3,
				//   title: "Firmware Update Started!",
				//   desc: "Firmware update has started. You may lose connection for a short time — usually between 2 to 10 minutes. Thanks for your patience!",
				//   but2Text: Globalstrings.ok,
				//   but2Func: async () => {},
				// });

				// if (app_id == data.app_id) {
				//   await setAsyncStorage(
				//     ["OTA_Resume_status"],
				//     ["true"],
				//     "frim_Update_Info_Handler " + otaLog
				//   );
				//   OTA_start_epoch = new Date().getTime();
				//   current_epoch = 0;
				//   EventEmitter.emit("otaState", currentUpdateIndex, "Inprogress");
				//   OTA_send_message(1, 1, data.serial_no);
				// } else {
				//   OTA_Inprogress = false;
				//   EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				//   saveConsole(
				//     LOG_TYPE[0],
				//     CONSOLE_MODE[6],
				//     MODULE_NUMBER[3] + "45",
				//     ` app id condition failed msg_id 33 case 0: ==> ${
				//       (app_id, JSON.stringify(data.app_id))
				//     }`
				//   );
				// }
				break;
			case 1:
				saveConsoles(
					` frim_Update_Info_Handler msg_id 33 case 1: in progress with another user ==> ${
						(app_id == data?.ota_app_id, data.ota_app_id)
					}`,
				);
				// if (app_id == data.ota_app_id) {
				//   querryOTA_Status(data.serial_no);
				// } else {
				//   toastShow("Update already in progress with another user");
				//   update_Inprogress(All_Devices, currentUpdateIndex, data.serial_no);
				// }
				break;
			case 4:
				saveConsoles(
					// LOG_TYPE[0],
					// CONSOLE_MODE[6],
					// MODULE_NUMBER[3] + "47",
					` frim_Update_Info_Handler msg_id 33 case 4: update is canceled by device`,
				);
				toast.error("software update failed");
				// OTA_Inprogress = false;
				// EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				break;
			default:
				saveConsoles(
					` frim_Update_Info_Handler msg_id 33 case: default condition ==> ${
						(data?.Status, app_id, data?.app_id)
					}`,
				);
				toast.error("software update failed");
			// OTA_Inprogress = false;
			// EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
		}
	} else {
		saveConsoles(
			` frim_Update_Info_Handler msg_id 33 no device available ${
				(data?.Status, app_id, data?.app_id)
			}`,
		);
	}
};

export const deviceVersionUpdateAPI = async (serial_no, cur_firm_vrs, build_number) => {
	console.log(
		` deviceVersionUpdateAPI params ==> ${JSON.stringify(serial_no, cur_firm_vrs, build_number)}`,
	);
	var cur_firm_vrs_str = cur_firm_vrs.toString();
	try {
		let deviceVersionUpdate_data = {
			serial_no: serial_no,
			build_number: build_number,
			cur_firm_vrs: cur_firm_vrs_str,
		};
		const response = await postApiCall(deviceVersionUpdate_data, "devices/update_build_number");

		console.error(response, "response==================>");
	} catch (e) {
		console.error(e, "error===>");
	}
	// deviceVersionUpdate(deviceVersionUpdate_data, "devices/update_build_number")
	//   .then((resp) => {
	//     if (resp.status == "success") {
	//       // remove_binData(build_number)
	//     } else if (response.status_code == 1001) {
	//       // serialNumberUnauthorisedByServer(data?.serial_no);
	//       saveConsole(
	//         infoLog,
	//         fileName,
	//         "serialNumberUnauthorisedByServer called by API ",
	//         data?.serial_no
	//       );
	//     } else {
	//       api_buffer_storage({ data: deviceVersionUpdate_data, id: 6 });
	//     }
	//   })
	//   .catch((e) => {
	//     api_buffer_storage({ data: deviceVersionUpdate_data, id: 6 });
	//   });
};

export const updated_firm_status_handler = async (data) => {
	console.log(` updated_firm_status_handler msg_id 38 resp ==> ${JSON.stringify(data)}`);

	const All_Devices = (await store.getState?.associativeDevice) || [];
	let selectedDevice = All_Devices.findIndex(function (element) {
		return element?.serial_no == data.serial_no;
	});
	console.log(
		` updated_firm_status_handler All_Devices msg_id 38 resp ==> ${JSON.stringify(All_Devices)}`,
	);
	if (selectedDevice != -1) {
		currentUpdateIndex = selectedDevice;
		deviceID = All_Devices[currentUpdateIndex]?.serial_no;
		app_id = All_Devices[currentUpdateIndex]?.app_id;
		console.log(
			` updated_firm_status_handler msg_id 38 resp ==> ${
				(JSON.stringify({ data, currentUpdateIndex, deviceID, app_id }),
				currentUpdateIndex,
				JSON.stringify(All_Devices))
			}`,
		);
		switch (data.status) {
			case 0:
				if (
					All_Devices[currentUpdateIndex]?.build_number < data?.build_number &&
					data.serial_no == All_Devices[currentUpdateIndex].serial_no
				) {
					console.log(` updated_firm_status_handler msg_id 38 case 0: bin update success`);
					try {
						// EventEmitter.emit("otaState", currentUpdateIndex, "Updated");
						// EventEmitter.emit(
						//   "binVersionUpdateAfterOTAUpdate",
						//   data.cur_firm_vrs,
						//   data.build_number,
						//   currentUpdateIndex,
						//   All_Devices

						// );
						// if (PRODUCT_TYPE == "5" && app_id == data?.app_id) {
						// DialogService.show({
						//   model: 3,
						//   title: "Firmware Update!",
						//   desc: "Firmware update completed successfully. Your device is now up to date!",
						//   but2Text: Globalstrings.ok,
						//   but2Func: async () => {},
						// });
						// }
						toast.success(
							"Firmware Update!,Firmware update completed successfully. Your device is now up to date!",
						);
						// await firmwareUpdatedSuccessfully(All_Devices, currentUpdateIndex);

						// await setAsyncStorage(["OTA_Resume_status"], ["false"], "38 resp case 0 ");
						deviceVersionUpdateAPI(data.serial_no, data.cur_firm_vrs, data.build_number);
					} catch (e) {
						console.log(` updated_firm_status_handler msg_id 38 case 0 update error ==> ${e}`);
					}
					// firmwareAutoUpdateCheck(
					//   All_Devices[currentUpdateIndex]?.serial_no,
					//   currentUpdateIndex,
					//   All_Devices
					// );
				} else {
					console.log(
						` updated_firm_status_handler msg_id 38 case 0 build_number < data.build_number ==> ${
							(All_Devices[currentUpdateIndex]?.build_number < data?.build_number,
							data.serial_no == All_Devices[currentUpdateIndex]?.serial_no)
						}`,
					);
				}
				break;
			// case 1:
			//   if (All_Devices[currentUpdateIndex]?.app_id == data.app_id) {
			//     saveConsole(
			//       LOG_TYPE[0],
			//       CONSOLE_MODE[6],
			//       MODULE_NUMBER[3] + "82",
			//       ` updated_firm_status_handler msg_id 38 case 1: update already in progress `
			//     );
			//     OTA_Inprogress = true;
			//     querryOTA_Status(All_Devices[currentUpdateIndex]?.serial_no);
			//   } else {
			//     saveConsole(
			//       LOG_TYPE[2],
			//       CONSOLE_MODE[6],
			//       MODULE_NUMBER[3] + "83",
			//       ` app id condition failed msg_id 38 case 1: ${
			//         (All_Devices[currentUpdateIndex]?.app_id, data.app_id)
			//       }`
			//     );
			//   }
			//   break;
			case 2:
				console.log(` msg_id 38 case 2 boot partition failed`);
				// EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				toast.error("Update failed please try again later");
				break;
			case 3:
				console.log(` msg_id 38 case 3 ota update handle fail`);
				// EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				toast.error("Update failed please try again later");
				break;
			case 4:
				console.log(` msg_id 38 case 5 invalid binary (fallback to old vers)`);
				// EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				toast.error("Update failed please try again later");
				break;
			case 5:
				console.log(` msg_id 38 case 5 unkown failure`);
				// EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				toast.error("Update failed please try again later");
				break;
			// case 6:
			//   if (All_Devices[currentUpdateIndex]?.app_id == data.app_id) {
			//     saveConsole(
			//       LOG_TYPE[0],
			//       CONSOLE_MODE[6],
			//       MODULE_NUMBER[3] + "88",
			//       ` updated_firm_status_handler msg_id 38 case 6: power failure resp FirmwareAutoUpload ==>`
			//     );
			//     // Request OTA data from device
			//     OTA_Inprogress = true;
			//     EventEmitter.emit("otaState", currentUpdateIndex, "Inprogress");
			//     querryOTA_Status(All_Devices[currentUpdateIndex]?.serial_no);
			//   } else {
			//     saveConsole(
			//       LOG_TYPE[2],
			//       CONSOLE_MODE[6],
			//       MODULE_NUMBER[3] + "89",
			//       ` updated_firm_status_handler msg_id 38 case 6: power failure resp FirmwareAutoUpload ==> ${
			//         (All_Devices[currentUpdateIndex]?.app_id, data.app_id)
			//       }`
			//     );
			//   }
			//   break;
			// case 7:
			//   if (All_Devices[currentUpdateIndex]?.app_id == data.app_id) {
			//     saveConsole(
			//       LOG_TYPE[0],
			//       CONSOLE_MODE[6],
			//       MODULE_NUMBER[3] + "90",
			//       ` updated_firm_status_handler msg_id 38 case 7: no update in progress ==>`
			//     );
			//     //check if firmware file is available and update
			//     OTA_Inprogress = false;
			//     EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
			//     setAsyncStorage(
			//       ["OTA_Resume_status"],
			//       ["false"],
			//       "updated_firm_status_handler " + otaLog
			//     );
			//   } else {
			//     saveConsole(
			//       LOG_TYPE[2],
			//       CONSOLE_MODE[6],
			//       MODULE_NUMBER[3] + "91",
			//       ` updated_firm_status_handler msg_id 38 case 7: no update in progress ==> ${
			//         (All_Devices[currentUpdateIndex]?.app_id, data.app_id)
			//       }`
			//     );
			//   }
			//   break;
			// case 8:
			//   saveConsole(
			//     LOG_TYPE[0],
			//     CONSOLE_MODE[6],
			//     MODULE_NUMBER[3] + "92",
			//     ` updated_firm_status_handler msg_id 38 case 8: cur_frim_vers version ${data}`
			//   );
			//   break;
			default:
				console.log(` msg_id 38 case default: ${data}`);
		}
	} else {
		console.log(` updated_firm_status_handler msg_id 38 no device available`);
	}
};
