import { decodeMessageSwitch } from "./decodeMessageSwitch";
import { splitBit } from "../helper";
import { getHeaderValues, getPayloadValues, getTailorValues } from "./metadata";
import EventEmitter from "react-native-eventemitter";
import { saveConsole } from "../../applicationLog/console";
import { setRemovedeviceack } from "../../pojoFile/common_pojo";
import { receiveFrameAck } from "../../Utility_Layer/Settings_Helper";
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
      EventEmitter.emit("transactionBit", (await control_byte).transactionBit);
     

      receiveFrameAck((await control_byte).transactionBit, serialNo);

      EventEmitter.emit("frameAck", (await control_byte).transactionBit);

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
