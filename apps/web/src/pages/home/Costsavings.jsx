import { useState, useEffect, useCallback } from "react";
import HeroBanner from "../../components/costSavingScreen/HeroBanner";
import MonthList from "../../components/costSavingScreen/MonthList";
import InspectorPanel from "../../components/costSavingScreen/Inspectorpanel";
import BottomSheet from "../../components/costSavingScreen/Bottomsheet";
import ScreenHeader from "../../components/common/ScreenHeader";
import {
	elementProps,
	useCostConfig,
	useTheme,
	getCostSavingsAPI,
	getEnergyCost,
	getLast12MonthsRange,
	getDeviceTimeZone,
} from "@packages/shared";

import Button from "../../utils/Button";
import ContextMenu from "../../components/common/ContextMenu";
import CostConfigModal from "../../components/dashboard/CostSavings/CostConfigModal";
import { useSelector } from "react-redux";

// ─── Constants ────────────────────────────────────────────────────────────────
const MONTH_NAMES = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];

const MONTH_TO_NUM = Object.fromEntries(MONTH_NAMES.map((m, i) => [m, i + 1]));

const CURRENCY_SYM = { INR: "₹", USD: "$", EUR: "€", AED: "د.إ" };

// ─── Normalize raw API item → shape expected by MonthCard / InspectorPanel ───
const normalizeMonthItem = (item) => {
	const pct = item.percentage_change ?? 0;
	const monthIdx = MONTH_NAMES.indexOf(item.month);
	const prevLabel =
		monthIdx <= 0
			? `Dec ${item.year - 1}`
			: `${MONTH_NAMES[monthIdx - 1].slice(0, 3)} ${item.year}`;

	// Map weekly objects from API into the shape InspectorPanel expects.
	// API: { label, week_start, week_end, total_kwh, amount, percentage_change }
	const weeks =
		Array.isArray(item.weekly) && item.weekly.length > 0
			? item.weekly.map((w) => ({
					label:             w.label ?? "",
					shortLabel:        (w.label ?? "").split(" ").slice(0, 2).join(" "), // "Week 1"
					week_start:        w.week_start ?? "",
					week_end:          w.week_end ?? "",
					total_kwh:         w.total_kwh ?? 0,
					amount:            w.amount ?? 0,
					percentage_change: w.percentage_change ?? 0,
			  }))
			: null;

	return {
		label:      `${item.month} ${item.year}`,
		amount:     item.amount ?? 0,
		amount_raw: item.amount ?? 0,
		kwh_raw:    item.total_kwh ?? 0,
		currency:   item.currency ?? "INR",
		saved:      pct < 0, // cost decreased = good → green
		delta:      Number(pct.toFixed(1)),
		vs:         prevLabel,
		weeks,
		month:             item.month,
		year:              item.year,
		total_kwh:         item.total_kwh ?? 0,
		percentage_change: pct,
	};
};

// ─── Config-aware filter (mirrors dashboard CostSavings logic) ─────────────
// Show a month when ANY of:
//   1. It has an explicit slab config (configuredKeys hit)
//   2. It has non-zero energy consumption (kwh_raw > 0)
//   3. It has a non-zero cost amount    (amount_raw > 0)
const buildConfiguredKeys = (configs) => {
	if (!Array.isArray(configs)) return new Set();
	return new Set(configs.map((c) => `${c.year}-${c.month}`));
};

const applyFilter = (items, configuredKeys) => {
	const filtered = items.filter((item) => {
		const key = `${item.year}-${MONTH_TO_NUM[item.month]}`;
		return configuredKeys.has(key) || (item.kwh_raw ?? 0) > 0 || (item.amount_raw ?? 0) > 0;
	});

	// Sort descending — current/newest month first
	const sorted = [...filtered].sort((a, b) => {
		if (b.year !== a.year) return b.year - a.year;
		return (MONTH_TO_NUM[b.month] ?? 0) - (MONTH_TO_NUM[a.month] ?? 0);
	});

	// isFirstMonth = chronologically earliest (now displayed last after sort)
	const minYear  = Math.min(...sorted.map((m) => m.year));
	const minMonth = Math.min(...sorted.filter((m) => m.year === minYear).map((m) => MONTH_TO_NUM[m.month] ?? 0));

	return sorted.map((item) => ({
		...item,
		isFirstMonth: item.year === minYear && (MONTH_TO_NUM[item.month] ?? 0) === minMonth,
	}));
};

// ─── Empty / loading states ────────────────────────────────────────────────
const Skeleton = ({ theme }) => (
	<div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "10px 12px" }}>
		{[1, 2, 3, 4].map((i) => (
			<div
				key={i}
				style={{
					height: 72,
					borderRadius: 14,
					background: theme.colors.cardPassive,
					animation: "csPulse 1.4s ease-in-out infinite",
					animationDelay: `${i * 0.1}s`,
				}}
			/>
		))}
		<style>{`@keyframes csPulse { 0%,100%{opacity:.45} 50%{opacity:1} }`}</style>
	</div>
);

const EmptyState = ({ theme, type, onConfigure }) => {
	const isNoConfig = type === "noConfig";
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				justifyContent: "center",
				gap: 12,
				padding: "40px 24px",
				textAlign: "center",
			}}
		>
			<div
				style={{
					width: 52,
					height: 52,
					borderRadius: 16,
					background: "rgba(201,163,95,0.12)",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					fontSize: 24,
				}}
			>
				{isNoConfig ? "⚡" : "📊"}
			</div>
			<div>
				<p
					style={{
						fontSize: 14,
						fontWeight: 700,
						color: theme.colors.textPrimary,
						margin: "0 0 4px",
					}}
				>
					{isNoConfig ? "No Tariff Configured" : "No Data Yet"}
				</p>
				<p
					style={{
						fontSize: 12,
						color: theme.colors.textSecondary,
						margin: 0,
						lineHeight: 1.6,
						maxWidth: 240,
					}}
				>
					{isNoConfig
						? "Set up your electricity slab tariff to start tracking monthly costs."
						: "No energy data recorded for configured months yet."}
				</p>
			</div>
			{isNoConfig && (
				<button
					onClick={onConfigure}
					style={{
						padding: "8px 22px",
						borderRadius: 999,
						background: theme.colors.primaryBrand,
						border: "none",
						color: "#fff",
						fontSize: 12,
						fontWeight: 700,
						cursor: "pointer",
					}}
				>
					Configure Tariff
				</button>
			)}
		</div>
	);
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function CostSavings() {
	const [selected, setSelected] = useState(0);
	const [sheetOpen, setSheetOpen] = useState(false);
	const { theme } = useTheme();
	const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);
	const userId = useSelector((s) => s.user_state.user_id);
	const sharedInfo = useSelector((s) => s.user_state.shareScreen);
	const { configOpen, openConfig, closeConfig, saveTariff, saving, saveError } = useCostConfig({
		userId,
	});

	// ── Responsive ────────────────────────────────────────────────────────────
	useEffect(() => {
		const handler = () => setWidth(window.innerWidth);
		window.addEventListener("resize", handler);
		return () => window.removeEventListener("resize", handler);
	}, []);

	const isDesktop = width >= 1024;
	const isMobile = width < 640;
	const isTablet = width >= 640 && width < 1024;

	// ── Data fetching ─────────────────────────────────────────────────────────
	const [months, setMonths] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [configuredKeys, setConfiguredKeys] = useState(new Set());

	const fetchData = useCallback(async () => {
		if (!userId) return;
		setLoading(true);
		setError(null);
		try {
			const { start, end } = getLast12MonthsRange();
			let timezone = getDeviceTimeZone();
			// Fetch monthly cost data + saved configs in parallel
			const [costRes, configRes] = await Promise.allSettled([
				getCostSavingsAPI(userId, start, end, timezone, sharedInfo, true),
				getEnergyCost(userId),
			]);

			// Build configured keys set
			const configs =
				configRes.status === "fulfilled" && configRes.value?.success ? configRes.value.data : [];
			const keys = buildConfiguredKeys(configs);
			setConfiguredKeys(keys);

			// Process monthly data
			const rawList =
				costRes.status === "fulfilled"
					? (costRes.value?.data?.data ?? costRes.value?.data ?? [])
					: [];

			const normalized = Array.isArray(rawList) ? rawList.map(normalizeMonthItem) : [];
			const filtered = applyFilter(normalized, keys);

			setMonths(filtered);
		} catch (e) {
			setError("Failed to load cost data. Please try again.");
		} finally {
			setLoading(false);
		}
	}, [userId]);

	useEffect(() => {
		fetchData();
	}, [fetchData]);

	// Re-fetch after saving a new tariff config
	const handleConfigSaved = useCallback(() => {
		closeConfig();
		fetchData();
	}, [closeConfig, fetchData]);

	// ── Derived state ─────────────────────────────────────────────────────────
	const noConfig = !loading && configuredKeys.size === 0;
	const noData = !loading && !noConfig && months.length === 0;

	// ── Handlers ──────────────────────────────────────────────────────────────
	const handleSelect = useCallback(
		(i) => {
			if (isDesktop) {
				// Desktop: select card → highlight + show in right panel
				setSelected(i);
			} else {
				// Tablet/mobile: no highlight, but store the month and open sheet
				setSelected(i);          // keep index for selectedMonth derivation
				setSheetOpen(true);
			}
		},
		[isDesktop],
	);

	// Clamp selected index when months list changes
	useEffect(() => {
		if (months.length > 0 && selected >= months.length) {
			setSelected(months.length - 1);
		}
	}, [months.length, selected]);

	const Menu = () => <ContextMenu items={[{ label: "Configure", onClick: openConfig }]} />;

	const selectedMonth = months[selected] ?? null;

	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				height: "100%",
				minHeight: 0,
				overflow: "hidden",
			}}
		>
			<ScreenHeader
				title="Cost Savings"
				subtitle={isDesktop ? "Monthly energy cost breakdown by configured tariff." : null}
				rightSlot={
					isDesktop ? (
						<div className="hidden lg:flex h-full items-center gap-5">
							<div className="flex-1">
								<Button
									{...elementProps("cost_configureBtn")}
									title="Configure"
									onClick={openConfig}
								/>
							</div>
						</div>
					) : (
						<Menu />
					)
				}
			/>

			<div
				style={{
					flex: 1,
					minHeight: 0,
					display: "flex",
					overflow: "hidden",
					gap: 12,
					padding: "4px 0 8px",
				}}
			>
				{/* ── Left panel ── */}
				<div
					style={{
						width: isDesktop ? "42%" : "100%",
						display: "flex",
						flexDirection: "column",
						minHeight: 0,
						overflow: "hidden",
						gap: 10,
					}}
				>
					<div
						style={{
							flexShrink: 0,
							borderRadius: 16,
							overflow: "hidden",
							background: theme.colors.card1,
							boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
						}}
					>
						<HeroBanner months={months} />
					</div>

					<div
						style={{
							flex: 1,
							minHeight: 0,
							borderRadius: 16,
							background: theme.colors.card1,
							boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
							overflow: "hidden",
							display: "flex",
							flexDirection: "column",
						}}
					>
						<div
							style={{
								padding: "14px 16px 12px",
								borderBottom: `0.5px solid ${theme.colors.divider1}`,
								flexShrink: 0,
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
							}}
						>
							<div>
								<div
									style={{
										fontSize: 13,
										fontWeight: 700,
										color: theme.colors.text,
										letterSpacing: "-0.2px",
									}}
								>
									Monthly Records
								</div>
								<div style={{ fontSize: 10, color: theme.colors.textSecondary, marginTop: 1 }}>
									{loading ? "Loading…" : `${months.length} month${months.length !== 1 ? "s" : ""}`}
								</div>
							</div>
						</div>

						{loading ? (
							<Skeleton theme={theme} />
						) : noConfig ? (
							<EmptyState theme={theme} type="noConfig" onConfigure={openConfig} />
						) : noData ? (
							<EmptyState theme={theme} type="noData" />
						) : (
							<MonthList selected={isDesktop ? selected : null} onSelect={handleSelect} months={months} />
						)}
					</div>
				</div>

				{/* ── Right panel (desktop) ── */}
				{isDesktop && (
					<div
						style={{
							flex: 1,
							minHeight: 0,
							display: "flex",
							flexDirection: "column",
							overflow: "hidden",
							borderRadius: 16,
							background: theme.colors.card1,
							boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
						}}
					>
						{selectedMonth ? (
							<InspectorPanel month={selectedMonth} />
						) : (
							<EmptyState
								theme={theme}
								type={noConfig ? "noConfig" : "noData"}
								onConfigure={openConfig}
							/>
						)}
					</div>
				)}
			</div>

			{(isMobile || isTablet) && selectedMonth && (
				<BottomSheet month={selectedMonth} open={sheetOpen} onClose={() => setSheetOpen(false)} />
			)}

			<CostConfigModal
				open={configOpen}
				onClose={closeConfig}
				onSave={saveTariff}
				saving={saving}
				saveError={saveError}
			/>
		</div>
	);
}
