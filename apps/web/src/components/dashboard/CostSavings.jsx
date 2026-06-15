// components/dashboard/CostSavings.jsx
import { useState, useEffect } from "react";
import { useTheme } from "@innomate/theme";
import { useNavigate } from "react-router-dom";
import { elementProps, SettingsIcon, getEnergyCost } from "@packages/shared";
import CostSavingsHeader from "./CostSavings/CostSavingsHeader";
import SavingsRow from "./CostSavings/SavingsRow";
import { ROUTE_PATHS } from "../../routes/routePaths";
import { FONT } from "../../config/fontConfig";
import CostConfigModal from "./CostSavings/CostConfigModal";
import { useSelector } from "react-redux";
import { useCostConfig } from "@packages/shared/src/dashboard/src/hooks/useCostConfig";

// Full month name → 1-based number (matches what the API returns in "month" field)
const MONTH_TO_NUM = {
	January: 1, February: 2, March: 3, April: 4, May: 5, June: 6,
	July: 7, August: 8, September: 9, October: 10, November: 11, December: 12,
};

/**
 * Build a Set of "year-month" keys from the saved energy-cost configs.
 * e.g. { "2026-6", "2026-5" }
 * A month in that set has an explicit config → show it even if energy = 0.
 */
const buildConfiguredKeys = (configs) => {
	if (!Array.isArray(configs)) return new Set();
	return new Set(configs.map((c) => `${c.year}-${c.month}`));
};

// ─── Coin stack icon ──────────────────────────────────────────────────────────

const CoinIcon = () => (
	<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
		<ellipse cx="16" cy="24" rx="10" ry="4" fill="rgba(201,163,95,0.18)" />
		<ellipse cx="16" cy="20" rx="10" ry="4" fill="rgba(201,163,95,0.28)" />
		<ellipse cx="16" cy="16" rx="10" ry="4" fill="rgba(201,163,95,0.4)" />
		<ellipse cx="16" cy="12" rx="10" ry="4" fill="rgba(201,163,95,0.55)" />
		<ellipse cx="16" cy="8" rx="10" ry="4" fill="rgba(201,163,95,0.75)" />
		<ellipse cx="16" cy="8" rx="10" ry="4" stroke="rgba(201,163,95,0.9)" strokeWidth="1" />
		<text x="16" y="11" textAnchor="middle" fontSize="5" fill="#92620a" fontWeight="700">
			₹
		</text>
	</svg>
);

// ─── No-config empty state ────────────────────────────────────────────────────

const NoConfigState = ({ isDark, onConfigure, theme }) => (
	<div
		className="flex flex-col items-center justify-center gap-3 py-7 px-5"
		style={{ minHeight: 330 }}
	>
		<CoinIcon />

		<div className="text-center" style={{ maxWidth: 210 }}>
			<p
				style={{
					fontSize: FONT.MEDIUM,
					fontWeight: 700,
					color: isDark ? "rgba(255,255,255,0.75)" : "#92620a",
					margin: "0 0 4px",
					letterSpacing: "-0.2px",
				}}
			>
				No Cost Configuration
			</p>
			<p
				style={{
					fontSize: FONT.SMALL,
					color: isDark ? "rgba(255,255,255,0.38)" : "rgba(146,98,10,0.62)",
					margin: 0,
					lineHeight: 1.55,
				}}
			>
				Set up energy cost slabs to start tracking your monthly savings automatically.
			</p>
		</div>

		<button
			onClick={onConfigure}
			style={{
				marginTop: 2,
				display: "inline-flex",
				alignItems: "center",
				gap: 6,
				padding: "7px 18px",
				borderRadius: 999,
				border: "1.5px solid rgba(201,163,95,0.6)",
				background: isDark ? "rgba(201,163,95,0.12)" : "rgba(201,163,95,0.15)",
				color: isDark ? "rgba(255,220,130,0.9)" : "#7a500a",
				fontSize: FONT.SMALL,
				fontWeight: 600,
				cursor: "pointer",
				transition: "all 0.18s ease",
				letterSpacing: "0.01em",
			}}
			onMouseEnter={(e) => {
				e.currentTarget.style.background = isDark
					? "rgba(201,163,95,0.22)"
					: "rgba(201,163,95,0.28)";
				e.currentTarget.style.borderColor = "rgba(201,163,95,0.9)";
			}}
			onMouseLeave={(e) => {
				e.currentTarget.style.background = isDark
					? "rgba(201,163,95,0.12)"
					: "rgba(201,163,95,0.15)";
				e.currentTarget.style.borderColor = "rgba(201,163,95,0.6)";
			}}
		>
			<SettingsIcon color={isDark ? "rgba(255,220,130,0.9)" : "#7a500a"} height={15} />
			{/* <svg
				width="13"
				height="13"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2.2"
				strokeLinecap="round"
			>
				<circle cx="12" cy="12" r="3" />
				<path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
			</svg> */}
			Configure Now
		</button>
	</div>
);

// ─── No-data empty state ──────────────────────────────────────────────────────

const NoDataState = ({ isDark, onViewConfig }) => (
	<div
		className="flex flex-col items-center justify-center gap-3 py-7 px-5"
		style={{ minHeight: 330 }}
	>
		<svg width="32" height="32" viewBox="0 0 32 32" fill="none">
			<circle
				cx="16"
				cy="16"
				r="12"
				stroke={isDark ? "rgba(255,255,255,0.18)" : "rgba(146,98,10,0.25)"}
				strokeWidth="1.5"
				strokeDasharray="4 3"
			/>
			<path
				d="M12 16h8M16 12v8"
				stroke={isDark ? "rgba(255,255,255,0.22)" : "rgba(146,98,10,0.35)"}
				strokeWidth="1.5"
				strokeLinecap="round"
			/>
		</svg>

		<div className="text-center" style={{ maxWidth: 210 }}>
			<p
				style={{
					fontSize: 13,
					fontWeight: 700,
					color: isDark ? "rgba(255,255,255,0.6)" : "#92620a",
					margin: "0 0 4px",
					letterSpacing: "-0.2px",
				}}
			>
				No Energy Data Yet
			</p>
			<p
				style={{
					fontSize: 11,
					color: isDark ? "rgba(255,255,255,0.35)" : "rgba(146,98,10,0.55)",
					margin: 0,
					lineHeight: 1.55,
				}}
			>
				No energy consumption recorded for any month. Data will appear here once devices start
				reporting usage.
			</p>
		</div>

		<button
			onClick={onViewConfig}
			style={{
				marginTop: 2,
				display: "inline-flex",
				alignItems: "center",
				gap: 6,
				padding: "7px 18px",
				borderRadius: 999,
				border: "1.5px solid rgba(201,163,95,0.6)",
				background: isDark ? "rgba(201,163,95,0.12)" : "rgba(201,163,95,0.15)",
				color: isDark ? "rgba(255,220,130,0.9)" : "#7a500a",
				fontSize: 11,
				fontWeight: 600,
				cursor: "pointer",
				transition: "all 0.18s ease",
				letterSpacing: "0.01em",
			}}
			onMouseEnter={(e) => {
				e.currentTarget.style.background = isDark
					? "rgba(201,163,95,0.22)"
					: "rgba(201,163,95,0.28)";
				e.currentTarget.style.borderColor = "rgba(201,163,95,0.9)";
			}}
			onMouseLeave={(e) => {
				e.currentTarget.style.background = isDark
					? "rgba(201,163,95,0.12)"
					: "rgba(201,163,95,0.15)";
				e.currentTarget.style.borderColor = "rgba(201,163,95,0.6)";
			}}
		>
			<SettingsIcon color={isDark ? "rgba(255,220,130,0.9)" : "#7a500a"} height={13} />
			View Config
		</button>
	</div>
);

// ─── Skeleton ─────────────────────────────────────────────────────────────────

const CostSavingsSkeleton = ({ theme }) => {
	const isDark = theme.mode === "dark";
	const base = isDark ? "#2a2a2a" : "#e5e7eb";
	const shine = isDark ? "#3a3a3a" : "#f3f4f6";
	const anim = "skCSPulse 1.5s ease-in-out infinite";
	const sk = (w = "100%", h = 12, r = 6, delay = "0s") => (
		<div style={{ width: w, height: h, borderRadius: r, background: `linear-gradient(90deg,${base} 25%,${shine} 50%,${base} 75%)`, backgroundSize: "200% 100%", animation: anim, animationDelay: delay }} />
	);
	return (
		<>
			<style>{`@keyframes skCSPulse{0%,100%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
			<div style={{ display:"flex", flexDirection:"column", gap:14 }}>
				{/* summary row */}
				<div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 14px", borderRadius:12, background: isDark?"rgba(255,255,255,0.03)":"rgba(0,0,0,0.02)" }}>
					<div style={{ display:"flex", flexDirection:"column", gap:6 }}>{sk("60%",10)}{sk("40%",20,6)}</div>
					{sk(44,44,12)}
				</div>
				{/* rows */}
				{Array.from({ length: 3 }).map((_, i) => (
					<div key={i} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:12 }}>
						<div style={{ display:"flex", flexDirection:"column", gap:5, flex:1 }}>{sk("55%",10,5,`${i*0.1}s`)}{sk("40%",9,4,`${i*0.1}s`)}</div>
						<div style={{ display:"flex", flexDirection:"column", gap:5, alignItems:"flex-end" }}>{sk("50px",16,6,`${i*0.1}s`)}{sk("36px",9,4,`${i*0.1}s`)}</div>
					</div>
				))}
			</div>
		</>
	);
};

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function CostSavings({ data, onConfigSaved, loading }) {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const isDark = theme.mode === "dark";
	const userId = useSelector((s) => s.user_state.profileInfo?._id);

	const { configOpen, openConfig, closeConfig, saveTariff, saving, saveError } = useCostConfig({
		userId,
		onSuccess: onConfigSaved,
	});

	// ── Fetch saved configs to know which months are explicitly configured ──
	const [configuredKeys, setConfiguredKeys] = useState(new Set());
	useEffect(() => {
		if (!userId) return;
		getEnergyCost(userId).then((res) => {
			if (res?.success) setConfiguredKeys(buildConfiguredKeys(res.data));
		});
	}, [userId]);

	// ── Decide which months to show ──────────────────────────────────────────
	// Show a month when ANY of these is true:
	//   1. It has an explicit slab config saved  (configuredKeys hit)
	//   2. It has non-zero energy consumption    (total_kwh > 0)
	//   3. It has a non-zero cost amount         (amount raw value > 0)
	//
	// Months that are all-zero AND have no config are pre-configuration
	// historical placeholders — hide them.
	const visibleData = Array.isArray(data)
		? data
				.filter((item) => {
					const monthNum = MONTH_TO_NUM[item.month];
					const key = `${item.year}-${monthNum}`;
					return (
						configuredKeys.has(key) ||  // explicitly configured month
						(item.kwh_raw ?? 0) > 0 ||  // has energy consumption
						(item.amount_raw ?? 0) > 0   // has a cost amount
					);
				})
				// Mark the first visible month — no prior data to compare against
				.map((item, idx) => ({ ...item, isFirstMonth: idx === 0 }))
		: data;

	const isLoading = data === undefined;
	const noConfig  = data === null && configuredKeys.size === 0;
	const noData    = (data === null && configuredKeys.size > 0) ||
		(Array.isArray(visibleData) && visibleData.length === 0 && configuredKeys.size > 0);

	// ── Compute header stats from visible data ──────────────────────────────
	const fmt = (n) => n != null && !isNaN(n)
		? "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
		: "—";

	const monthsWithData = Array.isArray(visibleData)
		? visibleData.filter((m) => (m.amount_raw ?? 0) > 0)
		: [];

	const avgPerMonth = monthsWithData.length > 0
		? fmt(monthsWithData.reduce((s, m) => s + (m.amount_raw ?? 0), 0) / monthsWithData.length)
		: "—";

	const bestMonthItem = monthsWithData.length > 0
		? monthsWithData.reduce((best, m) => (m.amount_raw ?? 0) < (best.amount_raw ?? 0) ? m : best)
		: null;
	const bestMonth = bestMonthItem ? (bestMonthItem.month?.slice(0, 3) ?? "—") : "—";

	// Show max 3 items in the dashboard widget
	const listData = Array.isArray(visibleData) ? visibleData.slice(0, 3) : [];

	return (
		<>
			<div
				className="rounded-2xl overflow-hidden mb-4"
				style={{
					border: `1px solid ${isDark ? "rgba(201,163,95,0.22)" : "rgba(201,163,95,0.38)"}`,
					background: theme.colors.primaryGradientLight,
				}}
				{...elementProps("CostSavings_Container")}
			>
				<CostSavingsHeader
					totalSaved="—"
					avgPerMonth={avgPerMonth}
					bestMonth={bestMonth}
					showViewMore={!noConfig && !noData && !isLoading}
					onViewMore={() => navigate(ROUTE_PATHS.COST_SAVINGS)}
				/>

				{loading ? (
					<div style={{ padding: "14px 16px 18px" }}><CostSavingsSkeleton theme={theme} /></div>
				) : isLoading ? null : noConfig ? (
					<NoConfigState isDark={isDark} onConfigure={openConfig} theme={theme} />
				) : noData ? (
					<NoDataState isDark={isDark} onViewConfig={openConfig} />
				) : (
					<div style={{ padding: "14px", display: "flex", flexDirection: "column", gap: 10, height: 252 }}>
						{listData.map((item, i) => <SavingsRow key={i} item={item} theme={theme} />)}
					</div>
				)}
			</div>

			<CostConfigModal
				open={configOpen}
				onClose={closeConfig}
				onSave={saveTariff} // ← real API call
				saving={saving} // pass down so the modal can show a spinner
				saveError={saveError} // pass down so the modal can show an error
			/>
		</>
	);
}
