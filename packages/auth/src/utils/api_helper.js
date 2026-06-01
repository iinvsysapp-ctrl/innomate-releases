import { apiService, log } from "@packages/shared";
import { AUTH_SUB_URL } from "../constants";
import { createPayload } from "./payloadcreation";

const DeleteAcount = async () => {
	try {
		const payload = {
			url: AUTH_SUB_URL.ACCOUNT_DELETE,
			method: "delete",
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response || [];
		}
		return [];
	} catch (error) {
		log.err("DeleteAcount: failed to delete account", error);
		return [];
	}
};

const SessionOverrideLogin = async (data) => {
	try {
		const payload = await createPayload({
			url: AUTH_SUB_URL.ADD_SESSION,
			method: "post",
			data,
			includeDeviceInfo: true,
		});
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response || [];
		}
		return [];
	} catch (error) {
		log.err("SessionOverrideLogin: failed to override session login", error);
		return [];
	}
};

export { DeleteAcount, SessionOverrideLogin };
