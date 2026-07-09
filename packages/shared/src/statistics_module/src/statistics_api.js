import { API_SUB_URL } from "./statistics_config";
import { apiService } from "../../commonService/apiService/api_service";
import { APP_CONFIG, log, setDeviceTimeZone } from "../../commonService";

const getIsWaterAPI = async (shareScreenInfo) => {
	try {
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
	} catch (error) {
		log.err("getIsWaterAPI: failed to fetch water availability", error);
		throw error;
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
		log.err("getCummulationAPI: failed to fetch cummulation data", error);
		throw error;
	}
};

const getMonthlySessionAPI = async (payloadData) => {
	try {
		const payload = {
			url: API_SUB_URL.ANALYTICS_GET_MONTHlY_SESSION,
			data: payloadData,
			baseUrl: APP_CONFIG.BASEURL1,
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data?.data;
		}
	} catch (error) {
		log.err("getMonthlySessionAPI: failed to fetch monthly session data", error);
		throw error;
	}
};

const getSwitchDurationAPI = async (payloadData) => {
	try {
		const payload = {
			url: API_SUB_URL.SWITCH_ENERGY_DURATION,
			data: payloadData,
			baseUrl: APP_CONFIG.BASEURL1,
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data;
		}
	} catch (error) {
		log.err("getSwitchDurationAPI: failed to fetch switch duration", error);
		throw error;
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
	if (!response) {
		const error = new Error("Network error");
		log.err("getDeviceZone: failed to fetch device timezone", error);
		throw error;
	}
	if (response?.status >= 200 && response?.status <= 299) {
		setDeviceTimeZone(response?.data?.data);
		return response?.data?.data;
	}
};

const getDeviceInstallation = async (deviceId) => {
	try {
		const payload = {
			method: "post",
			url: `${API_SUB_URL.GET_DEV_TIMEZONE}?device_id=${deviceId}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data?.data;
		}
	} catch (error) {
		log.err("getDeviceInstallation: failed to fetch device installation", error);
		throw error;
	}
};

const getExportFile = async (payloadData) => {
	try {
		const payload = {
			url: API_SUB_URL.EXPORT_DEVICE_STATISTICS,
			data: payloadData,
			baseUrl: APP_CONFIG.BASEURL1,
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data?.filename;
		}
	} catch (error) {
		log.err("getExportFile: failed to fetch export file", error);
		throw error;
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
		log.err("getSerialNumbers: failed to fetch scene serial numbers", error);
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
