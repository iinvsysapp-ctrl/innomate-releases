/**
 * Storage barrel export — Web & Desktop
 *
 * Vite / Webpack resolves this file.
 * For React Native, Metro resolves index.native.js instead.
 *
 * Exported API (identical on all platforms):
 *   storage            — unified object with getItem, setItem, removeItem,
 *                         multiGet, multiSet, multiRemove, mergeItem,
 *                         getAllKeys, hasKey, clear, updateItem
 *   safeStringify      — circular-safe JSON.stringify
 *   setAsyncStorage    — legacy multi-set helper
 *   getAsyncStorage    — legacy single-get helper
 *   removeAsyncStorage — legacy multi-remove helper
 */
export {
	storage,
	safeStringify,
	setAsyncStorage,
	getAsyncStorage,
	removeAsyncStorage,
} from "./storage.web";
