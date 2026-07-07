import {
	createHierarchyAPI,
	addNodeAPI,
	updateNodeAPI,
	deleteNodeAPI,
	getRoomTypesAPI,
	getChildHierarchyAPI,
	getHierarchyLevelAPI,
	addHierarchyAPI,
	deleteLevelAPI,
} from "../services/hierarchyService";

import { cleanInputs } from "../utils/hierarchyUtils";

// CREATE HIERARCHY
export const createLevelHierarchy = async (inputs) => {
	try {
		const cleaned = cleanInputs(inputs);

		const hasDuplicates = new Set(cleaned).size !== cleaned.length;

		if (hasDuplicates) {
			return { success: false, message: "Each level must be unique" };
		}

		const response = await createHierarchyAPI({
			hierarchy: cleaned,
		});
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
		console.warn("response from apiiii", response);
		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				// node: response.data?.node,
				message: response.data?.message,
			};
		}

		return { success: false, message: response?.data?.message };
	} catch {
		return { success: false, message: "Network error" };
	}
};
export const addHierarchy = async (data) => {
	try {
		const response = await addHierarchyAPI(data);

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				node: response.data?.node,
				message: response.data?.message,
			};
		}

		return { success: false, message: response?.data?.message };
	} catch (err) {
		return {
			success: false,
			message:
				err?.response?.data?.message ||
				err?.response?.data?.error ||
				err?.message ||
				"Network error",
		};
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

// DELETE NODE
export const deleteLevel = async (level) => {
	try {
		const response = await deleteLevelAPI({ level });

		if (response?.status >= 200 && response?.status <= 299) {
			return { success: true };
		}

		return { success: false };
	} catch (error) {
		const message = error?.response?.data?.message || error?.message || "Something went wrong";
		console.log("DELETE LEVEL ERROR:", message);
		return {
			success: false,
			message, // ← pass it up
			error: error?.response?.data || error.message,
		};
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
export const getLevelHierarchy = async () => {
	try {
		const response = await getHierarchyLevelAPI();

		if (response?.status >= 200 && response?.status <= 299) {
			const formatted = (response.data?.data || []).map((level, index) => ({
				id: index + 1,
				value: level,
			}));

			return {
				success: true,
				data: formatted,
			};
		}

		return { success: false, data: [] };
	} catch (err) {
		if (!err?.response) throw err;
		return { success: false, data: [] };
	}
};
export const getChildHierarchy = async (id) => {
	try {
		const response = await getChildHierarchyAPI(id);

		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				data: response.data || [],
			};
		}

		return { success: false, data: [] };
	} catch (err) {
		if (!err?.response) throw err;
		return { success: false, data: [] };
	}
};

export const getBreadcrumb_withoutArrow = (nodeMap, childMap, targetId) => {
	const parentOf = {};
	for (const [pid, cids] of Object.entries(childMap)) {
		for (const cid of cids) parentOf[cid] = pid;
	}

	const path = [];
	let cur = targetId;
	while (cur) {
		const node = nodeMap.get(cur);
		if (node) path.unshift({ id: cur, name: node.name });
		cur = parentOf[cur] ?? node?.parent_id ?? null;
	}
	return path;
};

export const getNodeDepth = (nodeMap, nodeId) => {
	let depth = 0;
	let cur = nodeMap.get(nodeId);
	while (cur?.parent_id) {
		depth++;
		const pid = cur.parent_id;
		cur = nodeMap.get(pid);
	}
	return depth;
};

function buildDraftChildren(draftNodes, localParentId = null) {
	return draftNodes
		.filter((n) => n.parentId === localParentId)
		.map((n) => {
			const obj = {
				name: n.name,
				type: n.type,
				...(n.category ? { catagory: n.category, catagory_image: n.catagory_image ?? null } : {}),
			};
			const children = buildDraftChildren(draftNodes, n.id);
			if (children.length) obj.children = children;
			return obj;
		});
}

export const buildFinalPayload = (draftNodes, ancestorChain = []) => {
	const newNodes = buildDraftChildren(draftNodes, null);
	if (!ancestorChain.length) return { hierarchy: newNodes };

	let innermost = null;
	for (let i = ancestorChain.length - 1; i >= 0; i--) {
		const ancestor = ancestorChain[i];
		console.error("ancestor....", JSON.stringify(ancestor));
		const obj = {
			_id: ancestor.id,
			name: ancestor.name,
			type: ancestor.type,
			...(ancestor.catagory
				? { catagory: ancestor.catagory, catagory_image: ancestor.catagory_image }
				: {}),
			children: innermost ? [innermost] : newNodes,
		};
		innermost = obj;
	}
	return { hierarchy: [innermost] };
};

export const getDescendants = (nodes, nodeId) => {
	const result = [];
	const children = nodes.filter((n) => n.parentId === nodeId);
	for (const c of children) {
		result.push(c.id);
		result.push(...getDescendants(nodes, c.id));
	}
	return result;
};
