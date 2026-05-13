import React, { useMemo } from "react";
import StatusBadge from "./StatusBadge";
import { useTheme } from "@innomate/theme";
import { computeInsights, WaveIcon } from "@packages/shared";

// ─── Icon map ─────────────────────────────────────────────────────────────────
const ICON_MAP = {
	bolt: "ti-bolt",
	clock: "ti-clock",
	trend: "ti-trending-up",
	alert: "ti-alert-triangle",
	check: "ti-circle-check",
	power: "ti-power",
};

// ─── StatGrid ─────────────────────────────────────────────────────────────────
const StatGrid = ({ device, theme }) => {
	const { energy, runtime, status, alert } = device;

	const stats = [
		{
			label: "Energy",
			value: energy !== null ? `${energy} kWh` : "—",
			sub: energy !== null && energy >= 100 ? "above avg by 45%" : "within target",
			color: theme.colors.green,
		},
		{
			label: "Runtime",
			value: runtime,
			sub: alert === "Sustained Usage" ? "Sustained Usage condition" : "Operating normally",
			color: alert ? theme.colors.primaryBrand : theme.colors.text,
		},
		{
			label: "Status",
			value: status,
			sub: status === "ON" ? "operating normally" : "powered off",
			color: status === "ON" ? theme.colors.green : theme.colors.red,
		},
		{
			label: "Operational Status",
			value: alert ?? "Stable",
			sub: alert ? "Devices under continuous operation" : "no issues detected",
			color: alert ? theme.colors.primaryBrand : theme.colors.green,
		},
	];

	return (
		<div className="grid grid-cols-2 gap-2 mt-2.5">
			{stats.map((s) => (
				<div
					key={s.label}
					className="rounded-[10px] px-3 py-2.5"
					style={{ backgroundColor: theme.colors.background }}
				>
					<div
						className="text-[9px] font-bold uppercase tracking-[0.07em] mb-0.75"
						style={{ color: theme.colors.textSecondary }}
					>
						{s.label}
					</div>
					<div className="text-[17px] font-extrabold tracking-[-0.4px]" style={{ color: s.color }}>
						{s.value}
					</div>
					<div className="text-[10px] mt-px" style={{ color: theme.colors.textSecondary }}>
						{s.sub}
					</div>
				</div>
			))}
		</div>
	);
};

// ─── InsightCard ──────────────────────────────────────────────────────────────
const INSIGHT_STYLES = {
	ok: { bg: "#EAF3DE", color: "#3B6D11", bar: "#5A9E2F" },
	warn: { bg: "#FAEEDA", color: "#854F0B", bar: "#C07820" },
	danger: { bg: "#FCEBEB", color: "#A32D2D", bar: "#D94040" },
};
const getInsightStyles = (type, isDark, theme) => {
	const styles = {
		green: {
			bg: isDark ? theme.colors.greenLight : theme.colors.greenHierarchy1,
			color: isDark ? theme.colors.darkGreen : "#3B6D11",
			bar: isDark ? theme.colors.green : theme.colors.green,
			track: isDark ? theme.colors.greenLight : "#C4E8CC",
		},

		primary: {
			bg: isDark ? "#2e1f08" : "#FAEEDA",
			color: isDark ? "#c07820" : "#854F0B",
			bar: isDark ? "#C07820" : "#C07820",
			track: isDark ? "#2e1f08" : "#f5d9a8",
		},
		blue: {
			bg: isDark ? theme.colors.blueVeryLight : "#C7E3FF",
			color: theme.colors.blue,
			bar: theme.colors.blue,
			track: isDark ? theme.colors.blueVeryLight : "#C7E3FF",
		},
		grey: {
			bg: isDark ? theme.colors.blueVeryLight : "#C7E3FF",
			color: theme.colors.blue,
			bar: theme.colors.blue,
			track: isDark ? theme.colors.blueVeryLight : "#C7E3FF",
		},
	};
	return styles[type] || styles.ok;
};
const InsightCard = ({ insight, theme }) => {
	const isDark = theme.mode == "dark";
	const s = getInsightStyles(insight.color, isDark, theme);
	const iconClass = ICON_MAP[insight.icon] || "ti-info-circle";
	const hasBar = typeof insight.progress === "number";

	return (
		<div
			className="flex flex-col gap-2 px-3 py-2.5 rounded-[10px] mb-2"
			style={{ backgroundColor: theme.colors.background }}
		>
			{/* Top row — icon + text + badge */}
			<div className="flex items-start gap-2.5">
				<div
					className="shrink-0 flex items-center justify-center rounded-[8px]"
					style={{ width: 28, height: 28, background: s.bg }}
				>
					<i
						className={`ti ${iconClass}`}
						style={{ fontSize: 13, color: s.color }}
						aria-hidden="true"
					/>
				</div>

				<div className="flex-1 min-w-0">
					<div className="text-[11px] font-bold leading-tight" style={{ color: theme.colors.text }}>
						{insight.title}
					</div>
					<div
						className="text-[10px] mt-0.5 leading-snug"
						style={{ color: theme.colors.textSecondary }}
					>
						{insight.desc}
					</div>
				</div>

				{insight.meta && (
					<div
						className="shrink-0 text-[9px] font-extrabold px-2 py-0.5 rounded-md self-start mt-0.5 tracking-wide"
						style={{ background: s.bg, color: s.color }}
					>
						{insight.meta}
					</div>
				)}
			</div>

			{/* Progress bar + sub label */}
			{hasBar && (
				<div className="flex flex-col gap-1 mt-2">
					<div
						className="w-full rounded-full overflow-hidden"
						style={{ height: 3, backgroundColor: s.track }}
					>
						<div
							className="h-full rounded-full transition-all duration-500"
							style={{ width: `${insight.progress}%`, backgroundColor: s.bar }}
						/>
					</div>
					<div className="flex justify-between items-center">
						{insight.sub && (
							<span
								className="text-[9px] leading-tight"
								style={{ color: theme.colors.textSecondary }}
							>
								{insight.sub}
							</span>
						)}
						<span className="text-[9px] font-bold tabular-nums ml-auto" style={{ color: s.color }}>
							{insight.progress}%
						</span>
					</div>
				</div>
			)}
		</div>
	);
};

// ─── InspectorPanel ───────────────────────────────────────────────────────────
const InspectorPanel = ({ device, allDevices = [] }) => {
	if (!device) return null;

	const { id, type, model, status, alert, energy, location, installed } = device;
	const locStr = `${location.apt} › ${location.floor} › ${location.home}`;
	const badgeStatus = status === "OFF" ? "OFF" : "ON";

	const { theme } = useTheme();

	const insights = useMemo(() => computeInsights(device, allDevices), [device, allDevices]);

	return (
		<div
			className="flex-1 min-h-0 flex flex-col overflow-hidden rounded-2xl"
			style={{ backgroundColor: theme.colors.card1 }}
		>
			{/* ── Sticky Header ── */}
			<div
				className="px-4 pt-2.5 pb-2 flex items-center gap-2.5 shrink-0 rounded-t-2xl"
				style={{
					backgroundColor: theme.colors.card1,
					zIndex: 1,
					borderBottom: `0.5px solid ${theme.colors.divider1}`,
				}}
			>
				<div
					className="w-7.5 h-7.5 rounded-full shrink-0 flex items-center justify-center"
					style={{ backgroundColor: theme.colors.greenHierarchy1 }}
				>
					<WaveIcon color={theme.colors.green} />
				</div>

				<div className="flex-1 min-w-0">
					<div className="text-sm font-bold" style={{ color: theme.colors.text }}>
						{id}
					</div>
					<div
						className="text-[10px] whitespace-nowrap overflow-hidden text-ellipsis"
						style={{ color: theme.colors.textSecondary }}
					>
						{locStr}
					</div>
				</div>

				<StatusBadge
					status={badgeStatus}
					label={status}
					style={{ fontSize: 11, padding: "4px 10px", flexShrink: 0 }}
				/>
			</div>

			{/* ── Scrollable Body ── */}
			<div
				className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-3.5 pb-3.5"
				style={{
					scrollbarWidth: "thin",
					scrollbarColor: "#C49A1A33 transparent",
					backgroundColor: theme.colors.card1,
				}}
			>
				<div
					className="text-[9px] font-bold uppercase mt-3.5 mb-2"
					style={{ color: theme.colors.textSecondary }}
				>
					Detail Inspector
				</div>

				{/* Hero Card */}
				<div
					className="px-4.5 pt-4 pb-3.5 rounded-[14px] relative overflow-hidden"
					style={{ backgroundColor: theme.colors.background }}
				>
					<div
						className="text-[9px] font-bold  uppercase mb-1.5"
						style={{ color: theme.colors.textSecondary }}
					>
						Energy Consumed
					</div>
					<div
						className="text-[32px] font-black tracking-[-1px] leading-none"
						style={{ color: theme.colors.text }}
					>
						{energy !== null ? `${energy} kWh` : "—"}
					</div>
				</div>

				<StatGrid device={device} theme={theme} />

				{/* ── Device Info ── */}
				<div
					className="text-[9px] font-bold uppercase mt-3.5 mb-2"
					style={{ color: theme.colors.textSecondary }}
				>
					Device Information
				</div>

				<div
					className="rounded-[10px] overflow-hidden"
					style={{ backgroundColor: theme.colors.background }}
				>
					{[
						["Type", type],
						["Model", model],
						["Location", locStr],
						["Installed", installed],
					].map(([label, val], i, arr) => (
						<div
							key={label}
							className="flex justify-between px-3 py-1.75 text-[11px]"
							style={{
								borderBottom: i === arr.length - 1 ? "none" : `1px solid ${theme.colors.divider1}`,
							}}
						>
							<span style={{ color: theme.colors.textSecondary }}>{label}</span>
							<span
								className="font-semibold text-right max-w-[60%]"
								style={{ color: theme.colors.text }}
							>
								{val}
							</span>
						</div>
					))}
				</div>

				{/* ── Key Insights ── */}
				<div
					className="text-[9px] font-bold uppercase mt-3.5 mb-2"
					style={{ color: theme.colors.textSecondary }}
				>
					Key Insights
				</div>

				<div className="flex flex-col">
					{insights.map((ins, i) => (
						<InsightCard key={i} insight={ins} theme={theme} />
					))}
				</div>
			</div>
		</div>
	);
};

export default InspectorPanel;
