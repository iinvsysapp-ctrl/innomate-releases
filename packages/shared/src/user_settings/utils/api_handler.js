import { API_CONFIG, apiService, log, toastShow } from "@packages/shared";
import { USER_SETTINGS_API } from "../constant/api_urls_user";
const getUserInfo = async () => {
	try {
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
	} catch (error) {
		log.err("getUserInfo: failed to fetch user info", error);
		return [];
	}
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
	try {
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			toastShow("Profile updated successfully", "success");
			return response?.data || {};
		}
		return {};
	} catch (error) {
		log.err("updateProfile: failed to update profile", error);
		return {};
	}
};

export { getUserInfo, updateProfile };
