// components/dashboard/CostSavings/EnergyCostCard.jsx
import { useCallback, useEffect, useState } from "react";
import { useTheme } from "@packages/shared";
import { getEnergyCostAPI } from "@/services/dashboard"; // adjust import path as needed

// ─── Icons (same pattern as CostConfigModal) ─────────────────────────────────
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

const Bolt = (p) => (
	<Icon {...p} d={<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />} />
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
const ChevronDown = (p) => <Icon {...p} d={<polyline points="6 9 12 15 18 9" />} />;
const ChevronUp = (p) => <Icon {...p} d={<polyline points="18 15 12 9 6 15" />} />;

// ─── Currency symbol helper ───────────────────────────────────────────────────
const CURRENCY_SYMBOL = { INR: "₹", USD: "$", EUR: "€", AED: "د.إ" };
const sym = (c) => CURRENCY_SYMBOL[c] ?? c;

// ─── Skeleton loader ──────────────────────────────────────────────────────────
const SkeletonRow = ({ theme }) => (
	<div
		style={{
			height: 88,
			background: theme.colors.cardPassive,
			borderRadius: 14,
			animation: "ecPulse 1.4s ease-in-out infinite",
		}}
	/>
);

// ─── Single tariff card ───────────────────────────────────────────────────────
const TariffCard = ({ item, theme }) => {
	const [expanded, setExpanded] = useState(false);
	const { currency, slabs = [], location_name, location_path, month, year, createdAt, updatedAt } = item;

	// location_path may be an array ["Vhh"] or a string "Vhh"
	const locationDisplay = Array.isArray(location_path)
		? location_path.join(" › ")
		: (location_path ?? location_name ?? null);

	// Show billing month (e.g. "May 2026") — not the updatedAt date
	const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
	const billingMonth = (month && year)
		? `${MONTH_NAMES[(month - 1) % 12]} ${year}`
		: (() => {
			const d = new Date(updatedAt ?? createdAt);
			return isNaN(d) ? "—" : d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
		  })();

	// Preview: first slab only, collapsed; all slabs when expanded
	const visibleSlabs = expanded ? slabs : slabs.slice(0, 1);

	return (
		<div
			style={{
				background: theme.colors.card1,
				border: `1px solid ${theme.colors.divider1}`,
				borderRadius: 14,
				overflow: "hidden",
				transition: "box-shadow 0.15s ease",
			}}
		>
			{/* Card header row */}
			<div
				style={{ padding: "12px 14px 10px", display: "flex", gap: 10, alignItems: "flex-start" }}
			>
				{/* Icon */}
				<div
					style={{
						width: 36,
						height: 36,
						borderRadius: 10,
						background: "rgba(201,146,42,0.12)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						flexShrink: 0,
						marginTop: 1,
					}}
				>
					<Bolt size={16} color={theme.colors.primaryBrand} />
				</div>

				{/* Location info */}
				<div style={{ flex: 1, minWidth: 0 }}>
					<div
						style={{
							fontSize: 13,
							fontWeight: 700,
							color: theme.colors.textPrimary,
							overflow: "hidden",
							textOverflow: "ellipsis",
							whiteSpace: "nowrap",
						}}
					>
						{locationDisplay ?? "All locations"}
					</div>
					{/* Meta row */}
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: 10,
							marginTop: 6,
							flexWrap: "wrap",
						}}
					>
						{/* Currency badge */}
						<span
							style={{
								display: "inline-flex",
								alignItems: "center",
								gap: 4,
								padding: "2px 8px",
								borderRadius: 999,
								background: "rgba(201,146,42,0.1)",
								fontSize: 10.5,
								fontWeight: 700,
								color: theme.colors.primaryBrand,
								letterSpacing: "0.04em",
							}}
						>
							{sym(currency)} {currency}
						</span>

						{/* Date */}
						<span
							style={{
								display: "inline-flex",
								alignItems: "center",
								gap: 4,
								fontSize: 10.5,
								color: theme.colors.textSecondary,
							}}
						>
							<Calendar size={11} color={theme.colors.textSecondary} />
							{billingMonth}
						</span>

						{/* Slab count */}
						<span
							style={{
								display: "inline-flex",
								alignItems: "center",
								gap: 4,
								fontSize: 10.5,
								color: theme.colors.textSecondary,
							}}
						>
							{slabs.length} slab{slabs.length !== 1 ? "s" : ""}
						</span>
					</div>
				</div>

				{/* Expand toggle */}
				<button
					type="button"
					onClick={() => setExpanded((v) => !v)}
					aria-label={expanded ? "Collapse" : "Expand"}
					style={{
						width: 28,
						height: 28,
						borderRadius: 8,
						border: `1px solid ${theme.colors.divider1}`,
						background: theme.colors.cardPassive,
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						cursor: "pointer",
						flexShrink: 0,
					}}
				>
					{expanded ? (
						<ChevronUp size={13} color={theme.colors.textSecondary} />
					) : (
						<ChevronDown size={13} color={theme.colors.textSecondary} />
					)}
				</button>
			</div>

			{/* Slabs section */}
			<div
				style={{
					padding: "0 14px",
					overflow: "hidden",
					maxHeight: expanded ? 400 : 44,
					transition: "max-height 0.25s ease",
				}}
			>
				{/* Column headers */}
				<div
					style={{
						display: "grid",
						gridTemplateColumns: "1fr 1fr 1fr",
						gap: 6,
						marginBottom: 4,
						padding: "0 4px",
					}}
				>
					{["From (kWh)", "To (kWh)", `Rate (${sym(currency)}/kWh)`].map((h) => (
						<span
							key={h}
							style={{
								fontSize: 9.5,
								fontWeight: 700,
								color: theme.colors.textSecondary,
								letterSpacing: "0.06em",
								textTransform: "uppercase",
							}}
						>
							{h}
						</span>
					))}
				</div>

				{/* Slab rows */}
				{visibleSlabs.map((s, idx) => {
					const isLast = s.to_kwh === null;
					return (
						<div
							key={idx}
							style={{
								display: "grid",
								gridTemplateColumns: "1fr 1fr 1fr",
								gap: 6,
								padding: "7px 4px",
								borderTop: `1px solid ${theme.colors.divider1}`,
								alignItems: "center",
							}}
						>
							<span
								style={{
									fontSize: 12,
									fontVariantNumeric: "tabular-nums",
									color: theme.colors.textPrimary,
								}}
							>
								{s.from_kwh ?? 0}
							</span>
							<span
								style={{
									fontSize: 12,
									fontVariantNumeric: "tabular-nums",
									color: theme.colors.textPrimary,
								}}
							>
								{isLast ? "∞" : s.to_kwh}
							</span>
							<span
								style={{
									fontSize: 12,
									fontVariantNumeric: "tabular-nums",
									fontWeight: 600,
									color: theme.colors.primaryBrand,
								}}
							>
								{sym(currency)}&thinsp;{Number(s.cost_per_kwh).toFixed(2)}
							</span>
						</div>
					);
				})}

				{/* "Show more" hint when collapsed and has more slabs */}
				{!expanded && slabs.length > 1 && (
					<div
						style={{
							padding: "6px 4px 10px",
							fontSize: 10.5,
							color: theme.colors.textSecondary,
							borderTop: `1px solid ${theme.colors.divider1}`,
						}}
					>
						+{slabs.length - 1} more slab{slabs.length - 1 !== 1 ? "s" : ""} — tap ↑ to expand
					</div>
				)}

				{/* Spacer when expanded */}
				{expanded && <div style={{ height: 12 }} />}
			</div>
		</div>
	);
};

// ─── Main component ───────────────────────────────────────────────────────────
/**
 * Props:
 *   userId      {string}    — the current user's id
 *   onAddNew    {function}  — opens the CostConfigModal
 *   refreshKey  {number}    — increment to force re-fetch (e.g. after saving a new tariff)
 */
const EnergyCostCard = ({ userId, onAddNew, refreshKey = 0 }) => {
	const { theme } = useTheme();

	const [tariffs, setTariffs] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	const fetchTariffs = useCallback(async () => {
		if (!userId) return;
		setLoading(true);
		setError(null);
		try {
			const res = await getEnergyCostAPI(userId);
			// Support both { data: [...] } and { data: { data: [...] } } shapes
			const raw = res?.data?.data ?? res?.data ?? [];
			setTariffs(Array.isArray(raw) ? raw : [raw]);
		} catch (err) {
			setError("Could not load tariffs. Please try again.");
		} finally {
			setLoading(false);
		}
	}, [userId]);

	// Fetch on mount and whenever refreshKey changes (i.e. after a new tariff is saved)
	useEffect(() => {
		fetchTariffs();
	}, [fetchTariffs, refreshKey]);

	return (
		<div
			style={{
				background: theme.colors.card1,
				borderRadius: 18,
				padding: "16px 16px 18px",
				display: "flex",
				flexDirection: "column",
				gap: 12,
			}}
		>
			{/* ── Header ── */}
			<div
				style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}
			>
				<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
					<div
						style={{
							width: 32,
							height: 32,
							borderRadius: 9,
							background: "rgba(201,146,42,0.12)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<Bolt size={15} color={theme.colors.primaryBrand} />
					</div>
					<div>
						<p
							style={{
								fontSize: 14,
								fontWeight: 700,
								color: theme.colors.textPrimary,
								margin: 0,
							}}
						>
							Electricity Tariffs
						</p>
						<p style={{ fontSize: 10.5, color: theme.colors.textSecondary, margin: 0 }}>
							{loading
								? "Loading…"
								: `${tariffs.length} tariff${tariffs.length !== 1 ? "s" : ""} configured`}
						</p>
					</div>
				</div>

				<div style={{ display: "flex", gap: 8 }}>
					{/* Refresh button */}
					<button
						type="button"
						onClick={fetchTariffs}
						disabled={loading}
						aria-label="Refresh"
						style={{
							width: 32,
							height: 32,
							borderRadius: 9,
							border: `1px solid ${theme.colors.divider1}`,
							background: theme.colors.cardPassive,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							cursor: loading ? "not-allowed" : "pointer",
							opacity: loading ? 0.5 : 1,
						}}
					>
						<RefreshCw
							size={13}
							color={theme.colors.textSecondary}
							style={{ animation: loading ? "ecSpin 0.7s linear infinite" : "none" }}
						/>
					</button>

					{/* Add new button */}
					<button
						type="button"
						onClick={onAddNew}
						style={{
							height: 32,
							padding: "0 14px",
							borderRadius: 9,
							background: theme.colors.primaryBrand,
							border: "none",
							color: "#fff",
							fontSize: 12,
							fontWeight: 700,
							cursor: "pointer",
							display: "flex",
							alignItems: "center",
							gap: 5,
						}}
					>
						<svg
							width="12"
							height="12"
							viewBox="0 0 24 24"
							fill="none"
							stroke="#fff"
							strokeWidth="2.5"
							strokeLinecap="round"
						>
							<line x1="12" y1="5" x2="12" y2="19" />
							<line x1="5" y1="12" x2="19" y2="12" />
						</svg>
						Add tariff
					</button>
				</div>
			</div>

			{/* ── Divider ── */}
			<div style={{ height: 1, background: theme.colors.divider1 }} />

			{/* ── Body ── */}
			<style>{`
				@keyframes ecPulse { 0%,100%{opacity:.5} 50%{opacity:1} }
				@keyframes ecSpin  { to { transform: rotate(360deg); } }
			`}</style>

			{loading ? (
				<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
					<SkeletonRow theme={theme} />
					<SkeletonRow theme={theme} />
				</div>
			) : error ? (
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: 8,
						padding: "12px 14px",
						background: "rgba(217,45,32,0.06)",
						border: "1px solid rgba(217,45,32,0.2)",
						borderRadius: 12,
						fontSize: 12,
						color: "#D92D20",
					}}
				>
					<AlertCircle size={14} color="#D92D20" />
					{error}
				</div>
			) : tariffs.length === 0 ? (
				/* ── Empty state ── */
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 10,
						padding: "24px 16px",
						background: theme.colors.cardPassive,
						borderRadius: 14,
						textAlign: "center",
					}}
				>
					<div
						style={{
							width: 44,
							height: 44,
							borderRadius: 14,
							background: "rgba(201,146,42,0.1)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<Home size={20} color={theme.colors.primaryBrand} />
					</div>
					<div>
						<p
							style={{
								fontSize: 13,
								fontWeight: 600,
								color: theme.colors.textPrimary,
								margin: "0 0 4px",
							}}
						>
							No tariffs yet
						</p>
						<p style={{ fontSize: 11.5, color: theme.colors.textSecondary, margin: 0 }}>
							Add your first electricity tariff to start tracking energy costs.
						</p>
					</div>
					<button
						type="button"
						onClick={onAddNew}
						style={{
							padding: "8px 20px",
							borderRadius: 999,
							background: theme.colors.primaryBrand,
							border: "none",
							color: "#fff",
							fontSize: 12,
							fontWeight: 700,
							cursor: "pointer",
						}}
					>
						Set up tariff
					</button>
				</div>
			) : (
				/* ── Tariff list ── */
				<div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
					{tariffs.map((item) => (
						<TariffCard key={item._id} item={item} theme={theme} />
					))}
				</div>
			)}
		</div>
	);
};

export default EnergyCostCard;
