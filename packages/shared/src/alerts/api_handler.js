import { apiService } from "../commonService/apiService";

// GET /alerts -- paginated list of alerts
export const getAlertsAPI = async ({ userId, limit = 20, page = 1 } = {}) => {
	const payload = {
		method: "get",
		url: `alerts?user_id=${userId}&limit=${limit}&page=${page}`,
	};
	return apiService(payload);
};

// GET /alerts/unack-count -- total unacknowledged alert count
export const getUnackCountAPI = async () => {
	const payload = {
		method: "get",
		url: "alerts/unack-count",
	};
	return apiService(payload);
};

// PUT /alerts/:id/acknowledge -- acknowledge a single alert
export const updateAlert = async (alertId) => {
	const payload = {
		method: "put",
		url: `alerts/${alertId}/acknowledge`,
		data: {},
	};
	const res = await apiService(payload);
	if (res?.status >= 200 && res?.status <= 299) {
		return { success: true };
	}
	return { success: false, message: res?.data?.message ?? "Failed to acknowledge" };
};
