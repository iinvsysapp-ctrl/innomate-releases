import { encodeMessageSwitch } from "./encodeMessageSwitch.js";
import { header,tailor } from "./metadata.js";

export const body = async (data, ackReqSts) => {
 var payloads = [];
 var metadatas = [];
 for (var i = 0; i < data.length; i++) {
  var { payload, metadata } = await encodeMessageSwitch(data[i]);
  payloads = payloads.concat(payload);
  metadatas = metadatas.concat(metadata);
 }
 // if (data.length % 2 == 1) {
 //   // console.log("is pushing");
 //   // saveConsole(infoLog, "pushing", "push");
 //   metadatas.push(0);
 //   metadatas.push(0);
 // }
 let len = (4 - (metadatas.length % 4)) % 4;
 // console.log("len", metadatas, len)
 for (let j = 0; j < len; j++) {
  metadatas.push(0);
 }
 // console.log(metadata)
 // console.log("after", metadatas)
 payload = metadatas.concat(payloads);
 //comma sepreated values
 // var Secured_status = getSecurity_status();
 // console.log("Security Step Encode===========>", Secured_status);
 // var currentMode = await getDeviceMode(serial_no);
 // if (Secured_status) {
 //   payload = await encrypt_data(payload);
 //   console.log("Secured Status Is :: True", payload);
 //   var temp = [];
 //   payload.forEach(function (element) {
 //     temp.push(element);
 //   });
 //   payload = temp;
 // }
 // console.log("Check Device Raw Or Encrypted Data====>", payload);
 // console.log('payload')
 // console.log(payload)
 // var arr = header(data.length, payload)

 var { arr, trancact } = await header(data.length, payload, ackReqSts);
 // var { arr, trancact } = await header(data.length, payload, ackReqSts);
 // arr = tailor(arr)
 var frame = await tailor(arr);
 return { frame, trancact };
};
