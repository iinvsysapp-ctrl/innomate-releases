import {
 Default_Duration_ON,
 Default_Infinity_Toggle,
 Energy_Saving_Config,
} from "../core/Constant.js";

export const loginHandlerState = (associative_devices) => {
 try {
  associative_devices.forEach((element, index) => {
   element.localConnection = false;
   element.serverConnection = false;
   element.connection = false;
   element.onOffStatus = false;
   element.current = "";
   element.voltage = "";
   element.power = "";
   element.is_appid_exist = true;
   element.temp = "";
   element.temp_connect_status = false;
   element.max_alaram_supported = 0;
   element.device_OTA_State = 0;
   element.update_Status = "NotUpdated";
   element.auth_status = 2;
   element.loading = false;
   element.heating_dur_usg_limit = Default_Duration_ON;
   element.infinityOn_Toggle = Default_Infinity_Toggle;
   element.capacity = element.capacity == null ? "" : element.capacity;
   element.temperQueryStatus = false;
   element.eleTempQueryStatus = false;
   element.IP_add = "";
   element.low_volt_thrs = 160;
   element.high_volt_thrsh = 275;
   element.enable_low_volt = false; //0- disable 1-enable
   element.enable_high_volt = false; //0- disable 1-enable
   element.energy_config_mode = Energy_Saving_Config.E_Default.energy_config_mode;
   element.smokeDetector = false;
   element.energy_config_mode = false;
   element.energy_saver_mode = 2;
   //   element.app_id = 1;
   //   element.token_key = "123344";
  });
  console.error("final data ==>", associative_devices);
  return { associative_devices };
 } catch (e) {
  console.error("Application initialisation was getting error", e);
 }
};

export const areFieldsEqual = (a, b) => {
 if (a.length !== b.length) return false;
 for (let i = 0; i < a.length; i++) {
  if (a[i].value.trim() !== b[i].value.trim()) return false;
 }
 return true;
};

export const getBitsArray = (num, bitSize = 16) => {
 return num
  .toString(2)
  .padStart(bitSize, "0")
  .split("")
  .map((bit) => Number(bit));
};

export const switch_index_allocation = (
 panel_name,
 rawCount,
 invCount,
 rawIndex,
 invIndex
) => {
 let switchJson = {
  [panel_name]: {
   raw_count: rawCount,
   inverter_count: invCount,
  },
 };

 let raw = [...rawIndex].reverse();
 let inv = [...invIndex].reverse();

 for (let i = 0; i < raw.length; i++) {
  let switchKey = `switch_${i + 1}`;

  if (raw[i] === 1) {
   switchJson[panel_name][switchKey] = { name: switchKey, type: "raw" };
  }
  if (inv[i] === 1) {
   switchJson[panel_name][switchKey] = { name: switchKey, type: "inverter" };
  }
 }

 return switchJson;
};

// // Example Usage
// let rawIndex = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 1, 1, 0];
// let invIndex = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1];

// console.log(switch_details(10, 5, rawIndex, invIndex));
export const switch_details = (
 rawCount,
 invCount,
 rawIndex,
 invIndex,
 associative_devices
) => {
 try {
  associative_devices.forEach((element, index) => {
   element.localConnection = false;
   element.serverConnection = false;
   element.connection = false;
   element.onOffStatus = false;
   element.current = "";
   element.voltage = "";
   element.power = "";
   element.is_appid_exist = true;
   element.temp = "";
   element.temp_connect_status = false;
   element.max_alaram_supported = 0;
   element.device_OTA_State = 0;
   element.update_Status = "NotUpdated";
   element.auth_status = 2;
   element.loading = false;
   element.heating_dur_usg_limit = Default_Duration_ON;
   element.infinityOn_Toggle = Default_Infinity_Toggle;
   element.capacity = element.capacity == null ? "" : element.capacity;
   element.temperQueryStatus = false;
   element.eleTempQueryStatus = false;
   element.IP_add = "";
   element.low_volt_thrs = 160;
   element.high_volt_thrsh = 275;
   element.enable_low_volt = false; //0- disable 1-enable
   element.enable_high_volt = false; //0- disable 1-enable
   element.energy_config_mode = Energy_Saving_Config.E_Default.energy_config_mode;
   element.smokeDetector = false;
   element.energy_config_mode = false;
   element.energy_saver_mode = 2;
   //   element.app_id = 1;
   //   element.token_key = "123344";
  });
  console.error("final data ==>", associative_devices);
  return { associative_devices };
 } catch (e) {
  console.error("Application initialisation was getting error", e);
 }

 return true;
};

export const panelStateUpdate = async (serial_no, switchesInfo, prevData) => {
 const updatedData = {
  ...prevData,
  [serial_no]: {
   ...prevData[serial_no],
   ...switchesInfo,
  },
 };
 return updatedData;
};
export const allpanelStateUpdate = async (switchesInfo) => {
 const updatedData = { ...switchesInfo };
 return updatedData;
};

export const findIndexConfig = (All_Devices, serial_no) => {
 return All_Devices?.findIndex((ele) => ele.serial_no === serial_no);
};

export const allStateUpdate = async (relay_details, data, prevData) => {
 const updatedData = {
  ...prevData,
  [relay_details.serial_no]: {
   ...(prevData[relay_details.serial_no] || {}),
   [relay_details.relay_id]: data,
  },
 };
 return updatedData;
};
