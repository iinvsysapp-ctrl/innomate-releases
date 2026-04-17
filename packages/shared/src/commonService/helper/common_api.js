import { apiService } from "../apiService";

export const switchDetailsApiFunc = async (receiveddata) => {
	const payload = {
		method: "post",
		url: `devices/addSwitches`,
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
	}
};
