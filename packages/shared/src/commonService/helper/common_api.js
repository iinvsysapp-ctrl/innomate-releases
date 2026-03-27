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
