import {
	log,
	getSecurity_context,
	getSerialNoMacAdd,
	getConnection_SecurityStatus,
	getConnection_RandomNumber,
	getBufferTemp,
	setBufferTemp,
	getAuthStatus,
	getPayloadValues,
	getHeaderValues,
	headerWithControlByte,
	tailor,
	socketioEmit_Events,
} from "@packages/shared";
import { BLEWriteMessages } from "./bleMessageSender";
import { sendThroughLocalSockets } from "../../Pairing_Communication_Module/Communication_Module/tcpSocket/Socket";
import { encrypt_data } from "../../BluetoothSecurity/security";
import { BLESECURITY } from "../../../constants";
import {
	BLE,
	WIFI,
	MDNS,
	SERVER,
} from "../../Pairing_Communication_Module/config/communicationConfig";
import { messageFlowState } from "./messageFlowControl";
import ConnectionHandler from "../../Pairing_Communication_Module/Communication_Module/establish_Communication";
import { getAsyncStorage } from "../../commonFunctions/common_appStateHandler";
import {} from "../../commonConfiguration/commonConstants";
const JSName = "messageSender.js";
let localBufferMessage;

/**
 *
 * @param {*} frame - frame to send
 * @param {*} serial_no serial number of device to send
 * @param {*} interFace if not given application send message using current interface, else try to send using the specfic interface if interface changed message is ignored
 * @param {*} auth if the parameter is set application does not care whether the device is authenticated
 * @param {*} forceInterface if the parameter is set application does not care about change in interface try to send in that interface specfied
 * @param {*} Msg_Id if the single msg id send as Number otherwise send as array
 * @param {*} Trans_Id Trasaction id for the specific frame
 * @param {*} Data What this actual data sent to device
 * @returns
 */
export const sendMessage = async (
	frame,
	serial_no,
	interFace,
	auth,
	forceInterface,
	Msg_Id,
	Trans_Id,
	Data,
) => {
	//console.error("sdgsadfajsfj");
	return new Promise(async (resolve, reject) => {
		let authStatus;
		auth ? (authStatus = 1) : (authStatus = await getAuthStatus(serial_no));
		send_Message_After_Priority_Check(
			frame,
			serial_no,
			false,
			interFace,
			authStatus,
			forceInterface,
			Msg_Id,
			Trans_Id,
			Data,
		)
			.then(
				(res) => {
					resolve(res);
				},
				(err) => {
					reject(err);
				},
			)
			.catch((error) => {
				reject(error);
			});
		/**
    }
    */
	});
};

const send_Message_After_Priority_Check = async (
	frame,
	serial_no,
	fromBuffer,
	interFace = undefined,
	authStatus = undefined,
	forceInterface = undefined,
	Msg_Id,
	Trans_Id,
	Data,
) => {
	return new Promise(async (resolve, reject) => {
		log.send(serial_no, Msg_Id, frame, Trans_Id, interFace, JSON.stringify(Data));
		let currentConnection = ConnectionHandler.messageSendingStatus.get(serial_no);
		forceInterface ? (interFace ? (currentConnection = interFace) : null) : null;
		// saveConsole(
		//   LOG_TYPE[0],
		//   CONSOLE_MODE[6],
		//   MODULE_NUMBER[2] + "1",
		//   `Data: Current_Connectivity_Mode: ${JSON.stringify(currentConnection)}`
		// );
		// saveConsole(infoLog, JSName, "authStatus ", authStatus);

		if (messageFlowState) {
			if (
				currentConnection == BLE &&
				(interFace == undefined || interFace == BLE) &&
				(authStatus == undefined || authStatus)
			) {
				//**********************SECURITY CHANGES**************************/
				var securityState = getConnection_SecurityStatus(serial_no);
				if (BLESECURITY && currentConnection == BLE && securityState) {
					//  saveConsole("InfoLog", JSName, "ACTUAL FRAME IN SEND MESSAGE:===========>", frame);
					frame = await encryptFrameData(frame, false, serial_no);
				}
				//**********************SECURITY CHANGES**************************/
				let mac_address = await getSerialNoMacAdd(serial_no);
				log.sys("Sending BLE write message in connectivity", {
					mac_address,
					frame: JSON.stringify(frame),
				});
				BLEWriteMessages(serial_no, mac_address, frame)
					.then(
						(res) => {
							fromBuffer ? delete_buffer_message(serial_no) : null;
							resolve(res);
						},
						(err) => {
							fromBuffer ? delete_buffer_message(serial_no) : null;
							//  saveConsole("InfoLog", JSName, "send through BLE failed 6", err);
							log.err("Send through BLE failed 6", err);
							reject(err);
						},
					)
					.catch((error) => {
						fromBuffer ? delete_buffer_message(serial_no) : null;
						log.err("Send through BLE failed 7", error);
						reject(error);
					});
			} else if (
				(currentConnection == WIFI &&
					(interFace == undefined || interFace == WIFI) &&
					(authStatus == undefined || authStatus)) ||
				(currentConnection == MDNS &&
					(interFace == undefined || interFace == MDNS) &&
					(authStatus == undefined || authStatus))
			) {
				log.sys("Sending WiFi write message in connectivity", {
					serial_no,
					frame: JSON.stringify(frame),
				});
				sendThroughLocalSockets(frame, serial_no)
					.then(
						() => {
							fromBuffer ? delete_buffer_message(serial_no) : null;
							resolve("WiFi Sent Success || if condition || WiFi send message 1");
						},
						(error) => {
							fromBuffer ? delete_buffer_message(serial_no) : null;
							log.err("WiFi send message c", error);
							reject(error);
						},
					)
					.catch((err) => {
						fromBuffer ? delete_buffer_message(serial_no) : null;
						log.err("WiFi send message d", err);
						reject(err);
					});
			} else if (
				(currentConnection == false || !currentConnection) &&
				(interFace == undefined || interFace == SERVER)
			) {
				// emitMessage(frame, {}, serial_no, false)
				socketioEmit_Events({ frame, data: {}, serial_no, readOnly: false }, "8")
					.then((res) => {
						resolve(res);
					})
					.catch((err) => {
						reject(err);
					});
			} else {
				log.sys(
					"couldn't send message to the device due to interface change currentConnection: interFace: authStatus",
					{ currentConnection, interFace, data3: authStatus },
				);
			}
		} else {
			log.sys("MessageFlowState is false", serial_no);
			fromBuffer ? delete_buffer_message(serial_no) : null;
			// reject();
		}
	});
};

const messageBuffer = async (frame, serial_no, priorityState) => {
	return new Promise(async (resolve, reject) => {
		// saveConsole("InfoLog", JSName,"Step 2 || messageBuffer function called")
		await update_buffer_message(frame, serial_no, priorityState);
		let localMessage = await read_message_from_buffer();
		send_message_From_Buffer(localMessage, serial_no)
			.then(
				(res) => {
					// saveConsole("InfoLog", JSName, "Step 3 || send through BLE success - messageBuffer");
					resolve(res);
				},
				(err) => {
					log.err("send through BLE failed 16", err);
					reject(err);
				},
			)
			.catch((error) => {
				log.err("send through BLE failed 17", error);
				reject(error);
			});
	});
};

export const send_message_From_Buffer = async (localMessage, serial_no) => {
	return new Promise(async (resolve, reject) => {
		if (localMessage[serial_no].length > 0) {
			for (x in localMessage[serial_no]) {
				send_Message_After_Priority_Check(localMessage[serial_no][x].MessageFrame, serial_no, true)
					.then(
						(res) => {
							// saveConsole("InfoLog", JSName, "Step 3 || send through BLE success - send_message_From_Buffer");
							resolve(res);
						},
						(err) => {
							log.err("send through BLE failed 18", err);
							reject(err);
						},
					)
					.catch((error) => {
						log.err("send through BLE failed 19", error);
						reject(error);
					});
			}
		}
	});
};

const delete_buffer_message = async (serial_no) => {
	let buffer = await read_message_from_buffer();
	var removedBuffer = await buffer[serial_no].shift();
	setBufferTemp(removedBuffer);
};

const update_buffer_message = async (localBufferMessage, serial_no, priorityState) => {
	let messageTemplate = {
		MessagePriority: priorityState,
		MessageFrame: localBufferMessage,
	};
	let buffer = await read_message_from_buffer();
	buffer[serial_no]
		? buffer[serial_no].push(messageTemplate)
		: ((buffer[serial_no] = []), buffer[serial_no].push(messageTemplate));
	setBufferTemp(buffer);
};

export const read_message_from_buffer = async () => {
	var buffertemp = getBufferTemp();
	if (buffertemp == null) {
		localBufferMessage = await getAsyncStorage("MessageBuffer");
		localBufferMessage = localBufferMessage ? localBufferMessage : {};
	}
	return localBufferMessage;
};
export const encryptFrameData = async (frame, isPairing, serial_no) => {
	// const seprate = false;
	const header_length = 4;
	const { message_length, payloadLength, control_byte } = await getHeaderValues(
		frame.slice(0, header_length),
		header_length,
	);

	const { payload, all_msg_data, payload_metadata } = await getPayloadValues(
		frame,
		payloadLength,
		header_length,
		message_length,
		false,
	);
	var payload_value = payload;
	var getrandom_Data = getSecurity_context();

	if (isPairing && getrandom_Data?.default?.security_status) {
		var random_number = getrandom_Data?.default.random_number;
		// saveConsole("Pairing randomnumber in encrypt:", random_number);
	}
	var securitystate = getConnection_SecurityStatus(serial_no);
	if (!isPairing && serial_no && securitystate) {
		var random_number = getConnection_RandomNumber(serial_no);
		// saveConsole(
		//   "infoLog",
		//   "connectivity randomnumber in encrypt:",
		//   random_number
		// );
	}
	var encrypted_payload = await encrypt_data(payload_value, random_number);

	// saveConsole(
	//   "InfoLog",
	//   JSName,
	//   "Secured Status  Encode Is :: True",
	//   encrypted_payload
	// );
	// payload = parseInt(payload);
	var temp = [];
	encrypted_payload.forEach(function (element) {
		temp.push(element);
	});

	// payload = temp;
	var { arr } = await headerWithControlByte(message_length, temp, frame[3]);
	var bleframe = await tailor(arr);
	return bleframe;
};
