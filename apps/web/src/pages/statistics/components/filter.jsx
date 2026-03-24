import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ToggleLeft } from "lucide-react";
import {
	// ── API calls (same as ShareUserWorkspace) ───────────────────────────────
	getHierarchyDetails,
	getlistofdevices,
	// ── Normalizers (shared, updated versions from ShareUserWorkspace) ───────
	normalizeTopHierarchy,
	normalizeSubHierarchy,
	normalizeDeviceList,
	// ── Tree helpers (shared) ─────────────────────────────────────────────────
	hasChildrenByType,
	getCountLabel,
	getBreadcrumb,
	toBadge,
	// ── Misc ──────────────────────────────────────────────────────────────────
	saveConsole,
	toastError,
	ENERGY,
} from "@packages/shared";
import StatisticsTab from "./statisticsTab";

// ─── Local helpers not in @packages/shared ────────────────────────────────────

/**
 * Safe string coercion — prevents "Objects are not valid as React child" errors
 * when API fields like name/type/count are unexpectedly objects/arrays.
 */
const safeStr = (val) => {
	if (val === null || val === undefined) return "";
	if (typeof val === "string") return val;
	if (typeof val === "number" || typeof val === "boolean") return String(val);
	// Object with a value field (e.g. { label, value, unit, key, magnitude })
	if (typeof val === "object" && !Array.isArray(val)) {
		if (val.label !== undefined) return String(val.label);
		if (val.value !== undefined) return String(val.value);
		if (val.name !== undefined) return String(val.name);
	}
	return "";
};

/**
 * Local getCountLabel that wraps the shared version and guarantees a string.
 * The shared version can return an object when the API gives count fields as
 * structured objects (e.g. { label, value, unit, key, magnitude }).
 */
const safeGetCountLabel = (node) => {
	// Prefer switches count — always a plain number
	if (Array.isArray(node?.switches) && node.switches.length > 0) {
		return `${node.switches.length} Switches`;
	}
	// total_device_count / device_count — guard against object values
	const count = node?.total_device_count ?? node?.device_count;
	if (count !== undefined && count !== null) {
		const num = typeof count === "object" ? (count.value ?? count.label ?? 0) : count;
		return `${num} Devices`;
	}
	return "0 Devices";
};

/** Walk parent_id chain and return names as an ordered array (root → parent). */
const getBreadcrumbParts = (nodeId, nodesById) => {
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

// ─── Design tokens (border only — colors come from theme prop) ────────────────

const PRIMARY_LIGHT = "#FFF5E3";
const BADGE_BG = "#F8F6F2";

// ─── Tree geometry ────────────────────────────────────────────────────────────

const BASE = -30;
const INDENT = 37;
const ROW_MID = 34;

// ─── NodeRadio ────────────────────────────────────────────────────────────────

function NodeRadio({ checked, onChange, theme }) {
	return (
		<label className="relative h-4 w-4 shrink-0 cursor-pointer">
			<input type="radio" checked={checked} onChange={onChange} className="sr-only" />
			<span
				className="absolute inset-0 rounded-full border-2 flex items-center justify-center transition-all duration-150"
				style={{
					borderColor: checked ? theme.colors.primaryBrand : "#d6d3d1",
					backgroundColor: checked ? theme.colors.primaryBrand : "transparent",
				}}
			>
				{checked && <span className="w-1.5 h-1.5 rounded-full bg-white block" />}
			</span>
		</label>
	);
}

// ─── GroupHeading ─────────────────────────────────────────────────────────────

function GroupHeading({ heading, count, connectorLeft, theme }) {
	return (
		<div className="flex items-center gap-2" style={{ paddingLeft: `${connectorLeft}px` }}>
			<div className="h-px w-[50%] shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />
			<div
				className="px-3 py-1 mb-2 rounded-full text-[10px] font-semibold uppercase tracking-wide whitespace-nowrap"
				style={{ color: theme.colors.primaryBrand, backgroundColor: PRIMARY_LIGHT }}
			>
				{safeStr(heading)}
				{typeof count === "number" ? ` · ${count}` : ""}
			</div>
			<div className="h-px w-[50%] shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />
		</div>
	);
}

// ─── SwitchRow ────────────────────────────────────────────────────────────────

function SwitchRow({ sw, deviceNode, level, isSelected, onSelect, theme }) {
	const rowOffset = level * INDENT + BASE;

	return (
		<motion.div
			layout
			className="relative flex items-center justify-between pr-3 py-2 rounded-2xl transition-colors"
			style={{ marginLeft: `${rowOffset}px` }}
		>
			{isSelected && (
				<div
					className="absolute inset-y-0 right-0 w-[95%] rounded-full pointer-events-none"
					style={{ backgroundColor: PRIMARY_LIGHT }}
				/>
			)}

			<div className="flex items-center z-20 gap-2 min-w-0">
				<span className="w-5 h-px shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />
				{/* chevron placeholder */}
				<span className="w-[18px] shrink-0" />
				<NodeRadio checked={isSelected} onChange={() => onSelect(sw, deviceNode)} theme={theme} />
				<div
					className="w-7 h-7 shrink-0 rounded-full text-xs font-semibold flex items-center justify-center z-20"
					style={{
						backgroundColor: theme.colors.primaryBrand,
						color: theme.colors.textPrimary,
					}}
				>
					<ToggleLeft size={14} color={theme.colors.textPrimary} />
				</div>
				<div className="min-w-0 z-20">
					<p
						className="text-sm font-medium truncate"
						style={{ color: isSelected ? theme.colors.primaryBrand : theme.colors.textPrimary }}
					>
						{safeStr(sw.switch_name)}
					</p>
					<p className="text-xs truncate" style={{ color: theme.colors.textSecondary }}>
						Switch
					</p>
				</div>
			</div>

			<span
				className="shrink-0 z-20 ml-2 text-xs px-2 py-1 rounded-full whitespace-nowrap"
				style={{
					color: isSelected ? "#fff" : theme.colors.textSecondary,
					backgroundColor: isSelected ? theme.colors.primaryBrand : BADGE_BG,
				}}
			>
				{safeStr(sw.switch_type) || "Switch"}
			</span>
		</motion.div>
	);
}

// ─── TreeNodeRow ──────────────────────────────────────────────────────────────

function TreeNodeRow({
	node,
	level,
	childrenNodes,
	childGroups,
	switchRows,
	isSelected,
	onToggleExpand,
	onSelect,
	isLoading,
	childHeading,
	childCount,
	theme,
}) {
	const hasSwitches = Array.isArray(switchRows) && switchRows.length > 0;
	const hasHierarchyChildren = Array.isArray(childGroups) && childGroups.length > 0;
	// A node has children if it is not a leaf, has switches, or has hierarchy children
	const hasChildren = node?.leaf === false || hasSwitches || hasHierarchyChildren;

	const rowOffset = level * INDENT + BASE;
	const connectorLeft = (level + 1) * INDENT + BASE;
	const isHighlighted = Boolean(node?.isDevice && isSelected);

	return (
		<motion.div layout className="rounded-xl relative">
			{/* Vertical connector line */}
			{node.expanded && hasChildren && (
				<div
					className="absolute w-px pointer-events-none z-10"
					style={{
						backgroundColor: theme.colors.divider1,
						left: connectorLeft,
						top: ROW_MID,
						bottom: 0,
					}}
				/>
			)}

			{/* Main row */}
			<div
				className="relative flex items-center justify-between pr-3 py-2.5 rounded-2xl transition-colors"
				style={{ marginLeft: `${rowOffset}px` }}
			>
				{isHighlighted && (
					<div
						className="absolute inset-y-0 right-0 w-[95%] rounded-full pointer-events-none"
						style={{ backgroundColor: BADGE_BG }}
					/>
				)}

				<div className="flex items-center z-20 gap-2 min-w-0">
					<span className="w-5 h-px shrink-0" style={{ backgroundColor: theme.colors.divider1 }} />

					{hasChildren ? (
						<button
							type="button"
							onClick={onToggleExpand}
							className="shrink-0 rounded-full p-0.5 transition-colors hover:bg-stone-100"
							style={{ color: theme.colors.textSecondary }}
						>
							<motion.span
								animate={{ rotate: node.expanded ? 0 : -90 }}
								transition={{ duration: 0.2 }}
								className="block"
							>
								<ChevronDown size={14} />
							</motion.span>
						</button>
					) : (
						<span className="w-[18px] shrink-0" />
					)}

					<NodeRadio checked={isSelected} onChange={() => onSelect(node)} theme={theme} />

					<div
						className="w-7 h-7 z-20 shrink-0 rounded-full text-xs font-semibold flex items-center justify-center"
						style={{
							color: "#FFFFFF",
							backgroundColor: theme.colors.primaryBrand,
						}}
					>
						{safeStr(toBadge(node))}
					</div>

					<div className="min-w-0 z-20">
						<p
							className="text-sm font-medium truncate"
							style={{ color: isSelected ? theme.colors.primaryBrand : theme.colors.textPrimary }}
						>
							{safeStr(node.name)}
						</p>
						<p className="text-xs truncate" style={{ color: theme.colors.textSecondary }}>
							{safeStr(node.type) || (node.isDevice ? "Device" : "")}
						</p>
					</div>
				</div>

				<span
					className="shrink-0 z-20 ml-2 text-xs px-2 py-1 rounded-full whitespace-nowrap"
					style={{
						color: isHighlighted ? "#fff" : theme.colors.textSecondary,
						backgroundColor: isHighlighted ? theme.colors.primaryBrand : theme.colors.card2,
					}}
				>
					{safeGetCountLabel(node)}
				</span>
			</div>

			{/* Expanded children */}
			<AnimatePresence>
				{node.expanded && (
					<motion.div
						initial={{ opacity: 0, height: 0 }}
						animate={{ opacity: 1, height: "auto" }}
						exit={{ opacity: 0, height: 0 }}
						transition={{ duration: 0.22, ease: "easeInOut" }}
						className="overflow-hidden"
					>
						{/* Switch rows (device nodes only) */}
						{hasSwitches && (
							<div className="relative pt-1 pb-1">
								<GroupHeading
									heading="Switches"
									count={switchRows.length}
									connectorLeft={connectorLeft}
									theme={theme}
								/>
								<div className="pb-1">{switchRows}</div>
							</div>
						)}

						{/* Hierarchy / device child groups */}
						{hasHierarchyChildren
							? childGroups.map((group) => (
									<div key={group.key} className="relative pt-1 pb-1">
										<GroupHeading
											heading={group.heading}
											count={group.count}
											connectorLeft={connectorLeft}
											theme={theme}
										/>
										<div className="pb-1">
											{(group.children || []).map((child, i) => (
												<div key={child?.id || i}>{child.render()}</div>
											))}
										</div>
									</div>
								))
							: !node.isDevice &&
								childrenNodes.length > 0 && (
									<>
										<GroupHeading
											heading={childHeading || "Hierarchy"}
											count={childCount}
											connectorLeft={connectorLeft}
											theme={theme}
										/>
										<div className="pb-1">
											{childrenNodes.map((child, i) => (
												<div key={child?.id || i}>{child.render()}</div>
											))}
										</div>
									</>
								)}

						{isLoading && (
							<p
								className="py-2 text-xs"
								style={{
									paddingLeft: `${connectorLeft + 8}px`,
									color: theme.colors.textSecondary,
								}}
							>
								Loading…
							</p>
						)}

						{!isLoading && !hasSwitches && childrenNodes.length === 0 && !node.isDevice && (
							<p
								className="py-2 text-xs"
								style={{
									paddingLeft: `${connectorLeft + 8}px`,
									color: theme.colors.textSecondary,
								}}
							>
								No items found.
							</p>
						)}
					</motion.div>
				)}
			</AnimatePresence>
		</motion.div>
	);
}

// ─── FilterComponent ──────────────────────────────────────────────────────────

/**
 * Props
 *   theme          — theme object from useTheme / passed down from parent
 *   statisticsType — controls which tab is active in StatisticsTab
 *   onClose        — () => void
 *   onFilterSubmit — (result) => void
 *   initialFilter  — previously returned result object, used to restore
 *                    selection when the panel reopens
 *
 * onFilterSubmit result shape:
 * {
 *   breadcrumb:    string[]          // e.g. ["Apt 2", "Floor 1", "test5", "Fan"]
 *   breadcrumbStr: string            // same joined with " > "
 *   selectedType:  string            // value from StatisticsTab
 *
 *   // exactly ONE of:
 *   switch_id:   string   + device_id: string + enrg_id: string
 *   device_id:   string
 *   location_id: string
 * }
 */
export default function FilterComponent({
	theme,
	statisticsType,
	onClose = () => {},
	onFilterSubmit = () => {},
	initialFilter = null,
}) {
	const [roots, setRoots] = useState([]);
	const [nodesById, setNodesById] = useState({});
	const [childrenById, setChildrenById] = useState({});
	const [loadingTop, setLoadingTop] = useState(false);
	const [subLoadingId, setSubLoadingId] = useState("");
	const [restoring, setRestoring] = useState(false);

	// Single selection — either a hierarchy/device node OR a switch, never both
	const [selectedNode, setSelectedNode] = useState(null);
	const [selectedSwitch, setSelectedSwitch] = useState(null);
	const [selectedType, setSelectedType] = useState(initialFilter?.selectedType ?? ENERGY);

	// Refs — stay in sync with state so async restore logic never sees stale data
	const nodesByIdRef = useRef({});
	const childrenByIdRef = useRef({});
	nodesByIdRef.current = nodesById;
	childrenByIdRef.current = childrenById;

	// ── helpers: isDevice detection (mirrors ShareUserWorkspace) ──────────────
	// A node is a device when the API gives it node_type, or isDevice flag, or
	// its type string contains "device" / "switch".
	const detectIsDevice = (item) => {
		const itemType = `${item?.type || ""}`.toLowerCase();
		return (
			item?.isDevice === true ||
			itemType.includes("device") ||
			itemType.includes("switch") ||
			item?.node_type !== undefined
		);
	};

	// ── mergeNodes ────────────────────────────────────────────────────────────
	// Mirrors ShareUserWorkspace.mergeNodes logic:
	//   • hierarchy nodes: leaf = false (canLoadDevices=true)
	//   • device nodes:    leaf = false  so they expand to show switches
	const mergeNodes = useCallback(
		(nodes, level = 0, parentId = null) => {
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
						// hierarchy nodes always expandable; devices expandable for switches
						leaf: false,
						expanded: next[item._id]?.expanded || false,
						childrenLoaded: next[item._id]?.childrenLoaded || false,
						level,
					};
				});
				return next;
			});
		},
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[],
	);

	/** Same merge but writes synchronously into the ref as well (needed for restore). */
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

	// ── fetchChildrenForNode ─────────────────────────────────────────────────
	// Used by both normal expand (via fetchChildren) and the restore flow.
	// Mirrors ShareUserWorkspace.fetchChildren but uses getHierarchyDetails +
	// getlistofdevices (same calls as ShareUserWorkspace).
	const fetchChildrenForNode = useCallback(
		async (nodeId) => {
			const currentNodes = nodesByIdRef.current;
			const currentChildren = childrenByIdRef.current;
			const node = currentNodes[nodeId];

			if (!node) return [];

			// Return cached children if already loaded
			if (node.childrenLoaded) {
				return (currentChildren[nodeId] || []).map((id) => currentNodes[id]).filter(Boolean);
			}

			try {
				// Same two calls as ShareUserWorkspace.fetchChildren
				const [hierarchyResult, devicesResult] = await Promise.allSettled([
					getHierarchyDetails(nodeId),
					getlistofdevices(nodeId, null, false),
				]);

				// normalizeSubHierarchy / normalizeTopHierarchy are the updated versions
				// from @packages/shared that handle payload.data directly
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
								leaf: false, // expandable → shows its switches
								parent_id: d.location_id || nodeId,
							}))
						: [];

				// Deduplicate and exclude ancestors (same guard as ShareUserWorkspace)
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

				// 1. Write into ref synchronously so restore loop sees fresh data
				mergeIntoRef(allChildren, childLevel, nodeId);
				childrenByIdRef.current = {
					...childrenByIdRef.current,
					[nodeId]: allChildren.map((c) => c._id),
				};
				nodesByIdRef.current = {
					...nodesByIdRef.current,
					[nodeId]: {
						...nodesByIdRef.current[nodeId],
						childrenLoaded: true,
					},
				};

				// 2. Flush to React state for rendering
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

	// ── fetchChildren (user-driven expand — shows spinner) ───────────────────

	const fetchChildren = useCallback(
		async (nodeId) => {
			setSubLoadingId(nodeId);
			try {
				return await fetchChildrenForNode(nodeId);
			} catch (err) {
				toastError("Unable to load child hierarchy");
				return [];
			} finally {
				setSubLoadingId("");
			}
		},
		[fetchChildrenForNode],
	);

	// ── expandNode (write to both ref and state) ──────────────────────────────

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

	// ── restoreSelection ──────────────────────────────────────────────────────
	//
	// Walk breadcrumb name-by-name through the tree, silently fetching children
	// at each level.  At the end, flush ref → state and set selection so React
	// renders the fully-expanded + highlighted tree in one pass.

	const restoreSelection = useCallback(
		async (topNodes) => {
			if (!initialFilter) return;
			const { breadcrumb, switch_id } = initialFilter;
			if (!breadcrumb?.length) return;

			setRestoring(true);
			try {
				// When a switch is selected: breadcrumb = [...ancestors, deviceName, switchName]
				// We walk up to the device only; the switch name is peeled off afterward.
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
						// Read fully-merged version from ref
						targetNode = nodesByIdRef.current[match._id] ?? match;
					}
				}

				if (!targetNode) return;

				// Flush entire ref snapshot → React state so parent_id chains are
				// available when getBreadcrumbParts runs on the very next render.
				setNodesById({ ...nodesByIdRef.current });
				setChildrenById({ ...childrenByIdRef.current });

				if (switch_id) {
					expandNode(targetNode._id);

					// Match by id, fall back to name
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
						// Fallback: select device if switch not found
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

	// ── fetch top hierarchy on mount ──────────────────────────────────────────

	useEffect(() => {
		setLoadingTop(true);
		// Use getHierarchyDetails() with no args for top level (same as ShareUserWorkspace)
		getHierarchyDetails()
			.then(async (res) => {
				const top = normalizeTopHierarchy(res?.data);
				setRoots(top.map((n) => n._id));
				mergeNodes(top, 0, null);

				// Also seed ref immediately so restoreSelection can walk synchronously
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
	}, []); // intentionally empty — runs once on mount

	// ── toggleExpand (user-driven) ────────────────────────────────────────────

	const toggleExpand = useCallback(
		async (nodeId) => {
			const node = nodesById[nodeId];
			if (!node) return;
			if (!node.childrenLoaded && !node.isDevice) {
				await fetchChildren(nodeId);
			}
			setNodesById((prev) => ({
				...prev,
				[nodeId]: { ...prev[nodeId], expanded: !prev[nodeId].expanded },
			}));
		},
		[fetchChildren, nodesById],
	);

	// ── selection handlers ────────────────────────────────────────────────────

	const handleSelectNode = useCallback((node) => {
		setSelectedNode((prev) => (prev?._id === node._id ? null : node));
		setSelectedSwitch(null);
	}, []);

	const handleSelectSwitch = useCallback((sw, deviceNode) => {
		const key = `${deviceNode._id}__${sw.switch_id}`;
		setSelectedSwitch((prev) => (prev?.key === key ? null : { key, sw, deviceNode }));
		setSelectedNode(null);
	}, []);

	// ── breadcrumbParts ───────────────────────────────────────────────────────

	const breadcrumbParts = useMemo(() => {
		// During restore, fall back to saved breadcrumb so summary is never blank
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
		// Last resort: show saved breadcrumb
		if (initialFilter?.breadcrumb?.length) return initialFilter.breadcrumb.map(safeStr);
		return [];
	}, [initialFilter, nodesById, restoring, selectedNode, selectedSwitch]);

	// ── canApply + scopeLabel ─────────────────────────────────────────────────

	const canApply =
		selectedNode !== null ||
		selectedSwitch !== null ||
		(restoring && Boolean(initialFilter?.breadcrumb?.length));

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

	// ── handleApply ───────────────────────────────────────────────────────────

	const handleApply = () => {
		if (!selectedNode && !selectedSwitch) return;
		let result;
		if (selectedSwitch) {
			const { sw, deviceNode } = selectedSwitch;
			result = {
				breadcrumb: breadcrumbParts,
				breadcrumbStr: breadcrumbParts.join(" > "),
				selectedType,
				switch_id: sw.switch_id,
				device_id: deviceNode._id,
				enrg_id: sw.enrg_id,
			};
		} else {
			result = {
				breadcrumb: breadcrumbParts,
				breadcrumbStr: breadcrumbParts.join(" > "),
				selectedType,
				...(selectedNode.isDevice
					? { device_id: selectedNode._id }
					: { location_id: selectedNode._id }),
			};
		}
		onFilterSubmit(result);
	};

	// ── renderNode ────────────────────────────────────────────────────────────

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

			const hierarchyChildren = childRenderers.filter((c) => !c.isDevice);
			const deviceChildren = childRenderers.filter((c) => c.isDevice);

			const childGroups = [
				hierarchyChildren.length > 0 && {
					key: "sub-levels",
					heading: safeStr(hierarchyChildren[0]?.type) || "Levels",
					count: hierarchyChildren.length,
					children: hierarchyChildren,
				},
				deviceChildren.length > 0 && {
					key: "devices",
					heading: "Linked Devices",
					count: deviceChildren.length,
					children: deviceChildren,
				},
			].filter(Boolean);

			// Device nodes render their switches inline on expand
			const switchRows =
				node.isDevice && Array.isArray(node.switches)
					? node.switches.map((sw) => {
							const key = `${nodeId}__${sw.switch_id}`;
							return (
								<SwitchRow
									key={key}
									sw={sw}
									deviceNode={node}
									level={(node.level || 0) + 1}
									isSelected={selectedSwitch?.key === key}
									onSelect={handleSelectSwitch}
									theme={theme}
								/>
							);
						})
					: [];

			return (
				<div key={nodeId} className="mt-2">
					<TreeNodeRow
						node={node}
						level={node.level || 0}
						childrenNodes={childRenderers}
						childGroups={childGroups}
						switchRows={switchRows}
						isSelected={selectedNode?._id === nodeId}
						onToggleExpand={() => toggleExpand(nodeId)}
						onSelect={handleSelectNode}
						isLoading={subLoadingId === nodeId}
						childHeading={safeStr(hierarchyChildren[0]?.type) || "Hierarchy"}
						childCount={childIds.length}
						theme={theme}
					/>
				</div>
			);
		},
		[
			childrenById,
			handleSelectNode,
			handleSelectSwitch,
			nodesById,
			selectedNode,
			selectedSwitch,
			subLoadingId,
			theme,
			toggleExpand,
		],
	);

	// ── topHeading ────────────────────────────────────────────────────────────

	const topHeading = useMemo(() => {
		if (roots.length === 0) return { label: "Hierarchy", count: 0 };
		const first = nodesById[roots[0]];
		return { label: safeStr(first?.type) || "Hierarchy", count: roots.length };
	}, [nodesById, roots]);

	// ── render ────────────────────────────────────────────────────────────────

	return (
		<div className="pb-6 h-[calc(100vh-84px)] overflow-y-auto">
			<motion.div
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.32 }}
				className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-4 min-h-full"
			>
				{/* ── Left: Hierarchy Tree ── */}
				<div
					className="rounded-3xl border p-4 min-h-[68vh]"
					style={{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 }}
				>
					<div
						className="flex items-center justify-between gap-3 flex-wrap border-b pb-3 mb-4"
						style={{ borderColor: theme.colors.divider1 }}
					>
						<h2 className="text-xl font-semibold" style={{ color: theme.colors.textPrimary }}>
							Hierarchy Tree
						</h2>
						<div
							className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs"
							style={{ backgroundColor: PRIMARY_LIGHT, color: theme.colors.primaryBrand }}
						>
							<span
								className="w-1.5 h-1.5 rounded-full inline-block"
								style={{ backgroundColor: theme.colors.primaryBrand }}
							/>
							Filter statistics by selecting a device or switch.
						</div>
					</div>

					<div className="rounded-2xl h-[calc(100vh-280px)] overflow-y-auto pr-1">
						{/* Top level label */}
						<div className="pb-2">
							<div className="flex items-center gap-2">
								<div className="h-px flex-1" style={{ backgroundColor: theme.colors.divider1 }} />
								<div
									className="px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide"
									style={{ color: theme.colors.primaryBrand, backgroundColor: PRIMARY_LIGHT }}
								>
									{safeStr(topHeading.label)} · {topHeading.count}
								</div>
								<div className="h-px flex-1" style={{ backgroundColor: theme.colors.divider1 }} />
							</div>
						</div>

						{loadingTop || restoring ? (
							<div className="flex items-center gap-2 py-4 px-2">
								<div
									className="w-4 h-4 rounded-full border-2 animate-spin"
									style={{
										borderColor: theme.colors.primaryBrand,
										borderTopColor: "transparent",
									}}
								/>
								<span className="text-sm" style={{ color: theme.colors.textSecondary }}>
									{restoring ? "Restoring selection…" : "Loading hierarchy…"}
								</span>
							</div>
						) : (
							roots.map((rootId) => renderNode(rootId))
						)}
					</div>
				</div>

				{/* ── Right: Filter Settings ── */}
				<div
					className="rounded-3xl border p-5 flex flex-col"
					style={{ backgroundColor: theme.colors.card1, borderColor: theme.colors.divider1 }}
				>
					<h2 className="text-xl font-semibold mb-4" style={{ color: theme.colors.textPrimary }}>
						Filter Settings
					</h2>
					<div className="h-px mb-5" style={{ backgroundColor: theme.colors.divider1 }} />

					{/* Statistics type tab */}
					<div style={{ marginBottom: 15 }}>
						<StatisticsTab
							tab={statisticsType}
							theme={theme}
							onClick={(type) => setSelectedType(type)}
						/>
					</div>

					{/* Summary card */}
					<div className="rounded-2xl p-4" style={{ backgroundColor: theme.colors.card2 }}>
						<p
							className="text-xs font-semibold uppercase tracking-wide mb-3"
							style={{ color: theme.colors.textPrimary }}
						>
							Summary
						</p>

						{canApply ? (
							<motion.div
								key={breadcrumbParts.join(">")}
								initial={{ opacity: 0, y: 6 }}
								animate={{ opacity: 1, y: 0 }}
								transition={{ duration: 0.2 }}
								className="space-y-3"
							>
								{/* Breadcrumb */}
								<div className="flex gap-2">
									<span
										className="text-xs shrink-0 pt-0.5"
										style={{ color: theme.colors.textSecondary }}
									>
										Premise:
									</span>
									<div className="flex flex-wrap gap-1 items-center">
										{breadcrumbParts.map((part, i) => (
											<React.Fragment key={i}>
												{i > 0 && (
													<span className="text-xs" style={{ color: theme.colors.textSecondary }}>
														&gt;
													</span>
												)}
												<span
													className="text-xs"
													style={{
														color: theme.colors.primaryBrand,
														fontWeight: i === breadcrumbParts.length - 1 ? 700 : 500,
													}}
												>
													{safeStr(part)}
												</span>
											</React.Fragment>
										))}
									</div>
								</div>

								{/* Type */}
								<div className="flex gap-2 items-center">
									<span className="text-xs shrink-0" style={{ color: theme.colors.textSecondary }}>
										Type:
									</span>
									<span className="text-xs font-semibold" style={{ color: theme.colors.primaryBrand }}>
										{safeStr(selectedType)}
									</span>
								</div>

								{/* Scope */}
								<div className="flex gap-2 items-center">
									<span className="text-xs shrink-0" style={{ color: theme.colors.textSecondary }}>
										Scope:
									</span>
									<span
										className="text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase"
										style={{
											backgroundColor: PRIMARY_LIGHT,
											color: theme.colors.primaryBrand,
										}}
									>
										{safeStr(scopeLabel)}
									</span>
								</div>
							</motion.div>
						) : (
							<p className="text-xs" style={{ color: theme.colors.textSecondary }}>
								No selection yet. Pick a hierarchy node, device, or switch from the tree.
							</p>
						)}
					</div>

					<div className="flex-1" />

					{/* Apply button */}
					<div className="flex gap-3 mt-6 mb-15">
						<button
							onClick={handleApply}
							disabled={!canApply || restoring}
							className="flex-1 py-3 rounded-3xl text-sm font-semibold text-white transition-opacity"
							style={{
								backgroundColor: theme.colors.primaryBrand,
								opacity: canApply && !restoring ? 1 : 0.4,
								cursor: canApply && !restoring ? "pointer" : "not-allowed",
							}}
						>
							Apply Filter
						</button>
					</div>
				</div>
			</motion.div>
		</div>
	);
}
