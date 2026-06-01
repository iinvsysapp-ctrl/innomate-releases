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
	getTransaction,
	setConnectionSuccess,
	setRouterIp,
	setSecurity_context,
	getSecurity_context,
	setExitApp,
	initilizeMessageStore,
	messageStore,
	log,
} from "@packages/shared";
import { toastShow } from "../../screenComponents/All_toast";
import { encryptFrameData } from "../messageSender/messageSender";
import { wrapperCreateSocket } from "../Worker_module/Socket_manager";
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
import { THREE_PHASE } from "../../commonConfiguration/commonConstants";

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

	log.sys("PRE CONDITION: ENABLING THE MESSAGE TRANSFER STATE UPDATE", allowMessageToDevice);
};
export const CreateTcp_WifiConnection = (ipAddress, ssid, password, isRouter) => {
	log.sys("DEVICE IP: SSID PASSWORD ROUTER AVAILABILITY", {
		ipAddress,
		ssid,
		password,
		isRouter,
	});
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
					log.sys("CLIENT SOCKET CREATED SUCCESSFULLY", ipAddress);
					let frame = await factorydefault();

					messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
					nextMessageIdTosend = 1;
					manageSocket(client);
				} else {
					log.sys("CLOSING SOCKET DUE TO USER EXITED THE PAIRING", allowClient);
					client.destroy();
				}
			},
			(err) => {
				log.err("CREATING CLIENT SOCKET", { ipAddress, err });
				EventEmitter.emit("pairingFail", true);
			},
		)
		.catch((error) => {
			log.err("CreateTcp_WifiConnectionCREATING CLIENT SOCKET", { ipAddress, error });
			EventEmitter.emit("pairingFail", true);
		});
};

const manageSocket = (client) => {
	client.on("data", async (rawData) => {
		try {
			var data = toArrayBuffer(rawData);
			log.sys("RECIEVED FROM CLIENT SOCKET", data);
			var arrayOfJsonData = await messageStore(data, "PAIRING", "SOCKET", true);
			for (let i = 0; i < arrayOfJsonData.length; i++) {
				pairingActions(arrayOfJsonData[i], WIFI);
			}
		} catch (error) {
			log.err("manageSocket on-data: socket data handling", error);
		}
	});
	client.on("error", (e) => {
		log.sys("IN CLIENT SOCKET", e);
		if (e != "socket is closed") {
			EventEmitter.emit("pairingFail", true);
		}
	});
	client.on("close", (e) => {
		log.sys("SOCKET CLOSED", e);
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
		log.sys("pairingActions recevive message", {
			transactionbit: jsonData[i]?.transactionbit,
			InterFace,
			data3: jsonData[i]?.data ?? {},
		});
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
							log.sys("FRAME PREPARED TO SEND TO DEVICE MESSAGE ID TO SEND ALLOWED MESSAGE TO SEND", {
								frameToSend,
								nextMessageIdTosend,
								allowMessageToDevice,
							});
						}
					}
				} else {
					log.sys("TRANSACTION NUMBER MISMATCH RECIEVED TRANSCATION NUMBER", {
						previous_Transaction_number,
						transactionbit: jsonData[i].transactionbit,
					});
				}
				break;
			case 39:
				if (jsonData[i].data?.handshake_status == 0) {
					clearMessageSendLoop();
					log.sys("SECURITY HANDSHAKE SUCCESS IN BLE");
					let getrandom_Data = getSecurity_context();
					getrandom_Data.default.security_status = true;
					setSecurity_context(getrandom_Data);
					let frame = await factorydefault();
					messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
					nextMessageIdTosend = 1;
				} else {
					log.sys("HANDSHAKE FAILURE IN BLE");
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
				log.sys("IS DEVICE ALREADY PAIRED", deviceAvailability);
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
						log.err("THIS DEVICE ALREADY PAIRED");
						EventEmitter.emit("pairingFail", true);
						toastShow(Globalstrings.ThisDeviceIsAlreadyPairedWithYourMobile);
					}
				} else {
					log.err("USER LIMIT REACHED, CANT PAIR");
					toastShow(Globalstrings.cantPairUserLimitReached);
					EventEmitter.emit("pairingFail", true);
				}
			} else {
				log.err("INVALID PRODUCT TYPE IN PAIRING", jsonData[i].data);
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
					log.sys("IS DEVICE ALREADY PAIRED", { deviceAvailability, getAllDevice });
					if (!jsonData[i]?.data?.full_status) {
						// if (deviceAvailability == -1) {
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
						messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
						// } else {
						// 	saveConsole(
						// 		LOG_TYPE[2],
						// 		CONSOLE_MODE.PAIRING,
						// 		MODULE_NUMBER.pairing + 138,
						// 		"THIS DEVICE ALREADY PAIRED ",
						// 	);
						// 	EventEmitter.emit("pairingFail", true);
						// 	toastShow(Globalstrings.ThisDeviceIsAlreadyPairedWithYourMobile);
						// }
					} else {
						log.sys("USER LIMIT REACHED, CANT PAIR");
						toastShow(Globalstrings.cantPairUserLimitReached);
						EventEmitter.emit("pairingFail", true);
					}
				} else {
					log.sys("INVALID PRODUCT TYPE IN PAIRING", jsonData[i].data);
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
				log.sys("INVALID MESSAGE ID IN PAIRING", jsonData[i].id);
				break;
		}
	}
};

const sendMessageToDevice = async (frame, securityContext) => {
	let previous_Transaction_number = getTransaction();
	log.sys("PAIRING MESSAGE TO SEND FRAME TRANS_ID INTERFACE", {
		frame: JSON.stringify(frame),
		previous_Transaction_number,
		currentDataTransferMode,
	});
	if (currentDataTransferMode == WIFI) {
		let actualDataTosend = Buffer.from(frame);
		try {
			let writeStatus = clientInstance?.write(actualDataTosend, "utf8", (err) => {
				if (err) {
					log.sys("WRITE IN CLIENT AP ACTUALDATATOSEND", { err, actualDataTosend });
				}
			});
		} catch (error) {
			log.err("WRITE IN SOCKET AP", error);
		}
	}
	if (currentDataTransferMode == BLE) {
		let encryptframe = securityContext ? await encryptFrameData(frame, true) : frame;
		if (securityContext) {
			log.sys("ENCRYPTED FRAME IN BLE", encryptframe);
		}
		BLEWriteMessage(encryptframe, bleDeviceId);
	}
	if (currentDataTransferMode == ROUTER) {
		let actualDataTosend = Buffer.from(frame);
		try {
			let writeStatus = serverSocketInstance?.write(actualDataTosend, "utf8", (err) => {
				if (err) {
					log.err("WRITE IN SMART CONFIG SERVER SOCKET FRAME", { err, actualDataTosend });
				}
			});
			log.sys("SERVER SOCKET WRITE STATUS", writeStatus);
		} catch (error) {
			log.err("SMART CONFIG SERVER SOCKET", error);
		}
	}
};

const messageSendDecider = async (messageId) => {
	let frame;
	log.sys("SEND MSG_ID", messageId);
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
			log.sys("INVALID MESSAGE ID SEND MSG_ID", messageId);
			break;
	}
	return frame;
};

const paringSuccessfullevents = async () => {
	try {
		if (currentDataTransferMode == WIFI) {
			clientInstance?.localPort
				? clientInstance?.destroy()
				: log.sys("NO CLIENT IN WIFI PAIRING SUCCESSFUL EVENT");
		}
		if (currentDataTransferMode == BLE) {
		}
		if (currentDataTransferMode == ROUTER) {
			serverSocketInstance?.localPort
				? serverSocketInstance?.destroy()
				: log.sys("NO CLIENT IN SMARTCONFIG PAIRING SUCCESSFUL EVENT");
		}
	} catch (error) {
		log.err("IN PAIRING SUCCESSFULL EVENT", error);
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
	log.sys("PRIOR BLE DETAILS BLE MAC: SSID PASSWORD ISROUTER", {
		deviceId,
		ssid,
		password,
		isRouter,
	});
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
	log.sys("RECV MESSAGE IN BLE", data.value);
	var arrayOfJsonData = await messageStore(data.value, "PAIRING", "BLE", true);
	console.log("aprray of jsssssssss", arrayOfJsonData);
	for (let i = 0; i < arrayOfJsonData.length; i++) {
		pairingActions(arrayOfJsonData[i], BLE);
	}
};
//SMART CONFIG SERVER SOCKET STARTING INTIALLY.....
export const serverSocket = async (ipAddress, serverPort) => {
	log.sys("CREATE SERVER SOCKET ON PORT", { ipAddress, serverPort });
	server = TcpSockets.createServer(async (socket) => {
		log.sys("SMART CONFIG SERVER SOCKET CREATED SUCCESSFULLY", socket);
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
			log.sys("SMART CONFIG SERVER SOCKET LISTENING ON PORT LISTENING STATUS", {
				ipAddress,
				serverPort,
				listen,
			});
		},
	);
	server.listenerCount((listen) => {
		log.sys("SMART CONFIG SERVER SOCKET LISTENING STATUS", listen);
	});
	server.on("close", () => {
		log.sys("SMART CONFIG SERVER SOCKET CLOSED");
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
		} catch (e) {
			log.err("closeServerSocket server.close", e);
		}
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
			log.sys("PAIRING FAILED DUE TO DEVICE DIDN'T RESPONSE", { frame, tries });

			EventEmitter.emit("exitAlertCrt", { state: "unlock" });
			EventEmitter.emit("pairingFail", true);
		} else {
			log.sys("PAIRING FRAME TIMES", { frame, tries });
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
		try {
			var data = toArrayBuffer(rawData);
			log.sys("SMART CONFIG SERVER SOCKET", data);
			var arrayOfJsonData = await messageStore(data, "PAIRING", "SOCKET", true);
			for (let i = 0; i < arrayOfJsonData.length; i++) {
				pairingActions(arrayOfJsonData[i], ROUTER);
			}
		} catch (error) {
			log.err("serverSocketManager on-data: socket data handling", error);
		}
	});
	serverSocketInstance.on("close", () => {
		numberOfClient = 0;
		log.sys("SMART CONFIG SERVER SOCKET CLOSED");
		var index = allsockets?.findIndex((soc) => {
			return soc.remotePort == serverSocketInstance.remotePort;
		});
		if (index != -1) {
			allsockets.splice(index, 1);
		}
	});
	serverSocketInstance.on("error", (error) => {
		log.err("SMART CONFIG SERVER SOCKET", error);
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
