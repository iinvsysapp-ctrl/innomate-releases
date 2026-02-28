import axios from "axios";
import EventEmitter from "eventemitter3";
import { generateUUID } from "../helper";
import { getAsyncStorage } from "../storage";
// Vite → applicationLog/index.js → console.js (web stub)
// Metro → applicationLog/index.native.js → console.native.js (full RN logger)
import { saveConsole } from "../applicationLog";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
// Vite resolves → index.js → All_Toast.js (react-hot-toast)
// Metro resolves → index.native.js → All_Toast.native.js (react-native-root-toast)
import { toastShow } from "../toast";
import { storage } from "@packages/shared";

const showToastError = (msg) => {
	if (typeof toastShow === "function") {
		toastShow(msg);
	}
};

axios.interceptors.request.use(async (config) => {
	try {
		const token = await storage.getItem("userToken");
		saveConsole("INTERCEPTOR TOKEN", token);
		let uuidString1 = generateUUID();
		config.headers["X-Request-Id"] = uuidString1;
		if (token) {
			saveConsole("uuidString1", uuidString1);
			config.headers.Authorization = `Bearer ${token}`;
		}
		saveConsole(
			"API REQUEST HEADERS:",
			"URL:",
			`${config.baseURL || ""}${config.url}`,
			"AUTHORIZATION:",
			config.headers.Authorization ? "SET" : "NOT SET",
			"X-Request-Id:",
			config.headers["X-Request-Id"],
		);
	} catch (e) {
		saveConsole("ERROR in INTERCEPTOR", e);
	}
	return config;
});

let toastCooldown = false;

axios.interceptors.response.use(
	(res) => {
		if (res?.status >= 200 && res?.status < 300) {
			const responseUrl = `${res.config.baseURL || ""}${res.config.url}`;
			const requestId = res.config.headers["x-request-id"] || res.config.headers["X-Request-Id"];
			saveConsole(
				"API RESPONSE:",
				"STATUS:",
				res?.status,
				"URL:",
				responseUrl,
				"X-Request-Id:",
				requestId,
				"DATA:",
				JSON.stringify(res?.data),
			);
			return res;
		}
		return null;
	},
	async (error) => {
		try {
			saveConsole("ERROR in axios INTERCEPTOR", error);

			const responseUrl = error?.config
				? `${error.config.baseURL || ""}${error.config.url}`
				: "UNKNOWN_URL";

			if (!toastCooldown) {
				toastCooldown = true;
				setTimeout(() => {
					toastCooldown = false;
				}, 3000);

				if (error?.response) {
					const status = error.response?.status;
					const message = error.response.data?.message;
					const requestId =
						error.response?.headers?.["x-request-id"] || error.config?.headers?.["X-Request-Id"];

					saveConsole(
						"API ERROR",
						"STATUS:",
						status,
						"URL:",
						responseUrl,
						"X-Request-Id:",
						requestId,
						"MESSAGE:",
						message,
					);

					if (status >= 400 && status < 500) {
						if (status === 403) {
							EventEmitter.emit("fore_logout_out");
							return;
						} else {
							console.error("API ERROR", "STATUS:", status, "URL:", responseUrl, "MESSAGE:", message);
							showToastError(message); // ✅ platform-aware
						}
					}

					return error;
				} else {
					saveConsole(
						"API ERROR",
						"STATUS: NO RESPONSE",
						"URL:",
						responseUrl,
						"MESSAGE:",
						error.message,
					);

					const isTimeout =
						error?.code === "ECONNABORTED" ||
						(error?.message || "").toLowerCase().includes("timeout");

					if (!isTimeout) {
						saveConsole("API ERROR", "Please check your internet connection and try again");
						showToastError("Please check your internet connection and try again"); // ✅ platform-aware
					}
				}
			}
			return Promise.reject(error);
		} catch (e) {
			saveConsole("CATCH ERROR in axios INTERCEPTOR", e);
		}
	},
);

export const apiInterceptor = axios;
