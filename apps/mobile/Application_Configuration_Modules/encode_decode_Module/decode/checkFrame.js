// import { saveConsole } from "@packages/shared";
// import { isSingleFrame, singleFrame } from "./calculate";
// import { decodePayload } from "./decode";

// var remainingMessage = {};
// export const MultiplePacket = async (packet, serialNo) => {
// 	// saveConsole("", "remaining?.serialNo?.is", remainingMessage[serialNo]?.is);

// 	// saveConsole("", "", remainingMessage);
// 	if (remainingMessage[serialNo]?.is) {
// 		var allMessage = [];

// 		// saveConsole("", "if true part", remainingMessage[serialNo]);
// 		var frame = remainingMessage[serialNo]?.remaining;

// 		// saveConsole("", "remaining", frame);
// 		frame = frame.concat(packet.slice(0, remainingMessage[serialNo]?.remainingLength));

// 		// saveConsole("&&", frame, serialNo);

// 		// saveConsole("", "", "******");
// 		if (frame.length && frame[0] == 170) {
// 			var message = await decodePayload(frame, serialNo);
// 			allMessage.push(message);
// 		}
// 		var remaining = packet.slice(remainingMessage[serialNo]?.remainingLength);

// 		// saveConsole("", remaining, serialNo);
// 		remainingMessage[serialNo] = {};
// 		// if(remaining){
// 		//     await splitMultiplePacket(remaining, serialNo)}
// 		var frame,
// 			messageCluster = remaining;
// 		while (1 && messageCluster.length) {
// 			// saveConsole("", "", "insde while loop");
// 			data = await singleFrame(messageCluster);

// 			// saveConsole("", "data", data);
// 			frame = data.frame;
// 			messageCluster = data.messageCluster;
// 			if (frame.length && frame[0] == 170) {
// 				// saveConsole("", "**3", frame);
// 				var message = await decodePayload(frame, serialNo);
// 				allMessage.push(message);
// 			}

// 			// saveConsole(frame, serialNo, messageCluster);
// 			if (data.end) {
// 				if (data.waiting_remaining_payload_length != 0) {
// 					remainingMessage[serialNo] = {
// 						is: true,
// 						remaining: data.remaining,
// 						remainingLength: data.waiting_remaining_payload_length,
// 					};
// 				}
// 				break;
// 			}
// 		}
// 		return allMessage;
// 	} else {
// 		// saveConsole("", "", "else true part");
// 		var isSingle = await isSingleFrame(packet);

// 		// saveConsole("", "isSingle", isSingle);
// 		var allMessage = [];
// 		if (isSingle) {
// 			// saveConsole("", packet, serialNo);

// 			// saveConsole("", "", "*******");
// 			if (packet.length && packet[0] == 170) {
// 				var message = await decodePayload(packet, serialNo);
// 				allMessage.push(message);
// 				return allMessage;
// 			}
// 		} else {
// 			// saveConsole("", packet, serialNo);
// 			var frame,
// 				messageCluster = packet;
// 			while (1 && messageCluster.length) {
// 				// saveConsole("", "", "insde while loop");
// 				data = await singleFrame(messageCluster);

// 				// saveConsole("", "data", data);
// 				frame = data.frame;
// 				messageCluster = data.messageCluster;
// 				if (frame.length && frame[0] == 170) {
// 					// saveConsole("", "**3", frame);
// 					var message = await decodePayload(frame, serialNo);
// 					allMessage.push(message);
// 				}

// 				// saveConsole(frame, serialNo, messageCluster);
// 				if (data.end) {
// 					if (data.waiting_remaining_payload_length != 0) {
// 						remainingMessage[serialNo] = {
// 							is: true,
// 							remaining: data.remaining,
// 							remainingLength: data.waiting_remaining_payload_length,
// 						};
// 					}
// 					break;
// 				}
// 			}
// 			return allMessage;
// 		}
// 	}
// };

// export const splitMultiplePacket = async (payload, serialNo) => {
// 	var frame,
// 		messageCluster = payload;
// 	while (1 && messageCluster.length) {
// 		data = await singleFrame(messageCluster);

// 		frame = data.frame;
// 		messageCluster = data.messageCluster;
// 		if (frame.length && frame[0] == 170) {
// 			await decodePayload(frame, serialNo);
// 		}

// 		if (data.end) {
// 			if (data.waiting_remaining_payload_length != 0) {
// 				remainingMessage[serialNo] = {
// 					is: true,
// 					remaining: data.remaining,
// 					remainingLength: data.waiting_remaining_payload_length,
// 				};
// 			}
// 			break;
// 		}
// 	}
// };

// export const restartMessage = (serialNo) => {
// 	remainingMessage[serialNo] = {};
// };

// //
// // code stats here

// var storage = {};
// export const initilizeMessageStore = async (serial) => {
// 	storage[serial] = {
// 		BLE: {
// 			remainingMessagelength: 0,
// 			requiredLength: 0,
// 			excesslength: 0,
// 			avaliablePayload: [],
// 		},
// 		SOCKET: {
// 			remainingMessagelength: 0,
// 			requiredLength: 0,
// 			excesslength: 0,
// 			avaliablePayload: [],
// 		},
// 		SERVER: {
// 			remainingMessagelength: 0,
// 			requiredLength: 0,
// 			excesslength: 0,
// 			avaliablePayload: [],
// 		},
// 	};
// };
// export const refreshMessgeStore = async (serial, type) => {
// 	try {
// 		storage[serial][type] = {
// 			remainingMessagelength: 0,
// 			requiredLength: 0,
// 			excesslength: 0,
// 			avaliablePayload: [],
// 		};
// 	} catch (e) {}
// };
// export const dropMessageStore = async () => {
// 	storage = {};
// };
// export const messageStore = async (payload, serialNo, type, isPairing) => {
// 	var datas;

// 	if (!storage[serialNo][type].requiredLength && !storage[serialNo][type].excesslength) {
// 		// var checkingPayload = await isSingleFrame(payload)
// 		var isreq = await isrequired(payload);

// 		switch (isreq) {
// 			case "correct":
// 				datas = await decodePayload(payload, serialNo, isPairing, type);
// 				return [datas];
// 			// break;
// 			case "overflow":
// 				var tempstorage = [];
// 				while (1) {
// 					var { lenreq, framelen, packetlen } = await payloadExcessLength(payload);
// 					// var decodepayload = await decode(payload.slice(0, framelen))
// 					if (lenreq < 0) {
// 						break;
// 					} else {
// 						storage[serialNo][type].excesslength = lenreq;
// 						storage[serialNo][type].avaliablePayload = payload.slice(framelen);
// 						datas = await decodePayload(payload.slice(0, framelen), serialNo, isPairing, type);
// 						tempstorage.push(datas);
// 						payload = payload.slice(framelen);
// 					}
// 				}
// 				return tempstorage;
// 			case "underflow":
// 				storage[serialNo][type].requiredLength = await payloadRequiredLength(payload);
// 				storage[serialNo][type].avaliablePayload = payload;
// 				return [];
// 			// default:
// 			//   break;
// 		}
// 	} else if (storage[serialNo][type].requiredLength) {
// 		payload = storage[serialNo][type]?.avaliablePayload.concat(payload) ?? [];
// 		var isreq = await isrequired(payload);
// 		switch (isreq) {
// 			case "correct":
// 				storage[serialNo][type].requiredLength = 0;
// 				storage[serialNo][type].excesslength = 0;
// 				storage[serialNo][type].avaliablePayload = [];
// 				datas = await decodePayload(payload, serialNo, isPairing, type);
// 				return [datas];
// 			// return payload
// 			case "overflow":
// 				// storage[serialNo][type].requiredLength = 0
// 				// var {lenreq, framelen, packetlen} = await payloadExcessLength(payload)
// 				// storage[serialNo][type].excesslength = lenreq

// 				// storage[serialNo][type].avaliablePayload = payload.slice(framelen)
// 				// return payload.slice(0, framelen);
// 				// break;
// 				var tempstorage = [];
// 				while (1) {
// 					var { lenreq, framelen, packetlen } = await payloadExcessLength(payload);

// 					// var decodepayload = await decode(payload.slice(0, framelen))
// 					if (lenreq < 0) {
// 						break;
// 					} else {
// 						storage[serialNo][type].excesslength = lenreq;

// 						storage[serialNo][type].avaliablePayload = payload.slice(framelen);
// 						datas = await decodePayload(payload.slice(0, framelen), serialNo, isPairing, type);
// 						tempstorage.push(datas);
// 						// tempstorage.push(payload.slice(0, framelen))
// 						payload = payload.slice(framelen);
// 					}
// 				}

// 				return tempstorage;
// 			case "underflow":
// 				storage[serialNo][type].excesslength = 0;
// 				storage[serialNo][type].requiredLength = await payloadRequiredLength(payload);
// 				storage[serialNo][type].avaliablePayload = payload;
// 				return [];
// 				break;
// 			// default:
// 			//   break;
// 		}
// 	} else if (storage[serialNo][type].excesslength) {
// 		payload = storage[serialNo][type]?.avaliablePayload.concat(payload) ?? [];
// 		var isreq = await isrequired(payload);
// 		switch (isreq) {
// 			case "correct":
// 				storage[serialNo][type].requiredLength = 0;
// 				storage[serialNo][type].excesslength = 0;
// 				storage[serialNo][type].avaliablePayload = [];
// 				datas = await decodePayload(payload, serialNo, isPairing, type);
// 				return [datas];
// 			// return payload
// 			case "overflow":
// 				// var {lenreq, framelen, packetlen} = await payloadExcessLength(payload)
// 				// storage[serialNo][type].excesslength = lenreq

// 				// storage[serialNo][type].avaliablePayload = payload.slice(framelen)

// 				// return payload.slice(0, framelen);
// 				// break;
// 				var tempstorage = [];
// 				while (1) {
// 					var { lenreq, framelen, packetlen } = await payloadExcessLength(payload);

// 					// var decodepayload = await decode(payload.slice(0, framelen))
// 					if (lenreq < 0) {
// 						break;
// 					} else {
// 						storage[serialNo][type].excesslength = lenreq;

// 						storage[serialNo][type].avaliablePayload = payload.slice(framelen);
// 						datas = await decodePayload(payload.slice(0, framelen), serialNo, isPairing, type);
// 						tempstorage.push(datas);
// 						// tempstorage.push(payload.slice(0, framelen))
// 						payload = payload.slice(framelen);
// 					}
// 				}

// 				return tempstorage;
// 			case "underflow":
// 				storage[serialNo][type].excesslength = 0;
// 				storage[serialNo][type].requiredLength = await payloadRequiredLength(payload);
// 				storage[serialNo][type].avaliablePayload = payload;
// 				return [];
// 				break;
// 		}
// 	} else {
// 		saveConsole("ERROR", "checkFrame.js", "storage", storage);
// 	}
// };

// // how much payload lenght is required
// const payloadRequiredLength = async (packet) => {
// 	var payload_len_in_word = packet[1] | ((packet[2] >> 4) << 8);
// 	var payload_len = payload_len_in_word * 4;
// 	var frame_length = payload_len + 8;
// 	return frame_length - packet.length;
// };
// const payloadExcessLength = async (packet) => {
// 	var payload_len_in_word = packet[1] | ((packet[2] >> 4) << 8);
// 	var payload_len = payload_len_in_word * 4;
// 	var frame_length = payload_len + 8;
// 	return {
// 		lenreq: packet.length - frame_length,
// 		framelen: frame_length,
// 		packetlen: packet.length,
// 	};
// };

// // tell whether the frame is single
// // const isSingleFrame = async (packet) => {
// //   var payload_len_in_word = packet[1] | ((packet[2] >> 4) << 8);
// //   var payload_len = payload_len_in_word * 4;
// //   var frame_length = payload_len + 8;
// //   if (packet.length == frame_length) {
// //     return true;
// //   } else {
// //     return false;
// //   }
// // };

// // does it required any payload
// // overflow indicate excess payload avaliable
// // underflow indicate missing payload
// const isrequired = async (packet) => {
// 	var payload_len_in_word = packet[1] | ((packet[2] >> 4) << 8);
// 	var payload_len = payload_len_in_word * 4;
// 	var frame_length = payload_len + 8;

// 	if (frame_length == packet.length) {
// 		return "correct";
// 	} else if (frame_length < packet.length) {
// 		return "overflow";
// 	} else if (frame_length > packet.length) {
// 		return "underflow";
// 	}
// };

// // const singleFrame = async (packet) => {
// //   var payload_len_in_word = packet[1] | ((packet[2] >> 4) << 8);
// //   var payload_len = payload_len_in_word * 4;
// //   var frame_length = payload_len + 8;
// //   var frame = [];
// //   var messageCluster = [];
// //   var remaining = [];
// //   var end = false;
// //   var waiting_remaining_payload_length = 0;
// //
// //   // saveConsole("packet", packet, frame_length);
// //   if (packet.length > frame_length) {
// //     frame = packet.slice(0, frame_length);
// //     messageCluster = packet.slice(frame_length);
// //   } else if (packet.length == frame_length) {
// //     frame = packet.slice(0, frame_length);
// //     messageCluster = packet.slice(frame_length);
// //     end = true;
// //   } else {
// //     remaining = packet;
// //     waiting_remaining_payload_length = frame_length - packet.length;
// //     end = true;
// //   }
// //   return {
// //     frame,
// //     remaining,
// //     end,
// //     waiting_remaining_payload_length,
// //     messageCluster,
// //   };
// // };

// // initilizeMessageStore("SWH-123456789012")
// // // initilizeMessageStore("SWH-123456789013")
// // const testcall = async () =>{
// //   var aaaa = await messageStore([
// //     170,
// //     4,1,37,32,1,
// //     0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //     117,250,254,218,
// //     170,
// //     4,1,37,32,1,
// //     0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //     117,250,254,218,
// //     170,4,1,37,32,1,
// //     // 0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //     // 117,250,254,218,
// //   ],"SWH-123456789012", "BLE")

// //   var aaaa = await messageStore([
// //     // 170,
// //     4,1,37,32,1,
// //         0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //     //     117,250,254,218,
// //         // 170,4,1,37,32,1,
// //         // 0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //         // 117,250,254,218,
// //         // 170,4,1,37,32,1,
// //         // 0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //         // 117,250,254,218,
// //   ],"SWH-123456789012", "BLE")

// //   var aaaa = await messageStore([
// //     // 170,4,
// //     1,
// //     // 37,32,1,
// //         // 0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //         // 117,250,254,218,
// //         // 170,4,1,37,32,1,
// //         // 0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //         // 117,250,254,218,
// //         // 170,4,1,37,32,1,
// //         // 0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //         // 117,250,254,218
// //   ],"SWH-123456789012", "BLE")

// //   var aaaa = await messageStore([
// //   //   // 170,4,1,
// //   37,32,1,
// //         0,0,0,0,0,0,0,0,0,0,0,0,0,0,
// //           117,250,254,218
// //   ],"SWH-123456789012", "BLE")

// // }
// // testcall()
