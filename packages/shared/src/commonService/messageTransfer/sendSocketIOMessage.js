// import { saveConsole } from "../../applicationLog/console";
// import { getAuthStatus, store, socketioEmit_Events, SERVER } from "@packages/shared";
// import { MODULE_NUMBER, CONSOLE_MODE, LOG_TYPE } from "../commonConfiguration/commonConstants";

// /**
//  *
//  * @param {*} frame - frame to send
//  * @param {*} serial_no serial number of device to send
//  * @param {*} interFace if not given application send message using current interface, else try to send using the specfic interface if interface changed message is ignored
//  * @param {*} auth if the parameter is set application does not care whether the device is authenticated
//  * @param {*} forceInterface if the parameter is set application does not care about change in interface try to send in that interface specfied
//  * @param {*} Msg_Id if the single msg id send as Number otherwise send as array
//  * @param {*} Trans_Id Trasaction id for the specific frame
//  * @param {*} Data What this actual data sent to device
//  * @returns
//  */
// export const sendSocketIO_Message = async (
// 	frame,
// 	serial_no,
// 	interFace,
// 	auth,
// 	forceInterface,
// 	Msg_Id,
// 	Trans_Id,
// 	Data
// ) => {
// 	return new Promise(async (resolve, reject) => {
// 		let authStatus;
// 		auth ? (authStatus = 1) : (authStatus = await getAuthStatus(serial_no));
// 		send_Message_After_Priority_Check(
// 			frame,
// 			serial_no,
// 			interFace,
// 			authStatus,
// 			forceInterface,
// 			Msg_Id,
// 			Trans_Id,
// 			Data
// 		)
// 			.then(
// 				(res) => {
// 					resolve(res);
// 				},
// 				(err) => {
// 					reject(err);
// 				}
// 			)
// 			.catch((error) => {
// 				reject(error);
// 			});
// 		/**
//     }
//     */
// 	});
// };

// const send_Message_After_Priority_Check = async (
// 	frame,
// 	serial_no,
// 	interFace = undefined,
// 	authStatus = undefined,
// 	forceInterface = undefined,
// 	Msg_Id,
// 	Trans_Id,
// 	Data
// ) => {
// 	return new Promise(async (resolve, reject) => {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[0],
// 			MODULE_NUMBER[2] + "0",
// 			`SEND Serial_No:${serial_no} Msg_Id: ${Msg_Id} Frame: ${frame} Trans_Id: ${Trans_Id} InterFace: ${interFace} Auth: ${authStatus} forceInterface: ${forceInterface} Data:${JSON.stringify(
// 				Data
// 			)}`
// 		);
// 		let currentConnection =
// 			store.getState().deviceStatus_state?.connection?.[serial_no]?.connection;
// 		let Json = Data;
// 		if (
// 			(currentConnection == false || !currentConnection) &&
// 			(interFace == undefined || interFace == SERVER)
// 		) {
// 			socketioEmit_Events({ frame, Json, serial_no, readOnly: false }, "8")
// 				.then((res) => {
// 					resolve(res);
// 				})
// 				.catch((err) => {
// 					reject(err);
// 				});
// 		} else {
// 			saveConsole(
// 				LOG_TYPE[1],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[2] + "8",
// 				`Data: couldn't send message to the device due to interface change currentConnection: ${currentConnection} interFace: ${interFace} authStatus: ${JSON.stringify(
// 					authStatus
// 				)}`
// 			);
// 		}
// 	});
// };

// // packages/shared/src/transport/sendSocketIOMessage.js

import { saveConsole } from "../applicationLog/console";
import { getAuthStatus, store, socketioEmit_Events, SERVER } from "../index";
import { MODULE_NUMBER, CONSOLE_MODE, LOG_TYPE } from "../commonConfiguration/commonConstants";

const _socketIO_send = async (
	frame,
	serial_no,
	interFace,
	authStatus,
	forceInterface,
	Msg_Id,
	Trans_Id,
	Data,
) => {
	return new Promise((resolve, reject) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[0],
			MODULE_NUMBER[2] + "0",
			`SEND Serial_No:${serial_no} Msg_Id:${Msg_Id} Frame:${frame} Trans_Id:${Trans_Id} InterFace:${interFace} Auth:${authStatus} forceInterface:${forceInterface} Data:${JSON.stringify(
				Data,
			)}`,
		);

		const currentConnection =
			store.getState().deviceStatus_state?.connection?.[serial_no]?.connection;

		console.log(currentConnection, "currentConnection");
		if (currentConnection == true && (interFace === undefined || interFace === SERVER)) {
			socketioEmit_Events({ frame, Json: Data, serial_no, readOnly: false }, "8")
				.then(resolve)
				.catch(reject);
		} else {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[6],
				MODULE_NUMBER[2] + "8",
				`Data: couldn't send — currentConnection:${currentConnection} interFace:${interFace} authStatus:${JSON.stringify(
					authStatus,
				)}`,
			);
			// match original behaviour — neither resolve nor reject when interface mismatch
		}
	});
};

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
export const sendSocketIOMessage = async (
	frame,
	serial_no,
	interFace,
	auth,
	forceInterface,
	Msg_Id,
	Trans_Id,
	Data,
) => {
	const authStatus = auth ? 1 : await getAuthStatus(serial_no);
	// console.log(
	// 	frame,
	// 	serial_no,
	// 	interFace,
	// 	authStatus,
	// 	forceInterface,
	// 	Msg_Id,
	// 	Trans_Id,
	// 	Data,
	// 	"sendSocketIOMessage=================>"
	// );
	return _socketIO_send(
		frame,
		serial_no,
		interFace,
		authStatus,
		forceInterface,
		Msg_Id,
		Trans_Id,
		Data,
	);
};
