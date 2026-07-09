import axios from "axios";
import { appEventEmitter } from "../appEventEmitter";
import { generateUUID } from "../helper";
import { toastShow } from "../toast";
import { storage } from "../storage";
import { log } from "../applicationLog";

const showToastError = (msg) => {
	if (typeof toastShow === "function") {
		toastShow(msg);
	}
};

axios.interceptors.request.use(async (config) => {
	try {
		const token = await storage.getItem("userToken");
		const uuidString1 = generateUUID();
		config.headers["X-Request-Id"] = uuidString1;
		if (token) {
			config.headers.Authorization = `Bearer ${token}`;
		}
		const url = `${config.baseURL || ""}${config.url}`;
		const pld = config.data != null ? JSON.stringify(config.data) : "";
		log.req(url, uuidString1, pld);
	} catch (e) {
		log.err("INTERCEPTOR REQUEST", e?.message || e);
	}
	return config;
});

let toastCooldown = false;

axios.interceptors.response.use(
	(res) => {
		if (res?.status >= 200 && res?.status < 300) {
			const responseUrl = `${res.config.baseURL || ""}${res.config.url}`;
			const requestId = res.config.headers["x-request-id"] || res.config.headers["X-Request-Id"];
			log.res(res.status, responseUrl, requestId, res.data);
			return res;
		}
		return null;
	},
	async (error) => {
		try {
			const skipToast = error?.config?.skipToast;
			const responseUrl = error?.config
				? `${error.config.baseURL || ""}${error.config.url}`
				: "UNKNOWN_URL";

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

					log.sys("STS: URL: REQ-ID: MSG", { status, responseUrl, requestId, message });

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
					log.sys("STS:NO_RESPONSE URL: MSG", { responseUrl, message: error.message });

					const isTimeout =
						error?.code === "ECONNABORTED" ||
						(error?.message || "").toLowerCase().includes("timeout");

					if (!isTimeout) {
						saveConsole("API ERROR", "Please check your internet connection and try again", "", "");
						toastShow("Oops! Something went wrong", "error");
						return Promise.reject(error);
					}
				}
			}
			return Promise.reject(error);
		} catch (e) {
			log.err("INTERCEPTOR RESPONSE", e?.message || e);
			return Promise.reject(e);
		}
	},
);

export const apiInterceptor = axios;
