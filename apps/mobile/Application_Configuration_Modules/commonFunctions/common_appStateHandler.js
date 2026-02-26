import { saveConsole } from "../applicationLog/console";
import { CONSOLE_MODE, LOG_TYPE } from "../commonConfiguration/commonConstants";
import AsyncStorage from "@react-native-async-storage/async-storage";

/**
 * @description Stores data in async storage provided with setItem_key. setItem_key should be string data type
 * @param {*} setItem_key
 * @example "userDetails"
 * @param {*} data
 */
export const setAsyncStorage = async (
	setItem_keys,
	data,
	functionCallData,
	Module_Log_Number = "",
) => {
	//  saveConsole(":lineNo setAsyncStorage: ", setItem_keys, data, functionCallData);
	//  saveConsole(
	//   LOG_TYPE[0],
	//   CONSOLE_MODE[2],
	//   Module_Log_Number,
	//   `Data: setAsyncStorage ${JSON.stringify(setItem_keys)} ${JSON.stringify(
	//    data
	//   )} ${functionCallData}`
	//  );
	try {
		// saveConsole(`${setItem_keys}setItem_keys`)
		setItem_keys.forEach(async (element, index) => {
			await AsyncStorage.setItem(setItem_keys[index], safeStringify(data[index]));
		});
	} catch (err) {
		// saveConsole(appStateHandlerLog + ":lineNo setAsyncStorage update error", err);
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[2],
			Module_Log_Number,
			`Data: setAsyncStorage update error ${safeStringify(err)}`,
		);
	}
};

/**
 * @description retreves data from async storage provided with getItem_key. getItem_key should be string data type
 * @param {*} getItem_key
 * @example "userDetails"
 */
export const getAsyncStorage = async (getItem_key, Module_Log_Number = "") => {
	//  saveConsole(
	//   LOG_TYPE[0],
	//   CONSOLE_MODE[2],
	//   Module_Log_Number,
	//   `Data: getAsyncStorage ${getItem_key}`
	//  );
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
				`Data: getAsyncStorage update error ${JSON.stringify(err)}`,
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
 * @description removes data from async storage provided with removeItem_keys. removeItem_keys arr values should be string data type
 * @param {*} removeItem_keys
 * @example ["userDetails", "associativeDevice"]
 */
export const removeAsyncStorage = async (removeItem_keys) => {
	saveConsole(
		"Common App state handler:lineNo removeAsyncStorage: ",
		removeItem_keys,
		removeItem_keys.length,
	);
	try {
		removeItem_keys.forEach(async (element, index) => {
			await AsyncStorage.removeItem(removeItem_keys[index]);
		});
	} catch (err) {
		saveConsole("Common App state handler:lineNo removeAsyncStorage update error", err);
	}
};

export const safeStringify = (obj) => {
	const seen = new WeakSet();
	return JSON.stringify(obj, (key, value) => {
		if (typeof value === "object" && value !== null) {
			if (seen.has(value)) return "[Circular]";
			seen.add(value);
		}
		return value;
	});
};
