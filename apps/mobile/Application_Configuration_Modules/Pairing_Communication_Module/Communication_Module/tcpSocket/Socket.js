// import { messageDistributer } from "../../../Common_MessageDistributer/MessageDistributer";
import EventEmitter from "react-native-eventemitter";
import { Buffer } from "buffer";
import {
	messageStore,
	refreshMessgeStore,
	socketPingMessage,
	messageDistributer,
	log,
} from "@packages/shared";
// import { socketPingMessage } from "../../helper/functionJson";
import {
	SOCKET_PING_RESPONSE_TIME,
	SOCKET_PING_TIME0,
	SOCKET_PING_TIME1,
} from "../../config/communicationConfig";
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
		try {
			clients[serial_no].write(Buffer.from(frame));
		} catch (error) {
			log.err("sendThroughLocalSockets: socket write", error);
		}
	} else {
		log.sys("client information is not avaliable to send message for serial number", serial_no);
	}
};
export const destroyClient = async (serial_no) => {
	log.sys("DESTROYING ALL THE CLIENTS - FUNCTION CALLED", serial_no);
	for (var x in clients) {
		if (clients[x]?.timeout) {
			clearTimeout(clients[x].timeout);
		}
		if (clients[x].fallback) {
			clearTimeout(clients[x].fallback);
		}
		try {
			clients[x].destroy();
		} catch (error) {
			log.err("destroyClient: socket destroy", error);
		}
	}
	clients = {};
};

export const createLocalSocket_New = async (client, serial, func) => {
	if (!clients.hasOwnProperty(serial)) {
		client.tym = setTimeout(async () => {
			try {
				if (client.localPort) {
					client.destroy();
					log.sys("destroyed client since there is no response", client.id);
				}
			} catch (err) {
				log.err("createLocalSocket_New destroy client on no response", err);
			}
		}, SOCKET_PING_RESPONSE_TIME);

		client.socketAliveTimer0 = setTimeout(async () => {
			try {
				if (client.localPort) {
					let { frame } = await socketPingMessage();
					sendThroughLocalSockets(frame, client.id);
					log.sys("send socket alive message attempt-1, frame: serial number", {
						frame: JSON.stringify(frame),
						id: client.id,
					});
				}
			} catch (err) {
				log.err("createLocalSocket_New send socket alive attempt-1", err);
			}
		}, SOCKET_PING_TIME0);

		client.socketAliveTimer1 = setTimeout(async () => {
			try {
				if (client.localPort) {
					let { frame } = await socketPingMessage();
					sendThroughLocalSockets(frame, client.id);
					log.sys("send socket alive message attempt-2, frame: serial number", {
						frame: JSON.stringify(frame),
						id: client.id,
					});
				}
			} catch (err) {
				log.err("createLocalSocket_New send socket alive attempt-2", err);
			}
		}, SOCKET_PING_TIME1);

		clients[serial] = client;
		client.on("data", async (data) => {
			try {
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
							log.sys("destroyed client since there is no response", client.id);
						}
					} catch (err) {
						log.err("createLocalSocket_New on-data destroy client on no response", err);
					}
				}, SOCKET_PING_RESPONSE_TIME);

				client.socketAliveTimer0 = setTimeout(async () => {
					try {
						if (client.localPort) {
							let { frame } = await socketPingMessage();
							sendThroughLocalSockets(frame, client.id);
							log.sys("send socket alive message attempt-1, frame: serial number", {
								frame: JSON.stringify(frame),
								id: client.id,
							});
						}
					} catch (err) {
						log.err("createLocalSocket_New on-data send socket alive attempt-1", err);
					}
				}, SOCKET_PING_TIME0);

				client.socketAliveTimer1 = setTimeout(async () => {
					try {
						if (client.localPort) {
							let { frame } = await socketPingMessage();
							// saveConsole("send socket alive message attempt-2", frame, "Serial number ==> ", client.id);
							sendThroughLocalSockets(frame, client.id);
							log.sys("send socket alive message attempt-2, frame: serial number", {
								frame: JSON.stringify(frame),
								id: client.id,
							});
						}
					} catch (err) {
						log.err("createLocalSocket_New on-data send socket alive attempt-2", err);
					}
				}, SOCKET_PING_TIME1);
				log.sys("Raw data from Socket for serial number", { a, id: client.id });
				var payload = await messageStore(a, client.id, "SOCKET");
				if (payload) {
					for (var i = 0; i < payload.length; i++) {
						messageDistributer(payload[i], client.id, client.interface);
					}
				}
			} catch (error) {
				log.err("createLocalSocket_New on-data: socket data handling", error);
			}
		});
		client.on("close", async () => {
			log.sys("client closed for serial number for serial number", client.id);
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
			log.err("client closed due to serial number", { err, id: client.id });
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
		log.sys("socket already exist for serial number", serial);
	}
};

export const destroyParticularClient = async (serial_Number) => {
	log.sys("DESTROY CLIENT FOR PARTICULAR SERIAL NO", serial_Number);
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
		log.sys("NO SOCKET FOUND IN TCP CLIENT PHOOL WITH SERIAL NO", {
			serial_Number,
			clients: JSON.stringify(clients),
		});
	}
};
