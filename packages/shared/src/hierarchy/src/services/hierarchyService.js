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

export const getChildHierarchy = (parentId) =>
	apiService({
		method: "get",
		url: `${HIERARCHY_SUB_URL.SUB_HIERARCHY}?parent_location_id=${parentId || ""}`,
	});

export const getRoomTypesAPI = (userId) =>
	apiService({
		method: "get",
		url: `${HIERARCHY_SUB_URL.ROOM_TYPES}?user_id=${userId || ""}`,
	});

export const addNodeAPI = (data) =>
	apiService({
		method: "post",
		url: "/users/add-single-node",
		data,
	});

export const updateNodeAPI = (data) =>
	apiService({
		method: "patch",
		url: "/users/update-single-node",
		data,
	});

export const deleteNodeAPI = (id) =>
	apiService({
		method: "delete",
		url: `/users/delete-hierarchy?location_id=${id}`,
	});
