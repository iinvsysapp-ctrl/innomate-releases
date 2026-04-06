import { io } from "socket.io-client";
import {
	SERVER,
	SOCKETIOADDRESSFALSE,
	SOCKETIOADDRESSTRUE,
} from "../Application_Configuration_Modules/Pairing_Communication_Module/config/communicationConfig";
import EventEmitter from "./eventEmitterStore";
import { messageDistributer } from "../Application_Configuration_Modules/Common_MessageDistributer/MessageDistributer";
import { decodePayload } from "../Application_Configuration_Modules/encode_decode_Module/decode/decode";
import uuid from "react-native-uuid";
import { getUserDetails, setSocketInfo } from "@packages/shared";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import {
	CONSOLE_MODE,
	HARDWARE_TYPE,
	LOG_TYPE,
} from "../Application_Configuration_Modules/commonConfiguration/commonConstants";

let socketInfo = {};
let allowToListen = false;

const socketIntialize_Func = () => {
	let status = false;
	let uuidString = uuid.v4();
	const user_id = getUserDetails()?.user_id || "";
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
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.SOCKETIO,
		"CREATE A SOCKET.IO FOR COMMON USES " + " WITH X-Request-Id: " + uuidString
	);
	console.error(socketIOAddress, "socketIOAddress=============================>");
	var socket = io.connect(socketIOAddress, {
		transports: ["websocket"],
		path: "/socket.io",
		jsonp: true,
		extraHeaders: {
			// uuid: uuidString,
			"X-Request-Id": uuidString,
			userId: user_id,
		},
		options,
	});
	socketInfo = socket;
	// socketInfo.uuid = uuidString;
	socketInfo["X-Request-Id"] = uuidString;
	setSocketInfo(socketInfo["X-Request-Id"]);

	socketListener(socketInfo);
};

const socketListener = (socket) => {
	console.error(socket, "socketListener============>");
	socket.on("connect", () => {
		console.error("Connected to:", socket.io.uri);
		console.error("Socket ID:", socket.id);
		console.error("Transport:", socket.io.engine.transport.name);
		setSocketInfo(socket?.id);
	});
	socket.on("scannerJoinedInfo", async (data) => {
		EventEmitter.emit("share_scan", data?.name);
	});
	socket.on("refresh_analytics_status", async (data) => {
		EventEmitter.emit("refresh_analytics_update_status", data);
	});

	socket.on("router_change_status", async (data) => {
		EventEmitter.emit("router_change_update_status", data);
	});

	socket.on("firmwareCurrentStatus", async (data) => {
		console.error("firmwareCurrentStatus");

		if (allowToListen) {
			console.error("firmwareCurrentStatus");

			console.error(JSON.stringify(data), "firmwareCurrentStatus");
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
			"MULTI SESSION TERMINATION RECEIVED: " + JSON.stringify(data)
		);
		EventEmitter.emit("multi_session_termination", data);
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
				console.error(data, "message");
				socketInfo.emit("message", data);
				break;
			case "9":
				socketInfo.emit("leave", data);

				break;
			default:
				break;
		}
	} catch (err) {}
};

const room_Join = async (Devices) => {
	console.error(Devices, "room_Join=======>", socketInfo);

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
