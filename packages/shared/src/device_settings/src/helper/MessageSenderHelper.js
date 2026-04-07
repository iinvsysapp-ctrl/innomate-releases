// import { getAuthStatus } from "../../../commonService/commonPojo/common_pojo";

// export const sendMessage = async (
// 	frame,
// 	serial_no,
// 	interFace,
// 	auth,
// 	forceInterface,
// 	Msg_Id,
// 	Trans_Id,
// 	Data,
// ) => {
// 	//console.error("sdgsadfajsfj");
// 	return new Promise(async (resolve, reject) => {
// 		let authStatus;
// 		auth ? (authStatus = 1) : (authStatus = await getAuthStatus(serial_no));
// 		send_Message_After_Priority_Check(
// 			frame,
// 			serial_no,
// 			false,
// 			interFace,
// 			authStatus,
// 			forceInterface,
// 			Msg_Id,
// 			Trans_Id,
// 			Data,
// 		)
// 			.then(
// 				(res) => {
// 					resolve(res);
// 				},
// 				(err) => {
// 					reject(err);
// 				},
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
// 	fromBuffer,
// 	interFace = undefined,
// 	authStatus = undefined,
// 	forceInterface = undefined,
// 	Msg_Id,
// 	Trans_Id,
// 	Data,
// ) => {
// 	return new Promise(async (resolve, reject) => {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[0],
// 			MODULE_NUMBER[2] + "0",
// 			`SEND Serial_No:${serial_no} Msg_Id: ${Msg_Id} Frame: ${frame} Trans_Id: ${Trans_Id} InterFace: ${interFace} Auth: ${authStatus} forceInterface: ${forceInterface} Data:${JSON.stringify(
// 				Data,
// 			)}`,
// 		);
// 		let currentConnection = ConnectionHandler.messageSendingStatus.get(serial_no);
// 		forceInterface ? (interFace ? (currentConnection = interFace) : null) : null;
// 		// saveConsole(
// 		//   LOG_TYPE[0],
// 		//   CONSOLE_MODE[6],
// 		//   MODULE_NUMBER[2] + "1",
// 		//   `Data: Current_Connectivity_Mode: ${JSON.stringify(currentConnection)}`
// 		// );
// 		// saveConsole(infoLog, JSName, "authStatus ", authStatus);

// 		if (messageFlowState) {
// 			if (
// 				currentConnection == BLE &&
// 				(interFace == undefined || interFace == BLE) &&
// 				(authStatus == undefined || authStatus)
// 			) {
// 				//**********************SECURITY CHANGES**************************/
// 				var securityState = getConnection_SecurityStatus(serial_no);
// 				if (BLESECURITY && currentConnection == BLE && securityState) {
// 					//  saveConsole("InfoLog", JSName, "ACTUAL FRAME IN SEND MESSAGE:===========>", frame);
// 					frame = await encryptFrameData(frame, false, serial_no);
// 				}
// 				//**********************SECURITY CHANGES**************************/
// 				let mac_address = await getSerialNoMacAdd(serial_no);
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[2] + "2",
// 					`Data: Sending BLE write message in connectivity ${mac_address} ${JSON.stringify(frame)}`,
// 				);
// 				BLEWriteMessages(serial_no, mac_address, frame)
// 					.then(
// 						(res) => {
// 							fromBuffer ? delete_buffer_message(serial_no) : null;
// 							resolve(res);
// 						},
// 						(err) => {
// 							fromBuffer ? delete_buffer_message(serial_no) : null;
// 							//  saveConsole("InfoLog", JSName, "send through BLE failed 6", err);
// 							saveConsole(
// 								LOG_TYPE[2],
// 								CONSOLE_MODE[6],
// 								MODULE_NUMBER[2] + "3",
// 								`Data: Send through BLE failed 6 ${JSON.stringify(err)}`,
// 							);
// 							reject(err);
// 						},
// 					)
// 					.catch((error) => {
// 						fromBuffer ? delete_buffer_message(serial_no) : null;
// 						saveConsole(
// 							LOG_TYPE[2],
// 							CONSOLE_MODE[6],
// 							MODULE_NUMBER[2] + "4",
// 							`Data: Send through BLE failed 7 ${JSON.stringify(error)}`,
// 						);
// 						reject(error);
// 					});
// 			} else if (
// 				(currentConnection == WIFI &&
// 					(interFace == undefined || interFace == WIFI) &&
// 					(authStatus == undefined || authStatus)) ||
// 				(currentConnection == MDNS &&
// 					(interFace == undefined || interFace == MDNS) &&
// 					(authStatus == undefined || authStatus))
// 			) {
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[2] + "5",
// 					`Data: Sending WiFi write message in connectivity ${serial_no} ${JSON.stringify(frame)}`,
// 				);
// 				sendThroughLocalSockets(frame, serial_no)
// 					.then(
// 						() => {
// 							fromBuffer ? delete_buffer_message(serial_no) : null;
// 							resolve("WiFi Sent Success || if condition || WiFi send message 1");
// 						},
// 						(error) => {
// 							fromBuffer ? delete_buffer_message(serial_no) : null;
// 							saveConsole(errorTag, JSFile, " WiFi send message error c: ", error);
// 							saveConsole(
// 								LOG_TYPE[2],
// 								CONSOLE_MODE[6],
// 								MODULE_NUMBER[2] + "6",
// 								`Data: WiFi send message error c ${JSON.stringify(error)}`,
// 							);
// 							reject(error);
// 						},
// 					)
// 					.catch((err) => {
// 						fromBuffer ? delete_buffer_message(serial_no) : null;
// 						saveConsole(
// 							LOG_TYPE[2],
// 							CONSOLE_MODE[6],
// 							MODULE_NUMBER[2] + "7",
// 							`Data: WiFi send message error d: ${JSON.stringify(err)}`,
// 						);
// 						reject(err);
// 					});
// 			} else if (
// 				(currentConnection == false || !currentConnection) &&
// 				(interFace == undefined || interFace == SERVER)
// 			) {
// 				emitMessage(frame, {}, serial_no, false)
// 					.then((res) => {
// 						resolve(res);
// 					})
// 					.catch((err) => {
// 						reject(err);
// 					});
// 			} else {
// 				saveConsole(
// 					LOG_TYPE[1],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[2] + "8",
// 					`Data: couldn't send message to the device due to interface change currentConnection: ${currentConnection} interFace: ${interFace} authStatus: ${JSON.stringify(
// 						authStatus,
// 					)}`,
// 				);
// 			}
// 		} else {
// 			saveConsole(
// 				LOG_TYPE[1],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[2] + "9",
// 				`Data: MessageFlowState is false ${serial_no}`,
// 			);
// 			saveConsole("InfoLog", JSName, "messageFlowState is false");
// 			fromBuffer ? delete_buffer_message(serial_no) : null;
// 			// reject();
// 		}
// 	});
// };
