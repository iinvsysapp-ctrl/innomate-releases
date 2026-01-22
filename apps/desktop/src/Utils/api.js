// api.js
import { useError } from "./ErrorContext.js"; // from earlier example

export function useApi() {
	const { showError } = useError();

	async function callApi(fn) {
		try {
			const res = await fn();
			return res;
		} catch (err) {
			if (!err.response || err.code === "ECONNABORTED") {
				console.log("Network error:", err.message);
				showError(() => callApi(fn)); // show retry screen only for network issue
			} else {
				console.warn("API error:", err.response.status);
			}
			throw err;
		}
	}

	return { callApi };
}
