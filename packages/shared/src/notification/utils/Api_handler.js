import { apiService } from "@packages/shared";
import { NOTIFICATION_APIS } from "../config";

const getNotificationsAPI = async (sourceFlag = 0, pageNo = 1) => {
	const payload = {
		method: "get",
		url: `${NOTIFICATION_APIS.GET_NOTIFICATIONS}?source_flag=${sourceFlag}&page=${pageNo}&limit=10`,
	};
	const response = await apiService(payload);
	return response?.status >= 200 && response?.status <= 299 ? response?.data : null;
};

const markAsReadAPI = async (ids, sourceFlag = 0) => {
	const payload = {
		method: "post",
		url: "users/notifications/mark-read",
		skipToast: true,
		data: {
			notification_ids: ids,
			source_flag: sourceFlag,
		},
	};

	try {
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return true;
		}
	} catch (error) {}
	return false;
};

const getNotificationCountAPI = async () => {
	const payload = {
		method: "get",
		url: NOTIFICATION_APIS.GET_NOTIFICATION_COUNT,
	};
	try {
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data?.total_unread_notification_count || 0;
		}
	} catch (error) {
		return 0;
	}
};

const removeNotificationAPI = async (deleteall = false, ids = [], tab = "users") => {
	const data = {
		deleteAll: deleteall,
	};
	if (Array.isArray(ids) && ids.length > 0) {
		data.ids = ids;
	}
	const payload = {
		method: "delete",
		url: `${NOTIFICATION_APIS.REMOVE_NOTIFICATION}/${tab}`,
		data,
	};

	try {
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return true;
		}
	} catch (error) {
		console.error("Error removing notifications:", error);
		return false;
	}
};

export { getNotificationsAPI, markAsReadAPI, getNotificationCountAPI, removeNotificationAPI };
