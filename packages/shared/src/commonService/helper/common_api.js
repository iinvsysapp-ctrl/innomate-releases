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
};
