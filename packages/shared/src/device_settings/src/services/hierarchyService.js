import { apiService } from "../../../commonService";
import { HIERARCHY_SUB_URL } from "../constants";

export const createHierarchyAPI = (data) =>
	apiService({
		method: "post",
		url: HIERARCHY_SUB_URL.ADD_HIERARCHY_LEVEL,
		data,
	});

export const getHierarchyListAPI = () =>
	apiService({
		method: "get",
		url: HIERARCHY_SUB_URL.TOP_HIERARCHY,
	});

export const getChildHierarchyAPI = (parentId) =>
	apiService({
		method: "get",
		url: `${HIERARCHY_SUB_URL.GET_CHILD_HIERARCHY}?parent_location_id=${parentId || null}`,
	});

export const getHierarchyLevelAPI = () =>
	apiService({
		method: "get",
		url: HIERARCHY_SUB_URL.GET_HIERARCHY_LEVEL,
	});

export const getRoomTypesAPI = (userId) =>
	apiService({
		method: "get",
		url: `${HIERARCHY_SUB_URL.ROOM_TYPES}?user_id=${userId || ""}`,
	});

export const addNodeAPI = (data) =>
	apiService({
		method: "post",
		url: HIERARCHY_SUB_URL.ADD_CHILD,
		data,
	});

export const addHierarchyAPI = (data) =>
	apiService({
		method: "post",
		url: HIERARCHY_SUB_URL.ADD_HIERARCHY,
		data,
	});

export const updateNodeAPI = (data) =>
	apiService({
		method: "patch",
		url: HIERARCHY_SUB_URL.UPDATE_HIERARCHY,
		data,
	});

export const deleteNodeAPI = (id) =>
	apiService({
		method: "delete",
		url: `${HIERARCHY_SUB_URL.DELETE_HIERARCHY}/${id}`,
	});

export const deleteLevelAPI = (data) =>
	apiService({
		method: "delete",
		url: HIERARCHY_SUB_URL.DELETE_LEVEL,
		data,
		skipToast: true,
	});
