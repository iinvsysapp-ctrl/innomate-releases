import { API_CONFIG, apiService, toastShow } from "@packages/shared";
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
	const isFormData = typeof FormData !== "undefined" && value instanceof FormData;
	const data = image && isFormData ? value : { [field]: value };
	const headers = image && isFormData ? API_CONFIG.MULTIPART_FORM : API_CONFIG.APPLICATION_JSON;

	const payload = {
		headers,
		url: USER_SETTINGS_API.USER_INFO_UPDATE,
		method: "put",
		data,
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		toastShow("Profile updated successfully", "success");
		return response?.data || {};
	}
	return {};
};

export { getUserInfo, updateProfile };
