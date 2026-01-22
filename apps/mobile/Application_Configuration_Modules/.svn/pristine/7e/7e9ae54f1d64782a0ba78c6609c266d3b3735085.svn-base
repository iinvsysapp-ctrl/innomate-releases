import { saveConsole } from "../applicationLog/console";
import { LOG_TYPE, CONSOLE_MODE } from "../commonConfiguration/commonConstants";
import AsyncStorage from "@react-native-async-storage/async-storage";
import RNFS from "react-native-fs";

/**
 * @description retreves data from async storage provided with getItem_key. getItem_key should be string data type
 * @param {*} getItem_key
 * @example "userDetails"
 */
// from common_appStateHandler.js
const getAsyncStorage = async (getItem_key, Module_Log_Number = "") => {
 saveConsole(
  LOG_TYPE[0],
  CONSOLE_MODE[2],
  Module_Log_Number,
  `Data: getAsyncStorage ${getItem_key}`
 );
 if (typeof getItem_key === "string") {
  try {
   var associativeDevice_data = await AsyncStorage.getItem(getItem_key);
   associativeDevice_data = JSON.parse(associativeDevice_data);
   return associativeDevice_data;
  } catch (err) {
   saveConsole(
    LOG_TYPE[2],
    CONSOLE_MODE[2],
    Module_Log_Number,
    `Data: getAsyncStorage update error ${JSON.stringify(err)}`
   );
  }
 } else {
  // saveConsole(
  //  appStateHandlerLog + ":lineNo getAsyncStorage wrong input getItem_key",
  //  typeof getItem_key
  // );
 }
};

/**
 * @description Stores data in async storage provided with setItem_key. setItem_key should be string data type
 * @param {*} setItem_key
 * @example "userDetails"
 * @param {*} data
 */
//from common_appStateHandler.js
const setAsyncStorage = async (
 setItem_keys,
 data,
 functionCallData,
 Module_Log_Number = ""
) => {
 //  saveConsole(":lineNo setAsyncStorage: ", setItem_keys, data, functionCallData);
 saveConsole(
  LOG_TYPE[0],
  CONSOLE_MODE[2],
  Module_Log_Number,
  `Data: setAsyncStorage ${JSON.stringify(setItem_keys)} ${JSON.stringify(
   data
  )} ${functionCallData}`
 );
 try {
  setItem_keys.forEach(async (element, index) => {
   await AsyncStorage.setItem(setItem_keys[index], JSON.stringify(data[index]));
  });
 } catch (err) {
  // saveConsole(appStateHandlerLog + ":lineNo setAsyncStorage update error", err);
  saveConsole(
   LOG_TYPE[2],
   CONSOLE_MODE[2],
   Module_Log_Number,
   `Data: setAsyncStorage update error ${JSON.stringify(err)}`
  );
 }
};

/**
 * Storing binfile data into Mobile cache storage
 * @param {*} binData
 * @param {*} build_number
 */

// store_binData from cacheStorage.js

const storeFileData = async (filePath, data, encoding, moduleLogNumber = "") => {
 return RNFS.writeFile(filePath, data, encoding)
  .then(() => {
   saveConsole(
    LOG_TYPE[0],
    CONSOLE_MODE[3],
    moduleLogNumber,
    `Data successfully stored at ${filePath}`
   );
  })
  .catch((error) => {
   saveConsole(
    LOG_TYPE[2],
    CONSOLE_MODE[6],
    moduleLogNumber,
    `Error storing data at ${filePath}: ${error.message}`
   );
   throw new Error(`Failed to store data: ${error.message}`);
  });
};

/**
 * Retrieving  binfile data from Mobile cache storage
 * @param {*} build_number
 * @return binData
 */

//retrieve_binData from cacheStorage.js
const readFileData = async (filePath, parseAsJson = false, moduleLogNumber = "") => {
 return RNFS.readFile(filePath)
  .then((fileData) => {
   if (parseAsJson) {
    try {
     return JSON.parse(`[${fileData}]`);
    } catch (parseError) {
     throw new Error("Failed to parse file data as JSON");
    }
   }
   return fileData;
  })
  .catch((error) => {
   saveConsole(
    LOG_TYPE[2],
    CONSOLE_MODE[6],
    moduleLogNumber,
    `Error reading file from path ${filePath}: ${error}`
   );
   throw error;
  });
};

export { getAsyncStorage, setAsyncStorage, readFileData, storeFileData };
