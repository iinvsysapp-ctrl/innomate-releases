import { APP_CONFIG } from "../config";
import { storage } from "../storage";
import appEventEmitter from "../appEventEmitter";
import { getLogMeta } from "./logMeta";

const SERVER_LOG_EVENT = "app_log_emit";
const BUFFER_KEY = "app_log_buffer";
const MAX_BUFFER_BYTES = 500 * 1024;

let connected = false;
let asyncStarted = false;
let meta = { platform: "unknown", app_version: "0.0.0" };
let userId = "";
let buffer = [];
let persistTimer = null;

try {
	meta = getLogMeta() || meta;
} catch (_) {}

const refreshUserId = async () => {
	try {
		const id = (await storage.getItem("user_id")) ?? (await storage.getItem("userId"));
		if (id) userId = String(id);
	} catch (_) {}
};

const persistBuffer = async () => {
	try {
		await storage.setItem(BUFFER_KEY, buffer);
	} catch (_) {}
};

// Debounced persist so a burst of offline logs doesn't hammer storage.
const persistSoon = () => {
	if (persistTimer) return;
	persistTimer = setTimeout(() => {
		persistTimer = null;
		persistBuffer();
	}, 1000);
};

const sizeOf = (value) => {
	try {
		return JSON.stringify(value).length;
	} catch (_) {
		return 0;
	}
};

const enforceCap = () => {
	while (buffer.length > 1 && sizeOf(buffer) > MAX_BUFFER_BYTES) {
		buffer.shift();
	}
};

const flush = () => {
	try {
		if (!connected || buffer.length === 0) return;
		const pending = buffer;
		buffer = [];
		for (let i = 0; i < pending.length; i++) {
			appEventEmitter.emit(SERVER_LOG_EVENT, pending[i]);
		}
		persistBuffer();
	} catch (_) {}
};

const loadBuffer = async () => {
	try {
		const saved = await storage.getItem(BUFFER_KEY);
		if (Array.isArray(saved) && saved.length) {
			buffer = saved.concat(buffer);
			enforceCap();
			if (connected) flush();
		}
	} catch (_) {}
};

const ensureStarted = () => {
	if (asyncStarted) return;
	asyncStarted = true;
	loadBuffer();
	refreshUserId();
};

const buildPayload = (data) => ({
	userId,
	platform: meta.platform,
	app_version: meta.app_version,
	data,
});

export const enqueueServerLog = (data) => {
	try {
		if (APP_CONFIG?.CONSOLE !== true) return;
		if (data == null) return;
		ensureStarted();
		const payload = buildPayload(String(data));
		if (connected) {
			appEventEmitter.emit(SERVER_LOG_EVENT, payload);
		} else {
			buffer.push(payload);
			enforceCap();
			persistSoon();
		}
	} catch (_) {
		console.log("ERR enqueuing server log", _);
	}
};

appEventEmitter.on("socket_connected", () => {
	connected = true;
	ensureStarted();
	refreshUserId();
	flush();
});
appEventEmitter.on("socket_disconnected", () => {
	connected = false;
});
