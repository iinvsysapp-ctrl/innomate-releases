import React, { useState, useEffect, useCallback, useRef } from "react";
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Text, Modal } from "react-native";
import { useTheme } from "@innomate/theme";
import {
	apiService,
	getBreadcrumb_withoutArrow,
	getRoomTypes,
	KebabMenuIcon,
	useHierarchy,
	elementProps,
	log,
	NetworkErrorScreen,
} from "@packages/shared";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import TreePanel from "../components/hierarchyScreen/TreePanel";
import HeaderComponent from "../components/header_component";
import { useSelector } from "react-redux";
import ButtonComponent from "../components/btn_Component";
import { CommonActions } from "@react-navigation/native";
export default function ManageHierarchy(props) {
	const { theme } = useTheme();
	const navigation = useNavigation();
	const { hierarchy, getDescendantHierarchy, getHierarchyLevels, removeNode } = useHierarchy();
	const userId = useSelector((state) => state.user_state.user_id);
	const auth = props?.route?.params?.auth || false;

	const [nodeMap, setNodeMap] = useState(new Map());
	const [childMap, setChildMap] = useState({});
	const [rootIds, setRootIds] = useState([]);
	const [rootLoading, setRootLoading] = useState(true);
	const [selectedId, setSelectedId] = useState(null);
	const [levelHierarchy, setLevelHierarchy] = useState([]);
	const [addContext, setAddContext] = useState(null);
	const [panel, setPanel] = useState("tree");
	const [roomTypes, setRoomTypes] = useState([]);
	const [selectedDevice, setSelectedDevice] = useState(null);
	const [deviceVersion, setDeviceVersion] = useState(0);
	const [checkedIds, setCheckedIds] = useState(new Set());
	const [deviceCheckedIds, setDeviceCheckedIds] = useState(new Set());
	const [relocateMode, setRelocateMode] = useState(false);
	const [hasChanges, setHasChanges] = useState(false);
	const [error, setError] = useState(null);

	const deviceListeners = useRef({});
	const loadingRef = useRef(false);
	const hierarchyApiRef = useRef({
		getHierarchyLevels,
		getDescendantHierarchy,
		getRoomTypes,
	});

	useEffect(() => {
		hierarchyApiRef.current = {
			getHierarchyLevels,
			getDescendantHierarchy,
			getRoomTypes,
		};
	}, [getHierarchyLevels, getDescendantHierarchy, getRoomTypes]);

	// ── Sync hierarchy → nodeMap ──────────────────────────────────────────
	useEffect(() => {
		const nodes = (hierarchy ?? [])
			.filter((n) => n && typeof n === "object" && (n._id || (n.id && typeof n.id === "string")))
			.map((n) => ({ ...n, id: n._id ?? n.id }));

		if (!nodes.length) {
			setNodeMap(new Map());
			setRootIds([]);
			setRootLoading(false);
			return;
		}

		setNodeMap((prev) => {
			const next = new Map(prev);
			nodes.forEach((n) => {
				const existing = next.get(n._id);
				next.set(n._id, {
					expanded: existing?.expanded ?? false,
					loading: existing?.loading ?? false,
					childrenLoaded: existing?.childrenLoaded ?? false,
					fetchedDevices: existing?.fetchedDevices,
					...n,
					children_count: Math.max(existing?.children_count ?? 0, n.children_count ?? 0),
					has_children: existing?.has_children || n.has_children || n.children_count > 0,
				});
			});
			return next;
		});

		setRootIds(nodes.filter((n) => !n.parent_id).map((n) => n._id));
		setRootLoading(false);
	}, [hierarchy]);
	// ── Initial load ──────────────────────────────────────────────────────
	const loadInitial = useCallback(async () => {
		if (loadingRef.current) return;
		loadingRef.current = true;
		setError(null);
		setRootLoading(true);
		try {
			const { getHierarchyLevels, getDescendantHierarchy, getRoomTypes } =
				hierarchyApiRef.current;
			const levelsRes = await getHierarchyLevels();
			if (levelsRes?.data) {
				const normalised = levelsRes.data.map((item) =>
					typeof item === "string" ? { value: item, type: item.toLowerCase() } : item,
				);
				setLevelHierarchy(normalised);
			}
			await getDescendantHierarchy(null);
			try {
				const res = await getRoomTypes(userId);
				const options = (res?.data ?? []).map((item) => ({
					label: item.room_type,
					value: item._id,
					image: item.room_image,
				}));
				setRoomTypes(options);
			} catch {}
		} catch (err) {
			console.warn("Initial load failed", err);
			setError(err instanceof Error ? err : new Error("Network error"));
		} finally {
			loadingRef.current = false;
			setRootLoading(false);
		}
	}, [userId]);
	useFocusEffect(
		useCallback(() => {
			loadInitial();
		}, [loadInitial]),
	);

	const updateNode = useCallback((id, patch) => {
		setNodeMap((prev) => {
			const next = new Map(prev);
			next.set(id, { ...prev.get(id), ...patch });
			return next;
		});
	}, []);

	const handleStoreDevices = useCallback(
		(nodeId, devices) => updateNode(nodeId, { fetchedDevices: devices }),
		[updateNode],
	);

	const handleToggle = useCallback(
		async (id) => {
			const node = nodeMap.get(id);
			if (!node) return;

			// Collapse
			if (node.expanded) {
				updateNode(id, { expanded: false });
				return;
			}

			const hasChildren = (node.children_count ?? 0) > 0;
			const hasDevices = (node.total_device_count ?? 0) > 0;

			// Nothing to load — just expand visually
			if (!hasChildren && !hasDevices) {
				updateNode(id, { expanded: true });
				return;
			}

			// Start loading — covers both children AND device fetches
			updateNode(id, { expanded: true, loading: true });

			try {
				// ── Load children only if children_count > 0 ──────────────────────
				if (hasChildren && !node.childrenLoaded) {
					const res = await getDescendantHierarchy(id);
					const children = Array.isArray(res?.data?.data)
						? res.data.data
						: Array.isArray(res?.data)
						? res.data
						: [];

					setNodeMap((prev) => {
						const next = new Map(prev);
						children.forEach((n) => {
							const existing = next.get(n._id);
							next.set(n._id, {
								expanded: existing?.expanded ?? false,
								loading: false,
								devices: existing?.devices,
								fetchedDevices: existing?.fetchedDevices,
								...n,
								childrenLoaded: existing?.childrenLoaded ?? false,
								children_count: existing?.children_count ?? n.children_count ?? 0,
							});
						});
						const cur = next.get(id);
						next.set(id, {
							...cur,
							loading: false,
							children_count: children.length,
							childrenLoaded: true,
							has_children: true,
							expanded: true,
						});
						return next;
					});

					setChildMap((prev) => ({ ...prev, [id]: children.map((c) => c._id) }));
				}
			} catch (err) {
				log.err("Failed to load descendant hierarchy", err);
				updateNode(id, { expanded: false, loading: false });
				return;
			} finally {
				// Turn off loading regardless of outcome
				updateNode(id, { loading: false });
			}
		},
		[nodeMap, updateNode, getDescendantHierarchy],
	);

	const handleSelect = useCallback((id) => {
		setSelectedId(id);
		setSelectedDevice(null);
		setAddContext(null);
		setDeviceVersion(0);
		setPanel("detail");
	}, []);

	const handleDeviceSelect = useCallback((device, parentNode) => {
		setSelectedDevice({
			...device,
			parentName: parentNode?.name ?? "",
			locationId: parentNode?._id ?? null,
		});
		setAddContext(null);
		setPanel("detail");
	}, []);

	const handleUpdateDevice = useCallback((deviceId, patch) => {
		setSelectedDevice((prev) => {
			if (!prev) return prev;
			const prevId = prev.device_Id ?? prev._id;
			if (prevId === deviceId) return { ...prev, ...patch };
			return prev;
		});
	}, []);

	const handleRefreshDevice = useCallback(async (locationId, deviceId) => {
		try {
			const response = await apiService({
				method: "post",
				url: `devices/listOfDevice?location_id=${locationId}`,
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
				deviceListeners.current[locationId]?.(devices);
				const updated = devices.find((d) => d._id === deviceId || d.device_Id === deviceId);
				setSelectedDevice((prev) =>
					prev
						? {
								...prev,
								...(updated ?? {}),
								locationId: prev.locationId,
								parentName: prev.parentName,
						  }
						: prev,
				);
				setDeviceVersion((v) => v + 1);
			}
		} catch (err) {
			log.err("Failed to refresh device", err);
		}
	}, []);

	const handleRemoveNode = useCallback(
		async (nodeId) => {
			const node = nodeMap.get(nodeId);
			const res = await removeNode(nodeId);
			if (res?.success) {
				setHasChanges(true);
				setNodeMap((prev) => {
					const next = new Map(prev);
					next.delete(nodeId);
					return next;
				});
				if (node?.parent_id) {
					setChildMap((prev) => ({
						...prev,
						[node.parent_id]: (prev[node.parent_id] ?? []).filter((id) => id !== nodeId),
					}));
					const parent = nodeMap.get(node.parent_id);
					if (parent) {
						const newCount = Math.max(0, (parent.children_count ?? 1) - 1);
						updateNode(node.parent_id, { children_count: newCount, has_children: newCount > 0 });
					}
				}
				if (selectedId === nodeId) {
					setSelectedId(null);
					setPanel("tree");
				}
				if (!node?.parent_id) setRootIds((prev) => prev.filter((id) => id !== nodeId));
			}
			return res;
		},
		[nodeMap, removeNode, updateNode, selectedId],
	);

	const handleDeviceCheck = useCallback(
		(deviceId, nodeId) => {
			setDeviceCheckedIds((prev) => {
				const next = new Set(prev);
				if (next.has(deviceId)) {
					next.delete(deviceId);
					const node = nodeMap.get(nodeId);
					const remaining = (node?.fetchedDevices ?? []).filter(
						(d) => (d._id ?? d.device_Id) !== deviceId,
					);
					if (!remaining.some((d) => next.has(d._id ?? d.device_Id))) {
						setCheckedIds((prevC) => {
							const nextC = new Set(prevC);
							nextC.delete(nodeId);
							return nextC;
						});
					}
				} else {
					next.add(deviceId);
					setCheckedIds((prevC) => new Set([...prevC, nodeId]));
				}
				return next;
			});
		},
		[nodeMap],
	);

	const handleBreadcrumbNavigate = useCallback(
		async (id) => {
			setSelectedId(id);
			setSelectedDevice(null);
			setPanel("tree");
			const parentOf = {};
			for (const [pid, cids] of Object.entries(childMap)) {
				for (const cid of cids) parentOf[cid] = pid;
			}
			const chain = [];
			let cur = parentOf[id];
			while (cur) {
				chain.unshift(cur);
				cur = parentOf[cur];
			}
			for (const aid of chain) {
				const n = nodeMap.get(aid);
				if (n && !n.expanded) await handleToggle(aid);
			}
		},
		[childMap, nodeMap, handleToggle],
	);

	const handleCheck = useCallback(
		async (nodeId, allDescendants) => {
			setCheckedIds((prev) => {
				const next = new Set(prev);
				if (next.has(nodeId)) {
					next.delete(nodeId);
					allDescendants.forEach((id) => next.delete(id));
					setDeviceCheckedIds((prevD) => {
						const nextD = new Set(prevD);
						[nodeId, ...allDescendants].forEach((nid) => {
							(nodeMap.get(nid)?.fetchedDevices ?? []).forEach((d) =>
								nextD.delete(d._id ?? d.device_Id),
							);
						});
						return nextD;
					});
				} else {
					next.add(nodeId);
					allDescendants.forEach((id) => next.add(id));
				}
				return next;
			});
		},
		[nodeMap],
	);

	const handleRelocateToggle = useCallback(() => {
		setRelocateMode((prev) => {
			if (prev) {
				setCheckedIds(new Set());
				setDeviceCheckedIds(new Set());
			}
			return !prev;
		});
	}, []);

	const openAddPopup = useCallback(
		(parentId = null, parentDepth = null) => {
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
			setAddContext({ parentId, parentDepth, ancestorChain });
			setPanel("detail");
		},
		[nodeMap],
	);

	const refreshNode = useCallback(
		async (parentId) => {
			if (!parentId) {
				setRootIds([]);
				setRootLoading(true);
				await getDescendantHierarchy(null);
				setHasChanges(true);
				return;
			}
			setChildMap((prev) => {
				const next = { ...prev };
				delete next[parentId];
				return next;
			});
			try {
				const res = await getDescendantHierarchy(parentId);
				const children = Array.isArray(res?.data?.data)
					? res.data.data
					: Array.isArray(res?.data)
					? res.data
					: [];
				setNodeMap((prev) => {
					const next = new Map(prev);
					children.forEach((n) => {
						const existing = next.get(n._id);
						next.set(n._id, {
							expanded: existing?.expanded ?? false,
							loading: false,
							childrenLoaded: false,
							fetchedDevices: existing?.fetchedDevices,
							...n,
						});
					});
					const cur = next.get(parentId);
					if (cur)
						next.set(parentId, {
							...cur,
							expanded: true,
							loading: false,
							childrenLoaded: true,
							has_children: true,
							children_count: children.length,
						});
					return next;
				});
				setChildMap((prev) => ({ ...prev, [parentId]: children.map((c) => c._id) }));
				setHasChanges(true);
			} catch {}
		},
		[getDescendantHierarchy],
	);

	// ── Derived ───────────────────────────────────────────────────────────
	const breadcrumb = selectedId
		? getBreadcrumb_withoutArrow(nodeMap, childMap, selectedId) ?? []
		: [];
	const firstLevelLabel = levelHierarchy[0]?.value ?? "Apartment";
	const ancestorIds = new Set(breadcrumb.slice(0, -1).map((b) => b.id));

	const showContinueButton = rootIds.length === 0 || hasChanges;

	return (
		<SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
			<HeaderComponent
				onPressTrigger={() => {}}
				navigation={navigation}
				showMenu={false}
				toggleMenu={() => {}}
				title="Manage Hierarchy"
				menuItems={
					auth
						? []
						: [
								{
									label: "Manage Setup",
									onPress: () => {
										navigation.navigate("creatHierarchy");
									},
								},
						  ]
				}
				menuIcon={KebabMenuIcon}
				showBack={auth ? false : true}
			/>
			<NetworkErrorScreen error={error} onRetry={loadInitial} theme={theme} loading={rootLoading}>
				<TreePanel
					theme={theme}
					rootLoading={rootLoading}
					rootIds={rootIds}
					firstLevelLabel={firstLevelLabel}
					levelHierarchy={levelHierarchy}
					nodeMap={nodeMap}
					childMap={childMap}
					ancestorIds={ancestorIds}
					selectedId={selectedId}
					selectedDevice={null}
					handleSelect={handleSelect}
					handleToggle={handleToggle}
					openAddPopup={openAddPopup}
					onDeviceSelect={handleDeviceSelect}
					onStoreDevices={handleStoreDevices}
					deviceListeners={deviceListeners}
					refreshNode={refreshNode}
					checkedIds={relocateMode ? checkedIds : null}
					deviceCheckedIds={relocateMode ? deviceCheckedIds : null}
					onCheck={relocateMode ? handleCheck : null}
					onDeviceCheck={relocateMode ? handleDeviceCheck : null}
					relocateMode={relocateMode}
					onRelocateToggle={handleRelocateToggle}
					removeNode={handleRemoveNode}
					updateNode={updateNode}
					roomTypes={roomTypes}
					onUpdateDevice={handleUpdateDevice}
					deviceVersion={deviceVersion}
					onRefreshDevice={() =>
						selectedDevice
							? handleRefreshDevice(
									selectedDevice.locationId,
									selectedDevice.device_Id ?? selectedDevice._id,
							  )
							: undefined
					}
					onNavigate={handleBreadcrumbNavigate}
					auth={auth}
				/>
				{showContinueButton && (
					<View style={{ paddingVertical: 12 }}>
						<ButtonComponent
							{...elementProps("hierarchy_next_btn")}
							disabled={false}
							buttonName={"Continue"}
							onPress={() => {
								if (auth) {
									navigation.dispatch(
										CommonActions.reset({
											index: 0,
											routes: [
												{
													name: "initalScreen",
													state: {
														routes: [
															{
																name: "DashBoard",
																params: { auth: true },
															},
														],
													},
												},
											],
										}),
									);
								} else {
									navigation.goBack();
								}
							}}
							loader={false}
						/>
					</View>
				)}
			</NetworkErrorScreen>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safeArea: { flex: 1 },
	menu: {
		position: "absolute",
		minWidth: 160,
		borderRadius: 14,
		borderWidth: 1,
		overflow: "hidden",
	},
	menuItem: {
		paddingHorizontal: 18,
		paddingVertical: 14,
	},
	menuItemText: {
		fontSize: 14,
		fontWeight: "500",
	},
});
