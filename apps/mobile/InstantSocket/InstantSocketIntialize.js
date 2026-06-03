// import { io } from "socket.io-client";
// import {
// 	SERVER,
// 	SOCKETIOADDRESSFALSE,
// 	SOCKETIOADDRESSTRUE,
// } from "../Application_Configuration_Modules/Pairing_Communication_Module/config/communicationConfig";
// import EventEmitter from "./eventEmitterStore";
// // import { messageDistributer } from "../Application_Configuration_Modules/Common_MessageDistributer/MessageDistributer";
// import uuid from "react-native-uuid";
// import {
// 	decodePayload,
// 	getUserDetails,
// 	saveConsole,
// 	setSocketInfo,
// 	messageDistributer,
// } from "@packages/shared";
// import {
// 	CONSOLE_MODE,
// 	HARDWARE_TYPE,
// 	LOG_TYPE,
// } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
// import { setconnectionFunc1 } from "../Application_Configuration_Modules/Utility_Layer/home_helper";

// let socketInfo = {};
// let allowToListen = false;

// const socketIntialize_Func = () => {
// 	let status = false;
// 	let uuidString = uuid.v4();
// 	const user_id = getUserDetails()?.user_id || "";
// 	var options = {
// 		rejectUnauthorized: false,
// 		secure: true,
// 	};
// 	let socketIOAddress;
// 	if (status) {
// 		socketIOAddress = SOCKETIOADDRESSTRUE;
// 	} else {
// 		socketIOAddress = SOCKETIOADDRESSFALSE;
// 	}
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[7],
// 		HARDWARE_TYPE.SOCKETIO,
// 		"CREATE A SOCKET.IO FOR COMMON USES " + " WITH X-Request-Id: " + uuidString,
// 	);
// 	var socket = io.connect(socketIOAddress, {
// 		transports: ["websocket"],
// 		path: "/socket.io",
// 		jsonp: true,
// 		extraHeaders: {
// 			// uuid: uuidString,
// 			"X-Request-Id": uuidString,
// 			userId: user_id,
// 		},
// 		options,
// 	});
// 	socketInfo = socket;
// 	// socketInfo.uuid = uuidString;
// 	socketInfo["X-Request-Id"] = uuidString;
// 	setSocketInfo(socketInfo["X-Request-Id"]);

// 	socketListener(socketInfo);
// };

// const socketListener = (socket) => {
// 	socket.on("connect", () => {
// 		console.log("Connected to:", socket.io.uri);
// 		console.log("Socket ID:", socket.id);
// 		console.log("Transport:", socket.io.engine.transport.name);
// 		setSocketInfo(socket?.id);
// 	});

// 	socket.on("connectstatus", async (status) => {
// 		socket.id = status?.serial_no;
// 		//Need serial number for alexa specific on/off with status.connection | status.serial_no
// 		let connectionData = {
// 			data: status?.connection,
// 			serial_no: socket.id,
// 		};
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[7],
// 			HARDWARE_TYPE.SOCKETIO,
// 			"DEVICE CONNECTION DATA FROM SERVER " + JSON.stringify(connectionData),
// 		);

// 		setconnectionFunc1(connectionData, "", "", "", "", false);
// 		// EventEmitter.emit("setConnection", connectionData);
// 	});

// 	// socket.on("message", (msg) => {
// 	// 	console.log("Received message:", msg);
// 	// 	socket.emit("message", `Server got your message: ${msg}`);
// 	// });
// 	// socket.on("periodicTemperature", async(data) => {
// 	//   saveConsole(infoLog, JSFile, "Periodic Data", data);
// 	//    var Jsondata = await decodePayload(data.payload, data.serial_no);
// 	//   messageDistributer(Jsondata, data.serial_no, SERVER);
// 	//   // EventEmitter.emit("periodicTemperature", data);
// 	// });

// 	socket.on("instantOnOffStatus", async (data) => {
// 		// saveConsole(infoLog, JSFile, "Socket from instatnt on", data);
// 		// EventEmitter.emit("relay", data);
// 		// EventEmitter.emit("instantonoffstatus", data);

// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	// socket.on("electricalUsage", async(data) => {
// 	//    var Jsondata = await decodePayload(data.payload, data.serial_no);
// 	//   messageDistributer(Jsondata, data.serial_no, SERVER);
// 	//   // EventEmitter.emit("electricalUsage", data);
// 	//   saveConsole(infoLog, JSFile, "Electrical Data", data);
// 	// });
// 	// socket.on("notificationMsg", (data) => {});
// 	// socket.on("malfunctionErrStatus", (data) => {});

// 	socket.on("lock_switch_status", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		saveConsole("LOCK SWITCH STATUS", JSON.stringify(Jsondata), data.serial_no, SERVER);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 		//  EventEmitter.emit("geyserSession", data);
// 	});
// 	socket.on("offline_msgInfo", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		saveConsole("offline_msgInfoServer", Jsondata, data.serial_no, SERVER);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 		//  EventEmitter.emit("geyserSession", data);
// 	});
// 	socket.on("factory_default", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		// saveConsole("offline_msgInfoServer", Jsondata, data.serial_no, SERVER);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 		//  EventEmitter.emit("geyserSession", data);
// 	});

// 	socket.on("geyserSession", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		saveConsole("geyserSessionServer", Jsondata, data.serial_no, SERVER);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 		//  EventEmitter.emit("geyserSession", data);
// 	});

// 	socket.on("usageSession", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		saveConsole("usageSessionAnalytics", Jsondata, data.serial_no, SERVER);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 		//  EventEmitter.emit("geyserSession", data);
// 	});

// 	socket.on("schedularConfig", async (data) => {
// 		// saveConsole(infoLog, JSFile, "schedularconfig from server", data);
// 		// var datas = {};
// 		// datas.schedule = data.data;
// 		// datas.setorquery = data.setorquery;
// 		// datas.serial_no = data.serial_no;
// 		// EventEmitter.emit("Schedule_data_setup", datas);
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("acknowledgeMessage", async (data) => {
// 		var ack_res = data;
// 		decodePayload(ack_res.payload, ack_res.serial_no);
// 	});
// 	socket.on("time_Configuration", async (data) => {
// 		// saveConsole(infoLog, JSFile, "schedule acknledgement queue", data);
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("current_devicestatus", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});

// 	socket.on("disconnect", (a) => {
// 		// saveConsole( infoLog, JSFile, "socket disconnected", a );
// 		saveConsole(
// 			LOG_TYPE[1],
// 			CONSOLE_MODE[7],
// 			HARDWARE_TYPE.SOCKETIO,
// 			"SOCKET DISCONNECTED FROM THE SERVER " +
// 				a +
// 				" SERIAL NO: " +
// 				socket.id +
// 				" WITH X-Request-Id: " +
// 				// socket?.uuid
// 				socket["X-Request-Id"],
// 		);
// 		let connectionData = {
// 			data: false,
// 			serial_no: socket.id,
// 		};

// 		// if (EventEmitter.isListenerActive) {
// 		// 	if (PRODUCT_TYPE != "5") {
// 		// 		EventEmitter.emit("setConnection", connectionData);
// 		// 	} else {
// 		setconnectionFunc1(connectionData, "", "", "", "", false);
// 		// 	}
// 		// }
// 		// EventEmitter.emit("setConnection", connectionData);
// 	});
// 	socket.on("reconnect", (reconnect) => {
// 		// saveConsole( infoLog, JSFile, "reconnect " + reconnect, socket?.id );
// 		saveConsole(
// 			LOG_TYPE[1],
// 			CONSOLE_MODE[7],
// 			HARDWARE_TYPE.SOCKETIO,
// 			"SOCKET.IO RECONNECTED TO SERVER " + reconnect + "SERIAL NO. " + socket?.id,
// 		);
// 	});
// 	socket.on("connection_Authenticate", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	// saveConsole("connected to device server", "", "", "");
// 	socket.on("appIDstatus", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("admn_provision", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("devicePowerOn", async (data) => {
// 		// saveConsole(infoLog, JSFile, "devicePowerOn recived in server queue", data);
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("deviceInfo", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("Energy_driver_Config", async (data) => {
// 		// saveConsole(
// 		//   infoLog,
// 		//   JSFile,
// 		//   "Energy_driver_Config recived in server queue ----------------->",
// 		//   data
// 		// );
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("electricalMalfuncRecovery", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("device_info_decode", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("wifi_config_decode", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	// socket.on("autoOnOffTemperature", async (data) => {
// 	//   saveConsole(
// 	//     infoLog,
// 	//     JSFile,
// 	//     "wifi_config_decode recived in server queue -------->",
// 	//     data
// 	//   );
// 	//   var Jsondata = await decodePayload(data.payload, data.serial_no);
// 	//   messageDistributer(Jsondata, data.serial_no, SERVER);
// 	// });

// 	socket.on("periodic_status_parameter", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("user_control_parameter", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("Periodic_notify_set_msg", async (data) => {
// 		var Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("device_ip_address", async (data) => {
// 		let Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("low_high_voltage_threshold", async (data) => {
// 		let Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("energy_saving_mode", async (data) => {
// 		let Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("panel_info", async (data) => {
// 		console.warn("Panel compatibility info received from device", JSON.stringify(data));
// 		let Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});
// 	socket.on("dimmer_fan_control", async (data) => {
// 		let Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});

// 	socket.on("thermostat_settings", async (data) => {
// 		let Jsondata = await decodePayload(data.payload, data.serial_no);
// 		messageDistributer(Jsondata, data.serial_no, SERVER);
// 	});

// 	socket.on("scannerJoinedInfo", async (data) => {
// 		EventEmitter.emit("share_scan", data?.name);
// 	});
// 	socket.on("refresh_analytics_status", async (data) => {
// 		EventEmitter.emit("refresh_analytics_update_status", data);
// 	});

// 	socket.on("router_change_status", async (data) => {
// 		EventEmitter.emit("router_change_update_status", data);
// 	});

// 	socket.on("firmwareCurrentStatus", async (data) => {
// 		console.error("firmwareCurrentStatus");

// 		if (allowToListen) {
// 			console.error("firmwareCurrentStatus");

// 			let Jsondata = await decodePayload(data.payload, data.serial_no);
// 			messageDistributer(Jsondata, data.serial_no, SERVER);
// 		}
// 	});

// 	socket.on("updatedFirmwareStatus", async (data) => {
// 		if (allowToListen) {
// 			let Jsondata = await decodePayload(data.payload, data.serial_no);
// 			messageDistributer(Jsondata, data.serial_no, SERVER);
// 		}
// 	});

// 	socket.on("multi_session_termination", (data) => {
// 		saveConsole(
// 			LOG_TYPE[1],
// 			CONSOLE_MODE[7],
// 			HARDWARE_TYPE.SOCKETIO,
// 			"MULTI SESSION TERMINATION RECEIVED: " + JSON.stringify(data),
// 		);
// 		EventEmitter.emit("multi_session_termination", data);
// 		// socket.disconnect();
// 	});

// 	socket.on("reconnect_attempt", (attempt) => {
// 		saveConsole(
// 			LOG_TYPE[1],
// 			CONSOLE_MODE[7],
// 			HARDWARE_TYPE.SOCKETIO,
// 			`Reconnection attempt: ${attempt} SERIAL NO: ${socket.id}`,
// 		);
// 	});

// 	socket.on("reconnect_error", (err) => {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[7],
// 			HARDWARE_TYPE.SOCKETIO,
// 			`Reconnect error: ${err.message} SERIAL NO: ${socket.id}`,
// 		);
// 	});

// 	// When reconnect stops completely
// 	socket.on("reconnect_failed", () => {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[7],
// 			HARDWARE_TYPE.SOCKETIO,
// 			`Reconnect failed SERIAL NO: ${socket.id}`,
// 		);
// 	});

// 	socket.on("connect_error", (err) => {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[7],
// 			HARDWARE_TYPE.SOCKETIO,
// 			`CONNECT ERROR: ${err} SERIAL: ${socket?.id}`,
// 		);
// 	});
// };

// const socketEmit_Events = (data, id) => {
// 	try {
// 		switch (id) {
// 			case "1":
// 				socketInfo.emit("shareViaScan", data);
// 				break;
// 			case "2":
// 				socketInfo.emit("scannerConnect", data);
// 				break;
// 			case "3":
// 				socketInfo.emit("scene", data);
// 				break;
// 			case "4":
// 				socketInfo.emit("periodic_On_Off", data);
// 				break;
// 			case "5":
// 				socketInfo.emit("refresh_analytics", data);
// 				break;
// 			case "6":
// 				socketInfo.emit("router_change", data);
// 				break;
// 			case "7":
// 				socketInfo.emit("room", data);
// 				break;
// 			case "8":
// 				console.error(data, "message");
// 				socketInfo.emit("message", data);
// 				break;
// 			case "9":
// 				socketInfo.emit("leave", data);
// 				break;
// 			default:
// 				break;
// 		}
// 	} catch (err) {}
// };

// const room_Join = async (Devices) => {
// 	console.error(Devices, "room_Join=======>", socketInfo);

// 	for (let i = 0; i < Devices.length; i++) {
// 		if (!socketInfo[Devices[i]]) {
// 			socketEmit_Events(Devices[i], "7");
// 		}
// 	}
// 	return true;
// };

// const allowToListenFunc = (value) => {
// 	allowToListen = value;
// };

// export { socketEmit_Events, socketIntialize_Func, room_Join, allowToListenFunc };
