let PriorityMessageID = [
  "device_unpair",
  "Time config",
  "Electrical Malfunc Recovery",
  "About Geyser",
  "gysr_Config_parms",
];
//    10 - device_unpair
//    17 - Time config
//    25 - Electrical Malfunc Recovery
//    27 - About Geyser
//    28 - gysr_Config_parms
let configMessageID = ["connection authentication"];
//    35 - connection authentication
let lowPriorityMessageID = [
  "updated firmware status",
  "binary download data msg",
  "Firmware update info",
];
//    33 - updated firmware status
//    37 - binary download data msg
//    38 - Firmware update info

export const checkPriorityMessage = async (messageIDName) => {
  if (configMessageID.includes(messageIDName)) {
    return 0;
  } else if (PriorityMessageID.includes(messageIDName)) {
    return 1;
  } else if (lowPriorityMessageID.includes(messageIDName)) {
    return 2;
  } else {
    return 2;
  }
};
