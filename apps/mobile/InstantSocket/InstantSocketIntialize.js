import { io } from "socket.io-client";
import {
	SERVER,
	SOCKETIOADDRESSFALSE,
	SOCKETIOADDRESSTRUE,
} from "../Application_Configuration_Modules/Pairing_Communication_Module/config/communicationConfig";
import EventEmitter from "./eventEmitterStore";
import { messageDistributer } from "../Application_Configuration_Modules/Common_MessageDistributer/MessageDistributer";
import uuid from "react-native-uuid";
import { decodePayload, getUserDetails, log, setSocketInfo } from "@packages/shared";
import { setconnectionFunc1 } from "../Application_Configuration_Modules/Utility_Layer/home_helper";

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
	log.sys("CREATE A SOCKET.IO FOR COMMON USES WITH X-Request-Id", uuidString);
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
	socket.on("connect", () => {
		console.log("Connected to:", socket.io.uri);
		console.log("Socket ID:", socket.id);
		console.log("Transport:", socket.io.engine.transport.name);
		setSocketInfo(socket?.id);
	});

	socket.on("connectstatus", async (status) => {
		socket.id = status?.serial_no;
		//Need serial number for alexa specific on/off with status.connection | status.serial_no
		let connectionData = {
			data: status?.connection,
			serial_no: socket.id,
		};
		log.sys("DEVICE CONNECTION DATA FROM SERVER", connectionData);

		setconnectionFunc1(connectionData, "", "", "", "", false);
		// EventEmitter.emit("setConnection", connectionData);
	});

	// socket.on("message", (msg) => {
	// 	console.log("Received message:", msg);
	// 	socket.emit("message", `Server got your message: ${msg}`);
	// });
	// socket.on("periodicTemperature", async(data) => {
	//   saveConsole(infoLog, JSFile, "Periodic Data", data);
	//    var Jsondata = await decodePayload(data.payload, data.serial_no);
	//   messageDistributer(Jsondata, data.serial_no, SERVER);
	//   // EventEmitter.emit("periodicTemperature", data);
	// });

	socket.on("instantOnOffStatus", async (data) => {
		// saveConsole(infoLog, JSFile, "Socket from instatnt on", data);
		// EventEmitter.emit("relay", data);
		// EventEmitter.emit("instantonoffstatus", data);
		console.error("Received instantOnOffStatus:", JSON.stringify(data));

		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	// socket.on("electricalUsage", async(data) => {
	//    var Jsondata = await decodePayload(data.payload, data.serial_no);
	//   messageDistributer(Jsondata, data.serial_no, SERVER);
	//   // EventEmitter.emit("electricalUsage", data);
	//   saveConsole(infoLog, JSFile, "Electrical Data", data);
	// });
	// socket.on("notificationMsg", (data) => {});
	// socket.on("malfunctionErrStatus", (data) => {});

	socket.on("lock_switch_status", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		log.sys("LOCK SWITCH STATUS", { Jsondata: JSON.stringify(Jsondata), serial_no: data.serial_no, SERVER });
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
		//  EventEmitter.emit("geyserSession", data);
	});
	socket.on("offline_msgInfo", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		log.sys("offline_msgInfoServer", { Jsondata, serial_no: data.serial_no, SERVER });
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
		log.sys("geyserSessionServer", { Jsondata, serial_no: data.serial_no, SERVER });
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
		//  EventEmitter.emit("geyserSession", data);
	});

	socket.on("usageSession", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		log.sys("usageSessionAnalytics", { Jsondata, serial_no: data.serial_no, SERVER });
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
		var ack_res = data;
		decodePayload(ack_res.payload, ack_res.serial_no);
	});
	socket.on("time_Configuration", async (data) => {
		// saveConsole(infoLog, JSFile, "schedule acknledgement queue", data);
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});
	socket.on("current_devicestatus", async (data) => {
		var Jsondata = await decodePayload(data.payload, data.serial_no);
		messageDistributer(Jsondata, data.serial_no, SERVER, data.payload);
	});

	socket.on("disconnect", (a) => {
		// saveConsole( infoLog, JSFile, "socket disconnected", a );
		log.sys("SOCKET DISCONNECTED FROM THE SERVER SERIAL NO: WITH X-Request-Id", { a, id: socket.id, data3: // socket?.uuid
				socket["X-Request-Id"] });
		let connectionData = {
			data: false,
			serial_no: socket.id,
		};

		// if (EventEmitter.isListenerActive) {
		// 	if (PRODUCT_TYPE != "5") {
		// 		EventEmitter.emit("setConnection", connectionData);
		// 	} else {
		setconnectionFunc1(connectionData, "", "", "", "", false);
		// 	}
		// }
		// EventEmitter.emit("setConnection", connectionData);
	});
	socket.on("reconnect", (reconnect) => {
		// saveConsole( infoLog, JSFile, "reconnect " + reconnect, socket?.id );
		log.sys("SOCKET.IO RECONNECTED TO SERVER SERIAL NO.", { reconnect, id: socket?.id });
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
		EventEmitter.emit("share_scan", data?.name);
	});
	socket.on("refresh_analytics_status", async (data) => {
		EventEmitter.emit("refresh_analytics_update_status", data);
	});

	socket.on("router_change_status", async (data) => {
		EventEmitter.emit("router_change_update_status", data);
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
		EventEmitter.emit("multi_session_termination", data);
		// socket.disconnect();
	});

	socket.on("reconnect_attempt", (attempt) => {
		log.sys("Reconnection attempt: SERIAL NO", { attempt, id: socket.id });
	});

	socket.on("reconnect_error", (err) => {
		log.sys("Reconnect: SERIAL NO", { message: err.message, id: socket.id });
	});

	// When reconnect stops completely
	socket.on("reconnect_failed", () => {
		log.sys("Reconnect failed SERIAL NO", socket.id);
	});

	socket.on("connect_error", (err) => {
		log.sys("CONNECT: SERIAL", { err, id: socket?.id });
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
			case "9":
				socketInfo.emit("leave", data);
				break;
			default:
				break;
		}
	} catch (err) {
		log.err("socketEmit_Events", err);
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

export { socketEmit_Events, socketIntialize_Func, room_Join, allowToListenFunc };
