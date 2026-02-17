import {
	encryptFrameData,
	sendMessage,
} from "../Pairing_Communication_Module/messageSender/messageSender";
import { saveConsole } from "../applicationLog/console";
import { server_cert_file_encode } from "../commonFunctions/functionJson";
import ConnectionHandler from "../Pairing_Communication_Module/Communication_Module/establish_Communication";
import {
	BLE,
	WiFi_MTU_SIZE,
} from "../Pairing_Communication_Module/config/communicationConfig";
import { getDeviceMTU } from "../Pairing_Communication_Module/config/bleConfiguration";
import {
	getAllDeviceList,
	getConnection_SecurityStatus,
	getSerialNoMacAdd,
	getUserDetails,
} from "../pojoFile/common_pojo";
import { BLESECURITY } from "../../constants";
import { BLEWriteMessages } from "../Pairing_Communication_Module/messageSender/bleMessageSender";
// import { sendThroughLocalSockets } from "../../communication/Socket/Socket";
import { retrieve_certFile, store_certFile } from "./certCacheStorage";
import { fetchServerCert } from "../api/auth/http_api";
import { binToByteArray } from "./binToByteArrayConversion";
import { BLE_MTU_DEVIATION } from "../Pairing_Communication_Module/config/bleConfiguration";
import { APP_CONFIG } from "../../constants";
import { sendThroughLocalSockets } from "../Pairing_Communication_Module/Communication_Module/tcpSocket/Socket";
import { store } from "../../Redux_Architecture/store";

// cert type CAcert = 00, clientCert == 01, clientKey = 10.
const certLog = "certLog";
const segmentSize = 4096;
const wrt_opt = 1;
const wrt_time = 5;
let app_id;
var certTypeInt = 0;
let lastnumfor4k = 0;
let segmentSizefor4k;
let noOfPacketsfor4k;
let srv_typ;
let srv_vrs;
let cert_vrs;
let latest_cert_vrs;
// ************* querry after connectivity *************
// let queryData = {
//     setorquery: 0,
//     message: "serverCertFile",
// };

export const retriveRequestedCertFile = async (
	certType,
	device_Id,
	selectedDevice,
	latestCertVersionDetails,
	invalid_cert_received_count,
	All_Devices,
	userDetails
) => {
	await saveConsole(certLog + ":1 retriveRequestedCertFile certType", certType, device_Id);
	retrieve_certFile(certType)
		.then((requestedCert) => {
			saveConsole(
				certLog + ":2 retriveRequestedCertFile file retrieved successfully",
				requestedCert
			);
			CERT_send_message(
				device_Id,
				requestedCert,
				certType,
				userDetails,
				All_Devices,
				selectedDevice
			);
		})
		.catch((err) => {
			saveConsole(
				certLog +
					":3 retriveRequestedCertFile Error in retrieve_certFile " +
					certType +
					"_" +
					userDetails?.cert_vrs +
					" ==>  ",
				err
			);
			if (invalid_cert_received_count < 3 && certType != 3) {
				downloadAllCert(device_Id, selectedDevice, All_Devices, latestCertVersionDetails);
			} else {
				saveConsole(
					certLog + ":4 server_Cert_Resp_Handler maximum invalid cert count reached.",
					invalid_cert_received_count < 3,
					invalid_cert_received_count
				);
			}
		});
};

export const certUpdateRequest = async (device_Id, selectedDevice) => {
	const [userDetails, All_Devices] = await Promise.all([getUserDetails(), getAllDeviceList()]);
	srv_typ = APP_CONFIG?.srv_typ;
	srv_vrs = userDetails.srv_vrs;
	cert_vrs = userDetails.cert_vrs;
	latest_cert_vrs = userDetails.latest_cert_vrs;
	saveConsole(certLog + ":1 certUpdateRequest params ==> ", {
		device_Id,
		selectedDevice,
		userDetails,
		All_Devices,
	});

	let localConnection =
		store.getState().Connection_type_status.connection_type[device_Id]?.localConnection;
	if (localConnection == true) {
		// app_id = All_Devices[selectedDevice]?.app_id;
		let data = {
			setorquery: 1,
			message: "serverCertFile",
			file_len: 0,
			cert_type: 0,
			wrt_opt: 1,
			wrt_time: 5,
			app_id: All_Devices[selectedDevice]?.app_id,
			srv_typ: APP_CONFIG?.srv_typ,
			srv_vrs: All_Devices[selectedDevice]?.srv_vrs,
			cert_vrs: All_Devices[selectedDevice]?.latest_cert_vrs,
			cert_file: 0,
		};
		saveConsole("certUpdateRequest data before frame", data);
		let { frame } = await server_cert_file_encode(data);
		saveConsole(certLog + ":2 certUpdateRequest frame ==> ", { frame });
		sendMessage(frame, device_Id)
			.then((res) => {
				saveConsole(certLog + ":3 certUpdateRequest msg_id 34 sent => ", data, frame);
			})
			.catch((err) => {
				saveConsole(certLog + ":4 certUpdateRequest msg_id 34 send Failed", err);
			});
	} else {
		saveConsole(
			certLog + ":5 certUpdateRequest msg_id 34 not sent due to connectivity lost",
			localConnection,
			"",
			""
		);
	}
};

export const CERT_send_message = async (
	deviceID,
	decodedCERT,
	certType,
	userDetails,
	All_Devices,
	selectedDevice
) => {
	saveConsole(certLog + ":1 CERT_send_message params ==> ", [deviceID, certType + 1], "", "");
	let connection_type = ConnectionHandler.connectionStatus.get(deviceID);
	segmentSizefor4k =
		connection_type == BLE ? getDeviceMTU(deviceID) - BLE_MTU_DEVIATION : WiFi_MTU_SIZE;
	noOfPacketsfor4k = Math.floor(segmentSize / segmentSizefor4k + 1);
	let data = {
		setorquery: 1,
		message: "serverCertFile",
		file_len: decodedCERT.length,
		cert_type: certType + 1,
		wrt_opt: wrt_opt,
		wrt_time: wrt_time,
		app_id: All_Devices[selectedDevice].app_id,
		srv_typ: APP_CONFIG?.srv_typ,
		srv_vrs: All_Devices[selectedDevice].srv_vrs,
		cert_vrs: All_Devices[selectedDevice].latest_cert_vrs,
		cert_file: decodedCERT,
	};
	saveConsole("CERT_send_message data before frame", data);
	let { frame } = await server_cert_file_encode(data, 0);
	// **********************SECURITY CHANGES**************************/
	var securityState = getConnection_SecurityStatus(deviceID);
	if (BLESECURITY && connection_type == BLE && securityState) {
		frame = await encryptFrameData(frame, false, deviceID);
	}
	saveConsole(certLog + ":2.0 OTA_send_message frame before encrypt ==>", frame);
	/**********************SECURITY CHANGES**************************/
	multiPacket_SendMessage(frame, deviceID)
		.then(
			(res) => {
				saveConsole(certLog + ":3 multiPacket_SendMessage Sent ", res);
			},
			async (error) => {
				saveConsole(certLog + ":4 multiPacket_SendMessage Sent Failed ", error);
			}
		)
		.catch(async (err) => {
			saveConsole(certLog + ":5 multiPacket_SendMessage Sent Failed ", err);
		});
};

const multiPacket_SendMessage = async (frameData, deviceID) => {
	return new Promise(async (resolve, reject) => {
		let mac_address = await getSerialNoMacAdd(deviceID);
		lastnumfor4k = 0;
		let retryCount = 0;
		let retryTimeout;
		let connection_type = ConnectionHandler.connectionStatus.get(deviceID);
		saveConsole("connection_type == BLE ", connection_type == BLE);
		const retryDelay = (ms) => new Promise((res) => setTimeout(res, ms));
		for (let i = 1; i <= noOfPacketsfor4k; i++) {
			let chunkDatafor4k = frameData.slice(
				lastnumfor4k,
				(lastnumfor4k = lastnumfor4k + segmentSizefor4k)
			);
			try {
				if (chunkDatafor4k.length > 0) {
					connection_type == BLE
						? await BLEWrite(mac_address, deviceID, chunkDatafor4k)
						: await WiFiWrite(chunkDatafor4k, deviceID);
				}
			} catch (e) {
				saveConsole(
					certLog +
						":1 multiPacket_SendMessage catch || Retry count in catch after write failure ==> ",
					retryCount,
					retryCount <= 2
				);
				saveConsole(
					certLog + ":2 multiPacket_SendMessage catch || exception in multiPacket_SendMessage",
					e
				);
				if (retryCount <= 2) {
					i = i - 1;
					lastnumfor4k = lastnumfor4k - segmentSizefor4k;
					retryCount = retryCount + 1;
					await retryDelay(500);
				} else {
					saveConsole(
						certLog +
							":3 multiPacket_SendMessage else retryCount <= 2 CERT write retry failed for 3 times || retry count set to 0 and for loop ended"
					);
					saveConsole(
						certLog + ":4 multiPacket_SendMessage else retryCount <= 2 timeout id",
						retryTimeout
					);
					clearTimeout(retryTimeout);
				}
				saveConsole(
					certLog + ":5 multiPacket_SendMessage catch || retry timeout called",
					retryTimeout
				);
				if (retryCount == 3) {
					saveConsole(certLog + ":6 multiPacket_SendMessage catch || retrying last time");
					retryCount = 0;
					reject();
					break;
				}
			}
		}
		resolve(true);
	});
};

const BLEWrite = async (mac_address, deviceID, chunkDatafor4k) => {
	return new Promise(async (resolve, reject) => {
		try {
			saveConsole(certLog + ":1 BLEWrite", mac_address, chunkDatafor4k);
			BLEWriteMessages(deviceID, mac_address, chunkDatafor4k, true)
				.then(
					(res) => {
						resolve(true);
					},
					async (error) => {
						saveConsole(certLog + ":2 BLE write failure", "", "", "");
						reject(error);
					}
				)
				.catch(async (err) => {
					saveConsole(certLog + ":3 BLE write failure", "", "", "");
					reject(err);
				});
		} catch (e) {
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
						saveConsole("Sent frame, serial_no ", frame, serial_no);
						resolve(true);
					},
					(error) => {
						saveConsole(certLog + ":1 WiFiWrite failure 1", "", "", "");
						reject(error);
					}
				)
				.catch((err) => {
					saveConsole(certLog + ":2 WiFiWrite failure 2", "", "", "");
					reject(err);
				});
		} catch (e) {
			saveConsole(certLog + ":3 WiFiWrite catch", e);
			reject(e);
		}
	});
};

export const downloadAllCert = async (
	device_ID,
	selectedDevice,
	All_Devices,
	latestCertVersionDetails
) => {
	saveConsole(certLog + ":1 downloadAllCert func called ==>", {
		device_ID,
		selectedDevice,
		All_Devices,
		latestCertVersionDetails,
	});
	fetchServerCert(certTypeInt + "?Cert_ver=" + latestCertVersionDetails?.latest_cert_vrs)
		.then(
			async (resp) => {
				saveConsole(
					certLog + ":2 downloadAllCert fetchServerCert resp || cert type ==> ",
					certTypeInt,
					"cert ==>",
					resp
				);
				if (resp?.length != 0) {
					let decodedBinData = await binToByteArray(resp);
					store_certFile(decodedBinData, certTypeInt)
						.then(async (res) => {
							saveConsole(
								certLog + ":3 downloadAllCert fetchServerCert store_certFile success ==> ",
								certTypeInt,
								"",
								""
							);
							certTypeInt = certTypeInt + 1;
							if (certTypeInt <= 2) {
								saveConsole(certLog + ":4 If block ", certTypeInt);
								downloadAllCert(device_ID, selectedDevice, All_Devices, latestCertVersionDetails);
							} else {
								saveConsole(certLog + ":5 downloadAllCert else block", "", "", "");
								certTypeInt = 0;
								certUpdateRequest(device_ID, selectedDevice, All_Devices);
								return null;
							}
						})
						.catch((err) => {
							saveConsole(certLog + ":6 downloadAllCert retriveBinData err ==> ", err);
						});
				} else {
					saveConsole(certLog + ":7 downloadAllCert resp.length is 0 ==> ", resp?.length);
				}
			},
			(err) => {
				saveConsole(certLog + ":8 downloadAllCert err in cert file download err ==> ", err);
			}
		)
		.catch((e) => {
			saveConsole(certLog + ":9 downloadAllCert e in cert file download err ==> ", e);
		});
};
