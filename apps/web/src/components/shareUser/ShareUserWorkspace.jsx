import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
	apiService,
	collectSelectedDevicesBfs,
	toastError,
	toastSuccess,
	toastWarning,
} from "@packages/shared";
import { SUB_URL } from "../../constant";
import TreeNodeRow from "./TreeNodeRow";
import SelectedDevicesPanel from "./SelectedDevicesPanel";
import {
	getBreadcrumb,
	hasChildrenByType,
	normalizeDeviceList,
	normalizeSubHierarchy,
	normalizeTopHierarchy,
} from "./shareUserUtils";
import { useTheme } from "@innomate/theme";

const permissionDefaults = [
	{ role_id: "3", role_name: "View Only", descrp: "Can view building status and telemetry." },
	{
		role_id: "2",
		role_name: "Partial Access",
		descrp: "Can toggle switches and control devices.",
	},
	{ role_id: "1", role_name: "Full Access", descrp: "Can manage hierarchy and devices." },
];

export default function ShareUserWorkspace({
	permissionOptions = permissionDefaults,
	onCancel = () => {},
}) {
	const [roots, setRoots] = useState([]);
	const [nodesById, setNodesById] = useState({});
	const [childrenById, setChildrenById] = useState({});
	const [selectedIds, setSelectedIds] = useState(() => new Set());
	const [users, setUsers] = useState("");
	const [selectedRole, setSelectedRole] = useState(permissionOptions[1]?.role_id || "2");
	const [loadingTop, setLoadingTop] = useState(false);
	const [subLoadingId, setSubLoadingId] = useState("");
	const [sharing, setSharing] = useState(false);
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
			const response = await apiService({ method: "get", url: SUB_URL.TOP_HIERARCHY, data: "" });
			const topData = normalizeTopHierarchy(response?.data);
			console.log("Fetched top hierarchy:", topData);
			setRoots(topData.map((item) => item._id));
			mergeNodes(topData, 0, null);
		} catch (error) {
			console.error(error);
			toastError("Unable to load hierarchy");
		} finally {
			setLoadingTop(false);
		}
	}, [mergeNodes]);

	useEffect(() => {
		fetchTopHierarchy();
	}, [fetchTopHierarchy]);

	const fetchChildren = useCallback(
		// Replace with actual shared user ID if needed
		async (nodeId) => {
			const node = nodesById[nodeId];
			if (!node || node.leaf || node.childrenLoaded) {
				return (childrenById[nodeId] || []).map((id) => nodesById[id]).filter(Boolean);
			}

			setSubLoadingId(nodeId);
			try {
				const [hierarchyResult, devicesResult] = await Promise.allSettled([
					apiService({
						method: "get",
						url: `${SUB_URL.SUB_HIERARCHY}?hierarchy_id=${nodeId}`,
						data: "",
					}),
					apiService({
						method: "get",
						url: `${SUB_URL.GET_LIST_OF_DEVICES}?location_id=${nodeId}&shared_user_id=${null}&is_recursive=${false}&page=${1}&limit=${10}`,
						data: "",
					}),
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
				);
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
				console.error(error);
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
			const queue = [...(childrenById[nodeId] || [])];
			while (queue.length > 0) {
				const currentId = queue.shift();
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

		const selectedDevicesFromNode = await collectSelectedDevicesBfs({
			rootId: nodeId,
			nodesById,
			childrenById,
			fetchChildren,
			canTraverse: (child) => !child?.leaf && hasChildrenByType(child),
		});
		const affectedLeafIds = selectedDevicesFromNode.map((device) => device._id).filter(Boolean);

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
			const leaves = getLeafIds(nodeId);
			if (leaves.length === 0) return { checked: false, indeterminate: false };
			const selectedCount = leaves.filter((id) => selectedIds.has(id)).length;
			return {
				checked: selectedCount === leaves.length,
				indeterminate: selectedCount > 0 && selectedCount < leaves.length,
			};
		},
		[getLeafIds, nodesById, selectedIds],
	);

	const selectedDevices = useMemo(
		() =>
			Array.from(selectedIds)
				.map((id) => {
					const node = nodesById[id];
					if (!node || !node.isDevice) return null;
					return {
						...node,
						breadcrumb: getBreadcrumb(id, nodesById),
					};
				})
				.filter(Boolean),
		[nodesById, selectedIds],
	);

	const removeSelectedDevice = (device) => {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			next.delete(device._id);
			return next;
		});
	};

	const shareSelectedDevices = async () => {
		if (!users.trim()) {
			toastWarning("Add a user to share with");
			return;
		}
		if (selectedDevices.length === 0) {
			toastWarning("Select at least one device");
			return;
		}

		const isDescendantOf = (nodeId, ancestorId) => {
			let currentId = nodesById[nodeId]?.parent_id;
			while (currentId) {
				if (currentId === ancestorId) return true;
				currentId = nodesById[currentId]?.parent_id;
			}
			return false;
		};

		const checkedLocationIds = Object.values(nodesById)
			.filter((node) => node && !node.isDevice && getSelectionState(node._id).checked)
			.map((node) => node._id);

		// Keep highest selected locations only (avoid sending both apartment and its inner home ids).
		const location_ids = checkedLocationIds.filter(
			(locationId) =>
				!checkedLocationIds.some(
					(otherId) => otherId !== locationId && isDescendantOf(locationId, otherId),
				),
		);

		const selectedLocationSet = new Set(location_ids);
		const partialDevices = selectedDevices.filter(
			(device) =>
				!Array.from(selectedLocationSet).some(
					(locationId) => locationId === device.parent_id || isDescendantOf(device._id, locationId),
				),
		);

		const devicesByLocation = partialDevices.reduce((acc, device) => {
			const locationId = device.parent_id;
			if (!locationId) return acc;
			if (!acc[locationId]) acc[locationId] = [];
			acc[locationId].push(device._id);
			return acc;
		}, {});

		const device_ids = Object.keys(devicesByLocation).map((location_id) => ({
			location_id,
			device_ids: devicesByLocation[location_id],
		}));

		// setSharing(true);
		const payload = {
			method: "post",
			url: SUB_URL.POST_SHARE,
			data: {
				to_user: users.trim(),
				location_ids,
				device_ids,
				role: selectedRole,
				force_flag: true,
				is_recursive: true,
				type: "smart_panel",
			},
		};
		console.log("Payload for sharing:", payload);

		try {
			await apiService({
				method: "post",
				url: SUB_URL.POST_SHARE,
				data: {
					to_user: users.trim(),
					location_ids,
					device_ids,
					role: selectedRole,
					force_flag: true,
					is_recursive: true,
					type: "smart_panel",
				},
			});
			toastSuccess("Share access updated successfully");
			setUsers("");
			setSelectedIds(new Set());
		} catch (error) {
			console.error(error);
			toastError("Failed to share selected devices");
		} finally {
			setSharing(false);
		}
	};

	const renderNode = useCallback(
		(nodeId) => {
			const node = nodesById[nodeId];
			if (!node) return null;

			const childIds = childrenById[nodeId] || [];
			const childRenderers = childIds
				.map((childId) => {
					const childNode = nodesById[childId];
					if (!childNode) return null;
					return {
						id: childId,
						type: childNode.type,
						isDevice: Boolean(childNode.isDevice),
						render: () => renderNode(childId),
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
				<div key={nodeId} className="mt-2">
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
		<div className="px-4 pb-6 h-[calc(100vh-84px)] overflow-y-auto">
			<motion.div
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.35 }}
				className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-4 min-h-full"
			>
				<div className="rounded-3xl border border-stone-200 bg-white p-4 min-h-[68vh]">
					<div className="flex items-center justify-between gap-3 flex-wrap border-b border-stone-200 pb-3">
						<div>
							<h2 className="text-2xl font-semibold text-stone-800">Hierarchy Tree</h2>
						</div>
						{/* <div className="rounded-full bg-amber-100 text-amber-700 px-3 py-1 text-xs font-semibold">
							{selectedDevices.length} Devices Selected
						</div> */}
					</div>

					<div className="mt-4 rounded-2xl  h-[calc(100vh-260px)] overflow-y-auto ">
						<div className="pb-2">
							<div className="flex items-center gap-2">
								<div className="h-px flex-1 bg-stone-200" />
								<div
									style={{
										color: theme.colors.primaryBrand,
										backgroundColor: "#FFF5E3",
									}}
									className="px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide"
								>
									{topHeading.label} * {topHeading.count}
								</div>
								<div className="h-px flex-1 bg-stone-200" />
							</div>
						</div>
						{loadingTop ? (
							<div className="text-sm text-stone-500">Loading hierarchy...</div>
						) : (
							roots.map((rootId) => renderNode(rootId))
						)}
					</div>
				</div>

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
			</motion.div>
		</div>
	);
}
