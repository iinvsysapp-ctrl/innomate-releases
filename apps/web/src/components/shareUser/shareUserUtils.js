export const normalizeTopHierarchy = (payload) => {
	if (Array.isArray(payload)) return payload;
	if (Array.isArray(payload?.topHierarchy)) return payload.topHierarchy;
	if (Array.isArray(payload?.data?.topHierarchy)) return payload.data.topHierarchy;
	return [];
};

export const normalizeSubHierarchy = (payload) => {
	if (Array.isArray(payload?.leafHierarchy)) return payload.leafHierarchy;
	if (Array.isArray(payload?.data?.leafHierarchy)) return payload.data.leafHierarchy;
	return [];
};

export const normalizeDeviceList = (payload) => {
	const raw = payload?.data ?? payload;
	if (Array.isArray(raw)) {
		return raw.flatMap((item) => {
			if (Array.isArray(item?.devices)) return item.devices;
			return item ? [item] : [];
		});
	}
	if (Array.isArray(raw?.devices)) return raw.devices;
	if (Array.isArray(raw?.data)) {
		return raw.data.flatMap((item) => {
			if (Array.isArray(item?.devices)) return item.devices;
			return item ? [item] : [];
		});
	}
	return [];
};

export const hasChildrenByType = (node) => {
	const type = `${node?.type || ""}`.toLowerCase();
	if (node?.isDevice) return false;
	if (node?.leaf === true) return false;
	if (type.includes("device")) return false;
	return true;
};

export const getCountLabel = (node) => {
	if (node.switches?.length > 0) return node.switches?.length + " Switches" || "0" + " Switche";
	if (typeof node?.device_count === "number") {
		return `${node.device_count} Devices`;
	} else {
		return "0 Devices";
	}
};

export const getBreadcrumb = (nodeId, nodesById) => {
	const parts = [];
	let currentId = nodesById[nodeId]?.parent_id;
	while (currentId) {
		const node = nodesById[currentId];
		if (!node) break;
		parts.unshift(node.name || node.type || "");
		currentId = node.parent_id;
	}
	return parts.filter(Boolean).join(" > ");
};

export const toBadge = (node) => {
	const name = `${node?.name || "N"}`.trim();
	if (!name) return "N";

	const words = name.split(/\s+/).filter(Boolean);

	if (words.length === 2) {
		return (words[0][0] + words[1][0]).toUpperCase();
	}

	return words[0][0].toUpperCase();
};
