import { apiService, getUserBasedPayload, log } from "@packages/shared";
import { USER_SHARE_API } from "../constant/api_urls.js";

const getSharedByMeCount = async () => {
	try {
		const payload = {
			url: USER_SHARE_API.GET_SHARED_USER_COUNT,
			method: "get",
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data?.users || [];
		}
		return [];
	} catch (error) {
		log.err("getSharedByMeCount: failed to fetch shared user count", error);
		return [];
	}
};

const getSharedToMe = async () => {
	try {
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
	} catch (error) {
		log.err("getSharedToMe: failed to fetch shared-to-me list", error);
		return [];
	}
};

const getHierarchy = async () => {
	try {
		const payload = {
			method: "get",
			url: USER_SHARE_API.GET_HIERARCHY_LEVEL,
			data: "",
		};

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data?.data || [];
		}
	} catch (error) {
		log.err("getHierarchy: failed to fetch hierarchy levels", error);
		return [];
	}
};

const buildHierarchyDetailsUrl = (location_id, shared_usr_id) => {
	const params = new URLSearchParams({
		...(location_id && { parent_location_id: location_id }),
		...(shared_usr_id && { shared_user_id: shared_usr_id }),
	});

	const query = params.toString();
	return query
		? `${USER_SHARE_API.GET_HIERARCHY_DETAILS}?${query}`
		: USER_SHARE_API.GET_HIERARCHY_DETAILS;
};

// const getTopHierarchy = async () => {
// 	const payload = {
// 		method: "get",
// 		url: buildHierarchyDetailsUrl(),
// 		data: "",
// 	};
// 	const response = await apiService(payload);
// 	if (response?.status >= 200 && response?.status <= 299) {
// 		return response || [];
// 	}
// 	return [];
// };

const getSharedUsers = async (assigned_to) => {
	const url = assigned_to
		? `${USER_SHARE_API.GET_SHARED_BY_ME}?assignedTo=${assigned_to}`
		: USER_SHARE_API.GET_SHARED_BY_ME;
	try {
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
	} catch (error) {
		log.err("getSharedUsers: failed to fetch shared users", error);
		return [];
	}
};

const deleteSharedUser = async (user_id) => {
	try {
		const payload = {
			url: USER_SHARE_API.DELETE_SHARED_USER,
			data: { to_user_id: user_id },
			method: "delete",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data || {};
		}
		throw new Error(response?.data?.message || "Failed to delete shared user");
	} catch (error) {
		log.err("deleteSharedUser: failed to delete shared user", error);
		throw error;
	}
};

const getSharedHierarchySpecific = async (user_id) => {
	try {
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
	} catch (error) {
		log.err("getSharedHierarchySpecific: failed to fetch specific shared hierarchy", error);
		return [];
	}
};

const removeSpecificAccess = async (location_id, userId, device_ids, is_recursive) => {
	try {
		const payload = {
			url: USER_SHARE_API.REMOVE_SPECIFIC_ACCESS,
			data: {
				shared_to: userId,
				location_ids: [location_id],
				device_ids: device_ids || [],
				is_recursive: true,
			},
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data || {};
		}
		throw new Error(response?.data?.message || "Failed to remove specific access");
	} catch (error) {
		log.err("removeSpecificAccess: failed to remove specific access", error);
		throw error;
	}
};

// const UpdateSpecificAccess = async (target_user_id, location_id, type, access_level) => {
// 	const payload = {
// 		url: USER_SHARE_API.EDIT_SPECIFIC_ACCESS,
// 		data: { target_user_id, location_id, type, access_level },
// 	};
// 	const response = await apiService(payload);
// 	if (response?.status >= 200 && response?.status <= 299) {
// 		return response?.data || {};
// 	}
// 	throw new Error(response?.data?.message || "Failed to update specific access");
// };

const getlistofdevices = async (
	location_id,
	shared_user_id = null,
	is_recursive = false,
	isStatisticsModule = false,
	page = 1,
	limit = 10,
) => {
	try {
		const user = getUserBasedPayload();
		const shared_usr_id = isStatisticsModule ? (user?.shared ? user?.assignedFrom : null) : null;

		const payload = {
			url: `${USER_SHARE_API.GET_LIST_OF_DEVICES}?location_id=${location_id}&shared_user_id=${shared_usr_id}&is_recursive=${is_recursive}&page=${page}&limit=${limit}`,
			method: "get",
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response || [];
		}
		return [];
	} catch (error) {
		log.err("getlistofdevices: failed to fetch list of devices", error);
		return [];
	}
};

const shareLocation = async (
	to_user,
	location_ids,
	device_ids,
	force_flag,
	is_recursive,
	type,
) => {
	const shareUrl = USER_SHARE_API.POST_SHARE;
	if (!shareUrl) {
		throw new Error("Share API URL is not configured");
	}

	const locationIds = Array.isArray(location_ids) ? location_ids : [location_ids];
	const rawDeviceIds = Array.isArray(device_ids) ? device_ids : [device_ids];
	const normalizedLocationIds = locationIds.filter((item) => {
		if (!item) return false;
		if (typeof item === "object") {
			return Boolean(item.location_id);
		}
		return true;
	});
	const deviceIds = rawDeviceIds.filter((item) => {
		if (!item) return false;
		if (typeof item === "object") {
			return (
				Boolean(item.location_id) &&
				(Array.isArray(item.device_ids) || Array.isArray(item.devices))
			);
		}
		return true;
	});

	const payload = {
		method: "post",
		url: shareUrl,
		data: {
			to_user: to_user,
			location_ids: normalizedLocationIds,
			device_ids: deviceIds.filter(Boolean),
			is_recursive: is_recursive,
			force_flag: force_flag,
			type: type,
		},
	};
	console.log("Sharing with payload:", payload);
	try {
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data || {};
		}

		const error = new Error(response?.data?.message || "Failed to share location");
		error.status = response?.status;
		error.response = response;
		throw error;
	} catch (error) {
		log.err("shareLocation: failed to share location", error);
		throw error;
	}
};

// const getSubHierarchy = async (hierarchy_id) => {
// 	const payload = {
// 		method: "get",
// 		url: buildHierarchyDetailsUrl(hierarchy_id),
// 		data: "",
// 	};
// 	const response = await apiService(payload);
// 	if (response?.status >= 200 && response?.status <= 299) {
// 		return response || [];
// 	}
// 	return [];
// };

const assignedFromHierarchy = async (assignedFrom, locationId) => {
	try {
		const payload = {
			method: "get",
			url: USER_SHARE_API.GET_SHARED_HIERARCHY({ user_id: assignedFrom, location_id: locationId }),
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response || [];
		}
	} catch (error) {
		log.err("assignedFromHierarchy: failed to fetch assigned-from hierarchy", error);
		return [];
	}
};

const getHierarchyDetails = async (location_id = null, isStatisticsModule = false) => {
	try {
		const user = getUserBasedPayload();
		const shared_usr_id = isStatisticsModule ? (user?.shared ? user?.assignedFrom : null) : null;
		const payload = {
			method: "get",
			url: buildHierarchyDetailsUrl(location_id, shared_usr_id),
		};

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			return response || [];
		}

		return [];
	} catch (error) {
		log.err("getHierarchyDetails: failed to fetch hierarchy details", error);
		return [];
	}
};

const getSharedHierarchy = async (assignedFrom, location_id = null) => {
	const urlSelect =
		assignedFrom && location_id
			? `${USER_SHARE_API.GET_SHARED_HIERARCHY_LIST}?assignedFrom=${assignedFrom}&location_id=${location_id}`
			: `${USER_SHARE_API.GET_SHARED_HIERARCHY_LIST}?assignedFrom=${assignedFrom}`;
	try {
		const payload = {
			method: "get",
			url: urlSelect,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data || [];
		}
		return [];
	} catch (error) {
		log.err("getSharedHierarchy: failed to fetch shared hierarchy list", error);
		return [];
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
	shareLocation,
	getlistofdevices,
	// getTopHierarchy,
	// getSubHierarchy,
	assignedFromHierarchy,
	getHierarchyDetails,
	getSharedHierarchy,
};
