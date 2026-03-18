import { apiService } from "@packages/shared";
import { USER_SHARE_API } from "../constant/api_urls.js";

const getSharedByMeCount = async () => {
	const payload = {
		url: USER_SHARE_API.GET_SHARED_USER_COUNT,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.count || 0;
	}
	return 0;
};

const getSharedToMe = async () => {
	const payload = {
		url: USER_SHARE_API.GET_SHARED_ME,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.data || [];
	}
	return [];
};

const getHierarchy = async () => {
	const payload = {
		method: "get",
		url: USER_SHARE_API.GET_HIERARCHY_LEVEL,
		data: "",
	};

	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.data || [];
	}
};

const getTopHierarchy = async () => {
	const payload = {
		method: "get",
		url: USER_SHARE_API.GET_TOP_HIERARCHY,
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response || [];
	}
};

const getSharedUsers = async () => {
	const payload = {
		url: USER_SHARE_API.GET_SHARED_USERS,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data?.data || [];
	}
	return [];
};

const deleteSharedUser = async (user_id) => {
	const payload = {
		url: USER_SHARE_API.DELETE_SHARED_USER,
		data: { target_user_id: user_id },
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || {};
	}
	throw new Error(response?.data?.message || "Failed to delete shared user");
};

const getSharedHierarchySpecific = async (user_id) => {
	const payload = {
		url: USER_SHARE_API.GET_SHARED_HIERARCHY_SPECIFIC + `/${user_id}`,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || [];
	}
	return [];
};

const removeSpecificAccess = async (location_id, userId, type) => {
	const payload = {
		url: USER_SHARE_API.REMOVE_SPECIFIC_ACCESS,
		data: {
			assignedTo: userId,
			location_id: location_id,
			type: type,
		},
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || {};
	}
	throw new Error(response?.data?.message || "Failed to remove specific access");
};

const UpdateSpecificAccess = async (target_user_id, location_id, type, access_level) => {
	const payload = {
		url: USER_SHARE_API.EDIT_SPECIFIC_ACCESS,
		data: { target_user_id, location_id, type, access_level },
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || {};
	}
	throw new Error(response?.data?.message || "Failed to update specific access");
};

const getlistofdevices = async (location_id, shared_user_id = null, is_recursive = false) => {
	const payload = {
		url: `${USER_SHARE_API.GET_LIST_OF_DEVICES}?location_id=${location_id}&shared_user_id=${shared_user_id}&is_recursive=${is_recursive}&page=${1}&limit=${10}`,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response || [];
	}
	return [];
};

const shareLocation = async (
	assigned_to_name,
	location_id,
	dev_role,
	type,
	force_flag,
	is_recursive,
	device_ids,
) => {
	const payload = {
		url: USER_SHARE_API.POST_SHARE,
		data: {
			to_userName: assigned_to_name,
			location_ids: [location_id],
			device_ids: [device_ids],
			role: dev_role,
			type: type,
			force_flag: force_flag,
			is_recursive: is_recursive,
		},
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || {};
	}
	throw new Error(response?.data?.message || "Failed to share location");
};

const getSubHierarchy = async (hierarchy_id) => {
	const payload = {
		method: "get",
		url: `${USER_SHARE_API.GET_SUB_HIERARCHY}?hierarchy_id=${hierarchy_id}`,
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response || [];
	}
};

export {
	getSharedByMeCount,
	getSharedToMe,
	getHierarchy,
	getSharedUsers,
	deleteSharedUser,
	getSharedHierarchySpecific,
	removeSpecificAccess,
	UpdateSpecificAccess,
	shareLocation,
	getlistofdevices,
	getTopHierarchy,
	getSubHierarchy,
};
