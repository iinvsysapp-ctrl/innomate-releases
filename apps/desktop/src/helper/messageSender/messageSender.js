import { INFO, MESSAGE_TRANSFER } from "../../core/Constant.js";
import { saveConsoles } from "../../core/logManager.js";
import { emitMessage } from "../../Socket/socketio.js";

export const sendMessage = async (frame, serial_no, a, b, c, msg_id, trancact, data) => {
	try {
		saveConsoles(
			`${INFO} ${MESSAGE_TRANSFER} send Message ${frame} ${serial_no} ${msg_id} ${trancact} ${JSON.stringify(data)}`
		);
		emitMessage(frame, {}, serial_no, false);
	} catch (err) {
		console.log("Error in sendMessage:", err);
	}
};
