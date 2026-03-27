import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	getHierarchyDetails,
	getlistofdevices,
	normalizeTopHierarchy,
	normalizeSubHierarchy,
	normalizeDeviceList,
	saveConsole,
	toastError,
	ENERGY,
} from "@packages/shared";

// ─── Safe string coercion ────────────────────────────────────────────────────
export const safeStr = (val) => {
	if (val === null || val === undefined) return "";
	if (typeof val === "string") return val;
	if (typeof val === "number" || typeof val === "boolean") return String(val);
	if (typeof val === "object" && !Array.isArray(val)) {
		if (val.label !== undefined) return String(val.label);
		if (val.value !== undefined) return String(val.value);
		if (val.name !== undefined) return String(val.name);
	}
	return "";
};

// ─── Count label ─────────────────────────────────────────────────────────────
export const safeGetCountLabel = (node) => {
	if (Array.isArray(node?.switches) && node.switches.length > 0) {
		return `${node.switches.length} Switch${node.switches.length !== 1 ? "es" : ""}`;
	}
	const count = node?.total_device_count ?? node?.device_count;
	if (count !== undefined && count !== null) {
		const num = typeof count === "object" ? count.value ?? count.label ?? 0 : count;
		return `${num} Device${num !== 1 ? "s" : ""}`;
	}
	return "0 Devices";
};

// ─── Breadcrumb helpers ───────────────────────────────────────────────────────
export const getBreadcrumbParts = (nodeId, nodesById) => {
	const parts = [];
	let currentId = nodesById[nodeId]?.parent_id;
	while (currentId) {
		const n = nodesById[currentId];
		if (!n) break;
		parts.unshift(safeStr(n.name) || safeStr(n.type) || "");
		currentId = n.parent_id;
	}
	return parts.filter(Boolean);
};

// ─── Badge initials ───────────────────────────────────────────────────────────
export const toBadgeText = (node) => {
	const name = safeStr(node?.name) || safeStr(node?.type) || "?";
	const words = name.trim().split(/\s+/);
	if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
	return name.slice(0, 2).toUpperCase();
};

// ─── Device detection ─────────────────────────────────────────────────────────
const detectIsDevice = (item) => {
	const itemType = `${item?.type || ""}`.toLowerCase();
	return (
		item?.isDevice === true ||
		itemType.includes("device") ||
		itemType.includes("switch") ||
		item?.node_type !== undefined
	);
};

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useFilterTree({ initialFilter = null, initialSelectedType = ENERGY } = {}) {
	const [roots, setRoots] = useState([]);
	const [nodesById, setNodesById] = useState({});
	const [childrenById, setChildrenById] = useState({});
	const [loadingTop, setLoadingTop] = useState(false);
	const [subLoadingId, setSubLoadingId] = useState("");
	const [restoring, setRestoring] = useState(false);
	const [selectedNode, setSelectedNode] = useState(null);
	const [selectedSwitch, setSelectedSwitch] = useState(null);
	const [selectedType, setSelectedType] = useState(initialSelectedType);

	const nodesByIdRef = useRef({});
	const childrenByIdRef = useRef({});
	nodesByIdRef.current = nodesById;
	childrenByIdRef.current = childrenById;

	// ── mergeIntoRef (sync, for restore) ────────────────────────────────────────
	const mergeIntoRef = (nodes, level = 0, parentId = null) => {
		nodes.forEach((item) => {
			if (!item?._id) return;
			const isDevice = detectIsDevice(item);
			nodesByIdRef.current = {
				...nodesByIdRef.current,
				[item._id]: {
					...item,
					_id: item._id,
					parent_id: item.parent_id ?? item.location_id ?? parentId,
					isDevice,
					leaf: false,
					expanded: nodesByIdRef.current[item._id]?.expanded || false,
					childrenLoaded: nodesByIdRef.current[item._id]?.childrenLoaded || false,
					level,
				},
			};
		});
	};

	// ── mergeNodes (flush to React state) ───────────────────────────────────────
	const mergeNodes = useCallback((nodes, level = 0, parentId = null) => {
		setNodesById((prev) => {
			const next = { ...prev };
			nodes.forEach((item) => {
				if (!item?._id) return;
				const isDevice = detectIsDevice(item);
				next[item._id] = {
					...item,
					_id: item._id,
					parent_id: item.parent_id ?? item.location_id ?? parentId,
					isDevice,
					leaf: false,
					expanded: next[item._id]?.expanded || false,
					childrenLoaded: next[item._id]?.childrenLoaded || false,
					level,
				};
			});
			return next;
		});
	}, []);

	// ── expandNode ───────────────────────────────────────────────────────────────
	const expandNode = useCallback((nodeId) => {
		setNodesById((prev) => ({
			...prev,
			[nodeId]: { ...prev[nodeId], expanded: true },
		}));
		nodesByIdRef.current = {
			...nodesByIdRef.current,
			[nodeId]: { ...nodesByIdRef.current[nodeId], expanded: true },
		};
	}, []);

	// ── fetchChildrenForNode ─────────────────────────────────────────────────────
	const fetchChildrenForNode = useCallback(
		async (nodeId) => {
			const currentNodes = nodesByIdRef.current;
			const node = currentNodes[nodeId];
			if (!node) return [];
			if (node.childrenLoaded) {
				return (childrenByIdRef.current[nodeId] || [])
					.map((id) => currentNodes[id])
					.filter(Boolean);
			}

			try {
				const [hierarchyResult, devicesResult] = await Promise.allSettled([
					getHierarchyDetails(nodeId),
					getlistofdevices(nodeId, null, false),
				]);

				const hierarchyChildren =
					hierarchyResult.status === "fulfilled"
						? normalizeSubHierarchy(hierarchyResult.value?.data)
						: [];

				const deviceChildren =
					devicesResult.status === "fulfilled"
						? normalizeDeviceList(devicesResult.value?.data).map((d) => ({
								...d,
								_id: d._id || d.device_Id || d.serial_no,
								name: d.name || d.device_name || d.display_name || d.serial_no,
								type: d.type || d.device_type || "Device",
								isDevice: true,
								leaf: false,
								parent_id: d.location_id || nodeId,
						  }))
						: [];

				const ancestorIds = new Set();
				let current = nodeId;
				while (current) {
					ancestorIds.add(current);
					current = nodesByIdRef.current[current]?.parent_id;
				}

				const allChildren = Object.values(
					[...hierarchyChildren, ...deviceChildren]
						.filter((c) => c?._id && !ancestorIds.has(c._id))
						.reduce((acc, c) => {
							acc[c._id] = c;
							return acc;
						}, {}),
				);

				const childLevel = (currentNodes[nodeId]?.level || 0) + 1;

				mergeIntoRef(allChildren, childLevel, nodeId);
				childrenByIdRef.current = {
					...childrenByIdRef.current,
					[nodeId]: allChildren.map((c) => c._id),
				};
				nodesByIdRef.current = {
					...nodesByIdRef.current,
					[nodeId]: { ...nodesByIdRef.current[nodeId], childrenLoaded: true },
				};

				mergeNodes(allChildren, childLevel, nodeId);
				setChildrenById((prev) => ({
					...prev,
					[nodeId]: allChildren.map((c) => c._id),
				}));
				setNodesById((prev) => ({
					...prev,
					[nodeId]: { ...prev[nodeId], childrenLoaded: true },
				}));

				return allChildren;
			} catch (err) {
				saveConsole(err);
				return [];
			}
		},
		[mergeNodes],
	);

	// ── fetchChildren (user-driven) ──────────────────────────────────────────────
	const fetchChildren = useCallback(
		async (nodeId) => {
			setSubLoadingId(nodeId);
			try {
				return await fetchChildrenForNode(nodeId);
			} catch {
				toastError("Unable to load child hierarchy");
				return [];
			} finally {
				setSubLoadingId("");
			}
		},
		[fetchChildrenForNode],
	);

	// ── toggleExpand ──────────────────────────────────────────────────────────────
	const toggleExpand = useCallback(
		async (nodeId) => {
			const node = nodesByIdRef.current[nodeId];
			if (!node) return;
			if (!node.childrenLoaded && !node.isDevice) {
				await fetchChildren(nodeId);
			}
			setNodesById((prev) => ({
				...prev,
				[nodeId]: { ...prev[nodeId], expanded: !prev[nodeId].expanded },
			}));
		},
		[fetchChildren],
	);

	// ── selection handlers ─────────────────────────────────────────────────────────
	const handleSelectNode = useCallback((node) => {
		setSelectedNode((prev) => (prev?._id === node._id ? null : node));
		setSelectedSwitch(null);
	}, []);

	const handleSelectSwitch = useCallback((sw, deviceNode) => {
		const key = `${deviceNode._id}__${sw.switch_id}`;
		setSelectedSwitch((prev) => (prev?.key === key ? null : { key, sw, deviceNode }));
		setSelectedNode(null);
	}, []);

	// ── restoreSelection ──────────────────────────────────────────────────────────
	const restoreSelection = useCallback(
		async (topNodes) => {
			if (!initialFilter) return;
			const { breadcrumb, switch_id } = initialFilter;
			if (!breadcrumb?.length) return;

			setRestoring(true);
			try {
				const treeSegments = switch_id ? breadcrumb.slice(0, -1) : breadcrumb;
				const switchName = switch_id ? breadcrumb[breadcrumb.length - 1] : null;
				let currentCandidates = topNodes;
				let targetNode = null;

				for (let i = 0; i < treeSegments.length; i++) {
					const segName = treeSegments[i];
					const isLast = i === treeSegments.length - 1;
					const match = currentCandidates.find(
						(n) => (n.name || n.type || "").trim() === segName.trim(),
					);
					if (!match) break;
					if (!isLast) {
						expandNode(match._id);
						const children = await fetchChildrenForNode(match._id);
						currentCandidates = children;
					} else {
						targetNode = nodesByIdRef.current[match._id] ?? match;
					}
				}

				if (!targetNode) return;

				setNodesById({ ...nodesByIdRef.current });
				setChildrenById({ ...childrenByIdRef.current });

				if (switch_id) {
					expandNode(targetNode._id);
					const sw =
						(targetNode.switches || []).find((s) => String(s.switch_id) === String(switch_id)) ??
						(switchName
							? (targetNode.switches || []).find(
									(s) => (s.switch_name || "").trim() === switchName.trim(),
							  )
							: null);

					if (sw) {
						setSelectedSwitch({
							key: `${targetNode._id}__${sw.switch_id}`,
							sw,
							deviceNode: targetNode,
						});
						setSelectedNode(null);
					} else {
						setSelectedNode(targetNode);
						setSelectedSwitch(null);
					}
				} else {
					setSelectedNode(targetNode);
					setSelectedSwitch(null);
					if (targetNode.isDevice) expandNode(targetNode._id);
				}
			} catch (err) {
				saveConsole("restore selection failed", err);
			} finally {
				setRestoring(false);
			}
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[initialFilter],
	);

	// ── mount: fetch top hierarchy ─────────────────────────────────────────────────
	useEffect(() => {
		setLoadingTop(true);
		getHierarchyDetails()
			.then(async (res) => {
				const top = normalizeTopHierarchy(res?.data);
				setRoots(top.map((n) => n._id));
				mergeNodes(top, 0, null);
				mergeIntoRef(top, 0, null);
				if (initialFilter?.breadcrumb?.length) {
					await restoreSelection(top);
				}
			})
			.catch((err) => {
				saveConsole(err);
				toastError("Unable to load hierarchy");
			})
			.finally(() => setLoadingTop(false));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// ── breadcrumbParts ─────────────────────────────────────────────────────────────
	const breadcrumbParts = useMemo(() => {
		if (restoring && initialFilter?.breadcrumb?.length) {
			return initialFilter.breadcrumb.map(safeStr);
		}
		if (selectedSwitch) {
			const { sw, deviceNode } = selectedSwitch;
			const parents = getBreadcrumbParts(deviceNode._id, nodesById);
			return [...parents, safeStr(deviceNode.name), safeStr(sw.switch_name)].filter(Boolean);
		}
		if (selectedNode) {
			const parents = getBreadcrumbParts(selectedNode._id, nodesById);
			return [...parents, safeStr(selectedNode.name) || safeStr(selectedNode.type)].filter(
				Boolean,
			);
		}
		if (initialFilter?.breadcrumb?.length) return initialFilter.breadcrumb.map(safeStr);
		return [];
	}, [initialFilter, nodesById, restoring, selectedNode, selectedSwitch]);

	// ── canApply ────────────────────────────────────────────────────────────────────
	const canApply =
		selectedNode !== null ||
		selectedSwitch !== null ||
		(restoring && Boolean(initialFilter?.breadcrumb?.length));

	// ── scopeLabel ──────────────────────────────────────────────────────────────────
	const scopeLabel = useMemo(() => {
		if (selectedSwitch) return "Switch";
		if (selectedNode)
			return selectedNode.isDevice ? "Device" : safeStr(selectedNode.type) || "Location";
		if (restoring || (!selectedNode && !selectedSwitch && initialFilter)) {
			if (initialFilter?.switch_id) return "Switch";
			if (initialFilter?.device_id) return "Device";
			if (initialFilter?.location_id) return "Location";
		}
		return null;
	}, [initialFilter, restoring, selectedNode, selectedSwitch]);

	// ── buildResult ─────────────────────────────────────────────────────────────────
	const buildResult = useCallback(() => {
		if (!selectedNode && !selectedSwitch) return null;
		if (selectedSwitch) {
			const { sw, deviceNode } = selectedSwitch;
			return {
				breadcrumb: breadcrumbParts,
				breadcrumbStr: breadcrumbParts.join(" > "),
				selectedType,
				switch_id: sw.switch_id,
				device_id: deviceNode._id,
				enrg_id: sw.enrg_id,
			};
		}
		return {
			breadcrumb: breadcrumbParts,
			breadcrumbStr: breadcrumbParts.join(" > "),
			selectedType,
			...(selectedNode.isDevice
				? { device_id: selectedNode._id }
				: { location_id: selectedNode._id }),
		};
	}, [breadcrumbParts, selectedNode, selectedSwitch, selectedType]);

	// ── topHeading ──────────────────────────────────────────────────────────────────
	const topHeading = useMemo(() => {
		if (roots.length === 0) return { label: "Hierarchy", count: 0 };
		const first = nodesById[roots[0]];
		return { label: safeStr(first?.type) || "Hierarchy", count: roots.length };
	}, [nodesById, roots]);

	return {
		// state
		roots,
		nodesById,
		childrenById,
		loadingTop,
		subLoadingId,
		restoring,
		selectedNode,
		selectedSwitch,
		selectedType,
		breadcrumbParts,
		canApply,
		scopeLabel,
		topHeading,
		// actions
		toggleExpand,
		handleSelectNode,
		handleSelectSwitch,
		setSelectedType,
		buildResult,
	};
}
