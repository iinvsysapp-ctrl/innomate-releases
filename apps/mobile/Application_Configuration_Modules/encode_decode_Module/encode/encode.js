// import { encodeMessageSwitch } from "./encodeMessageSwitch";
// import { header, tailor } from "./metadata";

// export const body = async (data, ackReqSts) => {
// 	var payloads = [];
// 	var metadatas = [];
// 	for (var i = 0; i < data.length; i++) {
// 		var { payload, metadata } = await encodeMessageSwitch(data[i]);
// 		payloads = payloads.concat(payload);
// 		metadatas = metadatas.concat(metadata);
// 	}
// 	// if (data.length % 2 == 1) {
// 	//
// 	//   // saveConsole(infoLog, "pushing", "push");
// 	//   metadatas.push(0);
// 	//   metadatas.push(0);
// 	// }
// 	let len = (4 - (metadatas.length % 4)) % 4;

// 	for (let j = 0; j < len; j++) {
// 		metadatas.push(0);
// 	}

// 	payload = metadatas.concat(payloads);
// 	//comma sepreated values
// 	// var Secured_status = getSecurity_status();

// 	// var currentMode = await getDeviceMode(serial_no);
// 	// if (Secured_status) {
// 	//   payload = await encrypt_data(payload);

// 	//   var temp = [];
// 	//   payload.forEach(function (element) {
// 	//     temp.push(element);
// 	//   });
// 	//   payload = temp;
// 	// }

// 	// var arr = header(data.length, payload)
// 	var { arr, trancact } = await header(data.length, payload, ackReqSts);
// 	var frame = await tailor(arr);
// 	return { frame, trancact };
// };
