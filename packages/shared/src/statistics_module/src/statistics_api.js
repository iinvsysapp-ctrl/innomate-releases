import { API_SUB_URL } from "./statistics_config";
import { apiService } from "../../commonService/apiService/api_service";
import { APP_CONFIG } from "../../commonService";

const getIsWaterAPI = async (payloadData) => {
	const payload = {
		url: API_SUB_URL.GET_IS_WATER,
		data: payloadData,
		baseUrl: APP_CONFIG.BASEURL1,
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data;
	}
};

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

const getSwitchDurationAPI = async (payloadData) => {
	const payload = {
		url: API_SUB_URL.SWITCH_ENERGY_DURATION,
		data: payloadData,
		baseUrl: APP_CONFIG.BASEURL1,
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data;
	}
};

const getDeviceZone = async (payloadData) => {
	const payload = {
		url: API_SUB_URL.GET_DEV_TIMEZONE,
		data: payloadData,
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.data;
	}
};

const getSerialNumbers = async (last_time_sync_data) => {
	try {
		const payload = {
			baseUrl: APP_CONFIG.BASEURL1,
			url: API_SUB_URL.LATEST_TIMESTAMP,
			data: last_time_sync_data,
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data;
		}
	} catch (error) {
		throw new Error("Unable to fetch scene serial numbers", error);
	}
};

export {
	getIsWaterAPI,
	getCummulationAPI,
	getMonthlySessionAPI,
	getDeviceZone,
	getSerialNumbers,
	getSwitchDurationAPI,
};
