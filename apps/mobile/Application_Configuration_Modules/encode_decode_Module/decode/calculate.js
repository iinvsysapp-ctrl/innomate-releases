// export const calculate = (packet) => {
//   var packet_len = packet.length;
//   if (packet[0] == 170) {
//     var payload_len_in_word = packet[1] | ((packet[2] >> 4) << 8);
//     var payload_len = payload_len_in_word * 4;
//     var frame_length = payload_len + 8;
//     var waiting_remaining_payload_length = packet_len - frame_length;
//     //   extra_payload_receiving_length = -waiting_remaining_payload_length;
//     return {
//       frame_length,
//       waiting_remaining_payload_length,
//       // extra_payload_receiving_length,
//     };
//   }
// };

// export const isSingleFrame = async (packet) => {
//   var payload_len_in_word = packet[1] | ((packet[2] >> 4) << 8);
//   var payload_len = payload_len_in_word * 4;
//   var frame_length = payload_len + 8;
//   if (packet.length == frame_length) {
//     return true;
//   } else {
//     return false;
//   }
// };

// export const singleFrame = async (packet) => {
//   var payload_len_in_word = packet[1] | ((packet[2] >> 4) << 8);
//   var payload_len = payload_len_in_word * 4;
//   var frame_length = payload_len + 8;
//   var frame = [];
//   var messageCluster = [];
//   var remaining = [];
//   var end = false;
//   var waiting_remaining_payload_length = 0;

//   // saveConsole("packet", packet, frame_length);
//   if (packet.length > frame_length) {
//     frame = packet.slice(0, frame_length);
//     messageCluster = packet.slice(frame_length);
//   } else if (packet.length == frame_length) {
//     frame = packet.slice(0, frame_length);
//     messageCluster = packet.slice(frame_length);
//     end = true;
//   } else {
//     remaining = packet;
//     waiting_remaining_payload_length = frame_length - packet.length;
//     end = true;
//   }
//   return {
//     frame,
//     remaining,
//     end,
//     waiting_remaining_payload_length,
//     messageCluster,
//   };
// };
