import { io } from "socket.io-client";
import { generateUUID } from "../../helper";
import { log } from "../../applicationLog";
import { setSocketInfo, getUserDetails } from "../../commonPojo";
import { decodePayload } from "../../encodeDecodeModule";
import { messageDistributer } from "../../messageTransfer";
import appEventEmitter from "../../appEventEmitter";
import {
	SERVER,
	SOCKETIOADDRESSFALSE,
	SOCKETIOADDRESSTRUE,
} from "../helper/communicationConfig";
import { storage } from "../../storage";
import { APP_CONFIG } from "../../config";
import { setconnectionCommonFunc1 } from "../helper";

let socketInfo;
let allowToListen = false;
let serial_no_Local = "";

appEventEmitter.on("app_log_emit", (payload) => {
	try {
		if (socketInfo) socketInfo.emit("log", payload);
	} catch (err) {
		console.log("ERR emitting log to socket", err);
	}
});

const isBrowserRuntime = typeof window !== "undefined" && typeof document !== "undefined";

const normalizeSocketAddress = (value) => (typeof value === "string" ? value.trim() : value);

const getSocketConnectionUrl = (socketIOAddress) => {
	const normalizedAddress = normalizeSocketAddress(socketIOAddress);
	if (!normalizedAddress) {
		return "/";
	}

	// Always use the configured address directly; do not rewrite to namespace path in development.
	return normalizedAddress;
};

const socketioIntialize_Func = async () => {
	let status = false;
	let uuidString = generateUUID();
	const storedUserId = (await storage.getItem("user_id")) ?? (await storage.getItem("userId"));
	const user_id = storedUserId || "";
	let socketIOAddress;
	if (status) {
		socketIOAddress = SOCKETIOADDRESSTRUE;
	} else {
		socketIOAddress = SOCKETIOADDRESSFALSE;
	}
	const socketConnectionUrl = getSocketConnectionUrl(socketIOAddress);

	// Determine if connection is HTTPS based on URL
	const isSecure = socketConnectionUrl.startsWith("https://");
	var options = {
		rejectUnauthorized: false,
		secure: isSecure,
	};

	log.sys("CREATE SOCKET IO FOR COMMON USES WITH X-Request-Id", uuidString);
	const socketConfig = {
		path: "/socket.io",
		jsonp: true,
		reconnection: true,
		reconnectionAttempts: 8,
		reconnectionDelay: 1000,
		reconnectionDelayMax: 5000,
		options,
	};

	if (isBrowserRuntime) {
		// Browsers cannot reliably send custom headers for socket polling/websocket.
		// Put metadata in auth/query to avoid CORS preflight redirects.
		// socketConfig.transports = ["websocket"];
		socketConfig.upgrade = false;
		socketConfig.auth = {
			requestId: uuidString,
			userId: user_id || "",
		};
		socketConfig.query = {
			requestId: uuidString,
			userId: user_id || "",
		};
	} else {
		socketConfig.extraHeaders = {
			"X-Request-Id": uuidString,
			userId: user_id || "",
		};
	}
	log.sys("SOCKET IO CONNECT URL: SECURE", { socketConnectionUrl, isSecure });
	var socket = io.connect(socketConnectionUrl, socketConfig);
	socketInfo = socket;
	// socketInfo.uuid = uuidString;
	socketInfo["X-Request-Id"] = uuidString;
	setSocketInfo(socketInfo["X-Request-Id"]);

	socketioListener(socketInfo);
};

const socketioListener = (socket) => {
	socket.on("connect", async () => {
		await storage.setItem("socket_id", socket.id);
		log.sys("SOCKET IO CONNECTED ID: URL", { id: socket.id, uri: socket.io.uri });
		setSocketInfo(socket?.id);
		appEventEmitter.emit("socket_connected"); // tell the log transport to flush buffered logs
	});

	socket.on("connectstatus", async (status) => {
		// socket.id = serial_no;
		//Need serial number for alexa specific on/off with status.connection | status.serial_no
		let connectionData = {
			data: status?.connection,
			serial_no: status?.serial_no,
		};
		socketInfo.serial_no = status?.serial_no;
		serial_no_Local = status?.serial_no;
		log.sys("DEVICE CONNECTION DATA FROM SERVER", connectionData);

		// if (EventEmitter.isListenerActive) {
		// 	if (PRODUCT_TYPE != "5") {
		// 		EventEmitter.emit("setConnection", connectionData);
		// 	} else {
		// setconnectionFunc1(connectionData, "", "", "", "", false);
		// }
		// } else {
		// 	setconnectionFunc1(connectionData, "", "", "", "", false);
		// }
		// EventEmitter.emit("setConnection", connectionData);
		setconnectionCommonFunc1(connectionData);
	});

	socket.on("instantOnOffStatus", async (data) => {
		// saveConsole(infoLog, JSFile, "Socket from instatnt on", data);
		// EventEmitter.emit("relay", data);
		// EventEmitter.emit("instantonoffstatus", data);

		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});

	socket.on("lock_switch_status", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		log.sys("LOCK SWITCH STATUS", Jsondata);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
		//  EventEmitter.emit("geyserSession", data);
	});
	socket.on("offline_msgInfo", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		log.sys("OFFLINE MSG INFO FROM SERVER", Jsondata);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
		//  EventEmitter.emit("geyserSession", data);
	});
	socket.on("factory_default", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		// saveConsole("offline_msgInfoServer", Jsondata, data.serial_no, SERVER);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
		//  EventEmitter.emit("geyserSession", data);
	});

	socket.on("geyserSession", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		log.sys("GEYSER SESSION FROM SERVER", Jsondata);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
		//  EventEmitter.emit("geyserSession", data);
	});

	socket.on("usageSession", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		log.sys("USAGE SESSION FROM SERVER", Jsondata);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
		//  EventEmitter.emit("geyserSession", data);
	});

	socket.on("schedularConfig", async (data) => {
		// saveConsole(infoLog, JSFile, "schedularconfig from server", data);
		// var datas = {};
		// datas.schedule = data.data;
		// datas.setorquery = data.setorquery;
		// datas.serial_no = data.serial_no;
		// EventEmitter.emit("Schedule_data_setup", datas);
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("acknowledgeMessage", async (data) => {
		log.sys("ACKNOWLEDGE MESSAGE", data);
		var ack_res = data;
		decodePayload(ack_res.payload, ack_res.serial_no);
	});
	socket.on("time_Configuration", async (data) => {
		// saveConsole(infoLog, JSFile, "schedule acknledgement queue", data);
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("current_devicestatus", async (data) => {
		log.sys("CURRENT DEVICE STATUS FROM SERVER", data);
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});

	socket.on("refresh_notifications", () => {
		log.sys("NOTIFICATION COUNT UPDATE EVENT RECEIVED FROM SERVER");
		appEventEmitter.emit("notification_count_update");
	});

	socket.on("disconnect", (a) => {
		// saveConsole( infoLog, JSFile, "socket disconnected", a );
		log.sys("SOCKET IO DISCONNECTED FROM SERVER SERIAL NO", {
			a,
			data2: socket["X-Request-Id"],
		});
		appEventEmitter.emit("socket_disconnected"); // tell the log transport to buffer offline
		socket.id = serial_no_Local;
		let connectionData = {
			data: false,
			serial_no: socket.id,
		};
		setconnectionCommonFunc1(connectionData);
		// if (EventEmitter.isListenerActive) {
		// 	if (PRODUCT_TYPE != "5") {
		// 		EventEmitter.emit("setConnection", connectionData);
		// 	} else {
		// 		setconnectionFunc1(connectionData, "", "", "", "", false);
		// 	}
		// }
		// EventEmitter.emit("setConnection", connectionData);
	});
	socket.on("reconnect", (reconnect) => {
		// saveConsole( infoLog, JSFile, "reconnect " + reconnect, socket?.id );
		log.sys("SOCKET IO RECONNECTED TO SERVER SERIAL NO", { reconnect, id: socket?.id });
	});
	socket.on("connection_Authenticate", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	// saveConsole("connected to device server", "", "", "");
	socket.on("appIDstatus", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("admn_provision", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("devicePowerOn", async (data) => {
		// saveConsole(infoLog, JSFile, "devicePowerOn recived in server queue", data);
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("deviceInfo", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("Energy_driver_Config", async (data) => {
		// saveConsole(
		//   infoLog,
		//   JSFile,
		//   "Energy_driver_Config recived in server queue ----------------->",
		//   data
		// );
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("electricalMalfuncRecovery", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("device_info_decode", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("wifi_config_decode", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	// socket.on("autoOnOffTemperature", async (data) => {
	//   saveConsole(
	//     infoLog,
	//     JSFile,
	//     "wifi_config_decode recived in server queue -------->",
	//     data
	//   );
	//   var Jsondata = await decodePayload(data.payload, data.serial_no);
	//   messageDistributer(Jsondata, data.serial_no, SERVER);
	// });

	socket.on("periodic_status_parameter", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("user_control_parameter", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("Periodic_notify_set_msg", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("device_ip_address", async (data) => {
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("low_high_voltage_threshold", async (data) => {
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("energy_saving_mode", async (data) => {
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("panel_info", async (data) => {
		log.sys("PANEL INFO EVENT FROM DEVICE", data);
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("dimmer_fan_control", async (data) => {
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("thermostat_settings", async (data) => {
		let Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});

	socket.on("scannerJoinedInfo", async (data) => {
		const scannerName = data?.name ?? data?.user_name ?? data?.userName ?? data?.username;
		appEventEmitter.emit("share_scan", scannerName);
	});
	socket.on("refresh_analytics_status", async (data) => {
		appEventEmitter.emit("refresh_analytics_update_status", data);
	});

	socket.on("router_change_status", async (data) => {
		appEventEmitter.emit("router_change_update_status", data);
	});

	socket.on("firmwareCurrentStatus", async (data) => {
		if (allowToListen) {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
		}
	});

	socket.on("updatedFirmwareStatus", async (data) => {
		if (allowToListen) {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
		}
	});

	socket.on("multi_session_termination", (data) => {
		log.sys("MULTI SESSION TERMINATION RECEIVED", data);
		appEventEmitter.emit("multi_session_termination", data);
		// socket.disconnect();
	});

	socket.on("connect_error", (err) => {
		log.sys("SOCKET IO CONNECT SERIAL", { id: socket?.id, err });
	});
};

const socketioEmit_Events = async (data, id) => {
	try {
		switch (id) {
			case "1":
				socketInfo.emit("shareViaScan", data);
				break;
			case "2":
				socketInfo.emit("scannerConnect", data);
				break;
			case "3":
				socketInfo.emit("scene", data);
				break;
			case "4":
				socketInfo.emit("periodic_On_Off", data);
				break;
			case "5":
				socketInfo.emit("refresh_analytics", data);
				break;
			case "6":
				socketInfo.emit("router_change", data);
				break;
			case "7":
				socketInfo.emit("room", data);
				break;
			case "8":
				socketInfo.emit("message", data);
				break;
			case "9":
				socketInfo.serial_no = "";
				socketInfo.emit("leave", data);

				break;
			default:
				break;
		}
		return true;
	} catch (err) {
		return false;
	}
};

const socketio_room_Join = async (Devices) => {
	for (let i = 0; i < Devices.length; i++) {
		if (!socketInfo[Devices[i]]) {
			socketioEmit_Events(Devices[i], "7");
		}
	}
	return true;
};

const socketio_allowToListenFunc = (value) => {
	allowToListen = value;
};

const ensureRoomJoined = async (serial_no) => {
	const joinedRoom = socketInfo?.serial_no?.includes(serial_no) || false;

	if (!joinedRoom) {
		await socketioEmit_Events(serial_no, "7");
	}
};
export {
	socketioEmit_Events,
	socketioIntialize_Func,
	socketio_room_Join,
	socketio_allowToListenFunc,
	socketInfo,
	ensureRoomJoined,
};
