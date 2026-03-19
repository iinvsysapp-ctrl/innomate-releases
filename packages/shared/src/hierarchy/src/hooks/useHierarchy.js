import { useState } from "react";
import {
	addNode,
	deleteNode,
	updateNode,
	createLevelHierarchy,
	getChildHierarchy,
	getLevelHierarchy,
	addHierarchy,
	deleteLevel,
} from "../domain/hierarchyDomain";

export const useHierarchy = (initialData = []) => {
	const [hierarchy, setHierarchy] = useState(initialData);

	// ADD
	const createChild = async (data, onSuccess) => {
		const res = await addNode(data);

		console.warn("responseeeeeeeee", res);

		if (res.success) {
			// setHierarchy((prev) => [...prev, res.node]);
			onSuccess?.(res);
		}

		return res;
	};
	// ADD
	const createSubHierarchy = async (data, onSuccess) => {
		const res = await addHierarchy(data);

		if (res.success) {
			// setHierarchy((prev) => [...prev, res.node]);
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
	const editNode = async ({ _id, name, category, category_image, onSuccess }) => {
		const payload = {
			_id,
			name,
		};

		if (category) {
			payload.catagory = category;
		}

		if (category_image) {
			payload.catagory_image = category_image;
		}

		const res = await updateNode(payload);

		if (res.success) {
			setHierarchy((prev) =>
				prev.map((node) =>
					node._id === _id
						? {
								...node,
								name,
								...(category && { catagory: category }),
								...(category_image && { catagory_image: category_image }),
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
	// DELETE
	const removeLevel = async (level, onSuccess) => {
		console.log("REMOVE LEVEL START", level);

		try {
			const res = await deleteLevel(level);

			console.log("REMOVE LEVEL RESULT", res);

			if (res?.success) {
				console.log("REMOVE LEVEL SUCCESS");
				onSuccess?.();
			} else {
				console.log("REMOVE LEVEL FAILED:", res?.message);
			}

			return res;
		} catch (err) {
			console.log("REMOVE LEVEL UNEXPECTED ERROR", err);
		}
	};

	const getDescendantHierarchy = async (id, onSuccess) => {
		const res = await getChildHierarchy(id);
		if (res.success) {
			const incoming = res.data?.data || [];
			setHierarchy((prev) => {
				const map = new Map((prev ?? []).map((n) => [n._id, n]));
				incoming.forEach((n) => map.set(n._id, n));
				return Array.from(map.values());
			});
			onSuccess?.(res);
		}
		console.warn("desceeeeeeee", JSON.stringify(res));
		return res;
	};
	const getHierarchyLevels = async (isSetHierarchy = true, onSuccess) => {
		const res = await getLevelHierarchy();
		if (res.success) {
			if (isSetHierarchy) {
				setHierarchy(res.data || []);
			}
			onSuccess?.(res);
		}

		return res;
	};

	return {
		hierarchy,
		setHierarchy,
		createChild,
		editNode,
		removeNode,
		createHierarchy,
		getDescendantHierarchy,
		getHierarchyLevels,
		createSubHierarchy,
		removeLevel,
	};
};
