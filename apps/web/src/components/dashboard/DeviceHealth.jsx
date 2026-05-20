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
const buildHealthItems = ({ overview, deviceHealth, powerChart }) => [
	{
		key: "critical",
		count: overview?.critical ?? 0,
		label: "Critical Devices",
		sub: "Offline 24+ hrs",
		monthNote: "this month",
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
		count: deviceHealth?.needsAttention ?? 0,
		label: "Needs Attention",
		sub: "Abnormal activity",
		monthNote: "this month",
		Icon: WarningIcon,
		color: "#D97706",
		bg: "primaryLight",
		Tooltip: AttentionTooltip,
		tooltipData: {
			totalFlagged: deviceHealth?.needsAttention ?? 0,
			highCurrent: deviceHealth?.highCurrent ?? 0,
			lowCurrent: deviceHealth?.lowCurrent ?? 0,
			highVoltage: deviceHealth?.highVoltage ?? 0,
			lowVoltage: deviceHealth?.lowVoltage ?? 0,
		},
	},
	{
		key: "voltage",
		count: powerChart?.totalEvents ?? 0,
		label: "Power Fluctuations",
		sub: "Tracks high/low voltage and current fluctuations",
		monthNote: "this month",
		Icon: VoltageFluctuationIcon,
		color: "blueIcon",
		bg: "blueVeryLight",
		Tooltip: VoltageTooltip,
		tooltipData: {
			totalEvents: powerChart?.totalEvents ?? 0,
			highVoltage: powerChart?.highVoltageEvents ?? 0,
			lowVoltage: powerChart?.lowVoltageEvents ?? 0,
		},
	},
	{
		key: "runtime",
		count: deviceHealth?.runtimeAlerts ?? 0,
		label: "Runtime & Energy Alerts",
		sub: "Overtime & excess energy",
		monthNote: "this month",
		Icon: TimerIcon,
		color: "#9C27B0",
		bgOverride: "#F3E8FF",
		Tooltip: RuntimeTooltip,
		tooltipData: {
			sustainedUsage: deviceHealth?.sustainedUsage ?? 0,
			excessEnergy: deviceHealth?.excessEnergy ?? 0,
			runtimeThreshold: deviceHealth?.runtimeThreshold ?? "7 days",
			estExcessEnergy: deviceHealth?.estExcessEnergy ?? "0 kWh",
		},
	},
];
const DeviceHealth = ({ data, stretch = false }) => {
	const { theme } = useTheme();
	const palette = getTooltipPalette(theme);

	const healthItems = buildHealthItems({
		overview: data?.overview,
		deviceHealth: data?.deviceHealth,
		powerChart: data?.powerChart,
	});

	const now = new Date();
	const monthLabel = now.toLocaleString("default", { month: "long", year: "numeric" });

	return (
		<div
			className={`rounded-2xl p-4 sm:p-5 ${stretch ? "flex-1 flex flex-col" : "mb-4"}`}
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

			<div
				className={`grid grid-cols-2 lg:grid-cols-1 md:grid-cols-4 xl:grid-cols-2 gap-4 ${stretch ? "flex-1" : ""}`}
				style={{ overflow: "visible" }}
			>
				{healthItems.map((item) => (
					<HealthCard
						key={item.key}
						item={item}
						theme={theme}
						palette={palette}
						tooltipData={item.tooltipData}
					/>
				))}
			</div>
		</div>
	);
};

export default DeviceHealth;
