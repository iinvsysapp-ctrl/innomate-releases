import { API_SUB_URL } from "./statistics_config";
import { apiService } from "../../commonService/apiService/api_service";
import { APP_CONFIG, saveConsole, setDeviceTimeZone } from "../../commonService";

const getIsWaterAPI = async (shareScreenInfo) => {
	let sub_url = shareScreenInfo?.isSharedScreen
		? `v3/devices/water-availability?shared=true&assignedFrom=${shareScreenInfo.user_id}`
		: `v3/devices/water-availability?shared=false`;
	const payload = {
		url: sub_url,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.data;
	}
};

const getCummulationAPI = async (payloadData) => {
	try {
		const payload = {
			url: API_SUB_URL.ANALYTICS_GET_CUMMULATION,
			data: payloadData,
			baseUrl: APP_CONFIG.BASEURL1,
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data?.data;
		}
	} catch (error) {
		saveConsole("Error in getCummulationAPI", error);
		throw new Error("Unable to fetch cummulation data", error);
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
	if (!payloadData?.user_id) {
		saveConsole("getDeviceZone", "user_id is missing in payloadData", payloadData);
		return;
	}
	const payload = {
		method: "post",
		url: API_SUB_URL.GET_DEV_TIMEZONE,
		data: payloadData,
	};
	const response = await apiService(payload);
	if (!response) throw new Error("Network error");
	if (response?.status >= 200 && response?.status <= 299) {
		setDeviceTimeZone(response?.data?.data);
		return response?.data?.data;
	}
};

const getDeviceInstallation = async (deviceId) => {
	const payload = {
		method: "post",
		url: `${API_SUB_URL.GET_DEV_TIMEZONE}?device_id=${deviceId}`,
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.data;
	}
};

const getExportFile = async (payloadData) => {
	const payload = {
		url: API_SUB_URL.EXPORT_DEVICE_STATISTICS,
		data: payloadData,
		baseUrl: APP_CONFIG.BASEURL1,
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.filename;
	}
};

const getSerialNumbers = async (userData) => {
	try {
		const payload = {
			baseUrl: APP_CONFIG.BASEURL1,
			url: API_SUB_URL.LATEST_TIMESTAMP,
			data: userData,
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
	getExportFile,
	getDeviceInstallation,
};
