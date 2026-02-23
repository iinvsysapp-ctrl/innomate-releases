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

const setAsyncStorage = async (
	setItem_keys,
	data,
	functionCallData,
	Module_Log_Number = "",
) => {
	try {
		setItem_keys.forEach(async (element, index) => {
			localStorage.setItem(setItem_keys[index], safeStringify(data[index]));
		});
	} catch (err) {
		console.error(`Storage setAsyncStorage error [${Module_Log_Number}]:`, safeStringify(err));
	}
};

const getAsyncStorage = async (getItem_key, Module_Log_Number = "") => {
	if (typeof getItem_key === "string") {
		try {
			const data = localStorage.getItem(getItem_key);
			try {
				return data ? JSON.parse(data) : null;
			} catch {
				return null;
			}
		} catch (err) {
			console.error(`Storage getAsyncStorage error [${Module_Log_Number}]:`, JSON.stringify(err));
			return null;
		}
	} else {
		console.warn("getAsyncStorage: getItem_key should be a string, got:", typeof getItem_key);
		return null;
	}
};

const removeAsyncStorage = async (removeItem_keys) => {
	console.log("removeAsyncStorage:", removeItem_keys, removeItem_keys.length);
	try {
		removeItem_keys.forEach(async (element, index) => {
			localStorage.removeItem(removeItem_keys[index]);
		});
	} catch (err) {
		console.error("removeAsyncStorage error:", err);
	}
};

const storage = {
	getItem: async (key) => {
		try {
			const value = localStorage.getItem(key);
			return value ? JSON.parse(value) : null;
		} catch (error) {
			console.error("Storage getItem error:", error);
			return null;
		}
	},

	setItem: async (key, value) => {
		try {
			localStorage.setItem(key, JSON.stringify(value));
		} catch (error) {
			console.error("Storage setItem error:", error);
		}
	},

	removeItem: async (key) => {
		try {
			localStorage.removeItem(key);
		} catch (error) {
			console.error("Storage removeItem error:", error);
		}
	},

	clear: async () => {
		try {
			localStorage.clear();
		} catch (error) {
			console.error("Storage clear error:", error);
		}
	},

	getAllKeys: async () => {
		try {
			return Object.keys(localStorage);
		} catch (error) {
			console.error("Storage getAllKeys error:", error);
			return [];
		}
	},

	multiGet: async (keys) => {
		try {
			return keys.map((key) => {
				const value = localStorage.getItem(key);
				return [key, value ? JSON.parse(value) : null];
			});
		} catch (error) {
			console.error("Storage multiGet error:", error);
			return keys.map((key) => [key, null]);
		}
	},

	multiSet: async (keyValuePairs) => {
		try {
			keyValuePairs.forEach(([key, value]) => {
				localStorage.setItem(key, JSON.stringify(value));
			});
		} catch (error) {
			console.error("Storage multiSet error:", error);
		}
	},

	multiRemove: async (keys) => {
		try {
			keys.forEach((key) => localStorage.removeItem(key));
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

export { storage, setAsyncStorage, getAsyncStorage, removeAsyncStorage, safeStringify };
