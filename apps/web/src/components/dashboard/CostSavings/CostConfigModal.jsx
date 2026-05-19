// components/dashboard/CostSavings/CostConfigModal.jsx
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTheme, elementProps, useHierarchy } from "@packages/shared";
import SectionLabel from "../../hierarchy/SectionLabel";
import TreeNode from "../../hierarchy/TreeNode";

// ─── Icons (same as before, trimmed) ────────────────────────────────────────
const Icon = ({ d, size = 14, color, fill = "none" }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill={fill}
		stroke={color}
		strokeWidth="2"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		{d}
	</svg>
);
const XIcon = (p) => (
	<Icon
		{...p}
		d={
			<>
				<line x1="18" y1="6" x2="6" y2="18" />
				<line x1="6" y1="6" x2="18" y2="18" />
			</>
		}
	/>
);
const ChevronRight = (p) => <Icon {...p} d={<polyline points="9 18 15 12 9 6" />} />;
const ChevronLeft = (p) => <Icon {...p} d={<polyline points="15 18 9 12 15 6" />} />;
const Check = (p) => <Icon {...p} d={<polyline points="20 6 9 17 4 12" />} />;
const Plus = (p) => (
	<Icon
		{...p}
		d={
			<>
				<line x1="12" y1="5" x2="12" y2="19" />
				<line x1="5" y1="12" x2="19" y2="12" />
			</>
		}
	/>
);
const Trash = (p) => (
	<Icon
		{...p}
		d={
			<>
				<polyline points="3 6 5 6 21 6" />
				<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
			</>
		}
	/>
);
const Search = (p) => (
	<Icon
		{...p}
		d={
			<>
				<circle cx="11" cy="11" r="8" />
				<line x1="21" y1="21" x2="16.65" y2="16.65" />
			</>
		}
	/>
);
const Home = (p) => (
	<Icon
		{...p}
		d={
			<>
				<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
				<polyline points="9 22 9 12 15 12 15 22" />
			</>
		}
	/>
);
const Folder = (p) => (
	<Icon
		{...p}
		d={<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />}
	/>
);
const Bolt = (p) => (
	<Icon {...p} d={<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />} />
);

// ─── Step pills (unchanged) ─────────────────────────────────────────────────
const StepPills = ({ step, theme }) => (
	<div
		style={{
			display: "flex",
			gap: 6,
			padding: 6,
			background: theme.colors.cardPassive,
			borderRadius: 12,
			marginBottom: 14,
		}}
	>
		{["1. Location", "2. Tariff slabs"].map((label, i) => {
			const active = step === i + 1;
			return (
				<div
					key={label}
					style={{
						flex: 1,
						height: 30,
						borderRadius: 9,
						background: active ? theme.colors.primaryBrand : "transparent",
						color: active ? "#fff" : theme.colors.textSecondary,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						fontSize: 11,
						fontWeight: 600,
						transition: "all 0.2s ease",
					}}
				>
					{label}
				</div>
			);
		})}
	</div>
);
const LevelPicker = ({ theme, levels, selected, onSelect }) => (
	<>
		<p
			style={{
				fontSize: 11,
				fontWeight: 700,
				color: theme.colors.textSecondary,
				letterSpacing: "0.08em",
				marginBottom: 10,
			}}
		>
			WHICH LEVEL DO YOU GET BILLS FOR?
		</p>
		<div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
			{levels.map((lvl, idx) => {
				const isSelected = selected?.index === idx;
				return (
					<button
						key={lvl.value}
						type="button"
						onClick={() => onSelect({ index: idx, value: lvl.value })}
						style={{
							display: "flex",
							flexDirection: "column",
							gap: 4,
							padding: "14px 14px",
							border: `${isSelected ? 1.5 : 1}px solid ${isSelected ? theme.colors.primaryBrand : theme.colors.divider1}`,
							background: isSelected ? "rgba(201,146,42,0.06)" : theme.colors.card1,
							borderRadius: 12,
							cursor: "pointer",
							textAlign: "left",
							transition: "all 0.15s ease",
						}}
					>
						<div style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
							<div
								style={{
									width: 26,
									height: 26,
									borderRadius: 7,
									background: isSelected ? "rgba(201,146,42,0.16)" : theme.colors.cardPassive,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									fontSize: 11,
									fontWeight: 700,
									color: isSelected ? theme.colors.primaryBrand : theme.colors.textSecondary,
								}}
							>
								{idx + 1}
							</div>
							<span style={{ fontSize: 13, fontWeight: 600, color: theme.colors.textPrimary }}>
								{lvl.value}
							</span>
							{isSelected && (
								<div
									style={{
										marginLeft: "auto",
										width: 18,
										height: 18,
										borderRadius: "50%",
										background: theme.colors.primaryBrand,
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
									}}
								>
									<Check size={10} color="#fff" />
								</div>
							)}
						</div>
						<span style={{ fontSize: 10.5, color: theme.colors.textSecondary, paddingLeft: 34 }}>
							{idx === 0 ? "Top of the hierarchy" : `Inside ${levels[idx - 1].value}`}
						</span>
					</button>
				);
			})}
		</div>
		<p
			style={{
				fontSize: 10.5,
				color: theme.colors.textSecondary,
				marginTop: 12,
				lineHeight: 1.5,
			}}
		>
			Each location at this level will get its own tariff. Children below inherit it
			automatically.
		</p>
	</>
);
const HierarchyPickerForLevel = ({ theme, targetLevel, selected, onSelect }) => {
	const { hierarchy, getDescendantHierarchy } = useHierarchy();
	const [nodeMap, setNodeMap] = useState(new Map());
	const [childMap, setChildMap] = useState({});
	const [rootIds, setRootIds] = useState([]);
	const [loading, setLoading] = useState(true);
	const deviceListeners = useRef({});

	// …same sync effect as before…

	const handleSelectAll = () => {
		onSelect({
			id: "__ALL__",
			name: `All ${targetLevel.value}s`,
			type: targetLevel.value,
			path: `All ${targetLevel.value}s`,
			applyToAll: true,
			levelIndex: targetLevel.index,
		});
	};

	// …handleSelect for individual nodes (same as before)…

	const isAllSelected = selected?.applyToAll === true;

	if (loading) {
		/* skeleton */
	}

	return (
		<>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: 6,
					padding: "8px 10px",
					marginBottom: 10,
					background: "rgba(201,146,42,0.08)",
					border: "1px solid rgba(201,146,42,0.2)",
					borderRadius: 9,
					fontSize: 11,
					color: theme.colors.textPrimary,
				}}
			>
				<span style={{ color: theme.colors.primaryBrand, fontWeight: 600 }}>i</span>
				<span>
					Pick one <strong>{targetLevel.value}</strong>, or apply to all of them.
				</span>
			</div>

			{/* "All X" option */}
			<button
				type="button"
				onClick={handleSelectAll}
				style={{
					display: "flex",
					alignItems: "center",
					gap: 10,
					width: "100%",
					padding: "11px 12px",
					marginBottom: 10,
					border: `${isAllSelected ? 1.5 : 1}px solid ${isAllSelected ? theme.colors.primaryBrand : theme.colors.divider1}`,
					background: isAllSelected ? "rgba(201,146,42,0.06)" : theme.colors.card1,
					borderRadius: 11,
					cursor: "pointer",
					textAlign: "left",
				}}
			>
				<div
					style={{
						width: 34,
						height: 34,
						borderRadius: 9,
						background: isAllSelected ? "rgba(201,146,42,0.18)" : theme.colors.cardPassive,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						flexShrink: 0,
					}}
				>
					<svg
						width="16"
						height="16"
						viewBox="0 0 24 24"
						fill="none"
						stroke={isAllSelected ? theme.colors.primaryBrand : theme.colors.textSecondary}
						strokeWidth="2"
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<rect x="3" y="3" width="7" height="7" />
						<rect x="14" y="3" width="7" height="7" />
						<rect x="3" y="14" width="7" height="7" />
						<rect x="14" y="14" width="7" height="7" />
					</svg>
				</div>
				<div style={{ flex: 1, minWidth: 0 }}>
					<div style={{ fontSize: 13, fontWeight: 600, color: theme.colors.textPrimary }}>
						Apply to all {targetLevel.value}s
					</div>
					<div style={{ fontSize: 10.5, color: theme.colors.textSecondary, marginTop: 1 }}>
						Same tariff across every {targetLevel.value.toLowerCase()} in your hierarchy
					</div>
				</div>
				{isAllSelected && (
					<div
						style={{
							width: 18,
							height: 18,
							borderRadius: "50%",
							background: theme.colors.primaryBrand,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							flexShrink: 0,
						}}
					>
						<Check size={10} color="#fff" />
					</div>
				)}
			</button>

			{/* Divider */}
			<div style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0 10px" }}>
				<div style={{ flex: 1, height: 1, background: theme.colors.divider1 }} />
				<span
					style={{
						fontSize: 10,
						fontWeight: 600,
						color: theme.colors.textSecondary,
						letterSpacing: "0.06em",
					}}
				>
					OR PICK A SPECIFIC ONE
				</span>
				<div style={{ flex: 1, height: 1, background: theme.colors.divider1 }} />
			</div>

			{/* Tree */}
			<div style={{ maxHeight: 280, overflowY: "auto" }}>
				{rootIds.map((id) => (
					<div key={id} className="mb-2" style={{ opacity: isAllSelected ? 0.5 : 1 }}>
						<TreeNode
							nodeId={id}
							depth={0}
							nodeMap={nodeMap}
							childMap={childMap}
							ancestorIds={new Set()}
							selectedId={isAllSelected ? null : selected?.id}
							onSelect={isAllSelected ? () => {} : handleSelect}
							onToggle={handleToggle}
							onInfoClick={() => {}}
							checkedIds={null}
							deviceCheckedIds={null}
							onCheck={null}
							onDeviceCheck={null}
							onDeviceSelect={() => {}}
							onStoreDevices={() => {}}
							deviceListeners={deviceListeners}
							selectedDevice={null}
							hideDevices={true} // ← new prop
						/>
					</div>
				))}
			</div>
		</>
	);
};
const HierarchyPicker = ({ theme, selected, onSelect }) => {
	const { hierarchy, getDescendantHierarchy } = useHierarchy();

	const [nodeMap, setNodeMap] = useState(new Map());
	const [childMap, setChildMap] = useState({});
	const [rootIds, setRootIds] = useState([]);
	const [loading, setLoading] = useState(true);
	const deviceListeners = useRef({});

	// Sync incoming hierarchy → local nodeMap (same pattern as ManageHierarchy)
	useEffect(() => {
		const nodes = (hierarchy ?? [])
			.filter((n) => n && typeof n === "object" && (n._id || n.id))
			.map((n) => ({ ...n, id: n._id ?? n.id }));

		if (!nodes.length) {
			// Fetch roots if store is empty
			getDescendantHierarchy(null).finally(() => setLoading(false));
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
					...n,
					children_count: Math.max(existing?.children_count ?? 0, n.children_count ?? 0),
					has_children: existing?.has_children || n.has_children || n.children_count > 0,
				});
			});
			return next;
		});

		const roots = nodes.filter((n) => !n.parent_id);
		setRootIds(roots.map((n) => n._id));
		setLoading(false);
	}, [hierarchy]);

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

			const hasChildren = (node.children_count ?? 0) > 0;
			if (!hasChildren) {
				updateNode(id, { expanded: true });
				return;
			}

			updateNode(id, { expanded: true, loading: true });

			try {
				if (!node.childrenLoaded) {
					const res = await getDescendantHierarchy(id);
					const all = Array.isArray(res?.data?.data)
						? res.data.data
						: Array.isArray(res?.data)
							? res.data
							: [];

					// Only direct children of this node
					const children = all.filter((n) => n.parent_id === id);

					setNodeMap((prev) => {
						const next = new Map(prev);
						children.forEach((n) => {
							const existing = next.get(n._id);
							next.set(n._id, {
								expanded: existing?.expanded ?? false,
								loading: false,
								...n,
								childrenLoaded: existing?.childrenLoaded ?? false,
								children_count: existing?.children_count ?? n.children_count ?? 0,
							});
						});
						const cur = next.get(id);
						next.set(id, {
							...cur,
							loading: false,
							childrenLoaded: true,
							expanded: true,
							children_count: children.length,
							has_children: children.length > 0,
						});
						return next;
					});

					setChildMap((prev) => ({ ...prev, [id]: children.map((c) => c._id) }));
				}
			} catch {
				updateNode(id, { expanded: false, loading: false });
			} finally {
				updateNode(id, { loading: false });
			}
		},
		[nodeMap, updateNode, getDescendantHierarchy],
	);

	const handleSelect = useCallback(
		(node) => {
			const id = node._id ?? node.id;

			// Build the path by walking up parent_id
			const path = [];
			let cur = node;
			while (cur) {
				path.unshift(cur.name);
				cur = cur.parent_id ? nodeMap.get(cur.parent_id) : null;
			}

			onSelect({
				id,
				name: node.name,
				type: node.type,
				region: node.catagory,
				path: path.join(" / "),
			});
		},
		[nodeMap, onSelect],
	);

	const ancestorIds = new Set(); // not needed for picker

	if (loading) {
		return (
			<div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "8px 0" }}>
				{[1, 2, 3].map((i) => (
					<div
						key={`skel-${i}`}
						style={{
							height: 56,
							background: theme.colors.cardPassive,
							borderRadius: 12,
							animation: "ccmPulse 1.4s ease-in-out infinite",
						}}
					/>
				))}
				<style>{`@keyframes ccmPulse { 0%,100%{opacity:.5} 50%{opacity:1} }`}</style>
			</div>
		);
	}

	if (rootIds.length === 0) {
		return (
			<div
				style={{
					padding: "24px 12px",
					textAlign: "center",
					color: theme.colors.textSecondary,
					fontSize: 12,
				}}
			>
				No hierarchy found. Create one from the Hierarchy screen first.
			</div>
		);
	}

	const firstLevelType = nodeMap.get(rootIds[0])?.type ?? "Location";

	return (
		<div style={{ maxHeight: 340, overflowY: "auto", padding: "4px 2px 8px" }}>
			<SectionLabel type={firstLevelType} count={rootIds.length} />
			{rootIds.map((id) => {
				const node = nodeMap.get(id);
				const isSelected = selected?.id === id;
				return (
					<div
						key={id}
						className="hz-node mb-2"
						style={{
							borderRadius: 12,
							outline: isSelected ? `1.5px solid ${theme.colors.primaryBrand}` : "none",
							outlineOffset: -1,
						}}
					>
						<TreeNode
							nodeId={id}
							depth={0}
							nodeMap={nodeMap}
							childMap={childMap}
							ancestorIds={ancestorIds}
							selectedId={selected?.id}
							onSelect={handleSelect}
							onToggle={handleToggle}
							onInfoClick={() => {}}
							checkedIds={null}
							deviceCheckedIds={null}
							onCheck={null}
							onDeviceCheck={null}
							onDeviceSelect={() => {}}
							onStoreDevices={() => {}}
							deviceListeners={deviceListeners}
							selectedDevice={null}
						/>
					</div>
				);
			})}

			<p
				style={{
					fontSize: 10.5,
					color: theme.colors.textSecondary,
					marginTop: 10,
					lineHeight: 1.5,
					padding: "0 4px",
				}}
			>
				Tap the arrow to expand. Tap a row to select.
			</p>
		</div>
	);
};
// ─── Tariff editor (same as before, slightly compacted) ─────────────────────
const inputStyle = (theme) => ({
	flex: 1,
	minWidth: 0,
	height: 30,
	padding: "0 8px",
	border: `1px solid ${theme.colors.divider1}`,
	borderRadius: 7,
	background: theme.colors.cardPassive,
	fontSize: 12,
	color: theme.colors.textPrimary,
	outline: "none",
	fontVariantNumeric: "tabular-nums",
});

const TariffEditor = ({
	theme,
	location,
	slabs,
	setSlabs,
	currency,
	setCurrency,
	billMonth,
	setBillMonth,
}) => {
	const updateSlab = (id, field, value) =>
		setSlabs(slabs.map((s) => (s.id === id ? { ...s, [field]: value } : s)));
	const addSlab = () => {
		const last = slabs[slabs.length - 1];
		const nextFrom = last ? Number(last.to) + 1 : 1;
		setSlabs([...slabs, { id: Date.now(), from: nextFrom, to: nextFrom + 99, rate: "" }]);
	};
	const removeSlab = (id) => setSlabs(slabs.filter((s) => s.id !== id));

	return (
		<>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: 10,
					padding: "10px 12px",
					background: "rgba(201,146,42,0.08)",
					border: "1px solid rgba(201,146,42,0.25)",
					borderRadius: 10,
					marginBottom: 14,
				}}
			>
				<div
					style={{
						width: 30,
						height: 30,
						borderRadius: 8,
						background: "rgba(201,146,42,0.18)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						flexShrink: 0,
					}}
				>
					<Home size={14} color={theme.colors.primaryBrand} />
				</div>
				<div style={{ flex: 1, minWidth: 0 }}>
					<div
						style={{
							fontSize: 12,
							fontWeight: 600,
							color: theme.colors.textPrimary,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
						}}
					>
						{location?.name}
					</div>
					<div
						style={{
							fontSize: 10,
							color: theme.colors.textSecondary,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
						}}
					>
						{location?.path ?? location?.type}
					</div>
				</div>
			</div>

			<div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
				<div style={{ flex: 1 }}>
					<label
						style={{
							fontSize: 10,
							fontWeight: 600,
							color: theme.colors.textSecondary,
							letterSpacing: "0.04em",
							display: "block",
							marginBottom: 4,
						}}
					>
						BILL MONTH
					</label>
					<input
						type="month"
						value={billMonth}
						onChange={(e) => setBillMonth(e.target.value)}
						style={{
							width: "100%",
							height: 36,
							padding: "0 10px",
							background: theme.colors.card1,
							border: `1px solid ${theme.colors.divider1}`,
							borderRadius: 8,
							fontSize: 12,
							color: theme.colors.textPrimary,
							outline: "none",
						}}
					/>
				</div>
				<div style={{ width: 90 }}>
					<label
						style={{
							fontSize: 10,
							fontWeight: 600,
							color: theme.colors.textSecondary,
							letterSpacing: "0.04em",
							display: "block",
							marginBottom: 4,
						}}
					>
						CURRENCY
					</label>
					<select
						value={currency}
						onChange={(e) => setCurrency(e.target.value)}
						style={{
							width: "100%",
							height: 36,
							padding: "0 10px",
							background: theme.colors.card1,
							border: `1px solid ${theme.colors.divider1}`,
							borderRadius: 8,
							fontSize: 12,
							color: theme.colors.textPrimary,
							outline: "none",
							cursor: "pointer",
						}}
					>
						<option value="INR">₹ INR</option>
						<option value="USD">$ USD</option>
						<option value="EUR">€ EUR</option>
						<option value="AED">د.إ AED</option>
					</select>
				</div>
			</div>

			<label
				style={{
					fontSize: 10,
					fontWeight: 700,
					color: theme.colors.textSecondary,
					letterSpacing: "0.08em",
					display: "block",
					marginBottom: 8,
				}}
			>
				CONSUMPTION SLABS
			</label>

			<div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 10 }}>
				{slabs.map((s, idx) => (
					<div
						key={s.id}
						style={{
							display: "flex",
							alignItems: "center",
							gap: 8,
							padding: "10px 11px",
							background: theme.colors.card1,
							border: `1px solid ${theme.colors.divider1}`,
							borderRadius: 10,
						}}
					>
						<div
							style={{
								width: 22,
								height: 22,
								borderRadius: "50%",
								background: "rgba(201,146,42,0.1)",
								color: theme.colors.primaryBrand,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								fontSize: 10,
								fontWeight: 700,
								flexShrink: 0,
							}}
						>
							{idx + 1}
						</div>
						<div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
							<input
								type="number"
								value={s.from}
								onChange={(e) => updateSlab(s.id, "from", e.target.value)}
								placeholder="1"
								style={inputStyle(theme)}
							/>
							<span style={{ fontSize: 11, color: theme.colors.textSecondary, whiteSpace: "nowrap" }}>
								to
							</span>
							<input
								type="number"
								value={s.to}
								onChange={(e) => updateSlab(s.id, "to", e.target.value)}
								placeholder="100"
								style={inputStyle(theme)}
							/>
							<span style={{ fontSize: 11, color: theme.colors.textSecondary, whiteSpace: "nowrap" }}>
								@
							</span>
							<input
								type="number"
								step="0.01"
								value={s.rate}
								onChange={(e) => updateSlab(s.id, "rate", e.target.value)}
								placeholder="2.25"
								style={{ ...inputStyle(theme), maxWidth: 70 }}
							/>
						</div>
						{slabs.length > 1 && (
							<button
								type="button"
								onClick={() => removeSlab(s.id)}
								aria-label="Remove slab"
								style={{
									width: 26,
									height: 26,
									borderRadius: 7,
									background: "rgba(217,45,32,0.08)",
									border: "none",
									color: "#D92D20",
									cursor: "pointer",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									flexShrink: 0,
								}}
							>
								<Trash size={12} color="#D92D20" />
							</button>
						)}
					</div>
				))}
			</div>

			<button
				type="button"
				onClick={addSlab}
				style={{
					display: "inline-flex",
					alignItems: "center",
					gap: 5,
					padding: "7px 12px",
					border: `1px dashed ${theme.colors.primaryBrand}`,
					borderRadius: 999,
					background: "transparent",
					color: theme.colors.primaryBrand,
					fontSize: 12,
					fontWeight: 600,
					cursor: "pointer",
				}}
			>
				<Plus size={12} color={theme.colors.primaryBrand} />
				Add slab
			</button>

			<div
				style={{
					marginTop: 14,
					padding: "10px 12px",
					background: theme.colors.cardPassive,
					borderRadius: 10,
					display: "flex",
					gap: 8,
					alignItems: "flex-start",
				}}
			>
				<Bolt size={14} color={theme.colors.primaryBrand} />
				<p style={{ fontSize: 11, color: theme.colors.textSecondary, lineHeight: 1.5, margin: 0 }}>
					Enter ranges from your latest bill — units 1–100 at ₹2.25, 101–200 at ₹4.50, etc.
				</p>
			</div>
		</>
	);
};

// ─── Main modal ─────────────────────────────────────────────────────────────
const CostConfigModal = ({ open, onClose, onSave }) => {
	const { theme } = useTheme();
	const { getHierarchyLevels } = useHierarchy();

	const [step, setStep] = useState(1);
	const [levels, setLevels] = useState([]);
	const [selectedLevel, setSelectedLevel] = useState(null);
	const [selectedNode, setSelectedNode] = useState(null);
	const [billMonth, setBillMonth] = useState(() => {
		const d = new Date();
		return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
	});
	const [currency, setCurrency] = useState("INR");
	const [slabs, setSlabs] = useState([
		{ id: 1, from: 1, to: 100, rate: "" },
		{ id: 2, from: 101, to: 200, rate: "" },
	]);

	useEffect(() => {
		if (!open) return;
		setStep(1);
		setSelectedLevel(null);
		setSelectedNode(null);

		// Load levels
		getHierarchyLevels(false).then((res) => {
			const data = res?.data ?? [];
			const normalised = data.map((item) =>
				typeof item === "string" ? { value: item, type: item.toLowerCase() } : item,
			);
			setLevels(normalised);
		});

		const onKey = (e) => e.key === "Escape" && onClose?.();
		document.addEventListener("keydown", onKey);
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = "";
		};
	}, [open]);

	if (!open) return null;

	const stepLabels = [
		{ n: 1, label: "Level" },
		{ n: 2, label: "Location" },
		{ n: 3, label: "Tariff" },
	];

	const canContinue =
		step === 1
			? !!selectedLevel
			: step === 2
				? !!selectedNode
				: slabs.every((s) => s.from !== "" && s.to !== "" && s.rate !== "");

	const handlePrimary = () => {
		if (step < 3) {
			setStep(step + 1);
		} else {
			onSave?.({
				levelType: selectedLevel.value,
				levelIndex: selectedLevel.index,
				locationId: selectedNode.id,
				locationName: selectedNode.name,
				locationPath: selectedNode.path,
				billMonth,
				currency,
				slabs: slabs.map((s) => ({
					from: Number(s.from),
					to: Number(s.to),
					rate: Number(s.rate),
				})),
			});
			onClose?.();
		}
	};

	const modal = (
		<div
			role="dialog"
			aria-modal="true"
			onClick={onClose}
			style={{
				position: "fixed",
				inset: 0,
				background: "rgba(0,0,0,0.55)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				padding: 16,
				zIndex: 1000,
			}}
			{...elementProps("CostConfigModal")}
		>
			<div
				onClick={(e) => e.stopPropagation()}
				style={{
					width: "100%",
					maxWidth: 480,
					maxHeight: "92vh",
					background: theme.colors.card1,
					borderRadius: 18,
					display: "flex",
					flexDirection: "column",
					boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
					overflow: "hidden",
				}}
			>
				{/* Header */}
				<div
					style={{
						padding: "16px 20px 10px",
						display: "flex",
						alignItems: "flex-start",
						justifyContent: "space-between",
						gap: 12,
						flexShrink: 0,
					}}
				>
					<div>
						<h2
							style={{ fontSize: 16, fontWeight: 700, color: theme.colors.textPrimary, margin: 0 }}
						>
							Set electricity tariff
						</h2>
						<p style={{ fontSize: 11.5, color: theme.colors.textSecondary, marginTop: 3 }}>
							{step === 1
								? "Pick which level your bill applies to"
								: step === 2
									? `Pick the ${selectedLevel?.value} to tariff`
									: "Enter the latest bill slabs"}
						</p>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Close"
						style={{
							width: 26,
							height: 26,
							borderRadius: "50%",
							border: `1px solid ${theme.colors.divider1}`,
							background: theme.colors.card1,
							color: theme.colors.primaryBrand,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: "pointer",
							flexShrink: 0,
						}}
					>
						<XIcon size={13} color={theme.colors.primaryBrand} />
					</button>
				</div>

				{/* Step pills */}
				<div
					style={{
						display: "flex",
						gap: 6,
						padding: "6px",
						margin: "0 20px",
						background: theme.colors.cardPassive,
						borderRadius: 12,
						marginBottom: 12,
					}}
				>
					{stepLabels.map(({ n, label }) => (
						<div
							key={n}
							style={{
								flex: 1,
								height: 28,
								borderRadius: 8,
								background: step === n ? theme.colors.primaryBrand : "transparent",
								color:
									step === n
										? "#fff"
										: step > n
											? theme.colors.primaryBrand
											: theme.colors.textSecondary,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								fontSize: 10.5,
								fontWeight: 600,
								transition: "all 0.2s ease",
							}}
						>
							{step > n ? "✓ " : `${n}. `}
							{label}
						</div>
					))}
				</div>

				{/* Body */}
				<div style={{ flex: 1, overflowY: "auto", padding: "0 20px 14px" }}>
					{step === 1 ? (
						<LevelPicker
							theme={theme}
							levels={levels}
							selected={selectedLevel}
							onSelect={setSelectedLevel}
						/>
					) : step === 2 ? (
						<HierarchyPickerForLevel
							theme={theme}
							targetLevel={selectedLevel}
							selected={selectedNode}
							onSelect={setSelectedNode}
						/>
					) : (
						<TariffEditor
							theme={theme}
							location={selectedNode}
							slabs={slabs}
							setSlabs={setSlabs}
							currency={currency}
							setCurrency={setCurrency}
							billMonth={billMonth}
							setBillMonth={setBillMonth}
						/>
					)}
				</div>

				{/* Footer */}
				<div
					style={{
						padding: "12px 20px 16px",
						borderTop: `0.5px solid ${theme.colors.divider1}`,
						display: "flex",
						gap: 10,
						flexShrink: 0,
					}}
				>
					{step > 1 && (
						<button
							type="button"
							onClick={() => setStep(step - 1)}
							style={{
								height: 42,
								padding: "0 16px",
								borderRadius: 10,
								border: `1px solid ${theme.colors.divider1}`,
								background: theme.colors.card1,
								color: theme.colors.textPrimary,
								fontSize: 13,
								fontWeight: 600,
								cursor: "pointer",
								display: "flex",
								alignItems: "center",
								gap: 4,
							}}
						>
							<ChevronLeft size={13} color={theme.colors.textPrimary} />
							Back
						</button>
					)}
					<button
						type="button"
						onClick={handlePrimary}
						disabled={!canContinue}
						style={{
							flex: 1,
							height: 42,
							borderRadius: 10,
							background: canContinue ? theme.colors.primaryBrand : theme.colors.cardPassive,
							border: "none",
							color: canContinue ? "#fff" : theme.colors.textSecondary,
							fontSize: 13,
							fontWeight: 600,
							cursor: canContinue ? "pointer" : "not-allowed",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: 6,
						}}
					>
						{step < 3 ? (
							<>
								Continue
								<ChevronRight size={13} color={canContinue ? "#fff" : theme.colors.textSecondary} />
							</>
						) : (
							<>
								<Check size={13} color="#fff" />
								Save tariff
							</>
						)}
					</button>
				</div>
			</div>
		</div>
	);

	return createPortal(modal, document.body);
};

export default CostConfigModal;
