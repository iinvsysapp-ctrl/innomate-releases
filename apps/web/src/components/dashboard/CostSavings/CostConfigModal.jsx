// components/dashboard/CostSavings/CostConfigModal.jsx
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
	useTheme,
	elementProps,
	useHierarchy,
	getEnergyCost,
	LocationIcon,
	storage,
} from "@packages/shared";
import SectionLabel from "../../hierarchy/SectionLabel";
import TreeNode from "../../hierarchy/TreeNode";
import { useSelector } from "react-redux";

// ─── Icons ────────────────────────────────────────────────────────────────────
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
		style={{ pointerEvents: "none", display: "block", flexShrink: 0 }}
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
const ChevronDown = (p) => <Icon {...p} d={<polyline points="6 9 12 15 18 9" />} />;
const ChevronUp = (p) => <Icon {...p} d={<polyline points="18 15 12 9 6 15" />} />;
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
const Bolt = (p) => (
	<Icon {...p} d={<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />} />
);
const Calendar = (p) => (
	<Icon
		{...p}
		d={
			<>
				<rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
				<line x1="16" y1="2" x2="16" y2="6" />
				<line x1="8" y1="2" x2="8" y2="6" />
				<line x1="3" y1="10" x2="21" y2="10" />
			</>
		}
	/>
);
const RefreshCw = (p) => (
	<Icon
		{...p}
		d={
			<>
				<polyline points="23 4 23 10 17 10" />
				<polyline points="1 20 1 14 7 14" />
				<path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
			</>
		}
	/>
);
const AlertCircle = (p) => (
	<Icon
		{...p}
		d={
			<>
				<circle cx="12" cy="12" r="10" />
				<line x1="12" y1="8" x2="12" y2="12" />
				<line x1="12" y1="16" x2="12.01" y2="16" />
			</>
		}
	/>
);

// ─── Spinner ──────────────────────────────────────────────────────────────────
const Spinner = ({ size = 14, color = "#fff" }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2.5"
		strokeLinecap="round"
		style={{ animation: "ccmSpin 0.7s linear infinite" }}
	>
		<style>{`@keyframes ccmSpin { to { transform: rotate(360deg); } }`}</style>
		<path d="M12 2a10 10 0 0 1 10 10" />
	</svg>
);

// ─── Currency helper ──────────────────────────────────────────────────────────
const CURRENCY_SYMBOL = { INR: "₹", USD: "$", EUR: "€", AED: "د.إ" };
const sym = (c) => CURRENCY_SYMBOL[c] ?? c;

// ─── Step 0: Tariff Review List ───────────────────────────────────────────────
const MONTH_NAMES_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MONTH_NAMES_FULL  = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const getTariffMonthMeta = (item) => {
	if (item.month && item.year) {
		const m = Number(item.month), y = Number(item.year);
		return { sortKey: y * 100 + m, label: `${MONTH_NAMES_FULL[(m-1)%12]} ${y}` };
	}
	const d = new Date(item.updatedAt ?? item.createdAt);
	if (!isNaN(d)) {
		return { sortKey: d.getFullYear() * 100 + d.getMonth() + 1, label: `${MONTH_NAMES_FULL[d.getMonth()]} ${d.getFullYear()}` };
	}
	return { sortKey: 0, label: "Unknown period" };
};

const buildGroups = (items) => {
	const map = new Map();
	for (const item of items) {
		const meta = getTariffMonthMeta(item);
		if (!map.has(meta.sortKey)) map.set(meta.sortKey, { sortKey: meta.sortKey, label: meta.label, items: [] });
		map.get(meta.sortKey).items.push(item);
	}
	return [...map.values()].sort((a, b) => b.sortKey - a.sortKey);
};

// ── Shared tariff card ─────────────────────────────────────────────────────────
const TariffCard = ({ item, theme, isDark, expandedId, setExpandedId, onEditTariff }) => {
	const isExpanded = expandedId === item._id;
	const { currency, slabs = [], location_name, location_path } = item;
	const loc = Array.isArray(location_path)
		? location_path.join(" › ")
		: (location_path ?? location_name ?? "—");

	return (
		<div className="ccm-tc" style={{
			background: theme.colors.card1,
			border: `1px solid ${theme.colors.divider1}`,
			borderRadius: 10, overflow: "hidden", flexShrink: 0,
		}}>
			<div style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 11px" }}>
				<div style={{
					width: 30, height: 30, borderRadius: 8, flexShrink: 0,
					background: isDark ? "rgba(201,146,42,0.15)" : "rgba(201,146,42,0.1)",
					display: "flex", alignItems: "center", justifyContent: "center",
				}}>
					<Bolt size={13} color={theme.colors.primaryBrand} />
				</div>
				<div style={{ flex: 1, minWidth: 0 }}>
					<div style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
						<LocationIcon size={10} color={theme.colors.textSecondary} />
						<span style={{ fontSize: 12, fontWeight: 600, color: theme.colors.textPrimary, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
							{loc}
						</span>
					</div>
					<div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
						<span style={{ padding: "1px 6px", borderRadius: 999, background: isDark ? "rgba(201,146,42,0.14)" : "rgba(201,146,42,0.1)", fontSize: 10, fontWeight: 700, color: theme.colors.primaryBrand }}>
							{sym(currency)} {currency}
						</span>
						<span style={{ fontSize: 10, color: theme.colors.textSecondary }}>
							{slabs.length} slab{slabs.length !== 1 ? "s" : ""}
						</span>
						{slabs[0] && (
							<span style={{ fontSize: 10, color: theme.colors.textSecondary }}>
								from {sym(currency)}&thinsp;{Number(slabs[0].cost_per_kwh).toFixed(2)}/kWh
							</span>
						)}
					</div>
				</div>
				<button type="button" onClick={() => onEditTariff?.(item)} aria-label="Edit tariff"
					style={{ width: 26, height: 26, borderRadius: 7, flexShrink: 0, border: `1px solid ${theme.colors.primaryBrand}55`, background: `${theme.colors.primaryBrand}12`, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "background 0.15s" }}
					onMouseEnter={(e) => { e.currentTarget.style.background = `${theme.colors.primaryBrand}22`; }}
					onMouseLeave={(e) => { e.currentTarget.style.background = `${theme.colors.primaryBrand}12`; }}
				>
					<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={theme.colors.primaryBrand} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
						<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
						<path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
					</svg>
				</button>
				<button type="button" onClick={() => setExpandedId(isExpanded ? null : item._id)}
					style={{ width: 26, height: 26, borderRadius: 7, flexShrink: 0, border: `1px solid ${theme.colors.divider1}`, background: theme.colors.card2, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
				>
					{isExpanded ? <ChevronUp size={12} color={theme.colors.textSecondary} /> : <ChevronDown size={12} color={theme.colors.textSecondary} />}
				</button>
			</div>
			<div style={{ maxHeight: isExpanded ? 400 : 0, overflow: "hidden", transition: "max-height 0.22s ease" }}>
				<div style={{ padding: "0 11px 10px", borderTop: `1px solid ${theme.colors.divider1}` }}>
					<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4, padding: "8px 2px 4px" }}>
						{["From (kWh)", "To (kWh)", `Rate (${sym(currency)}/kWh)`].map((h) => (
							<span key={h} style={{ fontSize: 9, fontWeight: 700, color: theme.colors.textSecondary, letterSpacing: "0.05em", textTransform: "uppercase" }}>{h}</span>
						))}
					</div>
					{slabs.map((s, idx) => (
						<div key={idx} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4, padding: "5px 2px", borderTop: `1px solid ${theme.colors.divider1}`, alignItems: "center" }}>
							<span style={{ fontSize: 11.5, fontVariantNumeric: "tabular-nums", color: theme.colors.textPrimary }}>{s.from_kwh ?? 0}</span>
							<span style={{ fontSize: 11.5, fontVariantNumeric: "tabular-nums", color: theme.colors.textPrimary }}>{s.to_kwh === null ? "∞" : s.to_kwh}</span>
							<span style={{ fontSize: 11.5, fontVariantNumeric: "tabular-nums", fontWeight: 600, color: theme.colors.primaryBrand }}>{sym(currency)}&thinsp;{Number(s.cost_per_kwh).toFixed(2)}</span>
						</div>
					))}
				</div>
			</div>
		</div>
	);
};

// ── Month group header ─────────────────────────────────────────────────────────
const MonthGroupHeader = ({ label, count, collapsed, onToggle, isDark, theme }) => (
	<button type="button"
		onClick={(e) => { e.preventDefault(); e.stopPropagation(); onToggle(); }}
		style={{
			display: "flex", alignItems: "center", gap: 8, width: "100%",
			background: "none", border: "none", cursor: "pointer", padding: "8px 0 6px",
		}}
	>
		<div style={{ width: 26, height: 26, borderRadius: 7, flexShrink: 0, background: isDark ? "rgba(201,146,42,0.18)" : "rgba(201,146,42,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
			<Calendar size={12} color={theme.colors.primaryBrand} />
		</div>
		<span style={{ fontSize: 13, fontWeight: 700, color: theme.colors.textPrimary }}>{label}</span>
		<span style={{ fontSize: 10, fontWeight: 700, color: isDark ? "rgba(201,163,95,0.7)" : "#8B6310", background: isDark ? "rgba(201,146,42,0.12)" : "rgba(201,146,42,0.1)", border: `1px solid ${isDark ? "rgba(201,146,42,0.2)" : "rgba(201,146,42,0.22)"}`, borderRadius: 999, padding: "1px 7px" }}>
			{count} {count === 1 ? "tariff" : "tariffs"}
		</span>
		<div style={{ flex: 1, height: 1, background: isDark ? "rgba(201,146,42,0.14)" : "rgba(201,146,42,0.18)" }} />
		{collapsed ? <ChevronDown size={12} color={theme.colors.textSecondary} /> : <ChevronUp size={12} color={theme.colors.textSecondary} />}
	</button>
);

// ── All-Tariffs full-screen overlay ───────────────────────────────────────────
const AllTariffsOverlay = ({ theme, tariffs, onClose, onEditTariff }) => {
	const isDark = theme.mode === "dark";
	const [search, setSearch] = useState("");
	const [expandedId, setExpandedId] = useState(null);
	const [collapsedMonths, setCollapsedMonths] = useState({});

	const filtered = tariffs.filter((t) => {
		if (!search.trim()) return true;
		const q = search.toLowerCase();
		const loc = Array.isArray(t.location_path) ? t.location_path.join(" ").toLowerCase() : (t.location_path ?? t.location_name ?? "").toLowerCase();
		return loc.includes(q) || getTariffMonthMeta(t).label.toLowerCase().includes(q) || (t.currency ?? "").toLowerCase().includes(q);
	});
	const groups = buildGroups(filtered);

	const toggleMonth = (key) => setCollapsedMonths((prev) => ({ ...prev, [key]: !prev[key] }));

	// Close on Escape
	useEffect(() => {
		const h = (e) => { if (e.key === "Escape") onClose(); };
		window.addEventListener("keydown", h);
		return () => window.removeEventListener("keydown", h);
	}, [onClose]);

	return createPortal(
		<div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px 12px" }}
			onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
		>
			<style>{`
				@keyframes ccmFadeIn { from { opacity: 0; transform: scale(0.96) translateY(8px); } to { opacity: 1; transform: scale(1) translateY(0); } }
				.ccm-ov::-webkit-scrollbar { width: 4px; }
				.ccm-ov::-webkit-scrollbar-track { background: transparent; }
				.ccm-ov::-webkit-scrollbar-thumb { background: rgba(201,146,42,0.25); border-radius: 99px; }
				.ccm-tc { transition: border-color 0.15s ease; }
				.ccm-tc:hover { border-color: rgba(201,146,42,0.45) !important; }
			`}</style>

			{/* Backdrop */}
			<div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(3px)" }} onClick={onClose} />

			{/* Panel — centered, fully visible */}
			<div style={{
				position: "relative", zIndex: 1,
				width: "100%", maxWidth: 480,
				maxHeight: "calc(100vh - 40px)",
				background: isDark ? "#111" : "#fff",
				borderRadius: 20,
				display: "flex", flexDirection: "column",
				overflow: "hidden",
				boxShadow: "0 8px 48px rgba(0,0,0,0.28)",
				animation: "ccmFadeIn 0.22s cubic-bezier(0.22,1,0.36,1) both",
			}}>
				{/* Header */}
				<div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 18px 12px", borderBottom: `1px solid ${theme.colors.divider1}`, flexShrink: 0 }}>
					<button type="button" onClick={onClose} style={{ width: 32, height: 32, borderRadius: 9, border: `1px solid ${theme.colors.divider1}`, background: theme.colors.card2, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
						<ChevronLeft size={14} color={theme.colors.textPrimary} />
					</button>
					<div style={{ flex: 1 }}>
						<p style={{ fontSize: 15, fontWeight: 700, color: theme.colors.textPrimary, margin: 0 }}>All Tariffs</p>
						<p style={{ fontSize: 11, color: theme.colors.textSecondary, margin: 0 }}>
							{tariffs.length} tariff{tariffs.length !== 1 ? "s" : ""} across {buildGroups(tariffs).length} month{buildGroups(tariffs).length !== 1 ? "s" : ""}
						</p>
					</div>
				</div>

				{/* Search */}
				<div style={{ padding: "10px 18px 0", flexShrink: 0 }}>
					<div style={{ position: "relative" }}>
						<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={theme.colors.textSecondary} strokeWidth="2" strokeLinecap="round"
							style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}
						>
							<circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
						</svg>
						<input type="text" placeholder="Search location, month or currency…" value={search} onChange={(e) => setSearch(e.target.value)}
							style={{ width: "100%", boxSizing: "border-box", padding: "8px 32px 8px 32px", fontSize: 12.5, borderRadius: 10, border: `1px solid ${theme.colors.divider1}`, background: theme.colors.card2, color: theme.colors.textPrimary, outline: "none" }}
						/>
						{search && (
							<button type="button" onClick={() => setSearch("")} style={{ position: "absolute", right: 9, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", padding: 2 }}>
								<XIcon size={12} color={theme.colors.textSecondary} />
							</button>
						)}
					</div>
					{search.trim() && (
						<p style={{ fontSize: 10.5, color: theme.colors.textSecondary, margin: "6px 0 0" }}>
							{filtered.length} of {tariffs.length} tariff{tariffs.length !== 1 ? "s" : ""} match
						</p>
					)}
				</div>

				{/* Body — scrollable grouped list */}
				<div className="ccm-ov" style={{ flex: 1, overflowY: "auto", padding: "10px 18px 24px" }}>
					{groups.length === 0 && (
						<div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, paddingTop: 48, textAlign: "center" }}>
							<p style={{ fontSize: 13, fontWeight: 600, color: theme.colors.textPrimary, margin: 0 }}>No tariffs match "{search}"</p>
							<button type="button" onClick={() => setSearch("")} style={{ fontSize: 11, color: theme.colors.primaryBrand, background: "none", border: "none", cursor: "pointer", padding: 0 }}>Clear search</button>
						</div>
					)}

					{groups.map((group, gi) => {
						const collapsed = !!collapsedMonths[group.sortKey];
						return (
							<div key={group.sortKey} style={{ marginBottom: gi < groups.length - 1 ? 20 : 0 }}>
								<MonthGroupHeader
									label={group.label}
									count={group.items.length}
									collapsed={collapsed}
									onToggle={() => toggleMonth(group.sortKey)}
									isDark={isDark}
									theme={theme}
								/>
								{/* Cards */}
								{!collapsed && (
									<div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
										{group.items.map((item) => (
											<TariffCard
												key={item._id}
												item={item}
												theme={theme}
												isDark={isDark}
												expandedId={expandedId}
												setExpandedId={setExpandedId}
												onEditTariff={(t) => { onEditTariff?.(t); onClose(); }}
											/>
										))}
									</div>
								)}
							</div>
						);
					})}
				</div>
			</div>
		</div>,
		document.body,
	);
};

// ── Step 0 ────────────────────────────────────────────────────────────────────
const TariffReviewStep = ({ theme, userId, onAddNew, refreshKey, onEditTariff }) => {
	const [tariffs, setTariffs] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [expandedId, setExpandedId] = useState(null);
	const [showAll, setShowAll] = useState(false);
	const [collapsedMonths, setCollapsedMonths] = useState({});
	const isDark = theme.mode === "dark";

	const toggleMonth = (key) => setCollapsedMonths((prev) => ({ ...prev, [key]: !prev[key] }));

	const fetchTariffs = useCallback(async () => {
		if (!userId) return;
		setLoading(true);
		setError(null);
		try {
			const response = await getEnergyCost(userId);
			if (response?.success == true) {
				const raw = response?.data ?? [];
				setTariffs(Array.isArray(raw) ? raw : raw ? [raw] : []);
			} else {
				setError(response?.data?.message ?? "Failed to load tariffs.");
			}
		} catch {
			setError("Could not load tariffs. Tap refresh to try again.");
		} finally {
			setLoading(false);
		}
	}, [userId]);

	useEffect(() => { fetchTariffs(); }, [fetchTariffs, refreshKey]);

	// Preview: all groups newest-first, but cap display to PREVIEW_MONTHS recent groups
	const PREVIEW_MONTHS = 2;
	const allGroups = buildGroups(tariffs);
	const previewGroups = allGroups.slice(0, PREVIEW_MONTHS);
	const hiddenMonthCount = allGroups.length - PREVIEW_MONTHS;
	const hiddenTariffCount = tariffs.length - previewGroups.reduce((s, g) => s + g.items.length, 0);

	return (
		<>
			<style>{`
				@keyframes ccmPulse { 0%,100%{opacity:.45} 50%{opacity:1} }
				@keyframes ccmSpinR { to { transform: rotate(360deg); } }
				.ccm-ts::-webkit-scrollbar { width: 4px; }
				.ccm-ts::-webkit-scrollbar-track { background: transparent; }
				.ccm-ts::-webkit-scrollbar-thumb { background: rgba(201,146,42,0.25); border-radius: 99px; }
				.ccm-tc { transition: border-color 0.15s ease; }
				.ccm-tc:hover { border-color: rgba(201,146,42,0.45) !important; }
			`}</style>

			{/* Portal overlay */}
			{showAll && (
				<AllTariffsOverlay
					theme={theme}
					tariffs={tariffs}
					onClose={() => setShowAll(false)}
					onEditTariff={onEditTariff}
				/>
			)}

			{/* ── Header ── */}
			<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
				<div style={{ display: "flex", alignItems: "center", gap: 7 }}>
					<p style={{ fontSize: 11, fontWeight: 700, color: theme.colors.textSecondary, letterSpacing: "0.08em", margin: 0 }}>SAVED TARIFFS</p>
					{!loading && tariffs.length > 0 && (
						<span style={{ fontSize: 10, fontWeight: 700, color: theme.colors.primaryBrand, background: `${theme.colors.primaryBrand}18`, border: `1px solid ${theme.colors.primaryBrand}33`, borderRadius: 999, padding: "1px 7px", lineHeight: 1.6 }}>
							{tariffs.length}
						</span>
					)}
				</div>
				<button type="button" onClick={fetchTariffs} disabled={loading} aria-label="Refresh tariffs"
					style={{ width: 26, height: 26, borderRadius: 7, border: `1px solid ${theme.colors.divider1}`, background: theme.colors.card2, display: "flex", alignItems: "center", justifyContent: "center", cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.5 : 1 }}
				>
					<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={theme.colors.textSecondary} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
						style={{ animation: loading ? "ccmSpinR 0.7s linear infinite" : "none" }}
					>
						<polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
						<path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
					</svg>
				</button>
			</div>

			{/* ── Loading skeletons ── */}
			{loading && (
				<div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
					{[1, 2].map((g) => (
						<div key={g}>
							<div style={{ height: 11, width: 100, borderRadius: 6, marginBottom: 8, background: theme.colors.card2, animation: `ccmPulse ${1.3 + g * 0.1}s ease-in-out infinite` }} />
							{[1, 2].map((i) => (
								<div key={i} style={{ height: 58, borderRadius: 10, marginBottom: 6, background: theme.colors.card2, animation: `ccmPulse ${1.2 + i * 0.15}s ease-in-out infinite` }} />
							))}
						</div>
					))}
				</div>
			)}

			{/* ── Error ── */}
			{!loading && error && (
				<div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", marginBottom: 14, background: "rgba(217,45,32,0.06)", border: "1px solid rgba(217,45,32,0.2)", borderRadius: 10, fontSize: 12, color: "#D92D20" }}>
					<AlertCircle size={13} color="#D92D20" />{error}
				</div>
			)}

			{/* ── Empty state ── */}
			{!loading && !error && tariffs.length === 0 && (
				<div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "28px 16px", marginBottom: 14, background: theme.colors.card2, borderRadius: 14, textAlign: "center" }}>
					<div style={{ width: 44, height: 44, borderRadius: 13, background: "rgba(201,146,42,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
						<Bolt size={20} color={theme.colors.primaryBrand} />
					</div>
					<p style={{ fontSize: 13, fontWeight: 600, color: theme.colors.textPrimary, margin: "0 0 2px" }}>No tariffs configured yet</p>
					<p style={{ fontSize: 11, color: theme.colors.textSecondary, margin: 0, lineHeight: 1.5 }}>Add your first electricity tariff below to start tracking energy costs accurately.</p>
				</div>
			)}

			{/* ── Preview: most recent month groups ── */}
			{!loading && !error && previewGroups.length > 0 && (
				<div style={{ display: "flex", flexDirection: "column", gap: 0, marginBottom: 10 }}>
					{previewGroups.map((group, gi) => {
						const collapsed = !!collapsedMonths[group.sortKey];
						return (
							<div key={group.sortKey} style={{ marginBottom: gi < previewGroups.length - 1 ? 14 : 8 }}>
								<MonthGroupHeader
									label={group.label}
									count={group.items.length}
									collapsed={collapsed}
									onToggle={() => toggleMonth(group.sortKey)}
									isDark={isDark}
									theme={theme}
								/>
								{!collapsed && (
									<div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
										{group.items.map((item) => (
											<TariffCard key={item._id} item={item} theme={theme} isDark={isDark} expandedId={expandedId} setExpandedId={setExpandedId} onEditTariff={onEditTariff} />
										))}
									</div>
								)}
							</div>
						);
					})}

					{/* View all banner — shown when there are hidden months */}
					{hiddenMonthCount > 0 && (
						<button type="button" onClick={() => setShowAll(true)}
							style={{
								display: "flex", alignItems: "center", justifyContent: "space-between",
								width: "100%", padding: "11px 14px",
								background: isDark ? "rgba(201,146,42,0.07)" : "rgba(201,146,42,0.06)",
								border: `1px dashed ${isDark ? "rgba(201,146,42,0.3)" : "rgba(201,146,42,0.35)"}`,
								borderRadius: 10, cursor: "pointer",
								transition: "background 0.15s",
							}}
							onMouseEnter={(e) => { e.currentTarget.style.background = isDark ? "rgba(201,146,42,0.12)" : "rgba(201,146,42,0.1)"; }}
							onMouseLeave={(e) => { e.currentTarget.style.background = isDark ? "rgba(201,146,42,0.07)" : "rgba(201,146,42,0.06)"; }}
						>
							<div style={{ display: "flex", alignItems: "center", gap: 9 }}>
								<div style={{ width: 28, height: 28, borderRadius: 8, background: isDark ? "rgba(201,146,42,0.15)" : "rgba(201,146,42,0.12)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
									<Calendar size={13} color={theme.colors.primaryBrand} />
								</div>
								<div style={{ textAlign: "left" }}>
									<p style={{ fontSize: 12, fontWeight: 700, color: theme.colors.textPrimary, margin: 0 }}>
										+{hiddenTariffCount} more tariff{hiddenTariffCount !== 1 ? "s" : ""}
									</p>
									<p style={{ fontSize: 10.5, color: theme.colors.textSecondary, margin: 0 }}>
										across {hiddenMonthCount} older month{hiddenMonthCount !== 1 ? "s" : ""}
									</p>
								</div>
							</div>
							<div style={{ display: "flex", alignItems: "center", gap: 4 }}>
								<span style={{ fontSize: 11, fontWeight: 600, color: theme.colors.primaryBrand }}>View all</span>
								<ChevronRight size={13} color={theme.colors.primaryBrand} />
							</div>
						</button>
					)}

					{/* View all button even when only 1-2 months but many tariffs */}
					{hiddenMonthCount === 0 && tariffs.length > 0 && (
						<button type="button" onClick={() => setShowAll(true)}
							style={{ display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", cursor: "pointer", padding: "4px 2px", color: theme.colors.primaryBrand, fontSize: 11, fontWeight: 600 }}
						>
							View all in full screen <ChevronRight size={12} color={theme.colors.primaryBrand} />
						</button>
					)}
				</div>
			)}

			{/* ── Divider before Add button ── */}
			<div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
				<div style={{ flex: 1, height: 1, background: theme.colors.divider1 }} />
				<span style={{ fontSize: 10, fontWeight: 600, color: theme.colors.textSecondary, letterSpacing: "0.06em" }}>ADD NEW</span>
				<div style={{ flex: 1, height: 1, background: theme.colors.divider1 }} />
			</div>

			<p style={{ fontSize: 10.5, color: theme.colors.textSecondary, lineHeight: 1.5, margin: "8px 0 0" }}>
				Tap <strong style={{ color: theme.colors.textPrimary }}>Set up tariff</strong> below to add a new electricity tariff for a location.
			</p>
		</>
	);
};

// ─── LevelPicker ──────────────────────────────────────────────────────────────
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
									background: isSelected ? "rgba(201,146,42,0.16)" : theme.colors.card2,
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

// ─── HierarchyPickerForLevel ──────────────────────────────────────────────────
const HierarchyPickerForLevel = ({ theme, targetLevel, selected, onSelect, onChangeLevel }) => {
	const { hierarchy, getDescendantHierarchy } = useHierarchy();
	const [nodeMap, setNodeMap] = useState(new Map());
	const [childMap, setChildMap] = useState({});
	const [rootIds, setRootIds] = useState([]);
	const [loading, setLoading] = useState(true);
	const deviceListeners = useRef({});

	useEffect(() => {
		const nodes = (hierarchy ?? [])
			.filter((n) => n && typeof n === "object" && (n._id || n.id))
			.map((n) => ({ ...n, id: n._id ?? n.id }));

		if (!nodes.length) {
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
					const children = all.filter((n) => n.parent_id === id);
					setNodeMap((prev) => {
						const next = new Map(prev);
						children.forEach((n) => {
							const existing = next.get(n._id);
							next.set(n._id, {
								expanded: false,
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
			const path = [];
			let cur = node;
			while (cur) {
				path.unshift(cur.name);
				cur = cur.parent_id ? nodeMap.get(cur.parent_id) : null;
			}
			onSelect({ id, name: node.name, type: node.type, path: path.join(" / ") });
		},
		[nodeMap, onSelect],
	);

	const isAllSelected = selected?.applyToAll === true;

	const handleSelectAll = () => {
		if (isAllSelected) {
			onSelect(null);
			return;
		}
		onSelect({
			id: "__ALL__",
			name: `All ${targetLevel.value}s`,
			type: targetLevel.value,
			path: `All ${targetLevel.value}s`,
			applyToAll: true,
			levelIndex: targetLevel.index,
			levelRootId: rootIds[0] ?? null,
		});
	};

	if (loading) {
		return (
			<div style={{ display: "flex", flexDirection: "column", gap: 6, padding: "8px 0" }}>
				{[1, 2, 3].map((i) => (
					<div
						key={`skel-${i}`}
						style={{
							height: 56,
							background: theme.colors.card2,
							borderRadius: 12,
							animation: "ccmPulse 1.4s ease-in-out infinite",
						}}
					/>
				))}
				<style>{`@keyframes ccmPulse { 0%,100%{opacity:.5} 50%{opacity:1} }`}</style>
			</div>
		);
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
				<span style={{ flex: 1 }}>
					Pick one <strong>{targetLevel.value}</strong>, or apply to all of them.
				</span>
				{onChangeLevel && (
					<button
						type="button"
						onClick={onChangeLevel}
						style={{
							flexShrink: 0,
							background: "none",
							border: "none",
							padding: 0,
							color: theme.colors.primaryBrand,
							fontSize: 11,
							fontWeight: 700,
							textDecoration: "underline",
							cursor: "pointer",
						}}
					>
						Change level
					</button>
				)}
			</div>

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
						background: isAllSelected ? "rgba(201,146,42,0.18)" : theme.colors.card2,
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
							hideDevices={true}
							selectableType={targetLevel.value}
						/>
					</div>
				))}
			</div>
		</>
	);
};

// ─── TariffEditor ─────────────────────────────────────────────────────────────
const inputStyle = (theme) => ({
	flex: 1,
	minWidth: 0,
	height: 30,
	padding: "0 8px",
	border: `1px solid ${theme.colors.divider1}`,
	borderRadius: 7,
	background: theme.colors.card2,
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
			{/* Location chip */}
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

			{/* Bill month + currency */}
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
					{/* Read-only — bill month is derived, not user-editable */}
					<input
						type="month"
						value={billMonth}
						readOnly
						tabIndex={-1}
						style={{
							width: "100%",
							height: 36,
							padding: "0 10px",
							background: theme.colors.card2,
							border: `1px solid ${theme.colors.divider1}`,
							borderRadius: 8,
							fontSize: 12,
							color: theme.colors.textPrimary,
							outline: "none",
							pointerEvents: "none",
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

			{/* Slabs */}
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
					background: theme.colors.card2,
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

// ─── Main modal ───────────────────────────────────────────────────────────────
/**
 * Props:
 *   open        {boolean}
 *   onClose     {function}
 *   onSave      {async function}  — from useCostConfig hook
 *   saving      {boolean}
 *   saveError   {string|null}
 */
// ─── Remembered tariff level (per user) ────────────────────────────────────
// Once the user picks a level (e.g. "Apartment"), future setups default to it
// and skip straight to the location step — Back still lets them change it.
// Uses the cross-platform `storage` helper from @packages/shared (localStorage
// on web, AsyncStorage on mobile) so both apps share one persistence path.
const rememberedLevelKey = (userId) => `tariffLastSelectedLevel_${userId}`;
const getRememberedLevel = (userId) => storage.getItem(rememberedLevelKey(userId));
const setRememberedLevel = (userId, level) =>
	level ? storage.setItem(rememberedLevelKey(userId), level) : storage.removeItem(rememberedLevelKey(userId));

const CostConfigModal = ({ open, onClose, onSave, saving = false, saveError = null }) => {
	const userId = useSelector((s) => s.user_state.user_id);

	const { theme } = useTheme();
	const { getHierarchyLevels } = useHierarchy();

	const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1280);
	useEffect(() => {
		const handler = () => setWidth(window.innerWidth);
		window.addEventListener("resize", handler);
		return () => window.removeEventListener("resize", handler);
	}, []);
	const isDesktop = width >= 1024;

	// step 0 = review list, 1 = level, 2 = location, 3 = tariff editor
	const [step, setStep] = useState(0);
	const [refreshKey, setRefreshKey] = useState(0);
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

	const [isEditMode, setIsEditMode] = useState(false);
	// True while the level step was auto-skipped via the remembered level —
	// tells Back to return to the review list rather than to a step the user
	// never actually saw this time around.
	const [levelWasSkipped, setLevelWasSkipped] = useState(false);
	// Level the user is about to switch to, pending confirmation that it's ok
	// to discard the location already picked for the old level.
	const [pendingLevelChange, setPendingLevelChange] = useState(null);

	useEffect(() => {
		if (!open) return;

		// Always reset to review screen when modal opens
		setIsEditMode(false);
		setLevelWasSkipped(false);
		setPendingLevelChange(null);
		setStep(0);
		setSelectedLevel(null);
		getRememberedLevel(userId).then((level) => level && setSelectedLevel(level));
		setSelectedNode(null);
		setSlabs([
			{ id: 1, from: 1, to: 100, rate: "" },
			{ id: 2, from: 101, to: 200, rate: "" },
		]);
		setCurrency("INR");
		setBillMonth(() => {
			const d = new Date();
			return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
		});

		getHierarchyLevels(false).then((res) => {
			const raw = res?.data ?? [];
			setLevels(
				raw.map((item) =>
					typeof item === "string" ? { value: item, type: item.toLowerCase() } : item,
				),
			);
		});

		const onKey = (e) => e.key === "Escape" && onClose?.();
		document.addEventListener("keydown", onKey);
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKey);
			document.body.style.overflow = "";
		};
	}, [open]); // eslint-disable-line react-hooks/exhaustive-deps

	if (!open) return null;

	// Step pills only shown for steps 1–3
	const stepLabels = [
		{ n: 1, label: "Level" },
		{ n: 2, label: "Location" },
		{ n: 3, label: "Tariff" },
	];

	const canContinue =
		step === 0
			? true
			: step === 1
				? !!selectedLevel
				: step === 2
					? !!selectedNode
					: slabs.every((s) => s.from !== "" && s.to !== "" && s.rate !== "");

	const handlePrimary = () => {
		if (step === 0) {
			// Level already remembered from a previous setup — skip straight to location
			const skipping = !!selectedLevel;
			setLevelWasSkipped(skipping);
			setStep(skipping ? 2 : 1);
			return;
		}
		if (step < 3) {
			if (step === 1) {
				setLevelWasSkipped(false);
				setRememberedLevel(userId, selectedLevel);
			}
			setStep(step + 1);
			return;
		}
		// Step 3 → save (same upsert endpoint works for both add & edit)
		onSave?.({
			levelType: selectedLevel?.value ?? null,
			levelIndex: selectedLevel?.index ?? null,
			locationId: selectedNode?.id,
			levelRootId: selectedNode?.levelRootId ?? null,
			locationName: selectedNode?.name,
			locationPath: selectedNode?.path,
			applyToAll: selectedNode?.applyToAll ?? false,
			billMonth,
			currency,
			slabs: slabs.map((s) => ({ from: Number(s.from), to: Number(s.to), rate: Number(s.rate) })),
		});
		setRefreshKey((k) => k + 1);
	};

	const handleBack = () => {
		if (step === 1 || (step === 3 && isEditMode) || (step === 2 && levelWasSkipped)) {
			setStep(0);
			setIsEditMode(false);
			setLevelWasSkipped(false);
			return;
		}
		setStep(step - 1);
	};

	// "Change" link on the location step — always reachable even when the
	// level step was auto-skipped, so the user can pick a different level.
	const handleChangeLevel = () => {
		setLevelWasSkipped(false);
		setStep(1);
	};

	// Intercept level selection: switching levels invalidates any location
	// already picked for the old one, so confirm before discarding it.
	const handleSelectLevel = (level) => {
		const isSameLevel = level?.value && level.value === selectedLevel?.value;
		if (!isSameLevel && selectedNode) {
			setPendingLevelChange(level);
			return;
		}
		setSelectedLevel(level);
	};

	const confirmLevelChange = () => {
		setSelectedNode(null);
		setSelectedLevel(pendingLevelChange);
		setPendingLevelChange(null);
	};

	const cancelLevelChange = () => setPendingLevelChange(null);

	// Called from TariffReviewStep when user clicks the edit icon on a card
	const handleEditTariff = (item) => {
		setIsEditMode(true);
		// Pre-fill bill month from the config's year + month fields
		const yr = item.year ?? new Date().getFullYear();
		const mon = item.month ?? new Date().getMonth() + 1;
		setBillMonth(`${yr}-${String(mon).padStart(2, "0")}`);
		setCurrency(item.currency ?? "INR");
		setSlabs(
			(item.slabs ?? []).length > 0
				? item.slabs.map((s, i) => ({
						id: Date.now() + i,
						from: s.from_kwh ?? 0,
						to: s.to_kwh === null ? "" : (s.to_kwh ?? ""),
						rate: s.cost_per_kwh ?? "",
					}))
				: [{ id: Date.now(), from: 1, to: 100, rate: "" }],
		);
		const locPath = Array.isArray(item.location_path)
			? item.location_path.join(" › ")
			: (item.location_path ?? "");
		setSelectedNode({
			id: item.parent_location_id,
			name: locPath || item.location_name || "Selected location",
			path: locPath,
			applyToAll: false,
		});
		setStep(3);
	};

	// Header subtitle
	const subtitle =
		step === 0
			? "Your configured tariffs"
			: step === 1
				? "Pick which level your bill applies to"
				: step === 2
					? `Pick the ${selectedLevel?.value} to tariff`
					: "Enter the latest bill slabs";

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
				flexDirection: isDesktop ? "row" : "column",
				alignItems: isDesktop ? "center" : "stretch",
				justifyContent: "center",
				padding: isDesktop ? 16 : 0,
				zIndex: 1000,
			}}
			{...elementProps("CostConfigModal")}
		>
			<style>{`@keyframes ccmSlideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }`}</style>
			<motion.div
				layout
				transition={{ layout: { duration: 0.28, ease: [0.22, 1, 0.36, 1] } }}
				onClick={(e) => e.stopPropagation()}
				style={{
					width: "100%",
					maxWidth: isDesktop ? 480 : "100%",
					minHeight: isDesktop ? undefined : "75vh",
					maxHeight: isDesktop ? "92vh" : "90vh",
					marginTop: isDesktop ? undefined : "auto",
					background: theme.colors.card1,
					borderRadius: isDesktop ? 18 : "20px 20px 0 0",
					display: "flex",
					flexDirection: "column",
					boxShadow: "0 -4px 32px rgba(0,0,0,0.18)",
					overflow: "hidden",
					paddingBottom: isDesktop ? undefined : "env(safe-area-inset-bottom, 0px)",
					animation: isDesktop ? undefined : "ccmSlideUp 0.3s cubic-bezier(0.4,0,0.2,1)",
				}}
			>
				{/* ── Drag handle (mobile / tablet only) ── */}
				{!isDesktop && (
					<div
						style={{ display: "flex", justifyContent: "center", padding: "12px 0 0", flexShrink: 0 }}
					>
						<div
							style={{ width: 40, height: 4, borderRadius: 2, background: theme.colors.divider1 }}
						/>
					</div>
				)}

				{/* ── Header ── */}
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
							{step === 0
								? "Electricity Tariffs"
								: isEditMode
									? "Edit electricity tariff"
									: "Set electricity tariff"}
						</h2>
						<p style={{ fontSize: 11.5, color: theme.colors.textSecondary, marginTop: 3 }}>
							{subtitle}
						</p>
					</div>
					<button
						type="button"
						onClick={onClose}
						disabled={saving}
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
							cursor: saving ? "not-allowed" : "pointer",
							opacity: saving ? 0.5 : 1,
							flexShrink: 0,
						}}
					>
						<XIcon size={13} color={theme.colors.primaryBrand} />
					</button>
				</div>

				{/* ── Step pills (steps 1–3 only) ── */}
				{step > 0 && (
					<div
						style={{
							display: "flex",
							gap: 6,
							padding: "6px",
							margin: "0 20px",
							background: theme.colors.card2,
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
				)}

				{/* ── Body ── */}
				<style>{`
					@keyframes ccmStepIn {
						from { opacity: 0; transform: translateY(10px); }
						to   { opacity: 1; transform: translateY(0);    }
					}
				`}</style>
				<div style={{ flex: 1, overflowY: "auto", padding: "0 20px 14px" }}>
					<div key={step} style={{ animation: "ccmStepIn 0.22s cubic-bezier(0.22,1,0.36,1) both" }}>
						{step === 0 ? (
							<TariffReviewStep
								theme={theme}
								userId={userId}
								refreshKey={refreshKey}
								onEditTariff={handleEditTariff}
							/>
						) : step === 1 ? (
							<LevelPicker
								theme={theme}
								levels={levels}
								selected={selectedLevel}
								onSelect={handleSelectLevel}
							/>
						) : step === 2 ? (
							<HierarchyPickerForLevel
								theme={theme}
								targetLevel={selectedLevel}
								selected={selectedNode}
								onSelect={setSelectedNode}
								onChangeLevel={handleChangeLevel}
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
				</div>

				{/* ── Footer ── */}
				<div
					style={{
						padding: "12px 20px 16px",
						borderTop: `0.5px solid ${theme.colors.divider1}`,
						flexShrink: 0,
					}}
				>
					{step === 3 && saveError && (
						<div
							style={{
								display: "flex",
								alignItems: "center",
								gap: 8,
								padding: "8px 12px",
								marginBottom: 10,
								background: "rgba(217,45,32,0.08)",
								border: "1px solid rgba(217,45,32,0.25)",
								borderRadius: 9,
								fontSize: 12,
								color: "#D92D20",
								lineHeight: 1.4,
							}}
						>
							<svg
								width="14"
								height="14"
								viewBox="0 0 24 24"
								fill="none"
								stroke="#D92D20"
								strokeWidth="2"
								strokeLinecap="round"
							>
								<circle cx="12" cy="12" r="10" />
								<line x1="12" y1="8" x2="12" y2="12" />
								<line x1="12" y1="16" x2="12.01" y2="16" />
							</svg>
							{saveError}
						</div>
					)}

					<div style={{ display: "flex", gap: 10 }}>
						{/* Back button — show on steps 1–3 */}
						{step > 0 && (
							<button
								type="button"
								onClick={handleBack}
								disabled={saving}
								style={{
									height: 42,
									padding: "0 16px",
									borderRadius: 10,
									border: `1px solid ${theme.colors.divider1}`,
									background: theme.colors.card1,
									color: theme.colors.textPrimary,
									fontSize: 13,
									fontWeight: 600,
									cursor: saving ? "not-allowed" : "pointer",
									opacity: saving ? 0.5 : 1,
									display: "flex",
									alignItems: "center",
									gap: 4,
								}}
							>
								<ChevronLeft size={13} color={theme.colors.textPrimary} />
								Back
							</button>
						)}

						{/* Primary CTA */}
						<button
							type="button"
							onClick={handlePrimary}
							disabled={(step > 0 && !canContinue) || saving}
							style={{
								flex: 1,
								height: 42,
								borderRadius: 10,
								background:
									(canContinue || step === 0) && !saving
										? theme.colors.primaryBrand
										: theme.colors.card2,
								border: "none",
								color: (canContinue || step === 0) && !saving ? "#fff" : theme.colors.textSecondary,
								fontSize: 13,
								fontWeight: 600,
								cursor: (canContinue || step === 0) && !saving ? "pointer" : "not-allowed",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								gap: 6,
								transition: "background 0.15s ease",
							}}
						>
							{step === 0 ? (
								<>
									<Plus size={13} color="#fff" />
									Set up tariff
								</>
							) : step < 3 ? (
								<>
									Continue
									<ChevronRight size={13} color={canContinue ? "#fff" : theme.colors.textSecondary} />
								</>
							) : saving ? (
								<>
									<Spinner size={14} color="#fff" />
									Saving…
								</>
							) : (
								<>
									<Check size={13} color={canContinue ? "#fff" : theme.colors.textSecondary} />
									{isEditMode ? "Update tariff" : "Save tariff"}
								</>
							)}
						</button>
					</div>
				</div>
			</motion.div>

			{/* ── Confirm level change (discards the already-picked location) ── */}
			{pendingLevelChange && (
				<div
					onClick={(e) => e.stopPropagation()}
					style={{
						position: "fixed",
						inset: 0,
						background: "rgba(0,0,0,0.5)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						zIndex: 1100,
						padding: 16,
					}}
				>
					<div
						style={{
							width: "100%",
							maxWidth: 340,
							background: theme.colors.card1,
							borderRadius: 14,
							padding: 18,
							boxShadow: "0 8px 40px rgba(0,0,0,0.25)",
						}}
					>
						<h3 style={{ fontSize: 14.5, fontWeight: 700, color: theme.colors.textPrimary, margin: 0 }}>
							Change level?
						</h3>
						<p style={{ fontSize: 12.5, color: theme.colors.textSecondary, marginTop: 8, lineHeight: 1.5 }}>
							Switching to <strong>{pendingLevelChange.value}</strong> will clear the location you
							already picked for <strong>{selectedLevel?.value}</strong>. You'll need to select it
							again.
						</p>
						<div style={{ display: "flex", gap: 10, marginTop: 16 }}>
							<button
								type="button"
								onClick={cancelLevelChange}
								style={{
									flex: 1,
									height: 38,
									borderRadius: 9,
									border: `1px solid ${theme.colors.divider1}`,
									background: theme.colors.card1,
									color: theme.colors.textPrimary,
									fontSize: 12.5,
									fontWeight: 600,
									cursor: "pointer",
								}}
							>
								Cancel
							</button>
							<button
								type="button"
								onClick={confirmLevelChange}
								style={{
									flex: 1,
									height: 38,
									borderRadius: 9,
									border: "none",
									background: theme.colors.primaryBrand,
									color: "#fff",
									fontSize: 12.5,
									fontWeight: 600,
									cursor: "pointer",
								}}
							>
								Change level
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);

	return createPortal(modal, document.body);
};

export default CostConfigModal;
