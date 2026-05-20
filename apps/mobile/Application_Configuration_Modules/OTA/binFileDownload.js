import { NativeModules } from "react-native";
import {
	sendMessage,
	encryptFrameData,
} from "../Pairing_Communication_Module/messageSender/messageSender.js";
import {
	frimware_Update_Info,
	binary_Download_Data_Msg,
	binary_download_data_msg_query,
	getAllDeviceList,
	getSerialNoMacAdd,
	getConnection_SecurityStatus,
	getLoginState,
	getUserDetails,
	saveConsole,
	store,
} from "@packages/shared";
import { Alert } from "react-native";
import EventEmitter from "react-native-eventemitter";
// import { BLE_MTU_DEVIATION } from "../config/bluetooth_Configuration";
import ConnectionHandler from "../Pairing_Communication_Module/Communication_Module/establish_Communication.js";
import {
	BLE,
	WiFi_MTU_SIZE,
} from "../Pairing_Communication_Module/config/communicationConfig.js";
import { remove_binData, retrieve_binData } from "./cacheStorage.js";
import { BLESECURITY, PRODUCT_TYPE } from "../../constants.js";
import { toastShow } from "../screenComponents/All_toast.js";
// import { sendThroughLocalSockets } from "../communication/Socket/Socket";
import { deviceVersionUpdate } from "../api/auth/http_api.js";
import { api_buffer_storage } from "../commonFunctions/offlineBuffer.js";
import {
	BLE_MTU_DEVIATION,
	getDeviceMTU,
} from "../Pairing_Communication_Module/config/bleConfiguration.js";
import {
	getAsyncStorage,
	setAsyncStorage,
	removeAsyncStorage,
} from "../commonFunctions/common_appStateHandler.js";
import { sendThroughLocalSockets } from "../Pairing_Communication_Module/Communication_Module/tcpSocket/Socket.js";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../commonConfiguration/commonConstants.js";
import Globalstrings from "../Localisation/Localisation.js";
import { BLEWriteMessages } from "../Pairing_Communication_Module/messageSender/bleMessageSender.js";
import DialogService from "../Component_Layer/DialogBox/popUpClass.js";
import RetryMsg_Timer from "../Pairing_Communication_Module/Communication_Module/retry_Message.js";
import { binVersionNewAllUpdate } from "../Utility_Layer/home_helper.js";
var otaLog = "OTA binFileDownload";

export let OTA_Inprogress = false;
let decoded_bin = [];
let app_id;
let deviceID;
export let sentSegmentNumber;
export let numberOfSegmentstoSend;
let binLength;
let lastnum = 0;
let resp_state = false;
let resp_wait;
let compPreviousSegment;
let segmentSize = 4096;
let SetSegmentRequestResponse;
let SetSegmentRequestResponsePerMessage = 1;
export let OTA_start_epoch;
let current_epoch;
let msgStart_epoch;
export let singePacketCycleLog = "";
export let packetSentLog = "";
let compPreviousFailedSegment;
let compPreviousQuerrySegment;
export let isOTAInprogres = false;
export let isManualUpdate = false;
let currentUpdateIndex;
let equalVersionUpdateFlag;
let build_number;
// ********************************** //
let lastnumfor4k = 0;
let segmentSizefor4k;
let noOfPacketsfor4k;
let OTA_TransactionNo;
let respWaitTimeout;

let isQueryInitiated = false;
let retryQuerryCount = 0;
let queryTrancat = null;
let query_Recovery;
const query_Recovery_Time = 30000;
let noResp_from_device;
const noResp_from_device_time = 10000;

export const isManual_OTAupdate = async (val) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "1",
		` is OTA Manual Update ==> ${val}`,
	);
	isManualUpdate = val;
};

export const start_OTA_Upload = async (segmentNumber, deviceID, OTA_Index) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "2",
		` OTA strat time ==> ${new Date().getTime()}`,
	);

	returnDefults(true, "start_OTA_Upload");
	EventEmitter.emit("otaState", OTA_Index, "Inprogress");
	await setAsyncStorage(["OTA_Resume_status"], ["true"], "start_OTA_Upload " + otaLog);
	const [All_Devices] = await Promise.all([getAllDeviceList()]);
	// let latestDeviceVersion = await getAsyncStorage("LatestDeviceVersion");
	// latestDeviceVersion = latestDeviceVersion
	var LatestBuildNumber = await getAsyncStorage("LatestBuildNumber");
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "3",
		` LatestBuildNumber stored in local storage ==> ${LatestBuildNumber}`,
	);
	var selectedDevice = All_Devices?.findIndex(function (element) {
		return element?.serial_no == deviceID;
	});
	if (selectedDevice != -1) {
		retrieve_binData(LatestBuildNumber)
			.then((binData) => {
				decoded_bin = binData;
				binLength = decoded_bin.length;
				numberOfSegmentstoSend = binLength / segmentSize;
				numberOfSegmentstoSend = Math.floor(numberOfSegmentstoSend + 1);
				lastnum = 0;
				sentSegmentNumber = 0;
				toastShow(Globalstrings.softwareUpdateStarted);
				EventEmitter.emit("otaTotalSegment", numberOfSegmentstoSend);
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "4",
					` segment number ==> ${segmentNumber},  decoded bin length ==> ${decoded_bin.length}`,
				);
				frimwareUpdateFunc(decoded_bin.length, 0, OTA_Index, LatestBuildNumber);
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "5",
					` Error in bin file require ==> ${err}`,
				);
				toastShow(Globalstrings.retryDownloadingTheFirmware);
				EventEmitter.emit("otaState", OTA_Index, "NotUpdated");
			});
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "6",
			` Error in bin file require ==> ${err}`,
		);
	}
};

export const frimwareUpdateFunc = async (
	binFileLen,
	updateMode,
	OTA_Index,
	LatestBuildNumber,
) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "7",
		` frimwareUpdateFunc params ==> ${JSON.stringify({
			binFileLen,
			updateMode,
			OTA_Index,
		})}`,
	);
	const [All_Devices] = await Promise.all([getAllDeviceList()]);
	deviceID = All_Devices[OTA_Index].serial_no;
	app_id = All_Devices[OTA_Index].app_id;
	build_number = LatestBuildNumber;
	let localConnection =
		store.getState().deviceStatus_state.connection[deviceID].localConnection;

	if (localConnection == true) {
		let data = {
			setorquery: 1,
			message: "frimwareUpdateInfo",
			// major_version: majorVer,
			// minor_version: minorVer,
			total_bin_size: binFileLen,
			url: "",
			updateMode: updateMode,
			modeOfdata: 2,
			app_id: app_id,
			build_number: LatestBuildNumber,
		};
		let { frame } = await frimware_Update_Info(data);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "8",
			` frimwareUpdateFunc 33 frame ==> ${JSON.stringify(frame, {
				deviceID,
				data,
			})}`,
		);
		sendMessage(frame, deviceID)
			.then((res) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "9",
					` frimwareUpdateFunc 33 frame sent`,
				);
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "10",
					` frimwareUpdateFunc 33 frame send failed ${err} `,
				);
				OTA_Inprogress = false;
				EventEmitter.emit("otaState", OTA_Index, "NotUpdated");
			});
	} else {
		setAsyncStorage(["OTA_Resume_status"], ["false"], "frimwareUpdateFunc " + otaLog);
		toastShow("Update failed due to no connection");
		OTA_Inprogress = false;
		EventEmitter.emit("otaState", OTA_Index, "NotUpdated");
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "11",
			` frimwareUpdateFunc msg_id 33 not sent due to connectivity lost`,
		);
	}
};

export const OTA_send_message = async (segmentNumber, transactionNo, deviceID) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "12",
		` OTA_send_message params ==> ${JSON.stringify([
			segmentNumber,
			transactionNo,
			segmentSizefor4k,
			deviceID,
		])}`,
	);
	msgStart_epoch = new Date().getTime();
	current_epoch = 0;
	singePacketCycleLog = singePacketCycleLog.concat(
		"\n frm_strt_time: " + (new Date().getTime() - OTA_start_epoch),
	);
	NativeModules.KCKeepAwake.activate();
	let connection_type = ConnectionHandler.connectionStatus.get(deviceID);
	segmentSizefor4k =
		connection_type == BLE ? getDeviceMTU(deviceID) - BLE_MTU_DEVIATION : WiFi_MTU_SIZE;
	noOfPacketsfor4k = Math.floor(segmentSize / segmentSizefor4k + 1);
	numberOfSegmentstoSend = binLength / segmentSize;
	numberOfSegmentstoSend = Math.floor(numberOfSegmentstoSend + 1);
	sentSegmentNumber = segmentNumber;
	let sliced_chunkData = decoded_bin.slice(lastnum, (lastnum = lastnum + segmentSize));
	if (numberOfSegmentstoSend >= segmentNumber) {
		OTA_Inprogress = true;
		SetSegmentRequestResponse =
			(segmentNumber - 1) % SetSegmentRequestResponsePerMessage == 0 ? 1 : 0;
		let data = {
			binData: sliced_chunkData,
			segmentNum: segmentNumber,
			app_id: app_id,
			segment_response_request: SetSegmentRequestResponse,
		};
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "13",
			` OTA 37 DATA ==>  ${data.app_id}, ${data.segmentNum}, ${data.segment_response_request}`,
		);
		current_epoch = new Date().getTime() - msgStart_epoch - current_epoch;
		singePacketCycleLog = singePacketCycleLog.concat(", frm_compD: " + current_epoch);
		let { frame } = await binary_Download_Data_Msg(data, 0);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "14",
			` OTA_send_message sent segment no ${
				segmentNumber +
				" Payload details before => " +
				JSON.stringify(frame.slice(0, 20)) +
				"[bin data]" +
				JSON.stringify(frame.slice(frame.length - 4) + frame.length)
			} + " serial no : ", ${deviceID}`,
		);
		// **********************SECURITY CHANGES**************************/
		var securityState = getConnection_SecurityStatus(deviceID);
		if (BLESECURITY && connection_type == BLE && securityState) {
			frame = await encryptFrameData(frame, false, deviceID);
		}
		// **********************SECURITY CHANGES**************************/
		multiPacket_SendMessage(frame, deviceID, segmentNumber)
			.then(
				(res) => {
					EventEmitter.emit("otaCurrentSegment", sentSegmentNumber);
					current_epoch = new Date().getTime() - msgStart_epoch - current_epoch;
					singePacketCycleLog = singePacketCycleLog.concat(", frm_sentD: " + current_epoch);
					singePacketCycleLog = singePacketCycleLog.concat(
						", frm_sent_time_since_OTA_start: " + (new Date().getTime() - OTA_start_epoch),
					);
					if (segmentNumber % SetSegmentRequestResponsePerMessage != 0) {
						sentSegmentNumber = segmentNumber + 1;
						OTA_TransactionNo = transactionNo + 1;
						OTA_send_message(sentSegmentNumber, OTA_TransactionNo, deviceID);
					} else {
						sendNextSegmentAfterResp(transactionNo, deviceID);
					}
				},
				async (error) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "15",
						` OTA_send_message Ble Sent Failed ${error}`,
					);
				},
			)
			.catch(async (err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "16",
					` OTA_send_message Ble Sent Failed ${err}`,
				);
			});
	} else {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "17",
			` OTA_send_message else reached`,
		);
		returnDefults(false, "OTA_send_message");
		NativeModules.KCKeepAwake.deactivate();
		const [All_Devices] = await Promise.all([getAllDeviceList()]);
		var selectedDevice = All_Devices?.findIndex(function (element) {
			return element?.serial_no == deviceID;
		});
		OTA_Inprogress = false;
		clearTimeout(query_Recovery);
		clearTimeout(noResp_from_device);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "18",
			` OTA_send_message OTA_Inprogress, query_Recovery cleared, noResp_from_device cleared, ${OTA_Inprogress}`,
		);
		if (selectedDevice != -1) {
			currentUpdateIndex = selectedDevice;
			EventEmitter.emit("otaState", currentUpdateIndex, "Updated");
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "19",
				` OTA_send_message All frame sent successfuly, ${new Date().getTime()}`,
			);
		} else {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "20",
				` OTA_send_message no device available}`,
			);
		}
	}
};

const multiPacket_SendMessage = async (frameData, deviceID, segmentNumber) => {
	return new Promise(async (resolve, reject) => {
		packetSentLog = packetSentLog.concat("\n segment number ==> ", sentSegmentNumber);
		packetSentLog = packetSentLog.concat("\n frameData len  ==>", frameData.length);
		let mac_address = await getSerialNoMacAdd(deviceID);
		lastnumfor4k = 0;
		let retryCount = 0;
		let retryTimeout;
		let connection_type = ConnectionHandler.connectionStatus.get(deviceID);
		const retryDelay = (ms) => new Promise((res) => setTimeout(res, ms));
		if (
			segmentNumber % SetSegmentRequestResponsePerMessage == 0 &&
			segmentNumber != numberOfSegmentstoSend &&
			segmentNumber != numberOfSegmentstoSend - 1
		) {
			reqResponse_Func(deviceID, segmentNumber);
		}
		for (let i = 1; i <= noOfPacketsfor4k; i++) {
			let chunkDatafor4k = frameData.slice(
				lastnumfor4k,
				(lastnumfor4k = lastnumfor4k + segmentSizefor4k),
			);
			packetSentLog = packetSentLog.concat(
				"\n chunk data length ==> " +
					chunkDatafor4k.length +
					"current packet no ==> " +
					i +
					"\n chunkDatafor4k ==> " +
					chunkDatafor4k,
			);
			try {
				if (chunkDatafor4k.length > 0) {
					connection_type == BLE
						? await BLEWrite(deviceID, mac_address, chunkDatafor4k)
						: await WiFiWrite(chunkDatafor4k, deviceID);
					// connection_type == BLE ? await BLEWrite(deviceID, mac_address, chunkDatafor4k) : saveConsole("Cannot send OTA message in WiFi connection")
				}
			} catch (e) {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "21",
					` multiPacket_SendMessage catch || Retry count in catch after write failure ==> ${
						(retryCount, retryCount <= 2, e)
					}`,
				);
				if (retryCount <= 2) {
					i = i - 1;
					lastnumfor4k = lastnumfor4k - segmentSizefor4k;
					retryCount = retryCount + 1;
					await retryDelay(500);
					singePacketCycleLog = singePacketCycleLog.concat(
						",failure:",
						sentSegmentNumber,
						"-",
						lastnumfor4k,
					);
					packetSentLog = packetSentLog.concat("\nfailure:", sentSegmentNumber, "-", lastnumfor4k);
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "22",
						` multiPacket_SendMessage else retryCount <= 2 OTA write retry failed for 3 times || retry count set to 0 and for loop is broke ${retryTimeout}`,
					);
					clearTimeout(retryTimeout);
				}

				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "23",
					` multiPacket_SendMessage catch || retry timeout called ${retryTimeout}`,
				);

				if (retryCount == 3) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "24",
						` multiPacket_SendMessage catch || retrying last time`,
					);
					retryCount = 0;
					if (retryQuerryCount <= 2) {
						querryOTA_Status(deviceID, true);
					} else {
						EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "25",
							` multiPacket_SendMessage catch || retryQuerryCount ${retryQuerryCount}`,
						);
					}
					reject();
					break;
				}
			}
		}
		resolve(true);
	});
};

const BLEWrite = async (serial, mac_address, chunkDatafor4k) => {
	return new Promise(async (resolve, reject) => {
		try {
			BLEWriteMessages(serial, mac_address, chunkDatafor4k, true)
				.then(
					(res) => {
						resolve(true);
					},
					async (error) => {
						saveConsole(LOG_TYPE[2], CONSOLE_MODE[6], MODULE_NUMBER[3] + "26", ` BLE write failure`);
						reject(error);
					},
				)
				.catch(async (err) => {
					saveConsole(LOG_TYPE[2], CONSOLE_MODE[6], MODULE_NUMBER[3] + "27", ` BLE write failure`);
					reject(err);
				});
		} catch (e) {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "28",
				` BLE write catch block, ${e}`,
			);
			reject(e);
		}
	});
};
const WiFiWrite = async (frame, serial_no) => {
	return new Promise(async (resolve, reject) => {
		try {
			sendThroughLocalSockets(frame, serial_no)
				.then(
					() => {
						resolve(true);
					},
					(error) => {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "29",
							` WIFI write failure`,
						);
						reject(error);
					},
				)
				.catch((err) => {
					saveConsole(LOG_TYPE[2], CONSOLE_MODE[6], MODULE_NUMBER[3] + "30", ` WIFI write failure`);
					reject(err);
				});
		} catch (e) {
			saveConsole(LOG_TYPE[2], CONSOLE_MODE[6], MODULE_NUMBER[3] + "31", ` WIFI write catch`);
			reject(e);
		}
	});
};

const check_OTA_Resp = (resp, serial_no) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "32",
		` check_OTA_Resp params ==> ${
			(sentSegmentNumber - 1, sentSegmentNumber, resp, serial_no)
		}, `,
	);
	if (resp) {
		if (resp_wait) {
			clearTimeout(respWaitTimeout);
			resp_wait = false;
			OTA_send_message(sentSegmentNumber + 1, OTA_TransactionNo + 1, serial_no);
		} else {
			resp_state = true;
		}
	}
};

const sendNextSegmentAfterResp = async (transactionNo, deviceID) => {
	if (resp_state) {
		resp_state = false;
		OTA_TransactionNo = transactionNo + 1;
		OTA_send_message(sentSegmentNumber + 1, OTA_TransactionNo, deviceID);
	} else {
		resp_wait = true;
	}
};

export const check_OTA_status = (deviceID) => {
	if (OTA_Inprogress == true) {
		OTA_send_message(sentSegmentNumber, OTA_TransactionNo, deviceID);
	}
};

export const ota_connectionLostUpdate = async () => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "33",
		` ota_connectionLostUpdate function called ==> ${OTA_Inprogress}`,
	);
	//  add an alert when OTA_Inprogress is true and connection has lost
	if (OTA_Inprogress && numberOfSegmentstoSend > sentSegmentNumber) {
		OTA_Inprogress = false;
		EventEmitter.emit("otaProgressState", false);
		const [All_Devices] = await Promise.all([getAllDeviceList()]);
		var selectedDevice = All_Devices?.findIndex(function (element) {
			return element?.serial_no == deviceID;
		});
		EventEmitter.emit("otaState", selectedDevice, "Inprogress");
		toastShow("Device Software update failed due to connectivity loss");
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "34",
			` ota_connectionLostUpdate ==> ${
				(OTA_Inprogress, numberOfSegmentstoSend, sentSegmentNumber)
			}`,
		);
	}
};

export const updateOTAQuerryCount = () => {
	retryQuerryCount = 0;
	queryTrancat = null;
};

export const resumeOTA_SendMessage = async (nextSegment, binDataLength, serial_no) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "35",
		` resumeOTA_SendMessage params ==> ${(nextSegment, binDataLength)}`,
	);
	returnDefults(true, "resumeOTA_SendMessage");
	const [All_Devices] = await Promise.all([getAllDeviceList()]);
	var selectedDevice = All_Devices?.findIndex(function (element) {
		return element?.serial_no == serial_no;
	});
	if (selectedDevice != -1) {
		currentUpdateIndex = selectedDevice;
		if (binDataLength) {
			numberOfSegmentstoSend = binDataLength / segmentSize;
			numberOfSegmentstoSend = Math.floor(numberOfSegmentstoSend + 1);
		}
		// toastShow(strings.ResumeUpdateStarted)
		EventEmitter.emit("otaTotalSegment", numberOfSegmentstoSend);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "36",
			` resumeOTA_SendMessage requested segment number ==> ${sentSegmentNumber}`,
		);
		let temp = nextSegment * segmentSize;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "37",
			` resumeOTA_SendMessage nextSegment * segmentSize ==> ${temp}`,
		);
		let requestedSegmnetNum = temp - segmentSize;
		lastnum = requestedSegmnetNum;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "38",
			` resumeOTA_SendMessage lastnum ==> ${lastnum}`,
		);
		EventEmitter.emit("otaState", currentUpdateIndex, "Inprogress");
		OTA_send_message(nextSegment, 1, serial_no);
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "39",
			` resumeOTA_SendMessage no device available `,
		);
	}
};

export const printOTALog = () => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "40",
		` singePacketCycleLog ${singePacketCycleLog} `,
	);
};
export const PacketprintOTALog = () => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "41",
		` singePacketCycleLog ${packetSentLog} `,
	);
};

// message id 33 response
export const frim_Update_Info_Handler = async (data) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "42",
		` frim_Update_Info_Handler msg_id 33 resp ==> ${JSON.stringify(data)} `,
	);
	const [All_Devices] = await Promise.all([getAllDeviceList()]);
	var selectedDevice = All_Devices?.findIndex(function (element) {
		return element?.serial_no == data.serial_no;
	});

	await RetryMsg_Timer.timer_Message_Data_Eliminator(data.serial_no, data.transactionId, 33);

	if (selectedDevice != -1) {
		currentUpdateIndex = selectedDevice;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "43",
			` frim_Update_Info_Handler currentUpdateIndex ==> ${
				(currentUpdateIndex, JSON.stringify(All_Devices))
			} `,
		);
		switch (data?.Status) {
			case 0:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "44",
					` frim_Update_Info_Handler msg_id 33 case 0: success`,
				);
				if (PRODUCT_TYPE == "5") {
					DialogService.show({
						model: 3,
						title: "Firmware Update Started!",
						note:
							"If the device does not reconnect within 6 minutes, please check your router or device connection.",
						desc:
							"Firmware update has started. You may lose connection for a short time — usually between 2 to 6 minutes. Thanks for your patience!",
						but2Text: Globalstrings.ok,
						but2Func: async () => {},
					});
					return;
				}

				if (app_id == data.app_id) {
					await setAsyncStorage(
						["OTA_Resume_status"],
						["true"],
						"frim_Update_Info_Handler " + otaLog,
					);
					OTA_start_epoch = new Date().getTime();
					current_epoch = 0;
					EventEmitter.emit("otaState", currentUpdateIndex, "Inprogress");
					OTA_send_message(1, 1, data.serial_no);
				} else {
					OTA_Inprogress = false;
					EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "45",
						` app id condition failed msg_id 33 case 0: ==> ${
							(app_id, JSON.stringify(data.app_id))
						}`,
					);
				}
				break;
			case 1:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "46",
					` frim_Update_Info_Handler msg_id 33 case 1: in progress with another user ==> ${
						(app_id == data?.ota_app_id, data.ota_app_id)
					}`,
				);
				if (PRODUCT_TYPE !== "5") {
					if (PRODUCT_TYPE == "5" && app_id == data.app_id) {
						toastShow(
							`Firmware Update already in progress for ${
								All_Devices[selectedDevice]?.name || "device"
							}`,
						);
					} else {
						if (app_id == data.ota_app_id) {
							querryOTA_Status(data.serial_no);
						} else {
							toastShow("Update already in progress with another user");
							update_Inprogress(All_Devices, currentUpdateIndex, data.serial_no);
						}
					}
				}

				break;
			case 4:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "47",
					` frim_Update_Info_Handler msg_id 33 case 4: update is canceled by device`,
				);
				toastShow(Globalstrings.softwareUpdateFailed);
				OTA_Inprogress = false;
				EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				break;
			default:
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "48",
					` frim_Update_Info_Handler msg_id 33 case: default condition ==> ${
						(data?.Status, app_id, data?.app_id)
					}`,
				);
				toastShow(Globalstrings.softwareUpdateFailed);
				OTA_Inprogress = false;
				EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
		}
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "49",
			` frim_Update_Info_Handler msg_id 33 no device available ${
				(data?.Status, app_id, data?.app_id)
			}`,
		);
	}
};

const reqResponse_Func = (deviceID, segmentNumber) => {
	if (isQueryInitiated) {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "50",
			` reqResponse_Func querry already initiated ${isQueryInitiated}`,
		);
	} else {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "51",
			` reqResponse_Func timmer called for ${query_Recovery_Time / 1000 + " seconds"}`,
		);
		query_Recovery = setTimeout(async () => {
			noResp_from_device_alert(deviceID);
			let { frame } = await binary_download_data_msg_query();
			sendMessage(frame, deviceID)
				.then((res) => {
					isQueryInitiated = true;
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "52",
						` reqResponse_Func : querry sent ==> ${(deviceID, res)}`,
					);
				})
				.catch((err) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "53",
						` reqResponse_Func : querry Send failed ==> ${(deviceID, err)}`,
					);
				});
		}, query_Recovery_Time);
	}
};

const noResp_from_device_alert = async (deviceID) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "55",
		` noResp_from_device_alert timmer called for ==> ${query_Recovery_Time / 1000 + " seconds"}`,
	);
	const [All_Devices] = await Promise.all([getAllDeviceList()]);
	var selectedDevice = All_Devices?.findIndex(function (element) {
		return element?.serial_no == deviceID;
	});
	noResp_from_device = setTimeout(async () => {
		OTA_Inprogress = false;
		EventEmitter.emit("otaState", selectedDevice, "Inprogress");
		firmUpdateFailed();
	}, noResp_from_device_time);
};

// message id 37 response (ignore previous requested segments)
export const Bin_Download_Msg_Handler = async (data) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "55",
		` Bin_Download_Msg_Handler msg_id 37 resp ==> ${data}`,
	);
	if (app_id == data.app_id) {
		clearTimeout(query_Recovery);
		clearTimeout(noResp_from_device);
		switch (data.upd_firm_sts) {
			case 0:
				//No update in progress // querry notify
				isQueryInitiated = false;
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "56",
					` Bin_Download_Msg_Handler msg_id 37 case 0: no update in progress  ${
						"isQueryInitiated = " + isQueryInitiated
					}`,
				);
				break;
			case 1:
				// segment reached success
				if (isQueryInitiated == false) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "57",
						` Bin_Download_Msg_Handler msg_id 37 case 1: segment reached success `,
					);
					"isQueryInitiated = " + isQueryInitiated, check_OTA_Resp(true, data.serial_no);
				}
				break;
			case 2:
				//update in progress // querry notify
				isQueryInitiated = false;
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "58",
					` Bin_Download_Msg_Handler msg_id 37 case 2: update in progress `,
				);
				if (queryTrancat == data?.transactionBit) {
					retryQuerryCount += 1;
				}
				var [All_Devices] = await Promise.all([getAllDeviceList()]);
				var selectedDevice = All_Devices?.findIndex(function (element) {
					return element?.serial_no == data.serial_no;
				});
				if (selectedDevice != -1) {
					currentUpdateIndex = selectedDevice;
					deviceID = All_Devices[currentUpdateIndex].serial_no;
					app_id = All_Devices[currentUpdateIndex].app_id;
					var LatestBuildNumber = await getAsyncStorage("LatestBuildNumber");
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "59",
						` Bin_Download_Msg_Handler msg_id 37 case 2: LatestBuildNumber local ==> ${
							(currentUpdateIndex, LatestBuildNumber, All_Devices)
						} `,
					);
					retrieve_binData(LatestBuildNumber)
						.then((binData) => {
							decoded_bin = binData;
							binLength = binData.length;
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE[6],
								MODULE_NUMBER[3] + "60",
								` Bin_Download_Msg_Handler msg_id 37 case 2: binLength ==> ${binLength} `,
							);
							// compPreviousQuerrySegment = data?.next_seg_num_req;
							resumeOTA_SendMessage(data?.next_seg_num_req, binData.length, deviceID);
						})
						.catch((err) => {
							saveConsole(
								LOG_TYPE[2],
								CONSOLE_MODE[6],
								MODULE_NUMBER[3] + "61",
								` Bin_Download_Msg_Handler msg_id 37 case 2: Error requiring bin ==>  ${JSON.stringify(
									LatestBuildNumber,
									err,
								)} `,
							);
							toastShow(Globalstrings.retryDownloadingTheFirmware);
							EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
						});
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "62",
						` Bin_Download_Msg_Handler msg_id 37 case 2: no device available`,
					);
				}
				break;
			case 3:
				//frame reached failed
				var [All_Devices] = await Promise.all([getAllDeviceList()]);
				var selectedDevice = All_Devices?.findIndex(function (element) {
					return element?.serial_no == data.serial_no;
				});
				if (selectedDevice != -1) {
					currentUpdateIndex = selectedDevice;
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "63",
						` Bin_Download_Msg_Handler msg_id 37 case 3: frame failed ${
							(OTA_Index, JSON.stringify(All_Devices))
						}`,
					);
					deviceID = All_Devices[currentUpdateIndex].serial_no;
					app_id = All_Devices[currentUpdateIndex].app_id;
					PacketprintOTALog();
					// Request OTA data from device
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "64",
						` Bin_Download_Msg_Handler msg_id 37 case 3: compare previous failed segment ==> ${
							compPreviousFailedSegment != data?.next_seg_num_req
						}`,
					);
					if (compPreviousFailedSegment != data?.next_seg_num_req) {
						let { frame } = await binary_download_data_msg_query();
						compPreviousFailedSegment = data?.next_seg_num_req;
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "65",
							` Bin_Download_Msg_Handler msg_id 37 case 3: query request sent for msg_id 37 frame ==> ${JSON.stringify(
								frame,
								deviceID,
							)}`,
						);
						sendMessage(frame, deviceID)
							.then((res) => {
								isQueryInitiated = true;
								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE[6],
									MODULE_NUMBER[3] + "66",
									` Bin_Download_Msg_Handler msg_id 37 case 3: querry sent  ${(deviceID, res)}`,
								);
							})
							.catch((err) => {
								saveConsole(
									LOG_TYPE[2],
									CONSOLE_MODE[6],
									MODULE_NUMBER[3] + "67",
									` Bin_Download_Msg_Handler msg_id 37 case 3: querry Send failed  ${(deviceID, err)}`,
								);
							});
					} else {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "68",
							` Bin_Download_Msg_Handler msg_id 37 case 3: segment failed compPreviousSegment != data?.next_seg_num_req ==>   ${
								compPreviousSegment != data?.next_seg_num_req
							}`,
						);
					}
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "69",
						` Bin_Download_Msg_Handler msg_id 37 case 2 no device available `,
					);
				}
				break;
			case 4:
				//segment mismatch
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "70",
					` Bin_Download_Msg_Handler msg_id 37 case 4: segment mismatch ==>   ${data?.next_seg_num_req}`,
				);
				PacketprintOTALog();
				if (compPreviousSegment != data?.next_seg_num_req) {
					compPreviousSegment = data?.next_seg_num_req;
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "71",
						` Bin_Download_Msg_Handler msg_id 37 case 4: compare previous version ==> ${data?.next_seg_num_req}`,
					);
					resumeOTA_SendMessage(data?.next_seg_num_req);
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "72",
						` Bin_Download_Msg_Handler 37 case 4: segment mismatch compPreviousSegment != data?.next_seg_num_req ==> ${
							(compPreviousSegment != data?.next_seg_num_req,
							compPreviousSegment,
							data?.next_seg_num_req)
						}`,
					);
				}
				break;
			case 5:
				//app id mismatch
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "73",
					` Bin_Download_Msg_Handler msg_id 37 case 5: app id mismatch ==> ${data}`,
				);
				OTA_Inprogress = false;
				break;
			default:
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "74",
					` Bin_Download_Msg_Handler msg_id 37 case default: ${data}`,
				);
		}
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "75",
			` Bin_Download_Msg_Handler msg_id 37 app id condition failed: ${(app_id, data?.app_id)}`,
		);
		OTA_Inprogress = false;
		EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
	}
};

// message id 38 response
export const updated_firm_status_handler = async (data) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "76",
		` updated_firm_status_handler msg_id 38 resp ==> ${JSON.stringify(data)}`,
	);
	clearTimeout(query_Recovery);
	clearTimeout(noResp_from_device);
	returnDefults(false, "updated_firm_status_handler");
	const All_Devices = getAllDeviceList();
	let selectedDevice = All_Devices?.findIndex(function (element) {
		return element?.serial_no == data.serial_no;
	});
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "77",
		` updated_firm_status_handler All_Devices msg_id 38 resp ==> ${JSON.stringify(All_Devices)}`,
	);
	if (selectedDevice != -1) {
		currentUpdateIndex = selectedDevice;
		deviceID = All_Devices[currentUpdateIndex]?.serial_no;
		app_id = All_Devices[currentUpdateIndex]?.app_id;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "78",
			`updated_firm_status_handler msg_id 38 resp ==> ${JSON.stringify({
				data,
				currentUpdateIndex,
				deviceID,
				app_id,
				All_Devices,
			})}`,
		);

		switch (data?.status) {
			case 0:
				if (
					All_Devices[currentUpdateIndex]?.build_number < data?.build_number &&
					data.serial_no == All_Devices[currentUpdateIndex].serial_no
				) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "79",
						` updated_firm_status_handler msg_id 38 case 0: bin update success`,
					);
					try {
						EventEmitter.emit("otaState", currentUpdateIndex, "Updated", data?.build_number);

						if (PRODUCT_TYPE == "5") {
							DialogService.show({
								model: 3,
								title: "Firmware Update!",
								desc: "Firmware update completed successfully. Your device is now up to date!",
								but2Text: Globalstrings.ok,
								but2Func: async () => {
									EventEmitter.emit(
										"firmwareSuccess",
										currentUpdateIndex,
										"Updated",
										data?.build_number,
										data.serial_no,
									);
								},
							});
						}
						await firmwareUpdatedSuccessfully();

						await setAsyncStorage(["OTA_Resume_status"], ["false"], "38 resp case 0 ");
						deviceVersionUpdateAPI(data.serial_no, data.cur_firm_vrs, data.build_number);
					} catch (e) {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[6],
							MODULE_NUMBER[3] + "80",
							` updated_firm_status_handler msg_id 38 case 0 update error ==> ${e}`,
						);
					}
					firmwareAutoUpdateCheck(
						All_Devices[currentUpdateIndex]?.serial_no,
						currentUpdateIndex,
						All_Devices,
					);
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "81",
						` updated_firm_status_handler msg_id 38 case 0 build_number < data.build_number ==> ${
							(All_Devices[currentUpdateIndex]?.build_number < data?.build_number,
							data.serial_no == All_Devices[currentUpdateIndex]?.serial_no)
						}`,
					);
				}
				break;
			case 1:
				if (All_Devices[currentUpdateIndex]?.app_id == data.app_id) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "82",
						` updated_firm_status_handler msg_id 38 case 1: update already in progress `,
					);
					OTA_Inprogress = true;
					querryOTA_Status(All_Devices[currentUpdateIndex]?.serial_no);
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "83",
						` app id condition failed msg_id 38 case 1: ${
							(All_Devices[currentUpdateIndex]?.app_id, data.app_id)
						}`,
					);
				}
				break;
			case 2:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "84",
					` msg_id 38 case 2 boot partition failed`,
				);
				EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				toastShow("Update failed please try again later");
				break;
			case 3:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "85",
					` msg_id 38 case 3 ota update handle fail`,
				);
				EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				toastShow("Update failed please try again later");
				break;
			case 4:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "86",
					` msg_id 38 case 5 invalid binary (fallback to old vers)`,
				);
				EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				toastShow("Update failed please try again later");
				break;
			case 5:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "87",
					` msg_id 38 case 5 unkown failure`,
				);
				EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				toastShow("Update failed please try again later");
				break;
			case 6:
				if (All_Devices[currentUpdateIndex]?.app_id == data.app_id) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "88",
						` updated_firm_status_handler msg_id 38 case 6: power failure resp FirmwareAutoUpload ==>`,
					);
					// Request OTA data from device
					OTA_Inprogress = true;
					EventEmitter.emit("otaState", currentUpdateIndex, "Inprogress");
					querryOTA_Status(All_Devices[currentUpdateIndex]?.serial_no);
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "89",
						` updated_firm_status_handler msg_id 38 case 6: power failure resp FirmwareAutoUpload ==> ${
							(All_Devices[currentUpdateIndex]?.app_id, data.app_id)
						}`,
					);
				}
				break;
			case 7:
				if (All_Devices[currentUpdateIndex]?.app_id == data.app_id) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "90",
						` updated_firm_status_handler msg_id 38 case 7: no update in progress ==>`,
					);
					//check if firmware file is available and update
					OTA_Inprogress = false;
					EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
					setAsyncStorage(
						["OTA_Resume_status"],
						["false"],
						"updated_firm_status_handler " + otaLog,
					);
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "91",
						` updated_firm_status_handler msg_id 38 case 7: no update in progress ==> ${
							(All_Devices[currentUpdateIndex]?.app_id, data.app_id)
						}`,
					);
				}
				break;
			case 8:
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "92",
					` updated_firm_status_handler msg_id 38 case 8: cur_frim_vers version ${JSON.stringify(
						data,
					)}`,
				);
				break;
			default:
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "93",
					` msg_id 38 case default: ${data}`,
				);
		}
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "94",
			` updated_firm_status_handler msg_id 38 no device available`,
		);
	}
};
export const deviceVersionUpdateAPI = (serial_no, cur_firm_vrs, build_number) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "95",
		`deviceVersionUpdateAPI params ==> ${JSON.stringify({
			serial_no,
			cur_firm_vrs,
			build_number,
		})}`,
	);
	var cur_firm_vrs_str = cur_firm_vrs.toString();
	let deviceVersionUpdate_data = {
		serial_no: serial_no,
		build_number: build_number,
		cur_firm_vrs: cur_firm_vrs_str,
	};
	deviceVersionUpdate(deviceVersionUpdate_data, MODULE_NUMBER[3] + "96")
		.then((resp) => {
			if (resp?.status == "success") {
			} else if (resp.status_code == 1001) {
				// serialNumberUnauthorisedByServer(data?.serial_no);
				saveConsole(
					infoLog,
					fileName,
					"serialNumberUnauthorisedByServer called by API ",
					data?.serial_no,
				);
			} else {
				api_buffer_storage({ data: deviceVersionUpdate_data, id: 6 });
			}
		})
		.catch((e) => {
			api_buffer_storage({ data: deviceVersionUpdate_data, id: 6 });
		});
};

const firmwareAutoUpdateCheck = async (serial_no, index, All_Devices) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "97",
		` firmwareAutoUpdateCheck params ==> ${
			(JSON.stringify({ serial_no, index, All_Devices, All_Devices }), All_Devices.length)
		}`,
	);
	const [loginState] = await Promise.all([getLoginState()]);
	if (serial_no != undefined) {
		for (let i = 0; i <= All_Devices?.length; i++) {
			if (All_Devices[i]?.update_Status == "NotUpdated") {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "98",
					` index, All_Devices[i]?.update_Status ==> ${JSON.stringify(
						i,
						All_Devices[i]?.update_Status,
						loginState?.userDetails?.firmwareAutoUpload,
					)}`,
				);
				if (loginState?.userDetails?.firmwareAutoUpload) {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "99",
						` new update available ==> ${
							(All_Devices[i]?.update_Status, JSON.stringify(All_Devices))
						}`,
					);
					start_OTA_Upload(1, All_Devices[i]?.serial_no, i);
					break;
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[6],
						MODULE_NUMBER[3] + "100",
						` new update showSwfUpdateAlert called ${
							(All_Devices[i]?.update_Status, JSON.stringify(All_Devices))
						}`,
					);
				}
			} else {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "101",
					` new update firmwareAutoUpdateCheck condition failed ==> ${All_Devices[i]?.update_Status} Index ==> ${i}`,
				);
			}
		}
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "102",
			` firmwareAutoUpdateCheck device id,, All_Devices.length ==> ${
				(serial_no, All_Devices.length)
			}`,
		);
	}
};

// message id 11 factory defaults
export const updateDeviceVersionOnConnectivity = async (factoryDefaultsData) => {
	const [All_Devices, userDetails] = await Promise.all([getAllDeviceList(), getUserDetails()]);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "103",
		`updateDeviceVersionOnConnectivity FUNCTION: ${JSON.stringify({
			All_Devices,
			userDetails,
			factoryDefaultsData,
		})}`,
	);

	let selectedDevice = All_Devices?.findIndex(function (element) {
		return element?.serial_no == factoryDefaultsData.serial_no;
	});
	EventEmitter.emit(
		"binVersionUpdateAfterOTAUpdate",
		factoryDefaultsData.cur_firm_vrs,
		factoryDefaultsData.build_number,
		selectedDevice,
		All_Devices,
		userDetails,
		factoryDefaultsData.srv_typ,
		factoryDefaultsData.srv_vrs,
		factoryDefaultsData.cert_vrs,
	);

	EventEmitter.emit(
		"binversionAllProductUpdate",
		factoryDefaultsData.cur_firm_vrs,
		factoryDefaultsData.build_number,
		selectedDevice,
		factoryDefaultsData.srv_typ,
		factoryDefaultsData.srv_vrs,
		factoryDefaultsData.cert_vrs,
	);
	// binVersionNewAllUpdate(
	// 	factoryDefaultsData.cur_firm_vrs,
	// 	factoryDefaultsData.build_number,
	// 	selectedDevice,
	// 	factoryDefaultsData.srv_typ,
	// 	factoryDefaultsData.srv_vrs,
	// 	factoryDefaultsData.cert_vrs,
	// );
};

// *****  OTA Alerts  *****
export const downloadBinFile = async () => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "104",
		` downloadBinFile function called `,
	);

	DialogService.show({
		model: 3,
		title: "FirmWare update availabe",
		desc: "FirmWare update availabe click Ok for download",
		but1Text: Globalstrings.cancel,
		but1Func: () => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "105",
				` downloadBinFile cancel is pressed `,
			);
		},
		but2Text: Globalstrings.Update,
		but2Func: () => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "106",
				` downloadBinFile Ok is pressed `,
			);
		},
	});

	//  Alert.alert("FirmWare update availabe", "FirmWare update availabe click Ok for download", [
	//   {
	//    text: Globalstrings.cancel,
	//    onPress: () => {
	//     saveConsole(
	//      LOG_TYPE[0],
	//      CONSOLE_MODE[6],
	//      MODULE_NUMBER[3] + "105",
	//      ` downloadBinFile cancel is pressed `
	//     );
	//    },
	//    style: "cancel",
	//   },
	//   {
	//    text: Globalstrings.Update,
	//    onPress: () => {
	//     saveConsole(
	//      LOG_TYPE[0],
	//      CONSOLE_MODE[6],
	//      MODULE_NUMBER[3] + "106",
	//      ` downloadBinFile Ok is pressed `
	//     );
	//    },
	//   },
	//  ]);
};

export const showSwfUpdateAlert = async (
	segmentNumber,
	deviceID,
	deviceIndex,
	deviceName,
	equalVersionUpdateFlag,
) => {
	try {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "107",
			` showSwfUpdateAlert function called ${JSON.stringify(
				segmentNumber,
				deviceID,
				deviceIndex,
				deviceName,
				equalVersionUpdateFlag,
			)} `,
		);

		returnDefults(false, "showSwfUpdateAlert");

		DialogService.show({
			model: 3,
			title: Globalstrings.formatString(Globalstrings.UpdateDeviceSoftware, deviceName),

			desc:
				Globalstrings.DeviceSoftwareDownloadedBySelectingYourDeviceSoftwareWillUpdateToTheNewVersionNote,

			but1Text: Globalstrings.cancel,
			but1Func: () => {
				binUpdateOnCancel(deviceIndex);
			},
			but2Text: Globalstrings.Update,
			but2Func: () => {
				start_OTA_Upload(segmentNumber, deviceID, deviceIndex, equalVersionUpdateFlag);
			},
		});
	} catch (error) {
		saveConsole(`Error in Firmware Update Popup: ${error}`);
	}
};

const binUpdateOnCancel = async (deviceIndex) => {
	OTA_Inprogress = false;
	EventEmitter.emit("otaState", deviceIndex, "NotUpdated");
	await setAsyncStorage(["OTA_Resume_status"], ["false"], "binUpdateOnCancel " + otaLog);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "108",
		` showSwfUpdateAlert Cancel Pressed`,
	);
};

//commented on 20-06-2023 and removed 2 socket for OTA

export const getTotSegmentNumber = () => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "109",
		` getTotSegmentNumber ${numberOfSegmentstoSend}`,
	);
	return numberOfSegmentstoSend;
};

export const getCurrSegmentNumber = () => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "110",
		` getCurrSegmentNumber ${sentSegmentNumber}`,
	);
	return sentSegmentNumber;
};

export const latest_OTAinProgressStatus = () => {
	return OTA_Inprogress;
};

const querryOTA_Status = async (serial_no, isAutoRetry) => {
	// Request OTA data from device
	const [All_Devices] = await Promise.all([getAllDeviceList()]);
	var selectedDevice = All_Devices?.findIndex(function (element) {
		return element?.serial_no == serial_no;
	});
	if (selectedDevice != -1) {
		currentUpdateIndex = selectedDevice;
		const retryDelay = (ms) => new Promise((res) => setTimeout(res, ms));
		let { frame, data, trancact } = await binary_download_data_msg_query();
		if (isAutoRetry) {
			queryTrancat = trancact;
		}
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "111",
			` querryOTA_Status query request sent to serial number ==>  ${JSON.stringify(
				frame,
				serial_no,
			)}`,
		);
		await retryDelay(5000);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "112",
			` after querry delay   ${new Date().getTime()}`,
		);

		sendMessage(frame, serial_no)
			.then((res) => {
				isQueryInitiated = true;
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "113",
					` querryOTA_Status querry sent success   ${JSON.stringify(res)}`,
				);
				EventEmitter.emit("otaState", currentUpdateIndex, "Inprogress");
			})
			.catch((err) => {
				EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "114",
					` querryOTA_Status querry Sent Failed   ${err}`,
				);
			});
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "115",
			` querryOTA_Status no device available `,
		);
	}
};

export const update_Inprogress = async (All_Devices, deviceIndex, serial_no) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "116",
		` update_Inprogress function called ${(JSON.stringify(All_Devices), deviceIndex)}`,
	);

	DialogService.show({
		model: 3,
		title: Globalstrings.SoftwareUpdateInProgressWithAnotherUser,

		desc: Globalstrings.formatString(
			Globalstrings.DoYouWantToReStartTheFirmwareUpdateNoteByClickingOKYourDeviceWillBeUpdatedFromStart,
			All_Devices[deviceIndex]?.name,
		),
		but1Text: Globalstrings.cancel,
		but1Func: () => {
			binUpdateOnCancel(deviceIndex);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[3] + "117",
				` update_Inprogress Cancel Pressed ${(JSON.stringify(All_Devices), deviceIndex)}`,
			);
		},
		but2Text: Globalstrings.Update,
		but2Func: () => {
			onpress_update_Inprogress(deviceIndex, serial_no);
		},
	});

	//  Alert.alert(
	//   Globalstrings.SoftwareUpdateInProgressWithAnotherUser,
	//   Globalstrings.formatString(
	//    Globalstrings.DoYouWantToReStartTheFirmwareUpdateNoteByClickingOKYourDeviceWillBeUpdatedFromStart,
	//    All_Devices[deviceIndex]?.name
	//   ),
	//   [
	//    {
	//     text: Globalstrings.cancel,
	//     onPress: () => {
	//      binUpdateOnCancel(deviceIndex);
	//      saveConsole(
	//       LOG_TYPE[0],
	//       CONSOLE_MODE[6],
	//       MODULE_NUMBER[3] + "117",
	//       ` update_Inprogress Cancel Pressed ${(JSON.stringify(All_Devices), deviceIndex)}`
	//      );
	//     },
	//     style: "cancel",
	//    },
	//    {
	//     text: Globalstrings.update,
	//     onPress: () => {
	//      onpress_update_Inprogress(deviceIndex, serial_no);
	//     },
	//    },
	//   ]
	//  );
};

const onpress_update_Inprogress = async (deviceIndex, serial_no) => {
	var LatestBuildNumber = await getAsyncStorage("LatestBuildNumber");
	const [All_Devices] = await Promise.all([getAllDeviceList()]);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "118",
		` onpress_update_Inprogress versionToBeUpdated local ==>  ${LatestBuildNumber}`,
	);
	var selectedDevice = All_Devices?.findIndex(function (element) {
		return element?.serial_no == serial_no;
	});
	if (selectedDevice != -1) {
		retrieve_binData(LatestBuildNumber)
			.then((binData) => {
				decoded_bin = binData;
				binLength = binData.length;
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "119",
					` onpress_update_Inprogress binLength 2 ==>  ${binLength}`,
				);
				frimwareUpdateFunc(binData.length, 1, deviceIndex, LatestBuildNumber);
			})
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "120",
					` onpress_update_Inprogress Error in bin file require ==>  ${err}`,
				);
				toastShow(Globalstrings.retryDownloadingTheFirmware);
				EventEmitter.emit("otaState", deviceIndex, "NotUpdated");
			});
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "121",
			` Bin_Download_Msg_Handler msg_id 37 case 2: no device available`,
		);
	}
};

const firmwareUpdatedSuccessfully = async () => {
	await removeAsyncStorage(["OTA_Resume_status"]);
};

const firmUpdateFailed = async () => {
	clearTimeout(noResp_from_device);
	const [All_Devices] = await Promise.all([getAllDeviceList()]);
	var selectedDevice = All_Devices?.findIndex(function (element) {
		return element?.serial_no == deviceID;
	});
	if (selectedDevice != -1) {
		currentUpdateIndex = selectedDevice;
		OTA_Inprogress = false;
		EventEmitter.emit("otaState", currentUpdateIndex, "NotUpdated");

		DialogService.show({
			model: 3,
			title: Globalstrings.UpdateDeviceSoftware,

			desc: Globalstrings.formatString(
				Globalstrings.DeviceSoftwareUpdateFailedPleaseTryAfterSomeTime,
				All_Devices[currentUpdateIndex]?.name,
			),

			but2Text: Globalstrings.ok,
			but2Func: async () => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[3] + "122",
					` firmUpdateFailed Ok Pressed`,
				);
			},
		});

		// Alert.alert(
		//  Globalstrings.UpdateDeviceSoftware,

		//  Globalstrings.formatString(
		//   Globalstrings.DeviceSoftwareUpdateFailedPleaseTryAfterSomeTime,
		//   All_Devices[currentUpdateIndex]?.name
		//  ),
		//  [
		//   {
		//    text: Globalstrings.ok,
		//    onPress: async () => {
		//     saveConsole(
		//      LOG_TYPE[0],
		//      CONSOLE_MODE[6],
		//      MODULE_NUMBER[3] + "122",
		//      ` firmUpdateFailed Ok Pressed`
		//     );
		//    },
		//    style: "Ok",
		//   },
		//  ]
		// );
	} else {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "123",
			` firmUpdateFailed no device available`,
		);
	}
};

// base64 to array buffer converter
// Use a lookup table to find the index.
const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

const lookup = typeof Uint8Array === "undefined" ? [] : new Uint8Array(256);
for (let i = 0; i < chars.length; i++) {
	lookup[chars.charCodeAt(i)] = i;
}

export const decode = async (base64) => {
	let bufferLength = base64.length * 0.75,
		len = base64.length,
		i,
		p = 0,
		encoded1,
		encoded2,
		encoded3,
		encoded4;

	if (base64[base64.length - 1] === "=") {
		bufferLength--;
		if (base64[base64.length - 2] === "=") {
			bufferLength--;
		}
	}

	const arraybuffer = new ArrayBuffer(bufferLength),
		bytes = new Uint8Array(arraybuffer);

	for (i = 0; i < len; i += 4) {
		encoded1 = lookup[base64.charCodeAt(i)];
		encoded2 = lookup[base64.charCodeAt(i + 1)];
		encoded3 = lookup[base64.charCodeAt(i + 2)];
		encoded4 = lookup[base64.charCodeAt(i + 3)];

		bytes[p++] = (encoded1 << 2) | (encoded2 >> 4);
		bytes[p++] = ((encoded2 & 15) << 4) | (encoded3 >> 2);
		bytes[p++] = ((encoded3 & 3) << 6) | (encoded4 & 63);
	}
	return bytes;
};

const returnDefults = (onProgressStatus, funcName) => {
	OTA_Inprogress = onProgressStatus;
	retryQuerryCount = 0;
	sentSegmentNumber = 0;
	lastnum = 0;
	resp_state = false;
	resp_wait = null;
	compPreviousSegment = null;
	singePacketCycleLog = "";
	packetSentLog = "";
	compPreviousFailedSegment = null;
	compPreviousQuerrySegment = null;
	isOTAInprogres = false;
	isManualUpdate = false;
	lastnumfor4k = 0;
	segmentSizefor4k;
	build_number;
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[3] + "124",
		` returnDefults ${JSON.stringify({
			OTA_Inprogress: OTA_Inprogress,
			retryQuerryCount: retryQuerryCount,
			sentSegmentNumber: sentSegmentNumber,
			lastnum: lastnum,
			resp_state: resp_state,
			resp_wait: resp_wait,
			compPreviousSegment: compPreviousSegment,
			singePacketCycleLog: singePacketCycleLog,
			compPreviousFailedSegment: compPreviousFailedSegment,
			compPreviousQuerrySegment: compPreviousQuerrySegment,
			isOTAInprogres: isOTAInprogres,
			isManualUpdate: isManualUpdate,
			lastnumfor4k: lastnumfor4k,
			segmentSizefor4k: segmentSizefor4k,
			segmentSizefor4k: segmentSizefor4k,
			build_number: build_number,
		})}`,
	);
};
