import { API_SUB_URL } from "./statistics_config";
import { apiService } from "../../commonService/apiService/api_service";
import { APP_CONFIG } from "../../commonService";

const getCummulationAPI = async (payloadData) => {
	const payload = {
		url: API_SUB_URL.ANALYTICS_GET_CUMMULATION,
		data: payloadData,
		baseUrl: APP_CONFIG.BASEURL1,
	};
	const response = await apiService(payload);
	console.warn("response", response);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data;
	}
};

const getMonthlySessionAPI = async (payloadData) => {
	const payload = {
		url: API_SUB_URL.ANALYTICS_GET_MONTHlY_SESSION,
		data: payloadData,
		baseUrl: APP_CONFIG.BASEURL1,
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.data;
	}
};
export { getCummulationAPI, getMonthlySessionAPI };
