import { io } from "socket.io-client";
import EventEmitter from "./eventEmitterStore";
// import {
// 	SERVER,
// 	SOCKETIOADDRESSFALSE,
// 	SOCKETIOADDRESSTRUE,
// } from "../Application_Configuration_Modules/Pairing_Communication_Module/config/communicationConfig";
// import EventEmitter from "./eventEmitterStore";
// import { messageDistributer } from "../Application_Configuration_Modules/Common_MessageDistributer/MessageDistributer";
// import { decodePayload } from "../Application_Configuration_Modules/encode_decode_Module/decode/decode";

// import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
// import {
// 	CONSOLE_MODE,
// 	HARDWARE_TYPE,
// 	LOG_TYPE,
// } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { APP_CONFIG, generateUUID } from "@packages/shared";
import { storage } from "@packages/shared";

let socketInfo = {};
let allowToListen = false;

const envMode = (APP_CONFIG?.ENV_MODE || "DEVELOPMENT").toString().trim().toUpperCase();
const shouldUseProxy = import.meta.env.DEV && envMode === "DEVELOPMENT";

const getSocketConnectionUrl = (socketIOAddress) => {
	if (!shouldUseProxy) {
		return socketIOAddress;
	}

	try {
		const parsedUrl = new URL(socketIOAddress);
		return parsedUrl.pathname && parsedUrl.pathname !== "/" ? parsedUrl.pathname : "/";
	} catch (error) {
		return "/";
	}
};

const socketIntialize_Func = () => {
	console.log("SOCKET INITIALIZATION STARTED FOR COMMON USES");
	const userid = storage.getItem("user_id");
	let status = false;
	const uuidString = generateUUID();
	const user_id = userid || "";
	let socketIOAddress;

	socketIOAddress = status ? APP_CONFIG.SOCKET_IO_TRUE : APP_CONFIG.SOCKET_IO_FALSE;
	const socketConnectionUrl = getSocketConnectionUrl(socketIOAddress);

	var socket = io(socketConnectionUrl, {
		path: "/socket.io",
		extraHeaders: {
			"X-Request-Id": uuidString,
			userId: user_id,
		},
		rejectUnauthorized: false,
		secure: true,
	});

	socketInfo = socket;
	socketInfo["X-Request-Id"] = uuidString;

	socketListener(socketInfo);
};

const socketListener = (socket) => {
	console.log(
		"SETTING UP SOCKET LISTENERS FOR COMMON USES WITH X-Request-Id: " + socket?.["X-Request-Id"]
	);
	socket.on("connect", async () => {
		console.log("Connected to:", socket.io.uri);
		console.log("Socket ID:", socket.id);
		console.log("Transport:", socket.io.engine.transport.name);
		await storage.setItem("socket_id", socket.id);
		const storedSocketId = await storage.getItem("socket_id");
		console.log(
			"SOCKET CONNECTED FOR COMMON USES WITH SOCKET ID: " +
				socket.id +
				" AND STORED SOCKET ID: " +
				storedSocketId
		);
	});

	socket.on("connect_error", (err) => {
		//console.error("SOCKET CONNECT ERROR:", err.message, err);
	});

	// socket.on("scannerJoinedInfo", async (data) => {
	// 	EventEmitter.emit("share_scan", data?.name);
	// });
	// socket.on("refresh_analytics_status", async (data) => {
	// 	EventEmitter.emit("refresh_analytics_update_status", data);
	// });

	// socket.on("router_change_status", async (data) => {
	// 	EventEmitter.emit("router_change_update_status", data);
	// });

	// socket.on("firmwareCurrentStatus", async (data) => {
	// 	if (allowToListen) {
	// 		let Jsondata = await decodePayload(data.payload, data.serial_no);
	// 		messageDistributer(Jsondata, data.serial_no, SERVER);
	// 	}
	// });

	// socket.on("updatedFirmwareStatus", async (data) => {
	// 	if (allowToListen) {
	// 		let Jsondata = await decodePayload(data.payload, data.serial_no);
	// 		messageDistributer(Jsondata, data.serial_no, SERVER);
	// 	}
	// });

	socket.on("multi_session_termination", (data) => {
		console.log("MULTI SESSION TERMINATION RECEIVED:", data);
		EventEmitter.emit("multi_session_termination", data);
		socket.disconnect();
	});

	socket.on("disconnect", (reason) => {
		// saveConsole(
		// 	LOG_TYPE[1],
		// 	CONSOLE_MODE[7],
		// 	HARDWARE_TYPE.SOCKETIO,
		// 	"SOCKET DISCONNECTED FROM THE SERVER FOR COMMON USES " +
		// 		reason +
		// 		" WITH UUID: " +
		// 		socket?.uuid
		// );
		console.log(
			"SOCKET DISCONNECTED FROM THE SERVER FOR COMMON USES " +
				reason +
				" WITH X-Request-Id " +
				socket?.["X-Request-Id"]
		);
	});
};

const socketEmit_Events = (data, id) => {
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
			default:
				break;
		}
	} catch (err) {}
};

const room_Join = async (Devices) => {
	for (let i = 0; i < Devices.length; i++) {
		if (!socketInfo[Devices[i]]) {
			socketEmit_Events(Devices[i], "7");
		}
	}
	return true;
};

const allowToListenFunc = (value) => {
	allowToListen = value;
};

export { socketEmit_Events, socketIntialize_Func, room_Join, allowToListenFunc };
