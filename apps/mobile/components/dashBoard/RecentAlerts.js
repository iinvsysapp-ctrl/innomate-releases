// components/dashBoard/RecentAlerts.jsx

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { ArrowIcon, useTheme, WarningIcon, elementProps } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";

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

const ALERT_STYLES = {
	CRITICAL: {
		cardBg: "#FFF5F5",
		border: "#FECACA",
		iconColor: "#DC2626",
		iconBg: "#FEE2E2",
		dot: "#DC2626",
		typeBg: "#FEE2E2",
		typeColor: "#DC2626",
	},
	WARNING: {
		cardBg: "#FFFBEB",
		border: "#FDE68A",
		iconColor: "#D97706",
		iconBg: "#FEF3C7",
		dot: "#D97706",
		typeBg: "#FEF3C7",
		typeColor: "#D97706",
	},
	RESOLVED: {
		cardBg: "#F9FAFB",
		border: "#E5E7EB",
		iconColor: "#9CA3AF",
		iconBg: "#F3F4F6",
		dot: "#9CA3AF",
		typeBg: "#F3F4F6",
		typeColor: "#6B7280",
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
	const { type, subtype, styleKey } = resolveLabel(alert.label, alert.acknowledged);
	const s = ALERT_STYLES[styleKey] ?? ALERT_STYLES.RESOLVED;
	const { full, ago } = formatTime(alert.timestamp);

	const isLoading = acknowledging === alert.id;

	return (
		<></>
		// <View
		// 	{...elementProps(`RecentAlert_${alert.id}`)}
		// 	style={[styles.card, { backgroundColor: s.cardBg, borderColor: s.border }]}
		// >
		// 	{/* Row 1: icon | badges + time */}
		// 	<View style={styles.row1}>
		// 		<View style={[styles.iconCircle, { backgroundColor: s.iconBg }]}>
		// 			<WarningIcon color={s.iconColor} width={20} height={20} />
		// 		</View>

		// 		<View style={styles.row1Right}>
		// 			<View style={styles.badgeRow}>
		// 				<View style={[styles.typeBadge, { backgroundColor: s.typeBg }]}>
		// 					<Text style={[styles.typeText, { color: s.typeColor }]}>{type}</Text>
		// 				</View>
		// 				<View style={[styles.titleBadge, { backgroundColor: theme.colors.card1 }]}>
		// 					<Text style={[styles.titleText, { color: theme.colors.textPrimary }]}>{subtype}</Text>
		// 				</View>
		// 			</View>

		// 			<View style={styles.timeCol}>
		// 				<Text style={[styles.timeText, { color: theme.colors.textSecondary }]}>{full}</Text>
		// 				<Text style={[styles.timeAgo, { color: theme.colors.textSecondary }]}>{ago}</Text>
		// 			</View>
		// 		</View>
		// 	</View>

		// 	{/* Row 2: description */}
		// 	<Text style={[styles.desc, { color: theme.colors.textPrimary }]}>
		// 		{alert.content ?? "—"}
		// 	</Text>

		// 	{/* Row 3: location */}
		// 	{!!alert.location?.path && (
		// 		<Text style={[styles.location, { color: theme.colors.textSecondary }]}>
		// 			{alert.location.path}
		// 		</Text>
		// 	)}

		// 	{/* Row 4: device + voltage/current chips + action */}
		// 	<View style={styles.footerRow}>
		// 		<View style={styles.footerLeft}>
		// 			<View style={styles.deviceRow}>
		// 				<View style={[styles.deviceDot, { backgroundColor: s.dot }]} />
		// 				<Text style={[styles.deviceId, { color: theme.colors.textSecondary }]}>
		// 					{alert.device?.name ?? "—"}
		// 				</Text>
		// 			</View>

		// 			{alert.lastVoltage != null && (
		// 				<View style={[styles.chip, { backgroundColor: s.typeBg }]}>
		// 					<Text style={[styles.chipText, { color: s.typeColor }]}>{alert.lastVoltage}V</Text>
		// 				</View>
		// 			)}

		// 			{alert.lastCurrent != null && (
		// 				<View style={[styles.chip, { backgroundColor: s.typeBg }]}>
		// 					<Text style={[styles.chipText, { color: s.typeColor }]}>{alert.lastCurrent}A</Text>
		// 				</View>
		// 			)}
		// 		</View>

		// 		{alert.acknowledged ? (
		// 			<View
		// 				style={[styles.ackBadge, { backgroundColor: theme.colors.greenLight ?? "#DCFCE7" }]}
		// 			>
		// 				<Text style={styles.ackText}>✓ Acknowledged</Text>
		// 			</View>
		// 		) : (
		// 			<TouchableOpacity
		// 				{...elementProps(`RecentAlert_AckBtn_${alert.id}`)}
		// 				style={[
		// 					styles.ackBtn,
		// 					{
		// 						backgroundColor: theme.colors.primaryBrand,
		// 						opacity: isLoading || acknowledging ? 0.6 : 1,
		// 					},
		// 				]}
		// 				activeOpacity={0.85}
		// 				disabled={isLoading || !!acknowledging}
		// 				onPress={() => onAcknowledge?.(alert.id)}
		// 			>
		// 				{isLoading ? (
		// 					<View style={styles.ackBtnLoading}>
		// 						<ActivityIndicator size="small" color="#FFFFFF" />
		// 						<Text style={styles.ackBtnText}>Acknowledging…</Text>
		// 					</View>
		// 				) : (
		// 					<Text style={styles.ackBtnText}>Acknowledge</Text>
		// 				)}
		// 			</TouchableOpacity>
		// 		)}
		// 	</View>
		// </View>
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
	onViewMore,
}) {
	const { theme } = useTheme();
	const navigation = useNavigation();

	const list = alertsData?.alerts ?? [];
	const visibleList = list.slice(0, 3);
	const total = alertsData?.total ?? list.length;
	const isEmpty = visibleList.length === 0;

	const handleViewMore = () => {
		if (onViewMore) onViewMore();
		else navigation.navigate("AlertScreen");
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
						{isEmpty
							? "Stay informed, stay in control"
							: `${total} active alert${total !== 1 ? "s" : ""} requiring attention`}
					</Text>
				</View>
				{!isEmpty && (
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
		borderRadius: wpFromPx(20),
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
		fontSize: rfFromPx(20),
		fontWeight: "700",
		letterSpacing: -0.3,
	},
	sectionSub: {
		fontSize: rfFromPx(11),
		marginTop: hpFromPx(2),
	},
	viewMoreBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(4),
		paddingTop: hpFromPx(2),
	},
	viewMoreText: {
		fontSize: rfFromPx(12),
		fontWeight: "600",
	},

	// Card
	card: {
		borderRadius: wpFromPx(16),
		borderWidth: 1,
		padding: wpFromPx(14),
		marginBottom: hpFromPx(10),
		gap: hpFromPx(8),
	},

	// Row 1
	row1: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: wpFromPx(10),
	},
	iconCircle: {
		width: wpFromPx(40),
		height: wpFromPx(40),
		borderRadius: wpFromPx(20),
		justifyContent: "center",
		alignItems: "center",
		flexShrink: 0,
	},
	row1Right: {
		flex: 1,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
	},
	badgeRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
		flex: 1,
		flexWrap: "wrap",
	},
	typeBadge: {
		paddingHorizontal: wpFromPx(7),
		paddingVertical: hpFromPx(3),
		borderRadius: wpFromPx(5),
	},
	typeText: {
		fontSize: rfFromPx(9),
		fontWeight: "800",
		letterSpacing: 0.4,
	},
	titleBadge: {
		paddingHorizontal: wpFromPx(8),
		paddingVertical: hpFromPx(3),
		borderRadius: wpFromPx(5),
	},
	titleText: {
		fontSize: rfFromPx(11),
		fontWeight: "600",
	},
	timeCol: {
		alignItems: "flex-end",
		flexShrink: 0,
		marginLeft: wpFromPx(8),
	},
	timeText: {
		fontSize: rfFromPx(9),
		lineHeight: rfFromPx(13),
	},
	timeAgo: {
		fontSize: rfFromPx(9),
		lineHeight: rfFromPx(13),
	},

	// Description / location
	desc: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
		lineHeight: rfFromPx(19),
	},
	location: {
		fontSize: rfFromPx(10),
		lineHeight: rfFromPx(15),
	},

	// Footer
	footerRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginTop: hpFromPx(2),
		flexWrap: "wrap",
		gap: hpFromPx(8),
	},
	footerLeft: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
		flexWrap: "wrap",
		flexShrink: 1,
	},
	deviceRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
	},
	deviceDot: {
		width: wpFromPx(9),
		height: wpFromPx(9),
		borderRadius: wpFromPx(5),
	},
	deviceId: {
		fontSize: rfFromPx(12),
		fontWeight: "600",
	},
	chip: {
		paddingHorizontal: wpFromPx(7),
		paddingVertical: hpFromPx(2),
		borderRadius: wpFromPx(5),
	},
	chipText: {
		fontSize: rfFromPx(9),
		fontWeight: "600",
	},
	ackBadge: {
		paddingHorizontal: wpFromPx(14),
		paddingVertical: hpFromPx(6),
		borderRadius: wpFromPx(36),
	},
	ackText: {
		fontSize: rfFromPx(12),
		fontWeight: "600",
		color: "#16A34A",
	},
	ackBtn: {
		paddingHorizontal: wpFromPx(16),
		paddingVertical: hpFromPx(8),
		borderRadius: wpFromPx(36),
		minWidth: wpFromPx(110),
		alignItems: "center",
	},
	ackBtnLoading: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
	},
	ackBtnText: {
		fontSize: rfFromPx(12),
		fontWeight: "600",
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
		borderRadius: wpFromPx(32),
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
