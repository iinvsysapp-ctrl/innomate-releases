// Vite → applicationLog/index.js → console.js (web stub)
// Metro → applicationLog/index.native.js → console.native.js (full RN logger)
import { APP_CONFIG } from "../config";
import { apiInterceptor } from "./interceptor";
import axios from "axios";
import { toastShow } from "../toast";
import { log } from "../applicationLog";

const showToastError = (msg) => {
	if (typeof toastShow === "function") {
		toastShow(msg);
	}
};

export const API_CONFIG = {
	TIMEOUT: 15000,
	APPLICATION_JSON: {
		"Content-Type": "application/json",
	},
	MULTIPART_FORM: { "Content-Type": "multipart/form-data" },
};

const customMessage = "Something went wrong!";
let toastCooldown = false;

export const apiService = async (payload) => {
	// log.req(payload?.url || "", "", payload?.data ?? "");

	const retryCount = 1;
	let attempts = 0;

	const makeRequest = async () => {
		attempts++;

		try {
			const CancelToken = axios.CancelToken;
			const source = CancelToken.source();

			const axiosPromise = apiInterceptor({
				method: payload?.method || "post",
				url: payload?.url || "",
				baseURL: payload?.baseUrl || APP_CONFIG.BASEURL,
				timeout: 0,
				cancelToken: source.token,
				headers: payload?.headers || API_CONFIG.APPLICATION_JSON,
				data: payload?.data || undefined,
				skipToast: payload?.skipToast || false,
			});

			const timer = setTimeout(() => {
				source.cancel("timeout");
			}, API_CONFIG.TIMEOUT);

			const response = await axiosPromise;
			clearTimeout(timer);
			return response;
		} catch (error) {
			log.err("API REQUEST ATTEMPT", { attempts, data2: error?.message || error });

			if (axios.isCancel(error)) {
				if (attempts > retryCount) {
					if (!toastCooldown) {
						toastCooldown = true;
						setTimeout(() => {
							toastCooldown = false;
						}, 3000);
						showToastError(customMessage);
					}
					return null;
				}

				return makeRequest(); // Retry
			}
			throw error;
		}
	};

	return makeRequest();
};
