import axios from "axios";
import { appEventEmitter } from "../appEventEmitter";
import { generateUUID } from "../helper";
// Vite → applicationLog/index.js → console.js (web stub)
// Metro → applicationLog/index.native.js → console.native.js (full RN logger)

// Vite resolves → index.js → All_Toast.js (react-hot-toast)
// Metro resolves → index.native.js → All_Toast.native.js (react-native-root-toast)
import { toastShow } from "../toast";
// NOTE: import storage from relative path — NOT from "@packages/shared"
// to avoid circular dependency (interceptor.js is re-exported by @packages/shared)
import { storage } from "../storage";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
import { saveConsole } from "../applicationLog";

const showToastError = (msg) => {
	if (typeof toastShow === "function") {
		toastShow(msg);
	}
};

axios.interceptors.request.use(async (config) => {
	try {
		const token = await storage.getItem("userToken");
		saveConsole("INTERCEPTOR TOKEN", token, "", "");
		let uuidString1 = generateUUID();
		config.headers["X-Request-Id"] = uuidString1;
		if (token) {
			saveConsole("INTERCEPTOR uuidString1", uuidString1, "", "");
			config.headers.Authorization = `Bearer ${token}`;
		}
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[3],
			MODULE_NUMBER[21] + "10",
			`API REQUEST HEADERS:
					URL: ${config.baseURL || ""}${config.url}
					AUTHORIZATION: ${config.headers.Authorization ? "SET" : "NOT SET"}
					X-Request-Id: ${config.headers["X-Request-Id"]}`,
		);
	} catch (e) {
		//console.error("ERROR in INTERCEPTOR", e);
		saveConsole("ERROR in INTERCEPTOR", String(e?.message || e), "", "");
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
				LOG_TYPE[0],
				CONSOLE_MODE[3],
				MODULE_NUMBER[21] + "11",
				`API RESPONSE: 
							STATUS: ${res?.status}
							URL: ${responseUrl}
							X-Request-Id: ${requestId}
							DATA: ${JSON.stringify(res?.data)} `,
			);
			return res;
		}
		return null;
	},
	async (error) => {
		try {
			const skipToast = error?.config?.skipToast;

			saveConsole("ERROR in axios INTERCEPTOR", String(error?.message || error), "", "");

			const responseUrl = error?.config
				? `${error.config.baseURL || ""}${error.config.url}`
				: "UNKNOWN_URL";

			// Always surface the backend error body for diagnostics — even for
			// skipToast requests (e.g. dashboard polls), where the detailed log
			// below is otherwise skipped. This makes 4xx validation reasons (422
			// detail, etc.) visible instead of just "Request failed with status …".
			if (error?.response) {
				saveConsole(
					"API ERROR DETAIL",
					`STATUS: ${error.response.status}
						URL: ${responseUrl}
						BODY: ${JSON.stringify(error.response.data)}`,
					"",
					"",
				);
			}

			if (!toastCooldown && !skipToast) {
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
						LOG_TYPE[2],
						CONSOLE_MODE[3],
						MODULE_NUMBER[21] + "12",
						status >= 500 ? "API ERROR" : "API WARN",
						`STATUS: ${status}
											URL: ${responseUrl}
											X-Request-Id: ${requestId}
											MESSAGE: ${message}`,
					);

					if (status >= 400 && status < 500) {
						if (status === 403) {
							appEventEmitter.emit("fore_logout_out");
							return Promise.reject(error);
						}
						showToastError(message);

						return Promise.reject(error);
					}

					return Promise.reject(error);
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[3],
						MODULE_NUMBER[21] + "13",
						`API ERROR
											STATUS: NO RESPONSE
											URL: ${responseUrl}
											MESSAGE: ${error.message}`,
					);

					const isTimeout =
						error?.code === "ECONNABORTED" ||
						(error?.message || "").toLowerCase().includes("timeout");

					if (!isTimeout) {
						saveConsole("API ERROR", "Please check your internet connection and try again", "", "");
						toastShow("Please check your internet connection and try again", "error");
						return Promise.reject(error);
					}
				}
			}
			return Promise.reject(error);
		} catch (e) {
			saveConsole("CATCH ERROR in axios INTERCEPTOR", String(e?.message || e), "", "");
			return Promise.reject(e);
		}
	},
);

export const apiInterceptor = axios;
