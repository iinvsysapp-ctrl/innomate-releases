// Vite → applicationLog/index.js → console.js (web stub)
// Metro → applicationLog/index.native.js → console.native.js (full RN logger)
import { BASEURL } from "./base_url";
import { apiInterceptor } from "./interceptor";
import axios from "axios";
import { toastShow } from "../toast";
import { saveConsole } from "../../../../../apps/mobile/Application_Configuration_Modules/applicationLog/console";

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

			const axiosPromise = apiInterceptor({
				method: payload?.method || "post",
				url: payload?.url || "",
				baseURL: payload?.baseUrl || BASEURL,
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
			console.log(`API ERROR (Attempt ${attempts}) =>`, error);

			if (axios.isCancel(error)) {
				console.log(attempts > retryCount, "attempts", attempts, retryCount);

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

				console.log("entered for retry", toastCooldown);
				return makeRequest(); // Retry
			}
			throw error;
		}
	};

	return makeRequest();
};
