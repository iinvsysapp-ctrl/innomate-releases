import {
	createHierarchyAPI,
	addNodeAPI,
	updateNodeAPI,
	deleteNodeAPI,
	getRoomTypesAPI,
} from "../services/hierarchyService";

import { cleanInputs } from "../utils/hierarchyUtils";

// CREATE HIERARCHY
export const createHierarchy = async (inputs) => {
	try {
		const cleaned = cleanInputs(inputs);
		console.warn("cleaned", cleaned);

		const hasDuplicates = new Set(cleaned).size !== cleaned.length;
		console.warn("hasDuplicates", hasDuplicates);

		if (hasDuplicates) {
			return { success: false, message: "Each level must be unique" };
		}

		const response = await createHierarchyAPI({
			hierarchy_level: cleaned,
		});
		console.warn("responseeeeeeeeeeeeee", response, cleaned);
		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				data: response.data,
				tabs: cleaned,
				message: response.data?.message,
			};
		}

		return { success: false, message: response?.data?.message };
	} catch (e) {
		return { success: false, message: "Something went wrong" };
	}
};

// ADD NODE
export const addNode = async (data) => {
	try {
		const response = await addNodeAPI(data);

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				node: response.data?.node,
				message: response.data?.message,
			};
		}

		return { success: false, message: response?.data?.message };
	} catch {
		return { success: false, message: "Network error" };
	}
};

// UPDATE NODE
export const updateNode = async (data) => {
	try {
		const response = await updateNodeAPI(data);

		if (response?.status >= 200 && response?.status <= 299) {
			return { success: true, data: response.data };
		}

		return { success: false };
	} catch {
		return { success: false };
	}
};

// DELETE NODE
export const deleteNode = async (id) => {
	try {
		const response = await deleteNodeAPI(id);

		if (response?.status >= 200 && response?.status <= 299) {
			return { success: true };
		}

		return { success: false };
	} catch {
		return { success: false };
	}
};

// GET ROOM TYPES
export const getRoomTypes = async (userId) => {
	try {
		const response = await getRoomTypesAPI(userId);

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				data: response.data?.room_types || [],
			};
		}

		return { success: false, data: [] };
	} catch {
		return { success: false, data: [] };
	}
};

export const getAllDescendantIds = (nodeId, nodeMap, childMap) => {
	const ids = [];
	const childIds = childMap[nodeId] ?? [];
	for (const cid of childIds) {
		ids.push(cid);
		ids.push(...getAllDescendantIds(cid, nodeMap, childMap));
	}
	return ids;
};
