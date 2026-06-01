// components/dashboard/RecentAlerts/RecentAlerts.jsx

import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { ArrowIcon, elementProps } from "@packages/shared";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATHS } from "../../routes/routePaths";

// ─── Icons ────────────────────────────────────────────────────────────────────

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

// ─── Label → display config ───────────────────────────────────────────────────

const LABEL_CONFIG = {
	device_downtime: { type: "CRITICAL", subtype: "Device Downtime" },
	low_voltage: { type: "WARNING", subtype: "Low Voltage" },
	high_voltage: { type: "WARNING", subtype: "High Voltage" },
	high_current: { type: "WARNING", subtype: "High Current" },
	low_current: { type: "WARNING", subtype: "Low Current" },
};

const resolveLabel = (label = "", acknowledged = false) => {
	const cfg = LABEL_CONFIG[label] ?? { type: "WARNING", subtype: label.replace(/_/g, " ") };
	return { ...cfg, styleKey: acknowledged ? "RESOLVED" : cfg.type };
};

// ─── Shared style tokens ──────────────────────────────────────────────────────

const ALERT_STYLES = {
	CRITICAL: {
		typeBg: "#FEE2E2",
		typeColor: "#DC2626",
		cardBg: "#FFF5F5",
		border: "#FECACA",
		iconColor: "#DC2626",
		iconBg: "#FEE2E2",
		titleBadgeBg: "#FEE2E2",
		dot: "#DC2626",
	},
	WARNING: {
		typeBg: "#FEF3C7",
		typeColor: "#D97706",
		cardBg: "#FFFBEB",
		border: "#FDE68A",
		iconColor: "#D97706",
		iconBg: "#FEF3C7",
		titleBadgeBg: "#FEF3C7",
		dot: "#D97706",
	},
	RESOLVED: {
		typeBg: "#F3F4F6",
		typeColor: "#6B7280",
		cardBg: "#F9FAFB",
		border: "#E5E7EB",
		iconColor: "#9CA3AF",
		iconBg: "#F3F4F6",
		titleBadgeBg: "#F3F4F6",
		dot: "#9CA3AF",
	},
};

// ─── Timestamp formatter ──────────────────────────────────────────────────────

const formatTime = (ts) => {
	if (!ts) return { full: "—", ago: "" };
	const date = typeof ts === "number" ? new Date(ts) : new Date(ts);
	if (isNaN(date)) return { full: String(ts), ago: "" };

	const full = date
		.toLocaleString("en-GB", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			hour12: true,
		})
		.replace(",", "");

	const diffMs = Date.now() - date.getTime();
	const diffMin = Math.floor(diffMs / 60000);
	const ago =
		diffMin < 1
			? "just now"
			: diffMin < 60
				? `${diffMin} min ago`
				: diffMin < 1440
					? `${Math.floor(diffMin / 60)} hr${Math.floor(diffMin / 60) > 1 ? "s" : ""} ago`
					: `${Math.floor(diffMin / 1440)} day${Math.floor(diffMin / 1440) > 1 ? "s" : ""} ago`;

	return { full, ago };
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const AlertTypeBadge = ({ type, typeBg, typeColor }) => (
	<span
		className="text-[9px] font-bold px-1.5 py-0.5 rounded-md tracking-wider uppercase"
		style={{ backgroundColor: typeBg, color: typeColor }}
	>
		{type}
	</span>
);

const AlertIcon = ({ styleKey, iconColor, iconBg, size = 14 }) => (
	<div
		className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
		style={{ backgroundColor: iconBg }}
	>
		{styleKey === "CRITICAL" ? (
			<DeviceOfflineIcon color={iconColor} size={size} />
		) : (
			<WarningTriangle color={iconColor} size={size} />
		)}
	</div>
);

export const AlertActionBadge = ({
	alertId,
	action, // "acknowledge" | "take-action" | "acknowledged"
	primaryBrand,
	greenLight,
	onAcknowledge,
	acknowledging,
}) => {
	const isLoading = acknowledging === alertId;

	if (action === "acknowledge" || action === "take-action") {
		return (
			<button
				onClick={() => onAcknowledge?.(alertId)}
				disabled={!!acknowledging}
				className="text-[10px] font-bold text-white px-2.5 py-1 rounded-[36px]
                           hover:opacity-90 active:scale-95 transition-all
                           disabled:opacity-50 disabled:cursor-not-allowed
                           flex items-center gap-1"
				style={{ backgroundColor: primaryBrand }}
			>
				{isLoading ? (
					<>
						<svg
							width="9"
							height="9"
							viewBox="0 0 24 24"
							fill="none"
							stroke="#fff"
							strokeWidth="2.5"
							strokeLinecap="round"
							style={{ animation: "spin 0.7s linear infinite" }}
						>
							<style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
							<path d="M12 2a10 10 0 0 1 10 10" />
						</svg>
						Acknowledging…
					</>
				) : (
					"Acknowledge"
				)}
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

// ─── Alert Card ───────────────────────────────────────────────────────────────

const AlertCard = ({ alert, onAcknowledge, acknowledging }) => {
	const { theme } = useTheme();

	const { type, subtype, styleKey } = resolveLabel(alert.label, alert.acknowledged);
	const styles = ALERT_STYLES[styleKey] ?? ALERT_STYLES.RESOLVED;
	const { full, ago } = formatTime(alert.timestamp);

	return (
		<div
			className="rounded-2xl p-3.5 flex flex-col justify-between"
			style={{
				backgroundColor: styles.cardBg,
				border: `1px solid ${styles.border}`,
				minWidth: 0,
			}}
			{...elementProps(`RecentAlert_${alert.id}`)}
		>
			{/* Top */}
			<div>
				{/* Badges + timestamp */}
				<div className="flex items-start justify-between gap-1.5 mb-2">
					<div className="flex items-center gap-1.5 flex-wrap">
						<AlertTypeBadge type={type} typeBg={styles.typeBg} typeColor={styles.typeColor} />
						<span
							className="text-[10px] font-semibold px-2 py-0.5 rounded-[5px] capitalize"
							style={{ color: theme.colors.textSecondary, backgroundColor: styles.titleBadgeBg }}
						>
							{subtype}
						</span>
					</div>
					<div className="flex flex-col items-end flex-shrink-0">
						<span
							className="text-[9px] whitespace-nowrap"
							style={{ color: theme.colors.textSecondary }}
						>
							{full}
						</span>
						<span className="text-[9px]" style={{ color: theme.colors.textSecondary }}>
							{ago}
						</span>
					</div>
				</div>

				{/* Icon + content */}
				<div className="flex items-start gap-2 mb-2">
					<AlertIcon
						styleKey={styleKey}
						iconColor={styles.iconColor}
						iconBg={styles.iconBg}
						size={14}
					/>
					<p
						className="text-[11px] font-semibold leading-snug"
						style={{ color: theme.colors.textPrimary }}
					>
						{alert.content}
					</p>
				</div>

				{/* Location path */}
				{alert.location?.path && (
					<p
						className="text-[10px] mb-2 leading-tight"
						style={{ color: theme.colors.textSecondary }}
					>
						{alert.location.path}
					</p>
				)}
			</div>

			{/* Bottom: device dot + voltage/current chips + action */}
			<div className="flex items-center justify-between mt-1.5 gap-2 flex-wrap">
				<div className="flex items-center gap-2 flex-wrap">
					<div className="flex items-center gap-1.5">
						<span
							className="w-2 h-2 rounded-full flex-shrink-0"
							style={{ backgroundColor: styles.dot }}
						/>
						<span
							className="text-[11px] font-semibold"
							style={{ color: theme.colors.textSecondary }}
						>
							{(typeof alert.device?.name === "object" ? alert.device?.name?.name : alert.device?.name) ?? "—"}
						</span>
					</div>

					{alert.lastVoltage != null && (
						<span
							className="text-[9px] font-medium px-1.5 py-0.5 rounded-md"
							style={{ backgroundColor: styles.typeBg, color: styles.typeColor }}
						>
							{alert.lastVoltage} V
						</span>
					)}

					{alert.lastCurrent != null && (
						<span
							className="text-[9px] font-medium px-1.5 py-0.5 rounded-md"
							style={{ backgroundColor: styles.typeBg, color: styles.typeColor }}
						>
							{alert.lastCurrent} A
						</span>
					)}
				</div>

				<AlertActionBadge
					alertId={alert.id}
					action={alert.acknowledged ? "acknowledged" : "acknowledge"}
					onAcknowledge={onAcknowledge}
					acknowledging={acknowledging}
					primaryBrand={theme.colors.primaryBrand}
					greenLight={theme.colors.greenLight}
				/>
			</div>
		</div>
	);
};

// ─── RecentAlerts ─────────────────────────────────────────────────────────────

const RecentAlerts = ({ alertsData, onAcknowledge, acknowledging, acknowledgedIds }) => {
	const { theme } = useTheme();
	const navigate = useNavigate();

	const list = (alertsData?.alerts ?? []).map((a) =>
		// Merge optimistic acknowledgements — flip to acknowledged immediately
		// without waiting for the re-fetch to complete
		acknowledgedIds?.has(a.id)
			? { ...a, acknowledged: true }
			: a,
	);
	const visibleList = list.slice(0, 3);
	const hiddenCount = (alertsData?.total ?? list.length) - visibleList.length;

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
					{visibleList.length > 0 && (
						<button
							className="flex items-center gap-1 text-[12px] cursor-pointer font-medium hover:opacity-80"
							style={{ color: theme.colors.primaryBrand }}
							onClick={() => navigate(ROUTE_PATHS.RECENT_ALERTS)}
							{...elementProps("RecentAlerts_ViewMoreButton")}
						>
							View More <ArrowIcon direction="right" color={theme.colors.primaryBrand} />
						</button>
					)}
				</div>
			</div>

			{/* Empty state */}
			{visibleList.length === 0 ? (
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						padding: "20px 0 32px",
						position: "relative",
						overflow: "hidden",
					}}
				>
					{/* Radial glow + concentric rings */}
					<svg
						style={{
							position: "absolute",
							inset: 0,
							width: "100%",
							height: "100%",
							pointerEvents: "none",
						}}
						viewBox="0 0 400 220"
						preserveAspectRatio="xMidYMid meet"
					>
						<defs>
							<radialGradient id="alertsEmptyGlow" cx="50%" cy="50%" r="50%">
								<stop offset="0%" stopColor={theme.colors.success || "#22c55e"} stopOpacity="0.08" />
								<stop offset="100%" stopColor={theme.colors.success || "#22c55e"} stopOpacity="0" />
							</radialGradient>
						</defs>
						<ellipse cx="200" cy="110" rx="160" ry="95" fill="url(#alertsEmptyGlow)" />
						{[90, 60, 34].map((r, i) => (
							<circle
								key={r}
								cx="200"
								cy="110"
								r={r}
								fill="none"
								stroke={theme.colors.success || "#22c55e"}
								strokeOpacity={0.07 + i * 0.035}
								strokeWidth="1"
							/>
						))}
					</svg>

					{/* Icon badge */}
					<div style={{ position: "relative", zIndex: 2, marginBottom: 18 }}>
						<div
							style={{
								width: 76,
								height: 76,
								borderRadius: "50%",
								backgroundColor: theme.colors.card2,
								border: `1px solid rgba(34, 197, 94, 0.25)`,
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								position: "relative",
								boxShadow: `0 0 0 8px ${theme.colors.success || "#22c55e"}0a, 0 0 0 16px ${theme.colors.success || "#22c55e"}06`,
							}}
						>
							<svg
								width="32"
								height="32"
								viewBox="0 0 24 24"
								fill="none"
								stroke={theme.colors.success || "#22c55e"}
								strokeWidth="1.8"
								strokeLinecap="round"
								strokeLinejoin="round"
							>
								<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
								<path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
							</svg>
							{/* Check badge */}
							<div
								style={{
									position: "absolute",
									top: -2,
									right: -2,
									width: 20,
									height: 20,
									borderRadius: "50%",
									backgroundColor: theme.colors.card1,
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									border: `1px solid rgba(34, 197, 94, 0.25)`,
								}}
							>
								<svg
									width="12"
									height="12"
									viewBox="0 0 24 24"
									fill="none"
									stroke={theme.colors.success || "#22c55e"}
									strokeWidth="3"
									strokeLinecap="round"
									strokeLinejoin="round"
								>
									<polyline points="20 6 9 17 4 12" />
								</svg>
							</div>
						</div>
					</div>

					{/* Text */}
					<div style={{ position: "relative", zIndex: 2, textAlign: "center" }}>
						<p
							style={{
								fontSize: FONT.MEDIUM,
								fontWeight: 700,
								color: theme.colors.textPrimary,
								margin: "0 0 7px",
								letterSpacing: "0.01em",
							}}
						>
							All clear, no alerts
						</p>
						<p
							style={{
								fontSize: FONT.SMALL,
								color: theme.colors.textSecondary,
								margin: 0,
								maxWidth: 260,
								lineHeight: 1.65,
							}}
						>
							Everything is running smoothly. We'll notify you the moment something needs your
							attention.
						</p>
					</div>
				</div>
			) : (
				<div className="grid grid-cols-1 lg:grid-cols-1 xl:grid-cols-3 md:grid-cols-3 gap-3">
					{visibleList.map((alert) => (
						<AlertCard
							key={alert.id}
							alert={alert}
							onAcknowledge={onAcknowledge}
							acknowledging={acknowledging}
						/>
					))}
				</div>
			)}
		</div>
	);
};

export default RecentAlerts;
