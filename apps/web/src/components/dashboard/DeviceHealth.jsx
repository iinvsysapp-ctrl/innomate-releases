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

/**
 * Build the health items array from available normalized data.
 *
 * Sources (all from useDashboardData → data):
 *   overview.critical         → critical devices
 *   deviceHealth.needsAttention → needs attention   (requires DEVICE_HEALTH section enabled)
 *   powerChart.totalEvents    → power fluctuations
 *   deviceHealth.runtimeAlerts  → runtime alerts    (requires DEVICE_HEALTH section enabled)
 *
 * Falls back to 0 when a section hasn't been fetched yet.
 */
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
	},
];

/**
 * Props
 * ─────
 * data    — the full normalized dashboard data object from useDashboardData:
 *           { overview, deviceHealth, powerChart, ... }
 * stretch — fill remaining column height
 */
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
				className={`grid grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4 ${stretch ? "flex-1" : ""}`}
				style={{ overflow: "visible" }}
			>
				{healthItems.map((item) => (
					<HealthCard key={item.key} item={item} theme={theme} palette={palette} />
				))}
			</div>
		</div>
	);
};

export default DeviceHealth;
