// components/dashboard/RecentAlerts/RecentAlerts.jsx (React Native)
import React, { useState, useCallback } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	ScrollView,
	StyleSheet,
	ActivityIndicator,
} from "react-native";
import { useTheme, elementProps, getAlertStyles, updateAlert } from "@packages/shared";

// ─── Icons ────────────────────────────────────────────────────────────────────
import Svg, { Path, Line, Circle, Rect, Polyline } from "react-native-svg";

const WarningTriangle = ({ color, size = 16 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
			fill={color}
			fillOpacity="0.18"
			stroke={color}
			strokeWidth="1.6"
		/>
		<Line
			x1="12"
			y1="9"
			x2="12"
			y2="13"
			stroke={color}
			strokeWidth="1.6"
			strokeLinecap="round"
		/>
		<Circle cx="12" cy="16.5" r="0.8" fill={color} />
	</Svg>
);

const DeviceOfflineIcon = ({ color, size = 16 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Rect x="2" y="3" width="20" height="14" rx="2" stroke={color} strokeWidth="1.6" />
		<Line x1="8" y1="21" x2="16" y2="21" stroke={color} strokeWidth="1.6" />
		<Line x1="12" y1="17" x2="12" y2="21" stroke={color} strokeWidth="1.6" />
		<Line x1="1" y1="1" x2="23" y2="23" stroke={color} strokeWidth="1.8" />
	</Svg>
);

const ArrowRightIcon = ({ color, size = 13 }) => (
	<Svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Line x1="5" y1="12" x2="19" y2="12" stroke={color} strokeWidth="2.2" />
		<Polyline points="12 5 19 12 12 19" stroke={color} strokeWidth="2.2" />
	</Svg>
);

// ─── Label → type / subtype ───────────────────────────────────────────────────

const LABEL_CONFIG = {
	device_downtime: { type: "CRITICAL", subtype: "Device Downtime" },
	low_voltage: { type: "WARNING", subtype: "Low Voltage" },
	high_voltage: { type: "WARNING", subtype: "High Voltage" },
	high_current: { type: "WARNING", subtype: "High Current" },
	low_current: { type: "WARNING", subtype: "Low Current" },
};

const resolveLabel = (label = "", acknowledged = false) => {
	const cfg = LABEL_CONFIG[label] ?? {
		type: "WARNING",
		subtype: label.replace(/_/g, " "),
	};
	return {
		type: acknowledged ? "RESOLVED" : cfg.type,
		subtype: cfg.subtype,
		styleKey: acknowledged ? "RESOLVED" : cfg.type,
	};
};

// ─── Timestamp formatter ──────────────────────────────────────────────────────

const formatTime = (ts) => {
	if (!ts) return { time: "—", ago: "" };
	const date = typeof ts === "number" ? new Date(ts) : new Date(ts);
	if (isNaN(date)) return { time: String(ts), ago: "" };

	const time = date
		.toLocaleString("en-GB", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
			hour12: true,
		})
		.replace(",", "");

	const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
	const ago =
		diffMin < 1
			? "just now"
			: diffMin < 60
			? `${diffMin} min ago`
			: diffMin < 1440
			? `${Math.floor(diffMin / 60)} hr${Math.floor(diffMin / 60) > 1 ? "s" : ""} ago`
			: `${Math.floor(diffMin / 1440)} day${Math.floor(diffMin / 1440) > 1 ? "s" : ""} ago`;

	return { time, ago };
};

// ─── normalizeAlert ───────────────────────────────────────────────────────────
// Converts raw API alert → shape the card expects.
// If you already have normalized data from Redux/context, skip this and pass
// the data directly.

export const normalizeAlert = (a) => {
	const { type, subtype, styleKey } = resolveLabel(a.label, a.acknowledged);
	const { time, ago } = formatTime(a.timestamp ?? a.created_at);
	return {
		id: a.id ?? a._id,
		type,
		subtype,
		styleKey,
		time,
		ago,
		desc: a.content ?? a.message ?? "",
		location: a.location?.path ?? "",
		device: a.device?.name ?? "—",
		acknowledged: a.acknowledged ?? false,
	};
};

// ─── Sub-components ───────────────────────────────────────────────────────────

const AlertTypeBadge = ({ type, typeBg, typeColor }) => (
	<View style={[s.typeBadge, { backgroundColor: typeBg }]}>
		<Text style={[s.typeBadgeText, { color: typeColor }]}>{type}</Text>
	</View>
);

const AlertSubtypeBadge = ({ subtype, color, bg }) => (
	<View style={[s.subtypeBadge, { backgroundColor: bg }]}>
		<Text style={[s.subtypeBadgeText, { color }]}>{subtype}</Text>
	</View>
);

const AlertIcon = ({ styleKey, iconColor, iconBg }) => (
	<View style={[s.iconWrap, { backgroundColor: iconBg }]}>
		{styleKey === "CRITICAL" ? (
			<DeviceOfflineIcon color={iconColor} size={14} />
		) : (
			<WarningTriangle color={iconColor} size={14} />
		)}
	</View>
);

const AlertActionBadge = ({
	alertId,
	acknowledged,
	primaryBrand,
	greenLight,
	onAcknowledge,
	acknowledging,
}) => {
	const isLoading = acknowledging === alertId;
	const isDisabled = !!acknowledging; // any ack in-flight disables all buttons

	if (acknowledged) {
		return (
			<View style={[s.acknowledgedBadge, { backgroundColor: greenLight ?? "#DCFCE7" }]}>
				<Text style={[s.acknowledgedText, { color: "#16A34A" }]}>✓ Acknowledged</Text>
			</View>
		);
	}

	return (
		<TouchableOpacity
			activeOpacity={0.8}
			disabled={isDisabled}
			onPress={() => onAcknowledge?.(alertId)}
			style={[s.actionBtn, { backgroundColor: primaryBrand, opacity: isDisabled ? 0.55 : 1 }]}
		>
			{isLoading ? (
				<ActivityIndicator size={10} color="#fff" />
			) : (
				<Text style={s.actionBtnText}>Acknowledge</Text>
			)}
		</TouchableOpacity>
	);
};

// ─── Single Alert Card ────────────────────────────────────────────────────────

const AlertCard = ({ alert, onAcknowledge, acknowledging }) => {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";
	const alertStyles = getAlertStyles(theme, isDark);
	const st = alertStyles[alert.styleKey] ?? alertStyles.RESOLVED;
	const subtypeBadgeBg =
		st.titleBadgeBg ?? (isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.05)");

	return (
		<View
			style={[s.card, { backgroundColor: st.cardBg, borderColor: st.border }]}
			{...elementProps(`RecentAlert_${alert.id}`)}
		>
			{/* Top row: badges + time */}
			<View style={s.cardTopRow}>
				<View style={s.badgeRow}>
					<AlertTypeBadge type={alert.type} typeBg={st.typeBg} typeColor={st.typeColor} />
					<AlertSubtypeBadge
						subtype={alert.subtype}
						color={theme.colors.textSecondary}
						bg={subtypeBadgeBg}
					/>
				</View>
				<View style={s.timeCol}>
					<Text style={[s.timeText, { color: theme.colors.textSecondary }]}>{alert.time}</Text>
					<Text style={[s.timeAgo, { color: theme.colors.textSecondary }]}>{alert.ago}</Text>
				</View>
			</View>

			{/* Icon + description */}
			<View style={s.descRow}>
				<AlertIcon styleKey={alert.styleKey} iconColor={st.iconColor} iconBg={st.iconBg} />
				<Text style={[s.descText, { color: theme.colors.textPrimary }]} numberOfLines={3}>
					{alert.desc}
				</Text>
			</View>

			{/* Location */}
			{!!alert.location && (
				<Text style={[s.locationText, { color: theme.colors.textSecondary }]} numberOfLines={2}>
					{alert.location}
				</Text>
			)}

			{/* Bottom: device dot + action */}
			<View style={s.cardBottomRow}>
				<View style={s.deviceRow}>
					<View style={[s.dot, { backgroundColor: st.dot }]} />
					<Text style={[s.deviceText, { color: theme.colors.textSecondary }]}>{alert.device}</Text>
				</View>
				<AlertActionBadge
					alertId={alert.id}
					acknowledged={alert.acknowledged}
					primaryBrand={theme.colors.primaryBrand}
					greenLight={theme.colors.greenLight}
					onAcknowledge={onAcknowledge}
					acknowledging={acknowledging}
				/>
			</View>
		</View>
	);
};

// ─── RecentAlerts ─────────────────────────────────────────────────────────────
// Props:
//   alertsData  — normalized output: { alerts: [...], total: number }
//                 (pass from Redux / React Query / parent fetch)
//   onViewMore  — () => void
//   onNavigate  — optional alias for onViewMore

const VISIBLE_COUNT = 3;

const RecentAlerts = ({ alertsData, onViewMore }) => {
	const { theme } = useTheme();

	// Local optimistic state so the card flips immediately without a refetch
	const [localAlerts, setLocalAlerts] = useState(null);
	const [acknowledging, setAcknowledging] = useState(null); // alertId | null

	const sourceAlerts = localAlerts ?? alertsData?.alerts ?? [];
	const visibleAlerts = sourceAlerts.slice(0, VISIBLE_COUNT);
	const hiddenCount = (alertsData?.total ?? sourceAlerts.length) - visibleAlerts.length;

	const handleAcknowledge = useCallback(
		async (alertId) => {
			if (acknowledging) return;
			setAcknowledging(alertId);
			try {
				const res = await updateAlert(alertId);
				if (res.success) {
					// Optimistically flip to acknowledged in local state
					setLocalAlerts((prev) =>
						(prev ?? alertsData?.alerts ?? []).map((a) =>
							a.id === alertId
								? { ...a, acknowledged: true, type: "RESOLVED", styleKey: "RESOLVED" }
								: a,
						),
					);
				}
				// On failure we silently reset — wire to a toast here if needed
			} catch {
				// silent fail
			} finally {
				setAcknowledging(null);
			}
		},
		[acknowledging, alertsData?.alerts],
	);

	return (
		<View
			style={[s.container, { backgroundColor: theme.colors.card1 }]}
			{...elementProps("RecentAlerts_Container")}
		>
			{/* Header */}
			<View style={s.header}>
				<View>
					<Text style={[s.title, { color: theme.colors.textPrimary }]}>Recent Alerts</Text>
					<Text style={[s.subtitle, { color: theme.colors.textSecondary }]}>
						Stay informed, stay in control
					</Text>
				</View>
				<View style={s.headerRight}>
					{hiddenCount > 0 && (
						<Text style={[s.moreText, { color: theme.colors.textSecondary }]}>
							+{hiddenCount} more
						</Text>
					)}
					<TouchableOpacity
						style={s.viewMoreBtn}
						onPress={onViewMore}
						activeOpacity={0.7}
						{...elementProps("RecentAlerts_ViewMoreButton")}
					>
						<Text style={[s.viewMoreText, { color: theme.colors.primaryBrand }]}>View More</Text>
						<ArrowRightIcon color={theme.colors.primaryBrand} size={12} />
					</TouchableOpacity>
				</View>
			</View>

			{/* Empty state */}
			{visibleAlerts.length === 0 && (
				<Text style={[s.emptyText, { color: theme.colors.textSecondary }]}>No recent alerts</Text>
			)}

			{/* Cards — horizontal scroll */}
			{visibleAlerts.length > 0 && (
				<ScrollView
					horizontal
					showsHorizontalScrollIndicator={false}
					contentContainerStyle={s.scrollContent}
				>
					{visibleAlerts.map((alert) => (
						<AlertCard
							key={alert.id}
							alert={alert}
							onAcknowledge={handleAcknowledge}
							acknowledging={acknowledging}
						/>
					))}
				</ScrollView>
			)}
		</View>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const CARD_W = 260;

const s = StyleSheet.create({
	container: { borderRadius: 18, padding: 16, marginBottom: 12 },

	// Header
	header: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
		marginBottom: 14,
	},
	title: { fontSize: 15, fontWeight: "700", letterSpacing: -0.3 },
	subtitle: { fontSize: 11, marginTop: 2 },
	headerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
	moreText: { fontSize: 11, fontWeight: "500" },
	viewMoreBtn: { flexDirection: "row", alignItems: "center", gap: 4 },
	viewMoreText: { fontSize: 12, fontWeight: "600" },

	// Empty
	emptyText: { fontSize: 12, textAlign: "center", paddingVertical: 24 },

	// Scroll
	scrollContent: { gap: 10, paddingRight: 4 },

	// Card
	card: { width: CARD_W, borderRadius: 14, borderWidth: 1, padding: 12, gap: 8 },

	// Card top row
	cardTopRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
		gap: 6,
	},
	badgeRow: { flexDirection: "row", alignItems: "center", gap: 5, flexWrap: "wrap", flex: 1 },
	timeCol: { alignItems: "flex-end", flexShrink: 0 },
	timeText: { fontSize: 9 },
	timeAgo: { fontSize: 9 },

	// Badges
	typeBadge: { borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
	typeBadgeText: {
		fontSize: 9,
		fontWeight: "700",
		letterSpacing: 0.6,
		textTransform: "uppercase",
	},
	subtypeBadge: { borderRadius: 5, paddingHorizontal: 7, paddingVertical: 2 },
	subtypeBadgeText: { fontSize: 10, fontWeight: "600" },

	// Description row
	descRow: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
	iconWrap: {
		width: 28,
		height: 28,
		borderRadius: 14,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
		marginTop: 1,
	},
	descText: { fontSize: 11, fontWeight: "600", lineHeight: 16, flex: 1 },

	// Location
	locationText: { fontSize: 10, lineHeight: 14 },

	// Card bottom row
	cardBottomRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginTop: 2,
	},
	deviceRow: { flexDirection: "row", alignItems: "center", gap: 6 },
	dot: { width: 8, height: 8, borderRadius: 4 },
	deviceText: { fontSize: 11, fontWeight: "600" },

	// Action badges
	actionBtn: {
		borderRadius: 36,
		paddingHorizontal: 10,
		paddingVertical: 5,
		minWidth: 90,
		alignItems: "center",
		justifyContent: "center",
	},
	actionBtnText: { fontSize: 10, fontWeight: "700", color: "#fff" },
	acknowledgedBadge: { borderRadius: 36, paddingHorizontal: 10, paddingVertical: 5 },
	acknowledgedText: { fontSize: 10, fontWeight: "600" },
});

export default RecentAlerts;
