import { apiService } from "@packages/shared";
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

export { getUserInfo };
