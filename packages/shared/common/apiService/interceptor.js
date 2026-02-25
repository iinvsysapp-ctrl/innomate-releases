// import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
// import { saveConsole } from "../applicationLog/console";
// import { toastShow } from "../screenComponents/All_toast";
import EventEmitter from "react-native-eventemitter";
// import { PRODUCT_TYPE } from "../../constants";
import { DeviceEventEmitter } from "react-native";
import uuid from "react-native-uuid";
import { getAsyncStorage } from "../../src/storage/storage";

// import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";

axios.interceptors.request.use(async (config) => {
	try {
		const token = await getAsyncStorage("userToken");

		if (token) {
			let uuidString1 = uuid.v4();

			// if (PRODUCT_TYPE == "5") {
			config.headers.Authorization = `Bearer ${JSON.parse(token)}`;
			// config.headers.api_uuid = uuidString1;
			config.headers["X-Request-Id"] = uuidString1;
			// } else {
			// 	config.headers.Authorization = `Bearer ${token}`;
			// }
		}
		// saveConsole(
		// 	LOG_TYPE[0],
		// 	CONSOLE_MODE[3],
		// 	MODULE_NUMBER[21] + "10",
		// 	`API REQUEST HEADERS:
		// 	URL: ${config.baseURL || ""}${config.url}
		// 	AUTHORIZATION: ${config.headers.Authorization ? "SET" : "NOT SET"}
		// 	X-Request-Id: ${config.headers["X-Request-Id"]}`,
		// );
	} catch (e) {
		console.log(e);
	}
	return config;
});

let toastCooldown = false; // outside interceptor scope

axios.interceptors.response.use(
	(res) => {
		// Allow only 2xx series responses
		if (res?.status >= 200 && res?.status < 300) {
			const responseUrl = `${res.config.baseURL || ""}${res.config.url}`;
			const requestId = res.config.headers["x-request-id"] || res.config.headers["X-Request-Id"];
			// saveConsole(
			// 	LOG_TYPE[0],
			// 	CONSOLE_MODE[3],
			// 	MODULE_NUMBER[21] + "11",
			// 	`API RESPONSE:
			// 	STATUS: ${res?.status}
			// 	URL: ${responseUrl}
			// 	X-Request-Id: ${requestId}
			// 	DATA: ${JSON.stringify(res?.data)} `,
			// );
			return res;
		}
		return null; // Block any non-2xx even if it comes in "success"
	},
	async (error) => {
		try {
			// saveConsole("ERROR in axios INTERCEPTOR", error);

			const responseUrl = error?.config
				? `${error.config.baseURL || ""}${error.config.url}`
				: "UNKNOWN_URL";

			if (!toastCooldown) {
				toastCooldown = true;
				setTimeout(() => {
					toastCooldown = false;
				}, 3000); // 3-second cooldown

				if (error?.response) {
					const status = error.response?.status;
					const message = error.response.data?.message;
					const requestId =
						error.response?.headers?.["x-request-id"] || error.config?.headers?.["X-Request-Id"];
					// Log server responses but do NOT show server-toasts in UI.
					// The app intentionally displays only two toast messages:
					// 1) "Please check your internet connection and try again" (network no-response)
					// 2) "API time out please try again" (timeout no-response)
					// saveConsole(
					// 	LOG_TYPE[2],
					// 	CONSOLE_MODE[3],
					// 	MODULE_NUMBER[21] + "12",
					// 	status >= 500 ? "API ERROR" : "API WARN",
					// 	`STATUS: ${status}
					// 	URL: ${responseUrl}
					// 	X-Request-Id: ${requestId}
					// 	MESSAGE: ${message}`,
					// );

					if (status >= 400 && status < 500) {
						if (status === 403) {
							EventEmitter.emit("fore_logout_out");
							return;
						} else {
							// toastShow(message);
						}
					}

					// Return the error object so callers can handle HTTP errors programmatically
					return error;
				} else {
					// No response from server — could be timeout or network error
					// saveConsole(
					// 	LOG_TYPE[2],
					// 	CONSOLE_MODE[3],
					// 	MODULE_NUMBER[21] + "13",
					// 	`API ERROR
					// 	STATUS: NO RESPONSE
					// 	URL: ${responseUrl}
					// 	MESSAGE: ${error.message}`,
					// );

					const isTimeout =
						error?.code === "ECONNABORTED" ||
						(error?.message || "").toLowerCase().includes("timeout");

					if (!isTimeout) {
						// toastShow("Please check your internet connection and try again");
						DeviceEventEmitter.emit("network_status", false);
					}
				}
			}
			return Promise.reject(error);
			// Don't return the error response (block it)
			// return null;
		} catch (e) {
			// saveConsole("CATCH ERROR in axios INTERCEPTOR", e);
		}
	},
);

export const apiInterceptor = axios;
