const QRgenerator = () => {};

const defaultIsDeviceNode = (node) => {
	const type = `${node?.type || ""}`.toLowerCase();
	return node?.isDevice === true || type.includes("device") || type.includes("switch");
};

export const collectSelectedDevicesBfs = async ({
	rootId,
	nodesById = {},
	childrenById = {},
	fetchChildren,
	canTraverse = () => true,
	isDeviceNode = defaultIsDeviceNode,
}) => {
	if (!rootId || typeof fetchChildren !== "function") return [];

	const nodeCache = new Map(Object.entries(nodesById));
	const childrenCache = new Map(Object.entries(childrenById));
	const rootNode = nodeCache.get(rootId);
	if (!rootNode) return [];

	const queue = [{ nodeId: rootId, ancestors: [] }];
	const visited = new Set();
	const selectedDevices = [];
	const selectedDeviceIds = new Set();

	while (queue.length > 0) {
		const currentLevelSize = queue.length;

		for (let levelIndex = 0; levelIndex < currentLevelSize; levelIndex += 1) {
			const current = queue.shift();
			const currentId = current?.nodeId;
			if (!currentId || visited.has(currentId)) continue;
			visited.add(currentId);

			const currentNode = nodeCache.get(currentId);
			if (!currentNode) continue;

			if (isDeviceNode(currentNode)) {
				if (!selectedDeviceIds.has(currentId)) {
					selectedDeviceIds.add(currentId);
					selectedDevices.push({
						...currentNode,
						breadcrumb: current.ancestors.join(" > "),
					});
				}
				continue;
			}

			let children = (childrenCache.get(currentId) || [])
				.map((id) => nodeCache.get(id))
				.filter(Boolean);

			if (!currentNode.childrenLoaded) {
				children = (await fetchChildren(currentId)) || [];
				childrenCache.set(currentId, children.map((child) => child?._id).filter(Boolean));
				nodeCache.set(currentId, { ...currentNode, childrenLoaded: true });
				children.forEach((child) => {
					if (!child?._id) return;
					nodeCache.set(child._id, {
						...child,
						parent_id: child.parent_id || currentId,
					});
				});
			}

			const nextAncestors = [
				...current.ancestors,
				(currentNode?.name || currentNode?.type || "").trim(),
			].filter(Boolean);

			children.forEach((child) => {
				if (!child?._id) return;

				const normalizedChild = {
					...child,
					parent_id: child.parent_id || currentId,
				};
				nodeCache.set(normalizedChild._id, normalizedChild);

				if (isDeviceNode(normalizedChild)) {
					if (selectedDeviceIds.has(normalizedChild._id)) return;
					selectedDeviceIds.add(normalizedChild._id);
					selectedDevices.push({
						...normalizedChild,
						breadcrumb: nextAncestors.join(" > "),
					});
					return;
				}

				if (canTraverse(normalizedChild)) {
					queue.push({ nodeId: normalizedChild._id, ancestors: nextAncestors });
				}
			});
		}
	}

	return selectedDevices;
};

export default QRgenerator;
