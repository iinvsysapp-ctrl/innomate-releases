import { io } from "socket.io-client";
import { generateUUID } from "../../helper";
import { saveConsole } from "../../applicationLog";
import {
	CONSOLE_MODE,
	HARDWARE_TYPE,
	LOG_TYPE,
} from "../../commonConfiguration/commonConstants";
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

let socketInfo;
let allowToListen = false;

const isBrowserRuntime = typeof window !== "undefined" && typeof document !== "undefined";

const getSocketConnectionUrl = (socketIOAddress) => {
	try {
		const parsedUrl = new URL(socketIOAddress);

		// For browser builds, connect via same-origin namespace path.
		// This avoids cross-origin polling preflight and lets Vite proxy /socket.io.
		if (isBrowserRuntime) {
			return parsedUrl.pathname && parsedUrl.pathname !== "/" ? parsedUrl.pathname : "/";
		}

		if (APP_CONFIG.ENV_MODE == "DEVELOPMENT") {
			return socketIOAddress;
		}

		return parsedUrl.pathname && parsedUrl.pathname !== "/" ? parsedUrl.pathname : "/";
	} catch (error) {
		return "/";
	}
};

const socketioIntialize_Func = async () => {
	let status = false;
	let uuidString = generateUUID();
	const user_id = await storage.getItem("userId");
	var options = {
		rejectUnauthorized: false,
		secure: true,
	};
	let socketIOAddress;
	if (status) {
		socketIOAddress = SOCKETIOADDRESSTRUE;
	} else {
		socketIOAddress = SOCKETIOADDRESSFALSE;
	}
	const socketConnectionUrl = getSocketConnectionUrl(socketIOAddress);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.SOCKETIO,
		"CREATE A SOCKET.IO FOR COMMON USES " + " WITH X-Request-Id: " + uuidString,
	);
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
		socketConfig.transports = ["websocket"];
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
		console.log("✅ Socket Connected! ID:", socket.id);
		setSocketInfo(socket?.id);
	});
	socket.on("scannerJoinedInfo", async (data) => {
		appEventEmitter.emit("share_scan", data?.name);
	});
	socket.on("refresh_analytics_status", async (data) => {
		console.log("1111");
		appEventEmitter.emit("refresh_analytics_update_status", data);
	});

	socket.on("router_change_status", async (data) => {
		appEventEmitter.emit("router_change_update_status", data);
	});

	socket.on("firmwareCurrentStatus", async (data) => {
		if (allowToListen) {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		}
	});

	socket.on("updatedFirmwareStatus", async (data) => {
		if (allowToListen) {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		}
	});

	socket.on("multi_session_termination", (data) => {
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			"MULTI SESSION TERMINATION RECEIVED: " + JSON.stringify(data),
		);
		appEventEmitter.emit("multi_session_termination", data);
		// socket.disconnect();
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
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKETIO,
			"SOCKET DISCONNECTED FROM THE SERVER FOR COMMON USES " +
				reason +
				" WITH X-Request-Id " +
				socket?.["X-Request-Id"],
		);
	});
};

const socketioEmit_Events = (data, id) => {
	console.log("socketioEmit_Events", data, id);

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
				console.log("emitted --");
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

export {
	socketioEmit_Events,
	socketioIntialize_Func,
	socketio_room_Join,
	socketio_allowToListenFunc,
};
