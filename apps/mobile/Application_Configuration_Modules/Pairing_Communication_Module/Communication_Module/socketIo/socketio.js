import RNFS from "react-native-fs";
import io from "socket.io-client";
// const soc = io.connect("http://162.216.141.68:55556")
let sockets = {};
// import { AuthContext } from '../Store/context';
import { getUserDetails, decodePayload, log } from "@packages/shared";
import { messageDistributer } from "../../../Common_MessageDistributer/MessageDistributer";
// import { frimwareUpdateFunc } from "../components/binFileDownload";
import {
	SERVER,
	SOCKETIOADDRESSFALSE,
	SOCKETIOADDRESSTRUE,
} from "../../config/communicationConfig";
import { setconnectionFunc1 } from "../../../Utility_Layer/home_helper";
import { CONNECTION_TIMEOUT, PRODUCT_TYPE } from "../../../../constants";
import uuid from "react-native-uuid";

// const infromation =    {title: 'No Power', inform: 'cannot turn on geezer'}
// {title: 'No Water', inform: 'cannot turn on geezer'}
// const [m, setm] = useState(false)
let allowToCreateSocket = false;
let deviceArray = [];
export const updateServerConnection = (value, array) => {
	allowToCreateSocket = value;
	log.sys("SERVER CONNECTION DEMOLISHED DEVICE ARRAY", {
		allowToCreateSocket,
		array: JSON.stringify(array),
	});
	if (array === undefined) {
	} else {
		deviceArray = array;
	}
};
export async function createSocket(serial_no, status) {
	const user_id = getUserDetails()?.user_id || "";
	// var pemCertificate = await RNFS.readDirAssets("SSL");
	if (allowToCreateSocket) {
		if (deviceArray.includes(serial_no)) {
			if (!sockets.hasOwnProperty(serial_no)) {
				let uuidString = uuid.v4();
				log.sys("SOCKET.IO FOR S_NO WITH X-Request-Id", { serial_no, uuidString });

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
				log.sys(
					"SOCKET.IO CLIENT NOT CREATED SINCE SOCKET.IO INFORMATION OF THIS CLIENT IS ALREADY AVAILABLE",
					!sockets.hasOwnProperty(serial_no),
				);
			}
		} else {
			log.sys("SOCKET NOT SCREATED AS S_NO. IS NOT PRESENT IN DEVICE ARRAY S_NO.", {
				deviceArray: JSON.stringify(deviceArray),
				serial_no,
			});
		}
	} else {
		log.sys("NO PERMISSION TO CREATE SOCKET", allowToCreateSocket);
	}
}

export async function socketDisconnect(serial_no) {
	log.sys("SOCKET DISCONNECT TRIGGER FOR SERIAL NUMBER", serial_no);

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
	sockets[serialNo]
		? await sockets[serialNo].emit("message", { frame, Json, serial_no, readOnly })
		: log.sys("message not send through socket.io as socket is not available s_no", {
				serialNo: JSON.stringify(serialNo),
				frame,
				serialNo2: sockets[serialNo],
		  });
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

const socketRetry = (soc, serial_no) => {
	clearSocketTimeout();
	socConnectionTimeout = setTimeout(() => {
		log.sys("SOCKET TIMEOUT", { connected: soc.connected, serial_no });
		if (soc?.connected) return;
		log.sys("SOCKET TIMEOUT: Socket did NOT connect within 5 seconds — reconnecting", {
			serial_no,
			connected: soc.connected,
		});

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

const turnOnSocketListeners = (soc, serial_no) => {
	if (PRODUCT_TYPE == "5") {
		socketRetry(soc, serial_no);
	}

	soc.on("connect_error", (err) => {
		log.sys("CONNECT: SERIAL", { err, id: soc?.id });
	});

	soc.on("connect", () => {
		PRODUCT_TYPE == "5" && clearSocketTimeout();
		soc.emit("room", serial_no);
		log.sys("ROOM ID EMITED TO DEVICE SERVER: WITH X-Request-Id", {
			serial_no,
			data2: soc["X-Request-Id"],
		});
		// saveConsole(
		// 	LOG_TYPE[1],
		// 	CONSOLE_MODE[7],
		// 	HARDWARE_TYPE.SOCKETIO,
		// 	// "ROOM ID EMITED TO DEVICE SERVER: " + serial_no + "SOCKET UUID: " + soc.uuid
		// 	"ROOM ID EMITED TO DEVICE SERVER:" +
		// 		serial_no +
		// 		"SOCKET X-Request-Id: " +
		// 		soc["X-Request-Id"],
		// );
	});
	soc.on("connectstatus", async (status) => {
		soc.id = serial_no;
		//Need serial number for alexa specific on/off with status.connection | status.serial_no
		let connectionData = {
			data: status?.connection,
			serial_no: soc.id,
		};
		log.sys("DEVICE CONNECTION DATA FROM SERVER", connectionData);

		setconnectionFunc1(connectionData, "", "", "", "", false);
		// EventEmitter.emit("setConnection", connectionData);
	});

	soc.on("reconnect_attempt", (attempt) => {
		log.sys("Reconnection attempt: S_NO", { attempt, id: soc.id });
	});

	soc.on("reconnect_error", (err) => {
		log.sys("Reconnect: S_NO", { message: err.message, id: soc.id });
	});

	// When reconnect stops completely
	soc.on("reconnect_failed", () => {
		log.sys("Reconnect failed S_NO", soc.id);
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
		try {
			// saveConsole(infoLog, JSFile, "Socket from instatnt on", data);
			// EventEmitter.emit("relay", data);
			// EventEmitter.emit("instantonoffstatus", data);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("instantOnOffStatus: socket data handling", error);
		}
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
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			log.sys("LOCK SWITCH STATUS", { data: Jsondata, serial_no: data.serial_no, SERVER });
			messageDistributer(Jsondata, data.serial_no, SERVER);
			//  EventEmitter.emit("geyserSession", data);
		} catch (error) {
			log.err("lock_switch_status: socket data handling", error);
		}
	});
	soc.on("offline_msgInfo", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			log.sys("offline_msgInfoServer", {
				data: Jsondata,
				serial_no: data.serial_no,
				SERVER,
				payload: data.payload,
			});
			messageDistributer(Jsondata, data.serial_no, SERVER);
			//  EventEmitter.emit("geyserSession", data);
		} catch (error) {
			log.err("offline_msgInfo: socket data handling", error);
		}
	});
	soc.on("factory_default", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			// saveConsole("offline_msgInfoServer", Jsondata, data.serial_no, SERVER);
			messageDistributer(Jsondata, data.serial_no, SERVER);
			//  EventEmitter.emit("geyserSession", data);
		} catch (error) {
			log.err("factory_default: socket data handling", error);
		}
	});

	soc.on("geyserSession", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			log.sys("geyserSessionServer", { data: Jsondata, serial_no: data.serial_no, SERVER });
			messageDistributer(Jsondata, data.serial_no, SERVER);
			//  EventEmitter.emit("geyserSession", data);
		} catch (error) {
			log.err("geyserSession: socket data handling", error);
		}
	});

	soc.on("usageSession", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			log.sys("usageSessionAnalytics", { data: Jsondata, serial_no: data.serial_no, SERVER });
			messageDistributer(Jsondata, data.serial_no, SERVER);
			//  EventEmitter.emit("geyserSession", data);
		} catch (error) {
			log.err("usageSession: socket data handling", error);
		}
	});

	soc.on("schedularConfig", async (data) => {
		try {
			// saveConsole(infoLog, JSFile, "schedularconfig from server", data);
			// var datas = {};
			// datas.schedule = data.data;
			// datas.setorquery = data.setorquery;
			// datas.serial_no = data.serial_no;
			// EventEmitter.emit("Schedule_data_setup", datas);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("schedularConfig: socket data handling", error);
		}
	});
	soc.on("acknowledgeMessage", async (data) => {
		try {
			var ack_res = data;
			await decodePayload(ack_res.payload, ack_res.serial_no);
		} catch (error) {
			log.err("acknowledgeMessage: socket data handling", error);
		}
	});
	soc.on("time_Configuration", async (data) => {
		try {
			// saveConsole(infoLog, JSFile, "schedule acknledgement queue", data);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("time_Configuration: socket data handling", error);
		}
	});
	soc.on("current_devicestatus", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("current_devicestatus: socket data handling", error);
		}
	});

	soc.on("disconnect", (a) => {
		// saveConsole( infoLog, JSFile, "socket disconnected", a );
		log.sys("SOCKET DISCONNECTED FROM THE SERVER S_NO: WITH X-Request-Id", {
			a,
			serial_no,
			data3: soc["X-Request-Id"],
		});
		soc.id = serial_no;
		let connectionData = {
			data: false,
			serial_no: soc.id,
		};

		setconnectionFunc1(connectionData, "", "", "", "", false);

		// EventEmitter.emit("setConnection", connectionData);
	});
	soc.on("reconnect", (reconnect) => {
		// saveConsole( infoLog, JSFile, "reconnect " + reconnect, soc?.id );
		log.sys("SOCKET.IO RECONNECTED TO SERVER S_NO.", { reconnect, id: soc?.id });
	});
	soc.on("connection_Authenticate", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("connection_Authenticate: socket data handling", error);
		}
	});
	// saveConsole("connected to device server", "", "", "");
	soc.on("appIDstatus", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("appIDstatus: socket data handling", error);
		}
	});
	soc.on("admn_provision", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("admn_provision: socket data handling", error);
		}
	});
	soc.on("devicePowerOn", async (data) => {
		try {
			// saveConsole(infoLog, JSFile, "devicePowerOn recived in server queue", data);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("devicePowerOn: socket data handling", error);
		}
	});
	soc.on("deviceInfo", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("deviceInfo: socket data handling", error);
		}
	});
	soc.on("Energy_driver_Config", async (data) => {
		try {
			// saveConsole(
			//   infoLog,
			//   JSFile,
			//   "Energy_driver_Config recived in server queue ----------------->",
			//   data
			// );
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("Energy_driver_Config: socket data handling", error);
		}
	});
	soc.on("electricalMalfuncRecovery", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("electricalMalfuncRecovery: socket data handling", error);
		}
	});
	soc.on("device_info_decode", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("device_info_decode: socket data handling", error);
		}
	});
	soc.on("wifi_config_decode", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("wifi_config_decode: socket data handling", error);
		}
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
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("firmwareCurrentStatus: socket data handling", error);
		}
	});

	soc.on("updatedFirmwareStatus", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("updatedFirmwareStatus: socket data handling", error);
		}
	});

	soc.on("periodic_status_parameter", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("periodic_status_parameter: socket data handling", error);
		}
	});
	soc.on("user_control_parameter", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("user_control_parameter: socket data handling", error);
		}
	});
	soc.on("Periodic_notify_set_msg", async (data) => {
		try {
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("Periodic_notify_set_msg: socket data handling", error);
		}
	});
	soc.on("device_ip_address", async (data) => {
		try {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("device_ip_address: socket data handling", error);
		}
	});
	soc.on("low_high_voltage_threshold", async (data) => {
		try {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("low_high_voltage_threshold: socket data handling", error);
		}
	});
	soc.on("energy_saving_mode", async (data) => {
		try {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("energy_saving_mode: socket data handling", error);
		}
	});
	soc.on("panel_info", async (data) => {
		try {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("panel_info: socket data handling", error);
		}
	});
	soc.on("dimmer_fan_control", async (data) => {
		try {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("dimmer_fan_control: socket data handling", error);
		}
	});
	soc.on("thermostat_settings", async (data) => {
		try {
			let Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		} catch (error) {
			log.err("thermostat_settings: socket data handling", error);
		}
	});
};
