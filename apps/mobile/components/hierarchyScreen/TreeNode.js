import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { useTheme } from "@innomate/theme";
import SectionLabel from "./SectionLabel";
import DeviceNode from "./DeviceNodeComponent";
import BottomSheet from "./BottomSheet";
import DetailContent from "./DetailContent";
import DeviceDetailContent from "./DeviceDetailContent";
import { getAllDescendantIds } from "@packages/shared/src/hierarchy/src/domain/hierarchyDomain";
import { apiService, ArrowIcon, elementProps } from "@packages/shared";
import OpenIcon from "@packages/shared/src/commonAssets/icons/OpenIcon";
import CreateHierarchy from "./CreateHierarchy";
import ChildSkeleton from "../skeleton/hierarchyModule/ChildSkeleton";

function getAllDescendantsByParentId(nodeMap, nodeId) {
	const result = [];
	nodeMap.forEach((node, id) => {
		if (node.parent_id === nodeId) {
			result.push(id);
			result.push(...getAllDescendantsByParentId(nodeMap, id));
		}
	});
	return result;
}

const CheckboxIcon = ({ checked, indeterminate, color }) => (
	<View
		style={[
			styles.checkbox,
			{ borderColor: color, backgroundColor: checked ? color : "transparent" },
		]}
	>
		{indeterminate && <View style={[styles.checkboxDash, { backgroundColor: color }]} />}
		{checked && <Text style={styles.checkmark}>✓</Text>}
	</View>
);

const TreeNode = ({
	nodeId,
	depth = 0,
	nodeMap,
	childMap,
	selectedId,
	selectedDevice,
	ancestorIds,
	onSelect,
	onToggle,
	onInfoClick,
	checkedIds,
	onCheck,
	deviceCheckedIds,
	onDeviceCheck,
	onDeviceSelect,
	onStoreDevices,
	deviceListeners,
	onRefreshAfterCreate,
	levelHierarchy,
	roomTypes,
	removeNode,
	updateNode,
	openAddPopup,
	onUpdateDevice,
	onRefreshDevice,
	deviceVersion,
	onNavigate,
}) => {
	const { theme } = useTheme();
	const [deviceList, setDeviceList] = useState(null);
	const [deviceLoading, setDeviceLoading] = useState(false);
	const [sheetVisible, setSheetVisible] = useState(false);
	const [sheetNode, setSheetNode] = useState(null);
	const [sheetMode, setSheetMode] = useState("detail");
	const [sheetDevice, setSheetDevice] = useState(null);
	const [createContext, setCreateContext] = useState(null);
	const [pressed, setPressed] = useState(false);
	const node = nodeMap.get(nodeId);

	useEffect(() => {
		if (!deviceListeners) return;
		deviceListeners.current[nodeId] = (devices) => {
			setDeviceList([...devices]);
			onStoreDevices?.(nodeId, devices);
		};
		return () => {
			if (deviceListeners.current) delete deviceListeners.current[nodeId];
		};
	}, [nodeId, deviceListeners]);

	useEffect(() => {
		if (node?.fetchedDevices?.length > 0) {
			setDeviceList([...node.fetchedDevices]);
		}
	}, [node?.fetchedDevices]);
	const handleNavigateFromSheet = (id) => {
		setSheetVisible(false);
		setSheetNode(null);
		setSheetDevice(null);
		setSheetMode("detail");
		onSelect?.({ _id: id }); // ← updates selectedId in ManageHierarchy
		onNavigate?.(id); // ← expands ancestors + sets panel to tree
	};
	useEffect(() => {
		if (sheetNode && nodeMap.get(sheetNode._id)) {
			setSheetNode(nodeMap.get(sheetNode._id));
		}
	}, [nodeMap]);
	if (!node) return null;

	const hasChildrenCount = (node.children_count ?? 0) > 0;
	const hasTotalDevices = (node.total_device_count ?? 0) > 0;
	const isExpandable = hasChildrenCount || hasTotalDevices;
	const isSelected = nodeId === selectedId;
	const isAncestor = ancestorIds.has(nodeId);
	const childIds = childMap[nodeId] ?? [];
	const firstChildType = childIds.length > 0 ? nodeMap.get(childIds[0])?.type : null;

	const isChecked = checkedIds ? checkedIds.has(nodeId) : false;
	const allDescendants = checkedIds
		? [
				...new Set([
					...getAllDescendantIds(nodeId, nodeMap, childMap),
					...getAllDescendantsByParentId(nodeMap, nodeId),
				]),
		  ]
		: [];
	const checkedDescendants = allDescendants.filter((id) => checkedIds?.has(id));
	const isIndeterminate = !isChecked && checkedDescendants.length > 0;

	const initials = node.name
		?.split(" ")
		.map((w) => w[0])
		.join("")
		.slice(0, 2)
		.toUpperCase();

	const fetchDevices = async () => {
		if (deviceLoading) return;
		if (!hasTotalDevices || (node?.total_device_count ?? 0) === 0) return;
		const cached = node?.fetchedDevices;
		if (cached?.length > 0) {
			setDeviceList(cached);
			return;
		}
		if (deviceList !== null) return;
		setDeviceLoading(true);
		try {
			const response = await apiService({
				method: "post",
				url: `devices/listOfDevice?location_id=${nodeId}`,
				data: "",
			});
			if (response?.status >= 200 && response?.status <= 299) {
				const data = response?.data?.associative_devices;
				const devices = Array.isArray(data)
					? data
					: Array.isArray(data?.devices)
					? data.devices
					: Array.isArray(data?.data)
					? data.data
					: [];
				setDeviceList(devices);
				onStoreDevices?.(nodeId, devices);
			}
		} catch {
			setDeviceList([]);
		} finally {
			setDeviceLoading(false);
		}
	};

	const handleToggle = () => {
		if (!isExpandable) return;
		onToggle(nodeId);
		if (!hasTotalDevices || (node?.total_device_count ?? 0) === 0) return;

		const cached = node?.fetchedDevices;
		if (cached && Array.isArray(cached) && cached.length > 0) {
			setDeviceList(cached);
		} else if (deviceList === null) {
			fetchDevices();
		}
	};

	// ← open info bottom sheet for this node
	const handleOpenInfo = () => {
		setSheetNode(node);
		setSheetDevice(null);
		setSheetMode("detail");
		setSheetVisible(true);
	};

	// ← open device detail bottom sheet
	const handleOpenDeviceInfo = (device) => {
		setSheetDevice(device);
		setSheetNode(null);
		setSheetMode("detail");
		setSheetVisible(true);
	};
	const handleOpenCreate = (parentId, parentDepth) => {
		let ancestorChain = [];
		if (parentId) {
			const chain = [];
			let cur = nodeMap.get(parentId);
			while (cur) {
				chain.unshift({ id: cur._id ?? cur.id, name: cur.name, type: cur.type });
				cur = cur.parent_id ? nodeMap.get(cur.parent_id) : null;
			}
			ancestorChain = chain;
		}
		setCreateContext({ parentId, parentDepth, ancestorChain });
		setSheetMode("create"); // ← switch mode, keep sheet open
	};
	const handleCreateCancel = () => {
		setSheetMode("detail"); // ← go back to detail
		setCreateContext(null);
	};
	const handleCreateSuccess = () => {
		setSheetMode("detail");
		setCreateContext(null);
		setSheetVisible(false); // ← close sheet so tree is visible
		onRefreshAfterCreate?.(createContext?.parentId ?? null);
	};
	const rowBg = isSelected
		? theme.colors.primaryActive
		: isAncestor || pressed
		? theme.colors.primaryHover
		: "transparent";
	const avatarBg = isSelected
		? theme.colors.primaryBrand
		: pressed
		? theme.colors.primaryActive
		: theme.colors.primaryHover;

	const avatarTextColor = isSelected ? theme.colors.textButton : theme.colors.textSecondary;

	const nameColor = isSelected
		? theme.colors.primaryBrand // selected: primary color
		: isAncestor
		? theme.colors.primaryBrand // ancestor: also primary but row bg differs
		: theme.colors.text;

	const iconColor = isSelected ? theme.colors.primaryBrand : theme.colors.textSecondary;

	const getNodeBreadcrumb = (nId) => {
		const parentOf = {};
		for (const [pid, cids] of Object.entries(childMap)) {
			for (const cid of cids) parentOf[cid] = pid;
		}
		const path = [];
		let cur = nId;
		while (cur) {
			const n = nodeMap.get(cur);
			if (n) path.unshift({ id: cur, name: n.name });
			cur = parentOf[cur];
		}
		return path;
	};

	const sheetBreadcrumb = sheetNode ? getNodeBreadcrumb(sheetNode._id) : [];
	const deviceBreadcrumb = sheetDevice?.locationId
		? getNodeBreadcrumb(sheetDevice.locationId)
		: [];

	const nodeDepth = sheetBreadcrumb.length > 0 ? sheetBreadcrumb.length - 1 : 0;

	return (
		<View {...elementProps("TreeNode_Container")} style={{ marginLeft: depth > 0 ? 5 : 0 }}>
			<TouchableOpacity
				{...elementProps("TreeNode_Button1")}
				activeOpacity={1}
				onPress={() => {
					handleToggle();
					onSelect?.(node); // ← add this
				}}
				onPressIn={() => setPressed(true)}
				onPressOut={() => setPressed(false)}
				style={[styles.row, { backgroundColor: rowBg }]}
			>
				{/* Expand toggle */}
				<TouchableOpacity
					{...elementProps("TreeNode_Button2")}
					onPress={() => {
						handleToggle();
						onSelect?.(node); // ← add this
					}}
					style={[styles.toggleBtn, { opacity: isExpandable ? 1 : 0 }]}
					disabled={!isExpandable}
				>
					{node.loading ? (
						<ActivityIndicator size={10} color={theme.colors.primaryBrand} />
					) : (
						<ArrowIcon
							direction={node.expanded ? "down" : "right"}
							color={theme.colors.textSecondary}
							height={10}
						/>
					)}
				</TouchableOpacity>
				{/* Checkbox */}
				{checkedIds && onCheck && (
					<TouchableOpacity
						{...elementProps("TreeNode_Button3")}
						onPress={() => onCheck(nodeId, allDescendants)}
						style={{ marginRight: 6 }}
					>
						<CheckboxIcon
							checked={isChecked}
							indeterminate={isIndeterminate}
							color={theme.colors.primaryBrand}
						/>
					</TouchableOpacity>
				)}
				{/* Avatar */}
				<View style={[styles.avatar, { backgroundColor: avatarBg }]}>
					<Text style={[styles.avatarText, { color: avatarTextColor }]}>{initials}</Text>
				</View>
				<View style={styles.nameBlock}>
					<Text numberOfLines={1} style={[styles.name, { color: nameColor }]}>
						{node.name}
					</Text>

					<View style={styles.typeRow}>
						<Text style={[styles.type, { color: theme.colors.textSecondary }]}>{node.type}</Text>
						<View style={styles.dotContainer}>
							<View style={[styles.dotCircle, { backgroundColor: theme.colors.textSecondary }]} />
						</View>
						<Text style={[styles.type, { color: theme.colors.textSecondary }]}>
							{node.total_device_count ?? 0}{" "}
							{(node.total_device_count ?? 0) > 1 ? "Devices" : "Device"}
						</Text>
					</View>
				</View>

				{/* Open icon */}
				<TouchableOpacity
					{...elementProps("TreeNode_OpenInfo_Button")}
					onPress={handleOpenInfo}
					style={styles.openBtn}
					hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
				>
					<OpenIcon color={iconColor} />
				</TouchableOpacity>
			</TouchableOpacity>

			{/* Children */}
			{hasChildrenCount && node.expanded && (
				<View style={[styles.childrenWrapper, { borderLeftColor: theme.colors.divider1 }]}>
					{node.loading ? (
						<ChildSkeleton shimmerColor={theme.colors.shimmer ?? "#E0E0E0"} />
					) : (
						<>
							{firstChildType && <SectionLabel type={firstChildType} count={childIds.length} />}
							{childIds.map((cid) => (
								<TreeNode
									key={cid}
									nodeId={cid}
									depth={depth + 1}
									nodeMap={nodeMap}
									childMap={childMap}
									ancestorIds={ancestorIds}
									selectedId={selectedId}
									selectedDevice={selectedDevice}
									onSelect={onSelect}
									onToggle={onToggle}
									onInfoClick={onInfoClick}
									checkedIds={checkedIds}
									onCheck={onCheck}
									deviceCheckedIds={deviceCheckedIds}
									onDeviceCheck={onDeviceCheck}
									onDeviceSelect={onDeviceSelect}
									onStoreDevices={onStoreDevices}
									deviceListeners={deviceListeners}
									levelHierarchy={levelHierarchy}
									roomTypes={roomTypes}
									removeNode={removeNode}
									updateNode={updateNode}
									openAddPopup={openAddPopup}
									onUpdateDevice={onUpdateDevice}
									onRefreshDevice={onRefreshDevice}
									deviceVersion={deviceVersion}
									onNavigate={onNavigate}
									onRefreshAfterCreate={onRefreshAfterCreate}
								/>
							))}
						</>
					)}
				</View>
			)}

			{/* Devices */}
			{hasTotalDevices && node.expanded && (deviceList?.length ?? 0) > 0 && (
				<View style={[styles.childrenWrapper, { borderLeftColor: theme.colors.divider1 }]}>
					<SectionLabel type="Device" count={node.total_device_count} />
					{deviceLoading ? (
						<ChildSkeleton shimmerColor={theme.colors.shimmer ?? "#E0E0E0"} />
					) : (
						deviceList.map((device, i) => {
							const deviceId = device._id ?? device.device_Id;
							const isDeviceSelected =
								selectedDevice != null &&
								(selectedDevice._id === deviceId || selectedDevice.device_Id === deviceId);
							return (
								<DeviceNode
									key={deviceId ?? i}
									device={device}
									parentName={node.name}
									theme={theme}
									onSelect={() => {
										onDeviceSelect?.(device, node);
										handleOpenDeviceInfo({ ...device, locationId: node._id, parentName: node.name });
									}}
									isRelocateMode={!!checkedIds}
									isChecked={deviceCheckedIds?.has(deviceId)}
									onCheck={() => onDeviceCheck?.(deviceId, nodeId)}
									isSelected={isDeviceSelected}
								/>
							);
						})
					)}
				</View>
			)}

			{/* ── Bottom Sheet ── */}
			<BottomSheet
				key={
					sheetMode === "create" ? "create" : sheetDevice ? "device" : sheetNode ? "node" : "empty"
				}
				disableKeyboardAvoid={sheetMode === "create" && createContext ? true : false}
				visible={sheetVisible}
				onClose={() => {
					setSheetVisible(false);
					setSheetNode(null);
					setSheetDevice(null);
					setSheetMode("detail");
					setCreateContext(null);
				}}
				fullHeight={sheetMode === "create"} // ← taller for create form
			>
				{sheetMode === "create" && createContext ? (
					<CreateHierarchy
						levelHierarchy={levelHierarchy}
						parentId={createContext.parentId}
						parentDepth={createContext.parentDepth}
						ancestorChain={createContext.ancestorChain ?? []}
						roomTypes={roomTypes}
						onSuccess={handleCreateSuccess}
						onCancel={handleCreateCancel} // ← goes back to detail, not close
					/>
				) : sheetDevice ? (
					<DeviceDetailContent
						key={`${sheetDevice.device_Id ?? sheetDevice._id}-${deviceVersion}`}
						device={sheetDevice}
						breadcrumb={deviceBreadcrumb}
						onUpdateDevice={onUpdateDevice}
						onRefresh={onRefreshDevice}
						onClose={() => setSheetVisible(false)}
						onNavigate={handleNavigateFromSheet}
					/>
				) : sheetNode ? (
					<DetailContent
						key={`${sheetNode._id}-${sheetNode.name}`}
						node={sheetNode}
						breadcrumb={sheetBreadcrumb}
						nodeDepth={nodeDepth}
						levelHierarchy={levelHierarchy}
						roomTypes={roomTypes}
						removeNode={removeNode}
						updateNode={updateNode}
						openAddPopup={handleOpenCreate} // ← triggers mode switch
						childLabel={levelHierarchy[nodeDepth + 1]?.value ?? "Child"}
						onNavigate={handleNavigateFromSheet}
						onClose={() => setSheetVisible(false)}
					/>
				) : null}
			</BottomSheet>
		</View>
	);
};
const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 10,
		paddingVertical: 12,
		borderRadius: 36,
		marginBottom: 2,
	},
	toggleBtn: {
		width: 20,
		height: 20,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 4,
	},
	avatar: {
		width: 36,
		height: 36,
		borderRadius: 18,
		alignItems: "center",
		justifyContent: "center",
		marginRight: 10,
	},
	avatarText: { fontSize: 11, fontWeight: "700" },
	nameBlock: {
		flex: 1,
		flexDirection: "column",
		alignItems: "flex-start",
		justifyContent: "center",
		minWidth: 0,
	},
	name: { fontSize: 13, fontWeight: "600" },
	typeRow: {
		flexDirection: "row",
		alignItems: "center",
		// marginTop: 1,
		// paddingVertical: 6,
	},
	type: {
		fontSize: 11,
	},
	dotContainer: {
		width: 14,
		alignItems: "center",
		justifyContent: "center",
	},
	dotCircle: {
		width: 4,
		height: 4,
		borderRadius: 2,
	},
	// remove the old dot style entirely
	badge: {
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 999,
		marginLeft: 6,
		marginRight: 4, // ← gap before open icon
	},
	badgeText: { fontSize: 11, fontWeight: "600" },
	openBtn: {
		width: 28,
		height: 28,
		borderRadius: 14,
		alignItems: "center",
		justifyContent: "center",
	},

	childrenWrapper: {
		marginLeft: 20,
		borderLeftWidth: 1,
		paddingLeft: 4,
	},
	checkbox: {
		width: 16,
		height: 16,
		borderRadius: 4,
		borderWidth: 1.5,
		alignItems: "center",
		justifyContent: "center",
	},
	checkboxDash: { width: 8, height: 2, borderRadius: 1 },
	checkmark: { color: "#fff", fontSize: 10, fontWeight: "700" },
});
export default TreeNode;
