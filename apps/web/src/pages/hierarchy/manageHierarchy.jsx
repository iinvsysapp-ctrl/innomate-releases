import { useState, useEffect, useCallback, useRef } from "react";
import TreeNode from "../../components/hierarchy/TreeNode";
import ScreenHeader from "../../components/common/ScreenHeader";
import SectionLabel from "../../components/hierarchy/SectionLabel";
import {
	InfoIcon,
	KebabMenuIcon,
	PlusIcon,
	RelocateIcon,
	SpinnerIcon,
} from "@packages/shared/src/commonAssets";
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
import { useHierarchy } from "@packages/shared";
import NoHierarchyDetailsComponent from "../../components/hierarchy/NoHierarchyDetailsComponent";

const SERVER_DB = {
	ROOT: [
		{
			id: "ma",
			label: "MA",
			name: "Main Apartment",
			type: "Apartment",
			devices: 200,
			hasChildren: true,
		},
		{
			id: "sa",
			label: "SA",
			name: "Second Apartment",
			type: "Apartment",
			devices: 500,
			hasChildren: true,
		},
	],
	ma: [
		{
			id: "ff",
			label: "FF",
			name: "First Floor",
			type: "Floor",
			devices: 50,
			hasChildren: true,
		},
		{
			id: "sf",
			label: "SF",
			name: "Second Floor",
			type: "Floor",
			devices: 150,
			hasChildren: true,
		},
		{
			id: "d1",
			label: "D1",
			name: "Device 1",
			type: "Device",
			switches: 5,
		},
		{
			id: "d2",
			label: "D2",
			name: "Device 2",
			type: "Device",
			switches: 2,
		},
	],
	sa: [
		{
			id: "sa-f1",
			label: "F1",
			name: "First Floor",
			type: "Floor",
			devices: 200,
			hasChildren: false,
		},
		{
			id: "sa-f2",
			label: "F2",
			name: "Second Floor",
			type: "Floor",
			devices: 300,
			hasChildren: false,
		},
	],
	ff: [
		{
			id: "ff-r1",
			label: "R1",
			name: "Reception",
			type: "Room",
			devices: 20,
			hasChildren: false,
		},
		{ id: "ff-lb", label: "LB", name: "Lobby", type: "Room", devices: 30, hasChildren: false },
	],
	sf: [
		{ id: "mh", label: "MH", name: "My Home", type: "Home", devices: 50, hasChildren: true },
		{
			id: "ph",
			label: "PH",
			name: "Personal Home",
			type: "Home",
			devices: 15,
			hasChildren: false,
		},
		{ id: "wh", label: "WH", name: "Wifi Home", type: "Home", devices: 35, hasChildren: false },
	],
	mh: [
		{ id: "br", label: "BR", name: "My Bedroom", type: "Room", devices: 20, hasChildren: false },
		{
			id: "ka",
			label: "KA",
			name: "Kitchen Area",
			type: "Room",
			devices: 30,
			hasChildren: false,
		},
	],
};

async function fetchRootNodes() {
	await new Promise((r) => setTimeout(r, 900));
	return SERVER_DB["ROOT"];
}
async function fetchChildNodes(parentId) {
	await new Promise((r) => setTimeout(r, 600));
	return SERVER_DB[parentId] ?? [];
}
async function fetchNodeDetails(_nodeId) {
	await new Promise((r) => setTimeout(r, 400));
	return null;
}

// =============================================================================
// UTILS
// =============================================================================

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

const AddApartmentModal = ({ onClose, onAdd }) => {
	const [name, setName] = useState("");
	const [label, setLabel] = useState("");
	const [saving, setSaving] = useState(false);

	const handleSubmit = async () => {
		if (!name.trim() || !label.trim()) return;
		setSaving(true);
		// Simulate API call — replace with real POST
		await new Promise((r) => setTimeout(r, 700));
		onAdd({ name: name.trim(), label: label.trim().toUpperCase().slice(0, 3) });
		setSaving(false);
		onClose();
	};

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center p-4"
			style={{ background: "rgba(15,8,0,0.5)", backdropFilter: "blur(4px)" }}
			onClick={onClose}
		>
			<div
				className="bg-white rounded-2xl shadow-2xl border border-amber-100 w-full max-w-sm flex flex-col overflow-hidden"
				style={{ animation: "hz-modal-in 0.22s cubic-bezier(0.22,1,0.36,1) forwards" }}
				onClick={(e) => e.stopPropagation()}
			>
				{/* header */}
				<div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-amber-100">
					<div>
						<p className="text-[10px] font-bold tracking-widest text-stone-400 uppercase">New</p>
						<h3
							className="text-lg font-bold text-stone-800 leading-tight"
							style={{ fontFamily: "'DM Serif Display', serif" }}
						>
							Add Apartment
						</h3>
					</div>
					<button
						onClick={onClose}
						className="w-9 h-9 rounded-full bg-stone-100 hover:bg-amber-100 flex items-center justify-center text-stone-500 hover:text-amber-700 transition-all active:scale-95"
					>
						{/* <Icons.X /> */}
					</button>
				</div>

				{/* body */}
				<div className="p-5 flex flex-col gap-4">
					{/* Label field */}
					<div>
						<label className="text-xs font-semibold text-stone-500 block mb-1.5">
							Short Label <span className="text-amber-500">*</span>
						</label>
						<input
							maxLength={3}
							placeholder="e.g. TA"
							value={label}
							onChange={(e) => setLabel(e.target.value.toUpperCase())}
							className="w-full border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-stone-700 bg-stone-50 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition-all uppercase font-bold tracking-widest"
						/>
						<p className="text-[10px] text-stone-400 mt-1">2–3 characters shown in the avatar</p>
					</div>

					{/* Name field */}
					<div>
						<label className="text-xs font-semibold text-stone-500 block mb-1.5">
							Apartment Name <span className="text-amber-500">*</span>
						</label>
						<input
							placeholder="e.g. Third Apartment"
							value={name}
							onChange={(e) => setName(e.target.value)}
							onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
							className="w-full border border-amber-200 rounded-xl px-3.5 py-2.5 text-sm text-stone-700 bg-stone-50 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 transition-all"
						/>
					</div>

					{/* preview chip */}
					{(name || label) && (
						<div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5">
							<div className="w-9 h-9 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-[11px] shrink-0">
								{label || "??"}
							</div>
							<div className="min-w-0">
								<p className="text-sm font-semibold text-stone-700 truncate">
									{name || "Apartment name"}
								</p>
								<p className="text-[11px] text-stone-400">Apartment</p>
							</div>
						</div>
					)}
				</div>

				{/* footer */}
				<div className="flex gap-2.5 px-5 pb-5">
					<button
						onClick={onClose}
						className="flex-1 py-2.5 rounded-full border-2 border-stone-200 text-stone-500 hover:border-stone-300 font-semibold text-sm transition-all active:scale-95"
					>
						Cancel
					</button>
					<button
						onClick={handleSubmit}
						disabled={!name.trim() || !label.trim() || saving}
						className="flex-1 py-2.5 rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm transition-all active:scale-95 flex items-center justify-center gap-2"
					>
						{saving ? (
							<>
								<SpinnerIcon />
								<span>Saving…</span>
							</>
						) : (
							"Add Apartment"
						)}
					</button>
				</div>
			</div>
		</div>
	);
};

export default function ManageHierarchy() {
	const [nodeMap, setNodeMap] = useState(new Map());
	const [childMap, setChildMap] = useState({});
	const [rootIds, setRootIds] = useState([]);
	const [rootLoading, setRootLoading] = useState(true);
	const [selectedId, setSelectedId] = useState(null);
	const [detailLoading, setDetailLoading] = useState(false);
	const [sheetNodeId, setSheetNodeId] = useState(null);
	const [showAddApartment, setShowAddApartment] = useState(false);
	const [checkedIds, setCheckedIds] = useState(new Set());
	const [relocateMode, setRelocateMode] = useState(false);
	const breakPoint = useBreakpoint();
	const { theme } = useTheme();
	const {
		createNode,
		editNode,
		hierarchy,
		removeNode,
		setHierarchy,
		createHierarchy,
		getDescendantHierarchy,
	} = useHierarchy();

	// initial load
	useEffect(() => {
		getDescendantHierarchy(null).then((res) => {
			console.warn("response show", res, hierarchy);
		});
		fetchRootNodes().then((nodes) => {
			const map = new Map();
			nodes.forEach((n) =>
				map.set(n.id, { ...n, expanded: false, loading: false, childrenLoaded: false }),
			);
			setNodeMap(map);
			setRootIds(nodes.map((n) => n.id));
			setRootLoading(false);
		});
	}, []);

	const updateNode = useCallback((id, patch) => {
		setNodeMap((prev) => {
			const next = new Map(prev);
			next.set(id, { ...prev.get(id), ...patch });
			return next;
		});
	}, []);

	const addNodesToMap = useCallback((nodes) => {
		setNodeMap((prev) => {
			const next = new Map(prev);
			nodes.forEach((n) => {
				if (!next.has(n.id))
					next.set(n.id, { ...n, expanded: false, loading: false, childrenLoaded: false });
			});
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
					const children = await fetchChildNodes(id);
					addNodesToMap(children);
					setChildMap((prev) => ({ ...prev, [id]: children.map((c) => c.id) }));
					updateNode(id, { loading: false, childrenLoaded: true });
				} catch {
					updateNode(id, { expanded: false, loading: false });
				}
			} else {
				updateNode(id, { expanded: true });
			}
		},
		[nodeMap, updateNode, addNodesToMap],
	);

	const handleSelect = useCallback(
		async (id) => {
			if (id === selectedId) return;
			setDetailLoading(true);
			setSelectedId(id);
			await fetchNodeDetails(id);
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

	const handleAddApartment = useCallback(({ name, label }) => {
		const id = `apt-${Date.now()}`;
		setNodeMap((prev) => {
			const next = new Map(prev);
			next.set(id, {
				id,
				label,
				name,
				type: "Apartment",
				devices: 0,
				hasChildren: false,
				expanded: false,
				loading: false,
				childrenLoaded: true,
			});
			return next;
		});
		setRootIds((prev) => [...prev, id]);
	}, []);

	// handleCheck — toggles a node and cascades to all loaded descendants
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
			if (prev) setCheckedIds(new Set()); // clear on exit
			return !prev;
		});
	}, []);

	const selectedNode = selectedId ? nodeMap.get(selectedId) : null;
	const breadcrumb = selectedId ? (getBreadcrumb(nodeMap, childMap, selectedId) ?? []) : [];
	const sheetNode = sheetNodeId ? nodeMap.get(sheetNodeId) : null;
	const sheetBreadcrumb = sheetNodeId
		? (getBreadcrumb(nodeMap, childMap, sheetNodeId) ?? [])
		: [];
	const isDesktop = breakPoint >= 1024;
	const ancestorIds = new Set(breadcrumb.slice(0, -1).map((b) => b.id));

	const Menu = () => (
		<ContextMenu
			items={[
				{
					label: "Relocate",
					icon: RelocateIcon,
					onClick: handleRelocateToggle,
				},
				{
					label: "Manage Setup",
					onClick: () => {},
				},
			]}
		/>
	);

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
					title={"Hierarchy"}
					subtitle={
						isDesktop ? "Manage your building with a flexible multi-level hierarchy." : null
					}
					children={
						isDesktop ? (
							<div className="hidden lg:flex h-full items-center gap-3">
								<TransparentButton
									onClick={handleRelocateToggle}
									disabled={false}
									Icon={() => <RelocateIcon />}
									title={relocateMode ? "Cancel" : "Relocate"}
								/>
								<Button text="Manage Setup" onClick={() => {}} />
							</div>
						) : (
							<Menu />
						)
					}
				/>
				<div className="flex gap-4 items-start pb-0 h-full min-h-0">
					{/* ── Tree panel ── */}
					<div
						className="flex-1 min-w-0 rounded-2xl shadow-sm overflow-hidden flex flex-col h-full min-h-0 transition-all duration-300 ease-in-out"
						style={{ backgroundColor: theme.colors.card }}
					>
						{/* panel header */}
						<div
							className="px-4 py-3 shrink-0"
							style={{ borderBottom: `1px solid ${theme.colors.divider}` }}
						>
							<div className="flex items-center justify-between gap-2">
								<h3 className="text-base font-semibold" style={{ color: theme.colors.text }}>
									Hierarchy Tree
								</h3>
								{/* Relocate Devices button */}
								<div className="flex items-center gap-2">
									{/* Add Apartment button */}
									<button
										onClick={() => setShowAddApartment(true)}
										title="Add Apartment"
										style={{ color: theme.colors.primary, fontSize: FONT.SECONDARY }}
										className="flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-full font-semibold transition-all active:scale-95"
									>
										<PlusIcon size={11} /> <span>Add Apartment</span>
									</button>
								</div>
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
							) : (
								<>
									<SectionLabel type="Apartment" count={rootIds.length} />
									{rootIds.map((id, i) => (
										<div key={id} className="hz-node" style={{ animationDelay: `${i * 0.04}s` }}>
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
												checkedIds={relocateMode ? checkedIds : null}
												onCheck={relocateMode ? handleCheck : null}
											/>
										</div>
									))}
								</>
							)}
						</div>
					</div>

					{/* ── Desktop detail panel (xl+) — sticky inside the outlet scroll ── */}
					<div
						className="hidden xl:block shrink-0 h-full bg-white rounded-2xl border border-amber-100 shadow-sm overflow-y-auto"
						style={{ width: 340, position: "sticky", top: 0 }}
					>
						{rootLoading || detailLoading ? (
							<DetailSkeleton />
						) : !hierarchy.length ? (
							<NoHierarchyDetailsComponent />
						) : selectedNode ? (
							<div className="h-screen p-6">
								<DetailContent
									node={selectedNode}
									breadcrumb={breadcrumb}
									onNavigate={handleBreadcrumbNavigate}
								/>
							</div>
						) : (
							<div className="flex flex-col items-center justify-center gap-4 p-10 text-center h-full min-h-64">
								<div className="w-16 h-16 rounded-2xl bg-amber-50 border-2 border-amber-100 flex items-center justify-center">
									{/* <Icons.EmptyState /> */}
								</div>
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
				{/* Relocate selection bar — appears when relocateMode is on and items are checked */}
				{relocateMode && checkedIds.size > 0 ? (
					<SelectionActionBar checkedIds={checkedIds} setCheckedIds={setCheckedIds} />
				) : (
					<>
						{relocateMode && checkedIds.size === 0 && (
							<div className="mt-1 flex items-center gap-2.5 px-4 py-2 bg-amber-50 border border-amber-200 rounded-2xl hz-children">
								<InfoIcon />
								<span className="text-amber-700 text-xs font-medium">
									Select nodes whose devices you want to relocate
								</span>
							</div>
						)}
					</>
				)}
				{/* Mobile hint */}
			</div>

			{/* Mobile / tablet bottom sheet */}
			{sheetNode && (
				<BottomSheet
					node={sheetNode}
					breadcrumb={sheetBreadcrumb}
					onNavigate={handleBreadcrumbNavigate}
					onClose={() => setSheetNodeId(null)}
				/>
			)}

			{/* Add Apartment modal */}
			{showAddApartment && (
				<AddApartmentModal onClose={() => setShowAddApartment(false)} onAdd={handleAddApartment} />
			)}
		</>
	);
}
