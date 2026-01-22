import io from "socket.io-client";
import eventEmitter from "../store/eventemitter.js";
import {
	CONNECTION_STATUS,
	DEV_SOCKET_IO_ADDRESS_FALSE,
	DEV_SOCKET_IO_ADDRESS_TRUE,
	ERROR,
	INFO,
	MESSAGE_TRANSFER,
	SERVER,
} from "../core/Constant.js";
import { decodePayload } from "../helper/encodeDecode/decode/decode.js";
import { messageDistributer } from "../helper/Common_MessageDistributer/MessageDistributer.js";
import { saveConsoles } from "../core/logManager.js";
let sockets = {};
let allowToCreateSocket = false;
let deviceArray = [];

export async function createSocket(serial_no, status) {
	console.error("createSocket called with serial_no:", DEV_SOCKET_IO_ADDRESS_FALSE);
	var options = {
		rejectUnauthorized: false,
		secure: true,
	};
	let socketIOAddress;
	if (status) {
		socketIOAddress = DEV_SOCKET_IO_ADDRESS_TRUE;
	} else {
		socketIOAddress = DEV_SOCKET_IO_ADDRESS_FALSE;
	}
	var socket = io.connect(socketIOAddress, {
		path: "/socket.io",
		jsonp: true,
		options,
	});

	sockets[serial_no] = socket;
	sockets[serial_no].serialNo = serial_no;
	//  turnOnSocketListeners(sockets[serial_no], serial_no);
}

export const socketConnectionLisnter = async (associateDevice) => {
	saveConsoles(
		`${INFO} ${CONNECTION_STATUS} Attempting to establish a socket connection...`,
		associateDevice
	);
	try {
		const connect = (data) => {
			saveConsoles(`Connected to the secure server, ${JSON.stringify(data)}`);
		};

		const periodicTemperature = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} periodicTemperature function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const connectStatus = (serial_no, status) => {
			//  soc.id = serial_no;
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${serial_no} connectStatus function Socket.io. ${JSON.stringify(
					status
				)}`
			);
			let connectionData = {
				data: status,
				serial_no: serial_no,
			};
			eventEmitter.emit("setConnection", connectionData);
		};

		const instantOnOffStatus = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} instantOnOffStatus function Socket.io. ${JSON.stringify(data)}`
			);

			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const lock_status = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} lock_status function Socket.io. ${JSON.stringify(data)}`
			);

			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const acknowledgeMessage = (data) => {
			var ack_res = data;
			decodePayload(ack_res.ack);
		};

		const currentDeviceStatus = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} currentDeviceStatus function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const firmwareCurrentStatus = async (data) => {
			console.error(data, "firmwareCurrentStatus");
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const updatedFirmwareStatus = async (data) => {
			console.error(data, "updatedFirmwareStatus");
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const disconnect = (allDevicesList) => {
			saveConsoles("Demolish connection object", JSON.stringify(allDevicesList));
			try {
				allDevicesList.forEach((element) => {
					//  connect(element.serial_no);
					let connectionData = {
						data: false,
						serial_no: element.serial_no,
					};
					eventEmitter.emit("setConnection", connectionData);
				});
			} catch (e) {
				saveConsoles("Error in demolishing connectivity", e);
			}
		};

		const periodic_status_parameter = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} periodic_status_parameter function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const connection_Authenticate = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} connection_Authenticate function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const appIDstatus = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} appIDstatus function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const smokeDetectorFunc = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} smokeDetectorFunc function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const lowHighVoltageThreshold = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} lowHighVoltageThreshold function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const energySavingMode = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} energySavingMode function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const userControlParameter = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} userControlParameter function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const schedularConfig = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} schedularConfig function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const geyserSession = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} geyserSession function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const offline_info_json = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} offline_info_json function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};

		const devicePowerOn = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} devicePowerOn function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const factory_default = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} factory_default function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const Panel_Info = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} panel_info function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const time_Configuration = async (data) => {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} ${
					data.serial_no
				} time_Configuration function Socket.io. ${JSON.stringify(data)}`
			);
			var Jsondata = await decodePayload(data.payload, data.serial_no);
			messageDistributer(Jsondata, data.serial_no, SERVER);
		};
		const connect_error_func = async (data) => {
			saveConsoles(
				`${ERROR} ${MESSAGE_TRANSFER} connect_error_func socket connect error Socket.io. ${JSON.stringify(
					data
				)}`
			);
		};
		const socket = await window.electron.socketConnection(
			associateDevice,
			connect,
			periodicTemperature,
			connectStatus,
			instantOnOffStatus,
			acknowledgeMessage,
			currentDeviceStatus,
			disconnect,
			periodic_status_parameter,
			updatedFirmwareStatus,
			firmwareCurrentStatus,
			connection_Authenticate,
			appIDstatus,
			smokeDetectorFunc,
			lowHighVoltageThreshold,
			energySavingMode,
			userControlParameter,
			schedularConfig,
			devicePowerOn,
			connect_error_func,
			geyserSession,
			Panel_Info,
			offline_info_json,
			factory_default,
			lock_status,
			time_Configuration
		);
	} catch (error) {
		saveConsoles(
			`${ERROR} ${MESSAGE_TRANSFER} Socket connection listener ERROR : ${JSON.stringify(error)}`
		);
	}
};

export const socketDisconnectFunc = async () => {
	try {
		await window.electron.socketDisconnect();
	} catch (e) {
		console.log("socket socketDisconnect undefined error ==>", e);
		saveConsoles(
			`${ERROR} ${MESSAGE_TRANSFER} socketDisconnectFunc socket Disconnect  ERROR : ${JSON.stringify(
				e
			)}`
		);
	}
};

export function emitMessage(frame, data, serialNo, readOnly) {
	//  saveConsole(
	//   LOG_TYPE[1],
	//   CONSOLE_MODE[7],
	//   HARDWARE_TYPE.SOCKETIO,
	//   "initate message to send through socket.io serial number: " + serial_no + " frame: " + frame
	//  );
	try {
		window.electron.sendMessage(frame, data, serialNo, readOnly);
	} catch (e) {
		saveConsoles(
			`${ERROR} ${MESSAGE_TRANSFER} emitMessage function ERROR : ${JSON.stringify(e)}`
		);
	}
	//  var Json = data;
	//  var serial_no = serialNo;
	//  sockets[serialNo]
	//   ? sockets[serialNo].emit("message", { frame, Json, serial_no, readOnly })
	//   : console.log(
	//      "message not send through socket.io as socket is not available serial number: " +
	//       serial_no +
	//       " frame: " +
	//       frame
	//     );
}

// const turnOnSocketListeners = async (soc, serial_no) => {
//  soc.on("connect", () => {
//   soc.emit("room", serial_no);
//   console.log("room id emited to device server: " + serial_no);
//  });
//  soc.on("connectstatus", async (status) => {
//   soc.id = serial_no;
//   let connectionData = {
//    data: status,
//    serial_no: soc.id,
//   };
//   console.log("device connection data from server: " + JSON.stringify(connectionData));
//   eventEmitter.emit("setConnection", connectionData);
//  });

//  soc.on("instantOnOffStatus", async (data) => {
//   console.log(data, "instantOnOffStatus");
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   console.log(Jsondata, "instantOnOffStatusJsondata");
//   messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("offline_info_json", async (data) => {
//   console.log("offline_info_json=========>", data);
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//  });

//  soc.on("geyserSession", async (data) => {
//   console.log("geyserSession=========>", data);
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//  });

//  soc.on("usageSession", async (data) => {
//   console.log("usageSession=========>", data);
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   console.log("usageSessionAnalytics", Jsondata, data.serial_no, SERVER);
//  });

//  soc.on("schedularConfig", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("acknowledgeMessage", async (data) => {
//   var ack_res = data;
//   decodePayload(ack_res.ack);
//  });
//  soc.on("current_devicestatus", async (data) => {
//   console.log(data, "current_devicestatus1");
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   console.log(Jsondata, "current_devicestatus");
//   messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("disconnect", (a) => {
//   soc.id = serial_no;
//   let connectionData = {
//    data: false,
//    serial_no: soc.id,
//   };
//   eventEmitter.emit("setConnection", connectionData);
//  });
//  soc.on("connect_error", (data) => {});
//  soc.on("reconnect", (reconnect) => {});
//  soc.on("connection_Authenticate", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  // saveConsole("connected to device server", "", "", "");
//  soc.on("appIDstatus", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("admn_provision", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("deviceInfo", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   console.log(Jsondata, "deviceInfo");
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("Energy_driver_Config", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("electricalMalfuncRecovery", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("device_info_decode", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("wifi_config_decode", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("updatedFirmwareStatus", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("periodic_status_parameter", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   console.log(Jsondata, "periodic_status_parameter");
//   messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("user_control_parameter", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("Periodic_notify_set_msg", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("device_ip_address", async (data) => {
//   let Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("low_high_voltage_threshold", async (data) => {
//   let Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });
//  soc.on("energy_saving_mode", async (data) => {
//   let Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//  });

//  soc.on("periodicTemperature", async (data) => {
//   // saveConsole(infoLog, JSFile, "Periodic Data", data);
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   console.log(Jsondata, "periodicTemperature");
//   messageDistributer(Jsondata, data.serial_no, SERVER);
//   // eventEmitter.emit("periodicTemperature", data);
//  });

//  soc.on("electricalUsage", async (data) => {
//   var Jsondata = await decodePayload(data.payload, data.serial_no);
//   // messageDistributer(Jsondata, data.serial_no, SERVER);
//   // eventEmitter.emit("electricalUsage", data);
//   // saveConsole(infoLog, JSFile, "Electrical Data", data);
//  });
// };
