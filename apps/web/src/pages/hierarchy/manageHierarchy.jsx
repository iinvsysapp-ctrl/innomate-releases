import { useState, useEffect, useCallback, useRef } from "react";
import TreeNode from "../../components/hierarchy/TreeNode";
import ScreenHeader from "../../components/common/ScreenHeader";
import SectionLabel from "../../components/hierarchy/SectionLabel";
import {
	DeviceIcon,
	InfoIcon,
	PlusIcon,
	RelocateIcon,
} from "@packages/shared/src/commonAssets";
import BottomSheet from "../../components/hierarchy/BottomSheet";
import Breadcrumb from "../../components/common/BreadCrumb";
import TreeSkeleton from "../../components/skeleton/hierarchyModule/TreeSkeleton";
import DetailSkeleton from "../../components/skeleton/hierarchyModule/DetailContentSkeleton";
import DetailContent from "../../components/hierarchy/DetailContent";
import SelectionActionBar from "../../components/hierarchy/SelectionActionBar";
import Button from "../../utils/Button";
import useBreakpoint from "../../hooks/useBreakpoint";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import ContextMenu from "../../components/common/ContextMenu";
import {
	apiService,
	getBreadcrumb_withoutArrow,
	getNodeDepth,
	getRoomTypes,
	NetworkErrorScreen,
	toastSuccess,
	useHierarchy,
	elementProps,
} from "@packages/shared";
import NoHierarchyComponent from "../../components/hierarchy/NoHierarchyComponent";
import CreateHierarchy from "../../components/hierarchy/CreateHierarchy";
import { AnimatePresence, motion } from "framer-motion";
import EmptyDetailsStateComponent from "../../components/hierarchy/EmptyDetailsStateComponent";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { useNavigate } from "react-router-dom";
import DeviceDetailContent from "../../components/hierarchy/DeviceDetailContent";
import { useSelector } from "react-redux";
import TransparentButton from "../../utils/TransparentButton";
import { Network } from "lucide-react";

export default function ManageHierarchy() {
	const [nodeMap, setNodeMap] = useState(new Map());
	const [childMap, setChildMap] = useState({});
	const [rootIds, setRootIds] = useState([]);
	const [rootLoading, setRootLoading] = useState(true);
	const [selectedId, setSelectedId] = useState(null);
	const [detailLoading, setDetailLoading] = useState(false);
	const [sheetNodeId, setSheetNodeId] = useState(null);
	const [levelHierarchy, setLevelHierarchy] = useState([]);
	const [checkedIds, setCheckedIds] = useState(new Set());
	const [relocateMode, setRelocateMode] = useState(false);
	const [addContext, setAddContext] = useState(null);
	const [roomTypes, setRoomTypes] = useState([]);
	const [initialised, setInitialised] = useState(false);
	const [selectedDevice, setSelectedDevice] = useState(null);
	const [deviceCheckedIds, setDeviceCheckedIds] = useState(new Set());
	const [deviceVersion, setDeviceVersion] = useState(0);
	const [refreshKey, setRefreshKey] = useState(0);
	const [Error, setError] = useState(false);
	const showSkip = localStorage.getItem("skipSetup") == "true";

	const deviceListeners = useRef({});
	const breakPoint = useBreakpoint();
	const { theme } = useTheme();
	const { hierarchy, getDescendantHierarchy, getHierarchyLevels, removeNode } = useHierarchy();
	const navigate = useNavigate();

	const userId = useSelector((state) => state.user_state.user_id);

	// ── Sync hierarchy store → nodeMap ──────────────────────────────────────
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
					devices: existing?.devices,
					fetchedDevices: existing?.fetchedDevices, // ← preserve
					...n,
					children_count: Math.max(existing?.children_count ?? 0, n.children_count ?? 0),
					has_children: existing?.has_children || n.has_children || n.children_count > 0,
				});
			});
			return next;
		});

		const roots = nodes.filter((n) => !n.parent_id);
		setRootIds(roots.map((n) => n._id));
		setRootLoading(false);
	}, [hierarchy]);

	const updateNode = useCallback((id, patch) => {
		setNodeMap((prev) => {
			const next = new Map(prev);
			next.set(id, { ...prev.get(id), ...patch });
			return next;
		});
	}, []);

	const handleStoreDevices = useCallback(
		(nodeId, devices) => {
			updateNode(nodeId, { fetchedDevices: devices });
		},
		[updateNode],
	);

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
		} catch {}
	}, []);

	const handleRemoveNode = useCallback(
		async (nodeId) => {
			const node = nodeMap.get(nodeId);
			const res = await removeNode(nodeId, () => {
				toastSuccess(`${node?.name} deleted successfully.`);
			});

			if (res?.success) {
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

				if (selectedId === nodeId) setSelectedId(null);
				if (!node?.parent_id) setRootIds((prev) => prev.filter((id) => id !== nodeId));
			}

			return res;
		},
		[nodeMap, removeNode, updateNode, selectedId],
	);

	// ── Initial load ─────────────────────────────────────────────────────────
	const loadInitialData = useCallback(async () => {
		try {
			setRootLoading(true);
			setError(false);

			const levelsRes = await getHierarchyLevels(false);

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
				}));
				setRoomTypes(options);
			} catch (e) {
				// optional: handle room types error
			}
		} catch (err) {
			setError(true);
			setRootLoading(false);
		} finally {
			setInitialised(true);
		}
	}, [userId]);

	useEffect(() => {
		loadInitialData();
	}, [loadInitialData]);

	const handleDeviceCheck = useCallback(
		(deviceId, nodeId) => {
			setDeviceCheckedIds((prev) => {
				const next = new Set(prev);
				if (next.has(deviceId)) {
					next.delete(deviceId);
					const node = nodeMap.get(nodeId);
					const remainingDevices = (node?.fetchedDevices ?? []).filter(
						(d) => (d._id ?? d.device_Id) !== deviceId,
					);
					const anyRemaining = remainingDevices.some((d) => next.has(d._id ?? d.device_Id));
					if (!anyRemaining) {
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
			} catch {
				updateNode(id, { expanded: false, loading: false });
				return;
			} finally {
				// Turn off loading regardless of outcome
				updateNode(id, { loading: false });
			}
		},
		[nodeMap, updateNode, getDescendantHierarchy],
	);

	const refreshNode = useCallback(
		async (parentId) => {
			if (!parentId) {
				await getDescendantHierarchy(null);
				return;
			}

			// ✅ Re-fetch the parent and its children
			try {
				const res = await getDescendantHierarchy(parentId);
				const children = Array.isArray(res?.data?.data)
					? res.data.data
					: Array.isArray(res?.data)
						? res.data
						: [];

				setNodeMap((prev) => {
					const next = new Map(prev);

					// ✅ Update children in nodeMap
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

					// ✅ Update parent's children_count
					const parent = next.get(parentId);
					if (parent) {
						next.set(parentId, {
							...parent,
							children_count: children.length,
							has_children: children.length > 0,
							childrenLoaded: true,
							expanded: true,
							loading: false,
						});
					}

					return next;
				});

				setChildMap((prev) => ({
					...prev,
					[parentId]: children.map((c) => c._id),
				}));

				if (selectedId === parentId) {
					setRefreshKey((k) => k + 1);
				}
			} catch (err) {
				//console.error("refreshNode failed", err);
			}
		},
		[getDescendantHierarchy, selectedId],
	);

	const handleSelect = useCallback(
		async (node) => {
			if (node._id === selectedId) return;
			setDetailLoading(true);
			setSelectedId(node._id);
			setDetailLoading(false);
			setSelectedDevice(null);
			setAddContext(null);
			setDeviceVersion(0);
		},
		[selectedId],
	);

	const handleDeviceSelect = useCallback((device, parentNode) => {
		setSelectedDevice({
			...device,
			parentName: parentNode?.name ?? "",
			locationId: parentNode?._id ?? null,
		});
		setAddContext(null);
	}, []);

	const handleInfoClick = useCallback((id) => {
		setSelectedId(id);
		setSheetNodeId(id);
		setSelectedDevice(null);
	}, []);

	const handleBreadcrumbNavigate = useCallback(
		async (id) => {
			setSelectedId(id);
			setSheetNodeId(null);
			setSelectedDevice(null);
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

	const openAddPopup = useCallback(
		(parentId = null, parentDepth = null) => {
			let ancestorChain = [];
			if (parentId) {
				const chain = [];
				let cur = nodeMap.get(parentId);
				while (cur) {
					chain.unshift({
						id: cur._id ?? cur.id,
						name: cur.name,
						type: cur.type,
						...(cur.catagory ? { catagory: cur.catagory, catagory_image: cur.catagory_image } : {}),
					});
					cur = cur.parent_id ? nodeMap.get(cur.parent_id) : null;
				}
				ancestorChain = chain;
			}
			setSheetNodeId(parentId ?? "root");
			setAddContext({ parentId, parentDepth, ancestorChain });
		},
		[nodeMap],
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
					return next;
				} else {
					next.add(nodeId);
					allDescendants.forEach((id) => next.add(id));
					return next;
				}
			});

			const isNowChecked = !checkedIds.has(nodeId);
			if (isNowChecked) {
				const allNodes = [nodeId, ...allDescendants];
				for (const nid of allNodes) {
					const n = nodeMap.get(nid);
					if (!n || (n.total_device_count ?? 0) === 0) continue;
					const devicesToAdd = n.fetchedDevices ?? [];
					if (devicesToAdd.length > 0) {
						setDeviceCheckedIds((prev) => {
							const next = new Set(prev);
							devicesToAdd.forEach((d) => next.add(d._id ?? d.device_Id));
							return next;
						});
					} else {
						try {
							const response = await apiService({
								method: "post",
								url: `devices/listOfDevice?location_id=${nid}`,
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
								updateNode(nid, { fetchedDevices: devices });
								setDeviceCheckedIds((prev) => {
									const next = new Set(prev);
									devices.forEach((d) => next.add(d._id ?? d.device_Id));
									return next;
								});
							}
						} catch {}
					}
				}
			}
		},
		[checkedIds, nodeMap, updateNode],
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

	const navigateToSetup = () => navigate(ROUTE_PATHS.CREATE_HIERARCHY);
	const navigateScreen = () => {
		if (auth) {
			navigate(ROUTE_PATHS.DASHBOARD);
			localStorage.removeItem("skipSetup");
		} else {
			navigate(-1);
		}
	};

	// ── Derived ───────────────────────────────────────────────────────────────
	const selectedNode = selectedId ? nodeMap.get(selectedId) : null;
	const breadcrumb = selectedId
		? (getBreadcrumb_withoutArrow(nodeMap, childMap, selectedId) ?? [])
		: [];
	const sheetNode = sheetNodeId ? nodeMap.get(sheetNodeId) : null;
	const sheetBreadcrumb = sheetNodeId
		? (getBreadcrumb_withoutArrow(nodeMap, childMap, sheetNodeId) ?? [])
		: [];
	const deviceBreadcrumb = selectedDevice?.locationId
		? getBreadcrumb_withoutArrow(nodeMap, childMap, selectedDevice.locationId)
		: [];
	const isDesktop = breakPoint >= 1024;
	const ancestorIds = new Set(breadcrumb.slice(0, -1).map((b) => b.id));
	const firstLevelLabel = levelHierarchy[0]?.value ?? "Apartment";
	const selectedNodeDepth = selectedId ? getNodeDepth(nodeMap, selectedId) : 0;
	const sheetNodeDepth = sheetNodeId ? getNodeDepth(nodeMap, sheetNodeId) : 0;
	const hasData = rootIds.length > 0;
	const levels = levelHierarchy.map((l) => l.value.toLowerCase());
	const infoText = `You can select ${levels.join(", ")} and devices to view and manage their details.`;

	const Menu = () => (
		<ContextMenu items={[{ label: "Manage Setup", onClick: navigateToSetup }]} />
	);

	return (
		<>
			<div
				{...elementProps("ManageHierarchy_Container")}
				className="w-full h-full min-h-0 flex flex-col px-3 sm:px-5"
			>
				<NetworkErrorScreen
					loading={false}
					theme={theme}
					error={Error}
					onRetry={loadInitialData}
					style={{ flex: 1 }}
				>
					<ScreenHeader
						title="Hierarchy"
						subtitle={
							isDesktop ? "Manage your building with a flexible multi-level hierarchy." : null
						}
						rightSlot={
							isDesktop ? (
								<div className="hidden lg:flex h-full items-center gap-5">
									<div className="flex-1">
										<Button
											{...elementProps("ManageHierarchy_ManageSetupButton")}
											title="Manage Setup"
											onClick={navigateToSetup}
										/>
									</div>
								</div>
							) : (
								<Menu />
							)
						}
					/>

					<div className="flex gap-4 items-start pb-0 h-full min-h-0 mt-3">
						{/* ── Tree panel ──────────────────────────────────────── */}
						<div
							className="flex-1 min-w-0 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full min-h-0 transition-all duration-300 ease-in-out px-4"
							style={{ backgroundColor: theme.colors.card1 }}
						>
							<div
								className="py-3 xl:py-4 shrink-0 flex flex-col items-start justify-center"
								style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
							>
								<div className="flex w-full items-center justify-between gap-2">
									<h3
										className="font-bold"
										style={{ color: theme.colors.text, fontSize: FONT.SUBTITLE }}
									>
										Hierarchy Tree
									</h3>
									{hasData && (
										<button
											{...elementProps("ManageHierarchy_Button")}
											onClick={() =>
												levelHierarchy.length > 0
													? openAddPopup(null, null)
													: navigate(ROUTE_PATHS.CREATE_HIERARCHY)
											}
											style={{ color: theme.colors.primaryBrand, fontSize: FONT.SECONDARY }}
											className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-full font-semibold transition-all active:scale-95 cursor-pointer"
										>
											<PlusIcon size={11} />
											<span>Add {firstLevelLabel}</span>
										</button>
									)}
								</div>
								{selectedId && !rootLoading && (
									<div className="lg:hidden mt-2">
										<Breadcrumb items={breadcrumb} onNavigate={handleBreadcrumbNavigate} />
									</div>
								)}
							</div>

							<div className="flex-1 overflow-y-auto min-h-0 pb-3 sm:pb-4">
								<AnimatePresence mode="wait">
									{rootLoading || !initialised ? (
										<motion.div
											key="skeleton"
											initial={{ opacity: 0 }}
											animate={{ opacity: 1 }}
											exit={{ opacity: 0 }}
											transition={{ duration: 0.2 }}
										>
											<TreeSkeleton />
										</motion.div>
									) : hasData ? (
										<motion.div
											key="tree"
											initial={{ opacity: 0 }}
											animate={{ opacity: 1 }}
											exit={{ opacity: 0 }}
											transition={{ duration: 0.25 }}
										>
											<SectionLabel type={firstLevelLabel} count={rootIds.length} />
											{rootIds.map((id, i) => (
												<div key={id} className="hz-node mb-3" style={{ animationDelay: `${i * 0.04}s` }}>
													<TreeNode
														nodeId={id}
														depth={0}
														nodeMap={nodeMap}
														childMap={childMap}
														ancestorIds={ancestorIds}
														selectedId={selectedId}
														onSelect={handleSelect}
														onToggle={handleToggle}
														onInfoClick={handleInfoClick}
														onAddChild={(parentId, parentDepth) => openAddPopup(parentId, parentDepth)}
														checkedIds={relocateMode ? checkedIds : null}
														deviceCheckedIds={relocateMode ? deviceCheckedIds : null}
														onCheck={relocateMode ? handleCheck : null}
														onDeviceCheck={relocateMode ? handleDeviceCheck : null}
														onDeviceSelect={handleDeviceSelect}
														onStoreDevices={handleStoreDevices}
														deviceListeners={deviceListeners}
														selectedDevice={selectedDevice}
													/>
												</div>
											))}
										</motion.div>
									) : (
										<motion.div
											key="empty"
											initial={{ opacity: 0 }}
											animate={{ opacity: 1 }}
											exit={{ opacity: 0 }}
											transition={{ duration: 0.25 }}
											className="w-full h-full flex items-center justify-center"
										>
											<div className="w-full sm:w-[80%] h-full overflow-hidden">
												<NoHierarchyComponent
													onAddHierarchy={() => {
														levelHierarchy.length == 0
															? navigate(ROUTE_PATHS.CREATE_HIERARCHY)
															: openAddPopup(null, null);
													}}
													levelHierarchy={levelHierarchy}
													showSkip={showSkip}
												/>
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</div>
						</div>

						{/* ── Desktop detail panel ────────────────────────────── */}
						<div
							className="hidden lg:flex xl:flex-col shrink-0 h-full rounded-2xl overflow-hidden shadow-sm"
							style={{ width: addContext ? 500 : 400, backgroundColor: theme.colors.card1 }}
						>
							<AnimatePresence mode="wait">
								{rootLoading || detailLoading || !initialised ? (
									<motion.div
										key="detail-skeleton"
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
										transition={{ duration: 0.2 }}
										className="w-full h-full"
									>
										<DetailSkeleton />
									</motion.div>
								) : addContext ? (
									<motion.div
										key="create"
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
										transition={{ duration: 0.2 }}
										className="w-full h-full"
										style={{ backgroundColor: theme.colors.card1 }}
									>
										<CreateHierarchy
											levelHierarchy={levelHierarchy}
											parentId={addContext.parentId}
											parentDepth={addContext.parentDepth}
											roomTypes={roomTypes}
											ancestorChain={addContext.ancestorChain ?? []}
											onSuccess={() => {
												refreshNode(addContext?.parentId ?? null);
												setAddContext(null);
												setSheetNodeId(null);
												setRefreshKey((k) => k + 1);
											}}
											onCancel={() => setAddContext(null)}
										/>
									</motion.div>
								) : !hasData ? (
									<motion.div
										key="no-data"
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
										transition={{ duration: 0.2 }}
										className="w-full h-full"
									>
										<EmptyDetailsStateComponent
											Icon={DeviceIcon}
											title="No Hierarchy Available"
											description={
												levelHierarchy.length
													? `Add an ${levelHierarchy[0].value} to create your building hierarchy.`
													: "Add a structure to create your hierarchy and view details."
											}
											infoText="Once created, you can select items to view and manage their details."
											InfoIcon={InfoIcon}
										/>
									</motion.div>
								) : selectedDevice ? (
									<motion.div
										key={`device-${selectedDevice.device_Id ?? selectedDevice._id}`}
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
										transition={{ duration: 0.2 }}
										className="w-full h-full"
									>
										<DeviceDetailContent
											key={`${selectedId}-${selectedNode?.name}-${selectedNode?.catagory ?? ""}-${refreshKey}`}
											device={selectedDevice}
											breadcrumb={deviceBreadcrumb}
											onNavigate={handleBreadcrumbNavigate}
											onUpdateDevice={handleUpdateDevice}
											onRefresh={() =>
												handleRefreshDevice(
													selectedDevice.locationId,
													selectedDevice.device_Id ?? selectedDevice._id,
												)
											}
										/>
									</motion.div>
								) : selectedNode ? (
									<motion.div
										key={selectedId}
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
										transition={{ duration: 0.2 }}
										className="w-full h-full"
									>
										<DetailContent
											key={`${selectedId}-${selectedNode?.name}-${selectedNode?.catagory ?? ""}`}
											node={selectedNode}
											nodeDepth={selectedNodeDepth}
											breadcrumb={breadcrumb}
											onNavigate={handleBreadcrumbNavigate}
											openAddPopup={openAddPopup}
											childLabel={levelHierarchy[breadcrumb.length]?.value ?? "Child"}
											removeNode={handleRemoveNode}
											levelHierarchy={levelHierarchy}
											roomTypes={roomTypes}
											updateNode={updateNode}
											devices={
												selectedNode?.devices ?? (selectedNode?.total_device_count > 0 ? null : [])
											}
										/>
									</motion.div>
								) : (
									<motion.div
										key="no-selection"
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										exit={{ opacity: 0 }}
										transition={{ duration: 0.2 }}
										className="w-full h-full flex flex-col items-center justify-center gap-4 py-3 px-4 text-center"
									>
										<EmptyDetailsStateComponent
											Icon={DeviceIcon}
											title="No Hierarchy Selected"
											description="Select an item from the hierarchy tree to view and manage its details."
											infoText={infoText}
											InfoIcon={InfoIcon}
										/>
									</motion.div>
								)}
							</AnimatePresence>
						</div>
					</div>

					{relocateMode && checkedIds.size > 0 ? (
						<SelectionActionBar
							checkedIds={checkedIds}
							deviceCheckedIds={deviceCheckedIds}
							setCheckedIds={setCheckedIds}
							setDeviceCheckedIds={setDeviceCheckedIds}
						/>
					) : relocateMode && checkedIds.size === 0 ? (
						<div className="mt-1 flex items-center gap-2.5 px-4 py-2 bg-amber-50 border border-amber-200 rounded-2xl hz-children">
							<InfoIcon />
							<span className="text-amber-700 text-xs font-medium">
								Select nodes whose devices you want to relocate
							</span>
						</div>
					) : null}
				</NetworkErrorScreen>
			</div>

			{(sheetNode || addContext || selectedDevice) && (
				<BottomSheet
					node={sheetNode}
					breadcrumb={sheetBreadcrumb}
					selectedDevice={selectedDevice}
					deviceBreadcrumb={deviceBreadcrumb}
					onDeviceClose={() => setSelectedDevice(null)}
					onNavigate={handleBreadcrumbNavigate}
					nodeDepth={sheetNodeDepth}
					onClose={() => {
						setSheetNodeId(null);
						setAddContext(null);
					}}
					openAddPopup={openAddPopup}
					roomTypes={roomTypes}
					updateNode={updateNode}
					isAddHierarchy={!!addContext}
					levelHierarchy={levelHierarchy}
					parentId={addContext?.parentId}
					parentDepth={addContext?.parentDepth}
					ancestorChain={addContext?.ancestorChain ?? []}
					onSuccess={() => {
						refreshNode(addContext?.parentId ?? null);
						setAddContext(null);
						setSheetNodeId(null);
						setRefreshKey((k) => k + 1);
					}}
					removeNode={handleRemoveNode}
					onUpdateDevice={handleUpdateDevice}
					onRefreshDevice={() =>
						selectedDevice
							? handleRefreshDevice(
									selectedDevice.locationId,
									selectedDevice.device_Id ?? selectedDevice._id,
								)
							: undefined
					}
				/>
			)}
		</>
	);
}
