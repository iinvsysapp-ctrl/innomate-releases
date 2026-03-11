import { useState, useEffect, useCallback } from "react";
import TreeNode from "../../components/hierarchy/TreeNode";
import ScreenHeader from "../../components/common/ScreenHeader";
import SectionLabel from "../../components/hierarchy/SectionLabel";
import { InfoIcon, PlusIcon, RelocateIcon } from "@packages/shared/src/commonAssets";
import BottomSheet from "../../components/hierarchy/BottomSheet";
import Breadcrumb from "../../components/common/BreadCrumb";
import TreeSkeleton from "../../components/skeleton/hierarchyModule/TreeSkeleton";
import DetailSkeleton from "../../components/skeleton/hierarchyModule/DetailContentSkeleton";
import DetailContent from "../../components/hierarchy/DetailContent";
import SelectionActionBar from "../../components/hierarchy/SelectionActionBar";
import TransparentButton from "../../utils/TransparentButton";
import Button from "../../utils/Button";
import useBreakpoint from "../../hooks/useBreakpoint";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import ContextMenu from "../../components/common/ContextMenu";
import { getRoomTypes, useHierarchy } from "@packages/shared";
import NoHierarchyDetailsComponent from "../../components/hierarchy/NoHierarchyDetailsComponent";
import NoHierarchyComponent from "../../components/hierarchy/NoHierarchyComponent";
import CreateHierarchy from "../../components/hierarchy/CreateHierarchy";

function getBreadcrumb(nodeMap, childMap, targetId) {
	const parentOf = {};
	for (const [pid, cids] of Object.entries(childMap)) {
		for (const cid of cids) parentOf[cid] = pid;
	}
	const path = [];
	let cur = targetId;
	while (cur) {
		const node = nodeMap.get(cur);
		if (node) path.unshift({ id: cur, name: node.name });
		cur = parentOf[cur];
	}
	return path;
}

function getChildLevel(levelHierarchy, parentDepth) {
	if (parentDepth == null) return levelHierarchy[0] ?? null;
	return levelHierarchy[parentDepth + 1] ?? null;
}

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

	const breakPoint = useBreakpoint();
	const { theme } = useTheme();
	const { hierarchy, getDescendantHierarchy, getHierarchyLevels, removeNode } = useHierarchy();

	// ── Sync hierarchy store → nodeMap ───────────────────────────────────────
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
					...n,
					expanded: existing?.expanded ?? false,
					loading: existing?.loading ?? false,
					childrenLoaded: existing?.childrenLoaded ?? false,
					has_children: existing?.has_children || n.has_children,
				});
			});
			return next;
		});

		const roots = nodes.filter((n) => !n.parent_id);
		setRootIds(roots.map((n) => n._id));
		setRootLoading(false);
	}, [hierarchy]);

	// ── Initial load ─────────────────────────────────────────────────────────
	useEffect(() => {
		setRootLoading(true);
		getHierarchyLevels()
			.then(async (levelsRes) => {
				if (levelsRes?.data) {
					const normalised = levelsRes.data.map((item) =>
						typeof item === "string" ? { value: item, type: item.toLowerCase() } : item,
					);
					setLevelHierarchy(normalised);
				}
				await getDescendantHierarchy(null);
				getRoomTypes("69ae49798d50b63e5d30bbdc")
					.then((res) => {
						const options = (res?.data ?? []).map((item) => ({
							label: item.room_type,
							value: item._id,
						}));
						setRoomTypes(options);
					})
					.catch(() => {});
			})
			.catch((err) => {
				console.error("Failed to load hierarchy:", err);
				setRootLoading(false);
			});
	}, []);

	// ── Node helpers ─────────────────────────────────────────────────────────
	const updateNode = useCallback((id, patch) => {
		setNodeMap((prev) => {
			const next = new Map(prev);
			next.set(id, { ...prev.get(id), ...patch });
			return next;
		});
	}, []);

	const handleToggle = useCallback(
		async (id) => {
			const node = nodeMap.get(id);
			if (!node) return;

			if (node.expanded) {
				updateNode(id, { expanded: false });
				return;
			}

			if (!node.childrenLoaded) {
				updateNode(id, { expanded: true, loading: true });
				try {
					const res = await getDescendantHierarchy(id);
					// res = { success, data: { message, data: [...] } }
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
								...n,
								expanded: existing?.expanded ?? false,
								loading: false,
								childrenLoaded: existing?.childrenLoaded ?? false,
							});
						});
						// mark this node loaded
						const cur = next.get(id);
						next.set(id, {
							...cur,
							loading: false,
							childrenLoaded: true,
							has_children: true, // we just loaded children — definitively true
							expanded: true, // keep expanded after load
						});
						return next;
					});

					setChildMap((prev) => ({ ...prev, [id]: children.map((c) => c._id) }));
				} catch {
					updateNode(id, { expanded: false, loading: false });
				}
			} else {
				updateNode(id, { expanded: true });
			}
		},
		[nodeMap, updateNode, getDescendantHierarchy],
	);

	// ── Refresh after add ─────────────────────────────────────────────────────
	// Called from onSuccess of CreateHierarchy
	const refreshNode = useCallback(
		async (parentId) => {
			if (!parentId) {
				// Root-level add — just refetch roots via hierarchy store
				await getDescendantHierarchy(null);
				return;
			}

			// 1. Immediately mark the parent as having children (fixes hidden toggle button)
			//    and force a re-fetch of its children list
			setNodeMap((prev) => {
				const next = new Map(prev);
				const node = next.get(parentId);
				if (node) {
					next.set(parentId, {
						...node,
						has_children: true, // ← makes toggle button visible
						childrenLoaded: false, // ← forces handleToggle to re-fetch
						expanded: false, // ← collapse so toggle re-opens cleanly
					});
				}
				return next;
			});

			// 2. Small tick so the state above settles, then re-expand to load fresh children
			setTimeout(() => handleToggle(parentId), 30);
		},
		[getDescendantHierarchy, handleToggle],
	);

	// ── Selection / navigation ────────────────────────────────────────────────
	const handleSelect = useCallback(
		async (id) => {
			if (id === selectedId) return;
			setDetailLoading(true);
			setSelectedId(id);
			setDetailLoading(false);
		},
		[selectedId],
	);

	const handleInfoClick = useCallback((id) => {
		setSelectedId(id);
		setSheetNodeId(id);
	}, []);

	const handleBreadcrumbNavigate = useCallback(
		async (id) => {
			setSelectedId(id);
			setSheetNodeId(null);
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
			setAddContext({ parentId, parentDepth, ancestorChain });
		},
		[nodeMap],
	);

	// ── Check / relocate ─────────────────────────────────────────────────────
	const handleCheck = useCallback((nodeId, allDescendants) => {
		setCheckedIds((prev) => {
			const next = new Set(prev);
			if (next.has(nodeId)) {
				next.delete(nodeId);
				allDescendants.forEach((id) => next.delete(id));
			} else {
				next.add(nodeId);
				allDescendants.forEach((id) => next.add(id));
			}
			return next;
		});
	}, []);

	const handleRelocateToggle = useCallback(() => {
		setRelocateMode((prev) => {
			if (prev) setCheckedIds(new Set());
			return !prev;
		});
	}, []);

	// ── Derived ───────────────────────────────────────────────────────────────
	const selectedNode = selectedId ? nodeMap.get(selectedId) : null;
	const breadcrumb = selectedId ? (getBreadcrumb(nodeMap, childMap, selectedId) ?? []) : [];
	const sheetNode = sheetNodeId ? nodeMap.get(sheetNodeId) : null;
	const sheetBreadcrumb = sheetNodeId
		? (getBreadcrumb(nodeMap, childMap, sheetNodeId) ?? [])
		: [];
	const isDesktop = breakPoint >= 1024;
	const ancestorIds = new Set(breadcrumb.slice(0, -1).map((b) => b.id));
	const firstLevelLabel = levelHierarchy[0]?.value ?? "Apartment";

	const Menu = () => (
		<ContextMenu
			items={[
				{ label: "Relocate", icon: RelocateIcon, onClick: handleRelocateToggle },
				{ label: "Manage Setup", onClick: () => {} },
			]}
		/>
	);

	const hasData = rootIds.length > 0;

	return (
		<>
			<style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=DM+Serif+Display&display=swap');
        @keyframes hz-shimmer   { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        @keyframes hz-spin      { to { transform: rotate(360deg); } }
        @keyframes hz-sheet-up  { from{transform:translateY(100%)} to{transform:translateY(0)} }
        @keyframes hz-fade-down { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes hz-node-in   { from{opacity:0;transform:translateX(-6px)} to{opacity:1;transform:translateX(0)} }
        @keyframes hz-modal-in  { from{opacity:0;transform:scale(0.96) translateY(6px)} to{opacity:1;transform:scale(1) translateY(0)} }
        .hz-children { animation: hz-fade-down 0.22s cubic-bezier(0.22,1,0.36,1) forwards; }
        .hz-node     { animation: hz-node-in 0.18s cubic-bezier(0.22,1,0.36,1) both; }
        ::-webkit-scrollbar       { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: #e5d5b0; border-radius: 4px; }
      `}</style>

			<div className="w-full h-full min-h-0 flex flex-col px-3 pb-3 sm:px-5">
				<ScreenHeader
					title="Hierarchy"
					subtitle={
						isDesktop ? "Manage your building with a flexible multi-level hierarchy." : null
					}
					children={
						isDesktop ? (
							<div className="hidden lg:flex h-full items-center gap-5">
								<div className="flex-1">
									<TransparentButton
										onClick={handleRelocateToggle}
										Icon={() => <RelocateIcon />}
										title={relocateMode ? "Cancel" : "Relocate"}
									/>
								</div>
								<div className="flex-1">
									<Button title="Manage Setup" onClick={() => {}} />
								</div>
							</div>
						) : (
							<Menu />
						)
					}
				/>

				<div className="flex gap-4 items-start pb-0 h-full min-h-0">
					{/* ── Tree panel ─────────────────────────────────────── */}
					<div
						className="flex-1 min-w-0 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full min-h-0 transition-all duration-300 ease-in-out"
						style={{ backgroundColor: theme.colors.card }}
					>
						<div
							className="px-4 py-3 shrink-0"
							style={{ borderBottom: `1px solid ${theme.colors.divider}` }}
						>
							<div className="flex items-center justify-between gap-2">
								<h3
									className="font-bold"
									style={{ color: theme.colors.text, fontSize: FONT.SUBTITLE }}
								>
									Hierarchy Tree
								</h3>
								{hasData && (
									<button
										onClick={() => openAddPopup(null, null)}
										style={{ color: theme.colors.primary, fontSize: FONT.SECONDARY }}
										className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-full font-semibold transition-all active:scale-95 cursor-pointer"
									>
										<PlusIcon size={11} />
										<span>Add {firstLevelLabel}</span>
									</button>
								)}
							</div>
							{selectedId && !rootLoading && (
								<div className="xl:hidden mt-2">
									<Breadcrumb items={breadcrumb} onNavigate={handleBreadcrumbNavigate} />
								</div>
							)}
						</div>

						<div className="flex-1 overflow-y-auto min-h-0 px-3 pb-3 sm:px-4 sm:pb-4">
							{rootLoading ? (
								<TreeSkeleton />
							) : hasData ? (
								<>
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
												onCheck={relocateMode ? handleCheck : null}
											/>
										</div>
									))}
								</>
							) : (
								<div className="w-full h-full flex items-center justify-center">
									<div className="w-[90%] sm:w-[60%] h-full overflow-hidden">
										<NoHierarchyComponent
											onAddHierarchy={() => openAddPopup(null, null)}
											levelHierarchy={levelHierarchy}
										/>
									</div>
								</div>
							)}
						</div>
					</div>

					{/* ── Desktop detail panel ───────────────────────────── */}
					<div
						className="hidden lg:flex xl:flex-col shrink-0 h-full rounded-2xl overflow-hidden shadow-sm"
						style={{ width: 400, backgroundColor: theme.colors.card }}
					>
						{rootLoading || detailLoading ? (
							<DetailSkeleton />
						) : addContext ? (
							<CreateHierarchy
								levelHierarchy={levelHierarchy}
								parentId={addContext.parentId}
								parentDepth={addContext.parentDepth}
								ancestorChain={addContext.ancestorChain ?? []}
								onSuccess={() => {
									refreshNode(addContext?.parentId ?? null);
									setAddContext(null);
								}}
								onCancel={() => setAddContext(null)}
							/>
						) : !hasData ? (
							<NoHierarchyDetailsComponent />
						) : selectedNode ? (
							<DetailContent
								node={selectedNode}
								breadcrumb={breadcrumb}
								onNavigate={handleBreadcrumbNavigate}
								openAddPopup={openAddPopup}
								childLabel={levelHierarchy[breadcrumb.length]?.value ?? "Child"}
								removeNode={removeNode}
								levelHierarchy={levelHierarchy}
								roomTypes={roomTypes}
							/>
						) : (
							<div className="flex flex-col items-center justify-center gap-4 p-10 text-center h-full min-h-64">
								<div className="w-16 h-16 rounded-2xl bg-amber-50 border-2 border-amber-100 flex items-center justify-center" />
								<div>
									<p className="text-sm font-bold text-stone-600 mb-1">No item selected</p>
									<p className="text-xs text-stone-400 leading-relaxed max-w-45 mx-auto">
										Click any node in the tree to view and edit its details.
									</p>
								</div>
							</div>
						)}
					</div>
				</div>

				{relocateMode && checkedIds.size > 0 ? (
					<SelectionActionBar checkedIds={checkedIds} setCheckedIds={setCheckedIds} />
				) : relocateMode && checkedIds.size === 0 ? (
					<div className="mt-1 flex items-center gap-2.5 px-4 py-2 bg-amber-50 border border-amber-200 rounded-2xl hz-children">
						<InfoIcon />
						<span className="text-amber-700 text-xs font-medium">
							Select nodes whose devices you want to relocate
						</span>
					</div>
				) : null}
			</div>

			{sheetNode && (
				<BottomSheet
					node={sheetNode}
					breadcrumb={sheetBreadcrumb}
					onNavigate={handleBreadcrumbNavigate}
					onClose={() => setSheetNodeId(null)}
				/>
			)}
		</>
	);
}
