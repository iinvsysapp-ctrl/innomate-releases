import { storage } from "../storage";
import { getLogMeta } from "./logMeta";
import { socketioEmit_Events } from "../communicationModule";
import { store } from "../redux";

const BUFFER_KEY = "app_log_buffer";
const MAX_BUFFER_LOG_LINE = 2000;

export let isConnected = false;
let isInitialized = false;
let userId = "";
let logBuffer = [];

const meta = getLogMeta?.() || { platform: "unknown", app_version: "0.0.0" };

async function init() {
	if (!userId) {
		userId =
			store.getState().user_state?.initialState?.user_id || (await storage.getItem("userId"));
	}

	if (isInitialized) return;

	isInitialized = true;
	logBuffer = (await storage.getItem(BUFFER_KEY)) || [];
}

export async function saveLogBuffer() {
	try {
		await storage.setItem(BUFFER_KEY, logBuffer);
	} catch (err) {
		console.log("Buffer save failed", err);
	}
}

function createPayload(data) {
	return { userId, platform: meta.platform, app_version: meta.app_version, data };
}

async function flushLogs() {
	if (logBuffer.length == 0) return;
	while (logBuffer.length > 0) {
		socketioEmit_Events(logBuffer.shift(), "10");
	}
	await saveLogBuffer();
}

export async function enqueueServerLog(data) {
	try {
		await init();
		if (!userId) return;
		const payload = createPayload(data);

		if (isConnected) {
			socketioEmit_Events(payload, "10");
			return;
		}

		logBuffer.push(payload);
		if (logBuffer.length > MAX_BUFFER_LOG_LINE) {
			logBuffer.shift();
		}
		// await saveBuffer(); //setItem should happen only when app is closed until store it in local variable
	} catch (err) {
		console.log("Log enqueue error", err);
	}
}

export async function SocketonlineListener() {
	isConnected = true;
	await flushLogs();
}

export function SocketofflineListener() {
	isConnected = false;
}
