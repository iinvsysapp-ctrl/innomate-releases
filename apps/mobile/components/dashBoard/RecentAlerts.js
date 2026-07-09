// components/dashBoard/RecentAlerts.jsx

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { ArrowIcon, useTheme, WarningIcon, elementProps } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { IS_SMALL_SCREEN } from "../../Application_Configuration_Modules/common_constants";

// ─── Label → display config ───────────────────────────────────────────────────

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
	return { ...cfg, styleKey: acknowledged ? "RESOLVED" : cfg.type };
};

// ─── Style tokens per alert type ──────────────────────────────────────────────

const getAlertStyles = (isDark) => ({
	CRITICAL: {
		cardBg: isDark ? "rgba(239,68,68,0.08)" : "#FFF5F5",
		border: isDark ? "rgba(239,68,68,0.28)" : "#FECACA",
		iconColor: isDark ? "#fca5a5" : "#DC2626",
		iconBg: isDark ? "rgba(239,68,68,0.18)" : "#FEE2E2",
		dot: isDark ? "#f87171" : "#DC2626",
		typeBg: isDark ? "rgba(239,68,68,0.22)" : "#FEE2E2",
		typeColor: isDark ? "#fca5a5" : "#DC2626",
		titleBadgeBg: isDark ? "rgba(239,68,68,0.15)" : "#FEE2E2",
	},
	WARNING: {
		cardBg: isDark ? "rgba(234,179,8,0.07)" : "#FFFBEB",
		border: isDark ? "rgba(234,179,8,0.25)" : "#FDE68A",
		iconColor: isDark ? "#fde047" : "#D97706",
		iconBg: isDark ? "rgba(234,179,8,0.15)" : "#FEF3C7",
		dot: isDark ? "#facc15" : "#D97706",
		typeBg: isDark ? "rgba(234,179,8,0.2)" : "#FEF3C7",
		typeColor: isDark ? "#fde047" : "#D97706",
		titleBadgeBg: isDark ? "rgba(234,179,8,0.12)" : "#FEF3C7",
	},
	RESOLVED: {
		cardBg: isDark ? "rgba(156,163,175,0.06)" : "#F9FAFB",
		border: isDark ? "rgba(156,163,175,0.22)" : "#E5E7EB",
		iconColor: isDark ? "#9ca3af" : "#9CA3AF",
		iconBg: isDark ? "rgba(156,163,175,0.14)" : "#F3F4F6",
		dot: isDark ? "#6b7280" : "#9CA3AF",
		typeBg: isDark ? "rgba(156,163,175,0.18)" : "#F3F4F6",
		typeColor: isDark ? "#9ca3af" : "#6B7280",
		titleBadgeBg: isDark ? "rgba(156,163,175,0.12)" : "#F3F4F6",
	},
});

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

	const diffMin = Math.floor((Date.now() - date.getTime()) / 60000);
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

// ─── Alert Card ───────────────────────────────────────────────────────────────

const AlertCard = ({ alert, onAcknowledge, acknowledging }) => {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";
	const { type, subtype, styleKey } = resolveLabel(alert.label, alert.acknowledged);
	const STYLES = getAlertStyles(isDark);
	const s = STYLES[styleKey] ?? STYLES.RESOLVED;
	const { full } = formatTime(alert.timestamp);
	const isLoading = acknowledging === alert.id;

	return (
		<View
			{...elementProps(`RecentAlert_${alert.id}`)}
			style={[styles.card, { backgroundColor: s.cardBg, borderColor: s.border }]}
		>
			{/* Row 1: badges + time */}
			<View style={styles.row1}>
				<View style={styles.badgeRow}>
					<View style={[styles.typeBadge, { backgroundColor: s.typeBg }]}>
						<Text style={[styles.typeText, { color: s.typeColor }]}>{type}</Text>
					</View>
					<View style={[styles.titleBadge, { backgroundColor: s.titleBadgeBg }]}>
						<Text
							style={[styles.titleText, { color: theme.colors.textSecondary }]}
							numberOfLines={1}
						>
							{subtype}
						</Text>
					</View>
				</View>
				<Text style={[styles.timeText, { color: theme.colors.textSecondary }]} numberOfLines={1}>
					{full}
				</Text>
			</View>

			{/* Row 2: icon + description */}
			<View style={styles.row2}>
				<View style={[styles.iconCircle, { backgroundColor: s.iconBg }]}>
					<WarningIcon color={s.iconColor} width={13} height={13} />
				</View>
				<Text style={[styles.desc, { color: theme.colors.textPrimary }]} numberOfLines={3}>
					{alert.content ?? "—"}
				</Text>
			</View>

			{/* Row 3: location + acknowledge */}
			<View style={styles.footerRow}>
				{alert.location?.path ? (
					<View style={styles.locationRow}>
						<Text style={[styles.locationDot, { color: s.dot }]}>⦁</Text>
						<Text style={[styles.location, { color: theme.colors.textSecondary }]} numberOfLines={1}>
							{alert.location.path}
						</Text>
					</View>
				) : (
					<View style={{ flex: 1 }} />
				)}

				{alert.acknowledged ? (
					<View
						style={[styles.ackBadge, { backgroundColor: theme.colors.greenLight ?? "#DCFCE7" }]}
					>
						<Text style={styles.ackText}>✓ Acknowledged</Text>
					</View>
				) : (
					<TouchableOpacity
						{...elementProps(`RecentAlert_AckBtn_${alert.id}`)}
						style={[
							styles.ackBtn,
							{
								backgroundColor: theme.colors.primaryBrand,
								opacity: isLoading || acknowledging ? 0.6 : 1,
							},
						]}
						activeOpacity={0.85}
						disabled={isLoading || !!acknowledging}
						onPress={() => onAcknowledge?.(alert.id)}
					>
						{isLoading ? (
							<View style={styles.ackBtnLoading}>
								<ActivityIndicator size="small" color="#FFFFFF" />
								<Text style={styles.ackBtnText}>Acknowledging…</Text>
							</View>
						) : (
							<Text style={styles.ackBtnText}>Acknowledge</Text>
						)}
					</TouchableOpacity>
				)}
			</View>
		</View>
	);
};

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({ theme }) => (
	<View style={styles.emptyWrap}>
		<View
			style={[
				styles.emptyIconCircle,
				{
					backgroundColor: theme.colors.card2,
					borderColor: "rgba(34, 197, 94, 0.25)",
				},
			]}
		>
			<WarningIcon color={theme.colors.success || "#22c55e"} width={28} height={28} />
		</View>
		<Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
			All clear, no alerts
		</Text>
		<Text style={[styles.emptySub, { color: theme.colors.textSecondary }]}>
			Everything is running smoothly. We'll notify you the moment something needs your attention.
		</Text>
	</View>
);

// ─── Section ──────────────────────────────────────────────────────────────────

export default function RecentAlerts({
	alertsData,
	onAcknowledge,
	acknowledging,
	acknowledgedIds,
}) {
	const { theme } = useTheme();
	const navigation = useNavigation();

	const list = (alertsData?.alerts ?? []).map((a) =>
		acknowledgedIds?.has(a.id) ? { ...a, acknowledged: true } : a,
	);
	const visibleList = list.slice(0, 3);
	const total = alertsData?.total ?? list.length;
	const hiddenCount = total - visibleList.length;
	const isEmpty = visibleList.length === 0;

	const handleViewMore = () => {
		navigation.navigate("AlertScreen");
	};

	return (
		<View style={[styles.section, { backgroundColor: theme.colors.card1 }]}>
			{/* Header */}
			<View style={styles.header}>
				<View style={{ flex: 1 }}>
					<Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
						Recent Alerts
					</Text>
					<Text style={[styles.sectionSub, { color: theme.colors.textSecondary }]}>
						Stay informed, stay in control
					</Text>
				</View>
				<View style={styles.headerRight}>
					{hiddenCount > 0 && (
						<Text style={[styles.hiddenCount, { color: theme.colors.textSecondary }]}>
							+{hiddenCount} more
						</Text>
					)}
					{visibleList.length > 0 && (
						<TouchableOpacity
							{...elementProps("RecentAlerts_AlertScreen_Button")}
							style={styles.viewMoreBtn}
							activeOpacity={0.7}
							onPress={handleViewMore}
						>
							<Text style={[styles.viewMoreText, { color: theme.colors.primaryBrand }]}>
								View More
							</Text>
							<ArrowIcon direction="right" color={theme.colors.primaryBrand} height={10} />
						</TouchableOpacity>
					)}
				</View>
			</View>

			{isEmpty ? (
				<EmptyState theme={theme} />
			) : (
				visibleList.map((alert) => (
					<AlertCard
						key={alert.id}
						alert={alert}
						onAcknowledge={onAcknowledge}
						acknowledging={acknowledging}
					/>
				))
			)}
		</View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	section: {
		marginBottom: hpFromPx(16),
		borderRadius: BORDER_RADIUS.sm,
		padding: wpFromPx(16),
	},

	// Header
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: hpFromPx(14),
	},
	sectionTitle: {
		fontSize: rfFromPx(18),
		fontWeight: "700",
		letterSpacing: -0.3,
	},
	sectionSub: {
		fontSize: IS_SMALL_SCREEN ? rfFromPx(10) : rfFromPx(11),
		marginTop: hpFromPx(2),
	},
	headerRight: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
		paddingTop: hpFromPx(8),
	},
	hiddenCount: {
		fontSize: IS_SMALL_SCREEN ? rfFromPx(9) : rfFromPx(11),
		fontWeight: "500",
	},
	viewMoreBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
	},
	viewMoreText: {
		fontSize: IS_SMALL_SCREEN ? rfFromPx(10) : rfFromPx(12),
		fontWeight: "600",
	},

	// Card
	card: {
		borderRadius: BORDER_RADIUS.sm,
		borderWidth: 1,
		padding: wpFromPx(14),
		marginBottom: hpFromPx(10),
		gap: hpFromPx(8),
	},

	// Row 1 — badges + time
	row1: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: wpFromPx(6),
	},
	badgeRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
		flex: 1,
		flexWrap: "wrap",
	},
	typeBadge: {
		paddingHorizontal: wpFromPx(6),
		paddingVertical: hpFromPx(2),
		borderRadius: wpFromPx(6),
	},
	typeText: {
		fontSize: rfFromPx(9),
		fontWeight: "800",
		letterSpacing: 0.5,
		textTransform: "uppercase",
	},
	titleBadge: {
		paddingHorizontal: wpFromPx(8),
		paddingVertical: hpFromPx(2),
		borderRadius: wpFromPx(5),
		flexShrink: 1,
	},
	titleText: {
		fontSize: rfFromPx(10),
		fontWeight: "600",
		textTransform: "capitalize",
	},
	timeText: {
		fontSize: rfFromPx(9),
		flexShrink: 0,
	},

	// Row 2 — icon + description
	row2: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: wpFromPx(8),
	},
	iconCircle: {
		width: wpFromPx(28),
		height: wpFromPx(28),
		borderRadius: BORDER_RADIUS.sm,
		justifyContent: "center",
		alignItems: "center",
		flexShrink: 0,
		marginTop: hpFromPx(1),
	},
	desc: {
		fontSize: rfFromPx(11),
		fontWeight: "600",
		lineHeight: rfFromPx(16),
		flex: 1,
	},

	// Footer — location + ack
	footerRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		gap: wpFromPx(8),
	},
	locationRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(3),
		flex: 1,
		minWidth: 0,
	},
	locationDot: {
		fontSize: rfFromPx(10),
		flexShrink: 0,
	},
	location: {
		fontSize: rfFromPx(10),
		fontWeight: "600",
		flex: 1,
	},
	ackBadge: {
		paddingHorizontal: wpFromPx(10),
		paddingVertical: hpFromPx(4),
		borderRadius: BORDER_RADIUS.lg,
		flexShrink: 0,
	},
	ackText: {
		fontSize: rfFromPx(10),
		fontWeight: "600",
		color: "#16A34A",
	},
	ackBtn: {
		paddingHorizontal: wpFromPx(12),
		paddingVertical: hpFromPx(6),
		borderRadius: BORDER_RADIUS.lg,
		alignItems: "center",
		flexShrink: 0,
	},
	ackBtnLoading: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(5),
	},
	ackBtnText: {
		fontSize: rfFromPx(10),
		fontWeight: "700",
		color: "#FFFFFF",
	},

	// Empty state
	emptyWrap: {
		alignItems: "center",
		paddingVertical: hpFromPx(20),
		paddingHorizontal: wpFromPx(16),
	},
	emptyIconCircle: {
		width: wpFromPx(64),
		height: wpFromPx(64),
		borderRadius: BORDER_RADIUS.lg,
		borderWidth: 1,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: hpFromPx(12),
	},
	emptyTitle: {
		fontSize: rfFromPx(15),
		fontWeight: "700",
		marginBottom: hpFromPx(6),
	},
	emptySub: {
		fontSize: rfFromPx(12),
		textAlign: "center",
		lineHeight: rfFromPx(18),
		maxWidth: wpFromPx(260),
	},
});
