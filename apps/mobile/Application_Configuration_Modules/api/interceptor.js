import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { saveConsole } from "@packages/shared";
import { toastShow } from "../screenComponents/All_toast";
import EventEmitter from "react-native-eventemitter";
import { PRODUCT_TYPE } from "../../constants";
import { DeviceEventEmitter } from "react-native";
import uuid from "react-native-uuid";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
import { storage } from "@packages/shared";

axios.interceptors.request.use(async (config) => {
	try {
		const token = await storage.getItem("userToken");
		//console.error("INTERCEPTOR TOKEN", token);

		if (token) {
			let uuidString1 = uuid.v4();

			if (PRODUCT_TYPE == "5") {
				// Token is already a plain string, no need to JSON.parse
				config.headers.Authorization = `Bearer ${token}`;
				// config.headers.api_uuid = uuidString1;
				config.headers["X-Request-Id"] = uuidString1;
			} else {
				config.headers.Authorization = `Bearer ${token}`;
			}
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
		saveConsole("INTERCEPTOR REQUEST ERROR", String(e?.message || e));
	}
	return config;
});

let toastCooldown = false;
let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => refreshSubscribers.push(cb);
const onTokenRefreshed = (newToken) => {
	refreshSubscribers.forEach((cb) => cb(newToken));
	refreshSubscribers = [];
};

const tryRefreshToken = async () => {
	const refreshToken = await storage.getItem("refreshToken");
	if (!refreshToken) return null;
	try {
		const res = await axios.post(
			`v3/users/refresh-token`,
			{ refreshToken },
		);
		const newToken = res?.data?.token || res?.data?.jwt_token;
		if (newToken) {
			await storage.setItem("userToken", newToken);
			return newToken;
		}
	} catch (_e) {
		// Refresh failed
	}
	return null;
};

axios.interceptors.response.use(
	(res) => {
		if (res?.status >= 200 && res?.status < 300) {
			const responseUrl = `${res.config.baseURL || ""}${res.config.url}`;
			const requestId = res.config.headers["x-request-id"] || res.config.headers["X-Request-Id"];
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[3],
				MODULE_NUMBER[21] + "11",
				`API RESPONSE: STATUS: ${res?.status} URL: ${responseUrl} X-Request-Id: ${requestId}`,
			);
			return res;
		}
		return null;
	},
	async (error) => {
		try {
			saveConsole("ERROR in axios INTERCEPTOR", String(error?.message || error));

			const responseUrl = error?.config
				? `${error.config.baseURL || ""}${error.config.url}`
				: "UNKNOWN_URL";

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
					`STATUS: ${status} URL: ${responseUrl} X-Request-Id: ${requestId} MESSAGE: ${message}`,
				);

				if (status === 401 && !error.config._retry) {
					if (isRefreshing) {
						return new Promise((resolve) => {
							subscribeTokenRefresh((newToken) => {
								error.config.headers.Authorization = `Bearer ${newToken}`;
								resolve(axios(error.config));
							});
						});
					}
					isRefreshing = true;
					error.config._retry = true;
					const newToken = await tryRefreshToken();
					isRefreshing = false;
					if (newToken) {
						onTokenRefreshed(newToken);
						error.config.headers.Authorization = `Bearer ${newToken}`;
						return axios(error.config);
					}
					EventEmitter.emit("force_logout");
					return Promise.reject(error);
				}

				if (status === 403) {
					EventEmitter.emit("force_logout");
					return Promise.reject(error);
				}

				if (status >= 400 && status < 500) {
					if (!toastCooldown) {
						toastCooldown = true;
						setTimeout(() => { toastCooldown = false; }, 3000);
						toastShow(message);
					}
				}

				return error;
			} else {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[3],
					MODULE_NUMBER[21] + "13",
					`API ERROR STATUS: NO RESPONSE URL: ${responseUrl} MESSAGE: ${error.message}`,
				);

				const isTimeout =
					error?.code === "ECONNABORTED" ||
					(error?.message || "").toLowerCase().includes("timeout");

				if (!isTimeout && !toastCooldown) {
					toastCooldown = true;
					setTimeout(() => { toastCooldown = false; }, 3000);
					toastShow("Please check your internet connection and try again");
					DeviceEventEmitter.emit("network_status", false);
				}
			}

			return Promise.reject(error);
		} catch (e) {
			saveConsole("CATCH ERROR in axios INTERCEPTOR", String(e?.message || e));
		}
	},
);

export const apiInterceptor = axios;
