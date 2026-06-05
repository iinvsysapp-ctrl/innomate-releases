import { apiService } from "../commonService/apiService";

// GET /alerts/unack-count -- total unacknowledged alert count
export const getUnackCountAPI = async () => {
	const payload = {
		method: "get",
		url: "alerts/unack-count",
	};
	return apiService(payload);
};
