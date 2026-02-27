// import { saveConsole } from "../../../../../apps/mobile/Application_Configuration_Modules/applicationLog/console";
// import { toastShow } from "../../../../../apps/mobile/Application_Configuration_Modules/screenComponents/All_toast";
import { BASEURL } from "./base_url";
import { apiInterceptor } from "./interceptor";
import axios from "axios";
// Dynamically require `react-hot-toast` only on web/desktop where it's installed.
let hotToast = null;
try {
	if (typeof window !== "undefined" && window?.document) {
		// require inside try/catch to avoid bundler/runtime errors on mobile if package isn't installed
		// eslint-disable-next-line global-require
		hotToast = require("react-hot-toast");
	}
} catch (e) {
	hotToast = null;
}

const showToastError = (msg) => {
	if (hotToast && typeof hotToast.error === "function") {
		hotToast.error(msg);
	} else if (typeof toastShow === "function") {
		toastShow(msg);
	} else {
		console.warn("Toast not available:", msg);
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
	console.log("API SERVICE REQUEST================>", JSON.stringify(payload), "", "", "");

	const retryCount = 1;
	// const retryDelay = 1000;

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
			});

			// Manual timeout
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

				// // Wait → exponential delay
				// await new Promise((res) => setTimeout(res, retryDelay * attempts)); - this will help to make next retry call with some delay for now it's a single retry so no need now

				return makeRequest(); // Retry
			}
		}
	};

	return makeRequest();
};

// export const apiService = async (payload) => {
// 	saveConsole("API SERVICE REQUEST =>", payload, "", "", "");

// 	try {
// 		const CancelToken = axios.CancelToken;
// 		const source = CancelToken.source();

// 		const axiosPromise = apiInterceptor({
// 			method: payload?.method ? payload?.method : "post",
// 			url: payload?.url ? payload?.url : "",
// 			baseURL: payload?.baseUrl ? payload?.baseUrl : BASEURL,
// 			timeout: 0,
// 			cancelToken: source.token,
// 			headers: payload?.headers ? payload?.headers : API_CONFIG.APPLICATION_JSON,
// 			data: payload?.data ? payload?.data : undefined,
// 		});

// 		const timer = setTimeout(() => {
// 			source.cancel("timeout");
// 		}, API_CONFIG.TIMEOUT);

// 		try {
// 			const response = await axiosPromise;
// 			clearTimeout(timer);
// 			return response;
// 		} catch (err) {
// 			clearTimeout(timer);
// 			saveConsole("API SERVICE ERROR =>", err);
// 			throw err;
// 		}
// 	} catch (e) {
// 		saveConsole("API SERVICE ERROR =>", e);
// 		throw e;
// 	}
// };
