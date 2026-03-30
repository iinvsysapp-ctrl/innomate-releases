import { messageDistributer } from "../../../Common_MessageDistributer/MessageDistributer";
import EventEmitter from "react-native-eventemitter";
import { Buffer } from "buffer";
import { saveConsole } from "../../../applicationLog/console";
import {
	messageStore,
	refreshMessgeStore,
} from "../../../encode_decode_Module/decode/checkFrame";
// import { socketPingMessage } from "../../helper/functionJson";
import {
	SOCKET_PING_RESPONSE_TIME,
	SOCKET_PING_TIME0,
	SOCKET_PING_TIME1,
} from "../../config/communicationConfig";
import {
	CONSOLE_MODE,
	HARDWARE_TYPE,
	LOG_TYPE,
} from "../../../commonConfiguration/commonConstants";
import { socketPingMessage } from "@packages/shared";
import { localsetConnectionFunc1 } from "../../../Utility_Layer/home_helper";
var jsname = "socket.js";
var createdby = "dharani";
var clients = {};
var timeout;
// var retry = 0
var messageCount = 0;
var totalLength = 0;
const logTag = "LOG";
const JSFile = "socket ";
const errorTag = "ERROR";

function toArrayBuffer(buf) {
	var ab = new ArrayBuffer(buf.length);
	var view = new Uint8Array(ab);
	for (var i = 0; i < buf.length; ++i) {
		view[i] = buf[i];
	}
	return view;
}
export const sendThroughLocalSockets = async (frame, serial_no) => {
	if (clients[serial_no]) {
		clients[serial_no].write(Buffer.from(frame));
	} else {
		saveConsole(
			LOG_TYPE[3],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKET,
			"client information is not avaliable to send message for serial number: " + serial_no,
		);
	}
};
export const destroyClient = async (serial_no) => {
	saveConsole(
		LOG_TYPE[3],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.WIFI,
		`DESTROYING ALL THE CLIENTS - FUNCTION CALLED ${serial_no}`,
	);
	for (var x in clients) {
		if (clients[x]?.timeout) {
			clearTimeout(clients[x].timeout);
		}
		if (clients[x].fallback) {
			clearTimeout(clients[x].fallback);
		}
		clients[x].destroy();
	}
	clients = {};
};

export const createLocalSocket_New = async (client, serial, func) => {
	if (!clients.hasOwnProperty(serial)) {
		client.tym = setTimeout(async () => {
			try {
				if (client.localPort) {
					client.destroy();
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.SOCKET,
						"destroyed client since there is no response " + client.id,
					);
				}
			} catch (err) {}
		}, SOCKET_PING_RESPONSE_TIME);

		client.socketAliveTimer0 = setTimeout(async () => {
			try {
				if (client.localPort) {
					let { frame } = await socketPingMessage();
					sendThroughLocalSockets(frame, client.id);
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.SOCKET,
						"send socket alive message attempt-1, frame: " +
							JSON.stringify(frame) +
							" serial number: " +
							client.id,
					);
				}
			} catch (err) {}
		}, SOCKET_PING_TIME0);

		client.socketAliveTimer1 = setTimeout(async () => {
			try {
				if (client.localPort) {
					let { frame } = await socketPingMessage();
					sendThroughLocalSockets(frame, client.id);
					saveConsole(
						LOG_TYPE[1],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.SOCKET,
						"send socket alive message attempt-2, frame: " +
							JSON.stringify(frame) +
							" serial number: " +
							client.id,
					);
				}
			} catch (err) {}
		}, SOCKET_PING_TIME1);

		clients[serial] = client;
		client.on("data", async (data) => {
			var a = toArrayBuffer(data);
			if (client.tym) {
				clearTimeout(client.tym);
			}
			if (client.socketAliveTimer0) {
				clearTimeout(client.socketAliveTimer0);
			}
			if (client.socketAliveTimer1) {
				clearTimeout(client.socketAliveTimer1);
			}
			client.tym = setTimeout(async () => {
				try {
					if (client.localPort) {
						client.destroy();
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE[7],
							HARDWARE_TYPE.SOCKET,
							"destroyed client since there is no response " + client.id,
						);
					}
				} catch (err) {}
			}, SOCKET_PING_RESPONSE_TIME);

			client.socketAliveTimer0 = setTimeout(async () => {
				try {
					if (client.localPort) {
						let { frame } = await socketPingMessage();
						sendThroughLocalSockets(frame, client.id);
						saveConsole(
							LOG_TYPE[0],
							CONSOLE_MODE[7],
							HARDWARE_TYPE.SOCKET,
							"send socket alive message attempt-1, frame: " +
								JSON.stringify(frame) +
								" serial number: " +
								client.id,
						);
					}
				} catch (err) {}
			}, SOCKET_PING_TIME0);

			client.socketAliveTimer1 = setTimeout(async () => {
				try {
					if (client.localPort) {
						let { frame } = await socketPingMessage();
						// saveConsole("send socket alive message attempt-2", frame, "Serial number ==> ", client.id);
						sendThroughLocalSockets(frame, client.id);
						saveConsole(
							LOG_TYPE[1],
							CONSOLE_MODE[7],
							HARDWARE_TYPE.SOCKET,
							"send socket alive message attempt-2, frame: " +
								JSON.stringify(frame) +
								" serial number: " +
								client.id,
						);
					}
				} catch (err) {}
			}, SOCKET_PING_TIME1);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.SOCKET,
				"Raw data from Socket " + JSON.stringify(a) + " for serial number: " + client.id,
			);
			var payload = await messageStore(a, client.id, "SOCKET");
			if (payload) {
				for (var i = 0; i < payload.length; i++) {
					messageDistributer(payload[i], client.id, client.interface);
				}
			}
		});
		client.on("close", async () => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.SOCKET,
				"client closed for serial number for serial number: " + client.id,
			);
			var data = {};
			data.data = false;
			data.serial_no = client.id;
			if (client.id != undefined) {
				localsetConnectionFunc1(data);
				refreshMessgeStore(client.id, "SOCKET");
			}
			func(client.remoteAddress, client.id);
			if (client.tym) {
				clearTimeout(client.tym);
			}
			if (client.socketAliveTimer0) {
				clearTimeout(client.socketAliveTimer0);
			}
			if (client.socketAliveTimer1) {
				clearTimeout(client.socketAliveTimer1);
			}
			if (clients.hasOwnProperty(serial)) {
				delete clients[serial];
			}
		});
		client.on("error", async (err) => {
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.SOCKET,
				"client closed due to error: " + JSON.stringify(err) + " for serial number: " + client.id,
			);
			if (client?.tym) {
				clearTimeout(client.tym);
			}
			if (client.socketAliveTimer0) {
				clearTimeout(client.socketAliveTimer0);
			}
			if (client.socketAliveTimer1) {
				clearTimeout(client.socketAliveTimer1);
			}
			if (clients.hasOwnProperty(serial)) {
				delete clients[serial];
			}
			var data = {};
			data.data = false;
			data.serial_no = client.id;
			if (client.id != undefined) {
				localsetConnectionFunc1(data);
			}
		});
	} else {
		saveConsole(
			LOG_TYPE[3],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKET,
			"socket already exist for serial number: " + serial,
		);
	}
};

export const destroyParticularClient = async (serial_Number) => {
	saveConsole(
		LOG_TYPE[3],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.SOCKET,
		"DESTROY CLIENT FOR PARTICULAR SERIAL NO: " + serial_Number,
	);
	if (clients.hasOwnProperty(serial_Number)) {
		if (clients[serial_Number]?.timeout) {
			clearTimeout(clients[serial_Number].timeout);
		}
		if (clients[serial_Number].fallback) {
			clearTimeout(clients[serial_Number].fallback);
		}
		clients[serial_Number]?.destroy();
		delete clients[serial_Number];
	} else {
		saveConsole(
			LOG_TYPE[3],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.SOCKET,
			"NO SOCKET FOUND IN TCP CLIENT PHOOL WITH SERIAL NO: " +
				serial_Number +
				JSON.stringify(clients),
		);
	}
};
