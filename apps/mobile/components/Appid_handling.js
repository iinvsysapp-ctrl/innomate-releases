import {
 offline_index_remove,
 removeNotificationData,
 removeall_schedules,
} from "../Application_Configuration_Modules/commonFunctions/Listeners";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import { app_id_encode } from "../Application_Configuration_Modules/commonFunctions/functionJson";
import { remove_allbuffer } from "../Application_Configuration_Modules/commonFunctions/offlineBuffer";
import {
 getLoginState,
 setTempAppIdConfig,
} from "../Application_Configuration_Modules/pojoFile/common_pojo";
import {
 getAsyncStorage,
 setAsyncStorage,
} from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import {
 CONSOLE_MODE,
 LOG_TYPE,
 MODULE_NUMBER,
} from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
var js = "Appid_handling.js";
export const getstored_appid = async function (serial_no) {
 var appid_storage = (await getLoginState().userToken)
  ? await getAsyncStorage("AppidStorage")
  : await getAsyncStorage("GuestAppidStorage");
 appid_storage = appid_storage ? appid_storage : {};
 if (appid_storage[serial_no]) {
  //* return if available in storage else return zero
  return appid_storage[serial_no];
 } else {
  appid_storage[serial_no] = { app_id: 0, token_key: 0 };
  (await getLoginState().userToken)
   ? await setAsyncStorage(["AppidStorage"], [appid_storage], "getstored_appid" + js)
   : await setAsyncStorage(["GuestAppidStorage"], [appid_storage], "getstored_appid" + js);
  return appid_storage[serial_no];
 }
};

export const store_app_id = async function (serial_no, app_id, token) {
 var appid_storage = await getAsyncStorage("AppidStorage");
 appid_storage = appid_storage ? appid_storage : {};
 appid_storage[serial_no] = { app_id: app_id, token_key: token };
 setTempAppIdConfig({ app_id: app_id, token_key: token }, serial_no);
 await setAsyncStorage(["AppidStorage"], [appid_storage], "store_app_id" + js);
};

export const appid_availability = async function (allDevices, user) {
 var is_request = 1;
 var stored = await getstored_appid(allDevices.serial_no);
 //  saveConsole("checks received from server and storage", stored);
 saveConsole(
  LOG_TYPE[0],
  CONSOLE_MODE[6],
  MODULE_NUMBER[13] + "1",
  `Data:  Checks App_ID received from server and storage ${JSON.stringify(stored)}`
 );
 // * checks storage if avialble send this app id otherwise request device to add me as app
 stored.app_id > 0 && stored.token_key > 0 ? (is_request = 1) : (is_request = 0);
 return app_id_encode(
  1,
  user,
  is_request,
  is_request == 1 ? stored.app_id : 0,
  is_request == 1 ? stored.token_key : 0
 );
};

export const removeappIdprocess = async function (data) {};

export const removeDevice_clearalldata = async function (
 serial_no,
 userid,
 removeDevice,
 alldevice
) {
 saveConsole(
  LOG_TYPE[0],
  CONSOLE_MODE[1],
  MODULE_NUMBER[13] + "2",
  `DEVICE_DETAILS Serial_No: ${serial_no} CURR_ASSO_DATA: ${JSON.stringify(
   alldevice
  )} UPDATE_VALUE: ${JSON.stringify({
   serial_no: serial_no,
   user_id: userid,
  })}`
 );
 return new Promise(async (resolve, reject) => {
  try {
   await removeDevice(
    {
     serial_no: serial_no,
     user_id: userid,
    },
    alldevice,
    MODULE_NUMBER[13] + "35"
   );
   remove_allbuffer(serial_no);
   removeall_schedules(1, serial_no);
   offline_index_remove(serial_no);
   removeNotificationData(serial_no);
   resolve(true);
  } catch (e) {
   reject(e);
  }
 });
};
