// components/dashboard/RecentAlerts/RecentAlerts.jsx

import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { ArrowIcon, elementProps, getAlertStyles } from "@packages/shared";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";

// ─── Shared Icon Components ───────────────────────────────────────────────────

export const WarningTriangle = ({ color, size = 16 }) => (
	<svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<path
			d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
			fill={color}
			fillOpacity="0.18"
			stroke={color}
			strokeWidth="1.6"
		/>
		<line
			x1="12"
			y1="9"
			x2="12"
			y2="13"
			stroke={color}
			strokeWidth="1.6"
			strokeLinecap="round"
		/>
		<circle cx="12" cy="16.5" r="0.8" fill={color} />
	</svg>
);

export const DeviceOfflineIcon = ({ color, size = 16 }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="1.6"
	>
		<rect x="2" y="3" width="20" height="14" rx="2" />
		<line x1="8" y1="21" x2="16" y2="21" />
		<line x1="12" y1="17" x2="12" y2="21" />
		<line x1="1" y1="1" x2="23" y2="23" strokeWidth="1.8" />
	</svg>
);

// ─── Shared Design Tokens ─────────────────────────────────────────────────────

export const ALERT_STYLES = {
	CRITICAL: {
		typeBg: "#FEE2E2",
		typeColor: "#DC2626",
		cardBg: "redSubtleBg",
		borderKey: "red",
		iconColor: "#DC2626",
		iconBg: "#FEE2E2",
		dot: "#DC2626",
	},
	WARNING: {
		typeBg: "#FEF3C7",
		typeColor: "#D97706",
		cardBg: "primaryLight",
		borderKey: "yellow",
		iconColor: "#D97706",
		iconBg: "#FEF3C7",
		dot: "#D97706",
	},
	RESOLVED: {
		typeBg: "#F3F4F6",
		typeColor: "#6B7280",
		cardBg: "card2",
		borderKey: "card2",
		iconColor: "#9CA3AF",
		iconBg: "#F3F4F6",
		dot: "#9CA3AF",
	},
};

// ─── Shared AlertActionBadge ──────────────────────────────────────────────────

export const AlertActionBadge = ({ action, typeColor, primaryBrand, greenLight }) => {
	if (action === "acknowledge" || action === "take-action") {
		return (
			<button
				className="text-[10px] font-bold text-white px-2.5 py-1 rounded-[36px] hover:opacity-90 active:scale-95 transition-all"
				style={{ backgroundColor: primaryBrand }}
			>
				Acknowledge
			</button>
		);
	}
	if (action === "acknowledged") {
		return (
			<span
				className="text-[10px] font-semibold px-2.5 py-1 rounded-[36px]"
				style={{ color: "#16A34A", backgroundColor: greenLight ?? "#DCFCE7" }}
			>
				✓ Acknowledged
			</span>
		);
	}
	return null;
};

// ─── Shared AlertTypeBadge ────────────────────────────────────────────────────

export const AlertTypeBadge = ({ type, typeBg, typeColor }) => (
	<span
		className="text-[9px] font-bold px-1.5 py-0.5 rounded-md tracking-wider uppercase"
		style={{ backgroundColor: typeBg, color: typeColor }}
	>
		{type}
	</span>
);

// ─── Shared AlertIcon ─────────────────────────────────────────────────────────

export const AlertIcon = ({ type, iconColor, iconBg, size = 14 }) => (
	<div
		className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
		style={{ backgroundColor: iconBg }}
	>
		{type === "CRITICAL" ? (
			<DeviceOfflineIcon color={iconColor} size={size} />
		) : (
			<WarningTriangle color={iconColor} size={size} />
		)}
	</div>
);

// ─── Alert data ───────────────────────────────────────────────────────────────

const alerts = [
	{
		id: "alert-1",
		type: "CRITICAL",
		title: "Device Downtime", // kept for backward-compat
		subtype: "Device Downtime", // ✅ added
		time: "03-06-2026 09:14 AM",
		timeAgo: "4 hours ago",
		desc: "Device offline for 4+ hours on Floor 1, Apartment 1",
		location: "Apartment 1 > Floor 1 > Room 3 > flat 1",
		device: "AC-005",
		action: "take-action",
	},
	{
		id: "alert-2",
		type: "WARNING",
		title: "Low Voltage",
		subtype: "Low Voltage", // ✅ added
		time: "03-06-2026 09:14 AM",
		timeAgo: "4 hours ago",
		desc: "Voltage exceeds the safe threshold in London: 248V (limit: 240V).",
		location: "Apartment 1 > Floor 1 > Room 2 > flat 1",
		device: "AC-005",
		action: "acknowledge",
	},
	{
		id: "alert-3",
		type: "WARNING",
		title: "High Voltage",
		subtype: "High Voltage", // ✅ added
		time: "03-06-2026 09:14 AM",
		timeAgo: "4 hours ago",
		desc: "Voltage exceeds the safe threshold in London: 248V (limit: 240V).",
		location: "Apartment 1 > Floor 1 > Room 2 > flat 1",
		device: "AC-005",
		action: "acknowledged",
	},
	{
		id: "alert-4",
		type: "WARNING",
		title: "High Voltage",
		subtype: "High Current", // ✅ added (matches file 3 pattern)
		time: "05-06-2026 07:11 AM",
		timeAgo: "6 hrs ago",
		desc: "High Current detected in London: 1000Amp",
		location: "Apartment 1 > Floor 1 > Room 2 > flat 1",
		device: "AC-026",
		action: "acknowledged",
	},
	{
		id: "alert-5",
		type: "CRITICAL",
		title: "Device Downtime",
		subtype: "Device Downtime", // ✅ added
		time: "05-06-2026 10:00 AM",
		timeAgo: "2 hrs ago",
		desc: "Device offline for 2+ hours on Floor 3, Apartment 2",
		location: "Apartment 2 > Floor 3 > Room 1 > flat 2",
		device: "AC-011",
		action: "take-action",
	},
	{
		id: "alert-6",
		type: "WARNING",
		title: "High Current",
		subtype: "High Current", // ✅ added
		time: "05-06-2026 11:30 AM",
		timeAgo: "1 hr ago",
		desc: "High Current detected in Berlin: 950Amp (limit: 800Amp)",
		location: "Apartment 3 > Floor 2 > Room 4 > flat 1",
		device: "AC-019",
		action: "acknowledge",
	},
];

const VISIBLE_COUNT = 3;

// ─── Single Alert Card ────────────────────────────────────────────────────────

const AlertCard = ({ alert }) => {
	const { theme } = useTheme();
	const isDark = theme.mode == "dark";
	const styleKey = alert.action === "acknowledged" ? "RESOLVED" : alert.type;
	const styles =
		getAlertStyles(theme, isDark)[styleKey] ?? getAlertStyles(theme, isDark).RESOLVED;

	return (
		<div
			className="rounded-2xl p-3.5 flex flex-col justify-between"
			style={{
				backgroundColor: styles.cardBg,
				border: `1px solid ${styles.border}`,
				// borderLeft: "none",
				flex: "1 1 0",
				minWidth: 0,
			}}
			{...elementProps(`RecentAlert_${alert.id}`)}
		>
			{/* Top: badges + time */}
			<div>
				<div className="flex items-start justify-between gap-1.5 mb-2">
					<div className="flex items-center gap-1.5 flex-wrap">
						<AlertTypeBadge type={alert.type} typeBg={styles.typeBg} typeColor={styles.typeColor} />
						<span
							className="text-[10px] font-semibold px-2 py-0.5 rounded-[5px]"
							style={{
								color: theme.colors.textSecondary,
								backgroundColor: styles.titleBadgeBg,
							}}
						>
							{alert.subtype}
						</span>
					</div>
					<div className="flex flex-col items-end flex-shrink-0">
						<span
							className="text-[9px] whitespace-nowrap"
							style={{ color: theme.colors.textSecondary }}
						>
							{alert.time}
						</span>
						<span className="text-[9px]" style={{ color: theme.colors.textSecondary }}>
							{alert.timeAgo}
						</span>
					</div>
				</div>

				{/* Icon + description */}
				<div className="flex items-start gap-2 mb-2">
					<AlertIcon
						type={alert.type}
						iconColor={styles.iconColor}
						iconBg={styles.iconBg}
						size={14}
					/>
					<p
						className="text-[11px] font-semibold leading-snug"
						style={{ color: theme.colors.textPrimary }}
					>
						{alert.desc}
					</p>
				</div>

				{alert.location && (
					<p
						className="text-[10px] mb-2 leading-tight"
						style={{ color: theme.colors.textSecondary }}
					>
						{alert.location}
					</p>
				)}
			</div>

			{/* Bottom: device dot + action */}
			<div className="flex items-center justify-between mt-1.5">
				<div className="flex items-center gap-1.5">
					<span
						className="w-2 h-2 rounded-full flex-shrink-0"
						style={{ backgroundColor: styles.dot }}
					/>
					<span className="text-[11px] font-semibold" style={{ color: theme.colors.textSecondary }}>
						{alert.device}
					</span>
				</div>
				<AlertActionBadge
					action={alert.action}
					typeColor={styles.typeColor}
					primaryBrand={theme.colors.primaryBrand}
					greenLight={theme.colors.greenLight}
				/>
			</div>
		</div>
	);
};

// ─── RecentAlerts ─────────────────────────────────────────────────────────────

const RecentAlerts = () => {
	const { theme } = useTheme();
	const navigate = useNavigate();

	const visibleAlerts = alerts.slice(0, VISIBLE_COUNT);
	const hiddenCount = alerts.length - VISIBLE_COUNT;

	return (
		<div
			className="rounded-2xl p-4 sm:p-5 mb-4"
			style={{ backgroundColor: theme.colors.card1 }}
			{...elementProps("RecentAlerts_Container")}
		>
			{/* Header */}
			<div className="flex items-start justify-between mb-4">
				<div>
					<h2
						className="font-bold"
						style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
					>
						Recent Alerts
					</h2>
					<p className="mt-0.5" style={{ color: theme.colors.textSecondary, fontSize: FONT.SMALL }}>
						Stay informed, stay in control
					</p>
				</div>
				<div className="flex items-center gap-2">
					{hiddenCount > 0 && (
						<span className="text-[11px] font-medium" style={{ color: theme.colors.textSecondary }}>
							+{hiddenCount} more alerts
						</span>
					)}
					<button
						className="flex items-center gap-1 text-[12px] cursor-pointer font-medium hover:opacity-80"
						style={{ color: theme.colors.primaryBrand }}
						onClick={() => navigate(ROUTE_PATHS.RECENT_ALERTS)}
						{...elementProps("RecentAlerts_ViewMoreButton")}
					>
						View More <ArrowIcon direction="right" color={theme.colors.primaryBrand} />
					</button>
				</div>
			</div>

			{/* Alert row */}
			<div className="flex flex-col xl:flex-row gap-3">
				{visibleAlerts.map((alert) => (
					<AlertCard key={alert.id} alert={alert} />
				))}
			</div>
		</div>
	);
};

export default RecentAlerts;
