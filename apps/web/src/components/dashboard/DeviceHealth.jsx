// components/dashboard/DeviceHealth/DeviceHealth.jsx
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import {
	elementProps,
	ShieldAlertIcon,
	TimerIcon,
	VoltageFluctuationIcon,
	WarningIcon,
} from "@packages/shared";

import { getTooltipPalette } from "../../utils/TooltipPalette";
import HealthCard from "./DeviceHealth/HealthCard";
import {
	AttentionTooltip,
	CriticalTooltip,
	RuntimeTooltip,
	VoltageTooltip,
} from "./DeviceHealth/tooltips";
const buildHealthItems = ({ overview, deviceHealth, powerChart, alerts, deviceMonitoring }) => {
	// Needs attention — prefer server-side total from deviceHealth batch, fall back to local filter
	const unackedAlerts = (alerts?.alerts ?? []).filter((a) => !a.acknowledged);
	const unackedCount  = deviceHealth?.unacknowledgedCount ?? unackedAlerts.length;
	// Alert type breakdown for tooltip
	const criticalAlerts = unackedAlerts.filter((a) => a.label === "device_downtime").length;
	const voltageAlerts  = unackedAlerts.filter((a) => ["high_voltage","low_voltage"].includes(a.label)).length;
	const currentAlerts  = unackedAlerts.filter((a) => ["high_current","low_current"].includes(a.label)).length;

	// Power fluctuations = totalEvents from current-month powerChart
	const totalVoltageEvents = powerChart?.totalEvents ?? 0;
	const highVoltageEvents  = powerChart?.series?.reduce((s, m) => s + (m.highVoltage ?? 0), 0) ?? powerChart?.highVoltageEvents ?? 0;
	const lowVoltageEvents   = powerChart?.series?.reduce((s, m) => s + (m.lowVoltage  ?? 0), 0) ?? powerChart?.lowVoltageEvents  ?? 0;
	const highCurrentEvents  = powerChart?.series?.reduce((s, m) => s + (m.highCurrent ?? 0), 0) ?? powerChart?.highCurrentEvents ?? 0;
	const lowCurrentEvents   = powerChart?.series?.reduce((s, m) => s + (m.lowCurrent  ?? 0), 0) ?? powerChart?.lowCurrentEvents  ?? 0;

	// Runtime overtime = devices from device monitoring with sustained usage
	const dmDevices      = Array.isArray(deviceMonitoring) ? deviceMonitoring : [];
	const overtimeCount  = dmDevices.filter((d) => d.alert === "Sustained Usage").length;
	const overtimeNames  = dmDevices.filter((d) => d.alert === "Sustained Usage").map((d) => d.name ?? d.device_name ?? "—");

	return [
	{
		key: "critical",
		count: overview?.critical ?? 0,
		label: "Critical Devices",
		sub: "Not connected to server for over 24 hours",
		monthNote: "currently offline",
		Icon: ShieldAlertIcon,
		color: "#D92D20",
		bg: "redSubtleBg",
		Tooltip: CriticalTooltip,
		tooltipData: {
			totalDevices: overview?.totalDevices ?? 0,
			critical: overview?.critical ?? 0,
		},
	},
	{
		key: "needs-attention",
		count: unackedCount,
		label: "Needs Attention",
		sub: `${unackedCount} unacknowledged alert${unackedCount !== 1 ? "s" : ""}`,
		monthNote: "unacknowledged",
		Icon: WarningIcon,
		color: "#D97706",
		bg: "primaryLight",
		Tooltip: AttentionTooltip,
		tooltipData: {
			totalFlagged: unackedCount,
			highCurrent: currentAlerts,
			lowCurrent: 0,
			highVoltage: voltageAlerts,
			lowVoltage: 0,
		},
	},
	{
		key: "voltage",
		count: totalVoltageEvents,
		label: "Power Fluctuations",
		sub: `${highVoltageEvents + lowVoltageEvents} voltage · ${highCurrentEvents + lowCurrentEvents} current events`,
		monthNote: "this month",
		Icon: VoltageFluctuationIcon,
		color: "blueIcon",
		bg: "blueVeryLight",
		Tooltip: VoltageTooltip,
		tooltipData: {
			totalEvents: totalVoltageEvents,
			highVoltage: highVoltageEvents,
			lowVoltage:  lowVoltageEvents,
			highCurrent: highCurrentEvents,
			lowCurrent:  lowCurrentEvents,
		},
	},
	{
		key: "runtime",
		count: overtimeCount,
		label: "Runtime & Energy Alerts",
		sub: overtimeCount > 0 ? overtimeNames.slice(0, 2).join(", ") + (overtimeNames.length > 2 ? ` +${overtimeNames.length - 2}` : "") : "No overtime devices",
		monthNote: "devices overtime",
		Icon: TimerIcon,
		color: "#9C27B0",
		bgOverride: "#F3E8FF",
		Tooltip: RuntimeTooltip,
		tooltipData: {
			sustainedUsage: overtimeCount,
			excessEnergy: deviceHealth?.excessEnergy ?? 0,
			runtimeThreshold: deviceHealth?.runtimeThreshold ?? "7 days",
			estExcessEnergy: deviceHealth?.estExcessEnergy ?? "0 kWh",
		},
	},
	]};

const DeviceHealthSkeleton = ({ theme, stretch }) => {
	const isDark = theme.mode === "dark";
	const base = isDark ? "#2a2a2a" : "#e5e7eb";
	const shine = isDark ? "#3a3a3a" : "#f3f4f6";
	const anim = "skDHPulse 1.5s ease-in-out infinite";
	const sk = (w = "100%", h = 12, r = 6, delay = "0s") => (
		<div style={{ width: w, height: h, borderRadius: r, background: `linear-gradient(90deg,${base} 25%,${shine} 50%,${base} 75%)`, backgroundSize: "200% 100%", animation: anim, animationDelay: delay, flexShrink: 0 }} />
	);
	return (
		<>
			<style>{`@keyframes skDHPulse{0%,100%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
			<div className={stretch ? "device-health-grid" : "grid grid-cols-2 md:grid-cols-4 xl:grid-cols-2 gap-4"}>
				{Array.from({ length: 4 }).map((_, i) => (
					<div key={i} className="h-full" style={{ borderRadius: 16, padding: "14px 16px", minHeight: 100, backgroundColor: theme.colors.card1, boxShadow: "0 1px 4px rgba(0,0,0,0.05)", display:"flex", flexDirection:"column", justifyContent:"space-between", animationDelay:`${i*0.1}s` }}>
						<div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
							{sk(36, 36, 10, `${i*0.1}s`)}
							<div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:5 }}>{sk("50px", 22, 6, `${i*0.1}s`)}{sk("36px", 8, 4, `${i*0.1}s`)}</div>
						</div>
						<div style={{ display:"flex", flexDirection:"column", gap:6, marginTop:10 }}>{sk("70%", 11, 5, `${i*0.1}s`)}{sk("55%", 9, 4, `${i*0.1}s`)}</div>
					</div>
				))}
			</div>
		</>
	);
};

const DeviceHealth = ({ data, stretch = false, loading = false }) => {
	const { theme } = useTheme();
	const palette = getTooltipPalette(theme);

	const healthItems = buildHealthItems({
		overview:         data?.overview,
		deviceHealth:     data?.deviceHealth,
		powerChart:       data?.powerChart,
		alerts:           data?.alerts,
		deviceMonitoring: data?.deviceMonitoring,
	});

	const now = new Date();
	const monthLabel = now.toLocaleString("default", { month: "long", year: "numeric" });

	return (
		<div
			className={`rounded-2xl p-4 sm:p-5 ${stretch ? "flex-1 flex flex-col min-h-0" : "mb-4"}`}
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("DeviceHealth_Container")}
		>
			<div className="flex items-start justify-between mb-4">
				<div>
					<h2
						className="font-bold"
						style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
					>
						Device Health Summary
					</h2>
					<p className="mt-0.5" style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
						{monthLabel} · across all locations
					</p>
				</div>
			</div>
			{loading ? (
				<DeviceHealthSkeleton theme={theme} stretch={stretch} />
			) : (
			<div
				className={`${stretch ? "device-health-grid" : "grid grid-cols-2 md:grid-cols-4 xl:grid-cols-2 gap-4"}`}
				style={{ overflow: "visible" }}
			>
				{healthItems.map((item) => (
					<div key={item.key} className="h-full">
						<HealthCard
							item={item}
							theme={theme}
							palette={palette}
							tooltipData={item.tooltipData}
							compact={stretch}
						/>
					</div>
				))}
			</div>
			)}
		</div>
	);
};

export default DeviceHealth;
