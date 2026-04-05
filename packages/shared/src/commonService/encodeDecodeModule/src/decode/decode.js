import { decodeMessageSwitch } from "./decodeMessageSwitch";
import { splitBit } from "../helper";
import { getHeaderValues, getPayloadValues, getTailorValues } from "./metadata";

// import { receiveFrameAck } from "../../Utility_Layer/Settings_Helper";
import { saveConsole } from "../../../applicationLog";
import { setRemovedeviceack } from "../../../commonPojo";
import appEventEmitter from "../../../appEventEmitter";
import { receiveFrameAck } from "../../../../device_settings/src/helper/devicesettingsHelper";
export const decodePayload = async (arr, serialNo, isPairing, isBle) => {
	var checksum = await getTailorValues(arr);

	if (checksum == 0) {
		const header_length = 4;
		const { message_length, payloadLength, control_byte } = await getHeaderValues(
			arr.slice(0, header_length),
			header_length
		);
		const { payload, all_msg_data, payload_metadata } = await getPayloadValues(
			arr,
			payloadLength,
			header_length,
			message_length,
			isPairing,
			serialNo,
			isBle
		);
		//need to handle aes

		if ((await control_byte).ackReqSts) {
			appEventEmitter.emit("transactionBit", (await control_byte).transactionBit);
			//For factory reset needs to be enable below section
			receiveFrameAck((await control_byte).transactionBit, serialNo);

			appEventEmitter.emit("frameAck", (await control_byte).transactionBit);

			setRemovedeviceack((await control_byte).transactionBit);
			// clearAckMessage((await control_byte).transactionBit)
			msg = {
				id: -1,
				serialNo: serialNo,
				transactionbit: (await control_byte).transactionBit,
			};
			return [msg];
		} else {
			var messages = [];
			var msg_start = 0;

			for (var i = 0; i < message_length; i++) {
				var msg = {};
				var id_set_query = await splitBit(payload_metadata[i * 2], 7);
				var length = payload_metadata[i * 2 + 1] * 4;
				msg = {
					id: id_set_query[1],
					set_query: id_set_query[0],
					length_of_msg: length,
					data: all_msg_data.slice(msg_start, length + msg_start),
					serialNo: serialNo,
				};
				msg_start = length + msg_start;
				// msg['data'] = msg.data.length ? calculateMessageSwitch(msg) : {};
				msg["data"] = msg.data.length ? await decodeMessageSwitch(msg, isPairing) : {};
				msg["transactionbit"] = (await control_byte).transactionBit;
				messages.push(msg);
			}
			// var storage = await AsyncStorage.getItem('factorydetails');

			return messages;
		}
	} else {
		saveConsole("ERROR", "decode.js", "checksum failed", JSON.stringify(arr));
	}
};
