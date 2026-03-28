import { API_CONFIG, apiService } from "@packages/shared";
import { USER_SETTINGS_API } from "../constant/api_urls_user";
const getUserInfo = async () => {
	const payload = {
		url: USER_SETTINGS_API.GET_USER_INFO,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.data || [];
	}
	return [];
};

const updateProfile = async (field, value, image = false) => {
	const payload = {
		headers: image ? API_CONFIG.MULTIPART_HEADER : API_CONFIG.APPLICATION_JSON,
		url: USER_SETTINGS_API.USER_INFO_UPDATE,
		method: "put",
		data: { [field]: value },
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || {};
	}
	return {};
};

export { getUserInfo, updateProfile };
