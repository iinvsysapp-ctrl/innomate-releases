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

const socketIntialize_Func = async () => {
	const userid = await storage.getItem("user_id");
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
		secure: true,
	});

	socketInfo = socket;
	socketInfo["X-Request-Id"] = uuidString;

	socketListener(socketInfo);
};

const socketListener = (socket) => {
	socket.on("connect", async () => {
		await storage.setItem("socket_id", socket.id);
	});

	socket.on("connect_error", (_err) => {
		// Connection error is handled by socket.io's built-in reconnection logic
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
		EventEmitter.emit("multi_session_termination", data);
		socket.disconnect();
	});

	socket.on("disconnect", (_reason) => {
		// Disconnection is expected on session termination or network loss
	});
};

const SOCKET_EMIT_IDS = {
	SHARE_VIA_SCAN: "1",
	SCANNER_CONNECT: "2",
	SCENE: "3",
	PERIODIC_ON_OFF: "4",
	REFRESH_ANALYTICS: "5",
	ROUTER_CHANGE: "6",
	ROOM: "7",
	MESSAGE: "8",
};

const socketEmit_Events = (data, id) => {
	try {
		switch (id) {
			case SOCKET_EMIT_IDS.SHARE_VIA_SCAN:
				socketInfo.emit("shareViaScan", data);
				break;
			case SOCKET_EMIT_IDS.SCANNER_CONNECT:
				socketInfo.emit("scannerConnect", data);
				break;
			case SOCKET_EMIT_IDS.SCENE:
				socketInfo.emit("scene", data);
				break;
			case SOCKET_EMIT_IDS.PERIODIC_ON_OFF:
				socketInfo.emit("periodic_On_Off", data);
				break;
			case SOCKET_EMIT_IDS.REFRESH_ANALYTICS:
				socketInfo.emit("refresh_analytics", data);
				break;
			case SOCKET_EMIT_IDS.ROUTER_CHANGE:
				socketInfo.emit("router_change", data);
				break;
			case SOCKET_EMIT_IDS.ROOM:
				socketInfo.emit("room", data);
				break;
			case SOCKET_EMIT_IDS.MESSAGE:
				socketInfo.emit("message", data);
				break;
			default:
				break;
		}
	} catch (err) {
		// Socket emit failed — socket may be disconnected
	}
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

export { socketEmit_Events, socketIntialize_Func, room_Join, allowToListenFunc, SOCKET_EMIT_IDS };
