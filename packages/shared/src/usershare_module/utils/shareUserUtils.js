export const normalizeTopHierarchy = (payload) => {
	if (Array.isArray(payload)) return payload;
	if (Array.isArray(payload?.data)) return payload.data;
	if (Array.isArray(payload?.topHierarchy)) return payload.topHierarchy;
	if (Array.isArray(payload?.data?.topHierarchy)) return payload.data.topHierarchy;
	return [];
};

export const normalizeSubHierarchy = (payload) => {
	if (Array.isArray(payload)) return payload;
	if (Array.isArray(payload?.data)) return payload.data;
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

/**
 * Normalize device list while preserving hierarchy breadcrumb paths
 * Handles the API response format: { hierarchyPath: [], devices: [] }
 * @param {Object} payload - API response containing grouped devices with hierarchy paths
 * @returns {Array} Array of device objects with breadcrumb property
 */
export const normalizeDeviceListWithBreadcrumb = (payload) => {
	const raw = payload?.data ?? payload;
	const result = [];

	if (Array.isArray(raw)) {
		raw.forEach((item) => {
			if (Array.isArray(item?.devices) && Array.isArray(item?.hierarchyPath)) {
				const breadcrumb = item.hierarchyPath.join(" > ");
				item.devices.forEach((device) => {
					result.push({
						...device,
						breadcrumb: breadcrumb || device.breadcrumb,
					});
				});
			} else if (Array.isArray(item?.devices)) {
				result.push(...item.devices);
			} else if (item) {
				result.push(item);
			}
		});
		return result;
	}

	if (Array.isArray(raw?.devices)) {
		const breadcrumb = raw.hierarchyPath?.join(" > ") || "";
		return raw.devices.map((device) => ({
			...device,
			breadcrumb: breadcrumb || device.breadcrumb,
		}));
	}

	if (Array.isArray(raw?.data)) {
		raw.data.forEach((item) => {
			if (Array.isArray(item?.devices) && Array.isArray(item?.hierarchyPath)) {
				const breadcrumb = item.hierarchyPath.join(" > ");
				item.devices.forEach((device) => {
					result.push({
						...device,
						breadcrumb: breadcrumb || device.breadcrumb,
					});
				});
			} else if (Array.isArray(item?.devices)) {
				result.push(...item.devices);
			}
		});
		return result;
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
	if (typeof node?.total_device_count === "number") {
		return `${node.total_device_count} Devices`;
	}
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

export const getLocationCount = (sharedEntry) => {
	if (!sharedEntry) return 0;
	// If topHierarchy is an array, return its length
	if (Array.isArray(sharedEntry?.topHierarchy)) {
		return sharedEntry.topHierarchy.length;
	}
	// If topHierarchy is a single object, count as 1
	if (sharedEntry?.topHierarchy) {
		return 1;
	}
	return 0;
};

export const getSharedDeviceCount = (sharedEntry) => {
	if (!sharedEntry) return 0;
	return Number(sharedEntry?.deviceCount) || 0;
};

export const formatSharedStats = (sharedEntry) => {
	const locationCount = getLocationCount(sharedEntry);
	const deviceCount = getSharedDeviceCount(sharedEntry);
	const stats = [];
	if (locationCount > 0) {
		stats.push(`${locationCount} Location${locationCount !== 1 ? "s" : ""}`);
	}
	if (deviceCount > 0) {
		stats.push(`${deviceCount} Device${deviceCount !== 1 ? "s" : ""}`);
	}
	return stats.length > 0 ? stats.join(", ") : "No access";
};

export const getSubtitle = (shared_types) => {
	// Handle null/undefined
	if (!shared_types) return "";

	// Handle array of shared entries
	if (Array.isArray(shared_types)) {
		return shared_types.map((entry) => formatSharedStats(entry)).join(" • ");
	}

	// Handle single shared entry object
	return formatSharedStats(shared_types);
};

export const getInitials = (name = "") => {
	const parts = name.trim().split(/\s+/);
	if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
	return parts[0]?.[0]?.toUpperCase() ?? "?";
};

export const getDeviceCount = (location) => {
	const c =
		location?.device_count ??
		location?.devices_count ??
		location?.dev_count ??
		location?.no_of_devices ??
		location?.device_total;
	if (typeof c === "number") return c;
	if (Array.isArray(location?.device_ids)) return location.device_ids.length;
	if (Array.isArray(location?.devices)) return location.devices.length;
	return 0;
};

export const getVisualType = (item, breadCrumb) => {
	if (item?.room_image) return "image";
	if (item?.devices?.length > 0 || item?.device_ids?.length > 0 || getDeviceCount(item) > 0)
		return "device";
	if (!Array.isArray(breadCrumb) || breadCrumb.length === 0 || item.type == "Apartment")
		return "apartment";
	if (breadCrumb.length === 1 || item.type == "Home") return "home";
	if (breadCrumb.length === 2 || item.type == "Floor") return "floor";
	return "room";
};

export const normalizeGroups = (rawGroups) =>
	(rawGroups ?? []).map((group) => ({
		...group,
		locations: (group.locations ?? []).map((loc) => {
			const r = String(loc.dev_role ?? "1");
			return { ...loc, dev_role: r, original_role: r, pending_role: r };
		}),
	}));

export const getAllChanges = (groups) =>
	groups.flatMap((group) =>
		(group.locations ?? [])
			.filter((loc) => String(loc.pending_role) !== String(loc.original_role))
			.map((loc) => ({
				location_id: loc.location_id,
				pending_role: String(loc.pending_role),
				device_ids: Array.isArray(loc.device_ids) ? loc.device_ids : [],
				type: group.type,
				is_device_only_share: loc.is_device_only_share ?? false,
			})),
	);

const normalizePath = (path) => (Array.isArray(path) ? path.filter(Boolean) : []);

const groupKeyFrom = (type, path) =>
	`${String(type ?? "location").toLowerCase()}::${path.join("|")}`;

const buildGroupType = (rawType, path = []) => {
	if (rawType) return String(rawType).toLowerCase();
	if (path.length <= 1) return "home";
	if (path.length === 2) return "floor";
	return "room";
};
export const buildGroupsFromSharedByMe = (raw = {}) => {
	const locations = Array.isArray(raw?.locations) ? raw.locations : [];
	const devices = Array.isArray(raw?.devices) ? raw.devices : [];

	const deviceBuckets = devices.reduce((acc, device) => {
		const locationId = device?.location_id;
		if (!locationId) return acc;

		if (!acc[locationId]) {
			acc[locationId] = {
				path: normalizePath(device?.location_path),
				dev_role: String(device?.dev_role ?? "2"),
				names: [],
				ids: [],
			};
		}

		if (device?.device_name) {
			acc[locationId].names.push(device.device_name);
		}
		if (device?.device_id) {
			acc[locationId].ids.push(device.device_id);
		}

		return acc;
	}, {});

	const groupsMap = new Map();
	const consumedLocationIds = new Set();

	const upsertGroup = (type, path) => {
		const key = groupKeyFrom(type, path);
		if (!groupsMap.has(key)) {
			groupsMap.set(key, { type, bread_crumb: path, locations: [] });
		}
		return groupsMap.get(key);
	};

	locations.forEach((location) => {
		const locationId = location?.location_id;
		if (!locationId) return;

		const bucket = deviceBuckets[locationId];
		const path = normalizePath(location?.path).length
			? normalizePath(location?.path)
			: normalizePath(bucket?.path);
		const type = buildGroupType(location?.type, path);
		const group = upsertGroup(type, path);

		group.locations.push({
			...location,
			name: location?.name || path[path.length - 1] || "Location",
			dev_role: String(location?.dev_role ?? bucket?.dev_role ?? "1"),
			devices: bucket?.names ?? [],
			device_ids: bucket?.ids ?? [],
			device_count: bucket?.names?.length ?? 0,
			bread_crumb: path,
		});

		consumedLocationIds.add(locationId);
	});

	Object.entries(deviceBuckets).forEach(([locationId, bucket]) => {
		if (consumedLocationIds.has(locationId)) return;

		const path = normalizePath(bucket?.path);
		const type = buildGroupType(null, path);
		const group = upsertGroup(type, path);

		group.locations.push({
			location_id: locationId,
			name: path[path.length - 1] || "Location",
			dev_role: String(bucket?.dev_role ?? "2"),
			devices: Array.isArray(bucket?.names) ? bucket.names : [],
			device_ids: Array.isArray(bucket?.ids) ? bucket.ids : [],
			device_count: Array.isArray(bucket?.names) ? bucket.names.length : 0,
			bread_crumb: path,
			is_device_only_share: true,
		});
	});

	return Array.from(groupsMap.values());
};

// export const toPascalCase = (str = "") =>
// 	str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
