import { useState } from "react";
import {
	addNode,
	deleteNode,
	updateNode,
	createLevelHierarchy,
	getChildHierarchy,
	getLevelHierarchy,
} from "../domain/hierarchyDomain";

export const useHierarchy = (initialData = []) => {
	const [hierarchy, setHierarchy] = useState(initialData);

	// ADD
	const createNode = async (data, onSuccess) => {
		const res = await addNode(data);

		if (res.success) {
			setHierarchy((prev) => [...prev, res.node]);
			onSuccess?.(res);
		}

		return res;
	};
	const createHierarchy = async (data, onSuccess) => {
		const res = await createLevelHierarchy(data);

		if (res.success) {
			// setHierarchy((prev) => [...prev, res.node]);
			onSuccess?.(res);
		}

		return res;
	};

	// UPDATE
	const editNode = async (id, name, category, onSuccess) => {
		const res = await updateNode({
			_id: id,
			name,
			catagory: category?.room_type,
			catagory_image: category?.room_image,
		});

		if (res.success) {
			setHierarchy((prev) =>
				prev.map((node) =>
					node._id === id
						? {
								...node,
								name,
								...(category && {
									catagory: category.room_type,
									catagory_image: category.room_image,
								}),
							}
						: node,
				),
			);

			onSuccess?.();
		}

		return res;
	};

	// DELETE
	const removeNode = async (id, onSuccess) => {
		const res = await deleteNode(id);

		if (res.success) {
			setHierarchy((prev) => prev.filter((n) => n._id !== id));
			onSuccess?.();
		}

		return res;
	};
	const getDescendantHierarchy = async (id, onSuccess) => {
		const res = await getChildHierarchy(id);

		if (res.success) {
			setHierarchy(res.data || []);
			onSuccess?.(res);
		}

		return res;
	};
	const getHierarchyLevels = async (onSuccess) => {
		const res = await getLevelHierarchy();

		if (res.success) {
			setHierarchy(res.data || []);
			onSuccess?.(res);
		}

		return res;
	};
	return {
		hierarchy,
		setHierarchy,
		createNode,
		editNode,
		removeNode,
		createHierarchy,
		getDescendantHierarchy,
		getHierarchyLevels,
	};
};
