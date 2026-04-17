import { apiService, APP_CONFIG } from "@packages/shared";
import { deviceConfigure } from "../constant";
import { API_URL } from "../constant/Config";

const getMenuConfig = (productId, nodeType) => {
	const config = deviceConfigure[productId];

	if (!config) return [];

	if (config[nodeType]) {
		return config[nodeType].menu;
	}

	return config.menu ?? config.default?.menu ?? [];
};
const getSwitchImageUrl = (filename) =>
	filename ? `${APP_CONFIG.BASEURL}devices/download-switch-image?file_name=${filename}` : null;

const getswitchTypes = async () => {
	const payload = {
		url: API_URL.GET_SWITCH_TYPES,
		method: "get",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || [];
	}
	return payload;
};

export { getMenuConfig, getswitchTypes, getSwitchImageUrl };
