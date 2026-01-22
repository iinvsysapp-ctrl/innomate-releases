import { mergeBit, splitBit } from "../../helper.js";
import { setTransaction } from "../../pojoFile/common_pojo.js";
// import { saveConsole } from "../../applicationLog/console";

var infoLog = "[info] ";
var length_in_word = 4;
var trancact = 0;
const controlbyte = async (ackReqSts) => {
 {
  trancact == 31 ? (trancact = 1) : trancact++;
 }
 var dir = 1;
 var ackReqSts = ackReqSts ? 1 : 0;
 // saveConsole("InfoLog", "metadata.js ","transaction number ==> ", trancact, "", "");
 if (ackReqSts) {
//   saveConsole(infoLog, "Setting Transaction Bit", trancact, "");
  // console.log("Setting Transaction Bit", trancact);
  await setTransaction(trancact);
  // console.log('transaction is set')
 }
 var ctrlData = 0;
 var control_byte = await mergeBit(dir, trancact, 5);
 control_byte = await mergeBit(ackReqSts, control_byte, 6);
 control_byte = await mergeBit(ctrlData, control_byte, 7);
 return { control_byte, trancact };
};

export const header = async (length, payload, ackReqSts) => {
 // console.log("Header", length, payload.length, ackReqSts)
 var arr = [170];
 var { control_byte, trancact } = await controlbyte(ackReqSts);
 var number_msg_in_payload = length;
 var a = await splitBit(payload.length / length_in_word, 8);
 // console.log("header array", a[0], a[1], number_msg_in_payload)
 arr.push(a[1]);
 arr.push(await mergeBit(a[0], number_msg_in_payload, 4));

 arr.push(control_byte);
 var aaa = arr;
 arr = arr.concat(payload);
 aaa.push(payload);
 return { arr, trancact };
};

export const headerWithControlByte = async (length, payload, control_byte) => {
 var arr = [170];
 var number_msg_in_payload = length;
 var a = await splitBit(payload.length / length_in_word, 8);
 arr.push(a[1]);
 arr.push(await mergeBit(a[0], number_msg_in_payload, 4));
 arr.push(control_byte);
 var aaa = arr;
 arr = arr.concat(payload);
 aaa.push(payload);
 return { arr };
};

export const tailor = async (arr) => {
 var tail = [];
 for (var i = 0, x = 0; i < 4; i++) {
  for (var j = i, checksum = 0; j < arr.length; j = j + 4) {
   checksum = checksum ^ arr[j];
  }
  checksum = 256 + ~checksum;
  tail.push(checksum);
 }
 var arr = arr.concat(tail);
 return arr;
};
