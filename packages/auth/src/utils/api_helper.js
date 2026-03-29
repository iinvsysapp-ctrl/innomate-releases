import { apiService } from "@packages/shared";
import { AUTH_SUB_URL } from "../constants";

const DeleteAcount = async () => {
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
};
export { DeleteAcount };
