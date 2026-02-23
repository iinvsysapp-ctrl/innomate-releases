// Remove empty values
export const cleanInputs = (inputs) =>
	inputs.map((item) => item.value.trim()).filter((val) => val !== "");

// Duplicate check
export const isDuplicate = (list, name) =>
	list?.some((item) => item.name.trim() === name.trim());

// Build payload
export const buildNodePayload = ({ name, type, parentId, category, includeCategory }) => {
	const data = {
		name,
		type,
		parent_id: parentId,
	};

	if (includeCategory && category) {
		data.catagory = category.room_type;
		data.catagory_image = category.room_image;
	}

	return data;
};

// Add node in tree (local mode)
export const addNodeToTree = (hierarchy, breadcrumb, newNode) => {
	let newHierarchy = JSON.parse(JSON.stringify(hierarchy));
	let pointer = newHierarchy;

	breadcrumb.forEach((crumb) => {
		let node = pointer.find((el) => el.name === crumb.name);
		if (!node.children) node.children = [];
		pointer = node.children;
	});

	pointer.push(newNode);

	return newHierarchy.length ? newHierarchy : [newNode];
};
