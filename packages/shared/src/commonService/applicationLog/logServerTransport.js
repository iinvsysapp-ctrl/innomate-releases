import { getLogMeta } from "./logMeta";
import { socketioEmit_Events } from "../communicationModule";
import { store } from "../redux";
import { storage } from "../storage";

const LOG_EVENT_ID = "12";
const meta = getLogMeta?.() || { platform: "unknown", app_version: "0.0.0" };

let userId = "";
let isConnected = false;
let appOpenLogged = false;

async function cacheUserId() {
	if (userId) return;
	userId = store.getState().user_state?.user_id || (await storage.getItem("userId")) || "";
}

function createPayload(data) {
	return {
		userId,
		platform: meta.platform,
		app_version: meta.app_version,
		data,
	};
}

export function enqueueServerLog(data) {
	try {
		if (!isConnected || !data || !userId) return;

		if (!appOpenLogged) {
			appOpenLogged = true;
			socketioEmit_Events(
				createPayload(`APP_OPENED platform:${meta.platform} version:${meta.app_version}`),
				LOG_EVENT_ID,
			);
			return;
		}

		socketioEmit_Events(createPayload(String(data)), LOG_EVENT_ID);
	} catch (err) {
		console.log("Log send error", err);
	}
}

export async function SocketonlineListener() {
	await cacheUserId();
	isConnected = true;
}

export function SocketofflineListener() {
	isConnected = false;
}
