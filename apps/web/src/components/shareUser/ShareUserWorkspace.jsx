import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
	apiService,
	collectSelectedDevicesBfs,
	getHierarchyDetails,
	getlistofdevices,
	saveConsole,
	toastError,
	toastSuccess,
	toastWarning,
	normalizeDeviceListWithBreadcrumb,
	getDayEndEpoch,
	getDayStartEpoch,
	getExportFile,
	APP_CONFIG,
	storage,
	socketioEmit_Events,
	appEventEmitter,
	elementProps,
	getBreadcrumb,
	hasChildrenByType,
	normalizeDeviceList,
	normalizeSubHierarchy,
	normalizeTopHierarchy,
} from "@packages/shared";
import { AUTH_REGEX, USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "@repo/auth";
import { SUB_URL } from "../../constant";
import TreeNodeRow from "./TreeNodeRow";
import ConfirmationModal from "../common/ConformationModel";
import SelectedDevicesPanel from "./SelectedDevicesPanel";
import Viewdevices from "./Viewdevices";
import { useTheme } from "@innomate/theme";
import ExportStatisticsRightPanel from "../../pages/statistics/components/exportStatistics";
import { useSelector } from "react-redux";
import { getPaddingLeft, getRowHeight } from "../../utils/layoutUtils";
import useBreakpoint from "../../hooks/useBreakpoint";
import HierarchySkeletonRow from "../skeleton/hierarchyModule/HierarchySkeletonRow";
// import Viewdevices from "./Viewdevices";
const MAX_LEVELS = 4;

const permissionDefaults = [
	{ role_id: "3", role_name: "View Only", descrp: "Can view building status and telemetry." },
	{
		role_id: "2",
		role_name: "Partial Access",
		descrp: "Can toggle switches and control devices.",
	},
	{ role_id: "1", role_name: "Full Access", descrp: "Can manage hierarchy and devices." },
];

async function downloadFileFromResponse(response, filename) {
	if (!response.ok)
		throw new Error(`Server responded ${response.status}: ${response.statusText}`);
	const blob = await response.blob();
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	URL.revokeObjectURL(url);
}

const normalizeUserName = (value) => (typeof value === "string" ? value.trim() : "");

const validateUserName = (value) => {
	const normalized = normalizeUserName(value);
	if (!normalized) {
		return { ok: false, message: "Add a user to share with" };
	}
	if (normalized.length < USERNAME_MIN_LENGTH || normalized.length > USERNAME_MAX_LENGTH) {
		return {
			ok: false,
			message: `Username must be between ${USERNAME_MIN_LENGTH}-${USERNAME_MAX_LENGTH} characters`,
		};
	}
	if (!AUTH_REGEX.USERNAME.test(normalized)) {
		return {
			ok: false,
			message:
				"Username must start with a letter and contain only letters, numbers, and underscores",
		};
	}
	return { ok: true, value: normalized.toLowerCase() };
};

export default function ShareUserWorkspace({
	permissionOptions = permissionDefaults,
	onCancel = () => {},
	module = "",
	onSubmit,
	username,
	downloadTab,
}) {
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

	const [roots, setRoots] = useState([]);
	const [nodesById, setNodesById] = useState({});
	const [childrenById, setChildrenById] = useState({});
	const [selectedIds, setSelectedIds] = useState(() => new Set());
	const [selectedHierarchyIds, setSelectedHierarchyIds] = useState(() => new Set());
	const [deselectedHierarchyIds, setDeselectedHierarchyIds] = useState(() => new Set());
	const [users, setUsers] = useState(() => username || "");
	const [selectedRole, setSelectedRole] = useState(permissionOptions[1]?.role_id || "2");
	const [loadingTop, setLoadingTop] = useState(false);
	const [subLoadingId, setSubLoadingId] = useState("");
	const [sharing, setSharing] = useState(false);
	const [recursiveSelectionByLocation, setRecursiveSelectionByLocation] = useState({});
	const [recursiveSelectionEdited, setRecursiveSelectionEdited] = useState(false);
	const [showQRCode, setShowQRCode] = useState(false);
	const [showForceShareConfirm, setShowForceShareConfirm] = useState(false);
	const pendingShareRequestRef = useRef(null);
	const { user_id } = useSelector((state) => state.user_state);
	const width = useBreakpoint();

	// ── QR handle scan ────────────────────────────────────────────────────────
	useEffect(() => {
		const handleScan = (scannedUserName) => {
			console.log("Scanned username from QR code:", scannedUserName);
			if (scannedUserName) {
				setUsers(scannedUserName);
				shareSelectedDevices();
			}
		};
		appEventEmitter.on("share_scan", handleScan);
		return () => {
			appEventEmitter.off("share_scan", handleScan);
		};
	}, []);

	const handleGenerateQR = async () => {
		if (user_id) {
			socketioEmit_Events({ userId: user_id }, "1");
			setShowQRCode(true);
		} else {
			toastWarning("User ID not found");
		}
	};
	const { theme } = useTheme();

	const topHeading = useMemo(() => {
		if (roots.length === 0) return { label: "Hierarchy", count: 0 };
		const first = nodesById[roots[0]];
		const label = first?.type || "Hierarchy";
		return { label, count: roots.length };
	}, [nodesById, roots]);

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

	const fetchTopHierarchy = useCallback(async () => {
		setLoadingTop(true);
		try {
			const result = await getHierarchyDetails(null, module == "statistics");
			const topData = normalizeTopHierarchy(result?.data);
			setRoots(topData.map((item) => item._id));
			mergeNodes(topData, 0, null);
		} catch (error) {
			log.err("fetchTopHierarchy failed", error);
			toastError("Unable to load hierarchy");
		} finally {
			setLoadingTop(false);
		}
	}, [mergeNodes]);

	useEffect(() => {
		fetchTopHierarchy();
	}, [fetchTopHierarchy]);

	useEffect(() => {
		if (!username) return;
		setUsers((prev) => (prev ? prev : username));
	}, [username]);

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
					getHierarchyDetails(nodeId, module == "statistics"),
					getlistofdevices(nodeId, null, false, module == "statistics"),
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
				setChildrenById((prev) => ({ ...prev, [nodeId]: allChildren.map((child) => child._id) }));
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
				log.err("fetchChildren failed", error);
				toastError("Unable to load child hierarchy");
				return [];
			} finally {
				setSubLoadingId("");
			}
		},
		[childrenById, mergeNodes, nodesById],
	);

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

	const toggleExpand = async (nodeId) => {
		const node = nodesById[nodeId];
		if (!node) return;

		if (!node.childrenLoaded && !node.leaf) {
			await fetchChildren(nodeId);
		}

		setNodesById((prev) => ({
			...prev,
			[nodeId]: { ...prev[nodeId], expanded: !prev[nodeId].expanded },
		}));
	};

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
				getlistofdevices(nodeId, null, true, module == "statistics", 1, 500),
				getHierarchyDetails(nodeId, module == "statistics"),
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

	const submitShareRequest = useCallback(
		async ({
			targetUser,
			recursiveLocationIds,
			individualDeviceIds,
			isRecursivePayload,
			forceFlag,
		}) => {
			setSharing(true);
			try {
				await apiService({
					method: "post",
					url: SUB_URL.POST_SHARE,
					data: {
						to_user: targetUser,
						location_ids: recursiveLocationIds,
						device_ids: individualDeviceIds,
						force_flag: forceFlag,
						is_recursive: isRecursivePayload,
						type: "smart_panel",
					},
				});
				toastSuccess("Share access updated successfully");
				setUsers("");
				resetSelectedDevices();
			} catch (error) {
				const status = Number(error?.status || error?.response?.status);
				if (status === 409 && !forceFlag) {
					pendingShareRequestRef.current = {
						targetUser,
						recursiveLocationIds,
						individualDeviceIds,
						isRecursivePayload,
					};
					setShowForceShareConfirm(true);
					return;
				}
				toastError(error?.message || "Unable to share access. Please try again");
			} finally {
				setSharing(false);
			}
		},
		[resetSelectedDevices],
	);

	const handleForceShareConfirm = useCallback(() => {
		const pendingShareRequest = pendingShareRequestRef.current;
		pendingShareRequestRef.current = null;
		setShowForceShareConfirm(false);
		if (pendingShareRequest) {
			submitShareRequest({ ...pendingShareRequest, forceFlag: true });
		}
	}, [submitShareRequest]);

	const handleForceShareCancel = useCallback(() => {
		pendingShareRequestRef.current = null;
		setShowForceShareConfirm(false);
	}, []);

	const shareSelectedDevices = async (data) => {
		let targetUser = "";
		if (module !== "statistics") {
			const validation = validateUserName(users);
			if (!validation.ok) {
				toastWarning(validation.message);
				return;
			}
			targetUser = validation.value;
			console.log("Sharing with user:", targetUser);
		}
		// if (selectedDevices.length === 0) {
		// 	toastWarning("Select at least one device");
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
		const selectedDevicesByLocation = selectedDevices.reduce((acc, device) => {
			if (devicesFromRecursiveSelections.has(device._id)) {
				return acc;
			}
			const locationId = device.parent_id;
			if (!locationId) return acc;
			if (!acc[locationId]) acc[locationId] = [];
			acc[locationId].push(device._id);
			return acc;
		}, {});

		const individualDeviceIds = Object.keys(selectedDevicesByLocation).map((location_id) => ({
			location_id,
			// device_ids: selectedDevicesByLocation[location_id],
			devices: selectedDevicesByLocation[location_id].map((device_id) => ({
				device_id,
				role: selectedRole,
			})),
		}));

		// Payload is recursive if we have selected hierarchy locations
		// const isRecursivePayload = location_ids.length > 0;
		const hasRecursiveSelections = recursiveLocationIds.length > 0;
		const isRecursivePayload = hasRecursiveSelections && !recursiveSelectionEdited;
		const hasAnySelection =
			(isRecursivePayload && recursiveLocationIds.length > 0) || individualDeviceIds.length > 0;

		if (!hasAnySelection) {
			toastWarning("Select at least one device or hierarchy");
			return;
		}
		// const finalLocationIds = isRecursivePayload ? location_ids : [];
		// const finalDeviceIds = isRecursivePayload ? [] : nonRecursiveDeviceIds;
		// const hasIndividualSelections = individualDeviceIds.length > 0;

		// setSharing(true);
		if (module == "statistics") {
			onSubmit({ ...data, location_ids, device_ids });
		} else {
			submitShareRequest({
				targetUser,
				recursiveLocationIds,
				individualDeviceIds,
				isRecursivePayload,
				forceFlag: false,
			});
		}
	};
	const buildLocationAndDeviceIds = useCallback(() => {
		const isDescendantOf = (nodeId, ancestorId) => {
			let currentId = nodesById[nodeId]?.parent_id;
			while (currentId) {
				if (currentId === ancestorId) return true;
				currentId = nodesById[currentId]?.parent_id;
			}
			return false;
		};

		const checkedLocationIds = Array.from(selectedHierarchyIds).filter((nodeId) => {
			const node = nodesById[nodeId];
			return node && !node.isDevice;
		});

		const location_ids = checkedLocationIds.filter(
			(locationId) =>
				!checkedLocationIds.some(
					(otherId) => otherId !== locationId && isDescendantOf(locationId, otherId),
				),
		);

		const devicesFromRecursiveSelections = new Set();
		location_ids.forEach((locationId) => {
			if (recursiveSelectionByLocation[locationId]) {
				recursiveSelectionByLocation[locationId].forEach((deviceId) => {
					devicesFromRecursiveSelections.add(deviceId);
				});
			}
		});

		// Flat array of device IDs only
		const device_ids = selectedDevices
			.filter((device) => !devicesFromRecursiveSelections.has(device._id))
			.map((device) => device._id);

		return { location_ids, device_ids };
	}, [nodesById, selectedHierarchyIds, recursiveSelectionByLocation, selectedDevices]);
	const handleStatisticsDownload = useCallback(
		async (formData) => {
			if (selectedDevices.length === 0) {
				toastWarning("Select at least one device");
				return;
			}
			if (sharing) return; // prevent double-tap

			setSharing(true);
			try {
				const { location_ids, device_ids } = buildLocationAndDeviceIds();

				// Resolve the timezone from the oldest selected device, or fall back to local
				const tz =
					selectedDevices[0]?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;

				const payload = {
					...formData,
					from: Math.floor(getDayStartEpoch(formData.from_formatted, tz) / 1000),
					to: Math.floor(getDayEndEpoch(formData.to_formatted, tz) / 1000),
					timezone: tz,
					location_ids,
					device_ids,
					...(shareScreenInfo?.isSharedScreen && { shared_user_id: shareScreenInfo?.user_id }),
				};

				log.sys("Export statistics payload", payload);

				const filename = await getExportFile(payload);

				if (!filename) throw new Error("No filename returned from server");

				const safeFileName = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`;
				const downloadUrl = `${APP_CONFIG.BASEURL1}/download-export-statistics/${safeFileName}`;

				const fileResponse = await fetch(downloadUrl, {
					method: "GET",
					headers: {
						"Content-Type": "application/json",
						"X-Request-Id": Date.now(),
					},
				});

				await downloadFileFromResponse(fileResponse, safeFileName);

				toastSuccess("File downloaded successfully");
				onSubmit?.();
			} catch (error) {
				log.err("Export statistics download error", error);
				toastError(error?.message || "Download failed, please try again");
			} finally {
				setSharing(false);
			}
		},
		[buildLocationAndDeviceIds, onSubmit, selectedDevices],
	);

	const renderNode = useCallback(
		(nodeId, visited = new Set()) => {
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
						render: () => renderNode(childId, nextVisited),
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
				<div {...elementProps("ShareUserWorkspace_Container")} key={nodeId} className="mt-2">
					<TreeNodeRow
						node={node}
						level={node.level || 0}
						childrenNodes={childRenderers}
						childGroups={groupedChildren}
						selectionState={getSelectionState(nodeId)}
						onToggleExpand={() => toggleExpand(nodeId)}
						onToggleCheck={(checked) => handleCheckChange(nodeId, checked)}
						isLoading={subLoadingId === nodeId}
						childHeading={hierarchyChildren[0]?.type || "Hierarchy"}
						childCount={childIds.length}
					/>
				</div>
			);
		},
		[childrenById, getSelectionState, handleCheckChange, nodesById, subLoadingId],
	);

	return (
		<div className="pb-24 xl:pb-6 h-[calc(100vh-84px)] ">
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.35 }}
				className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-full"
			>
				<div
					className="rounded-3xl lg:col-span-2  border bg-white p-4 min-h-[68vh]"
					style={{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 }}
				>
					<div
						className="flex items-center justify-between gap-3 flex-wrap border-b pb-3"
						style={{ borderColor: theme.colors.divider1 }}
					>
						<div>
							<h2
								className="text-2xl font-semibold text-stone-800"
								style={{ color: theme.colors.textPrimary }}
							>
								Hierarchy Tree
							</h2>
						</div>
						{/* <div className="rounded-full bg-amber-100 text-amber-700 px-3 py-1 text-xs font-semibold">
							{selectedDevices.length} Devices Selected
						</div> */}
					</div>

					<div className="mt-4 rounded-2xl  h-[calc(100vh-250px)] overflow-y-auto ">
						<div className="pb-2">
							<div className="flex items-center gap-2">
								<div className="h-px flex-1" style={{ backgroundColor: theme.colors.divider1 }} />
								<div
									style={{
										color: theme.colors.primaryBrand,
										backgroundColor: "#FFF5E3",
									}}
									className="px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide"
								>
									{topHeading.label} * {topHeading.count}
								</div>
								<div className="h-px flex-1 " style={{ backgroundColor: theme.colors.divider1 }} />
							</div>
						</div>
						{loadingTop
							? Array(MAX_LEVELS)
									.fill(0)
									.map((_, idx) => {
										const rowH = getRowHeight(width);
										const paddingLeft = getPaddingLeft(idx, rowH, width);
										return <HierarchySkeletonRow key={idx} paddingLeft={paddingLeft} theme={theme} />;
									})
							: roots.map((rootId) => renderNode(rootId))}
					</div>
					{module != "statistics" && (
						<div className="block lg:hidden  mt-4">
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
								// QR-specific
								showQRCode={showQRCode}
								setShowQRCode={setShowQRCode}
								onGenerateQR={handleGenerateQR}
							/>
						</div>
					)}
				</div>

				{module == "statistics" ? (
					<ExportStatisticsRightPanel
						selectedDevices={selectedDevices}
						onRemove={removeSelectedDevice}
						onShare={handleStatisticsDownload} // ← download logic lives above
						sharing={sharing}
						onCancel={onCancel}
						downloadTab={downloadTab}
					/>
				) : (
					<div className="hidden lg:block ">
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
							username={username}
							// QR-specific
							showQRCode={showQRCode}
							setShowQRCode={setShowQRCode}
							onGenerateQR={handleGenerateQR}
						/>
					</div>
				)}
			</motion.div>

			<ConfirmationModal
				visible={showForceShareConfirm}
				title="Higher access already exists"
				message="Child locations have higher access. Do you want to override and force share?"
				onConfirm={handleForceShareConfirm}
				onCancel={handleForceShareCancel}
				button1="OK"
				button2="Cancel"
				theme={theme}
			/>
		</div>
	);
}
