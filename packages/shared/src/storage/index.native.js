/**
 * Storage barrel export — React Native (Mobile)
 *
 * Metro resolves this file (index.native.js) over index.js.
 *
 * Exports the same API surface as index.js (web/desktop).
 */
export {
	storage,
	safeStringify,
	setAsyncStorage,
	getAsyncStorage,
	removeAsyncStorage,
} from "./storage.native.js";
