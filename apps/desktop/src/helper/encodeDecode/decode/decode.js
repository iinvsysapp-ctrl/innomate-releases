import { decodeMessageSwitch } from "./decodeMessageSwitch.js";
import { splitBit } from "../../helper.js";
import { getHeaderValues, getPayloadValues, getTailorValues } from "./metadata.js";
// import EventEmitter from "react-native-eventemitter";
import eventEmitter from "../../../store/eventemitter.js";
// import { saveConsole } from "../../applicationLog/console";
import { setRemovedeviceack } from "../../pojoFile/common_pojo.js";
export const decodePayload = async (arr, serialNo, isPairing, isBle) => {
 var checksum = await getTailorValues(arr);
 // console.log("checksum", checksum);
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
  // console.log(message_length)
  // console.log(payloadLength)
  // console.log(payload)
  if ((await control_byte).ackReqSts) {
   eventEmitter.emit("transactionBit", (await control_byte).transactionBit);
   // console.log(
   //   "control_byte.transactionBit ++++++++++++++++++++++++",
   //   (await control_byte).transactionBit
   // );
   eventEmitter.emit("frameAck", (await control_byte).transactionBit);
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

   // console.log("------", message_length);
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
    // console.log("...............................msg", serialNo);
    msg["data"] = msg.data.length ? await decodeMessageSwitch(msg, isPairing) : {};
    msg["transactionbit"] = (await control_byte).transactionBit;
    // console.log(msg,'msg===========================>')
    messages.push(msg);
    // console.log('msg',msg);
   }
   // var storage = await AsyncStorage.getItem('factorydetails');
   // console.log({storage});
   // console.log("msg +++++", messages);
   return messages;
  }
 } else {
  // console.log("checksum failed");
  //   saveConsole("ERROR", "decode.js", "checksum failed", "");
 }
};
