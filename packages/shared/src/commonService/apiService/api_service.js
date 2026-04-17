// Vite → applicationLog/index.js → console.js (web stub)
// Metro → applicationLog/index.native.js → console.native.js (full RN logger)
import { BASEURL } from "./base_url";
import { apiInterceptor } from "./interceptor";
import axios from "axios";
import { toastShow } from "../toast";
import { saveConsole } from "../applicationLog";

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
	saveConsole("API SERVICE REQUEST================>", JSON.stringify(payload), "", "", "");

	const retryCount = 1;
	let attempts = 0;

	const makeRequest = async () => {
		attempts++;

		try {
			const CancelToken = axios.CancelToken;
			const source = CancelToken.source();
			// timer is kept for manual cancel fallback (belt-and-suspenders over axios timeout)
			const timer = setTimeout(() => {
				source.cancel("timeout");
			}, API_CONFIG.TIMEOUT + 1000);

			const axiosPromise = apiInterceptor({
				method: payload?.method || "post",
				url: payload?.url || "",
				baseURL: payload?.baseUrl || BASEURL,
				timeout: API_CONFIG.TIMEOUT,
				cancelToken: source.token,
				headers: payload?.headers || API_CONFIG.APPLICATION_JSON,
				data: payload?.data || undefined,
				skipToast: payload?.skipToast || false,
			});

			const response = await axiosPromise;
			clearTimeout(timer);
			return response;
		} catch (error) {
			if (axios.isCancel(error)) {
				if (attempts > retryCount) {
					if (!toastCooldown) {
						toastCooldown = true;
						setTimeout(() => { toastCooldown = false; }, 3000);
						showToastError(customMessage);
					}
					return null;
				}
				return makeRequest(); // Retry once
			}
			throw error;
		}
	};

	return makeRequest();
};
