import { API_SUB_URL } from "@packages/shared";
import { APP_CONFIG } from "../../../../apps/mobile/constants"; // need to change import from config file
import { apiService } from "../../../../apps/mobile/Application_Configuration_Modules/api/api_service"; // need to change import from config file

const getCummulationAPI = async (payloadData) => {
	const payload = {
		url: API_SUB_URL.ANALYTICS_GET_CUMMULATION,
		data: payloadData,
		baseUrl: APP_CONFIG.BASEURL1,
	};
	const response = await apiService(payload);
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
