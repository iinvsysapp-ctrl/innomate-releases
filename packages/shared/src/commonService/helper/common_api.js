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
