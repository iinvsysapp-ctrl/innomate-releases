/**
 * Unified Storage API — Web & Desktop (localStorage)
 *
 * Vite / Webpack picks this file for web and desktop builds.
 * Metro picks storage.native.js for React Native.
 *
 * Every method is async to match the native (AsyncStorage) interface.
 */

// ─── Helpers ────────────────────────────────────────────────────────────────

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

// ─── Core storage object ────────────────────────────────────────────────────

export const storage = {
	// ── Single-key operations ───────────────────────────────────────────────

	/** Get a single value by key (auto JSON-parsed). Returns `null` if missing. */
	getItem: async (key) => {
		try {
			const raw = localStorage.getItem(key);
			if (raw == null) return null;
			try {
				return JSON.parse(raw);
			} catch (parseErr) {
				// Value wasn't valid JSON (likely written directly via localStorage.setItem).
				// Return the raw string to preserve existing behavior and avoid throwing.
				return raw;
			}
		} catch (error) {
			//console.error("storage.getItem error:", error);
			return null;
		}
	},

	/** Store a single value (auto JSON-stringified). */
	setItem: async (key, value) => {
		try {
			localStorage.setItem(key, safeStringify(value));
		} catch (error) {
			//console.error("storage.setItem error:", error);
		}
	},

	/** Delete a single key. */
	removeItem: async (key) => {
		try {
			localStorage.removeItem(key);
		} catch (error) {
			//console.error("storage.removeItem error:", error);
		}
	},

	// ── Multi-key operations ────────────────────────────────────────────────

	/**
	 * Get several items in one call.
	 * @param {string[]} keys
	 * @returns {Promise<[string, any][]>} Array of [key, parsedValue] pairs
	 */
	multiGet: async (keys) => {
		try {
			return keys.map((key) => {
				const raw = localStorage.getItem(key);
				if (raw == null) return [key, null];
				try {
					return [key, JSON.parse(raw)];
				} catch (parseErr) {
					return [key, raw];
				}
			});
		} catch (error) {
			//console.error("storage.multiGet error:", error);
			return keys.map((key) => [key, null]);
		}
	},

	multiSet: async (keyValuePairs) => {
		try {
			keyValuePairs.forEach(([key, value]) => {
				localStorage.setItem(key, safeStringify(value));
			});
		} catch (error) {
			//console.error("storage.multiSet error:", error);
		}
	},

	/**
	 * Remove several keys in one call.
	 * @param {string[]} keys
	 */
	multiRemove: async (keys) => {
		try {
			keys.forEach((key) => localStorage.removeItem(key));
		} catch (error) {
			//console.error("storage.multiRemove error:", error);
		}
	},

	// ── Merge / update ──────────────────────────────────────────────────────

	/**
	 * Shallow-merge `partial` into the object already stored at `key`.
	 * Creates a new entry when the key doesn't exist yet.
	 * @returns {Promise<Object|null>} The merged object, or null on error
	 */
	mergeItem: async (key, partial) => {
		try {
			const existing = await storage.getItem(key);
			const updated = { ...(existing || {}), ...partial };
			await storage.setItem(key, updated);
			return updated;
		} catch (error) {
			//console.error("storage.mergeItem error:", error);
			return null;
		}
	},

	// ── Utility ─────────────────────────────────────────────────────────────

	/** Get every stored key. */
	getAllKeys: async () => {
		try {
			return Object.keys(localStorage);
		} catch (error) {
			//console.error("storage.getAllKeys error:", error);
			return [];
		}
	},

	/** Check whether a key exists in storage. */
	hasKey: async (key) => {
		try {
			return localStorage.getItem(key) !== null;
		} catch (error) {
			//console.error("storage.hasKey error:", error);
			return false;
		}
	},

	/** Wipe everything. Use with caution. */
	clear: async () => {
		try {
			localStorage.clear();
		} catch (error) {
			//console.error("storage.clear error:", error);
		}
	},
};

storage.updateItem = storage.mergeItem;

export const setAsyncStorage = async (
	setItem_keys,
	data,
	_fnCallData,
	Module_Log_Number = "",
) => {
	try {
		const pairs = setItem_keys.map((key, i) => [key, data[i]]);
		await storage.multiSet(pairs);
	} catch (err) {
		//console.error(`setAsyncStorage error [${Module_Log_Number}]:`, safeStringify(err));
	}
};

export const getAsyncStorage = async (getItem_key, Module_Log_Number = "") => {
	if (typeof getItem_key !== "string") {
		console.warn("getAsyncStorage: expected string key, got:", typeof getItem_key);
		return null;
	}
	try {
		return await storage.getItem(getItem_key);
	} catch (err) {
		//console.error(`getAsyncStorage error [${Module_Log_Number}]:`, safeStringify(err));
		return null;
	}
};

export const removeAsyncStorage = async (removeItem_keys) => {
	try {
		await storage.multiRemove(removeItem_keys);
	} catch (err) {
		//console.error("removeAsyncStorage error:", err);
	}
};
