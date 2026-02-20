/**
 * Unified Storage API for React Native
 * Uses AsyncStorage with JSON serialization
 */
import AsyncStorage from "@react-native-async-storage/async-storage";

const storage = {
	getItem: async (key) => {
		try {
			const value = await AsyncStorage.getItem(key);
			return value ? JSON.parse(value) : null;
		} catch (error) {
			console.error("Storage getItem error:", error);
			return null;
		}
	},

	setItem: async (key, value) => {
		try {
			await AsyncStorage.setItem(key, JSON.stringify(value));
		} catch (error) {
			console.error("Storage setItem error:", error);
		}
	},

	removeItem: async (key) => {
		try {
			await AsyncStorage.removeItem(key);
		} catch (error) {
			console.error("Storage removeItem error:", error);
		}
	},

	clear: async () => {
		try {
			await AsyncStorage.clear();
		} catch (error) {
			console.error("Storage clear error:", error);
		}
	},

	getAllKeys: async () => {
		try {
			return await AsyncStorage.getAllKeys();
		} catch (error) {
			console.error("Storage getAllKeys error:", error);
			return [];
		}
	},

	multiGet: async (keys) => {
		try {
			const pairs = await AsyncStorage.multiGet(keys);
			return pairs.map(([key, value]) => [key, value ? JSON.parse(value) : null]);
		} catch (error) {
			console.error("Storage multiGet error:", error);
			return keys.map((key) => [key, null]);
		}
	},

	multiSet: async (keyValuePairs) => {
		try {
			const stringifiedPairs = keyValuePairs.map(([key, value]) => [key, JSON.stringify(value)]);
			await AsyncStorage.multiSet(stringifiedPairs);
		} catch (error) {
			console.error("Storage multiSet error:", error);
		}
	},

	multiRemove: async (keys) => {
		try {
			await AsyncStorage.multiRemove(keys);
		} catch (error) {
			console.error("Storage multiRemove error:", error);
		}
	},

	updateItem: async (key, partial) => {
		try {
			const existing = await storage.getItem(key);
			const updated = { ...(existing || {}), ...partial };
			await storage.setItem(key, updated);
			return updated;
		} catch (error) {
			console.error("Storage updateItem error:", error);
			return null;
		}
	},
};

const setAsyncStorage = async (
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
		console.error(`Storage setAsyncStorage error [${Module_Log_Number}]:`, safeStringify(err));
		// saveConsole(appStateHandlerLog + ":lineNo setAsyncStorage update error", err);
		// saveConsole(
		// 	LOG_TYPE[2],
		// 	CONSOLE_MODE[2],
		// 	Module_Log_Number,
		// 	`Data: setAsyncStorage update error ${safeStringify(err)}`,
		// );
	}
};

const getAsyncStorage = async (getItem_key, Module_Log_Number = "") => {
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
			console.error(`Storage getAsyncStorage error [${Module_Log_Number}]:`, safeStringify(err));
		}
	} else {
		// saveConsole(
		//  appStateHandlerLog + ":lineNo getAsyncStorage wrong input getItem_key",
		//  typeof getItem_key
		// );
	}
};

const removeAsyncStorage = async (removeItem_keys) => {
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

const safeStringify = (obj) => {
	const seen = new WeakSet();
	return JSON.stringify(obj, (key, value) => {
		if (typeof value === "object" && value !== null) {
			if (seen.has(value)) return "[Circular]";
			seen.add(value);
		}
		return value;
	});
};

export { storage, setAsyncStorage, getAsyncStorage, removeAsyncStorage, safeStringify };
