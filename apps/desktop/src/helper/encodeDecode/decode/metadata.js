import { mergeBit, splitBit, splitSingleBit } from "../../helper.js";
// import {
//  getSecurity_context,
//  getConnection_SecurityStatus,
//  getConnection_RandomNumber,
// } from "../../pojoFile/common_pojo";
// import { decrypt_data } from "../../BluetoothSecurity/security";
// import { BLESECURITY } from "../../../constants";

//JS Name
var JSName = "metadata.js";

export const getHeaderValues = async (headerValues, headerLength) => {
 // export function getHeaderValues(headerValues, headerLength){
 var metadata = await splitBit(headerValues[2], headerLength);
 var message_length = metadata[1];
 var payload_length_word = await mergeBit(metadata[0], headerValues[1], 8);
 var payloadLength = payload_length_word * 4;
 var control_byte = await controlByte(headerValues[3]);
 return { message_length, payload_length_word, payloadLength, control_byte };
};

export const getPayloadValues = async (
 arr,
 payloadLength,
 header_length,
 message_length,
 isPairing,
 serial_number,
 isBle
) => {
 var payload = arr.slice(header_length, payloadLength + header_length);
 // console.log("Overall payload without header and trailer", payload);
 // saveConsole(
 //   "INFOLog",
 //   JSName,
 //   "Overall payload without header and trailer",
 //   payload
 // );

 // var Secured_status = getSecurity_status();

//  if (BLESECURITY && isBle == "BLE") {
//   //console.log("Security step decode:", Secured_status);
//   // console.log("value", encrypted);
//   var getrandom_Data = getSecurity_context();
//   if (isPairing && getrandom_Data?.default?.security_status) {
//    var random_number = getrandom_Data?.default?.random_number;
//    // saveConsole("infoLog", "Pairing randomnumber in decrypt:", random_number);
//    payload = await decrypt_data(payload, random_number);
//    // saveConsole("INFOLog:", JSName, "Decrypted data:", payload);
//    // saveConsole("INFOLog:", JSName, "Decode TRUE");
//    // saveConsole(
//    //   "INFOLog:",
//    //   JSName,
//    //   "ACTUAL FRAME IN RECIEVE MESSAGE PAIRING:===========>",
//    //   payload
//    // );
//   }
//   var securitystate = getConnection_SecurityStatus(serial_number);
//   if (!isPairing && serial_number && securitystate) {
//    var random_number = getConnection_RandomNumber(serial_number);
//    // saveConsole(
//    //   "infoLog",
//    //   "connectivity randomnumber in decrypt:",
//    //   random_number
//    // );
//    payload = await decrypt_data(payload, random_number);
//    // saveConsole("INFOLog:", JSName, "Decrypted data:", payload);
//    // saveConsole("INFOLog:", JSName, "Decode TRUE");
//    // saveConsole(
//    //   "INFOLog:",
//    //   JSName,
//    //   "ACTUAL FRAME IN RECIEVE MESSAGE IN CONNECTIVITY:===========>",
//    //   payload
//    // );
//   }
//   // payload = await decrypt_data(payload, random_number);
//   // saveConsole("INFOLog:", JSName, "Decrypted data:", payload);
//  }
 //need to decrypt the payload for security module.

 var num_metadata_length = message_length * 2 + (message_length % 2 == 0 ? 0 : 2);
 var all_msg_data = payload.slice(num_metadata_length);
 var payload_metadata = payload.slice(0, num_metadata_length);
 return { payload, all_msg_data, payload_metadata };
};

const controlByte = async (data) => {
 var ctr = {};
 var a = await splitBit(data, 5);
 ctr["transactionBit"] = a[1];
 // console.log(ctr.transactionBit,'from meta')
 ctr["dir"] = await splitSingleBit(data, 5);
 ctr["ackReqSts"] = await splitSingleBit(data, 6);
 ctr["ctrlData"] = await splitSingleBit(data, 7);
 // console.log(ctr)
 return ctr;
};

export const getTailorValues = async (arr) => {
 var a;
 for (var i = 0, a = 0; i < 4; i++) {
  for (var j = i, checksum = 0; j < arr?.length; j = j + 4) {
   checksum = checksum ^ arr[j];
  }
  a = await mergeBit(a, checksum, 8);
 }
 var b = ~a;
 return b;
};
