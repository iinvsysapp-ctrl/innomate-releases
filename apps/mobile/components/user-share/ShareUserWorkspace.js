import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
	Animated,
	Dimensions,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	View,
} from "react-native";
import { MARGIN, useTheme } from "@innomate/theme";
import {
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
	toastError,
	toastShow,
	toastWarning,
	getExportFile,
	getDayStartEpoch,
	getDayEndEpoch,
	APP_CONFIG,
	apiService,
	socketioEmit_Events,
	appEventEmitter,
	toastShowONOFF,
	elementProps,
} from "@packages/shared";
import { AUTH_REGEX, USERNAME_MAX_LENGTH, USERNAME_MIN_LENGTH } from "@repo/auth";
import TreeNodeRow from "./TreeNodeRow";
import ConfirmationModal from "../model/ConfirmationModal";
import SelectedDevicesPanel from "./SelectedDevicesPanel";
import Viewdevices from "./Viewdevices";
import { SUB_URL } from "../../constants";
import ExportStatisticsPanel from "../../Analytics/Components/exportStatisticsPanel";
import { useSelector } from "react-redux";
import { MOBILE_SCREEN_PADDING } from "../../utils/Utils";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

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

// ─── File download helper (React Native) ─────────────────────────────────────
async function downloadFileRN(downloadUrl, filename) {
	try {
		const RNFetchBlob = require("react-native-blob-util").default;
		const { dirs } = RNFetchBlob.fs;
		const isIOS = Platform.OS === "ios";

		// iOS: DocumentDir is accessible & shareable; DownloadDir is Android-only
		const destPath = `${isIOS ? dirs.DocumentDir : dirs.DownloadDir}/${filename}`;

		await RNFetchBlob.config({
			path: destPath,
			fileCache: true,
			// iOS: opens share sheet so user can save to Files, Mail, etc.
			...(isIOS
				? {
						ios_mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
				  }
				: {
						addAndroidDownloads: {
							useDownloadManager: true,
							notification: true,
							path: destPath,
							description: "Statistics report",
							mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
						},
				  }),
		}).fetch("GET", downloadUrl, {
			"Content-Type": "application/json",
			"X-Request-Id": String(Date.now()),
		});

		// iOS requires explicitly triggering the share sheet to let the user
		// save the file to the Files app / other destinations
		if (isIOS) {
			await RNFetchBlob.ios.openDocument(destPath);
		}

		return destPath;
	} catch (err) {
		saveConsole("downloadFileRN error:", err);
		throw err;
	}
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
	downloadTabs = [], // [{ key, label }] — passed when module="statistics"
	onSubmit,
	username,
	deviceTimeZone,
	treePanelMarginBottom = 0,
}) {
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

	const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);
	const isXl = screenWidth >= BREAKPOINT_XL;
	useEffect(() => {
		const sub = Dimensions.addEventListener("change", ({ window }) =>
			setScreenWidth(window.width),
		);
		return () => sub?.remove();
	}, []);

	useEffect(() => {
		if (!username) return;
		setUsers((prev) => (prev ? prev : username));
	}, [username]);

	const { theme } = useTheme();

	// ── Entrance animation ─────────────────────────────────────────────────────
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const translateAnim = useRef(new Animated.Value(20)).current;
	useEffect(() => {
		Animated.parallel([
			Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
			Animated.timing(translateAnim, { toValue: 0, duration: 350, useNativeDriver: true }),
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
	const [userNameTouched, setUserNameTouched] = useState(false);
	const [selectedRole, setSelectedRole] = useState(permissionOptions[1]?.role_id || "2");
	const [loadingTop, setLoadingTop] = useState(false);
	const [subLoadingId, setSubLoadingId] = useState("");
	const [sharing, setSharing] = useState(false);
	const [shareLocked, setShareLocked] = useState(false);
	const [downloading, setDownloading] = useState(false);
	const [recursiveSelectionByLocation, setRecursiveSelectionByLocation] = useState({});
	const [recursiveSelectionEdited, setRecursiveSelectionEdited] = useState(false);
	const [showQRCode, setShowQRCode] = useState(false);
	const [showForceShareConfirm, setShowForceShareConfirm] = useState(false);
	const shareSelectedDevicesRef = useRef(null);
	const pendingShareRequestRef = useRef(null);
	const { user_id } = useSelector((state) => state.user_state);
	const userNameValidation = useMemo(() => {
		if (!userNameTouched && !users) {
			return { ok: true, message: "" };
		}
		return validateUserName(users);
	}, [userNameTouched, users]);
	const userNameError = userNameValidation.ok ? "" : userNameValidation.message;

	const handleUsersChange = useCallback((value) => {
		setUserNameTouched(true);
		setUsers(value);
	}, []);

	// ── QR handle scan ────────────────────────────────────────────────────────
	useEffect(() => {
		const handleScan = (scannedUserName) => {
			if (module === "statistics") {
				return;
			}
			const normalizedName = typeof scannedUserName === "string" ? scannedUserName.trim() : "";
			if (!normalizedName) {
				return;
			}
			setUsers(normalizedName.toLowerCase());
			shareSelectedDevicesRef.current?.(null, normalizedName);
		};
		appEventEmitter.on("share_scan", handleScan);
		return () => {
			appEventEmitter.off("share_scan", handleScan);
		};
	}, [module]);

	const handleGenerateQR = () => {
		if (user_id) {
			socketioEmit_Events({ userId: user_id }, "1");
			setShowQRCode(true);
		}
	};

	const handleCloseSharePanel = useCallback(() => {
		setShareLocked(false);
		setSharing(false);
		setShowForceShareConfirm(false);
		pendingShareRequestRef.current = null;
		onCancel();
	}, [onCancel]);

	// ── Derived: top heading ───────────────────────────────────────────────────
	const topHeading = useMemo(() => {
		if (roots.length === 0) return { label: "Hierarchy", count: 0 };
		const first = nodesById[roots[0]];
		return { label: first?.type || "Hierarchy", count: roots.length };
	}, [nodesById, roots]);

	// ── Merge nodes helper ─────────────────────────────────────────────────────
	const mergeNodes = useCallback((nodes, level = 0, parentId = null) => {
		setNodesById((prev) => {
			const next = { ...prev };
			nodes.forEach((item) => {
				const itemType = `${item?.type || ""}`.toLowerCase();
				const isDevice =
					item?.isDevice === true || itemType.includes("device") || itemType.includes("switch");
				next[item._id] = {
					...item,
					_id: item._id,
					parent_id: parentId,
					isDevice,
					canLoadDevices: true,
					leaf: isDevice ? true : !hasChildrenByType(item),
					expanded: next[item._id]?.expanded || false,
					childrenLoaded: next[item._id]?.childrenLoaded || false,
					level,
				};
			});
			return next;
		});
	}, []);

	// ── Fetch top hierarchy ────────────────────────────────────────────────────
	const fetchTopHierarchy = useCallback(async () => {
		setLoadingTop(true);
		try {
			const result = await getHierarchyDetails(null, module == "statistics");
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

	// ── Fetch children ─────────────────────────────────────────────────────────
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

	// ── getLeafIds ─────────────────────────────────────────────────────────────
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
				if (node.leaf) result.push(currentId);
				else queue.push(...(childrenById[currentId] || []));
			}
			return result;
		},
		[childrenById, nodesById],
	);

	// ── Toggle expand ──────────────────────────────────────────────────────────
	const toggleExpand = useCallback(
		(nodeId) => {
			const node = nodesById[nodeId];
			if (!node || node.leaf) return;
			if (!node.childrenLoaded) {
				setNodesById((prev) => ({ ...prev, [nodeId]: { ...prev[nodeId], expanded: true } }));
				fetchChildren(nodeId);
				return;
			}
			setNodesById((prev) => ({
				...prev,
				[nodeId]: { ...prev[nodeId], expanded: !prev[nodeId].expanded },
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
				if (checked) next.add(nodeId);
				else {
					next.delete(nodeId);
					if (isTrackedRecursiveDevice(nodeId)) setRecursiveSelectionEdited(true);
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
				toastShow("there is no hierarchy or device please select with another one");
				return;
			}

			mergeNodes(recursiveDevices, (node.level || 0) + 1, nodeId);
			setSelectedIds((prev) => {
				const next = new Set(prev);
				recursiveDevices.forEach((d) => next.add(d._id));
				return next;
			});
			setSelectedHierarchyIds((prev) => {
				const n = new Set(prev);
				n.add(nodeId);
				return n;
			});
			setRecursiveSelectionByLocation((prev) => ({
				...prev,
				[nodeId]: recursiveDevices.map((d) => d._id),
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
				const n = new Set(prev);
				n.delete(nodeId);
				return n;
			});
			setRecursiveSelectionByLocation((prev) => {
				const next = { ...prev };
				delete next[nodeId];
				if (Object.keys(next).length === 0) setRecursiveSelectionEdited(false);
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
		const affectedLeafIds = selectedDevicesFromNode.map((d) => d._id).filter(Boolean);
		if (checked && affectedLeafIds.length === 0) {
			toastShow("there is no hierarchy or device please select with another one");
			return;
		}
		setSelectedIds((prev) => {
			const next = new Set(prev);
			affectedLeafIds.forEach((id) => {
				if (checked) next.add(id);
				else next.delete(id);
			});
			return next;
		});
	};

	// ── Selection state ────────────────────────────────────────────────────────
	const getSelectionState = useCallback(
		(nodeId) => {
			const node = nodesById[nodeId];
			if (!node) return { checked: false, indeterminate: false };
			if (node.leaf) return { checked: selectedIds.has(nodeId), indeterminate: false };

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

	// ── Selected devices array ─────────────────────────────────────────────────
	const selectedDevices = useMemo(
		() =>
			Array.from(selectedIds)
				.map((id) => {
					const node = nodesById[id];
					if (!node || !node.isDevice) return null;
					return { ...node, breadcrumb: node.breadcrumb || getBreadcrumb(id, nodesById) };
				})
				.filter(Boolean),
		[nodesById, selectedIds],
	);

	const removeSelectedDevice = (device) => {
		const isTracked = Object.values(recursiveSelectionByLocation).some((ids) =>
			ids.includes(device._id),
		);
		if (isTracked) setRecursiveSelectionEdited(true);
		setSelectedIds((prev) => {
			const n = new Set(prev);
			n.delete(device._id);
			return n;
		});
	};

	const resetSelectedDevices = useCallback(() => {
		setSelectedIds(new Set());
		setSelectedHierarchyIds(new Set());
		setDeselectedHierarchyIds(new Set());
		setRecursiveSelectionByLocation({});
		setRecursiveSelectionEdited(false);
	}, []);

	// ── Build location/device payload (shared logic) ──────────────────────────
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
				setShareLocked(true);
				toastShowONOFF("Share access updated successfully", () => {
					setUsers("");
					setUserNameTouched(false);
					resetSelectedDevices();
				});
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
				console.warn(error);
				toastShow(error?.message || "Unable to share access. Please try again.");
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

	// ── Share handler (non-statistics) ────────────────────────────────────────
	const shareSelectedDevices = async (data, overrideUserName) => {
		if (sharing || shareLocked) return;

		const rawUser = typeof overrideUserName === "string" ? overrideUserName : users;
		let targetUser = "";
		if (module !== "statistics") {
			setUserNameTouched(true);
			const validation = validateUserName(rawUser);
			if (!validation.ok) {
				toastWarning(validation.message);
				return;
			}
			targetUser = validation.value;
		}
		if (selectedDevices.length === 0) {
			toastShow("Select at least one device");
			return;
		}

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

		const checkedLocationIds = Array.from(selectedHierarchyIds).filter(
			(nodeId) => nodesById[nodeId] && !nodesById[nodeId].isDevice,
		);
		const topLevelLocationIds = checkedLocationIds.filter(
			(locationId) =>
				!checkedLocationIds.some(
					(otherId) => otherId !== locationId && isDescendantOf(locationId, otherId),
				),
		);

		const recursiveLocationIds = topLevelLocationIds
			.filter((locationId) => recursiveSelectionByLocation[locationId])
			.map((locationId) => ({ location_id: locationId, role: selectedRole }));

		const isRecursivePayload = recursiveLocationIds.length > 0 && !recursiveSelectionEdited;

		const devicesFromRecursive = new Set();
		if (isRecursivePayload) {
			topLevelLocationIds.forEach((locationId) => {
				(recursiveSelectionByLocation[locationId] || []).forEach((deviceId) =>
					devicesFromRecursive.add(deviceId),
				);
			});
		}

		const selectedDevicesByLocation = selectedDevices.reduce((acc, device) => {
			if (devicesFromRecursive.has(device._id)) return acc;
			const locationId = device.parent_id;
			if (!locationId) return acc;
			if (!acc[locationId]) acc[locationId] = [];
			acc[locationId].push(device._id);
			return acc;
		}, {});

		const individualDeviceIds = Object.keys(selectedDevicesByLocation).map((location_id) => ({
			location_id,
			devices: selectedDevicesByLocation[location_id].map((device_id) => ({
				device_id,
				role: selectedRole,
			})),
		}));

		const hasAnySelection =
			(isRecursivePayload && recursiveLocationIds.length > 0) || individualDeviceIds.length > 0;

		if (!hasAnySelection) {
			toastShow("Select at least one device or hierarchy");
			return;
		}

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
	shareSelectedDevicesRef.current = shareSelectedDevices;

	// ── Statistics download handler ────────────────────────────────────────────
	const handleStatisticsDownload = useCallback(
		async (formData) => {
			if (selectedDevices.length === 0) {
				toastShow("Select at least one device");
				return;
			}
			if (downloading) return;

			setDownloading(true);
			try {
				const { location_ids, device_ids } = buildLocationAndDeviceIds();
				console.log("location_ids", location_ids);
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

				saveConsole("Export statistics payload", JSON.stringify(payload));
				const filename = await getExportFile(payload);
				if (!filename) throw new Error("No filename returned from server");

				const safeFileName = filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`;
				const downloadUrl = `${APP_CONFIG.BASEURL1}/download-export-statistics/${safeFileName}`;

				await downloadFileRN(downloadUrl, safeFileName);
				toastShow("File downloaded successfully");

				onSubmit?.();
			} catch (error) {
				saveConsole("Export statistics download error", error);
				// toastError("Download failed, please try again");
			} finally {
				setDownloading(false);
			}
		},
		[buildLocationAndDeviceIds, downloading, onSubmit, selectedDevices],
	);

	// ── Render node ────────────────────────────────────────────────────────────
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
				<View
					{...elementProps("ShareUserWorkspace_Container")}
					key={nodeId}
					style={styles.nodeWrapper}
				>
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

	const isStatistics = module === "statistics";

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
				{/* ── Left: Hierarchy Tree ── */}
				<View
					style={[
						styles.treePanel,
						isXl && styles.treePanelXl,
						!isXl && { marginBottom: treePanelMarginBottom },
						{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 },
					]}
				>
					<View style={[styles.treeHeader, { borderBottomColor: theme.colors.divider1 }]}>
						<Text style={[styles.treeTitle, { color: theme.colors.textPrimary }]}>
							Hierarchy Tree
						</Text>
					</View>

					<ScrollView
						style={styles.treeScroll}
						contentContainerStyle={styles.treeScrollContent}
						showsVerticalScrollIndicator={false}
						removeClippedSubviews={false}
					>
						{/* Section badge */}
						<View style={styles.sectionDivider}>
							<View style={[styles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
							<View style={[styles.sectionBadge, { backgroundColor: "#FFF5E3" }]}>
								<Text style={[styles.sectionBadgeText, { color: theme.colors.primaryBrand }]}>
									{topHeading.label}
								</Text>
								<View style={styles.dotContainer}>
									<View style={[styles.dotCircle, { backgroundColor: theme.colors.primaryBrand }]} />
								</View>
								<Text style={[styles.sectionBadgeText, { color: theme.colors.primaryBrand }]}>
									{topHeading.count}
								</Text>
							</View>
							<View style={[styles.dividerLine, { backgroundColor: theme.colors.divider1 }]} />
						</View>

						{loadingTop ? (
							<Text style={styles.loadingText}>Loading hierarchy...</Text>
						) : (
							roots.map((rootId) => renderNode(rootId))
						)}
					</ScrollView>

					{/* Mobile footer — Viewdevices handles both share and statistics */}
					<Viewdevices
						selectedDevices={selectedDevices}
						selectedHierarchyCount={selectedHierarchyIds.size}
						onRemove={removeSelectedDevice}
						onResetSelection={resetSelectedDevices}
						users={users}
						onUsersChange={handleUsersChange}
						userNameError={userNameError}
						selectedRole={selectedRole}
						onRoleChange={setSelectedRole}
						permissionOptions={permissionOptions}
						onShare={shareSelectedDevices}
						sharing={sharing}
						shareLocked={shareLocked}
						onCancel={handleCloseSharePanel}
						onPanelClosed={() => setShareLocked(false)}
						module={module}
						// QR-specific
						showQRCode={showQRCode}
						setShowQRCode={setShowQRCode}
						onGenerateQR={handleGenerateQR}
						// Statistics-specific
						downloadTabs={downloadTabs}
						onDownload={handleStatisticsDownload}
						downloading={downloading}
						deviceTimeZone={deviceTimeZone}
					/>
				</View>

				{/* ── Right: Panel (xl only) ── */}
				{isXl && ( // need to check with the large screen
					<View style={styles.sidePanelXl}>
						{isStatistics ? (
							<ExportStatisticsPanel
								selectedDevices={selectedDevices}
								onRemove={removeSelectedDevice}
								onDownload={handleStatisticsDownload}
								downloading={downloading}
								onCancel={onCancel}
								downloadTabs={downloadTabs}
								deviceTimeZone={deviceTimeZone}
							/>
						) : (
							<SelectedDevicesPanel
								selectedDevices={selectedDevices}
								onRemove={removeSelectedDevice}
								users={users}
								onUsersChange={handleUsersChange}
								userNameError={userNameError}
								selectedRole={selectedRole}
								onRoleChange={setSelectedRole}
								permissionOptions={permissionOptions}
								onShare={shareSelectedDevices}
								sharing={sharing}
								shareLocked={shareLocked}
								onCancel={handleCloseSharePanel}
								module={module}
								// QR-specific
								showQRCode={showQRCode}
								setShowQRCode={setShowQRCode}
								onGenerateQR={handleGenerateQR}
							/>
						)}
					</View>
				)}
			</Animated.View>

			<ConfirmationModal
				visible={showForceShareConfirm}
				onConfirm={handleForceShareConfirm}
				onCancel={handleForceShareCancel}
				theme={theme}
				title="Higher access already exists"
				message="Child locations have higher access. Do you want to override and force share?"
				button1="OK"
				button2="Cancel"
			/>
		</View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	outerContainer: {
		flex: 1,
		paddingHorizontal: MOBILE_SCREEN_PADDING,
		paddingBottom: 2,
	},
	animatedWrapper: {
		flex: 1,
		gap: 16,
	},
	rowLayout: { flexDirection: "row", alignItems: "flex-start" },
	columnLayout: { flexDirection: "column" },
	treePanel: {
		flex: 1,
		borderRadius: BORDER_RADIUS.md,
		// borderWidth: 1,
		// borderColor: "#E7E5E4",
		// backgroundColor: "#FFFFFF",
		padding: 16,
		minHeight: "95%",
		marginTop: MARGIN,
	},
	treePanelXl: { flex: 1 },
	treeHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		borderBottomWidth: 1,
		// borderBottomColor: "#E7E5E4",
		paddingBottom: 12,
		gap: 12,
	},
	treeTitle: {
		fontSize: 22,
		fontWeight: "600",
		// color: "#292524",
		letterSpacing: -0.2,
	},
	treeScroll: { marginTop: 16, flex: 1 },
	treeScrollContent: { paddingBottom: 8 },
	sectionDivider: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 8,
		gap: 8,
	},
	dividerLine: { flex: 1, height: 1 },
	sectionBadge: {
		flexDirection: "row",
		alignItems: "center",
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
	loadingText: { fontSize: 14, color: "#78716C" },
	nodeWrapper: { marginTop: 8 },
	sidePanelXl: { width: 420 },
	dotContainer: {
		width: 14,
		alignItems: "center",
		justifyContent: "center",
	},
	dotCircle: {
		width: 3,
		height: 3,
		borderRadius: 2,
	},
});
