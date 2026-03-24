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
		url: USER_SHARE_API.GET_SHARED_TO_ME,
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

const buildHierarchyDetailsUrl = (location_id) => {
	if (!location_id) return USER_SHARE_API.GET_HIERARCHY_DETAILS;
	return `${USER_SHARE_API.GET_HIERARCHY_DETAILS}?parent_location_id=${location_id}`;
};

const getTopHierarchy = async () => {
	const payload = {
		method: "get",
		url: buildHierarchyDetailsUrl(),
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response || [];
	}
	return [];
};

const getSharedUsers = async (assigned_to) => {
	const url = assigned_to
		? `${USER_SHARE_API.GET_SHARED_BY_ME}?assignedTo=${assigned_to}`
		: USER_SHARE_API.GET_SHARED_BY_ME;
	const payload = {
		url: url,
		method: "get",
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || [];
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

const getlistofdevices = async (
	location_id,
	shared_user_id = null,
	is_recursive = false,
	page = 1,
	limit = 10,
) => {
	const payload = {
		url: `${USER_SHARE_API.GET_LIST_OF_DEVICES}?location_id=${location_id}&shared_user_id=${shared_user_id}&is_recursive=${is_recursive}&page=${page}&limit=${limit}`,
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
	const shareUrl = USER_SHARE_API.POST_SHARE;
	if (!shareUrl) {
		throw new Error("Share API URL is not configured");
	}

	const locationIds = Array.isArray(location_id) ? location_id : [location_id];
	const rawDeviceIds = Array.isArray(device_ids) ? device_ids : [device_ids];
	const deviceIds = rawDeviceIds.filter((item) => {
		if (!item) return false;
		if (typeof item === "object") {
			return Boolean(item.location_id) && Array.isArray(item.device_ids);
		}
		return true;
	});

	const payload = {
		method: "post",
		url: shareUrl,
		data: {
			to_user: assigned_to_name,
			to_userName: assigned_to_name,
			location_ids: locationIds.filter(Boolean),
			device_ids: deviceIds.filter(Boolean),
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
		url: buildHierarchyDetailsUrl(hierarchy_id),
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response || [];
	}
	return [];
};

const assignedFromHierarchy = async (assignedFrom, locationId) => {
	const payload = {
		method: "get",
		url: USER_SHARE_API.GET_SHARED_HIERARCHY({ user_id: assignedFrom, location_id: locationId }),
		data: "",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response || [];
	}
};

const getHierarchyDetails = async (location_id = null) => {
	const payload = {
		method: "get",
		url: buildHierarchyDetailsUrl(location_id),
	};

	const response = await apiService(payload);

	if (response?.status >= 200 && response?.status <= 299) {
		return response || [];
	}

	return [];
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
	assignedFromHierarchy,
	getHierarchyDetails,
};
