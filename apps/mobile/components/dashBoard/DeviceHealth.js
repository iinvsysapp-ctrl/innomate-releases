// components/dashBoard/DeviceHealth.js
// Matches web DeviceHealth.jsx — Device Health Summary card with 4 health items
// Optimized for small iOS phones (SE / mini, ~320-375pt width)
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import {
	useTheme,
	elementProps,
	InfoIcon,
	ShieldAlertIcon,
	TimerIcon,
	VoltageFluctuationIcon,
	WarningIcon,
} from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import TooltipShell from "./TooltipShell";
import {
	TooltipTitle,
	TooltipRow,
	TooltipStatGrid,
	TooltipBar,
	TooltipFootnote,
} from "./TooltipPrimitive";
import useTooltipState from "../../hooks/useTooltipState";
import { IS_SMALL_SCREEN } from "../../Application_Configuration_Modules/common_constants";

// ─── Build health items (same logic as web) ──────────────────────────────────
const buildHealthItems = ({
	overview,
	deviceHealth,
	powerChart,
	alerts,
	deviceMonitoring,
}) => {
	// Needs attention — prefer server-side total from deviceHealth batch, fall back to local filter
	const unackedAlerts = (alerts?.alerts ?? []).filter((a) => !a.acknowledged);
	const unackedCount = deviceHealth?.unacknowledgedCount ?? unackedAlerts.length;
	const voltageAlerts = unackedAlerts.filter((a) =>
		["high_voltage", "low_voltage"].includes(a.label),
	).length;
	const currentAlerts = unackedAlerts.filter((a) =>
		["high_current", "low_current"].includes(a.label),
	).length;
	const criticalAlerts = unackedAlerts.filter((a) => a.label === "device_downtime").length;

	// Power fluctuations = powerChart current month totalEvents
	const totalVoltageEvents = powerChart?.totalEvents ?? 0;
	const highVoltageEvents =
		powerChart?.series?.reduce((s, m) => s + (m.highVoltage ?? 0), 0) ??
		powerChart?.highVoltageEvents ??
		0;
	const lowVoltageEvents =
		powerChart?.series?.reduce((s, m) => s + (m.lowVoltage ?? 0), 0) ??
		powerChart?.lowVoltageEvents ??
		0;
	const highCurrentEvents =
		powerChart?.series?.reduce((s, m) => s + (m.highCurrent ?? 0), 0) ??
		powerChart?.highCurrentEvents ??
		0;
	const lowCurrentEvents =
		powerChart?.series?.reduce((s, m) => s + (m.lowCurrent ?? 0), 0) ??
		powerChart?.lowCurrentEvents ??
		0;

	// Runtime overtime = device monitoring devices with sustained usage
	const dmDevices = Array.isArray(deviceMonitoring) ? deviceMonitoring : [];
	const overtimeDevs = dmDevices.filter((d) => d.alert === "Sustained Usage");
	const overtimeCount = overtimeDevs.length;
	const overtimeNames = overtimeDevs.map((d) => d.name ?? d.device_name ?? "—");

	return [
		{
			key: "critical",
			count: overview?.critical ?? 0,
			label: "Critical Devices",
			sub: "Not connected to server for over 24 hours",
			monthNote: "currently offline",
			Icon: ShieldAlertIcon,
			color: "#D92D20",
			bgColor: "rgba(217,45,32,0.1)",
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
			bgColor: "rgba(217,119,6,0.1)",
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
			sub: `${highVoltageEvents + lowVoltageEvents} voltage · ${
				highCurrentEvents + lowCurrentEvents
			} current`,
			monthNote: "this month",
			Icon: VoltageFluctuationIcon,
			color: "#2B7FFF",
			bgColor: "rgba(43,127,255,0.1)",
			tooltipData: {
				totalEvents: totalVoltageEvents,
				highVoltage: highVoltageEvents,
				lowVoltage: lowVoltageEvents,
				highCurrent: highCurrentEvents,
				lowCurrent: lowCurrentEvents,
			},
		},
		{
			key: "runtime",
			count: overtimeCount,
			label: "Runtime & Energy Alerts",
			sub:
				overtimeCount > 0
					? overtimeNames.slice(0, 2).join(", ") +
					  (overtimeNames.length > 2 ? ` +${overtimeNames.length - 2}` : "")
					: "No overtime devices",
			monthNote: "devices overtime",
			Icon: TimerIcon,
			color: "#9C27B0",
			bgColor: "rgba(156,39,176,0.1)",
			tooltipData: {
				sustainedUsage: overtimeCount,
				excessEnergy: deviceHealth?.excessEnergy ?? 0,
				runtimeThreshold: deviceHealth?.runtimeThreshold ?? "7 days",
				estExcessEnergy: deviceHealth?.estExcessEnergy ?? "0 kWh",
			},
		},
	];
};

// ─── Tooltip content per item type ───────────────────────────────────────────
const TooltipContent = ({ itemKey, data, palette }) => {
	const fmt = (v) => (v == null ? "--" : String(v));
	const monthLabel = new Date().toLocaleString("default", { month: "long", year: "numeric" });
	switch (itemKey) {
		case "critical":
			return (
				<>
					<TooltipTitle title="Critical Devices" palette={palette} />
					<TooltipStatGrid
						stats={[
							{ value: fmt(data.critical), label: "Critical", color: "#D92D20" },
							{ value: fmt(data.totalDevices), label: "Total devices", color: palette.title },
						]}
						palette={palette}
					/>
					<TooltipBar
						label="Critical ratio"
						pct={data.totalDevices > 0 ? Math.round((data.critical / data.totalDevices) * 100) : 0}
						color="#D92D20"
						palette={palette}
					/>
					<TooltipRow
						noBorder
						label="Status"
						value="Not connected for 24+ hrs"
						dot="#D92D20"
						valueColor="#D92D20"
						palette={palette}
					/>
					<TooltipFootnote
						text="A device becomes critical when it hasn't connected to the server for more than 24 hours. The device may be switched off, not connected to the internet, or need to be checked."
						palette={palette}
					/>
				</>
			);
		case "needs-attention":
			return (
				<>
					<TooltipTitle title={`Needs Attention — ${monthLabel}`} palette={palette} />
					<TooltipRow
						noBorder
						label="Total flagged"
						value={fmt(data.totalFlagged)}
						dot="#D97706"
						palette={palette}
					/>
					<TooltipRow
						label="High current"
						value={fmt(data.highCurrent)}
						dot="#D92D20"
						palette={palette}
					/>
					<TooltipRow
						label="Low current"
						value={fmt(data.lowCurrent)}
						dot="#3B82F6"
						palette={palette}
					/>
					<TooltipRow
						label="High voltage"
						value={fmt(data.highVoltage)}
						dot="#D97706"
						palette={palette}
					/>
					<TooltipRow
						label="Low voltage"
						value={fmt(data.lowVoltage)}
						dot="#9C27B0"
						palette={palette}
					/>
					<TooltipFootnote
						text="Devices showing abnormal activity requiring manual review"
						palette={palette}
					/>
				</>
			);
		case "voltage":
			return (
				<>
					<TooltipTitle title={`Power Fluctuations — ${monthLabel}`} palette={palette} />
					<TooltipStatGrid
						stats={[
							{ value: fmt(data.highVoltage), label: "High voltage", color: "#D92D20" },
							{ value: fmt(data.lowVoltage), label: "Low voltage", color: "#2B7FFF" },
						]}
						palette={palette}
					/>
					<TooltipStatGrid
						stats={[
							{ value: fmt(data.highCurrent), label: "High current", color: "#D97706" },
							{ value: fmt(data.lowCurrent), label: "Low current", color: "#9C27B0" },
						]}
						palette={palette}
					/>
					<TooltipFootnote
						text={`${
							data.totalEvents ?? 0
						} total voltage & current fluctuation events logged this month across all locations`}
						palette={palette}
					/>
				</>
			);
		case "runtime":
			return (
				<>
					<TooltipTitle title={`Runtime & Energy Alerts — ${monthLabel}`} palette={palette} />
					<TooltipStatGrid
						stats={[
							{ value: fmt(data.sustainedUsage), label: "Sustained Usage", color: "#9C27B0" },
							{ value: fmt(data.excessEnergy), label: "Excess energy", color: "#D97706" },
						]}
						palette={palette}
					/>
					<TooltipRow
						noBorder
						label="Runtime threshold"
						value={data.runtimeThreshold ?? "—"}
						palette={palette}
					/>
					<TooltipRow
						label="Est. excess energy"
						value={data.estExcessEnergy ?? "—"}
						palette={palette}
					/>
					<TooltipFootnote
						text="Devices exceeding duty cycle limits or consuming excess energy this month"
						palette={palette}
					/>
				</>
			);
		default:
			return <TooltipTitle title="Health data" palette={palette} />;
	}
};

// ─── Single health card ───────────────────────────────────────────────────────
const HealthCard = ({ item, theme, isDark }) => {
	const tooltip = useTooltipState();
	const palette = {
		bg: isDark ? "#0E0E10" : "#FFFFFF",
		border: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)",
		title: isDark ? "#FFFFFF" : "#1A1A1A",
		text: isDark ? "rgba(255,255,255,0.55)" : "#6B7280",
		mute: isDark ? "rgba(255,255,255,0.4)" : "#9CA3AF",
		divider: isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)",
		statBg: isDark ? "rgba(255,255,255,0.06)" : "#F9F9F9",
		barTrack: isDark ? "rgba(255,255,255,0.1)" : "#E5E7EB",
		footnote: isDark ? "rgba(255,255,255,0.38)" : "#9CA3AF",
	};
	const t = theme.colors;

	return (
		<>
			<TooltipShell
				visible={tooltip.visible}
				position={tooltip.position}
				onClose={tooltip.hide}
				palette={palette}
			>
				<TooltipContent itemKey={item.key} data={item.tooltipData} palette={palette} />
			</TooltipShell>

			<View
				ref={tooltip.ref}
				style={[
					s.card,
					{
						backgroundColor: t.card1,
						shadowColor: isDark ? "#000" : "rgba(0,0,0,0.15)",
					},
				]}
				{...elementProps(`DeviceHealth_${item.key}`)}
			>
				{/* Top accent stripe */}
				<View style={[s.stripe, { backgroundColor: item.color }]} />

				{/* Icon + count row */}
				<View style={s.topRow}>
					<View style={[s.iconWrap, { backgroundColor: item.bgColor }]}>
						<item.Icon size={IS_SMALL_SCREEN ? 18 : 22} color={item.color} />
					</View>
					<View style={s.countWrap}>
						<Text
							style={[s.count, { color: item.color }]}
							numberOfLines={1}
							adjustsFontSizeToFit
							minimumFontScale={0.6}
							maxFontSizeMultiplier={1.3}
						>
							{item.count}
						</Text>
						<Text style={[s.monthNote, { color: t.textSecondary }]} maxFontSizeMultiplier={1.3}>
							{item.monthNote}
						</Text>
					</View>
				</View>

				{/* Label + sub + info */}
				<View style={s.labelRow}>
					<Text
						style={[s.label, { color: t.textPrimary ?? t.text }]}
						numberOfLines={2}
						maxFontSizeMultiplier={1.4}
					>
						{item.label}
					</Text>
					<TouchableOpacity
						onPress={tooltip.toggle}
						hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
						accessibilityRole="button"
						accessibilityLabel={`More information about ${item.label}`}
						style={[s.infoBtn, { backgroundColor: theme.colors.card2 }]}
					>
						<InfoIcon width={13} height={13} color={theme.colors.textSecondary} />
					</TouchableOpacity>
				</View>
				<Text
					style={[s.sub, { color: t.textSecondary }]}
					numberOfLines={2}
					maxFontSizeMultiplier={1.4}
				>
					{item.sub}
				</Text>
			</View>
		</>
	);
};

const s = StyleSheet.create({
	card: {
		borderRadius: IS_SMALL_SCREEN ? 12 : 16,
		padding: IS_SMALL_SCREEN ? 12 : 16,
		overflow: "hidden",
		minHeight: IS_SMALL_SCREEN ? 148 : 160,
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.08,
		shadowRadius: 8,
		elevation: 3,
	},
	stripe: { position: "absolute", top: 0, left: 0, right: 0, height: 3, opacity: 0.9 },
	topRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: IS_SMALL_SCREEN ? 10 : 14,
		marginTop: 6,
	},
	iconWrap: {
		width: IS_SMALL_SCREEN ? 38 : 48,
		height: IS_SMALL_SCREEN ? 38 : 48,
		borderRadius: IS_SMALL_SCREEN ? 11 : 14,
		alignItems: "center",
		justifyContent: "center",
	},
	countWrap: { alignItems: "flex-end", maxWidth: "62%" },
	count: {
		fontSize: IS_SMALL_SCREEN ? 20 : 34,
		fontWeight: "900",
		letterSpacing: -1,
		lineHeight: IS_SMALL_SCREEN ? 31 : 38,
	},
	monthNote: { fontSize: IS_SMALL_SCREEN ? 9 : 10, fontWeight: "500", marginTop: 2 },
	labelRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
		gap: 6,
	},
	label: {
		fontSize: IS_SMALL_SCREEN ? 12 : 14,
		fontWeight: "700",
		flex: 1,
		lineHeight: IS_SMALL_SCREEN ? 16 : 18,
	},
	infoBtn: {
		width: 20,
		height: 20,
		borderRadius: 10,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	sub: {
		fontSize: IS_SMALL_SCREEN ? 9 : 11,
		marginTop: 4,
		lineHeight: IS_SMALL_SCREEN ? 13 : 15,
	},
});

// ─── Main component ───────────────────────────────────────────────────────────
export default function DeviceHealth({ data }) {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";
	const t = theme.colors;

	const healthItems = buildHealthItems({
		overview: data?.overview,
		deviceHealth: data?.deviceHealth,
		powerChart: data?.powerChart,
		alerts: data?.alerts,
		deviceMonitoring: data?.deviceMonitoring,
	});

	const monthLabel = new Date().toLocaleString("default", { month: "long", year: "numeric" });

	return (
		<View
			{...elementProps("DeviceHealth_Container")}
			style={[c.container, { backgroundColor: t.card1 }]}
		>
			{/* Header */}
			<View style={c.header}>
				<Text style={[c.title, { color: t.textPrimary ?? t.text }]} maxFontSizeMultiplier={1.3}>
					Device Health Summary
				</Text>
				<Text
					style={[c.sub, { color: t.textSecondary }]}
					numberOfLines={1}
					maxFontSizeMultiplier={1.3}
				>
					{monthLabel} · across all locations
				</Text>
			</View>

			<View style={c.grid}>
				{healthItems.map((item) => (
					<View key={item.key} style={c.cell}>
						<HealthCard item={item} theme={theme} isDark={isDark} />
					</View>
				))}
			</View>
		</View>
	);
}

const c = StyleSheet.create({
	container: {
		borderRadius: wpFromPx(20),
		padding: wpFromPx(IS_SMALL_SCREEN ? 12 : 16),
	},
	header: { marginBottom: hpFromPx(IS_SMALL_SCREEN ? 12 : 16) },
	title: {
		fontSize: rfFromPx(IS_SMALL_SCREEN ? 16 : 18),
		fontWeight: "700",
		letterSpacing: -0.3,
	},
	sub: { fontSize: rfFromPx(11), marginTop: hpFromPx(3) },
	grid: {
		flexDirection: "row",
		flexWrap: "wrap",
		gap: wpFromPx(IS_SMALL_SCREEN ? 8 : 12),
	},

	cell: { width: IS_SMALL_SCREEN ? "48.5%" : "47.5%" },
});
