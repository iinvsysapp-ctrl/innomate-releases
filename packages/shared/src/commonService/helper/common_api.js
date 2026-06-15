import { apiService } from "../apiService";
import { log } from "../applicationLog";

export const switchDetailsApiFunc = async (receiveddata) => {
	try {
		const payload = {
			method: "post",
			url: `v3/devices/add-switch`,
			data: receiveddata,
		};
		const response = await apiService(payload);
		if (response?.status === 200) {
		}
	} catch (error) {
		log.err("switchDetailsApiFunc: failed to add switch details", error);
		return null;
	}
};

export const getDeviceDataAPI = async (serial_no) => {
	try {
		const payload = {
			method: "get",
			url: `v3/devices/serial-no?serial_no=${serial_no}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const deviceList = response.data.deviceResponse;
			return deviceList;
		}
	} catch (error) {
		log.err("getDeviceDataAPI: failed to fetch device data by serial no", error);
		return null;
	}
};

export const getListOfDeviceCommonAPI = async (location_id = null, user_id) => {
	let devices = [];
	const payload = {
		method: "get",
		url: `v3/devices/list-of-device-v2?location_id=${location_id}&shared_user_id=${user_id}&is_recursive=${true}&page=${1}&limit=${0}`,
		data: "",
	};

	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		const deviceList = response.data.data;
		const newDevices = deviceList.flatMap((item) => item.devices);
		devices = newDevices;
	}
	return devices;
};
