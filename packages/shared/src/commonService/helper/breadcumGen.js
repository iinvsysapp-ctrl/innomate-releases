const buildSharedGroups = (locations = []) => {
	if (!Array.isArray(locations) || locations.length === 0) return [];

	const normalizedLocations = locations.map((location) => ({
		...location,
		_id: location?._id || location?.location_id,
		parent_id: location?.parent_id || null,
	}));

	const locationMap = new Map();
	normalizedLocations.forEach((location) => {
		if (location?._id) {
			locationMap.set(location._id, location);
		}
	});

	const getBreadCrumb = (location) => {
		const breadCrumb = [];
		let parentId = location?.parent_id;
		let guard = 0;

		while (parentId && guard < 20) {
			const parent = locationMap.get(parentId);
			if (!parent) break;
			breadCrumb.unshift(parent?.name);
			parentId = parent?.parent_id;
			guard += 1;
		}

		return breadCrumb;
	};

	const groupedMap = new Map();
	normalizedLocations.forEach((location) => {
		const bread_crumb = getBreadCrumb(location);
		const groupKey = `${bread_crumb.join(" > ")}|${location?.type || ""}`;

		if (!groupedMap.has(groupKey)) {
			groupedMap.set(groupKey, {
				type: location?.type || "",
				bread_crumb,
				locations: [],
			});
		}

		groupedMap.get(groupKey).locations.push(location);
	});

	return Array.from(groupedMap.values());
};
export { buildSharedGroups };
