import { findIndexConfig } from "../Logic_Layer/logicMethod.js";
import { certVersCompare_API, API_Method_Func } from "../Service_Layer/server_api_handler";
import {
	appEventEmitter,
	queryThermoSettings,
	saveConsole,
	volPowCurSetMsg,
	APP_CONFIG,
	pingInternet,
	setDynamicCertInProgress,
	getDynamicCertInProgress,
	set_auth_sync,
	getAllDeviceList,
	setAllDevicesList,
	setAuthStatus,
	setLED_Mode,
	getGeyserSocketTemp,
	getGeyserWaterTemp,
	getScreenInitalize,
	getSwitchesDetails_Temp,
	getFactoryDefault,
	setTempPanel_Info,
	setIsModifyRouter,
	getModifyRouterState,
	setDeviceTimeZone,
	setDimmerControlValue,
	getDimmerControlValue,
	app_id_encode,
	appid_status_query,
	authenticationVerify,
	auto_OnOff_Temperature,
	// instantOnOFF,
	instantOnOFF_VA,
	PeriodicSetMsg,
	body,
	apiService,
	setConnection,
	setDeviceLoader,
	setLoader,
	setOnOffState,
	setPeriodicData,
	store,
	updateDeviceSettings,
	updatePanelInfo,
	getEnrgId,
	uploadFilesApi,
	logs,
	DialogService,
	socketioEmit_Events,
	socketio_room_Join,
	setAddDevicePayload,
} from "@packages/shared";
import { BASEURL_COMMON } from "../api/base_url";
import Globalstrings from "../Localisation/Localisation.js";
import {
	APPLOG_NAME,
	Default_Duration_OFF,
	Default_Duration_ON,
	Default_HighTemperature,
	Default_Infinity_Toggle,
	DEFAULT_LIGHT_DIMMER,
	Default_LowTemperature,
	LIGHT_DIMMER,
	PRODUCT_TYPE,
	SUB_URL,
} from "../../constants.js";
import LocalStrings from "../../config/localization.js";
import EventEmitter from "react-native-eventemitter";
import {
	decode,
	deviceVersionUpdateAPI,
	ota_connectionLostUpdate,
	start_OTA_Upload,
} from "../OTA/binFileDownload.js";
import {
	getAsyncStorage,
	setAsyncStorage,
} from "../commonFunctions/common_appStateHandler.js";
import { firmwareStorageURL, TextExtention } from "../../constants";
// import // Offline_Data_Trigger_Func_Call,
// // device_app_disconnect,
// // device_connection_table,
// // electrical_periodic_Data_Sync,
// // temperature_periodic_Data_Sync,
// "../AI_Analytics/Compute_analytics";

import {
	CONSOLE_MODE,
	EVENT_DELAY,
	HomeAnalyticsPrecision,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../commonConfiguration/commonConstants.js";
import { downloadAllCert, retriveRequestedCertFile } from "../certFileTransfer/fileTranfer.js";
import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender.js";
import RNExitApp from "react-native-exit-app";
// import { onoff_recommend } from "../Analytics_Application_Config/Analytics_Helper";
import RetryMsg_Timer from "../Pairing_Communication_Module/Communication_Module/retry_Message.js";
import {
	initial_ServerConnection_Data1,
	maxuser_reached,
	remove_device_callback,
} from "../commonFunctions/CallBack.js";
import {
	appid_availability,
	removeDevice_clearalldata,
} from "../../components/Appid_handling.js";
import { showAlertWithoutCancel } from "../Pairing_Communication_Module/Worker_module/Wifi_manager.android.js";
import { toastShow } from "../screenComponents/All_toast.js";
import {
	api_buffer_call,
	NewbufferForDuplicateRemoving,
	offline_api_length,
	remove_buffer,
} from "../commonFunctions/offlineBuffer.js";
import { Linking, Platform } from "react-native";
import handler from "../Pairing_Communication_Module/Communication_Module/establish_Communication.js";
import { SERVER } from "../Pairing_Communication_Module/config/communicationConfig.js";
// import { Geyser_session_data_sync_with_server } from "../Analytics_Application_Config/usage_Analytics.js";
import { ios_localNetworkPermission } from "../Pairing_Communication_Module/helper/permission";
import RNFS from "react-native-fs";
import { readFileData, storeFileData } from "../Service_Layer/storage_handler.js";
import { fetchBinFile } from "../api/auth/http_api.js";
import { Notification_ReAckowledgement } from "../commonFunctions/Listeners.js";
import Siri_Shortcuts from "../Component_Layer/SIRI-Shortcuts/SiriHelper.js";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage.js";
import ConnectionHandler from "../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication";
import { Energy_Saving_Config } from "@packages/shared/src/commonService/commonConfiguration/commonConstants.js";
import { internetState } from "../Pairing_Communication_Module/helper/NetworkListner.js";

let invalid_cert_received_count = 0;
const max_invalid_cert_recevied_count = 5;
const infoLog = "INFO";
const js = "Home_helper.js";
const otaLog = "OTA Home.js";
var LoaderSettimeoutObject = {};
let remove_device_MultiCall = true;
var warnLog = "[warn] ";
var ota_connectCheck = true;
var isFromUrl = false;
var strDeepLinkUrl = "";
let clickTime = Date.now();

// /**
//      @description Asynchronously checks the certificate version of a specific device based on its serial number by calling the `certVersCompare` API.
//      It compares the device's certificate version with the latest version from the server and triggers a download of the updated certificate if there is a mismatch.
//      The function handles multiple checks, logs the results, and updates device details accordingly.

//      - The function retrieves all devices, finds the target device by its serial number, and logs the comparison between the current and latest certificate versions.
//      - If a mismatch is detected, the process to download and update the certificates is initiated.
//      @copyright Last modified 22/10/2024 prasanthi
//      @param {string} serial - The serial number of the device to check and compare certificates for.
//      @returns void
//   */

// const checkCertVersCompareAPI = async (serial_no, getLatestState, deviceStateUpdate) => {
// 	let associative_devices =
// 		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();

// 	const index = findIndexConfig(associative_devices, serial_no);
// 	//  let index = All_Devices.findIndex((device) => device.serial_no == updateData?.serial_no);
// 	saveConsole(
// 		"certLog:1 checkCertVersCompareAPI function called ===>",
// 		serial_no,
// 		" " + index,
// 		JSON.stringify(associative_devices),
// 	);
// 	if (index !== -1 && associative_devices?.length) {
// 		const URL = `${BASEURL_COMMON}cert/certCompare`;
// 		const headers = {
// 			headers: {
// 				"Content-Type": "application/octet-streamg",
// 			},
// 		};
// 		certVersCompare_API(URL, "GET", null, headers)
// 			.then(async (resp) => {
// 				const parsedResp = JSON.parse(resp);
// 				saveConsole("certLog:2 certVersCompare API resp ==> ", parsedResp);
// 				if (parsedResp?.status === "success" && parsedResp?.data?.length) {
// 					let latestCertVersionDetails = {
// 						srv_typ: parsedResp?.data[0]?.servertype,
// 						srv_vrs: parsedResp?.data[0]?.server_ver,
// 						latest_cert_vrs: parsedResp?.data[0]?.Cert_ver,
// 						cert_expiry: parsedResp?.data[0]?.expiration,
// 					};
// 					let myDeviceCertDetails = [
// 						APP_CONFIG?.srv_typ,
// 						associative_devices[index]?.srv_vrs,
// 						associative_devices[index]?.cert_vrs,
// 					];
// 					let serverCertVersionDetails = [
// 						latestCertVersionDetails?.srv_typ,
// 						latestCertVersionDetails?.srv_vrs,
// 						latestCertVersionDetails?.latest_cert_vrs,
// 					];
// 					saveConsole("certLog:2.1 certVersCompare API resp ===> ", latestCertVersionDetails);
// 					associative_devices =
// 						PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
// 					deviceStateUpdate(
// 						associative_devices,
// 						{
// 							latest_cert_vrs: parsedResp?.data[0]?.Cert_ver,
// 							srv_vrs: parsedResp?.data[0]?.server_ver,
// 							srv_typ: parsedResp?.data[0]?.servertype,
// 							cert_expiry: parsedResp?.data[0]?.expiration,
// 						},
// 						associative_devices[index]?.serial_no,
// 					)
// 						.then(() => {
// 							for (let i = 0; i < myDeviceCertDetails.length; i++) {
// 								saveConsole(
// 									"certLog:3 certVersCompare API resp ===> ",
// 									myDeviceCertDetails[i],
// 									serverCertVersionDetails[i],
// 								);
// 								if (
// 									myDeviceCertDetails[i] !== serverCertVersionDetails[i] &&
// 									associative_devices[index]?.router_ssid !== ""
// 								) {
// 									saveConsole("certLog:4 certVersCompare cert version details are not matched.");
// 									let inProgressStatus = getDynamicCertInProgress();
// 									if (inProgressStatus[serial_no] === "Inprogress") {
// 										saveConsole("certLog:4.5 inProgressStatus ===", inProgressStatus);
// 									} else {
// 										inProgressStatus[serial_no] = "Inprogress";
// 										setDynamicCertInProgress(inProgressStatus);
// 										downloadAllCert(
// 											associative_devices[index].serial_no,
// 											index,
// 											associative_devices,
// 											latestCertVersionDetails,
// 										);
// 									}
// 									break;
// 								} else {
// 									saveConsole(
// 										"certLog:5 certVersCompare cert version details are matched. || device does not have router",
// 									);
// 								}
// 							}
// 						})
// 						.catch((updateErr) => {
// 							saveConsole("certLog:6 deviceStateUpdate failed ==> ", updateErr);
// 						});
// 				} else {
// 					saveConsole("certLog:6 certVersCompare API failed");
// 				}
// 			})
// 			.catch((err) => {
// 				saveConsole("certLog:7 certVersCompare API failed ==> ", err);
// 			});
// 	}
// };

// /**
//  * @description Checks the status of a firmware update by retrieving the stored OTA (Over-The-Air) resume status. If the OTA resume status is false or null, it triggers the process to find the firmware update index for associated devices.
//  * @copyright Last modified 22/10/2024 prasanthi
//  * @returns {Promise<void>} Resolves after checking the OTA resume status and optionally initiating the firmware update check.
//  */

// const CheckFirmwareUpdateStatus = async (
// 	getLatestState,
// 	firmwareAutoDownload,
// 	firmwareAutoUpload,
// 	deviceStateUpdate,
// 	userDetailUpdate,
// 	userDetails,
// ) => {
// 	let associative_devices =
// 		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
// 	let ota_resume_status = await getAsyncStorage("OTA_Resume_status");
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[3] + "153",
// 		` ota_resume_status ==> ${ota_resume_status}`,
// 	);

// 	if (ota_resume_status == "false" || ota_resume_status == null) {
// 		associative_devices?.length
// 			? findFirmwareUpdateIndex(
// 					//assosciate_devices
// 					getLatestState,
// 					firmwareAutoDownload,
// 					firmwareAutoUpload,
// 					deviceStateUpdate,
// 					userDetailUpdate,
// 					userDetails,
// 			  )
// 			: null;
// 	} else {
// 		saveConsole(
// 			LOG_TYPE[2],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[3] + "154",
// 			` OTA resume status ==> ${ota_resume_status}`,
// 		);
// 	}
// };

// /**
//  * @description Checks if an OTA (Over-The-Air) update should be initiated for a device at the specified index. If `firmwareAutoUpload` is true, it starts the OTA upload for that device; otherwise, it logs a message indicating no upload is occurring.
//  * @copyright Last modified 22/10/2024 prasanthi
//  * @param {number} index - The index of the device in the `associative_devices` array to check for OTA update status.
//  * @returns {void} This function does not return a value.
//  */

const checkOTA_Update_Status = (index, firmwareAutoUpload, associative_devices) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "158",
		` checkOTA_Update_Status func called ${(index, firmwareAutoUpload)}`,
	);
	if (firmwareAutoUpload) {
		start_OTA_Upload(1, associative_devices[index]?.serial_no, index);
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "159",
			` else block ${firmwareAutoUpload}`,
		);
	}
};

// /**
//  * @description Handles the Over-The-Air (OTA) firmware update process by checking the current version, downloading the firmware if needed, and triggering the update. This function also handles automatic download and upload if those settings are enabled.
//  * @copyright Last modified 22/10/2024 prasanthi
//  * @param {number} index - The index of the device in the list of `associative_devices`.
//  * @returns {Promise<void>} This function is asynchronous and returns a promise that resolves when all update operations are completed.
//  */

const OTA_handler = async (
	index,
	associative_devices,
	firmwareAutoDownload,
	firmwareAutoUpload,
	deviceStateUpdate,
	userDetailUpdate,
	userDetails,
) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "166",
		` OTA_handler function called ${firmwareAutoDownload + firmwareAutoUpload}`,
	);
	var versionCheckData = {
		product_type: PRODUCT_TYPE,
		build_number: associative_devices[index]?.build_number,
		hardware_vers: associative_devices[index]?.hw_vrs,
	};
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "167",
		` deviceVersionCheck API data ==> ${JSON.stringify(versionCheckData)}`,
	);
	//status/build_number_check
	const URL = `${BASEURL_COMMON}status/v2/compare-bin-version`;
	const headers = {
		headers: {
			"Content-Type": "application/json",
		},
	};
	const payload = versionCheckData;
	// changed deviceVersionCheck from http_api.js as API_Method_Func
	API_Method_Func(URL, "POST", payload, headers)
		.then(async (response) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "168",
				` OTA_handler deviceVersionCheck resp ==> ${response}`,
			);
			if (response?.software_upt_version == "updates available" && response?.vers_sts == 1) {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "169",
					` OTA_handler deviceVersionCheck All_Devices.length ==> ${JSON.stringify(response)}`,
				);
				for (let i = 0; i < associative_devices?.length; i++) {
					if (associative_devices[i]?.update_Status != "Inprogress") {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "170",
							`  OTA_handler deviceVersionCheck serial_no ${
								associative_devices[i]?.serial_no + " " + i
							}`,
						);

						await deviceStateUpdate(
							associative_devices,
							{
								device_OTA_State: 0,
								update_Status: "NotUpdated",
							},
							associative_devices[i]?.serial_no,
						);
					}
				}
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "171",
					` OTA_handler latestbinVersion server resp ==>  ${response?.currentBinVers?.build_number}`,
				);
				await setAsyncStorage(
					["LatestBuildNumber"],
					[response?.currentBinVers?.build_number],
					"OTA_handler" + js,
				);
				readFileData(
					firmwareStorageURL + response?.currentBinVers?.build_number + TextExtention,
					true,
				)
					.then((binData) => {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "172",
							` OTA_handler deviceVersionCheck retrieve_binData Firmware already downloaded ==>   ${
								response?.currentBinVers?.build_number + binData?.length
							}`,
						);
					})
					.catch((err) => {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "173",
							` OTA_handler deviceVersionCheck retrieve_binData Firmware not available ==>  ${err}`,
						);
						if (firmwareAutoDownload) {
							setOtaStateFunc1(1, index, deviceStateUpdate, associative_devices);
							downloadFirmwareAPI(
								response?.currentBinVers?.build_number,
								index,
								firmwareAutoUpload,
								userDetailUpdate,
								associative_devices,
								userDetails,
								deviceStateUpdate,
							); //moved
						} else {
							saveConsole(
								LOG_TYPE[2],
								CONSOLE_MODE[6],
								MODULE_NUMBER[3] + "174",
								`OTA_handler deviceVersionCheck retrieve_binData firmwareAutoDownload ==>  ${firmwareAutoDownload}`,
							);
						}
					});
			} else {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "175",
					` OTA_handler deviceVersionCheck negative response ==>  ${response}`,
				);
			}
		})
		.catch((error) => {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "176",
				` OTA_handler error in deviceVersionCheck API  ${error}`,
			);
		});
	if (firmwareAutoUpload) {
		var LatestBuildNumber = await getAsyncStorage("LatestBuildNumber");
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "177",
			` OTA_handler auto update LatestBuildNumber ==>   ${LatestBuildNumber}`,
		);
		readFileData(firmwareStorageURL + LatestBuildNumber + TextExtention, true)
			.then((binData) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "178",
					` OTA_handler retrieve_binData Bin already downloaded initiating auto update ==>   ${
						(LatestBuildNumber, binData?.length)
					}`,
				);
				checkOTA_Update_Status(index, firmwareAutoUpload, associative_devices); //need to add in home_helper
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "179",
					` OTA_handler retrieve_binData Err retrieve binData ==>   ${err}`,
				);
			});
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "180",
			` OTA_handler else firmwareAutoUpload ==>   ${firmwareAutoUpload}`,
		);
	}
};

// /**
//  * @description Searches through the list of associated devices to find the first device that has an update status of "NotUpdated". If found, it triggers the OTA handler for that device. The function logs actions to the console for debugging purposes.
//  * @copyright Last modified 22/10/2024 prasanthi
//  * @returns {Promise<void>} Resolves after attempting to find a device with a "NotUpdated" status and invoking the OTA handler if such a device is found.
//  */

const findFirmwareUpdateIndex = async (
	getLatestState,
	firmwareAutoDownload,
	firmwareAutoUpload,
	deviceStateUpdate,
	userDetailUpdate,
	userDetails,
) => {
	let associative_devices =
		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "155",
		` findFirmwareUpdateIndex func called`,
	);

	for (let i = 0; i < associative_devices?.length; i++) {
		if (associative_devices[i]?.update_Status === "NotUpdated") {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "156",
				` if block ${associative_devices[i]?.update_Status}`,
			);
			OTA_handler(
				i,
				associative_devices,
				firmwareAutoDownload,
				firmwareAutoUpload,
				deviceStateUpdate,
				userDetailUpdate,
				userDetails,
			);
			break;
		} else {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "157",
				` else block ${associative_devices[i]?.update_Status}, index: ${i}`,
			);
		}
	}
};

const setOtaStateFunc1 = async (
	index,
	update_Status,
	deviceStateUpdate,
	associative_devices,
) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "180",
		` setOtaStateFunc params ==> ${index}, ${update_Status}`,
	);
	try {
		let details = PRODUCT_TYPE == "5" ? getAllDeviceList() : associative_devices;

		await deviceStateUpdate(
			details,
			{ update_Status: update_Status },
			details[index]?.serial_no,
		);
	} catch (e) {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "181",
			` setOtaStateFunc error updating asso data ${e}`,
		);
	}
};

// // const setOtaStateFunc1 = async (index, update_Status, getLatestState, deviceStateUpdate) => {
// //  saveConsole(
// //   LOG_TYPE[0],
// //   CONSOLE_MODE[6],
// //   MODULE_NUMBER[3] + "180",
// //   ` setOtaStateFunc params ==> ${(index, update_Status)}`
// //  );
// //  try {
// //   // var details;
// //   // setAllDevices((nextState) => {
// //   //  details = [...nextState];
// //   //  return nextState;
// //   // });
// //   getLatestState();
// //   await deviceStateUpdate(
// //    details,
// //    { update_Status: update_Status },
// //    details[index]?.serial_no
// //   );
// //  } catch (e) {
// //   saveConsole(
// //    LOG_TYPE[0],
// //    CONSOLE_MODE[6],
// //    MODULE_NUMBER[3] + "181",
// //    ` setOtaStateFunc error updating asso data ${e}`
// //   );
// //  }
// // };

// /**
//  * @description Downloads a firmware binary file based on the provided build number, decodes and stores the binary data, and triggers the OTA update process if the file is valid. Handles any errors during file download, decoding, or storage.
//  * @copyright Last modified 22/10/2024 prasanthi
//  * @param {string|number} build_number - The build number of the firmware to be downloaded.
//  * @param {number} index - The index of the device for which the firmware is being downloaded.
//  * @returns {Promise<void>} This function performs asynchronous operations and returns a promise that resolves with no value.
//  */

const downloadFirmwareAPI = async (
	build_number,
	index,
	firmwareAutoUpload,
	userDetailUpdate,
	associative_devices,
	userDetails,
	deviceStateUpdate,
) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "160",
		` downloadFirmwareAPI func called ${build_number}`,
	);
	// const URL = `_${build_number}.bin`;
	const URL = `_${associative_devices[index]?.hw_vrs}_${build_number}.bin`;
	const headers = {
		headers: {
			"Content-Type": "application/octet-streamg",
		},
	};

	// fetchBinFile from http_api.js
	fetchBinFile(URL, "GET", null, headers)
		.then(async (resp) => {
			let decodedBinData = await decode(resp);

			if (decodedBinData[0] == 233) {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "161",
					` Downloaded bin length ==> ${decodedBinData?.length}`,
				);

				//  storeFileData(firmwareStorageURL + "1234" + TextExtention, binData, "ascii", MODULE_NUMBER[3] + "187")
				// store_binData from cacheStorage.js
				storeFileData(
					firmwareStorageURL + build_number + TextExtention,
					decodedBinData,
					"ascii",
					MODULE_NUMBER[3] + "187",
				)
					.then(async (res) => {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "162",
							` Bin file stored successfully`,
						);
						userDetailUpdate(userDetails, {
							latest_Bin_File_Length: decodedBinData.length,
							latest_build_num: build_number,
							curCacheBuildNum: build_number,
						});
						checkOTA_Update_Status(index, firmwareAutoUpload, associative_devices);
					})
					.catch((err) => {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "163",
							` Error in bin store ${err}`,
						);
						setOtaStateFunc1(0, index, deviceStateUpdate, associative_devices);
					});
			} else {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "164",
					` Invalid magic bit found in downloaded bin file`,
				);
			}
		})
		.catch(async (e) => {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "165",
				` err in bin file download API ${e}`,
			);
			setOtaStateFunc1(0, index, deviceStateUpdate, associative_devices);
		});
};

// /**
//  * @description Handles the dynamic certificate status response from the server.
//  * This function updates device states based on the certificate status, manages the
//  * retrieval of certificate files, and logs appropriate messages for different response statuses.
//  * @copyright Last modified 22/10/2024 prasanthi
//  * @param {Object} data - The response data from the server regarding certificate status.
//  * @param {string} data.serial_no - The serial number of the device associated with the certificate.
//  * @param {boolean} data.is_set_res - Indicates whether the certificate setting response is set.
//  * @param {number} data.resp_sts - The response status from the server (e.g., request success, failure, or denial).
//  * @param {number} data.srv_certi_sts - The server certificate status (e.g., valid, invalid, or unverified).
//  * @param {string} data.cert_type - The type of certificate requested.
//  * @param {string} data.app_id - The application ID associated with the device.
//  * @returns {Promise<void>} A promise that resolves when the certificate status handling is complete.
//  */

const dynamic_cert_sts_handler1 = async (data, userDetails) => {
	const certLog = "certLog Home.js";
	saveConsole(
		certLog + ":1 server_Cert_Resp_Handler msg_id 34 resp ==> ",
		data,
		data?.is_set_res,
		"",
	);
	let associative_devices = await getAllDeviceList();
	var selectedDevice = findIndexConfig(associative_devices, data.serial_no);

	let { frame } = await body([
		{
			setorquery: 0,
			message: "factorydefault",
		},
	]);
	let inProgressStatus = getDynamicCertInProgress();
	saveConsole(certLog + ":2 getDynamicCertInProgress ==> ", inProgressStatus, "", "");

	let latestCertVersionDetails = {
		srv_typ: associative_devices[selectedDevice]?.srv_typ,
		srv_vrs: associative_devices[selectedDevice]?.srv_vrs,
		latest_cert_vrs: associative_devices[selectedDevice]?.latest_cert_vrs,
		cert_expiry: associative_devices[selectedDevice]?.cert_expiry,
	};
	saveConsole(
		certLog + ":2 server_Cert_Resp_Handler msg_id 34 all device details ==> ",
		selectedDevice,
		associative_devices,
		"",
	);
	if (data?.is_set_res) {
		if (selectedDevice != -1 && associative_devices[selectedDevice].app_id == data.app_id) {
			switch (data?.resp_sts) {
				case 0:
					saveConsole(
						certLog + ":3 server_Cert_Resp_Handler msg_id 34 case 0: request failed ",
						data?.resp_sts,
						data?.err_type,
						"",
					);
					break;
				case 1:
					saveConsole(
						certLog + ":4 server_Cert_Resp_Handler msg_id 34 case 1: request success ",
						data?.resp_sts,
						associative_devices[selectedDevice].router_ssid,
					);
					if (associative_devices[selectedDevice].router_ssid != "") {
						retriveRequestedCertFile(
							data.cert_type,
							data.serial_no,
							selectedDevice,
							latestCertVersionDetails,
							invalid_cert_received_count,
							//  All_Devices,
							associative_devices,
							userDetails,
						);
					}
					break;
				case 2:
					saveConsole(
						certLog + ":5 server_Cert_Resp_Handler msg_id 34 case 2: request denied ",
						data?.resp_sts,
						data?.err_type,
						"",
					);
					break;
				default:
					saveConsole(
						certLog + ":6 server_Cert_Resp_Handler msg_id 34 case: default condition ==>",
						data?.Status,
						"",
						"",
					);
			}
		} else {
			saveConsole(
				certLog +
					":7 server_Cert_Resp_Handler msg_id 34 no device available or app id condition failed",
				associative_devices[selectedDevice].app_id,
				data,
				"",
			);
		}
	} else {
		switch (data?.srv_certi_sts) {
			case 0:
				saveConsole(
					certLog + ":8 server_Cert_Resp_Handler msg_id 34 case 0: Unverified certificate",
					"",
					"",
					"",
				);
				saveConsole(certLog + ":1 factory default query frame ==> ", frame, typeof frame, "");
				delete inProgressStatus[data.serial_no];
				saveConsole(certLog + ":9.1 inProgressStatus", inProgressStatus, "", "");
				setDynamicCertInProgress(inProgressStatus);
				sendMessage(frame, data.serial_no, undefined, undefined, undefined, 11)
					.then((res) => {
						saveConsole(certLog + ":2 server_Cert_Resp_Handler 11 query sent success", res, "", "");
					})
					.catch((err) => {
						saveConsole(certLog + ":3 server_Cert_Resp_Handler 11 query Sent Failed", err, "", "");
					});
				invalid_cert_received_count = 0;
				break;
			case 1:
				saveConsole(
					certLog + ":9 server_Cert_Resp_Handler msg_id 34 case 1: Valid certificate",
					"",
					"",
					"",
				);
				saveConsole(certLog + ":1 factory default query frame ==> ", frame, typeof frame, "");
				delete inProgressStatus[data.serial_no];
				saveConsole(certLog + ":9.2 inProgressStatus", inProgressStatus, "", "");
				setDynamicCertInProgress(inProgressStatus);
				sendMessage(frame, data.serial_no, undefined, undefined, undefined, 11)
					.then((res) => {
						saveConsole(certLog + ":2 server_Cert_Resp_Handler 11 query sent success", res, "", "");
					})
					.catch((err) => {
						saveConsole(certLog + ":3 server_Cert_Resp_Handler 11 query Sent Failed", err, "", "");
					});
				invalid_cert_received_count = 0;
				break;
			case 2:
				saveConsole(
					certLog +
						":10 server_Cert_Resp_Handler msg_id 34 case 2: Invalid certificated, invalid_cert_received_count ==> ",
					invalid_cert_received_count,
					"",
					associative_devices[selectedDevice].router_ssid,
				);
				if (invalid_cert_received_count < max_invalid_cert_recevied_count) {
					invalid_cert_received_count = invalid_cert_received_count + 1;
					if (associative_devices[selectedDevice].router_ssid != "") {
						if (inProgressStatus[data.serial_no] == "Inprogress") {
							saveConsole("Dynamic certificate is already in progress");
						} else {
							if (latestCertVersionDetails?.latest_cert_vrs != undefined) {
								inProgressStatus[data.serial_no] = "Inprogress";
								setDynamicCertInProgress(inProgressStatus);
								downloadAllCert(
									associative_devices[selectedDevice].serial_no,
									selectedDevice,
									associative_devices,
									latestCertVersionDetails,
								);
							} else {
								saveConsole(
									certLog +
										":13 server_Cert_Resp_Handler msg_id 34 case 2: latest_cert_vrs not found  ==> ",
									"",
								);
							}
						}
					}
				} else {
					saveConsole(
						certLog + ":11 server_Cert_Resp_Handler maximum invalid cert count reached.",
						invalid_cert_received_count <= max_invalid_cert_recevied_count,
						invalid_cert_received_count,
					);
				}
				break;
			default:
				saveConsole(
					certLog + ":12 server_Cert_Resp_Handler msg_id 34 case: default condition ==>",
					data?.srv_certi_sts,
					"",
					"",
				);
		}
	}
};

/**All Modules Firmware version update*/

const binVersionNewAllUpdate = async (
	cur_firm_vrs,
	build_number,
	index,
	srv_typ,
	srv_vrs,
	cert_vrs,
	deviceStateUpdate,
) => {
	let associative_devices = await getAllDeviceList();
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "181",
		`binVersionUpdateAfterOTAUpdate ==> ${JSON.stringify({
			cur_firm_vrs,
			build_number,
			index,
			srv_typ,
			srv_vrs,
			cert_vrs,
			associative_devices,
		})}`,
	);

	try {
		if (Number(associative_devices[index]?.cur_firm_vrs) < Number(cur_firm_vrs)) {
			deviceVersionUpdateAPI(associative_devices[index]?.serial_no, cur_firm_vrs, build_number);
			let updated_list = associative_devices;
			updated_list[index] = {
				...updated_list[index],
				build_number,
				cur_firm_vrs,
				update_Status:
					associative_devices[index]?.build_number < build_number
						? "Updated"
						: associative_devices[index]?.update_Status,
				srv_vrs: srv_vrs,
				cert_vrs: cert_vrs,
				srv_typ: srv_typ,
			};
			await deviceStateUpdate(
				associative_devices,
				{
					cur_firm_vrs: cur_firm_vrs,
					build_number: build_number,
					update_Status:
						associative_devices[index]?.build_number < build_number
							? "Updated"
							: associative_devices[index]?.update_Status,
					srv_vrs: srv_vrs,
					cert_vrs: cert_vrs,
					srv_typ: srv_typ,
				},
				associative_devices[index]?.serial_no,
			);

			appEventEmitter.emit("updatefirmVersion", updated_list);
		}
	} catch (err) {}
};

/**
 * @description Updates the device's firmware version and build number after an OTA (Over-The-Air) update.
 * This function checks if the new build number is higher than the current one and updates the device status
 * accordingly. It also handles alerts for successful updates and logs information.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {string} cur_firm_vrs - The current firmware version after the OTA update.
 * @param {string} build_number - The new build number to be set.
 * @param {number} index - The index of the device in the All_Devices array.
 * @param {Array<Object>} All_Devices - The array of all device objects containing their current states.
 * @param {Object} userDetails - The details of the user interacting with the device.
 * @param {string} srv_typ - The service type associated with the device.
 * @param {string} srv_vrs - The service version associated with the device.
 * @param {string} cert_vrs - The certificate version associated with the device.
 * @returns {Promise<void>} A promise that resolves when the device status has been updated successfully.
 */
// const binVersionUpdateAfterOTAUpdate1 = async (
// 	cur_firm_vrs,
// 	build_number,
// 	index,
// 	getLatestState,
// 	userDetails,
// 	srv_typ,
// 	srv_vrs,
// 	cert_vrs,
// 	deviceStateUpdate,
// ) => {
// 	let associative_devices =
// 		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
// 	saveConsole(
// 		otaLog + ":1 binVersionUpdateAfterOTAUpdate ==>",
// 		{ cur_firm_vrs, build_number, index, srv_typ, srv_vrs, cert_vrs },
// 		associative_devices,
// 		userDetails,
// 	);
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[3] + "181",
// 		`binVersionUpdateAfterOTAUpdate ==> ${JSON.stringify({
// 			cur_firm_vrs,
// 			build_number,
// 			index,
// 			srv_typ,
// 			srv_vrs,
// 			cert_vrs,
// 			associative_devices,
// 			userDetails,
// 		})}`,
// 	);

// 	try {
// 		if (Number(associative_devices[index]?.cur_firm_vrs) < Number(cur_firm_vrs)) {
// 			deviceVersionUpdateAPI(associative_devices[index]?.serial_no, cur_firm_vrs, build_number);
// 			let updated_list = associative_devices;
// 			updated_list[index] = {
// 				...updated_list[index],
// 				build_number,
// 				cur_firm_vrs,
// 				update_Status:
// 					associative_devices[index]?.build_number < build_number
// 						? "Updated"
// 						: associative_devices[index]?.update_Status,
// 				srv_vrs: srv_vrs,
// 				cert_vrs: cert_vrs,
// 				srv_typ: srv_typ,
// 			};

// 			EventEmitter.emit("updatefirmVersion", updated_list);
// 		}

// 		await deviceStateUpdate(
// 			associative_devices,
// 			{
// 				cur_firm_vrs: cur_firm_vrs,
// 				build_number: build_number,
// 				update_Status:
// 					associative_devices[index]?.build_number < build_number
// 						? "Updated"
// 						: associative_devices[index]?.update_Status,
// 				srv_vrs: srv_vrs,
// 				cert_vrs: cert_vrs,
// 				srv_typ: srv_typ,
// 			},
// 			associative_devices[index]?.serial_no,
// 		);

// 		if (associative_devices[index]?.build_number < build_number) {
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[3] + "182",
// 				`binVersionUpdateAfterOTAUpdate cur_firm_vrs and build number is updated`,
// 			);

// 			if (PRODUCT_TYPE == "5") {
// 				DialogService.show({
// 					model: 3,
// 					title: "Firmware Update!",
// 					desc: "Firmware update completed successfully. Your device is now up to date!",
// 					but2Text: Globalstrings.ok,
// 					but2Func: async () => {
// 						EventEmitter.emit("firmwareSuccess", index, "Updated", build_number);
// 					},
// 				});

// 				deviceVersionUpdateAPI(associative_devices[index]?.serial_no, cur_firm_vrs, build_number);
// 			} else {
// 				DialogService.show({
// 					model: 3,
// 					title: Globalstrings.UpdateDeviceSoftware,
// 					desc: Globalstrings.formatString(
// 						Globalstrings.DeviceSoftwareUpdatedSuccessfully,
// 						associative_devices[index]?.name,
// 					),
// 					but2Text: Globalstrings.ok,
// 					but2Func: async () => {
// 						saveConsole(
// 							LOG_TYPE[0],
// 							CONSOLE_MODE[6],
// 							MODULE_NUMBER[3] + "183",
// 							` OTA updated alert: user pressed Ok`,
// 						);
// 					},
// 				});
// 			}
// 		} else {
// 			saveConsole(
// 				LOG_TYPE[2],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[3] + "184",
// 				`binVersionUpdateAfterOTAUpdate else ${JSON.stringify({
// 					assoc_build_number: associative_devices[index]?.build_number,
// 					build_number: build_number,
// 				})}`,
// 			);
// 		}
// 	} catch (e) {
// 		saveConsole(
// 			LOG_TYPE[2],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[3] + "185",
// 			` binVersionUpdateAfterOTAUpdate catch ${e}`,
// 		);
// 	}
// 	if (PRODUCT_TYPE != "5") {
// 		checkCertVersCompareAPI(
// 			associative_devices[index]?.serial_no,
// 			getLatestState,
// 			deviceStateUpdate,
// 		);
// 	}
// };

/**
 * @description Handles the successful removal of a device from the user's account.
 * It resets the selected device, scrolls to the top of the device list, and
 * removes the device's data from the application state. Depending on the
 * alert type from the response, it displays an appropriate notification to the user.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data object containing details about the device removal.
 * @param {Array} alldevice - The list of all devices associated with the user.
 * @returns {Promise<void>} A promise that resolves when the device removal process is completed.
 */

const remove_device_success = async (
	data,
	alldevice,
	getLatestSelectedDevice,
	flatListRef,
	getLatestState,
	setAllDevices,
	_id,
	loginState,
	removeDevice,
	setSelectedDevice,
) => {
	try {
		setSelectedDevice(0);

		flatListRef.current.scrollToIndex({ index: 0 });
	} catch (err) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[13] + "37",
			`Data: flatListRef.current.scrollToIndex({ index: i }) ${JSON.stringify(err)}`,
		);
	}
	removeDevice_clearalldata(data.serial_no, _id, loginState, removeDevice, alldevice)
		.then((res) => {
			if (PRODUCT_TYPE != "5") {
				deviceLoadingControl(
					data.serial_no,
					false,
					undefined,
					"remove_device_success",
					getLatestState,
					setAllDevices,
				);
			} else {
				deviceLoadingControl_Panel(data.serial_no, false, undefined, "remove_device_success");
			}

			authStatusControl(data.serial_no, true, 2, undefined, getLatestState, setAllDevices);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "38",
				`Data: Remove device alert type ${data.alertType}`,
			);
			switch (data.alertType) {
				case 0:
					showAlertWithoutCancel(
						Globalstrings.alertRemoveRouterTitle,
						LocalStrings.deviceRemovedOnwithoutConnection,
					);

					break;
				case 1:
					toastShow(Globalstrings.DeviceRemovedSuccessfully);
					break;
				case 2:
					showAlertWithoutCancel("ALERT", Globalstrings.deviceRemovedOnTimeout);
					break;
				case 3:
					break;
				case 4:
					break;
				default:
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[13] + "39",
						`Data: Show no alert to user since unmatched value found ${data.alertType}`,
					);
			}
		})
		.catch((e) => {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "40",
				`Data: Show no alert to user since unmatched value found ${JSON.stringify(e)}`,
			);
		});
};

/**
 * @function Timer_Starting
 * @description Initiates a timer that enables multiple device removal calls after a brief delay.
 * This function sets a flag to allow subsequent removal requests after 300 milliseconds.
 * @copyright Last modified 22/10/2024 prasanthi
 * @returns {Promise<void>} A promise that resolves when the timer has been set.
 */

const Timer_Starting = async () => {
	setTimeout(() => {
		remove_device_MultiCall = true;
	}, 300);
};

/**
 * @callback remove_device_func
 * @description Handles the device removal process by checking the device's connection
 * and application status before sending a removal message. If the conditions aren't met,
 * 0 -> direct remove
 * 1 -> respose from device
 * 2 -> timeout
 * 3 -> authentication fail
 * it checks for multiple removal requests and processes accordingly.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data object containing device information and redirection status.
 * @param {Object} data1 - Additional data related to the device removal process.
 * @returns {Promise<void>} A promise that resolves when the removal process is initiated or completed.
 */

// const remove_device_func1 = async (
// 	data,
// 	data1,
// 	getLatestSelectedDevice,
// 	setRemoveDevice,
// 	loginState,
// 	getLatestState,
// 	flatListRef,
// 	setAllDevices,
// 	_id,
// 	removeDevice,
// 	setSelectedDevice,
// ) => {
// 	try {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[13] + "31",
// 			`Data: Remove Device Func ${JSON.stringify(data)} ${JSON.stringify(data1)}`,
// 		);
// 		setRemoveDevice(false);
// 		// let SELECTED_device = selectedDevice;
// 		let SELECTED_device = await getLatestSelectedDevice();

// 		//  setSelectedDevice((nextState) => {
// 		//   SELECTED_device = nextState;
// 		//   return nextState;
// 		//  });
// 		var alldevice = await getAllDeviceList();
// 		const connectivity =
// 			store.getState().deviceStatus_state.connection[alldevice[SELECTED_device].serial_no]
// 				?.connection || false;
// 		if (
// 			connectivity &&
// 			alldevice[SELECTED_device].app_id > 0 &&
// 			alldevice[SELECTED_device].token_key > 0 &&
// 			data.device_redirected == false
// 		) {
// 			var { frame, trancact, data0 } = await app_id_encode(
// 				2,
// 				loginState.userToken == "" ? 0 : 1,
// 				0,
// 				alldevice[SELECTED_device].app_id,
// 				alldevice[SELECTED_device].token_key,
// 				0,
// 			);
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[13] + "32",
// 				`Data: Remove Device Removing appid ${JSON.stringify(data0)}`,
// 			);
// 			sendMessage(
// 				frame,
// 				alldevice[SELECTED_device].serial_no,
// 				undefined,
// 				undefined,
// 				undefined,
// 				13,
// 				trancact,
// 				data,
// 			);
// 			remove_device_callback(5000, alldevice[SELECTED_device].serial_no);
// 			if (PRODUCT_TYPE != 5) {
// 				deviceLoadingControl(
// 					alldevice[SELECTED_device].serial_no,
// 					true,
// 					undefined,
// 					"remove_device_func",
// 					getLatestState,
// 					setAllDevices,
// 				);
// 			} else {
// 				deviceLoadingControl_Panel(data.serial_no, true, undefined, "remove_device_func");
// 			}
// 		} else {
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[13] + "40",
// 				"Before calling events===>",
// 			);
// 			const promise_Check = new Promise(async (resolve, reject) => {
// 				let value = remove_device_MultiCall;
// 				if (value) {
// 					remove_device_MultiCall = false;
// 					await Timer_Starting();
// 					resolve(true);
// 				} else {
// 					resolve(false);
// 				}
// 			});
// 			promise_Check
// 				.then((isCheck) => {
// 					if (isCheck) {
// 						remove_device_Else_Func(
// 							alldevice,
// 							data,
// 							data1,
// 							getLatestSelectedDevice,
// 							flatListRef,
// 							getLatestState,
// 							setAllDevices,
// 							_id,
// 							loginState,
// 							removeDevice,
// 							setSelectedDevice,
// 						);
// 					} else {
// 						saveConsole(
// 							LOG_TYPE[0],
// 							CONSOLE_MODE[6],
// 							MODULE_NUMBER[13] + "42",
// 							"Invalid case no need to call another time",
// 						);
// 					}
// 				})
// 				.catch((err) => {
// 					saveConsole(
// 						LOG_TYPE[0],
// 						CONSOLE_MODE[6],
// 						MODULE_NUMBER[13] + "43",
// 						"err in calling events===>" + err,
// 					);
// 				});
// 		}
// 	} catch (err) {}
// };

/**
 *
 * @param {string} serial_no serial number of the device
 * @param {boolean} status status of the loader of the particular device true and false
 * indiacate turn on and turn off respectivily
 * @param {number} timeout when timeout is given it will turn off the loading after given milliseconf
 */
const deviceLoadingControl = async (
	serial_no,
	status,
	timeout,
	checkfunctionname,
	getLatestState,
	setAllDevices,
	switchId,
) => {
	saveConsole("checkfunctionname", checkfunctionname, timeout, "");
	try {
		let associative_devices = await getAllDeviceList();

		saveConsole(
			infoLog,
			js,
			"ALLDevice inside device Loading control",
			JSON.stringify(associative_devices),
		);
		saveConsole(
			infoLog,
			js,
			"params of deviceLoading control ",
			serial_no + " " + status + " " + timeout,
		);
		if (associative_devices && associative_devices?.length) {
			if (switchId) {
				// store.dispatch(await Loading_Structure_Form(serial_no, status, switchId));
				let dispatchData = {
					serial_no: serial_no,
					data: status,
					relayId: switchId,
				};
				store.dispatch(setDeviceLoader(dispatchData));

				if (status && timeout) {
					var LoaderSettimeout = setTimeout(async () => {
						// store.dispatch(await Loading_Structure_Form(serial_no, false, switchId));
						let dispatchData = {
							serial_no: serial_no,
							data: false,
							relayId: switchId,
						};
						store.dispatch(setDeviceLoader(dispatchData));
						saveConsole(`Loader TIMEOUT FOR ${serial_no} - ${switchId}`, "", "", "");
					}, timeout);
					if (!LoaderSettimeoutObject[serial_no]) LoaderSettimeoutObject[serial_no] = {};
					LoaderSettimeoutObject[serial_no][switchId] = LoaderSettimeout;
				}
			} else {
				let index = associative_devices?.findIndex(
					(asso_devices) => asso_devices.serial_no == serial_no,
				);
				for (let i = 0; i < associative_devices[index]?.switches?.length; i++) {
					let switch_id = associative_devices[index].switches[i]?.switch_id;
					let dispatchData = {
						serial_no: serial_no,
						data: status,
						relayId: switch_id,
					};
					store.dispatch(setDeviceLoader(dispatchData));
					if (status && timeout) {
						var LoaderSettimeout = setTimeout(async () => {
							let dispatchData = {
								serial_no: serial_no,
								data: status,
								relayId: switch_id,
							};
							store.dispatch(setDeviceLoader(dispatchData));
							saveConsole(`Loader TIMEOUT FOR ${serial_no} - ${switch_id}`, "", "", "");
						}, timeout);

						if (!LoaderSettimeoutObject[serial_no]) LoaderSettimeoutObject[serial_no] = {};
						LoaderSettimeoutObject[serial_no][switch_id] = LoaderSettimeout;
					}
				}
			}
			// let dispatchData = {
			// 	serial_no: serial_no,
			// 	data: status,
			// };
			// store.dispatch(setDeviceLoader(dispatchData));

			// if (status && timeout) {
			// 	var LoaderSettimeout = setTimeout(() => {
			// 		deviceLoadingControl(
			// 			serial_no,
			// 			false,
			// 			undefined,
			// 			"settimeout",
			// 			getLatestState,
			// 			setAllDevices,
			// 		);
			// 	}, timeout);
			// 	saveConsole("LoaderSettimeout", LoaderSettimeout);
			// 	LoaderSettimeoutObject[serial_no]
			// 		? (LoaderSettimeoutObject[serial_no] = LoaderSettimeout)
			// 		: (LoaderSettimeoutObject[serial_no] = LoaderSettimeout);
			// }
		}
	} catch (error) {}
};

/**
 * @function remove_device_Else_Func
 * @description Handles the removal of a device when certain conditions are met.
 * This function checks if the device removal request is authorized based on the provided data
 * and invokes the success handler if valid.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Array} alldevice - An array of all devices currently registered.
 * @param {Object} data - The data related to the device removal request.
 * @param {Object} data1 - The response data from the device indicating the result of the removal attempt.
 * @returns {Promise<void>} A promise that resolves when the device removal process is complete.
 */

const remove_device_Else_Func = async (
	alldevice,
	data,
	data1,
	getLatestSelectedDevice,
	flatListRef,
	getLatestState,
	setAllDevices,
	_id,
	loginState,
	removeDevice,
	setSelectedDevice,
) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "41",
		"How many times calling===>",
	);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "33",
		`Data: remove_device_Else_Func Device removed by device response ${JSON.stringify(
			data1,
		)} ${JSON.stringify(alldevice)}}`,
	);
	if (data1) {
		//  var ind = alldevice.findIndex((index) => index.serial_no == data1.serial_no);

		let ind = findIndexConfig(alldevice, data1.serial_no);
		if (ind != -1) {
			if (data1.serial_no == alldevice[ind].serial_no && alldevice[ind].app_id == data1.app_id) {
				remove_device_success(
					data,
					alldevice,
					getLatestSelectedDevice,
					flatListRef,
					getLatestState,
					setAllDevices,
					_id,
					loginState,
					removeDevice,
					setSelectedDevice,
				);
			} else {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[13] + "34",
					`Data: Un_authorizated attempt to remove devices step 1`,
				);
			}
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "35",
				`Data: Un_authorizated attempt to remove devices step 2 ${ind}`,
			);
		}
	} else {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[13] + "36",
			`Data: App removed device else part ${JSON.stringify(data)}}`,
		);
		remove_device_success(
			data,
			alldevice,
			getLatestSelectedDevice,
			flatListRef,
			getLatestState,
			setAllDevices,
			_id,
			loginState,
			removeDevice,
			setSelectedDevice,
		);
	}
};

/**
 *
 * @param {string} serial_no serial number of the device
 * @param {boolean} replace if set it will replace based on status else it will increment or decrement based on status
 * @param {number} status if replace is set the given number will replace else if status value will incement else valuw will decement
 * @param {number} timeout when timeout is given it will turn off the loading after given milliseconf
 **/
const authStatusControl = async (
	serial_no,
	replace,
	status,
	timeout,
	getLatestState,
	setAllDevices,
) => {
	try {
		let associative_devices =
			PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
		saveConsole(
			infoLog,
			js,
			"ALLDEVICE INSIDE DEVICE authStatusControl",
			JSON.stringify({
				associative_devices,
				params: {
					serial_no,
					status,
					timeout,
				},
			}),
		);
		if (associative_devices && associative_devices?.length) {
			const index = findIndexConfig(associative_devices, serial_no);

			if (replace) {
				associative_devices[index].auth_status = status;
			} else {
				if (status) associative_devices[index].auth_status++;
				else associative_devices[index].auth_status--;
			}
			setAllDevices([...associative_devices]);
			setAllDevicesList([...associative_devices], "helper2");

			if (status && timeout) {
				setTimeout(() => {}, timeout);
			}
		}
	} catch (error) {}
};

/**
 * @description Callback function to update the state of all devices with the provided data. Updates multiple device attributes such as firmware version, name, admin status, heating duration, and network details, and synchronizes this data across device state.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data object containing updated information for a specific device.
 * @param {string} data.serial_no - The serial number of the device to be updated.
 * @param {Object} [data.data] - Contains various properties like `max_alaram_supported` and `name` for device update.
 * @param {number} [data.prime_mode_enable] - If present, updates the admin status of the device.
 * @param {boolean} [data.remove_success] - If true, resets the admin status of the device.
 * @param {string} [data.app_id] - The app ID associated with the device.
 * @param {string} [data.token_key] - The token key for the device.
 * @param {number} [data.HeatingDuration] - The heating duration usage limit.
 * @param {string} [data.ssid] - The SSID (network name) of the device's router.
 * @param {string} [data.bssid] - The BSSID (MAC address) of the device's router.
 * @param {string} [data.updateblemac] - The Bluetooth MAC address of the device.
 * @param {string} [data.IP_add] - The IP address of the device.
 * @returns {Promise<void>} Returns a promise that updates the state of the devices.
 */

// const alldeviceUpdate1 = async (data, getLatestState, setAllDevices, deviceStateUpdate) => {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[23] + "1",
// 		`Data: Data update in alldevice update callback ${JSON.stringify(data)}`,
// 	);

// 	let associative_devices =
// 		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
// 	const index = findIndexConfig(associative_devices, data.serial_no);

// 	try {
// 		data.data && associative_devices[index]
// 			? ((associative_devices[index].max_alaram_supported = data.data.max_alaram_supported),
// 			  (associative_devices[index].name = data.data.name))
// 			: null;
// 		"prime_mode_enable" in data
// 			? (associative_devices[index].is_admin = data.prime_mode_enable)
// 			: null;
// 		"remove_success" in data ? (associative_devices[index].is_admin = false) : null;
// 		"app_id" in data && associative_devices && associative_devices?.length
// 			? ((associative_devices[index].app_id = data.app_id),
// 			  (associative_devices[index].token_key = data.token_key))
// 			: null;
// 		"HeatingDuration" in data
// 			? (associative_devices[index].heating_dur_usg_limit = data?.HeatingDuration)
// 			: null;
// 		"bssid" in data && "ssid" in data
// 			? ((associative_devices[index].router_ssid = data.action_cmd != 1 ? data.ssid : ""),
// 			  (associative_devices[index].router_mac = data.action_cmd != 1 ? data.bssid : ""))
// 			: null;
// 		"updateblemac" in data ? (associative_devices[index].BLE_mac = data.updateblemac) : null;
// 		"IP_add" in data ? (associative_devices[index].IP_add = data.IP_add) : null;
// 	} catch (e) {
// 		saveConsole("erorr state udpate", e);
// 	}
// 	//  saveConsole("alldeviceUpdate after updating all device data ", associative_devices);
// 	//due old evemitter old associative so fallback for handling get asso from pojo
// 	let All_Device = getAllDeviceList();
// 	if (All_Device.length && All_Device[index]?.serial_no == data.serial_no) {
// 		setAllDevices([...associative_devices]);
// 		setAllDevicesList(associative_devices, "helper3");
// 		await deviceStateUpdate(
// 			associative_devices,
// 			associative_devices[index],
// 			associative_devices[index]?.serial_no,
// 		);
// 	} else {
// 		saveConsole("Invalid alldeviceUpdate", All_Device, associative_devices);
// 	}
// };

/**
 * @description Callback function to process acknowledgment frames by removing the buffer for the selected device and updating the state of all devices and the selected device index.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data received in the acknowledgment frame.
 * @returns {Promise<void>} Returns a promise that handles state updates for devices and the selected device.
 */

const frameAck1 = async (data, getLatestState, getLatestSelectedDevice, setAllDevices) => {
	let associative_devices = PRODUCT_TYPE == "5" ? await getAllDeviceList() : getLatestState();
	let selectedDevice = getLatestSelectedDevice();

	associative_devices[selectedDevice]?.serial_no
		? remove_buffer(associative_devices[selectedDevice]?.serial_no, data)
		: null;
};

/**
 * @description Updates the parameters of a device based on the provided data.
 * It checks for specific conditions such as SSID changes and connection success,
 * and performs necessary updates in the state for the corresponding device.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data containing parameters to update for the device.
 * @param {string} data.serial_no - The serial number of the device to update.
 * @param {string} [data.ssid] - The new SSID to associate with the device, if available.
 * @param {boolean} [data.force_remove_flag] - Flag indicating whether to force remove the router settings.
 * @param {number} [data.router_conn_success] - Indicates the success status of the router connection.
 * @param {string} [data.app_id] - The application ID for the device.
 * @returns {Promise<void>} Returns a promise that resolves when the device parameters are updated.
 */

const device_parameter_update1 = async (data, deviceStateUpdate) => {
	saveConsole(js + " device_parameter_update function called", data, associative_devices, "");

	let associative_devices = await getAllDeviceList();

	const ind = findIndexConfig(associative_devices, data.serial_no);

	if (ind != -1) {
		saveConsole(js + " Checking SSID found are not", "ssid" in data, "", "");
		if ("ssid" in data) {
			if (data.force_remove_flag == true && associative_devices[ind].app_id == data.app_id) {
				let updateData = {
					serial_no: associative_devices[ind]?.serial_no,
					settings: {
						router_ssid: "",
						router_mac: "",
					},
				};
				store.dispatch(updateDeviceSettings(updateData));
				// await deviceStateUpdate(associative_devices, source, associative_devices[ind]?.serial_no);
			} else {
				if (!data.router_conn_success == 0) {
					saveConsole(
						"router_conn_success failure received || not initiated by this app id",
						"",
						"",
						"",
					);
				} else if (data.force_remove_flag == true) {
					let updateData = {
						serial_no: associative_devices[ind]?.serial_no,
						settings: {
							router_ssid: "",
							router_mac: "",
						},
					};
					store.dispatch(updateDeviceSettings(updateData));
					// await deviceStateUpdate(associative_devices, source, associative_devices[ind]?.serial_no);
				} else if (data.force_remove_flag == false) {
					// var source = {
					// 	router_ssid: data.ssid,
					// };
					let updateData = {
						serial_no: associative_devices[ind]?.serial_no,
						settings: {
							router_ssid: data.ssid,
						},
					};
					store.dispatch(updateDeviceSettings(updateData));
					// await deviceStateUpdate(associative_devices, source, associative_devices[ind]?.serial_no);
				} else {
					saveConsole(
						"home.js:1646 alldeviceUpdate router data ==> ",
						data.force_remove_flag,
						associative_devices[ind]?.app_id,
						data?.app_id,
					);
				}
			}
			let isModifyRouter = getModifyRouterState();
			if (isModifyRouter) {
				EventEmitter.emit("setting_loader", false);
				setIsModifyRouter(false);
			}
		}
	} else {
		saveConsole("Given serial number is not found allDevice state table", "", "", "");
	}
};

/**
 * @description Updates the device ID information in the device list based on the provided data.
 * It retrieves the list of all devices, finds the index of the device with the specified serial number,
 * and updates the device state if found.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data containing the new device ID information.
 * @param {string} data.serial_no - The serial number of the device to update.
 * @returns {Promise<void>} Returns a promise that resolves when the device ID update operation is completed.
 */

const Device_ID_Update_Function1 = async (data, deviceStateUpdate) => {
	let associative_devices = await getAllDeviceList();

	const ind = findIndexConfig(associative_devices, data.serial_no);

	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[23] + "99",
		`Data : ${associative_devices} Data2 :${data} Data3 :${ind}`,
	);
	if (associative_devices.length && ind != -1) {
		await deviceStateUpdate(
			associative_devices,
			data,
			data.serial_no,
			MODULE_NUMBER[23] + "100",
		);
	}
};

/**
 * @description Updates the user control parameters for a specific device based on the provided data.
 * It retrieves the list of all devices, finds the device with the specified serial number,
 * and updates its control parameters if the device is found.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data containing the user control parameters to update.
 * @param {string} data.serial_no - The serial number of the device to update.
 * @param {Object} data.data - The control parameters to be updated for the device.
 * @returns {Promise<void>} Returns a promise that resolves when the parameter update operation is completed.
 */

const user_control_params_update1 = async (data, deviceStateUpdate) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[8] + "40",
		`Data: ${JSON.stringify(data)}`,
	);

	let associative_devices = await getAllDeviceList();

	const ind = findIndexConfig(associative_devices, data.serial_no);

	if (ind != -1) {
		data.data.parameterID == 4 && setLED_Mode(data.data.dev_led_quiet_mode);
		delete data.data.parameterID;
		await deviceStateUpdate(
			associative_devices,
			data.data,
			associative_devices[ind]?.serial_no,
			MODULE_NUMBER[8] + "41",
		);
	}
};

/**
 * @description Handles periodic updates of device data based on the provided input.
 * It updates the state of devices in the system by processing the incoming data and syncing
 * the respective parameters for each device type.
 * @param {Object} data - The data containing periodic updates for a specific device.
 * @param {string} data.serial_no - The serial number of the device being updated.
 * @param {Object} data.data - The specific data to update, which includes the parameter ID and values.
 * @param {number} data.data.parameterID - The identifier for the type of data being updated (e.g., electrical, temperature).
 * @param {number} data.data.current - The current value being updated (in milliamps).
 * @param {number} data.data.voltage - The voltage value being updated (in millivolts).
 * @param {number} data.data.power - The power value being updated.
 * @param {number} data.data.temp - The temperature value being updated (in millivolts).
 * @returns {Promise<object>} Returns a promise that resolves when the periodic data update operation is completed.
 * @copyright Last modified 22/10/2024 prasanthi
 *
 */

let queue = false;

const periodic_data_update1 = async (data, getLatestState) => {
	if (queue) {
		setTimeout(() => periodic_data_update1(data, getLatestState), 50);
		return;
	}
	queue = true;
	try {
		await periodic_data_update2(data, getLatestState);
	} finally {
		queue = false;
	}
};

const periodic_data_update2 = async (data, getLatestState) => {
	let associative_devices =
		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
	const index = findIndexConfig(associative_devices, data.serial_no);
	let prevData = store.getState().deviceStatus_state.periodic_data;
	const HomeAnalyticsPrecision = false;
	if (index != -1) {
		const serial_exists = Object.keys(prevData).includes(data.serial_no);
		let PeriodicData = serial_exists ? prevData[data.serial_no] : {};

		switch (data.data.parameterID) {
			case 1:
				// electrical_periodic_Data_Sync(data, associative_devices);
				PeriodicData = {
					...PeriodicData,
					//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
					//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
					current: isFinite(data.data.current)
						? parseFloat(
								(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						  )
						: 0,
					voltage: isFinite(data.data.voltage)
						? parseFloat(
								(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
						  )
						: 0,
					power: parseInt(data.data.power),
					eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
						? true
						: PeriodicData.eleTempQueryStatus,
				};

				break;
			case 2:
				// temperature_periodic_Data_Sync(data, associative_devices);
				PeriodicData = {
					...PeriodicData,
					temp: Math.round((data.data.temp / 1000) * 10) / 10,
					temperQueryStatus: !prevData[data.serial_no]?.temperQueryStatus
						? true
						: PeriodicData.temperQueryStatus,
				};

				break;

			default:
				break;
		}

		let final = {
			...prevData,
			[data.serial_no]: {
				...(!serial_exists && prevData[data.serial_no]),
				...PeriodicData,
			},
		};

		store.dispatch(setPeriodicData(final));
	}
};

let queue1 = false;

const periodic_data_update_ProuctType_five = async (data, getLatestState) => {
	if (queue1) {
		setTimeout(() => periodic_data_update_ProuctType_five(data, getLatestState), 50);
		return;
	}
	queue1 = true;
	try {
		await periodic_data_update2_ProuctType_five(data, getLatestState);
	} finally {
		queue1 = false;
	}
};

const periodic_data_update2_ProuctType_five = async (data) => {
	let associative_devices = await getAllDeviceList();
	const index = findIndexConfig(associative_devices, data.serial_no);
	let prevData = store.getState().deviceStatus_state.periodic_data;
	const HomeAnalyticsPrecision = false;

	if (index != -1) {
		const serial_exists = Object.keys(prevData).includes(data.serial_no);
		let PeriodicData = serial_exists ? prevData[data.serial_no] : {};

		switch (data.data.parameterID) {
			case 1:
				PeriodicData = {
					...PeriodicData,
					1: {
						...PeriodicData[1],

						current: isFinite(data.data.current)
							? parseFloat(
									(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							  )
							: 0,
						voltage: isFinite(data.data.voltage)
							? parseFloat(
									(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							  )
							: 0,
						power: parseInt(data.data.power),
						eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
							? true
							: PeriodicData.eleTempQueryStatus,
					},
				};

				break;
			case 2:
				PeriodicData = {
					...PeriodicData,

					1: {
						...PeriodicData[1],
						temp: Math.round((data.data.temp / 1000) * 10) / 10,
						temperQueryStatus: !prevData[data.serial_no]?.temperQueryStatus
							? true
							: PeriodicData.temperQueryStatus,
					},
				};

				break;

			case 5:
				PeriodicData = {
					...PeriodicData,
					1: {
						smoke_detector: data.data.smoke_detector,
					},
				};

				break;
			case 6:
				PeriodicData = {
					...PeriodicData,
					1: {
						...PeriodicData[1],
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
						current: isFinite(data.data.current)
							? parseFloat(
									(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							  )
							: 0,
						voltage: isFinite(data.data.voltage)
							? parseFloat(
									(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							  )
							: 0,
						power: parseInt(data.data.power),
						eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
							? true
							: PeriodicData.eleTempQueryStatus,
					},
				};

				break;
			case 7:
				PeriodicData = {
					...PeriodicData,
					2: {
						...PeriodicData[2],
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
						current: isFinite(data.data.current)
							? parseFloat(
									(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							  )
							: 0,
						voltage: isFinite(data.data.voltage)
							? parseFloat(
									(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							  )
							: 0,
						power: parseInt(data.data.power),
						eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
							? true
							: PeriodicData.eleTempQueryStatus,
					},
				};

				break;
			case 8:
				PeriodicData = {
					...PeriodicData,
					3: {
						...PeriodicData[3],
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
						current: isFinite(data.data.current)
							? parseFloat(
									(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							  )
							: 0,
						voltage: isFinite(data.data.voltage)
							? parseFloat(
									(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							  )
							: 0,
						power: parseInt(data.data.power),
						eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
							? true
							: PeriodicData.eleTempQueryStatus,
					},
				};

				break;
			case 9:
				PeriodicData = {
					...PeriodicData,
					4: {
						...PeriodicData[4],
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
						current: isFinite(data.data.current)
							? parseFloat(
									(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							  )
							: 0,
						voltage: isFinite(data.data.voltage)
							? parseFloat(
									(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							  )
							: 0,
						power: parseInt(data.data.power),
						eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
							? true
							: PeriodicData.eleTempQueryStatus,
					},
				};

				break;
			case 10:
				PeriodicData = {
					...PeriodicData,
					5: {
						...PeriodicData[5],
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
						current: isFinite(data.data.current)
							? parseFloat(
									(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							  )
							: 0,
						voltage: isFinite(data.data.voltage)
							? parseFloat(
									(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							  )
							: 0,
						power: parseInt(data.data.power),
						eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
							? true
							: PeriodicData.eleTempQueryStatus,
					},
				};

				break;
			case 11:
				PeriodicData = {
					...PeriodicData,
					6: {
						...PeriodicData[6],
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
						current: isFinite(data.data.current)
							? parseFloat(
									(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							  )
							: 0,
						voltage: isFinite(data.data.voltage)
							? parseFloat(
									(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							  )
							: 0,
						power: parseInt(data.data.power),
						eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
							? true
							: PeriodicData.eleTempQueryStatus,
					},
				};

				break;
			case 12:
				PeriodicData = {
					...PeriodicData,

					1: {
						1: {
							voltage: isFinite(data.data.R_phase_voltage)
								? parseFloat((data.data.R_phase_voltage / 1000).toFixed(1))
								: 0,
							current: isFinite(data.data.R_phase_current)
								? parseFloat(
										(data.data.R_phase_current / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
								  )
								: 0,
							power: isFinite(data.data.R_phase_power)
								? parseFloat((data.data.R_phase_power / 1000).toFixed(1))
								: 0,
						},
						2: {
							voltage: isFinite(data.data.Y_phase_voltage)
								? parseFloat((data.data.Y_phase_voltage / 1000).toFixed(1))
								: 0,
							current: isFinite(data.data.Y_phase_current)
								? parseFloat(
										(data.data.Y_phase_current / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
								  )
								: 0,
							power: isFinite(data.data.Y_phase_power)
								? parseFloat((data.data.Y_phase_power / 1000).toFixed(1))
								: 0,
						},
						3: {
							voltage: isFinite(data.data.B_phase_voltage)
								? parseFloat((data.data.B_phase_voltage / 1000).toFixed(1))
								: 0,
							current: isFinite(data.data.B_phase_current)
								? parseFloat(
										(data.data.B_phase_current / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
								  )
								: 0,
							power: isFinite(data.data.B_phase_power)
								? parseFloat((data.data.B_phase_power / 1000).toFixed(1))
								: 0,
						},
					},

					eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
						? true
						: PeriodicData.eleTempQueryStatus,
				};

				break;

			case 13:
				PeriodicData = {
					...PeriodicData,
					0: {
						room_temp: isFinite(data.data.room_temp)
							? parseFloat((parseFloat(data.data.room_temp) / 1000).toFixed(2))
							: 0,
						coil_temp: data.data.coil_temp,
						humidity: data.data.humidity,
					},
				};
				// PeriodicData = {
				// 	...PeriodicData,

				// 	2: {
				// 		communicationType: data.data.LTE_WIFI_status ?? 0,

				// 		signIndication: data.data.sign_indication ?? 1,

				// 		signalStrength:
				// 			data.data.sign_indication === 0
				// 				? -Math.abs(data.data.Signal_strength)
				// 				: data.data.Signal_strength,
				// 	},

				// 	eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
				// 		? true
				// 		: PeriodicData.eleTempQueryStatus,
				// };
				break;
			case 14:
				PeriodicData = {
					...PeriodicData,
					1: {
						...PeriodicData[1],
						co_sensor_value: data.data.co_sensor_value,
						humidity_sensor_value: isFinite(data.data.humidity_sensor_value)
							? parseFloat((data.data.humidity_sensor_value / 100).toFixed(2))
							: 0,
						air_quality_sensor_value: data.data.air_quality_sensor_value,
						noise_sensor_value: data.data.noise_sensor_value,
						co_sensor_sts: data.data.co_sensor_sts,
						humidity_sensor_sts: data.data.humidity_sensor_sts,
						air_quality_sensor_sts: data.data.air_quality_sensor_sts,
						noise_sensor_sts: data.data.noise_sensor_sts,
					},
				};

				break;
			default:
				break;
		}

		let final = {
			...prevData,
			[data.serial_no]: {
				...(!serial_exists && prevData[data.serial_no]),
				...PeriodicData,
			},
		};
		store.dispatch(setPeriodicData(final));
	}
};
/**
 * @description Updates the status of all devices based on the provided update data.
 * Specifically handles cases where a router failure is detected and updates device
 * details accordingly, clearing router-related information.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} updateData - The data used to update device statuses.
 * @param {string} updateData.serial_no - The serial number of the device to be updated.
 * @param {string} updateData.task - The task type indicating the update action (e.g., "routerfailupdate").
 * @returns {Promise<void>} A promise that resolves when the device status update is complete.
 */

// const allDeviceStatus1 = async (
// 	updateData,
// 	getLatestState,
// 	updateAllDeviceStatus,
// 	setAllDevices,
// ) => {
// 	let associative_devices =
// 		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();

// 	let index = findIndexConfig(associative_devices, updateData.serial_no);

// 	try {
// 		if (updateData.task == "routerfailupdate") {
// 			let RouterName = associative_devices[index].router_ssid;

// 			if (RouterName != "") {
// 				associative_devices[index].router_ssid = "";
// 				associative_devices[index].router_mac = "";
// 				await updateAllDeviceStatus(associative_devices);
// 				saveConsole("allDeviceStatus after updating associative device ", associative_devices);

// 				setAllDevices([...associative_devices]);
// 				setAllDevicesList([...associative_devices], "helper4");
// 			} else {
// 				saveConsole(warnLog, js, "Didn't show Alert to User for wrong password", RouterName);
// 			}
// 		}
// 	} catch (error) {
// 		saveConsole(warnLog, js, "error in allDeviceStatus " + error, updateData);
// 	}
// };

/**
 * @function redirectOptions
 * @description Handles navigation and actions based on the provided URL parameter.
 * This function manages various user actions such as logging out, removing a device,
 * uploading logs, displaying alerts, and navigating to different screens.
 * @param {string} url - The action identifier that determines what action to take.
 * Possible values include "Logout", "RemoveDevice", "Log", "Testcase", "virtualDevices",
 * and "report".
 * @returns {Promise<void>} This function returns a promise that resolves to void.
 * It does not return any specific value, but may invoke other functions and update
 * application state.
 * @copyright Last modified 22/10/2024 prasanthi
 *
 */

// const redirectOptions = async (
// 	url,
// 	setOptions,
// 	setVisible,
// 	loginState,
// 	signOut,
// 	getLatestState,
// 	setRemoveDevice,
// 	setViewTcAlert,
// 	setDevice,
// 	navigation,
// 	selectedDevice,
// ) => {
// 	setOptions(false);
// 	if (url == "Logout") {
// 		api_buffer_call();
// 		var offline_api_lengthCheck = await offline_api_length();

// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[7] + "50",
// 			`Date buffer.length : ${JSON.stringify(offline_api_lengthCheck)}`,
// 		);
// 		if (offline_api_lengthCheck == 0) {
// 			setVisible(true);
// 		} else if (loginState.userToken == "") {
// 			setVisible(true);
// 		} else {
// 			DialogService.show({
// 				model: 3,
// 				title: Globalstrings.LogoutAlert,

// 				desc: Globalstrings.SomeDataAreNotSyncedWithServer,
// 				but1Text: Globalstrings.cancel,
// 				but1Func: async () => {},
// 				but2Text: Globalstrings.logout,
// 				but2Func: async () => {
// 					logout1(signOut, getLatestState);
// 				},
// 			});
// 			//  Alert.alert(Globalstrings.LogoutAlert, Globalstrings.SomeDataAreNotSyncedWithServer, [
// 			//   {
// 			//    text: Globalstrings.cancel,
// 			//    onPress: async () => {},
// 			//    style: "cancel",
// 			//   },
// 			//   {
// 			//    text: Globalstrings.logout,
// 			//    onPress: async () => {
// 			//     logout1(signOut, getLatestState);
// 			//    },
// 			//   },
// 			//  ]);
// 		}
// 	} else if (url == "RemoveDevice") {
// 		setRemoveDevice(true);
// 	} else if (url == "Log") {
// 		uploadFilesApi();
// 	} else if (url == "Testcase") {
// 		setViewTcAlert(true);
// 	} else if (url == "virtualDevices") {
// 		var data = {
// 			id: _id,
// 			serial_no: "SWH0123456789013",
// 			name: "Test Device",
// 			device_internet: true,
// 		};
// 		setDevice(data);
// 	} else if (url == "report") {
// 		navigation.navigate("reportScreen");
// 	} else if (url == "Support") {
// 		navigation.navigate("Support");
// 	} else {
// 		navigation.push(url, selectedDevice);
// 	}
// };

/**
 * @description Logs out the user from the application, clearing any ongoing dynamic certificate processes
 * and signing out from the device's session.
 * @copyright Last modified 22/10/2024 prasanthi
 * @returns {Promise<void>} A promise that resolves when the logout process is completed.
 */

/**
 * @description Triggers the loader functionality for a device, optionally checks for an OTA firmware update, and updates the device loading state based on the provided data.
 *
 * @param {string} serial - The serial number of the device.
 * @param {boolean} data - The flag indicating whether to enable (`true`) or disable (`false`) the loader.
 * @param {number} time - The time interval for checking the loader status.
 * @param {boolean} ota_availableChek - A flag indicating whether OTA update availability should be checked.
 * @param {string} checkloaderfunction - The name or description of the function triggering the loader change.
 * @copyright Last modified 22/10/2024 prasanthi
 * @returns {void} Triggers loader state changes and checks OTA firmware update status if applicable.
 */

// const loaderCallFunc1 = async (
// 	serial,
// 	data,
// 	time,
// 	ota_availableChek,
// 	checkloaderfunction,
// 	getLatestState,
// 	firmwareAutoDownload,
// 	firmwareAutoUpload,
// 	deviceStateUpdate,
// 	userDetailUpdate,
// 	userDetails,
// 	setAllDevices,
// ) => {
// 	if (ota_availableChek && ota_connectCheck) {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[3] + "151",
// 			` checking for ota update ${(serial, data, time, ota_availableChek, checkloaderfunction)}`,
// 		);
// 		CheckFirmwareUpdateStatus(
// 			getLatestState,
// 			firmwareAutoDownload,
// 			firmwareAutoUpload,
// 			deviceStateUpdate,
// 			userDetailUpdate,
// 			userDetails,
// 		);
// 		ota_connectCheck = false;
// 	} else {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[3] + "152",
// 			` ota update was not checked ${(ota_availableChek, ota_connectCheck)}`,
// 		);
// 	}
// 	if (data) {
// 		if (PRODUCT_TYPE != 5) {
// 			deviceLoadingControl(
// 				serial,
// 				true,
// 				undefined,
// 				checkloaderfunction,
// 				getLatestState,
// 				setAllDevices,
// 			);
// 		} else {
// 			deviceLoadingControl_Panel(data.serial_no, true, undefined, "OTA loader");
// 		}
// 	} else {
// 		if (PRODUCT_TYPE != 5) {
// 			deviceLoadingControl(
// 				serial,
// 				false,
// 				undefined,
// 				checkloaderfunction,
// 				getLatestState,
// 				setAllDevices,
// 			);
// 		} else {
// 			deviceLoadingControl_Panel(data.serial_no, false, undefined, "OTA loader");
// 		}
// 	}
// };

/**
 * @function addNewDevice
 * @description Navigates the user to the "AddNewDevice" screen.
 * This function is typically called when the user opts to add a new device
 * through the application's user interface.
 * @copyright Last modified 22/10/2024 prasanthi
 * @returns {void} This function does not return	 a value.
 */

const addNewDevice = (navigation) => {
	navigation.push("AddNewDevice");
};

/**
     @description Asynchronously retrieves the "is_unread" status from local storage, checks if any notifications or maintenance messages are unread, 
     and updates the state accordingly. If the stored data is unavailable, it defaults to an object with both notification and maintenance set to false.
     @copyright Last modified 22/10/2024 prasanthi
     @returns void
  */

const is_unread1 = async (setNotify_len) => {
	var is_read = await getAsyncStorage("is_unread", MODULE_NUMBER[11] + "9");
	is_read = is_read ? is_read : { notification: true, maintenance: false };
	setNotify_len(is_read);
};

/**
     @description Asynchronously checks if the platform is iOS, and if so, requests local network permissions by calling the `ios_localNetworkPermission` function. This is specific to iOS devices.
     @copyright Last modified 22/10/2024 prasanthi
     @returns  void
  */

const localNetworkPermission = async () => {
	if (Platform.OS === "ios") {
		await ios_localNetworkPermission();
	}
};

/**
 * @description Handles the back navigation behavior. If the user can navigate back within the app, it goes back to the previous screen.
 * If not, it handles a double-tap on the back button to exit the app. It also checks and hides options if they are shown.
 * @param {Object} navigation - The navigation object used for managing screen transitions.
 * @param {boolean} showOptions - A boolean state to check if options are visible on the screen.
 * @param {function} setOptions - A setter function to hide the options.
 * @param {number} lastBackPressed - The timestamp of the last back button press.
 * @param {function} setLastBackPressed - A setter function to update the timestamp of the last back button press.
 * @param {function} closeApplication - A function that closes the application.
 * @returns {boolean} Always returns true to indicate the back press was handled.
 * @copyright Last modified 22/10/2024 prasanthi
 */

// export var localvar = false;

const goBack1 = (
	navigation,
	showOptions,
	setOptions,
	lastBackPressed,
	setCloseApp,
	setLastBackPressed,
) => {
	// Check if there is a screen to go back to
	if (!navigation.canGoBack()) {
		// If the options menu is showing, hide it
		if (showOptions) {
			setOptions(false);
		} else {
			const now = Date.now();

			if (clickTime && now - clickTime <= 2000) {
				setLastBackPressed(true);
				setTimeout(() => {
					WriteLogBeforeExit(setCloseApp);
				}, 2100);
			} else {
				clickTime = Date.now();

				toastShow(Globalstrings.exitDoubleTap);
			}
		}
	} else {
		// Navigate to the previous screen
		navigation.goBack();
	}
	return true;
};

export const WriteLogBeforeExit = async (setCloseApp) => {
	const analytics_Session_data = await getGeyserSocketTemp();
	const analytics_Water_data = await getGeyserWaterTemp();
	saveConsole(analytics_Session_data, "analytics_datacloseApplication======>");

	if (analytics_Session_data != null) {
		await setAsyncStorage(
			["GeyzerSocketData"],
			[analytics_Session_data],
			"geyser_session_store " + "home_helper.js",
			MODULE_NUMBER[6] + "40",
		);
	}
	if (analytics_Water_data != null) {
		await setAsyncStorage(
			["GeyzerWaterData"],
			[analytics_Water_data],
			"usage_session_store " + "home_helper.js",
		);
	}

	let filePath =
		Platform.select({
			android: RNFS.DocumentDirectoryPath,
			ios: RNFS.LibraryDirectoryPath,
		}) +
		"/" +
		APPLOG_NAME +
		".txt";

	try {
		const formattedLogs = logs.join("\n");
		await RNFS.writeFile(filePath, formattedLogs, "utf8");
	} catch (error) {}
	closeApplication(setCloseApp);
};

/**
 * @description Closes the application by terminating any existing connections and then exiting the app.
 * This function first destroys the active connection, resets the close app state, and then triggers the app's exit process.
 * @returns {Promise<void>} Returns a promise that resolves once the application has closed. 
   * @copyright Last modified 22/10/2024 prasanthi

 */

const closeApplication = async (setCloseApp) => {
	try {
		// You could execute demolishConnection in parallel, if it's safe.
		setCloseApp(false);
		// clickTime = false;
		RNExitApp.exitApp();

		// Perform demolition in the background (async, non-blocking)
		await handler.demolishConnection();
	} catch (error) {}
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

const App_ID_Full_Status_Check1 = async (data) => {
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

/**
 * @description Handles the connection status for a device, determining whether the connection is coming from the server or locally.
 * It updates the connection status for a specific device, performs server authentication if needed, and syncs device data with the server.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - An object containing the serial number and connection data for the device.
 * @param {string} data.serial_no - The serial number of the device.
 * @param {boolean} data.data - The connection status data from the server (true or false).
 * @returns {Promise<void>} This function performs asynchronous operations but does not return a value.
 */

let eventQueue1 = [];
let isProcessing1 = false;

const processQueue1 = () => {
	if (eventQueue1.length === 0) {
		isProcessing1 = false;
		return;
	}

	isProcessing1 = true;

	setconnectionFunc2(eventQueue1[0]);
	eventQueue1.shift();

	setTimeout(() => {
		processQueue1();
	}, 100);
};

const setconnectionFunc2 = (
	data,
	getLatestState,
	loginState,
	setAllDevices,
	updateAllDeviceStatus,
	isListenerActive,
) => {
	// Add the event data to the queue
	eventQueue1.push({
		data,
		getLatestState,
		loginState,
		setAllDevices,
		updateAllDeviceStatus,
		isListenerActive,
	});
	// Start processing if not already doing so
	if (!isProcessing1) {
		processQueue1();
	}
};

const setconnectionFunc1 = async (
	data,
	getLatestState,
	loginState,
	setAllDevices,
	updateAllDeviceStatus,
	isListenerActive,
) => {
	// let {
	// 	data,
	// 	getLatestState,
	// 	loginState,
	// 	setAllDevices,
	// 	updateAllDeviceStatus,
	// 	isListenerActive,
	// } = eventData;
	let associative_devices = await getAllDeviceList();

	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.COMMUNICATION,
		MODULE_NUMBER.communication + 0,
		"ENTERING SETCONNECTION" + JSON.stringify(data) + JSON.stringify(associative_devices),
	);
	try {
		if (associative_devices && associative_devices?.length) {
			let index = findIndexConfig(associative_devices, data.serial_no);
			if (data && data?.serial_no) {
				let connection_data = store.getState().deviceStatus_state.connection;
				let current_data = connection_data[data.serial_no]
					? connection_data[data.serial_no]
					: {
							localConnection: false,
							serverConnection: false,
							connection: false,
					  };

				if ("data" in data) {
					if (current_data?.serverConnection != data.data) {
						// store.dispatch(LoaderInfoUpdate(data.data));
						// store.dispatch(
						// 	await Connection_type(data.serial_no, data.data, connection_data, "server")
						// );

						// Batch Redux updates
						let connectionDispatch = {
							serial_no: data.serial_no,
							type: "server",
							data: data.data,
						};
						const dispatchPromises = [
							// store.dispatch(LoaderInfoUpdate(data.data)),
							store.dispatch(setLoader(data.data)),
							store.dispatch(setConnection(connectionDispatch)),
							// store.dispatch(
							// 	await Connection_type(data.serial_no, data.data, connection_data, "server"),
							// ),
						];

						await Promise.all(dispatchPromises);

						if (data.data) {
							if (PRODUCT_TYPE != 5) {
								deviceLoadingControl(
									data.serial_no,
									false,
									undefined,
									"setconnectionFunc",
									getLatestState,
									setAllDevices,
								);
							} else {
								deviceLoadingControl_Panel(data.serial_no, data.data, undefined, "setconnectionFunc");
							}

							if (associative_devices[index].token_key && associative_devices[index].app_id) {
								if (isListenerActive) {
									let associative_devices_latest =
										PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
									await updateAllDeviceStatus(associative_devices_latest);
									saveConsole("setconnectionFunc ALLDEVICE LIST", associative_devices_latest, "", "");
								}

								initial_ServerConnection_Data1(
									data.serial_no,
									associative_devices[index].token_key,
									associative_devices[index].app_id,
									associative_devices[index].product_id,
								);
							} else {
								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE[6],
									MODULE_NUMBER[13] + "5",
									`APP ID OR TOKEN_KEY NOT FOUND IN setconnectionFunc ${JSON.stringify(
										associative_devices[index],
									)} `,
								);
								if (current_data?.localConnection != true) {
									set_auth_sync(true, data.serial_no);
									var { frame, trancact } = await appid_availability(associative_devices[index], 1);
									sendMessage(frame, data.serial_no, SERVER, undefined, undefined, 13, trancact, {
										Current_Device: associative_devices[index],
										Usertoken: 1,
									});
								} else {
									saveConsole("LOCAL CONNECTION TRUE IN SERVER MODE", "", "", "");
								}
							}
						} else {
							let prevData = store.getState().deviceStatus_state.periodic_data;
							const serial_exists = Object.keys(prevData).includes(data.serial_no);
							let PeriodicData = serial_exists ? prevData[data.serial_no] : {};
							// associative_devices[index].temperQueryStatus = false;
							// associative_devices[index].eleTempQueryStatus = false;
							PeriodicData = {
								...PeriodicData,
								eleTempQueryStatus: false,
								temperQueryStatus: false,
							};

							let final = {
								...prevData,
								[data.serial_no]: {
									...(!serial_exists && prevData[data.serial_no]),
									...PeriodicData,
								},
							};

							store.dispatch(setPeriodicData(final));
							EventEmitter.emit("periodic_data_reset", data?.serial_no);
							if (PRODUCT_TYPE === "5") {
								reset_periodic_electrical_data1_ProductType_five(
									data?.serial_no,
									getLatestState,
									setAllDevices,
								);
							} else {
								reset_periodic_electrical_data1(data?.serial_no, getLatestState, setAllDevices);
							}

							await RetryMsg_Timer.destroySpecific_deviceTimer(data?.serial_no);

							if (isListenerActive) {
								let associative_devices_latest =
									PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
								await updateAllDeviceStatus(associative_devices_latest); //Muthu
							}

							saveConsole("CONNECTION COMMING FROM SERVER AS FALSE", data, "", "");
						}

						//Run heavy tasks in background
						setTimeout(() => {
							api_buffer_call();
							// Offline_Data_Trigger_Func_Call(associative_devices);
							// Geyser_session_data_sync_with_server(associative_devices);
						}, 0);
					} else {
						saveConsole(warnLog, js, "TRYING TO UPDATE CONNECTION TWICE IN SERVER CONNECTION", "");
					}
				} else {
					saveConsole(warnLog, js, "NO DATA IN data FOR SERVER CONNECTION", "");
				}
			}
		} else {
			saveConsole(
				"ASSOIATIVE DEVICES NOT FOUND IN setconnectionFunc",
				associative_devices,
				"",
				"",
			);
		}
	} catch (err) {}
};

/**
 * @description Handles the instant on/off status update for devices, manages associated device state changes, and displays toast messages based on device and app status.
 *
 * @param {Object} data - Data object containing device information.
 * @param {string} data.serial_no - The serial number of the device.
 * @param {number} data.relay_status - Status of the relay, where 1 indicates "on" and 0 indicates "off".
 * @param {number} data.state - Represents the state for various operations:
 *   - 1: App on/off
 *   - 2: Device on/off
 *   - 3: Schedule on/off
 * @param {number} data.app_id - Application ID associated with the device.
 * @param {boolean} [data.response_sts] - Optional status to indicate response for device loading control.
 * @copyright Last modified 06/11/2024.
 * @returns {void} - Updates device state, displays status messages, and controls loader state.
 */
// const instantonoffstatusFunc1 = async (
// 	data,
// 	getLatestState,
// 	setAllDevices,
// 	deviceStateUpdate,
// ) => {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[18] + "4",
// 		`Data : ${JSON.stringify(data)}`,
// 	);
// 	let associative_devices = await getAllDeviceList();
// 	//console.error("egeasfdaskkj");
// 	// let prevData = store.getState().OnOff_status.onOff_data;
// 	if (associative_devices && associative_devices?.length) {
// 		let index = findIndexConfig(associative_devices, data.serial_no);
// 		// associative_devices[index].onOffStatus = data.relay_status;
// 		let dispatchData = {
// 			serial_no: data.serial_no,
// 			data: !!data.relay_status,
// 			relayId: 1,
// 		};
// 		store.dispatch(setOnOffState(dispatchData));
// 		// store.dispatch(await OnOff_Structure_Form(data.serial_no, !!data.relay_status, prevData));
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[18] + "5",
// 			`Data : ${JSON.stringify(associative_devices)}`,
// 		);

// 		// setAllDevices([...associative_devices]);
// 		// setAllDevicesList([...associative_devices]);

// 		await getUrlAsync();
// 		//query_notify 0 - means query, 1 - means notify
// 		if (data?.query_notify) {
// 			const connectivity =
// 				store.getState().deviceStatus_state.connection[associative_devices[index].serial_no]
// 					?.connection;

// 			if (data?.state === 1 && data?.app_id !== associative_devices[index].app_id) {
// 				data?.relay_status === 1
// 					? toastShow(`${associative_devices[index].name} ${Globalstrings.AppButtonON}`)
// 					: toastShow(`${associative_devices[index].name} ${Globalstrings.AppButtonOFF}`);
// 			} else if (data?.state == 2) {
// 				data?.relay_status === 1
// 					? toastShow(`${associative_devices[index].name} ${Globalstrings.DeviceButtonON}`)
// 					: toastShow(`${associative_devices[index].name} ${Globalstrings.DeviceButtonOFF}`);
// 				isAutoTemp_Check_Disabled(associative_devices, index, deviceStateUpdate);
// 			} else if (data?.state == 3 && connectivity) {
// 				data?.relay_status === 1
// 					? toastShow(`${associative_devices[index].name} ${Globalstrings.ScheduleON}`)
// 					: toastShow(`${associative_devices[index].name} ${Globalstrings.ScheduleOFF}`);
// 			} else {
// 				saveConsole("relay_status state ===> ", data?.state);
// 			}
// 		}
// 	}

// 	if ("response_sts" in data) {
// 		if (associative_devices && associative_devices?.length) {
// 			let localConnection =
// 				store.getState().deviceStatus_state.connection[data.serial_no].localConnection;
// 			if (localConnection && data?.response_sts === false) {
// 				toastShow(Globalstrings.PleaseTryAfterOneSecond);
// 			}
// 		}

// 		deviceLoadingControl(
// 			data.serial_no,
// 			false,
// 			undefined,
// 			"instantonoffstatusFunc",
// 			getLatestState,
// 			setAllDevices,
// 		);
// 		clearTimeout(LoaderSettimeoutObject[data.serial_no]);
// 	}
// };

/**
 * @description Handles the instant on/off status update for devices, manages associated device state changes, and displays toast messages based on device and app status.
 *
 * @param {Object} data - Data object containing device information.
 * @param {string} data.serial_no - The serial number of the device.
 * @param {number} data.relay_status - Status of the relay, where 1 indicates "on" and 0 indicates "off".
 * @param {number} data.state - Represents the state for various operations:
 *   - 1: App on/off
 *   - 2: Device on/off
 *   - 3: Schedule on/off
 * @param {number} data.app_id - Application ID associated with the device.
 * @param {boolean} [data.response_sts] - Optional status to indicate response for device loading control.
 * @copyright Last modified 06/11/2024.
 * @returns {void} - Updates device state, displays status messages, and controls loader state.
 */
const instantonoffstatusFunc2 = async (data) => {
	try {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[18] + "4",
			`instantonoffstatusFunc2 FUNCTION ${JSON.stringify(data)}`,
		);
		let associative_devices = getAllDeviceList();

		if (associative_devices && associative_devices?.length) {
			let index = findIndexConfig(associative_devices, data.serial_no);
			let serial_no = associative_devices[index]?.serial_no;
			let switchData = store.getState().deviceDetails_state.panel_info?.[serial_no];

			const relayStatusArray = Array.isArray(data.relay_status)
				? data.relay_status
				: [data.relay_status];
			if (data?.msg_id == 18) {
				const relayStatus = data.relay_status;
				const relayId = data?.rly_id || 1;

				let onOffDetails = {
					serial_no: data.serial_no,
					data: relayStatus,
					relayId: relayId,
				};

				const oldStatus =
					store.getState().deviceStatus_state.onOffState[data.serial_no]?.[relayId];
				if (oldStatus !== relayStatus) {
					store.dispatch(setOnOffState(onOffDetails));
				}
			} else {
				for (let i = 0; i < switchData?.switches?.length; i++) {
					let relayId = i + 1;
					let relay_status = relayStatusArray?.includes(relayId);

					let onOffDetails = {
						serial_no: data.serial_no,
						data: relay_status,
						relayId: relayId,
					};
					const oldStatus =
						store.getState().deviceStatus_state.onOffState[data.serial_no]?.[relayId];

					if (oldStatus != relay_status) {
						store.dispatch(setOnOffState(onOffDetails));

						deviceLoadingControl_Panel(
							data.serial_no,
							false,
							undefined,
							"instantonoffstatusFunc",
							relayId,
						);
						if (LoaderSettimeoutObject[data.serial_no]?.[relayId]) {
							clearTimeout(LoaderSettimeoutObject[data.serial_no][relayId]);
							delete LoaderSettimeoutObject[data.serial_no][relayId]; // To avoid memory leak
						}
					} else {
						//if we enter the switch screen and navigate back to device and again enter , then the data will be same in redux, but we need to hide the loader
						deviceLoadingControl_Panel(
							data.serial_no,
							false,
							undefined,
							"instantonoffstatusFunc",
							relayId,
						);
						if (LoaderSettimeoutObject[data.serial_no]?.[relayId]) {
							clearTimeout(LoaderSettimeoutObject[data.serial_no][relayId]);
							delete LoaderSettimeoutObject[data.serial_no][relayId]; // To avoid memory leak
						}
					}
				}
			}

			// await getUrlAsync();
			//query_notify 0 - means query, 1 - means notify
			if (data?.query_notify) {
				const connectivity =
					store.getState().deviceStatus_state.connection[associative_devices[index]?.serial_no]
						?.connection;
				if (associative_devices[index]?.product_id == "5") {
					Object.keys(data.state).forEach((key) => {
						const stateValue = data.state[key];
						let relay_name = switchData?.switches?.find(
							(item) => String(item.switch_id) === String(key),
						);
						relay_name = relay_name ? relay_name.switch_name : "Switch";

						if (stateValue === 1 && data?.app_id !== associative_devices[index].app_id) {
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.AppButtonON}`,
								  )
								: toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.AppButtonOFF}`,
								  );
						} else if (stateValue === 2) {
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.DeviceButtonON}`,
								  )
								: toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.DeviceButtonOFF}`,
								  );

							// isAutoTemp_Check_Disabled(associative_devices, index, deviceStateUpdate);
						} else if (stateValue === 3 && connectivity) {
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.ScheduleON}`,
								  )
								: toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.ScheduleOFF}`,
								  );
						} else if (stateValue === 8 && connectivity) {
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} turned ON due to high voltage`,
								  )
								: toastShow(
										`${associative_devices[index].name}-${relay_name} turned OFF due to high voltage`,
								  );
						} else if (stateValue === 9 && connectivity) {
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} turned ON due to low voltage`,
								  )
								: toastShow(
										`${associative_devices[index].name}-${relay_name} turned OFF due to low voltage`,
								  );
						} else if (stateValue === 18 && connectivity) {
							const floatSettings = {
								serial_no: serial_no,
								relayId: key,
								settings: { float_status: data?.relay_status.includes(Number(key)) },
							};
							// appEventEmitter.emit("float_sensor_status", {
							// 	relay_id: key,
							// 	relay_status: data?.relay_status.includes(Number(key)),
							// });
							store.dispatch(updateDeviceSettings(floatSettings));
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.motorTurnedOn}`,
								  )
								: toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.motorTurnedOff}`,
								  );
						} else {
							// saveConsole("relay_status state ==> ", data.state);
						}
					});
					return Notification_ReAckowledgement.notification_Decider(
						101,
						associative_devices,
						serial_no,
					);
				} else {
					let relay_name = switchData?.switches[0]?.switch_name;
					relay_name = relay_name ?? "Switch";
					if (data?.state === 1 && data?.app_id !== associative_devices[index].app_id) {
						data?.relay_status === 1
							? toastShow(
									`${associative_devices[index].name}-${relay_name} ${Globalstrings.AppButtonON}`,
							  )
							: toastShow(
									`${associative_devices[index].name}-${relay_name} ${Globalstrings.AppButtonOFF}`,
							  );
					} else if (data?.state == 2) {
						data?.relay_status === 1
							? toastShow(
									`${associative_devices[index].name}-${relay_name} ${Globalstrings.DeviceButtonON}`,
							  )
							: toastShow(
									`${associative_devices[index].name}-${relay_name} ${Globalstrings.DeviceButtonOFF}`,
							  );
						// isAutoTemp_Check_Disabled(associative_devices, index, deviceStateUpdate);
					} else if (data?.state == 3) {
						data?.relay_status === 1
							? toastShow(
									`${associative_devices[index].name}-${relay_name} ${Globalstrings.ScheduleON}`,
							  )
							: toastShow(
									`${associative_devices[index].name}-${relay_name} ${Globalstrings.ScheduleOFF}`,
							  );
					} else if (data?.state == 8) {
						data?.relay_status === 1
							? toastShow(
									`${associative_devices[index].name}-${relay_name} turned ON due to high voltage`,
							  )
							: toastShow(
									`${associative_devices[index].name}-${relay_name} turned OFF due to high voltage`,
							  );
					} else if (data?.state == 9) {
						data?.relay_status === 1
							? toastShow(
									`${associative_devices[index].name}-${relay_name} turned ON due to low voltage`,
							  )
							: toastShow(
									`${associative_devices[index].name}-${relay_name} turned OFF due to low voltage`,
							  );
					} else {
						saveConsole("relay_status state ===> ", data?.state);
					}
				}
			}
		}
	} catch (e) {
		saveConsole("ERROR iN instantonoffstatusFunc2 ", e, "", "");
	}
};

/**
 * @description - device was turned on via hardware to show the
 * @param {*} connectivity
 * @param {*} associative_devices
 * @param {*} index
 */
const isAutoTemp_Check_Disabled = (associative_devices, index, deviceStateUpdate) => {
	if (
		associative_devices[index].auto_onoff_enable &&
		(PRODUCT_TYPE == 1 || PRODUCT_TYPE == 6)
	) {
		Notification_ReAckowledgement.notification_Decider(
			100,
			associative_devices,
			associative_devices[index].serial_no,
		);
		update_AutoONOFF(associative_devices, index, deviceStateUpdate);
	}
};

/**
 *
 * @param {*} associative_devices
 * @param {*} index
 * @param {*} deviceStateUpdate
 */
const update_AutoONOFF = async (associative_devices, index, deviceStateUpdate) => {
	var modifyData = {
		auto_onoff_enable: 0,
		high_temp_thrs: associative_devices[index]?.high_temp_thrs,
		low_temp_thrs: associative_devices[index]?.low_temp_thrs,
	};
	await deviceStateUpdate(
		associative_devices,
		modifyData,
		associative_devices[index].serial_no,
		MODULE_NUMBER[8] + "7",
	);
	var data = {
		high_temp_thrs: Number(associative_devices[index]?.high_temp_thrs),
		auto_onoff_enable: 0,
		sch_ovr_auto_onoff: associative_devices[index]?.sch_ovr_auto_onoff,
		low_temp_thrs: Number(associative_devices[index]?.low_temp_thrs),
	};
	data.setorquery = 1;
	var { frame } = await auto_OnOff_Temperature(data);
	sendMessage(frame, associative_devices[index].serial_no, undefined, undefined, undefined, 48);
};

/**
 * @description
 * Asynchronously retrieves the initial URL that launched the app,
 * and overrides it with a provided URL if available.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {string} url - The URL to override the initial URL, if specified.
 * @returns {Promise<string>} A promise that resolves to the initial URL or the provided URL.
 */

// const getUrlAsync = async (url, getLatestState) => {
// 	var initialUrl = await Linking.getInitialURL();
// 	let associative_devices = [];
// 	if (url) {
// 		initialUrl = url;
// 		associative_devices =
// 			PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
// 	}

// 	if (initialUrl && isFromUrl == false) {
// 		var stringValue = initialUrl.split("/").pop();

// 		const connectivity =
// 			store.getState().deviceStatus_state.connection[selectedDevice]?.connection || false;

// 		const onOff = store.getState()?.deviceStatus_state?.onOffState?.[serialNo] ?? false;
// 		if (stringValue) {
// 			saveConsole("### stringValue ===> ", stringValue);
// 			if (connectivity) {
// 				if (onOff == false && stringValue == "turnoff") {
// 					saveConsole("stringValue 1", stringValue, onOff);
// 					toastShow(Globalstrings.deviceAlreadyOFF);
// 				} else if (onOff == true && stringValue == "turnon") {
// 					saveConsole("stringValue 2", stringValue, onOff);
// 					toastShow(Globalstrings.deviceAlreadyON);
// 				} else if (onOff == false && stringValue == "turnon") {
// 					saveConsole("stringValue 3", stringValue, onOff);
// 					toastShow(Globalstrings.deviceTurningON);
// 					setON1();
// 				} else if (onOff == true && stringValue == "turnoff") {
// 					saveConsole("stringValue 4", stringValue, onOff);
// 					toastShow(Globalstrings.deviceTurningOFF);
// 					setON1();
// 				} else {
// 					saveConsole("stringValue 5", stringValue, onOff);
// 				}
// 				isFromUrl = true;
// 			} else {
// 				toastShow(Globalstrings.plsConnectWithDevice);
// 			}
// 		}
// 	}
// 	strDeepLinkUrl = "";
// };

/**
 * @description Updates the energy drive configuration for a specific device.
 * This function retrieves the current state of all devices, updates the energy
 * drive parameters (such as low and high voltage thresholds), and applies the
 * changes to the device specified by its serial number.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data object containing the new configuration parameters.
 * @param {number} data.low_volt_thrs - The new low voltage threshold.
 * @param {number} data.high_volt_thrsh - The new high voltage threshold.
 * @param {boolean} data.enable_low_volt - Flag to enable or disable low voltage settings.
 * @param {boolean} data.enable_high_volt - Flag to enable or disable high voltage settings.
 * @param {string} data.serial_no - The serial number of the device to update.
 * @returns {Promise<void>} A promise that resolves when the device state has been updated.
 */

const energy_drive_config_update1 = async (data) => {
	// driverAbstraction_Func(data, getLatestState, deviceStateUpdate);
	panelSettingsUpdate(data);
};

const energy_driver_config_Func = async (data, getLatestState, deviceStateUpdate) => {
	let associative_devices =
		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
	await deviceStateUpdate(
		associative_devices,
		{
			low_volt_thrs: data?.low_volt_thrs,
			high_volt_thrsh: data?.high_volt_thrsh,
			enable_low_volt: data?.enable_low_volt,
			enable_high_volt: data?.enable_high_volt,
		},
		data?.serial_no,
	);
};

const driverAbstraction_Func = (data, getLatestState, deviceStateUpdate) => {
	switch (PRODUCT_TYPE) {
		case "5":
			panelSettingsUpdate(data);
			break;
		default:
			energy_driver_config_Func(data, getLatestState, deviceStateUpdate);
			break;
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
					: prevSettingInfo?.low_volt_thrs ?? "160",
			high_volt_thrsh:
				data?.high_volt_thrsh !== undefined
					? data.high_volt_thrsh
					: prevSettingInfo?.high_volt_thrsh ?? "275",
			enable_low_volt:
				data?.enable_low_volt !== undefined
					? data.enable_low_volt
					: prevSettingInfo?.enable_low_volt ?? 0,
			enable_high_volt:
				data?.enable_high_volt !== undefined
					? data.enable_high_volt
					: prevSettingInfo?.enable_high_volt ?? 0,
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
							: prevRelaySettings.app_switch_lock ?? false,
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

// //HELLO WHATSAPPP !!!!!!!!!!!!!!!!!!!!

// /**
//    @description Redirects to PageRedirection page, disabling button on one second
//    @copyright Last modified 22/10/2024 prasanthi
//    @returns void
//   */

// const pageRedirection1 = async (
// 	page,
// 	setPressed,
// 	navigation,
// 	getLatestState,
// 	getLatestSelectedDevice,
// 	setON,
// ) => {
// 	setPressed(true);
// 	navigateTo1(navigation, page, getLatestState, getLatestSelectedDevice, setON);
// 	setTimeout(() => {
// 		setPressed(false);
// 	}, 1000);
// };

// /**
//  * @description Navigates to a specified screen; if the target is "ShareDevice",
//  * it checks the maximum users before proceeding; otherwise, it navigates directly to the given screen.
//  * @copyright Last modified 22/10/2024 prasanthi
//  * @param {string} value - The target screen name to navigate to. If "ShareDevice",
//  *                          it triggers a check for maximum users.
//  * @returns {Promise<void>} This function returns a promise that resolves when navigation is complete.
//  */

// const navigateTo1 = async (
// 	navigation,
// 	value,
// 	getLatestState,
// 	getLatestSelectedDevice,
// 	setON,
// ) => {
// 	const selectedDevice = await getLatestSelectedDevice();

// 	if (value == "ShareDevice") {
// 		MaxUsersCheck(getLatestState, selectedDevice);
// 	} else {
// 		let statevalue = true;
// 		navigation.navigate(value, { selectedDevice, statevalue, setON });
// 	}
// };

// const MaxUsersCheck = async (getLatestState, selectedDevice) => {
// 	let assosciate_devices =
// 		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
// 	let Selected_device = selectedDevice;
// 	const connectivity =
// 		store.getState().deviceStatus_state.connection[assosciate_devices[Selected_device].serial_no]
// 			?.connection || false;
// 	if (connectivity) {
// 		var { frame } = await appid_status_query(assosciate_devices[Selected_device].app_id);
// 		sendMessage(frame, assosciate_devices[Selected_device].serial_no)
// 			.then(() => {})
// 			.catch(() => {
// 				toastShow(Globalstrings.MakesureDevice);
// 			});
// 	} else {
// 		navigation.navigate("ShareDevice", assosciate_devices[Selected_device]);
// 	}
// };

// const closeApplication = async () => {
//  await handler.demolishConnection();
//  setCloseApp(false);
//  RNExitApp.exitApp();
// };

const recomm_cancel1 = async (setView, getLatestState, energy_saved_wasted) => {
	associative_devices = PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
	setView(false);
	var wasted = (20 - r_time) * 50;
	// onOff_function(0, associative_devices, selectedDevice); // i passed extra two parameter assosciate devices and selecteddevice
	var session = {
		serial_no: associative_devices[selectedDevice]?.serial_no,
		app_id: associative_devices[selectedDevice]?.app_id,
		energy_saved: 0,
		energy_wasted: wasted,
	};
	energy_saved_wasted(session);
};

/**
 * @description Applies the recommendation by setting the relay on for a specified time, 
 * calculating energy saved, and sending session data regarding energy usage.
 * @copyright Last modified 22/10/2024 prasanthi
 * @returns {void} This function does not return a value.
 
 */

// const recomm_apply1 = async (setView, getLatestState, energy_saved_wasted) => {
// 	associative_devices = PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState;
// 	setView(false);
// 	var saved = (20 - r_time) * 50;
// 	// onOff_function(r_time);
// 	var session = {
// 		serial_no: associative_devices[selectedDevice]?.serial_no,
// 		app_id: associative_devices[selectedDevice]?.app_id,
// 		relay_start_time: new Date().getTime(),
// 		energy_saved: saved,
// 		energy_wasted: 0,
// 	};
// 	energy_saved_wasted(session);
// };

const testcaseNum1 = (setTestCase, setViewTcAlert, tcnum) => {
	setTestCase(tcnum);
	setViewTcAlert(false);
};

const Energy_Saving_Update_Func1 = async (data, deviceStateUpdate) => {
	let assosciate_devices = await getAllDeviceList();
	await deviceStateUpdate(
		assosciate_devices,
		{
			energy_config_mode: data.energy_config_mode,
		},
		data?.serial_no,
	);
};

/**
 * @description Resets the periodic electrical data (temperature, current, voltage, power) for a specific device identified by its serial number.
 * @param {string} serialNO - The serial number of the device for which the electrical data needs to be reset.
 * @copyright Last modified 22/10/2024 prasanthi
 * @returns {object} This function does not return any value.
 */

const reset_periodic_electrical_data1 = async (serialNO, getLatestState, peri_data) => {
	let assosciate_devices =
		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();

	saveConsole("reset_periodic_electrical_data All_Devices", assosciate_devices, serialNO);

	if (assosciate_devices && assosciate_devices?.length) {
		const serial_exists = Object.keys(peri_data).includes(serialNO);
		let PeriodicData = serial_exists ? peri_data[serialNO] : {};
		PeriodicData = {
			...PeriodicData,
			current: "",
			power: "",
			voltage: "",
			temp: "",
			temperQueryStatus: false,
			eleTempQueryStatus: false,
		};
		// if (parameterID === 1) {
		// 	PeriodicData.current = "";
		// 	PeriodicData.voltage = "";
		// 	PeriodicData.power = "";
		// } else {
		// 	PeriodicData.temp = "";
		// }

		let final = {
			...peri_data,
			[serialNO]: {
				...(!serial_exists && peri_data[serialNO]),
				...PeriodicData,
			},
		};

		store.dispatch(setPeriodicData(final));
	}
};

const reset_periodic_electrical_data1_ProductType_five = async (
	serialNO,
	assosciate_devices,
	peri_data,
) => {
	saveConsole("reset_periodic_electrical_data All_Devices", assosciate_devices, serialNO);

	if (assosciate_devices && assosciate_devices?.length) {
		const serial_exists = Object.keys(peri_data).includes(serialNO);
		let PeriodicData = serial_exists ? peri_data[serialNO] : {};

		for (let i = 1; i <= 6; i++) {
			if (PeriodicData[i]) {
				PeriodicData[i] = {
					...PeriodicData[i],
					current: "",
					voltage: "",
					power: "",
					eleTempQueryStatus: false,
				};
			}
		}

		let final = {
			...peri_data,
			[serialNO]: {
				...(!serial_exists && peri_data[serialNO]),
				...PeriodicData,
			},
		};

		store.dispatch(setPeriodicData(final));
	}
};

// const setON1 = async (getLatestState, setAllDevices, getLatestSelectedDevice, setr_time) => {
// 	let assosciate_devices =
// 		PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
// 	let selectedDevice = await getLatestSelectedDevice();
// 	let onOff =
// 		store.getState().deviceStatus_state.onOffState[
// 			assosciate_devices[selectedDevice]?.serial_no
// 		] || false;

// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[18] + "1",
// 		`heating_dur_usg_limit : ${assosciate_devices[selectedDevice]?.heating_dur_usg_limit} onOffStatus : ${onOff} infinityOn_Toggle : ${assosciate_devices[selectedDevice]?.infinityOn_Toggle}`,
// 	);

// 	deviceLoadingControl(
// 		assosciate_devices[selectedDevice]?.serial_no,
// 		true,
// 		8000,
// 		"assosciate_devices",
// 		getLatestState,
// 		setAllDevices,
// 	);

// 	if (onOff == false) {
// 		var t = await onoff_recommend(assosciate_devices[selectedDevice]?.serial_no);
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[18] + "2",
// 			`Data : ${JSON.stringify(t)}`,
// 		);
// 		if (t.show == false) {
// 			// onOff_function(
// 			// 	assosciate_devices[selectedDevice]?.infinityOn_Toggle == true
// 			// 		? 0
// 			// 		: assosciate_devices[selectedDevice]?.heating_dur_usg_limit,
// 			// 	assosciate_devices,
// 			// 	selectedDevice,
// 			// ); // i passed extra two parameter assosciate devices and selecteddevice
// 		} else if (t.show == true) {
// 			setr_time(t.time);
// 			setView(true);
// 		}
// 	} else if (onOff == true) {
// 		// onOff_function(0, assosciate_devices, selectedDevice); //// i passed extra two parameter assosciate devices and selecteddevice
// 	}
// };

/**
 * @description Sends an on/off command to a device for a specified heating duration.
 * If the device is connected, it prepares and sends the command frame along with necessary data.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {number} heating_duration - The duration for which the device should be turned on (in appropriate time units).
 * @returns {Promise<void>} A promise that resolves when the command has been sent.
 */

// const onOff_function = async (heating_duration, assosciate_devices, selectedDevice) => {
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[18] + "3",
// 		`Data : ${heating_duration}`,
// 	); //// i passed extra two parameter assosciate devices and selecteddevice

// 	//  let All_Devices = associative_devices;
// 	//  setAllDevices((nextState) => {
// 	//   All_Devices = [...nextState];
// 	//   return nextState;
// 	//  });

// 	const connectivity =
// 		store.getState().deviceStatus_state.connection[assosciate_devices[selectedDevice]?.serial_no]
// 			?.connection || false;

// 	let onOff =
// 		store.getState().deviceStatus_state.onoffValue[
// 			assosciate_devices[selectedDevice]?.serial_no
// 		] || false;

// 	if (connectivity) {
// 		var { frame, data, trancact } = await instantOnOFF(
// 			onOff,
// 			// assosciate_devices[selectedDevice]?.onOffStatus,
// 			heating_duration,
// 			assosciate_devices[selectedDevice],
// 		);
// 		sendMessage(
// 			frame,
// 			assosciate_devices[selectedDevice]?.serial_no,
// 			undefined,
// 			undefined,
// 			undefined,
// 			18,
// 			trancact,
// 			data,
// 		);
// 	}
// };

let eventQueue = [];
let isProcessing = false;

const processQueue = () => {
	if (eventQueue.length === 0) {
		isProcessing = false;
		return;
	}

	isProcessing = true;

	localsetConnectionFunc2(eventQueue[0]);
	eventQueue.shift();

	setTimeout(() => {
		processQueue();
	}, EVENT_DELAY);
};

const localsetConnectionFunc1 = (
	data,
	getLatestState,
	setAllDevices,
	updateAllDeviceStatus,
	loginState,
) => {
	// Add the event data to the queue
	eventQueue.push({ data, getLatestState, setAllDevices, updateAllDeviceStatus, loginState });
	// Start processing if not already doing so
	if (!isProcessing) {
		processQueue();
	}
};

const localsetConnectionFunc2 = async (eventData) => {
	let { data, getLatestState, setAllDevices, updateAllDeviceStatus, loginState } = eventData;

	try {
		let assosciate_devices = await getAllDeviceList();

		saveConsole(
			"localsetConnectionFunc FUNCTION CALLED",
			data,
			assosciate_devices,
			assosciate_devices?.length,
		);
		if (assosciate_devices && assosciate_devices?.length) {
			let index = assosciate_devices?.findIndex((device) => device.serial_no == data.serial_no);
			let connection_data = store.getState().deviceStatus_state.connection[data.serial_no];

			let current_data = connection_data
				? connection_data
				: {
						localConnection: false,
						serverConnection: false,
						connection: false,
				  };
			if (data && data?.serial_no) {
				if ("data" in data) {
					if (current_data?.localConnection != data.data) {
						let connectionDispatch = {
							serial_no: data.serial_no,
							type: "local",
							data: data.data,
						};
						store.dispatch(setLoader(data.data));
						store.dispatch(setConnection(connectionDispatch));
						saveConsole(
							"localsetConnectionFunc FUNCTION CONNECTION PARAMETER",
							current_data?.localConnection,
							current_data?.serverConnection,
							current_data?.connection,
						);
						if (data.data) {
							socketioEmit_Events(data?.serial_no, "9");
							// device_connection_table(
							// 	{
							// 		conn_sts_time: Math.round(new Date().getTime() / 1000),
							// 		con_status: data.data,
							// 		serial_no: data?.serial_no,
							// 	},
							// 	assosciate_devices,
							// );
						} else {
							let prevData = store.getState().deviceStatus_state.periodic_data;
							const serial_exists = Object.keys(prevData).includes(data.serial_no);
							let PeriodicData = serial_exists ? prevData[data.serial_no] : {};
							let inProgressStatus = getDynamicCertInProgress();
							saveConsole("getDynamicCertInProgress FUNCTION STATUS", inProgressStatus, "", "");
							delete inProgressStatus[data.serial_no];
							setDynamicCertInProgress(inProgressStatus);

							PeriodicData = {
								...PeriodicData,
								eleTempQueryStatus: false,
								temperQueryStatus: false,
							};
							let final = {
								...prevData,
								[data.serial_no]: {
									...(!serial_exists && prevData[data.serial_no]),
									...PeriodicData,
								},
							};

							store.dispatch(setPeriodicData(final));
							// assosciate_devices[index].temperQueryStatus = false;
							// assosciate_devices[index].eleTempQueryStatus = false;
							saveConsole(
								infoLog,
								js,
								"ATTEMPT TO CREATE SERVER CONNECTIVITY, SINCE DEVICE IS DISCONNECTED LOCALLY",
								"",
							);
							await RetryMsg_Timer.destroySpecific_deviceTimer(data?.serial_no);
							setAuthStatus(data?.serial_no, 0);
							EventEmitter.emit("periodic_data_reset", data?.serial_no);
							//  reset_periodic_electrical_data1(data?.serial_no, getLatestState, setAllDevices);
							await socketio_room_Join([data?.serial_no]);
							ota_connectionLostUpdate();
							// device_app_disconnect({
							// 	serial_no: data?.serial_no,
							// 	timeStamp: Math.round(new Date().getTime() / 1000),
							// });
							// device_connection_table(
							// 	{
							// 		conn_sts_time: Math.round(new Date().getTime() / 1000),
							// 		con_status: data.data,
							// 		serial_no: data?.serial_no,
							// 	},
							// 	assosciate_devices,
							// );
						}
						saveConsole(
							infoLog,
							"ALL DEVICES BEFORE UPDATE ALL DEVICES STATUS",
							assosciate_devices,
							assosciate_devices[index],
						);
						// setAllDevices([...assosciate_devices]);
						// updateAllDeviceStatus(assosciate_devices);
					} else {
						data.data == false
							? await RetryMsg_Timer.destroySpecific_deviceTimer(data?.serial_no)
							: "";
						saveConsole(warnLog, js, "TRYING TO UPDATE CONNECTION TWICE", data);
					}
				} else {
					saveConsole(warnLog, js, "NO DATA IN data FOR LOCAL CONNECTION", "");
				}
			}
			if ("data" in data && data.data == true) {
				deviceLoadingControl(
					data.serial_no,
					true,
					undefined,
					"localsetConnectionFunc",
					getLatestState,
					setAllDevices,
				);
				authStatusControl(data.serial_no, true, 0);

				if (assosciate_devices[index].token_key && assosciate_devices[index].app_id) {
					var { frame, trancact } = await authenticationVerify(
						assosciate_devices[index].app_id,
						assosciate_devices[index].token_key,
						assosciate_devices[index].is_admin,
						assosciate_devices[index].serial_no,
					);
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[13] + "3",
						`AUTHENTICATION FRAME BEFORE SEND VIA LOCAL CONNECTIVITY ${JSON.stringify(frame)}`,
					);
					// initial_LocalConnection_Data1(data.serial_no, assosciate_devices[index].product_id);
					sendMessage(frame, data.serial_no, undefined, 1, undefined, 35, trancact, {
						app_id: assosciate_devices[index].app_id,
						token_key: assosciate_devices[index].token_key,
						is_admin: assosciate_devices[index].is_admin,
						serial_no: assosciate_devices[index].serial_no,
					});
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[13] + "4",
						`APP ID NOT FOUND, REQUESTING IT IN LOCAL CONNECTION`,
					);
					if (current_data?.serverConnection != true) {
						set_auth_sync(true, data.serial_no);
						var { frame, trancact } = await appid_availability(assosciate_devices[index], 1);
						sendMessage(frame, data.serial_no, undefined, 1, undefined, 13, trancact, {
							Current_Device: assosciate_devices[index],
							Usertoken: 1,
						});
					}
				}
			} else {
				saveConsole(LOG_TYPE[1], js, "LOCAL CONNECTION STATUS FALSE", data);
			}
		}
	} catch (e) {
		saveConsole(LOG_TYPE[2], js, "ERROR IN localsetConnectionFunc", e);
	}
};

// const logout1 = async (signOut, getLatestState) => {
// 	let associative_devices = await getAllDeviceList();
// 	setDynamicCertInProgress({});
// 	signOut(associative_devices);
// };

const backgroundAction1 = async (appState, nextAppState) => {
	saveConsole("addEventListener", nextAppState);
	if (appState.current.match(/inactive|background/) && nextAppState === "active") {
	}
	if (nextAppState == "background") {
		// const analytics_Session_data = await getGeyserSocketTemp();
		// const analytics_Water_data = await getGeyserWaterTemp();
		// saveConsole(analytics_Session_data, "analytics_Session_data==============>");
		// saveConsole(analytics_Water_data, "analytics_Session_data==============>");
		// if (analytics_Session_data != null) {
		// 	await setAsyncStorage(
		// 		["GeyzerSocketData"],
		// 		[analytics_Session_data],
		// 		"geyser_session_store " + "Home.js",
		// 		MODULE_NUMBER[6] + "40",
		// 	);
		// }
		// if (analytics_Water_data != null) {
		// 	await setAsyncStorage(
		// 		["GeyzerWaterData"],
		// 		[analytics_Water_data],
		// 		"usage_session_store " + "Home.js",
		// 	);
		// }
		let filePath =
			Platform.select({
				android: RNFS.DocumentDirectoryPath,
				ios: RNFS.LibraryDirectoryPath,
			}) +
			"/" +
			APPLOG_NAME +
			".txt";

		//    const formattedLogs = logs.join("\n");

		try {
			const formattedLogs = logs.join("\n");
			await RNFS.writeFile(filePath, formattedLogs, "utf8");
		} catch (error) {}

		//    await RNFS.writeFile(filePath, ...formattedLogs, "utf8");
	}

	saveConsole("AppState", appState.current);
};

// const setON1_VA = async (
// 	getLatestState,
// 	setAllDevices,
// 	getLatestSelectedDevice,
// 	setr_time,
// 	serial_no,
// 	action,
// ) => {
// 	try {
// 		let assosciate_devices =
// 			PRODUCT_TYPE == "5" ? await getAllDeviceList() : await getLatestState();
// 		let selectedDevice = findIndexConfig(assosciate_devices, serial_no);
// 		let onOff = store.getState().deviceStatus_state.onOffState[serial_no] ?? false;
// 		Siri_Shortcuts.stopTimerVA(assosciate_devices[selectedDevice]?.serial_no);
// 		if (onOff == action) return;

// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[6],
// 			MODULE_NUMBER[18] + "1",
// 			`heating_dur_usg_limit : ${assosciate_devices[selectedDevice]?.heating_dur_usg_limit} onOffStatus : ${onOff} infinityOn_Toggle : ${assosciate_devices[selectedDevice]?.infinityOn_Toggle}`,
// 		);

// 		deviceLoadingControl(
// 			assosciate_devices[selectedDevice]?.serial_no,
// 			true,
// 			8000,
// 			"assosciate_devices",
// 			getLatestState,
// 			setAllDevices,
// 		);

// 		if (onOff == false) {
// 			var t = await onoff_recommend(assosciate_devices[selectedDevice]?.serial_no);
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[18] + "2",
// 				`Data : ${JSON.stringify(t)}`,
// 			);
// 			if (t.show == false) {
// 				onOff_function_VA(
// 					assosciate_devices[selectedDevice]?.infinityOn_Toggle == true
// 						? 0
// 						: assosciate_devices[selectedDevice]?.heating_dur_usg_limit,
// 					assosciate_devices,
// 					selectedDevice,
// 					action,
// 				); // i passed extra two parameter assosciate devices and selecteddevice
// 			} else if (t.show == true) {
// 				setr_time(t.time);
// 				setView(true);
// 			}
// 		} else if (onOff == true) {
// 			onOff_function_VA(0, assosciate_devices, selectedDevice, action); //// i passed extra two parameter assosciate devices and selecteddevice
// 		}
// 	} catch (err) {}
// };

/**
 * @description Sends an on/off command to a device for a specified heating duration.
 * If the device is connected, it prepares and sends the command frame along with necessary data.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {number} heating_duration - The duration for which the device should be turned on (in appropriate time units).
 * @returns {Promise<void>} A promise that resolves when the command has been sent.
 */

const onOff_function_VA = async (
	heating_duration,
	assosciate_devices,
	selectedDevice,
	action,
) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[18] + "3",
		`Data : ${heating_duration}`,
	);

	const connectivity =
		store.getState().deviceStatus_state.connection[assosciate_devices[selectedDevice]?.serial_no]
			?.connection || false;

	if (connectivity) {
		var { frame, data, trancact } = await instantOnOFF_VA(
			action,
			// assosciate_devices[selectedDevice]?.onOffStatus,
			heating_duration,
			assosciate_devices[selectedDevice],
		);
		sendMessage(
			frame,
			assosciate_devices[selectedDevice]?.serial_no,
			undefined,
			undefined,
			undefined,
			18,
			trancact,
			data,
		);
	}
};

const Periodic_SetMsg = async (panel_info, serial_no, productId) => {
	try {
		const relay_rating = panel_info?.relay_current_rating_relay_1;

		if (relay_rating) {
			if (productId == "9") {
				let { frame, data, trancact } = await volPowCurSetMsg(relay_rating);
				sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 49, trancact, data);
			}
			let { frame, data, trancact } = await PeriodicSetMsg(relay_rating, productId);
			sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 49, trancact, data);
		} else {
			saveConsole(
				`Skipping sendMessage: Missing threshold values for relay_rating ${relay_rating}`,
				"",
				"",
				"",
			);
		}
	} catch (e) {
		saveConsole("ERROR IN SENDING MSG 49", e, "", "");
	}
};
const PanelInfoUpdate = async (panelDetails) => {
	let pairedSerialNo = getFactoryDefault();
	if (pairedSerialNo?.serial_no == panelDetails?.serialNo) {
		EventEmitter.emit("panel_info", panelDetails);
		setTempPanel_Info(panelDetails);

		if (pairedSerialNo?.hardware_type == "9") {
			const { frame, data, trancact } = await queryThermoSettings();
			sendMessage(
				frame,
				panelDetails?.serialNo,
				undefined,
				undefined,
				undefined,
				84,
				trancact,
				data,
			);
		}
		setTempPanel_Info(panelDetails);
		EventEmitter.emit("panel_info", panelDetails);
		await Periodic_SetMsg(panelDetails, panelDetails?.serialNo, pairedSerialNo?.hardware_type);
	}

	if (!getScreenInitalize()) {
		let associative_devices = getAllDeviceList() || [];

		let index = associative_devices?.findIndex(
			(asso_device) => asso_device.serial_no == panelDetails.serialNo,
		);
		if (index != -1) {
			let switchesState = getSwitchesDetails_Temp(panelDetails?.serialNo) ?? "";

			let panelInfo = panelDetails;
			let sourceLength = [...(panelInfo?.src1 ?? []), ...(panelInfo?.src2 ?? [])].sort(
				(a, b) => a - b,
			);

			if (sourceLength?.length > 0) {
				if (sourceLength?.length != switchesState?.switches?.length) {
					let Switchdata = [];

					Switchdata = sourceLength?.map((id, index) => ({
						switch_id: id.toString(),
						src_name: panelInfo?.src1?.includes(id) ? true : false,
						is_dimmer_supported: panelInfo?.rly_dmr_fan_spt?.includes(id) ? 1 : 0,
						sense_type: panelInfo?.sens_connected || [],
						is_sense_sup:
							panelInfo?.sens_support_rly.length > 0
								? panelInfo?.sens_support_rly?.includes(id)
									? true
									: false
								: true,
						// is_dimmer_supported: index,
						...(switchesState.switches
							? switchesState.switches[index]
								? switchesState.switches[index]
								: {}
							: {}),
					}));

					let energy_Array = [
						...(panelInfo?.no_pwr_src_support ?? 0),
						...(panelInfo?.no_inv_pwr_src_support ?? 0),
					];

					const enrichedDevices = Switchdata?.map((item, index) => ({
						...item,
						timer_dur: item?.timer_dur ? item?.timer_dur : 0,
						set_timer: item?.set_timer ? item?.set_timer : false,

						switch_name: item?.switch_name?.trim()
							? switchesState.switches[index].switch_name
							: `Switch ${index + 1}`,

						switch_type: item?.switch_type?.trim()
							? switchesState.switches[index].switch_type
							: "others",

						switch_image: item?.switch_image?.trim()
							? switchesState.switches[index].switch_image
							: "others.png",

						enrg_id: getEnrgId(panelInfo, item, index),
					}));

					let switchesInfo = {
						switches: enrichedDevices,
						node_type: String(panelInfo?.node_type ?? ""), //single node or double
					};

					// let previousAllData = store.getState().deviceDetails_state?.panel_info;

					// store.dispatch(
					// 	await PanelInformation_Update(panelDetails?.serialNo, switchesInfo, previousAllData),
					// );
					let panelInfoUpdate = {
						serial_no: panelDetails?.serialNo,
						data: switchesInfo,
					};
					//console.error("panel info update", panelInfoUpdate);
					store.dispatch(updatePanelInfo(panelInfoUpdate));
					switchDetailsApiFunc({
						...switchesInfo,
						device_id: associative_devices[index].device_Id,
					});
				}
			} else {
				saveConsole("ERROR IN SWITCHES LENGTH", sourceLength, "", "");
			}
		}
	}
};

const switchDetailsApiFunc = async (receiveddata) => {
	const payload = {
		method: "post",
		url: `v3/devices/add-switch`,
		data: receiveddata,
	};
	const response = await apiService(payload);
	if (response?.status === 200) {
	}
};

// const setONPanel = async (switchId, onoffValue, index) => {
// 	let assosciate_devices = await getAllDeviceList();
// 	let selectedDevice = index;

// 	await deviceLoadingControl_Panel(
// 		assosciate_devices[selectedDevice]?.serial_no,
// 		true,
// 		8000,
// 		"Switch ON assosciate_devices",
// 		switchId,
// 	);
// 	let relaySettings =
// 		store.getState().settings_state?.settings_data[
// 			assosciate_devices[selectedDevice]?.serial_no
// 		]?.[switchId];
// 	let current_level = relaySettings ? relaySettings?.current_level : DEFAULT_LIGHT_DIMMER;

// 	let percent_type = relaySettings ? (relaySettings?.switch_type == LIGHT_DIMMER ? 0 : 1) : 0;

// 	if (onoffValue == true) {
// 		var t = await onoff_recommend(assosciate_devices[selectedDevice]?.serial_no);

// 		if (t.show == false) {
// 			let infinityOn_Toggle = false;
// 			let heating_dur_usg_limit = 0;

// 			infinityOn_Toggle = relaySettings ? relaySettings?.set_timer || false : false;
// 			heating_dur_usg_limit = relaySettings ? relaySettings?.timer_dur || 0 : 0;

// 			onOff_Function1(
// 				infinityOn_Toggle == true ? heating_dur_usg_limit : 0,
// 				assosciate_devices,
// 				selectedDevice,
// 				switchId,
// 				onoffValue,
// 				current_level,
// 				percent_type,
// 			); // i passed extra two parameter assosciate devices and selecteddevice
// 		}
// 	} else if (onoffValue == false) {
// 		onOff_Function1(
// 			0,
// 			assosciate_devices,
// 			selectedDevice,
// 			switchId,
// 			onoffValue,
// 			current_level,
// 			percent_type,
// 		); //// i passed extra two parameter assosciate devices and selecteddevice
// 	}
// };

const deviceLoadingControl_Panel = async (
	serial_no,
	status,
	timeout,
	checkfunctionname,
	switchId,
) => {
	try {
		saveConsole("loader function called", checkfunctionname, "", "");
		let associative_devices = await getAllDeviceList();

		if (associative_devices && associative_devices?.length) {
			if (switchId) {
				// store.dispatch(await Loading_Structure_Form(serial_no, status, switchId));
				let dispatchData = {
					serial_no: serial_no,
					data: status,
					relayId: switchId,
				};
				store.dispatch(setDeviceLoader(dispatchData));

				if (status && timeout) {
					var LoaderSettimeout = setTimeout(async () => {
						// store.dispatch(await Loading_Structure_Form(serial_no, false, switchId));
						let dispatchData = {
							serial_no: serial_no,
							data: false,
							relayId: switchId,
						};
						store.dispatch(setDeviceLoader(dispatchData));
						saveConsole(`Msg_Id: 18 TIMEOUT FOR ${serial_no} - ${switchId}`, "", "", "");
					}, timeout);
					if (!LoaderSettimeoutObject[serial_no]) LoaderSettimeoutObject[serial_no] = {};
					LoaderSettimeoutObject[serial_no][switchId] = LoaderSettimeout;
				}
			} else {
				let index = associative_devices?.findIndex(
					(asso_devices) => asso_devices.serial_no == serial_no,
				);
				for (let i = 0; i < associative_devices[index]?.switches?.length; i++) {
					let switch_id = associative_devices[index].switches[i]?.switch_id;
					let dispatchData = {
						serial_no: serial_no,
						data: status,
						relayId: switch_id,
					};
					store.dispatch(setDeviceLoader(dispatchData));
					// store.dispatch(await Loading_Structure_Form(serial_no, status, switch_id));
					if (status && timeout) {
						var LoaderSettimeout = setTimeout(async () => {
							let dispatchData = {
								serial_no: serial_no,
								data: status,
								relayId: switch_id,
							};
							store.dispatch(setDeviceLoader(dispatchData));
							// store.dispatch(await Loading_Structure_Form(serial_no, status, switch_id));
							saveConsole(`Msg_Id: 46 TIMEOUT FOR ${serial_no} - ${switch_id}`, "", "", "");
						}, timeout);

						if (!LoaderSettimeoutObject[serial_no]) LoaderSettimeoutObject[serial_no] = {};
						LoaderSettimeoutObject[serial_no][switch_id] = LoaderSettimeout;
					}
				}
			}
		}
	} catch (error) {}
};

const onOff_Function1 = async (
	heating_duration,
	assosciate_devices,
	selectedDevice,
	switchId,
	onoffValue,
	current_level,
	percent_type,
) => {
	// saveConsole(
	//   LOG_TYPE[0],
	//   CONSOLE_MODE[6],
	//   MODULE_NUMBER[18] + "3",
	//   `Data : ${heating_duration}`
	// ); //// i passed extra two parameter assosciate devices and selecteddevice

	const connectivity =
		store.getState().deviceStatus_state.connection[assosciate_devices[selectedDevice]?.serial_no]
			?.connection || false;

	if (connectivity) {
		var { frame, data, trancact } = await instantOnOFF_VA(
			onoffValue ? 1 : 0,
			heating_duration,
			assosciate_devices[selectedDevice],
			Number(switchId),
			current_level,
			percent_type,
		);

		sendMessage(
			frame,
			assosciate_devices[selectedDevice]?.serial_no,
			undefined,
			undefined,
			undefined,
			18,
			trancact,
			data,
		);
	}
};

/**
 * @callback remove_device_func
 * @description Handles the device removal process by checking the device's connection
 * and application status before sending a removal message. If the conditions aren't met,
 * 0 -> direct remove
 * 1 -> respose from device
 * 2 -> timeout
 * 3 -> authentication fail
 * it checks for multiple removal requests and processes accordingly.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data object containing device information and redirection status.
 * @param {Object} data1 - Additional data related to the device removal process.
 * @returns {Promise<void>} A promise that resolves when the removal process is initiated or completed.
 */

const remove_device_func_panel = async (data, data1, _id, removeDevice) => {
	try {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[13] + "31",
			`Data: Remove Device Func ${JSON.stringify(data)} ${JSON.stringify(data1)}`,
		);
		const internetCheck = await pingInternet();
		if (!internetCheck) {
			toastShow("No internet connection. Please try again later.");
			return;
		}
		var alldevice = await getAllDeviceList();

		let selectedDevice = findIndexConfig(alldevice, data?.serial_no);
		let SELECTED_device = selectedDevice;

		const connectivity =
			store.getState().deviceStatus_state.connection[alldevice[SELECTED_device].serial_no]
				?.connection || false;
		if (
			connectivity &&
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
			sendMessage(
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
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "40",
				"Before calling events===>",
			);
			const promise_Check = new Promise(async (resolve, reject) => {
				let value = remove_device_MultiCall;
				if (value) {
					remove_device_MultiCall = false;
					await Timer_Starting();
					resolve(true);
				} else {
					resolve(false);
				}
			});
			promise_Check
				.then((isCheck) => {
					if (isCheck) {
						remove_device_Else_Func_Panel(alldevice, data, data1, _id, removeDevice);
					} else {
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[6],
							MODULE_NUMBER[13] + "42",
							"Invalid case no need to call another time",
						);
					}
				})
				.catch((err) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[13] + "43",
						"err in calling events===>" + err,
					);
				});
		}
	} catch (err) {
		saveConsole("ERROR IN remove_device_func_panel", err);
	}
};

/**
 * @function remove_device_Else_Func
 * @description Handles the removal of a device when certain conditions are met.
 * This function checks if the device removal request is authorized based on the provided data
 * and invokes the success handler if valid.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Array} alldevice - An array of all devices currently registered.
 * @param {Object} data - The data related to the device removal request.
 * @param {Object} data1 - The response data from the device indicating the result of the removal attempt.
 * @returns {Promise<void>} A promise that resolves when the device removal process is complete.
 */

const remove_device_Else_Func_Panel = async (alldevice, data, data1, _id, removeDevice) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "41",
		"How many times calling===>",
	);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "33",
		`Data: Device removed by device response ${JSON.stringify(data1)} ${JSON.stringify(
			alldevice,
		)}}`,
	);
	if (data1?.serial_no) {
		//  var ind = alldevice.findIndex((index) => index.serial_no == data1.serial_no);

		let ind = findIndexConfig(alldevice, data1.serial_no);

		if (ind != -1) {
			if (data1.serial_no == alldevice[ind].serial_no && alldevice[ind].app_id == data1.app_id) {
				remove_device_success_panel(data, alldevice, _id, removeDevice);
			} else {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[13] + "34",
					`Data: Un_authorizated attempt to remove devices step 1`,
				);
			}
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "35",
				`Data: Un_authorizated attempt to remove devices step 2 ${ind}`,
			);
		}
	} else {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[13] + "36",
			`Data: App removed device else part ${JSON.stringify(data)}}`,
		);
		remove_device_success_panel(data, alldevice, _id, removeDevice);
	}
};

/**
 * @description Handles the successful removal of a device from the user's account.
 * It resets the selected device, scrolls to the top of the device list, and
 * removes the device's data from the application state. Depending on the
 * alert type from the response, it displays an appropriate notification to the user.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - The data object containing details about the device removal.
 * @param {Array} alldevice - The list of all devices associated with the user.
 * @returns {Promise<void>} A promise that resolves when the device removal process is completed.
 */

const remove_device_success_panel = async (data, alldevice, _id, removeDevice) => {
	removeDevice_clearalldata(data.serial_no, _id, removeDevice, alldevice)
		.then((res) => {
			//  deviceLoadingControl_Panel(data.serial_no, false, undefined, "remove_device_success");
			//  authStatusControl(data.serial_no, true, 2, undefined);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "38",
				`Data: Remove device alert type ${data.alertType}`,
			);
			EventEmitter.emit("removedevice_Listener", data?.serial_no);

			switch (data.alertType) {
				case 0:
					showAlertWithoutCancel(
						Globalstrings.alertRemoveRouterTitle,
						LocalStrings.deviceRemovedOnwithoutConnection,
					);
					break;
				case 1:
					toastShow(Globalstrings.DeviceRemovedSuccessfully);
					break;
				case 2:
					showAlertWithoutCancel("ALERT", Globalstrings.deviceRemovedOnTimeout);
					break;
				default:
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[13] + "39",
						`Data: Show no alert to user since unmatched value found ${data.alertType}`,
					);
			}
		})
		.catch((e) => {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[13] + "40",
				`Data: Show no alert to user since unmatched value found ${JSON.stringify(e)}`,
			);
		});
};

const getDeviceZone = async (payloadData) => {
	if (!payloadData?.user_id) return;
	const payload = {
		method: "post",
		url: `${SUB_URL.GET_DEV_TIMEZONE}`,
		data: payloadData,
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		setDeviceTimeZone(response?.data?.data || {});
	}
};

// const dimerControlUpdateFromDevice = (data) => {
// 	// const prevSettingInfo = store.getState().SettingInfo.settingsDetails;
// 	// const settings_Switches = { ...prevSettingInfo?.settings_Switches };

// 	// const serialNo = data.serial_no;
// 	// const relayId = String(data.rly_id); // ensure same type

// 	// if (!settings_Switches?.[serialNo]) return;

// 	// settings_Switches[serialNo] = {
// 	// 	...settings_Switches[serialNo],
// 	// 	switches: settings_Switches[serialNo]?.switches.map((switchItem) =>
// 	// 		switchItem.switch_id == relayId && switchItem?.is_dimmer_supported
// 	// 			? {
// 	// 					...switchItem,
// 	// 					current_level: data?.current_level,
// 	// 			  }
// 	// 			: switchItem,
// 	// 	),
// 	// };

// 	// store.dispatch(settingInfoUpdate(settings_Switches));
// 	// setQueryDimmerControlValue(data);

// 	// const prevSettingInfo = store.getState().SettingInfo.settingsDetails;
// 	// const settings_Switches = { ...prevSettingInfo?.settings_Switches };

// 	const serialNo = data.serial_no;
// 	const relayId = String(data.rly_id); // ensure same type

// 	// const prevDevice = settings_Switches?.[serialNo];
// 	// if (!prevDevice) return;
// 	const deviceDetails_editedData = {
// 		current_level: data?.current_level,
// 	};

// 	// const updatedSwitchesArray = prevDevice?.switches?.map((sw) =>
// 	// 	sw.switch_id == relayId ? { ...sw, ...deviceDetails_editedData } : sw,
// 	// );

// 	let updateData = {
// 		serial_no: serialNo,
// 		relayId: relayId,
// 		settings: { ...deviceDetails_editedData },
// 	};

// 	store.dispatch(updateDeviceSettings(updateData));
// 	setQueryDimmerControlValue(data);
// };

const setNewDeviceData = async (data) => {
	saveConsole("setNewDeviceData data ==> ", JSON.stringify(data));
	var details = getAllDeviceList();
	await ConnectionHandler.demolishConnection();
	var info = {
		serial_no: data.serial_no,
		name: data.name,
		is_admin: data.is_admin,
		router_ssid: data.router_ssid,
		router_mac: data?.router_mac,
		heating_dur_usg_limit: Default_Duration_ON,
		inverse_schedule_dur: Default_Duration_OFF,
		infinityOn_Toggle: Default_Infinity_Toggle,
		brand_name: data?.brand_name, //- Either empty string or a string trim space
		model_name: data?.model_name,
		capacity: data?.capacity,
		room_size: "",
		// malfun_notify_recovery: false,
		auto_onoff_enable: false,
		sch_ovr_auto_onoff: false,
		dev_led_quiet_mode: false,
		high_temp_thrs: Default_HighTemperature,
		low_temp_thrs: Default_LowTemperature,
		latitude: data?.latitude,
		longitude: data?.longitude,
		cur_firm_vrs: data.cur_firm_vrs,
		hw_vrs: data?.hw_vrs,
		product_type: data?.product_type,
		svr_ota: data.svr_ota,
		max_alaram_supported: data?.max_alaram_supported ? data?.max_alaram_supported : 0,
		device_OTA_State: data.device_OTA_State,
		update_Status: data.update_Status,
		// Wifi_mac: data.Wifi_mac,
		BLE_mac: data.BLE_mac + "",
		app_id: 0,
		token_key: 0,
		build_number: data?.build_number,
		IP_add: data.IP_add,
		energy_config_mode: Energy_Saving_Config.E_Default.energy_config_mode,
		low_volt_thrs: 160,
		high_volt_thrsh: 275,
		enable_low_volt: false, //0- disable 1-enable
		enable_high_volt: false, //0- disable 1-enable
	};
	var a = details || [];
	var associative_devices = a?.concat(info);
	associative_devices.forEach((element) => {
		element.is_appid_exist = true;
		element.loading = false;
		element.auth_status = 2;
	});

	// saveConsole("INFOLOG", "app.js", !internetState, !netInfo.isConnected);
	var addDeviceApiData = {
		is_admin: data?.is_admin, //-Either true or false not empty
		serial_no: data?.serial_no, // - Mandatory
		cur_firm_vrs: data?.cur_firm_vrs, //data?.cur_firm_vrs , //- Mandatory
		hw_vrs: data?.hw_vrs, // - Mandatory
		svr_ota: data.svr_ota, //- Mandatory
		// Wifi_mac: data?.Wifi_mac, //- Mandatory
		BLE_mac: data?.BLE_mac + "", //- Mandatory
		latitude: data?.latitude, //- Eiher a number or null
		longitude: data?.longitude, //- Eiher a number or null
		router_ssid: data.router_ssid,
		router_mac: data.router_mac + "", //- Mandatory
		product_id: data?.product_type, //- Mandatory
		// location_id: location_id, // Optional

		build_number: data?.build_number,
	};
	saveConsole(
		"App.js addDevice API call data ==> 0000000000000000000000000",
		addDeviceApiData,
		data,
	);

	let NewbufferForDuplicateRemove = await NewbufferForDuplicateRemoving(data.serial_no);
	saveConsole(
		"CheckNewbufferForDuplicateRemovingAfter=================>",
		NewbufferForDuplicateRemove,
	);
	const payload = {
		method: "post",
		url: "v3/devices/add-device",
		data: addDeviceApiData,
	};
	setAddDevicePayload(payload);

	try {
		setAllDevicesList(associative_devices, "app1");
		let index = await associative_devices?.findIndex(
			(asso_device) => asso_device.serial_no == data.serial_no,
		);
		ConnectionHandler.establishCommunication([associative_devices[index]]);
	} catch (e) {
		saveConsole("add device setDevice function failed,", e);
	}
};

export {
	// checkCertVersCompareAPI,
	// CheckFirmwareUpdateStatus,
	setOtaStateFunc1,
	dynamic_cert_sts_handler1,
	// pageRedirection1,
	OTA_handler,
	findFirmwareUpdateIndex,
	//  closeApplication,
	recomm_cancel1,
	// recomm_apply1,
	testcaseNum1,
	Energy_Saving_Update_Func1,
	// navigateTo1,
	reset_periodic_electrical_data1,
	// setON1,
	localsetConnectionFunc1,
	// binVersionUpdateAfterOTAUpdate1,
	// remove_device_func1,
	// alldeviceUpdate1,
	authStatusControl,
	frameAck1,
	device_parameter_update1,
	Device_ID_Update_Function1,
	user_control_params_update1,
	periodic_data_update1,
	// allDeviceStatus1,
	// redirectOptions,
	// loaderCallFunc1,
	addNewDevice,
	is_unread1,
	goBack1,
	App_ID_Full_Status_Check1,
	setconnectionFunc1,
	// instantonoffstatusFunc1,
	energy_drive_config_update1,
	// getUrlAsync,
	closeApplication,
	localNetworkPermission,
	// logout1,
	backgroundAction1,
	// setON1_VA,
	onOff_function_VA,
	PanelInfoUpdate,
	periodic_data_update_ProuctType_five,
	reset_periodic_electrical_data1_ProductType_five,
	// setONPanel,
	instantonoffstatusFunc2,
	deviceLoadingControl_Panel,
	remove_device_func_panel,
	getDeviceZone,
	// dimerControlUpdateFromDevice,
	binVersionNewAllUpdate,
	setNewDeviceData,
};
