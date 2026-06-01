import { API_SUB_URL } from "./router_config";
import { apiService } from "../../commonService/apiService/api_service";
import { log } from "../../commonService";

const getRouterList = async (payloadData) => {
	try {
		const payload = { url: API_SUB_URL.GET_ROUTER_LIST, data: payloadData };
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			let finalData = [];
			response?.data?.data.forEach((ele) => {
				ele["selected"] = false;
				finalData.push(ele);
			});
			return finalData || [];
		}
	} catch (e) {
		log.err("getRouterList: failed to fetch router list", e);
		return e;
	}
};

const getDevicesByRouter = async (payloadData, value) => {
	console.log("getDevicesByRouter", payloadData, value);
	try {
		const payload = {
			url: API_SUB_URL.GET_DEVICE_BY_ROUTER,
			data: { router_details: payloadData, ...value },
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			console.log("response?.data?.data", response?.data?.data);
			return response?.data?.data;
		}
	} catch (e) {
		log.err("getDevicesByRouter: failed to fetch devices by router", e);
		return e;
	}
};

const updateRouterStatus = async (payloadData) => {
	try {
		const payload = {
			method: "patch",
			url: API_SUB_URL.UPDATE_ROUTER_STATUS,
			data: payloadData,
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			return true;
		}
	} catch (e) {
		log.err("updateRouterStatus: failed to update router status", e);
		return e;
	}
};

export { getRouterList, getDevicesByRouter, updateRouterStatus };
