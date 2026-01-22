import RNFS from "react-native-fs";
import io from "socket.io-client";
// const soc = io.connect("http://162.216.141.68:55556")
let sockets = {};
// import { AuthContext } from '../Store/context';
import { decodePayload } from "../../../encode_decode_Module/decode/decode";
import EventEmitter from "react-native-eventemitter";
// import { connectMessage } from "./functionJson";
import { saveConsole } from "../../../applicationLog/console";
import { messageDistributer } from "../../../Common_MessageDistributer/MessageDistributer";
// import { frimwareUpdateFunc } from "../components/binFileDownload";
import {
	SERVER,
	SOCKETIOADDRESSFALSE,
	SOCKETIOADDRESSTRUE,
} from "../../config/communicationConfig";
import {
	CONSOLE_MODE,
	HARDWARE_TYPE,
	LOG_TYPE,
} from "../../../commonConfiguration/commonConstants";
import { setconnectionFunc1 } from "../../../Utility_Layer/home_helper";
import { getUserDetails, spanTrackerOnOffClick } from "../../../pojoFile/common_pojo";
import { CONNECTION_TIMEOUT, PRODUCT_TYPE, SINGLE_SOCKET } from "../../../../constants";
import uuid from "react-native-uuid";

// const infromation =    {title: 'No Power', inform: 'cannot turn on geezer'}
// {title: 'No Water', inform: 'cannot turn on geezer'}
// const [m, setm] = useState(false)
let allowToCreateSocket = false;
let deviceArray = [];
let appSocket = null;
let currentRooms = new Set();
export const updateServerConnection = (value, array) => {
	allowToCreateSocket = value;
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.SOCKETIO,
		"PRE CONDITION : SERVER CONNECTION DEMOLISHED " + allowToCreateSocket,
	);
	if (array === undefined) {
	} else {
		deviceArray = array;
	}
};

export async function createAppSocket(status) {
	if (appSocket && appSocket?.connected) {
		saveConsole(
			LOG_TYPE[3],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			"SOCKET.IO CLIENT NOT CREATED SINCE SOCKET.IO INFORMATION OF THIS CLIENT IS ALREADY AVAILABLE " +
				appSocket["X-Request-Id"],
		);
		return appSocket;
	}
	// if (allowToCreateSocket) {
	const user_id = getUserDetails()?.user_id || "";
	let uuidString = uuid.v4();
	let socketIOAddress = status ? SOCKETIOADDRESSTRUE : SOCKETIOADDRESSFALSE;
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.SOCKETIO,
		"CREATE A SOCKET.IO " + " WITH X-Request-Id: " + uuidString,
	);
	appSocket = io(socketIOAddress, {
		path: "/socket.io",
		extraHeaders: {
			"X-Request-Id": uuidString,
			userId: user_id,
		},
		secure: true,
		rejectUnauthorized: false,
	});

	appSocket["X-Request-Id"] = uuidString;
	turnOnSocketListeners(appSocket);

	return appSocket;
}

export function joinDeviceRoom(serial_no) {
	if (!appSocket || !appSocket.connected) {
		return false;
	}
	//creating the socket if not there

	appSocket.emit("room", serial_no);
	currentRooms.add(serial_no);

	saveConsole(
		LOG_TYPE[1],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.SOCKETIO,
		`JOINED ROOM: ${serial_no}`,
	);
	return true;
}

// ✅ NEW - Leave room when user exits device screen
export function leaveDeviceRoom(serial_no) {
	if (!appSocket || !appSocket.connected) {
		return false;
	}

	appSocket.emit("leave room", serial_no);
	currentRooms.delete(serial_no);

	saveConsole(LOG_TYPE[1], CONSOLE_MODE[7], HARDWARE_TYPE.SOCKETIO, `LEFT ROOM: ${serial_no}`);
	return true;
}

export async function createSocket(serial_no, status) {
	const user_id = getUserDetails()?.user_id || "";
	// var pemCertificate = await RNFS.readDirAssets("SSL");
	if (allowToCreateSocket) {
		if (deviceArray.includes(serial_no)) {
			if (!sockets.hasOwnProperty(serial_no)) {
				let uuidString = uuid.v4();
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.SOCKETIO,
					"CREATE A SOCKET.IO FOR SERIAL NO." + serial_no + " WITH X-Request-Id: " + uuidString,
				);

				let socketIOAddress;
				if (status) {
					socketIOAddress = SOCKETIOADDRESSTRUE;
				} else {
					socketIOAddress = SOCKETIOADDRESSFALSE;
				}
				var socket = io(socketIOAddress, {
					path: "/socket.io",

					extraHeaders: {
						// uuid: uuidString,
						"X-Request-Id": uuidString,
						userId: user_id,
					},
					secure: true,
					rejectUnauthorized: false,
				});

				sockets[serial_no] = socket;
				sockets[serial_no].serialNo = serial_no;
				// sockets[serial_no].uuid = uuidString;
				sockets[serial_no]["X-Request-Id"] = uuidString;
				turnOnSocketListeners(sockets[serial_no], serial_no);
			} else {
				saveConsole(
					LOG_TYPE[3],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.SOCKETIO,
					"SOCKET.IO CLIENT NOT CREATED SINCE SOCKET.IO INFORMATION OF THIS CLIENT IS ALREADY AVAILABLE " +
						!sockets.hasOwnProperty(serial_no),
				);
			}
		} else {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.SOCKETIO,
				"SOCKET NOT SCREATED AS SERIAL NO. IS NOT PRESENT IN DEVICE ARRAY " +
					JSON.stringify(deviceArray) +
					" SERIAL NO. " +
					serial_no,
			);
		}
	} else {
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			"NO PERMISSION TO CREATE SOCKET: " + allowToCreateSocket,
		);
	}
}

export async function disconnectSocket() {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.SOCKETIO,
		"SOCKET DISCONNECT TRIGGERED",
	);

	if (appSocket) {
		appSocket.removeAllListeners();
		appSocket.disconnect();
		appSocket = null;
	}
}

export async function socketDisconnect(serial_no) {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.SOCKETIO,
		`SOCKET DISCONNECT TRIGGER FOR SERIAL NUMBER: ${serial_no}`,
	);

	if (sockets.hasOwnProperty(serial_no)) {
		sockets[serial_no].disconnect();
		delete sockets[serial_no];
	}
}

export async function emitMessage(frame, data, serialNo, readOnly) {
	var Json = data;
	var serial_no = serialNo;
	// if (spanTrackerOnOffClick.onOffSpan) {
	// 	spanTrackerOnOffClick.onOffSpan.finish(); // finish the same span
	// 	spanTrackerOnOffClick.onOffSpan = null;
	// }
	if (SINGLE_SOCKET) {
		appSocket
			? await appSocket.emit("message", { frame, Json, serial_no, readOnly })
			: saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.SOCKETIO,
					"message not send through socket.io as socket is not available serial number: " +
						JSON.stringify(serial_no) +
						" frame: " +
						frame +
						appSocket +
						"rrr",
			  );
	} else {
		sockets[serialNo]
			? await sockets[serialNo].emit("message", { frame, Json, serial_no, readOnly })
			: saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.SOCKETIO,
					"message not send through socket.io as socket is not available serial number: " +
						JSON.stringify(serialNo) +
						" frame: " +
						frame +
						sockets[serialNo] +
						"rrr",
			  );
	}
}

// export async function binRequest(
//   serialNo,
//   app_id,
//   updated_swf_ver,
//   updated_hrd_ver,
// ) {
//   saveConsole("InfoLog", JSFile, "binRequest function called");
//   await createSocket(serialNo, true) // temporary bin download handling
//   requestedBinSoftwareVersion = updated_swf_ver;
//   var data = {
//     serial_no: serialNo,
//     app_id: app_id,
//     softwareVersion: updated_swf_ver,
//     hardwareVersion: updated_hrd_ver,
//     productType: "1",
//   };
//   saveConsole(infoLog, JSFile,"Json data for bin request ==> ",JSON.stringify(data));

//     sockets[serialNo].emit("binrequest", data)
// }
export let socConnectionTimeout;

export const clearSocketTimeout = () => {
	clearTimeout(socConnectionTimeout);
};

const socketRetry = (soc, serial_no = "") => {
	clearSocketTimeout();
	socConnectionTimeout = setTimeout(() => {
		saveConsole("SOCKET TIMEOUT", soc.connected, serial_no, "");
		if (soc?.connected) return;
		saveConsole(
			"SOCKET TIMEOUT",
			"Socket did NOT connect within 5 seconds — reconnecting",
			serial_no,
			soc.connected,
		);

		try {
			soc.disconnect();
		} catch (e) {
			console.log(e, "disconnect");
		}

		setTimeout(() => {
			try {
				soc.connect();
			} catch (e) {
				console.log(e, "connect");
			}
		}, 500);
	}, CONNECTION_TIMEOUT);
};

const turnOnSocketListeners = (soc, serial_no = "") => {
	if (PRODUCT_TYPE == "5") {
		socketRetry(soc, serial_no);
	}

	soc.on("connect_error", (err) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			`CONNECT ERROR: ${err}${!SINGLE_SOCKET ? `"SERIAL: " ${soc?.id}` : ""}`,
		);
	});

	soc.on("connect", () => {
		PRODUCT_TYPE == "5" && clearSocketTimeout();
		if (SINGLE_SOCKET) {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.SOCKETIO,
				"SOCKET CONNECTED" + " SOCKET X-Request-Id: " + soc["X-Request-Id"],
			);
			if (currentRooms.size === 0) return;

			currentRooms.forEach((serial_no) => {
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.SOCKETIO,
					"EMITTED ROOM THROUGH AUTO-CONNECT" + serial_no,
				);
				appSocket.emit("room", serial_no);
			});
			return;
		} else {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.SOCKETIO,
				"SOCKET CONNECTED" + serial_no + " SOCKET X-Request-Id: " + soc["X-Request-Id"],
			);
		}
		soc.emit("room", serial_no);
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			// "ROOM ID EMITED TO DEVICE SERVER: " + serial_no + "SOCKET UUID: " + soc.uuid
			"ROOM ID EMITED TO DEVICE SERVER:" +
				serial_no +
				"SOCKET X-Request-Id: " +
				soc["X-Request-Id"],
		);
	});
	soc.on("connectstatus", async (status) => {
		soc.id = SINGLE_SOCKET ? status.serial_no : serial_no; //Need serial number for alexa specific on/off with status.connection | status.serial_no
		let connectionData = {
			data: status?.connection,
			serial_no: SINGLE_SOCKET ? status?.serial_no : serial_no,
		};
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			"DEVICE CONNECTION DATA FROM SERVER " + JSON.stringify(connectionData),
		);

		if (EventEmitter.isListenerActive) {
			if (PRODUCT_TYPE != "5") {
				EventEmitter.emit("setConnection", connectionData);
			} else {
				setconnectionFunc1(connectionData, "", "", "", "", false);
			}
		} else {
			setconnectionFunc1(connectionData, "", "", "", "", false);
		}
		// EventEmitter.emit("setConnection", connectionData);
	});

	soc.on("reconnect_attempt", (attempt) => {
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			`Reconnection attempt: ${attempt} ${!SINGLE_SOCKET ? `"SERIAL: " ${soc?.id}` : ""}`,
		);
	});

	soc.on("reconnect_error", (err) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			`Reconnect error: ${err.message} ${!SINGLE_SOCKET ? `"SERIAL: " ${soc?.id}` : ""}`,
		);
	});

	// When reconnect stops completely
	soc.on("reconnect_failed", () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			`Reconnect failed ${!SINGLE_SOCKET ? `"SERIAL: " ${soc?.id}` : ""}`,
		);
	});
	soc.on("message", (msg) => {
		console.log("Received message:", msg);
		soc.emit("message", `Server got your message: ${msg}`);
	});
	// soc.on("periodicTemperature", async(data) => {
	//   saveConsole(infoLog, JSFile, "Periodic Data", data);
	//    var Jsondata = await decodePayload(data.payload, data.serial_no);
	//   messageDistributer(Jsondata, data.serial_no, SERVER);
	//   // EventEmitter.emit("periodicTemperature", data);
	// });

	soc.on("instantOnOffStatus", async (data) => {
		// saveConsole(infoLog, JSFile, "Socket from instatnt on", data);
		// EventEmitter.emit("relay", data);
		// EventEmitter.emit("instantonoffstatus", data);

		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	// soc.on("electricalUsage", async(data) => {
	//    var Jsondata = await decodePayload(data.payload, data.serial_no);
	//   messageDistributer(Jsondata, data.serial_no, SERVER);
	//   // EventEmitter.emit("electricalUsage", data);
	//   saveConsole(infoLog, JSFile, "Electrical Data", data);
	// });
	// soc.on("notificationMsg", (data) => {});
	// soc.on("malfunctionErrStatus", (data) => {});

	soc.on("lock_switch_status", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		saveConsole("LOCK SWITCH STATUS", JSON.stringify(Jsondata), data.serial_no, SERVER);
		messageDistributer(Jsondata, data.serial_no, SERVER);
		//  EventEmitter.emit("geyserSession", data);
	});
	soc.on("offline_msgInfo", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		saveConsole("offline_msgInfoServer", Jsondata, data.serial_no, SERVER);
		messageDistributer(Jsondata, data.serial_no, SERVER);
		//  EventEmitter.emit("geyserSession", data);
	});
	soc.on("factory_default", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		// saveConsole("offline_msgInfoServer", Jsondata, data.serial_no, SERVER);
		messageDistributer(Jsondata, data.serial_no, SERVER);
		//  EventEmitter.emit("geyserSession", data);
	});

	soc.on("geyserSession", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		saveConsole("geyserSessionServer", Jsondata, data.serial_no, SERVER);
		messageDistributer(Jsondata, data.serial_no, SERVER);
		//  EventEmitter.emit("geyserSession", data);
	});

	soc.on("usageSession", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		saveConsole("usageSessionAnalytics", Jsondata, data.serial_no, SERVER);
		messageDistributer(Jsondata, data.serial_no, SERVER);
		//  EventEmitter.emit("geyserSession", data);
	});

	soc.on("schedularConfig", async (data) => {
		// saveConsole(infoLog, JSFile, "schedularconfig from server", data);
		// var datas = {};
		// datas.schedule = data.data;
		// datas.setorquery = data.setorquery;
		// datas.serial_no = data.serial_no;
		// EventEmitter.emit("Schedule_data_setup", datas);
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("acknowledgeMessage", async (data) => {
		var ack_res = data;
		decodePayload(ack_res.payload, ack_res.serial_no);
	});
	soc.on("time_Configuration", async (data) => {
		// saveConsole(infoLog, JSFile, "schedule acknledgement queue", data);
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("current_devicestatus", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});

	soc.on("disconnect", (a) => {
		// saveConsole( infoLog, JSFile, "socket disconnected", a );
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			"SOCKET DISCONNECTED FROM THE SERVER " +
				a +
				`${!SINGLE_SOCKET ? `"SERIAL: " ${serial_no}` : ""}` +
				" WITH X-Request-Id: " +
				// soc?.uuid
				soc["X-Request-Id"],
		);
		soc.id = serial_no;
		let connectionData = {
			data: false,
			serial_no: soc.id,
		};

		if (EventEmitter.isListenerActive) {
			if (PRODUCT_TYPE != "5") {
				EventEmitter.emit("setConnection", connectionData);
			} else {
				setconnectionFunc1(connectionData, "", "", "", "", false);
			}
		}
		// EventEmitter.emit("setConnection", connectionData);
	});
	soc.on("reconnect", (reconnect) => {
		// saveConsole( infoLog, JSFile, "reconnect " + reconnect, soc?.id );
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			"SOCKET.IO RECONNECTED TO SERVER " +
				reconnect +
				`${!SINGLE_SOCKET ? `"SERIAL: " ${soc?.id}` : ""}`,
		);
	});
	soc.on("connection_Authenticate", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	// saveConsole("connected to device server", "", "", "");
	soc.on("appIDstatus", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("admn_provision", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("devicePowerOn", async (data) => {
		// saveConsole(infoLog, JSFile, "devicePowerOn recived in server queue", data);
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("deviceInfo", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("Energy_driver_Config", async (data) => {
		// saveConsole(
		//   infoLog,
		//   JSFile,
		//   "Energy_driver_Config recived in server queue ----------------->",
		//   data
		// );
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("electricalMalfuncRecovery", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("device_info_decode", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("wifi_config_decode", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	// soc.on("autoOnOffTemperature", async (data) => {
	//   saveConsole(
	//     infoLog,
	//     JSFile,
	//     "wifi_config_decode recived in server queue -------->",
	//     data
	//   );
	//   var Jsondata = await decodePayload(data.payload, data.serial_no);
	//   messageDistributer(Jsondata, data.serial_no, SERVER);
	// });
	soc.on("firmwareCurrentStatus", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});

	soc.on("updatedFirmwareStatus", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});

	soc.on("periodic_status_parameter", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("user_control_parameter", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("Periodic_notify_set_msg", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("device_ip_address", async (data) => {
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("low_high_voltage_threshold", async (data) => {
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("energy_saving_mode", async (data) => {
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
	soc.on("panel_info", async (data) => {
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER);
	});
};
