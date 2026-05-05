import { Platform } from "react-native";
import EventEmitter from "react-native-eventemitter";
import Ble_Manager from "react-native-ble-manager";
import { Buffer } from "buffer";
// import TcpSocket from "react-native-tcp-socket";
// import { NativeModules } from "react-native"
import TcpSockets from "../../TCP_Socket_Config/src/index";
import {
	exitMode,
	factorydefault,
	getAllDeviceList,
	panel_info_query,
	routercredential,
	serverProvisioning,
} from "@packages/shared";
import { toastShow } from "../../screenComponents/All_toast";
import {
	getTransaction,
	setConnectionSuccess,
	setRouterIp,
	setSecurity_context,
	getSecurity_context,
	setExitApp,
} from "@packages/shared";
import { saveConsole } from "@packages/shared";
import { encryptFrameData } from "../messageSender/messageSender";
import { wrapperCreateSocket } from "../Worker_module/Socket_manager";
import {
	messageStore,
	initilizeMessageStore,
} from "../../encode_decode_Module/decode/checkFrame";
import {
	ROUTER,
	WIFI,
	BLE,
	MESSAGE_RETRY_TIME,
	MESSAGE_ACK_WAIT_TIME,
} from "../config/pairingConfig";
import { BLESECURITY, ISUNIFIED, PRODUCT_TYPE } from "../../../constants";
import { securityAuthentication } from "../../BluetoothSecurity/security";
import { BLEWriteMessage } from "../Worker_module/Bluetooth_manager";
import { IINVSYS_PRODUCTS } from "../../Product_List/Iinvsys_Products";
import Globalstrings from "../../Localisation/Localisation";
import LocalStrings from "../../../config/localization";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
	THREE_PHASE,
} from "../../commonConfiguration/commonConstants";
import { panel_encode } from "../../encode_decode_Module/encode/encodeMessageFunction";

// const { TcpSockets } = NativeModules;
const infoLog = "[info] ";
const errorLog = "[err ] ";
const warnLog = "[warn ] ";
var currentSSID = "";
var currentPassword = "";
var withorwithoutrouter = false;
const js = "localSocket.js";
var currentDataTransferMode = "";
export var clientInstance = "";
var nextMessageIdTosend = "";
var bleDeviceId = "";
var allsockets = [];
var numberOfClient = 0;
var server;
var serverSocketInstance;
var allowClient = false;
var allowMessageToDevice = false;
var associative_devices = [];
let device_ip = "";
export const updateAllowClient = (value) => {
	allowClient = value;
};
export const updateAllowMessageToDevice = (value) => {
	allowMessageToDevice = value;
	setExitApp(value);

	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 162,
		"PRE CONDITION: ENABLING THE MESSAGE TRANSFER STATE UPDATE " + allowMessageToDevice,
	);
};
export const CreateTcp_WifiConnection = (ipAddress, ssid, password, isRouter) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 125,
		"DEVICE IP: " +
			ipAddress +
			" SSID " +
			ssid +
			" PASSWORD " +
			password +
			" ROUTER AVAILABILITY " +
			isRouter,
	);
	initilizeMessageStore("PAIRING");
	if (isRouter) {
		currentSSID = ssid;
		currentPassword = password;
		withorwithoutrouter = true;
	} else {
		withorwithoutrouter = false;
	}
	wrapperCreateSocket(ipAddress, 30000)
		.then(
			async (client) => {
				if (allowClient) {
					currentDataTransferMode = WIFI;
					clientInstance = client;
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 126,
						"CLIENT SOCKET CREATED SUCCESSFULLY " + ipAddress,
					);
					let frame = await factorydefault();

					messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
					nextMessageIdTosend = 1;
					manageSocket(client);
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 127,
						"CLOSING SOCKET DUE TO USER EXITED THE PAIRING " + allowClient,
					);
					client.destroy();
				}
			},
			(err) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 128,
					"ERROR CREATING CLIENT SOCKET " + ipAddress + " ERROR " + err,
				);
				EventEmitter.emit("pairingFail", true);
			},
		)
		.catch((error) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 129,
				"ERROR CREATING CLIENT SOCKET " + ipAddress + " ERROR " + error,
			);
			EventEmitter.emit("pairingFail", true);
		});
};

const manageSocket = (client) => {
	client.on("data", async (rawData) => {
		var data = toArrayBuffer(rawData);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[3],
			MODULE_NUMBER.pairing + 130,
			"DATA RECIEVED FROM CLIENT SOCKET " + JSON.stringify(data),
		);
		var arrayOfJsonData = await messageStore(data, "PAIRING", "SOCKET", true);
		for (let i = 0; i < arrayOfJsonData.length; i++) {
			pairingActions(arrayOfJsonData[i], WIFI);
		}
	});
	client.on("error", (e) => {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 163,
			"ERROR IN CLIENT SOCKET " + e,
		);
		if (e != "socket is closed") {
			EventEmitter.emit("pairingFail", true);
		}
	});
	client.on("close", (e) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 163,
			"SOCKET CLOSED " + e,
		);
	});
};
function toArrayBuffer(buf) {
	var ab = new ArrayBuffer(buf.length);
	var view = new Uint8Array(ab);
	for (let i = 0; i < buf.length; ++i) {
		view[i] = buf[i];
	}
	return view;
}

const pairingActions = async (jsonData, InterFace) => {
	for (let i = 0; i < jsonData.length; i++) {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[3],
			MODULE_NUMBER.pairing + 131,
			"PAIRING RECV MESSAGES" +
				"TRANS_ID " +
				jsonData[i]?.transactionbit +
				"INTERFACE " +
				InterFace +
				"DATA " +
				jsonData[i]?.data
				? jsonData[i]?.data
				: {},
		);
		switch (jsonData[i].id) {
			case -1:
				let previous_Transaction_number = getTransaction();
				if (previous_Transaction_number == jsonData[i].transactionbit) {
					clearMessageSendLoop();
					if (nextMessageIdTosend === -1) {
						EventEmitter.emit(
							"pairingSuccessful",
							withorwithoutrouter && currentDataTransferMode != ROUTER,
							device_ip,
						);
						await paringSuccessfullevents();
						//refresh all variable
						refresh();
					} else {
						let frameToSend = await messageSendDecider(nextMessageIdTosend);
						if (allowMessageToDevice) {
							messageSendLoop(frameToSend, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
						} else {
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.PAIRING,
								MODULE_NUMBER.pairing + 133,
								"FRAME PREPARED TO SEND TO DEVICE " +
									frameToSend +
									" MESSAGE ID TO SEND " +
									nextMessageIdTosend +
									" ALLOWED MESSAGE TO SEND" +
									allowMessageToDevice,
							);
						}
					}
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 135,
						"TRANSACTION NUMBER MISMATCH " +
							previous_Transaction_number +
							" RECIEVED TRANSCATION NUMBER " +
							jsonData[i].transactionbit,
					);
				}
				break;
			case 39:
				if (jsonData[i].data?.handshake_status == 0) {
					clearMessageSendLoop();
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 136,
						"SECURITY HANDSHAKE SUCCESS IN BLE",
					);
					let getrandom_Data = getSecurity_context();
					getrandom_Data.default.security_status = true;
					setSecurity_context(getrandom_Data);
					let frame = await factorydefault();
					messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
					nextMessageIdTosend = 1;
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 137,
						"ERROR HANDSHAKE FAILURE IN BLE",
					);
				}
				break;

			/**
				 * case 11:
			clearMessageSendLoop();
			if (
				(PRODUCT_TYPE == jsonData[i]?.data?.hardware_type && withorwithoutrouter) ||
				THREE_PHASE == jsonData[i]?.data?.hardware_type
			) {
				let deviceAvailability = await associative_devices?.findIndex(
					(asso_device) => asso_device.serial_no == jsonData[i].data.serial_no,
				);
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 138,
					" IS DEVICE ALREADY PAIRED " + deviceAvailability,
				);
				if (!jsonData[i]?.data?.full_status) {
					if (deviceAvailability == -1) {
						let frame =
							withorwithoutrouter || THREE_PHASE == jsonData[i]?.data?.hardware_type
								? await serverProvisioning()
								: await exitMode();
						// nextMessageIdTosend = (withorwithoutrouter && currentDataTransferMode != ROUTER) ? 0 : -1
						if (withorwithoutrouter || THREE_PHASE == jsonData[i]?.data?.hardware_type) {
							if (currentDataTransferMode == ROUTER) {
								nextMessageIdTosend = 9;
							} else {
								nextMessageIdTosend = 0;
							}
						} else {
							EventEmitter.emit("exitAlertCrt", { state: "lock" });
							nextMessageIdTosend = -1;
						}
						messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
					} else {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 138,
							"THIS DEVICE ALREADY PAIRED ",
						);
						EventEmitter.emit("pairingFail", true);
						toastShow(Globalstrings.ThisDeviceIsAlreadyPairedWithYourMobile);
					}
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 139,
						"USER LIMIT REACHED, CANT PAIR ",
					);
					toastShow(Globalstrings.cantPairUserLimitReached);
					EventEmitter.emit("pairingFail", true);
				}
			} else {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 140,
					"INVALID PRODUCT TYPE IN PAIRING " + JSON.stringify(jsonData[i].data),
				);
				EventEmitter.emit("pairingFail", true);
				toastShow(Globalstrings.cantproceedwithoutrouter);
				// toastShow(
				// 	LocalStrings.formatString(
				// 		LocalStrings.smConfigPoductTypeMismatch,
				// 		IINVSYS_PRODUCTS[jsonData[i]?.data?.hardware_type]
				// 	)
				// );
			}
			break; 

				 */
			case 11:
				clearMessageSendLoop();
				if (withorwithoutrouter || THREE_PHASE == jsonData[i]?.data?.hardware_type) {
					const getAllDevice = getAllDeviceList() || [];
					let deviceAvailability = getAllDevice?.findIndex(
						(asso_device) => asso_device.serial_no == jsonData[i].data.serial_no,
					);
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 138,
						" IS DEVICE ALREADY PAIRED " + deviceAvailability,
					);
					if (!jsonData[i]?.data?.full_status) {
						if (deviceAvailability == -1) {
							// let frame;
							// if (ISUNIFIED) {
							// 	({ frame } = await panel_info_query());
							// } else
							let frame =
								withorwithoutrouter || THREE_PHASE == jsonData[i]?.data?.hardware_type
									? await serverProvisioning()
									: await exitMode();
							// 	if (withorwithoutrouter) {
							// 	frame = await serverProvisioning();
							// } else {
							// 	frame = await exitMode();
							// }
							if (ISUNIFIED) {
								nextMessageIdTosend = 72;
							} else {
								if (withorwithoutrouter || THREE_PHASE == jsonData[i]?.data?.hardware_type) {
									if (currentDataTransferMode == ROUTER) {
										nextMessageIdTosend = 9;
									} else {
										nextMessageIdTosend = 0;
									}
								} else {
									EventEmitter.emit("exitAlertCrt", { state: "lock" });
									nextMessageIdTosend = -1;
								}
							}
							console.log("query 72 frame.........", frame);
							messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
						} else {
							saveConsole(
								LOG_TYPE[2],
								CONSOLE_MODE.PAIRING,
								MODULE_NUMBER.pairing + 138,
								"THIS DEVICE ALREADY PAIRED ",
							);
							EventEmitter.emit("pairingFail", true);
							toastShow(Globalstrings.ThisDeviceIsAlreadyPairedWithYourMobile);
						}
					} else {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 139,
							"USER LIMIT REACHED, CANT PAIR ",
						);
						toastShow(Globalstrings.cantPairUserLimitReached);
						EventEmitter.emit("pairingFail", true);
					}
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 140,
						"INVALID PRODUCT TYPE IN PAIRING " + JSON.stringify(jsonData[i].data),
					);
					EventEmitter.emit("pairingFail", true);
					toastShow(Globalstrings.cantproceedwithoutrouter);
				}
				// } else {
				// 	saveConsole(
				// 		LOG_TYPE[2],
				// 		CONSOLE_MODE.PAIRING,
				// 		MODULE_NUMBER.pairing + 140,
				// 		"INVALID PRODUCT TYPE IN PAIRING " + JSON.stringify(jsonData[i].data),
				// 	);
				// 	EventEmitter.emit("pairingFail", true);
				// 	toastShow(
				// 		LocalStrings.formatString(
				// 			LocalStrings.smConfigPoductTypeMismatch,
				// 			IINVSYS_PRODUCTS[jsonData[i]?.data?.hardware_type],
				// 		),
				// 	);
				// }
				break;
			case 72:
				clearMessageSendLoop();

				let frame = withorwithoutrouter ? await serverProvisioning() : await exitMode();
				if (withorwithoutrouter) {
					if (currentDataTransferMode == ROUTER) {
						nextMessageIdTosend = 9;
					} else {
						nextMessageIdTosend = 0;
					}
				} else {
					EventEmitter.emit("exitAlertCrt", { state: "lock" });
					nextMessageIdTosend = -1;
				}
				messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);

				break;
			default:
				saveConsole(
					LOG_TYPE[3],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 141,
					"INVALID MESSAGE ID IN PAIRING " + jsonData[i].id,
				);
				break;
		}
	}
};

const sendMessageToDevice = async (frame, securityContext) => {
	let previous_Transaction_number = getTransaction();
	saveConsole(
		LOG_TYPE[3],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 142,
		"PAIRING MESSAGE TO SEND" +
			"FRAME " +
			JSON.stringify(frame) +
			" TRANS_ID " +
			previous_Transaction_number +
			" INTERFACE " +
			currentDataTransferMode,
	);
	if (currentDataTransferMode == WIFI) {
		let actualDataTosend = Buffer.from(frame);
		try {
			let writeStatus = clientInstance?.write(actualDataTosend, "utf8", (err) => {
				if (err) {
					saveConsole(
						LOG_TYPE[3],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 143,
						"WRITE ERROR IN CLIENT AP" + err + " ACTUALDATATOSEND " + actualDataTosend,
					);
				}
			});
		} catch (error) {
			saveConsole(
				LOG_TYPE[3],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 145,
				"WRITE ERROR IN SOCKET AP " + error,
			);
		}
	}
	if (currentDataTransferMode == BLE) {
		let encryptframe = securityContext ? await encryptFrameData(frame, true) : frame;
		if (securityContext) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 146,
				"ENCRYPTED FRAME IN BLE " + encryptframe,
			);
		}
		BLEWriteMessage(encryptframe, bleDeviceId);
	}
	if (currentDataTransferMode == ROUTER) {
		let actualDataTosend = Buffer.from(frame);
		try {
			let writeStatus = serverSocketInstance?.write(actualDataTosend, "utf8", (err) => {
				if (err) {
					saveConsole(
						LOG_TYPE[3],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 147,
						"WRITE ERROR IN SMART CONFIG SERVER SOCKET " + err + " FRAME " + actualDataTosend,
					);
				}
			});
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 148,
				"SERVER SOCKET WRITE STATUS " + writeStatus,
			);
		} catch (error) {
			saveConsole(
				LOG_TYPE[3],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 149,
				"ERROR IN SMART CONFIG SERVER SOCKET " + error,
			);
		}
	}
};

const messageSendDecider = async (messageId) => {
	let frame;
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 150,
		"SEND MSG_ID " + messageId,
	);
	switch (messageId) {
		// case 2:
		//     frame = await BLEProvisioning()
		//     withorwithoutrouter? nextMessageIdTosend = 3 : nextMessageIdTosend = 5
		//     break;
		case 0:
			frame = await routercredential(currentSSID, currentPassword);
			nextMessageIdTosend = 9;
			break;
		// case 3:
		//     frame = await serverProvisioning();
		//     nextMessageIdTosend = 0
		//     break
		// case 4:
		//     frame = await Mdns()
		//     currentDataTransferMode == ROUTER? nextMessageIdTosend = 5 : nextMessageIdTosend = 6
		//     break
		// case 5:
		//     let wifi_AP_STA_mode
		//     let wifi_ap_mode
		//     frame = withorwithoutrouter? await connectivityPriority((wifi_ap_mode = 0),(wifi_AP_STA_mode = 1)):
		//     await connectivityPriority((wifi_ap_mode = 1),(wifi_AP_STA_mode = 0));
		//     //lock the back button

		//     EventEmitter.emit("exitAlertCrt", {state: "lock"})
		//     nextMessageIdTosend = 9
		//     break
		// case 6:
		//     frame = await routercredential(currentSSID, currentPassword)
		//     nextMessageIdTosend = 5
		//     break
		case 9:
			EventEmitter.emit("exitAlertCrt", { state: "lock" });
			frame = await exitMode();
			nextMessageIdTosend = -1;
			break;

		default:
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 150,
				"INVALID MESSAGE ID SEND MSG_ID " + messageId,
			);
			break;
	}
	return frame;
};

const paringSuccessfullevents = async () => {
	try {
		if (currentDataTransferMode == WIFI) {
			clientInstance?.localPort
				? clientInstance?.destroy()
				: saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 164,
						"NO CLIENT IN WIFI PAIRING SUCCESSFUL EVENT ",
				  );
		}
		if (currentDataTransferMode == BLE) {
		}
		if (currentDataTransferMode == ROUTER) {
			serverSocketInstance?.localPort
				? serverSocketInstance?.destroy()
				: saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 165,
						"NO CLIENT IN SMARTCONFIG PAIRING SUCCESSFUL EVENT ",
				  );
		}
	} catch (error) {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 151,
			"ERROR IN PAIRING SUCCESSFULL EVENT" + error,
		);
	}
};

const refresh = () => {
	nextMessageIdTosend = "";
	currentDataTransferMode = "";
	clientInstance = "";
	serverSocketInstance = "";
	currentSSID = "";
	currentPassword = "";
	bleDeviceId = "";
	associative_devices = [];
	device_ip = "";
};

export const sendBLEPairingMessages = async (deviceId, ssid, password, isRouter) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 122,
		"PRIOR BLE DETAILS" +
			"BLE MAC: " +
			deviceId +
			" SSID " +
			ssid +
			" PASSWORD " +
			password +
			" ISROUTER " +
			isRouter,
	);
	initilizeMessageStore("PAIRING");
	currentDataTransferMode = BLE;
	bleDeviceId = deviceId;
	if (isRouter) {
		currentSSID = ssid;
		currentPassword = password;
		withorwithoutrouter = true;
	} else {
		withorwithoutrouter = false;
	}
	let frame;
	BLESECURITY
		? ((frame = await securityAuthentication(true)), (nextMessageIdTosend = 39))
		: ((frame = await factorydefault()), (nextMessageIdTosend = 1));

	messageSendLoop(frame, false, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
};

export const handleUpdateCharacteristicValue = async (data) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[0],
		MODULE_NUMBER.pairing + 152,
		"RECV MESSAGE IN BLE " + JSON.stringify(data.value),
	);
	var arrayOfJsonData = await messageStore(data.value, "PAIRING", "BLE", true);
	console.log("aprray of jsssssssss", arrayOfJsonData);
	for (let i = 0; i < arrayOfJsonData.length; i++) {
		pairingActions(arrayOfJsonData[i], BLE);
	}
};
//SMART CONFIG SERVER SOCKET STARTING INTIALLY.....
export const serverSocket = async (ipAddress, serverPort) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 153,
		"CREATE SERVER SOCKET ON " + ipAddress + " PORT " + serverPort,
	);
	server = TcpSockets.createServer(async (socket) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 154,
			"SMART CONFIG SERVER SOCKET CREATED SUCCESSFULLY  " + socket,
		);
		device_ip = socket.remoteAddress;
		allsockets.push(socket);
		if (!numberOfClient) {
			numberOfClient = 1;
			EventEmitter.emit("pairingProcess", ROUTER);
			setRouterIp(socket.remoteAddress);
			setConnectionSuccess(true);
			initilizeMessageStore("PAIRING");

			serverSocketInstance = socket;
		}
	});
	server.listen(
		{
			port: serverPort,
			host: ipAddress,
		},
		(listen) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 155,
				"SMART CONFIG SERVER SOCKET LISTENING ON " +
					ipAddress +
					" PORT " +
					serverPort +
					" LISTENING STATUS " +
					listen,
			);
		},
	);
	server.listenerCount((listen) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 156,
			" SMART CONFIG SERVER SOCKET LISTENING STATUS " + listen,
		);
	});
	server.on("close", () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 157,
			"SMART CONFIG SERVER SOCKET CLOSED ",
		);
		// EventEmitter.emit("pairingFail", true);
		numberOfClient = 0;
	});
};
export const closeServerSocket = async () => {
	if (server?.listening) {
		var a = server.getConnections((err, con) => {});
		allsockets.forEach(async (sock) => {
			if (sock?.localPort) {
				sock.destroy();
			}
		});
		try {
			let status = await server.close();
		} catch (e) {}
	} else {
	}
};
export var messageTimeout;
const messageSendLoop = (frame, securityContext, retryTime, delayInMs) => {
	let tries = 0;
	sendMessageToDevice(frame, securityContext);
	messageTimeout = setInterval(() => {
		if (++tries == retryTime) {
			clearMessageSendLoop();
			saveConsole(
				LOG_TYPE[3],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 123,
				"PAIRING FAILED DUE TO DEVICE DIDN'T RESPONSE" + `FRAME ${frame} SEND ${tries} TIMES`,
			);

			EventEmitter.emit("exitAlertCrt", { state: "unlock" });
			EventEmitter.emit("pairingFail", true);
		} else {
			saveConsole(
				LOG_TYPE[3],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 124,
				`PAIRING FRAME ${frame} SEND ${tries} TIMES`,
			);
			sendMessageToDevice(frame, securityContext);
		}
	}, delayInMs);
};

const clearMessageSendLoop = () => {
	if (messageTimeout) {
		clearInterval(messageTimeout);
	}
};

export const serverSocketManager = async () => {
	currentDataTransferMode = ROUTER;
	withorwithoutrouter = true;
	let frame = await factorydefault();
	messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
	nextMessageIdTosend = 1;
	serverSocketInstance.on("data", async (rawData) => {
		var data = toArrayBuffer(rawData);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[3],
			MODULE_NUMBER.pairing + 158,
			"RECV DATA FROM SMART CONFIG SERVER SOCKET " + JSON.stringify(data),
		);
		var arrayOfJsonData = await messageStore(data, "PAIRING", "SOCKET", true);
		for (let i = 0; i < arrayOfJsonData.length; i++) {
			pairingActions(arrayOfJsonData[i], ROUTER);
		}
	});
	serverSocketInstance.on("close", () => {
		numberOfClient = 0;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 159,
			"SMART CONFIG SERVER SOCKET CLOSED ",
		);
		var index = allsockets?.findIndex((soc) => {
			return soc.remotePort == serverSocketInstance.remotePort;
		});
		if (index != -1) {
			allsockets.splice(index, 1);
		}
	});
	serverSocketInstance.on("error", (error) => {
		saveConsole(
			LOG_TYPE[3],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 160,
			"SMART CONFIG SERVER SOCKET ERROR " + error,
		);
		numberOfClient = 0;
		var index = allsockets?.findIndex((soc) => {
			return soc.remotePort == serverSocketInstance.remotePort;
		});
		if (index != -1) {
			allsockets.splice(index, 1);
		}
	});
};

export const updateAssociateDeviceInPairing = (assoDevice = []) => {
	associative_devices = assoDevice;
};
