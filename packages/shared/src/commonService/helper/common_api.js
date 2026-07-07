import { apiService } from "../apiService";

export const switchDetailsApiFunc = async (receiveddata) => {
	const payload = {
		method: "post",
		url: `v3/devices/add-switch`,
		data: receiveddata,
	};
	const response = await apiService(payload);
	if (response?.status === 200) {
	}
};

export const getDeviceDataAPI = async (serial_no) => {
	const params = new URLSearchParams({ serial_no: String(serial_no ?? "") });
	const payload = {
		method: "get",
		url: `v3/devices/serial-no?${params.toString()}`,
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		const deviceList = response.data.deviceResponse;
		return deviceList;
	} else {
		return false;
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
