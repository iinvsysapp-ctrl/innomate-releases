import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { log, storage } from "@packages/shared";
import { toastShow } from "../screenComponents/All_toast";
import EventEmitter from "react-native-eventemitter";
import { PRODUCT_TYPE } from "../../constants";
import { DeviceEventEmitter } from "react-native";
import uuid from "react-native-uuid";
import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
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
		log.req(
			config.baseURL || config.url || "",
			config.headers["X-Request-Id"],
			config.data ? JSON.stringify(config.data) : "",
		);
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
			log.res(responseUrl, requestId, res.data ? JSON.stringify(res.data) : "");
			return res;
		}
		return null; // Block any non-2xx even if it comes in "success"
	},
	async (error) => {
		try {
			log.sys("INTERCEPTOR", error);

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
					log.sys("INTERCEPTOR", { status, responseUrl, requestId, message });

					if (status >= 400 && status < 500) {
						if (status === 403) {
							EventEmitter.emit("fore_logout_out");
							return;
						} else {
							toastShow(message);
						}
					}

					// Return the error object so callers can handle HTTP errors programmatically
					return error;
				} else {
					// No response from server — could be timeout or network error
					log.sys("INTERCEPTOR", { responseUrl, requestId, message: error.message });

					const isTimeout =
						error?.code === "ECONNABORTED" ||
						(error?.message || "").toLowerCase().includes("timeout");

					if (!isTimeout) {
						toastShow("Please check your internet connection and try again");
						DeviceEventEmitter.emit("network_status", false);
					}
				}
			}
			return Promise.reject(error);
			// Don't return the error response (block it)
			// return null;
		} catch (e) {
			log.err("INTERCEPTOR", e);
		}
	},
);

export const apiInterceptor = axios;
