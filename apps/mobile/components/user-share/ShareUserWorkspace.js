import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, Dimensions, ScrollView, StyleSheet, Text, View } from "react-native";

import {
	apiService,
	collectSelectedDevicesBfs,
	getBreadcrumb,
	getHierarchyDetails,
	getlistofdevices,
	hasChildrenByType,
	normalizeDeviceList,
	normalizeDeviceListWithBreadcrumb,
	normalizeSubHierarchy,
	normalizeTopHierarchy,
	saveConsole,
	shareLocation,
	toastError,
	toastShow,
	toastSuccess,
	toastWarning,
} from "@packages/shared";

import { SUB_URL } from "../../constants";
import TreeNodeRow from "./TreeNodeRow";
import SelectedDevicesPanel from "./SelectedDevicesPanel";
import Viewdevices from "./Viewdevices";
import { useTheme } from "@innomate/theme";

// ─── Constants ───────────────────────────────────────────────────────────────

const BREAKPOINT_XL = 1280;

const permissionDefaults = [
	{
		role_id: "3",
		role_name: "View Only",
		descrp: "Can view building status and telemetry.",
	},
	{
		role_id: "2",
		role_name: "Partial Access",
		descrp: "Can toggle switches and control devices.",
	},
	{
		role_id: "1",
		role_name: "Full Access",
		descrp: "Can manage hierarchy and devices.",
	},
];

export default function ShareUserWorkspace({
	permissionOptions = permissionDefaults,
	onCancel = () => {},
	module = "",
	onSubmit,
	username,
}) {
	const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);
	const isXl = screenWidth >= BREAKPOINT_XL;

	useEffect(() => {
		const sub = Dimensions.addEventListener("change", ({ window }) => {
			setScreenWidth(window.width);
		});
		return () => sub?.remove();
	}, []);

	useEffect(() => {
		if (!username) return;
		setUsers((prev) => (prev ? prev : username));
	}, [username]);

	const { theme } = useTheme();

	// ── Entrance animation (mirrors framer-motion initial/animate) ────────────
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const translateAnim = useRef(new Animated.Value(20)).current;

	useEffect(() => {
		Animated.parallel([
			Animated.timing(fadeAnim, {
				toValue: 1,
				duration: 350,
				useNativeDriver: true,
			}),
			Animated.timing(translateAnim, {
				toValue: 0,
				duration: 350,
				useNativeDriver: true,
			}),
		]).start();
	}, []);

	// ── Tree state ────────────────────────────────────────────────────────────
	const [roots, setRoots] = useState([]);
	const [nodesById, setNodesById] = useState({});
	const [childrenById, setChildrenById] = useState({});
	const [selectedIds, setSelectedIds] = useState(() => new Set());
	const [selectedHierarchyIds, setSelectedHierarchyIds] = useState(() => new Set());
	const [deselectedHierarchyIds, setDeselectedHierarchyIds] = useState(() => new Set());
	const [users, setUsers] = useState("");
	const [selectedRole, setSelectedRole] = useState(permissionOptions[1]?.role_id || "2");
	const [loadingTop, setLoadingTop] = useState(false);
	const [subLoadingId, setSubLoadingId] = useState("");
	const [sharing, setSharing] = useState(false);
	const [recursiveSelectionByLocation, setRecursiveSelectionByLocation] = useState({});
	const [recursiveSelectionEdited, setRecursiveSelectionEdited] = useState(false);

	// ── Derived: heading for the top level ───────────────────────────────────
	const topHeading = useMemo(() => {
		if (roots.length === 0) return { label: "Hierarchy", count: 0 };
		const first = nodesById[roots[0]];
		const label = first?.type || "Hierarchy";
		return { label, count: roots.length };
	}, [nodesById, roots]);

	// ── Merge nodes helper ────────────────────────────────────────────────────
	const mergeNodes = useCallback((nodes, level = 0, parentId = null) => {
		setNodesById((prev) => {
			const next = { ...prev };
			nodes.forEach((item) => {
				const itemType = `${item?.type || ""}`.toLowerCase();
				const isRoom = true;
				const isDevice =
					item?.isDevice === true || itemType.includes("device") || itemType.includes("switch");
				next[item._id] = {
					...item,
					_id: item._id,
					parent_id: parentId,
					isDevice,
					canLoadDevices: isRoom,
					leaf: isDevice
						? true
						: isRoom
						? false
						: item.leaf === true
						? true
						: !hasChildrenByType(item),
					expanded: next[item._id]?.expanded || false,
					childrenLoaded: next[item._id]?.childrenLoaded || false,
					level,
				};
			});
			return next;
		});
	}, []);

	// ── Fetch top-level hierarchy ─────────────────────────────────────────────
	const fetchTopHierarchy = useCallback(async () => {
		setLoadingTop(true);
		try {
			const result = await getHierarchyDetails();
			const topData = normalizeTopHierarchy(result?.data);
			setRoots(topData.map((item) => item._id));
			mergeNodes(topData, 0, null);
		} catch (error) {
			saveConsole(error);
			toastError("Unable to load hierarchy");
		} finally {
			setLoadingTop(false);
		}
	}, [mergeNodes]);

	useEffect(() => {
		fetchTopHierarchy();
	}, [fetchTopHierarchy]);

	// ── Fetch children for a node ─────────────────────────────────────────────
	const fetchChildren = useCallback(
		async (nodeId) => {
			const node = nodesById[nodeId];
			if (!node || node.leaf || node.childrenLoaded) {
				return (childrenById[nodeId] || []).map((id) => nodesById[id]).filter(Boolean);
			}

			setSubLoadingId(nodeId);
			try {
				const ancestorIds = new Set();
				let current = nodeId;
				while (current) {
					ancestorIds.add(current);
					current = nodesById[current]?.parent_id;
				}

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
						? normalizeDeviceList(devicesResult.value?.data).map((device) => ({
								...device,
								_id: device?._id || device?.device_id || device?.serial_no,
								name: device?.name || device?.device_name || device?.display_name || device?.serial_no,
								type: device?.type || device?.device_type || "Device",
								isDevice: true,
								leaf: true,
						  }))
						: [];

				const allChildren = Object.values(
					[...hierarchyChildren, ...deviceChildren]
						.filter((child) => child?._id)
						.reduce((acc, child) => {
							acc[child._id] = child;
							return acc;
						}, {}),
				).filter((child) => !ancestorIds.has(child?._id));

				mergeNodes(allChildren, (node.level || 0) + 1, nodeId);
				setChildrenById((prev) => ({
					...prev,
					[nodeId]: allChildren.map((child) => child._id),
				}));
				setNodesById((prev) => ({
					...prev,
					[nodeId]: {
						...prev[nodeId],
						childrenLoaded: true,
						leaf: prev[nodeId]?.canLoadDevices
							? false
							: allChildren.length === 0
							? true
							: prev[nodeId].leaf,
					},
				}));
				return allChildren;
			} catch (error) {
				saveConsole(error);
				toastError("Unable to load child hierarchy");
				return [];
			} finally {
				setSubLoadingId("");
			}
		},
		[childrenById, mergeNodes, nodesById],
	);

	// ── Collect leaf (device) ids under a node ────────────────────────────────
	const getLeafIds = useCallback(
		(nodeId) => {
			const root = nodesById[nodeId];
			if (!root) return [];
			if (root.leaf) return root.isDevice ? [nodeId] : [];
			const result = [];
			const visited = new Set([nodeId]);
			const queue = [...(childrenById[nodeId] || [])];
			while (queue.length > 0) {
				const currentId = queue.shift();
				if (!currentId || visited.has(currentId)) continue;
				visited.add(currentId);
				const node = nodesById[currentId];
				if (!node) continue;
				if (node.leaf) {
					result.push(currentId);
				} else {
					queue.push(...(childrenById[currentId] || []));
				}
			}
			return result;
		},
		[childrenById, nodesById],
	);

	// ── Build location_ids and device_ids arrays (module support) ────────────
	// const buildLocationAndDeviceIds = useCallback(() => {
	// 	const isDescendantOf = (nodeId, ancestorId) => {
	// 		let currentId = nodesById[nodeId]?.parent_id;
	// 		while (currentId) {
	// 			if (currentId === ancestorId) return true;
	// 			currentId = nodesById[currentId]?.parent_id;
	// 		}
	// 		return false;
	// 	};

	// 	const checkedLocationIds = Object.values(nodesById)
	// 		.filter((node) => node && !node.isDevice && getSelectionState(node._id).checked)
	// 		.map((node) => node._id);

	// 	const location_ids = checkedLocationIds.filter(
	// 		(id) => !checkedLocationIds.some((other) => other !== id && isDescendantOf(id, other)),
	// 	);

	// 	const selectedLocationSet = new Set(location_ids);
	// 	const partialDevices = selectedDevices.filter(
	// 		(device) =>
	// 			!Array.from(selectedLocationSet).some(
	// 				(locId) => locId === device.parent_id || isDescendantOf(device._id, locId),
	// 			),
	// 	);

	// 	const devicesByLocation = partialDevices.reduce((acc, device) => {
	// 		const locId = device.parent_id;
	// 		if (!locId) return acc;
	// 		if (!acc[locId]) acc[locId] = [];
	// 		acc[locId].push(device._id);
	// 		return acc;
	// 	}, {});

	// 	const selectedDevicesByLocation = selectedDevices.reduce((acc, device) => {
	// 		const locationId = device.parent_id;
	// 		if (!locationId) return acc;
	// 		if (!acc[locationId]) acc[locationId] = [];
	// 		acc[locationId].push(device._id);
	// 		return acc;
	// 	}, {});

	// 	const device_ids = Object.keys(devicesByLocation).map((location_id) => ({
	// 		location_id,
	// 		devices: selectedDevicesByLocation[location_id].map((device_id) => ({
	// 			device_id,
	// 			role: selectedRole,
	// 		})),
	// 	}));

	// 	return { location_ids, device_ids };
	// }, [getSelectionState, nodesById, selectedDevices, selectedRole]);

	// ── Toggle expand/collapse (immediate UI; fetch runs in background) ───────
	const toggleExpand = useCallback(
		(nodeId) => {
			const node = nodesById[nodeId];
			if (!node || node.leaf) return;

			const nextExpanded = !node.expanded;

			if (nextExpanded && !node.childrenLoaded) {
				setNodesById((prev) => ({
					...prev,
					[nodeId]: { ...prev[nodeId], expanded: true },
				}));
				fetchChildren(nodeId);
				return;
			}

			setNodesById((prev) => ({
				...prev,
				[nodeId]: { ...prev[nodeId], expanded: nextExpanded },
			}));
		},
		[nodesById, fetchChildren],
	);

	// ── Checkbox change handler ───────────────────────────────────────────────
	// const handleCheckChange = async (nodeId, checked) => {
	// 	const node = nodesById[nodeId];
	// 	if (!node) return;

	// 	const isTrackedRecursiveDevice = (deviceId) =>
	// 		Object.values(recursiveSelectionByLocation).some((ids) => ids.includes(deviceId));

	// 	if (node.isDevice) {
	// 		setSelectedIds((prev) => {
	// 			const next = new Set(prev);
	// 			if (checked) {
	// 				next.add(nodeId);
	// 			} else {
	// 				next.delete(nodeId);
	// 				if (isTrackedRecursiveDevice(nodeId)) {
	// 					setRecursiveSelectionEdited(true);
	// 				}
	// 			}
	// 			return next;
	// 		});
	// 		return;
	// 	}

	// 	if (checked) {
	// 		const recursiveResult = await getlistofdevices(nodeId, null, true, 1, 500);
	// 		const recursiveDevices = normalizeDeviceListWithBreadcrumb(recursiveResult?.data)
	// 			.map((device) => ({
	// 				...device,
	// 				_id: device?._id || device?.device_id || device?.serial_no,
	// 				name: device?.name || device?.device_name || device?.display_name || device?.serial_no,
	// 				type: device?.type || device?.device_type || "Device",
	// 				isDevice: true,
	// 				leaf: true,
	// 				parent_id: device?.location_id || nodeId,
	// 			}))
	// 			.filter((device) => device?._id);

	// 		if (recursiveDevices.length === 0) {
	// 			toastShow("there is no hierarchy or device please select with another one");
	// 			return;
	// 		}

	// 		mergeNodes(recursiveDevices, (node.level || 0) + 1, nodeId);
	// 		setSelectedIds((prev) => {
	// 			const next = new Set(prev);
	// 			recursiveDevices.forEach((device) => next.add(device._id));
	// 			return next;
	// 		});
	// 		setSelectedHierarchyIds((prev) => {
	// 			const next = new Set(prev);
	// 			next.add(nodeId);
	// 			return next;
	// 		});
	// 		setRecursiveSelectionByLocation((prev) => ({
	// 			...prev,
	// 			[nodeId]: recursiveDevices.map((device) => device._id),
	// 		}));
	// 		setRecursiveSelectionEdited(false);
	// 		return;
	// 	}

	// 	const recursiveDevicesForLocation = recursiveSelectionByLocation[nodeId] || [];
	// 	if (recursiveDevicesForLocation.length > 0) {
	// 		setSelectedIds((prev) => {
	// 			const next = new Set(prev);
	// 			recursiveDevicesForLocation.forEach((id) => next.delete(id));
	// 			return next;
	// 		});
	// 		setSelectedHierarchyIds((prev) => {
	// 			const next = new Set(prev);
	// 			next.delete(nodeId);
	// 			return next;
	// 		});
	// 		setRecursiveSelectionByLocation((prev) => {
	// 			const next = { ...prev };
	// 			delete next[nodeId];
	// 			if (Object.keys(next).length === 0) {
	// 				setRecursiveSelectionEdited(false);
	// 			}
	// 			return next;
	// 		});
	// 		return;
	// 	}

	// 	const selectedDevicesFromNode = await collectSelectedDevicesBfs({
	// 		rootId: nodeId,
	// 		nodesById,
	// 		childrenById,
	// 		fetchChildren,
	// 		canTraverse: (child) => !child?.leaf && hasChildrenByType(child),
	// 	});
	// 	const affectedLeafIds = selectedDevicesFromNode.map((device) => device._id).filter(Boolean);

	// 	if (checked && affectedLeafIds.length === 0) {
	// 		toastWarning("there is no hierarchy or device please select with another one");
	// 		return;
	// 	}

	// 	setSelectedIds((prev) => {
	// 		const next = new Set(prev);
	// 		affectedLeafIds.forEach((id) => {
	// 			if (checked) {
	// 				next.add(id);
	// 			} else {
	// 				next.delete(id);
	// 			}
	// 		});
	// 		return next;
	// 	});
	// };
	const handleCheckChange = async (nodeId, checked) => {
		const node = nodesById[nodeId];
		if (!node) return;

		const isTrackedRecursiveDevice = (deviceId) =>
			Object.values(recursiveSelectionByLocation).some((ids) => ids.includes(deviceId));

		if (node.isDevice) {
			setSelectedIds((prev) => {
				const next = new Set(prev);
				if (checked) {
					next.add(nodeId);
				} else {
					next.delete(nodeId);
					if (isTrackedRecursiveDevice(nodeId)) {
						setRecursiveSelectionEdited(true);
					}
				}
				return next;
			});
			return;
		}

		if (checked) {
			setDeselectedHierarchyIds((prev) => {
				const next = new Set(prev);
				next.delete(nodeId);
				const visited = new Set([nodeId]);
				const queue = [...(childrenById[nodeId] || [])];
				while (queue.length > 0) {
					const curr = queue.shift();
					if (!curr || visited.has(curr)) continue;
					visited.add(curr);
					next.delete(curr);
					if (!nodesById[curr]?.leaf) {
						queue.push(...(childrenById[curr] || []));
					}
				}
				return next;
			});
			// const recursiveResult = await getlistofdevices(nodeId, null, true, 1, 500);
			const [recursiveResult, childHierarchyResult] = await Promise.allSettled([
				getlistofdevices(nodeId, null, true, 1, 500),
				getHierarchyDetails(nodeId),
			]);
			// const recursiveDevices = normalizeDeviceListWithBreadcrumb(recursiveResult?.data)
			const recursiveDevices =
				recursiveResult.status === "fulfilled"
					? normalizeDeviceListWithBreadcrumb(recursiveResult.value?.data)
							.map((device) => ({
								...device,
								_id: device?._id || device?.device_id || device?.serial_no,
								name: device?.name || device?.device_name || device?.display_name || device?.serial_no,
								type: device?.type || device?.device_type || "Device",
								isDevice: true,
								leaf: true,
								parent_id: device?.location_id || nodeId,
							}))
							.filter((device) => device?._id)
					: [];
			const childHierarchies =
				childHierarchyResult.status === "fulfilled"
					? normalizeSubHierarchy(childHierarchyResult.value?.data).filter((child) => child?._id)
					: [];

			const loadedChildren = (childrenById[nodeId] || [])
				.map((id) => nodesById[id])
				.filter(Boolean);
			const hasChildHierarchy =
				childHierarchies.length > 0 ||
				loadedChildren.some((child) => !child?.isDevice && child?._id !== nodeId);
			if (recursiveDevices.length === 0 && !hasChildHierarchy) {
				toastWarning("there is no hierarchy or device please select with another one");
				return;
			}

			mergeNodes(recursiveDevices, (node.level || 0) + 1, nodeId);
			setSelectedIds((prev) => {
				const next = new Set(prev);
				recursiveDevices.forEach((device) => next.add(device._id));
				return next;
			});
			setSelectedHierarchyIds((prev) => {
				const next = new Set(prev);
				next.add(nodeId);
				return next;
			});
			setRecursiveSelectionByLocation((prev) => ({
				...prev,
				[nodeId]: recursiveDevices.map((device) => device._id),
			}));
			setRecursiveSelectionEdited(false);
			return;
		}
		setDeselectedHierarchyIds((prev) => {
			const next = new Set(prev);
			next.add(nodeId);
			return next;
		});
		setRecursiveSelectionEdited(true);

		const hasRecursiveSelection = Object.prototype.hasOwnProperty.call(
			recursiveSelectionByLocation,
			nodeId,
		);
		const recursiveDevicesForLocation = recursiveSelectionByLocation[nodeId] || [];
		if (hasRecursiveSelection) {
			setSelectedIds((prev) => {
				const next = new Set(prev);
				recursiveDevicesForLocation.forEach((id) => next.delete(id));
				return next;
			});
			setSelectedHierarchyIds((prev) => {
				const next = new Set(prev);
				next.delete(nodeId);
				return next;
			});
			setRecursiveSelectionByLocation((prev) => {
				const next = { ...prev };
				delete next[nodeId];
				if (Object.keys(next).length === 0) {
					setRecursiveSelectionEdited(false);
				}
				return next;
			});
			return;
		}

		const selectedDevicesFromNode = await collectSelectedDevicesBfs({
			rootId: nodeId,
			nodesById,
			childrenById,
			fetchChildren,
			canTraverse: (child) => !child?.leaf && hasChildrenByType(child),
		});
		const affectedLeafIds = selectedDevicesFromNode.map((device) => device._id).filter(Boolean);

		if (checked && affectedLeafIds.length === 0) {
			toastWarning("there is no hierarchy or device please select with another one");
			return;
		}

		setSelectedIds((prev) => {
			const next = new Set(prev);
			affectedLeafIds.forEach((id) => {
				if (checked) {
					next.add(id);
				} else {
					next.delete(id);
				}
			});
			return next;
		});
	};

	// ── Checkbox state (checked / indeterminate) ──────────────────────────────
	// const getSelectionState = useCallback(
	// 	(nodeId) => {
	// 		const node = nodesById[nodeId];
	// 		if (!node) return { checked: false, indeterminate: false };
	// 		if (node.leaf) {
	// 			return { checked: selectedIds.has(nodeId), indeterminate: false };
	// 		}

	// 		const recursiveDeviceIds = recursiveSelectionByLocation[nodeId] || [];
	// 		if (recursiveDeviceIds.length > 0) {
	// 			const selectedCount = recursiveDeviceIds.filter((id) => selectedIds.has(id)).length;
	// 			return {
	// 				checked: selectedCount === recursiveDeviceIds.length && recursiveDeviceIds.length > 0,
	// 				indeterminate: selectedCount > 0 && selectedCount < recursiveDeviceIds.length,
	// 			};
	// 		}

	// 		// Default: only already-loaded children
	// 		const leaves = getLeafIds(nodeId);
	// 		if (leaves.length > 0) {
	// 			const selectedCount = leaves.filter((id) => selectedIds.has(id)).length;
	// 			return {
	// 				checked: selectedCount === leaves.length,
	// 				indeterminate: selectedCount > 0 && selectedCount < leaves.length,
	// 			};
	// 		}

	// 		// Fallback: if ancestors were selected recursively, compute leaf state
	// 		// even when this node's descendants are not loaded yet.
	// 		let currentId = nodeId;
	// 		const visited = new Set();
	// 		while (currentId && !visited.has(currentId)) {
	// 			visited.add(currentId);
	// 			const ancestorDeviceIds = recursiveSelectionByLocation[currentId];
	// 			if (Array.isArray(ancestorDeviceIds) && ancestorDeviceIds.length > 0) {
	// 				const descendantLeafIds = ancestorDeviceIds.filter((deviceId) => {
	// 					let parentId = nodesById[deviceId]?.parent_id;
	// 					while (parentId) {
	// 						if (parentId === nodeId) return true;
	// 						parentId = nodesById[parentId]?.parent_id;
	// 					}
	// 					return false;
	// 				});

	// 				if (descendantLeafIds.length === 0) return { checked: false, indeterminate: false };

	// 				const selectedCount = descendantLeafIds.filter((id) => selectedIds.has(id)).length;
	// 				return {
	// 					checked: selectedCount === descendantLeafIds.length,
	// 					indeterminate: selectedCount > 0 && selectedCount < descendantLeafIds.length,
	// 				};
	// 			}
	// 			currentId = nodesById[currentId]?.parent_id;
	// 		}

	// 		return { checked: false, indeterminate: false };
	// 	},
	// 	[getLeafIds, nodesById, recursiveSelectionByLocation, selectedIds],
	// );
	const getSelectionState = useCallback(
		(nodeId) => {
			const node = nodesById[nodeId];
			if (!node) return { checked: false, indeterminate: false };
			if (node.leaf) {
				return { checked: selectedIds.has(nodeId), indeterminate: false };
			}

			const isDeselected = deselectedHierarchyIds.has(nodeId);

			const hasDeselectedDescendant = (id) => {
				const visited = new Set([id]);
				const queue = [...(childrenById[id] || [])];
				while (queue.length > 0) {
					const currentId = queue.shift();
					if (!currentId || visited.has(currentId)) continue;
					visited.add(currentId);
					if (deselectedHierarchyIds.has(currentId)) return true;
					if (!nodesById[currentId]?.leaf) {
						queue.push(...(childrenById[currentId] || []));
					}
				}
				return false;
			};

			if (selectedHierarchyIds.has(nodeId)) {
				const recursiveDeviceIds = recursiveSelectionByLocation[nodeId] || [];
				const selectedCount = recursiveDeviceIds.filter((id) => selectedIds.has(id)).length;
				const hasDeselected = hasDeselectedDescendant(nodeId);

				if (recursiveDeviceIds.length > 0) {
					if (selectedCount === recursiveDeviceIds.length && !hasDeselected) {
						return { checked: true, indeterminate: false };
					} else if (selectedCount > 0) {
						return { checked: false, indeterminate: true };
					}
				} else {
					if (!hasDeselected) {
						return { checked: true, indeterminate: false };
					}
				}
			}

			let ancestorId = node.parent_id;
			let isAncestorFullyChecked = false;
			while (ancestorId && !isDeselected) {
				if (deselectedHierarchyIds.has(ancestorId)) break;
				if (selectedHierarchyIds.has(ancestorId)) {
					const recIds = recursiveSelectionByLocation[ancestorId] || [];
					const hasDeselected = hasDeselectedDescendant(ancestorId);
					if (!hasDeselected) {
						if (recIds.length === 0) {
							isAncestorFullyChecked = true;
							break;
						} else {
							const selectedCount = recIds.filter((id) => selectedIds.has(id)).length;
							if (selectedCount === recIds.length) {
								isAncestorFullyChecked = true;
								break;
							}
						}
					}
				}
				ancestorId = nodesById[ancestorId]?.parent_id;
			}
			if (isAncestorFullyChecked) {
				return { checked: true, indeterminate: false };
			}

			const checkIsFullyLoaded = (id) => {
				const n = nodesById[id];
				if (!n) return false;
				if (n.leaf) return true;
				if (!n.childrenLoaded) return false;
				const children = childrenById[id] || [];
				return children.every(checkIsFullyLoaded);
			};

			const leaves = getLeafIds(nodeId);
			const selectedCount = leaves.filter((id) => selectedIds.has(id)).length;

			if (selectedCount > 0) {
				const fullyLoaded = checkIsFullyLoaded(nodeId);
				if (fullyLoaded && selectedCount === leaves.length && !hasDeselectedDescendant(nodeId)) {
					return { checked: true, indeterminate: false };
				}
				return { checked: false, indeterminate: true };
			}

			const hasCheckedDescendant = () => {
				const visited = new Set([nodeId]);
				const queue = [...(childrenById[nodeId] || [])];
				while (queue.length > 0) {
					const currentId = queue.shift();
					if (!currentId || visited.has(currentId)) continue;
					visited.add(currentId);
					if (selectedHierarchyIds.has(currentId)) {
						const recIds = recursiveSelectionByLocation[currentId] || [];
						const sCount = recIds.filter((id) => selectedIds.has(id)).length;
						const hasDesel = hasDeselectedDescendant(currentId);
						if ((recIds.length === 0 && !hasDesel) || sCount > 0) {
							return true;
						}
					}
					if (!nodesById[currentId]?.leaf) {
						queue.push(...(childrenById[currentId] || []));
					}
				}
				return false;
			};

			if (selectedCount === 0 && hasCheckedDescendant()) {
				return { checked: false, indeterminate: true };
			}

			return { checked: false, indeterminate: false };
		},
		[
			getLeafIds,
			nodesById,
			recursiveSelectionByLocation,
			selectedHierarchyIds,
			selectedIds,
			childrenById,
			deselectedHierarchyIds,
		],
	);

	// ── Derive selected device objects ────────────────────────────────────────
	const selectedDevices = useMemo(
		() =>
			Array.from(selectedIds)
				.map((id) => {
					const node = nodesById[id];
					if (!node || !node.isDevice) return null;
					return {
						...node,
						breadcrumb: node.breadcrumb || getBreadcrumb(id, nodesById),
					};
				})
				.filter(Boolean),
		[nodesById, selectedIds],
	);

	// ── Remove / reset selection ──────────────────────────────────────────────
	const removeSelectedDevice = (device) => {
		const isTrackedRecursiveDevice = Object.values(recursiveSelectionByLocation).some((ids) =>
			ids.includes(device._id),
		);
		if (isTrackedRecursiveDevice) {
			setRecursiveSelectionEdited(true);
		}
		setSelectedIds((prev) => {
			const next = new Set(prev);
			next.delete(device._id);
			return next;
		});
	};

	const resetSelectedDevices = useCallback(() => {
		setSelectedIds(new Set());
		setSelectedHierarchyIds(new Set());
		setDeselectedHierarchyIds(new Set());
		setRecursiveSelectionByLocation({});
		setRecursiveSelectionEdited(false);
	}, []);

	// ── Share handler (module-aware) ──────────────────────────────────────────
	const shareSelectedDevices = async () => {
		if (!users.trim() && module !== "statistics") {
			toastWarning("Add a user to share with");
			return;
		}
		// if (selectedDevices.length === 0) {
		// 	toastWarning("Select at least one device");
		// 	return;
		// }

		// Handle statistics module separately
		// if (module === "statistics") {
		// 	const { location_ids, device_ids } = buildLocationAndDeviceIds();
		// 	onSubmit?.({ location_ids, device_ids, selectedDevices });
		// 	return;
		// }

		const isDescendantOf = (nodeId, ancestorId) => {
			let currentId = nodesById[nodeId]?.parent_id;
			while (currentId) {
				if (currentId === ancestorId) return true;
				currentId = nodesById[currentId]?.parent_id;
			}
			return false;
		};

		// Get all explicitly selected hierarchy nodes from state
		const checkedLocationIds = Array.from(selectedHierarchyIds).filter((nodeId) => {
			const node = nodesById[nodeId];
			return node && !node.isDevice;
		});

		// Keep ONLY the highest-level selected locations (filter out descendants)
		const topLevelLocationIds = checkedLocationIds.filter(
			(locationId) =>
				!checkedLocationIds.some(
					(otherId) => otherId !== locationId && isDescendantOf(locationId, otherId),
				),
		);

		// Build location_ids array with role per location for recursive selections
		const recursiveLocationIds = topLevelLocationIds
			.filter((locationId) => recursiveSelectionByLocation[locationId])
			.map((locationId) => ({
				location_id: locationId,
				role: selectedRole,
			}));

		// Identify devices that are covered by recursive selections
		const devicesFromRecursiveSelections = new Set();
		topLevelLocationIds.forEach((locationId) => {
			if (recursiveSelectionByLocation[locationId]) {
				recursiveSelectionByLocation[locationId].forEach((deviceId) => {
					devicesFromRecursiveSelections.add(deviceId);
				});
			}
		});

		// Group selected devices by location, excluding those already covered by recursive selections
		const selectedDevicesByLocation = selectedDevices.reduce((acc, device) => {
			// Skip devices already covered by recursive location selections
			if (devicesFromRecursiveSelections.has(device._id)) {
				return acc;
			}
			const locationId = device.parent_id;
			if (!locationId) return acc;
			if (!acc[locationId]) acc[locationId] = [];
			acc[locationId].push(device._id);
			return acc;
		}, {});

		// Build device_ids array with role per device
		const individualDeviceIds = Object.keys(selectedDevicesByLocation).map((location_id) => ({
			location_id,
			devices: selectedDevicesByLocation[location_id].map((device_id) => ({
				device_id,
				role: selectedRole,
			})),
		}));

		// Check if we have both recursive and individual selections
		const hasRecursiveSelections = recursiveLocationIds.length > 0;
		const hasIndividualSelections = individualDeviceIds.length > 0;
		const isRecursivePayload = hasRecursiveSelections && !recursiveSelectionEdited;

		if (module == "statistics") {
			onSubmit({ ...data, location_ids, device_ids });
		} else {
			// const payload = {
			// 	method: "post",
			// 	url: SUB_URL.POST_SHARE,
			// 	data: {
			// 		to_user: users.trim(),
			// 		location_ids: recursiveLocationIds,
			// 		device_ids: individualDeviceIds,
			// 		force_flag: false,
			// 		is_recursive: isRecursivePayload,
			// 		type: "smart_panel",
			// 	},
			// };
			// console.log("Payload for sharing:", payload);

			try {
				await apiService({
					method: "post",
					url: SUB_URL.POST_SHARE,
					data: {
						to_user: users.trim(),
						location_ids: recursiveLocationIds,
						device_ids: individualDeviceIds,
						force_flag: false,
						is_recursive: isRecursivePayload,
						type: "smart_panel",
					},
				});
				toastShow("Share access updated successfully");
				setUsers("");
				resetSelectedDevices();
			} catch (error) {
				//console.error(error);
				toastShow("Failed to share selected devices");
			} finally {
				setSharing(false);
			}
		}
	};

	// ── Recursive tree node renderer ──────────────────────────────────────────
	const renderNode = useCallback(
		(nodeId, depth = 0, visited = new Set()) => {
			if (!nodeId || visited.has(nodeId)) return null;
			const nextVisited = new Set(visited);
			nextVisited.add(nodeId);
			const node = nodesById[nodeId];
			if (!node) return null;

			const childIds = childrenById[nodeId] || [];
			const childRenderers = childIds
				.map((childId) => {
					if (!childId || childId === nodeId || nextVisited.has(childId)) return null;
					const childNode = nodesById[childId];
					if (!childNode) return null;
					return {
						id: childId,
						type: childNode.type,
						isDevice: Boolean(childNode.isDevice),
						render: () => renderNode(childId, depth + 1, nextVisited),
					};
				})
				.filter(Boolean);

			const hierarchyChildren = childRenderers.filter((child) => !child.isDevice);
			const deviceChildren = childRenderers.filter((child) => child.isDevice);

			const groupedChildren = [
				{
					key: "sub-levels",
					heading: hierarchyChildren[0]?.type || "Child Levels",
					count: hierarchyChildren.length,
					children: hierarchyChildren,
				},
				{
					key: "devices",
					heading: "Devices",
					count: deviceChildren.length,
					children: deviceChildren,
				},
			].filter((group) => group.count > 0);

			return (
				<View key={nodeId} style={styles.nodeWrapper}>
					<TreeNodeRow
						node={node}
						level={depth}
						childrenNodes={childRenderers}
						childGroups={groupedChildren}
						selectionState={getSelectionState(nodeId)}
						onToggleExpand={() => toggleExpand(nodeId)}
						onToggleCheck={(checked) => handleCheckChange(nodeId, checked)}
						isLoading={subLoadingId === nodeId}
						childHeading={hierarchyChildren[0]?.type || "Hierarchy"}
						childCount={childIds.length}
					/>
				</View>
			);
		},
		[childrenById, getSelectionState, handleCheckChange, nodesById, subLoadingId, toggleExpand],
	);

	// ─── Render ───────────────────────────────────────────────────────────────
	return (
		<View style={[styles.outerContainer, { backgroundColor: theme.colors.background }]}>
			<Animated.View
				style={[
					styles.animatedWrapper,
					isXl ? styles.rowLayout : styles.columnLayout,
					{ opacity: fadeAnim, transform: [{ translateY: translateAnim }] },
				]}
			>
				<View style={[styles.treePanel, isXl && styles.treePanelXl]}>
					<View style={styles.treeHeader}>
						<Text style={styles.treeTitle}>Hierarchy Tree</Text>
					</View>

					<ScrollView
						style={styles.treeScroll}
						contentContainerStyle={styles.treeScrollContent}
						showsVerticalScrollIndicator={false}
						removeClippedSubviews={false}
					>
						<View style={styles.sectionDivider}>
							<View style={[styles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
							<View style={[styles.sectionBadge, { backgroundColor: "#FFF5E3" }]}>
								<Text style={[styles.sectionBadgeText, { color: theme.colors.primaryBrand }]}>
									{topHeading.label} * {topHeading.count}
								</Text>
							</View>
							<View style={[styles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
						</View>

						{/* Tree nodes */}
						{loadingTop ? (
							<Text style={styles.loadingText}>Loading hierarchy...</Text>
						) : (
							roots.map((rootId) => renderNode(rootId))
						)}
					</ScrollView>

					{/* Viewdevices footer (shown on mobile / non-xl, hidden for statistics module) */}
					{module !== "statistics" && (
						<Viewdevices
							selectedDevices={selectedDevices}
							selectedHierarchyCount={selectedHierarchyIds.size}
							onRemove={removeSelectedDevice}
							onResetSelection={resetSelectedDevices}
							users={users}
							onUsersChange={setUsers}
							selectedRole={selectedRole}
							onRoleChange={setSelectedRole}
							permissionOptions={permissionOptions}
							onShare={shareSelectedDevices}
							sharing={sharing}
							onCancel={onCancel}
						/>
					)}
				</View>

				{/* ── Right panel: SelectedDevicesPanel (xl only, hidden for statistics module) ── */}
				{isXl && module !== "statistics" && (
					<View style={styles.sidePanelXl}>
						<SelectedDevicesPanel
							selectedDevices={selectedDevices}
							onRemove={removeSelectedDevice}
							users={users}
							onUsersChange={setUsers}
							selectedRole={selectedRole}
							onRoleChange={setSelectedRole}
							permissionOptions={permissionOptions}
							onShare={shareSelectedDevices}
							sharing={sharing}
							onCancel={onCancel}
						/>
					</View>
				)}
			</Animated.View>
		</View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	/** Root wrapper – px-4 pb-24 xl:pb-6 h-[calc(100vh-84px)] mt-7 */
	outerContainer: {
		flex: 1,
		paddingHorizontal: 6,
		paddingBottom: 2,
		// marginTop: 2,
	},

	/** Animated wrapper – grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-4 min-h-full */
	animatedWrapper: {
		flex: 1,
		gap: 16,
	},
	rowLayout: {
		flexDirection: "row",
		alignItems: "flex-start",
	},
	columnLayout: {
		flexDirection: "column",
	},

	/** Left card – rounded-3xl border border-stone-200 bg-white p-4 min-h-[68vh] */
	treePanel: {
		flex: 1,
		borderRadius: 24,
		borderWidth: 1,
		borderColor: "#E7E5E4", // stone-200
		backgroundColor: "#FFFFFF",
		padding: 16,
		minHeight: "68%",
	},
	treePanelXl: {
		flex: 1, // takes remaining space next to the 420px side panel
	},

	/** Header row – flex items-center justify-between gap-3 flex-wrap border-b border-stone-200 pb-3 */
	treeHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		flexWrap: "wrap",
		borderBottomWidth: 1,
		borderBottomColor: "#E7E5E4",
		paddingBottom: 12,
		gap: 12,
	},
	treeTitle: {
		fontSize: 22,
		fontWeight: "600",
		color: "#292524", // stone-800
		letterSpacing: -0.2,
	},

	/** ScrollView – h-[calc(100vh-250px)] overflow-y-auto */
	treeScroll: {
		marginTop: 16,
		flex: 1,
	},
	treeScrollContent: {
		paddingBottom: 8,
	},

	/** Section divider row */
	sectionDivider: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 8,
		gap: 8,
	},
	dividerLine: {
		flex: 1,
		height: 1,
		backgroundColor: "#E7E5E4",
	},
	sectionBadge: {
		paddingHorizontal: 12,
		paddingVertical: 4,
		borderRadius: 999,
	},
	sectionBadgeText: {
		fontSize: 11,
		fontWeight: "600",
		textTransform: "uppercase",
		letterSpacing: 0.8,
	},

	/** Loading placeholder */
	loadingText: {
		fontSize: 14,
		color: "#78716C", // stone-500
	},

	/** Individual tree node wrapper – mt-2 */
	nodeWrapper: {
		marginTop: 8,
	},

	/** Right side panel (xl screens) – hidden xl:block, fixed width 420 */
	sidePanelXl: {
		width: 420,
	},
});
