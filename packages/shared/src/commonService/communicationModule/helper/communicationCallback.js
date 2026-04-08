/**
 *
  @param {} serial_no
 * @description Only once App ID and authentication set in server connection.
 * This function having server related data send to device
 */

import appEventEmitter from "../../appEventEmitter";
import { saveConsole } from "../../applicationLog";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
	PRODUCT_TYPE,
} from "../../commonConfiguration/commonConstants";
import { admin_provisioning, server_Intial_Querydata } from "../../helper";
import { sendSocketIOMessage } from "../../messageTransfer/sendSocketIOMessage";
import { setLoader, store } from "../../redux";
import { SERVER } from "./communicationConfig";

let eventQueue = [];
let isProcessing = false;

const processQueue = () => {
	if (eventQueue.length === 0) {
		isProcessing = false;
		return;
	}

	isProcessing = true;

	initial_ServerConnection_Data1(eventQueue[0]);
	eventQueue.shift();

	setTimeout(() => {
		processQueue();
	}, 100);
};
export const initial_ServerConnection_Data = (serial_no, token_key, app_id, product_id) => {
	// Add the event data to the queue
	eventQueue.push({ serial_no, token_key, app_id, product_id });
	// Start processing if not already doing so
	if (!isProcessing) {
		processQueue();
	}
};

// /**
//  *
//  * @param {*} serial_No
//  */
// export const AI_ML_RequestCheck = async (serial_No) => {
// 	let Pre_AIML_Check = await getAsyncStorage("AI_ML_Schedule");
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[22] + "15",
// 		`Data: AI_ML_RequestCheck function ${serial_No} ${JSON.stringify(Pre_AIML_Check)}`,
// 	);
// 	if (Pre_AIML_Check && Pre_AIML_Check[serial_No]) {
// 		let diff_Value = new Date(Date.now()) - Pre_AIML_Check[serial_No].TimeStamp;
// 		diff_Value = Math.floor(diff_Value / (1000 * 60 * 60 * 24));
// 		if (diff_Value >= Cron_AI_ML_Diff_Date) {
// 			var { frame, trancact, data } = await device_info_query();
// 			sendMessage(frame, serial_No, undefined, undefined, undefined, 12, trancact, data)
// 				.then(async () => {
// 					Pre_AIML_Check[serial_No].TimeStamp = new Date(Date.now());
// 					await setAsyncStorage(["AI_ML_Schedule"], [Pre_AIML_Check]);
// 				})
// 				.catch((err) => {
// 					saveConsole(
// 						LOG_TYPE[2],
// 						CONSOLE_MODE[6],
// 						MODULE_NUMBER[22] + "16",
// 						`Error: Error occured AI_ML_Request Check ${JSON.stringify(err)}`,
// 					);
// 				});
// 		}
// 	} else {
// 		Pre_AIML_Check = Pre_AIML_Check ? Pre_AIML_Check : {};
// 		var { frame, trancact, data } = await device_info_query();
// 		sendMessage(frame, serial_No, undefined, undefined, undefined, 12, trancact, data)
// 			.then(async () => {
// 				Pre_AIML_Check[serial_No] = {
// 					TimeStamp: new Date(Date.now()),
// 				};
// 				await setAsyncStorage(["AI_ML_Schedule"], [Pre_AIML_Check]);
// 			})
// 			.catch((err) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[22] + "17",
// 					`Error : Error occured AI_ML_Request check ${JSON.stringify(err)}`,
// 				);
// 			});
// 	}
// };

export const initial_ServerConnection_Data1 = async (
	serial_no,
	token_key,
	app_id,
	product_id,
) => {
	// let { serial_no, token_key, app_id } = data;
	// isauth_done = true;
	appEventEmitter.emit("AuthenticationSuccessCheck", serial_no);
	appEventEmitter.emit("device_schedule_updated");
	appEventEmitter.emit("loaderCallFunc", serial_no, false, 0, 0);
	appEventEmitter.emit("deviceAuthStatusCallFunc", serial_no, true, 2);
	store.dispatch(setLoader(false));
	var { frame, trancact } = await server_Intial_Querydata(serial_no, product_id);
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[13] + "6",
		`APPLICATION INITIAL QUERY VIA SERVER CONNECTIVITY ${JSON.stringify(frame)} ${serial_no}`,
	);

	sendSocketIOMessage(
		frame,
		serial_no,
		SERVER,
		undefined,
		undefined,
		[46, 48, 47],
		trancact,
		"",
	);

	// device_buffer(serial_no);
	//QUERY admin user or not

	//Need serial number and product type mapping in redux
	if (PRODUCT_TYPE != "5") {
		let admin_verify = await admin_provisioning({
			token: token_key,
			app_id: app_id,
			set1: 1,
			set2: 1,
		});
		sendSocketIOMessage(
			admin_verify.frame,
			serial_no,
			SERVER,
			undefined,
			undefined,
			36,
			admin_verify.trancact,
			admin_verify.data,
		);
	}

	// // AI_ML_RequestCheck(serial_no);
	// setTimeout(() => {
	// 	Siri_Shortcuts.handleVAAction(serial_no);
	// }, 1000);
	//Need to integrate evenemitter for siri in mobile trigger.
};
