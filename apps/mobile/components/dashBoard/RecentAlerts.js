import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { ArrowIcon, useTheme, WarningIcon, elementProps } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";

// ─── Data ─────────────────────────────────────────────────────────────────────

const alerts = [
	{
		type: "CRITICAL",
		title: "Device Downtime",
		time: "03-06-2026 08:14 AM",
		timeAgo: "5 hours ago",
		desc: "Device offline for 4+ hours. No heartbeat received.",
		location: "Los Angeles > Apartment 1 > Floor 1 > Room 3",
		device: "AC-005",
		cardBg: "redSubtleBg",
		borderKey: "red",
		iconColor: "#DC2626",
		dotColor: "#DC2626",
		acknowledged: false,
		iconBg: "activeCard",
	},
	{
		type: "WARNING",
		title: "Low Voltage",
		time: "03-06-2026 11:14 AM",
		timeAgo: "2 hours ago",
		desc: "Low Voltage detected in Los Angeles: 50V (limit: 70V)",
		location: "",
		device: "AC-003",
		cardBg: "primaryLight",
		borderKey: "yellow",
		iconColor: "#D97706",
		dotColor: "#D97706",
		acknowledged: false,
		iconBg: "activeCard",
	},
	{
		type: "WARNING",
		title: "High Voltage",
		time: "03-06-2026 12:14 AM",
		timeAgo: "1 hour ago",
		desc: "Voltage exceeding safe threshold: 248V (limit: 240V)",
		location: "London > Apartment 1 > Floor 1 > Room 2",
		device: "AC-016",
		cardBg: "primaryLight",
		borderKey: "yellow",
		iconColor: "#D97706",
		dotColor: "#D97706",
		acknowledged: false,
		iconBg: "activeCard",
	},
];

// ─── Alert Card ───────────────────────────────────────────────────────────────

const AlertCard = ({ alert }) => {
	const { theme } = useTheme();

	return (
		<View
          {...elementProps("RecentAlerts_Container")}
			style={[
				styles.card,
				{
					backgroundColor: theme.colors[alert.cardBg],
					borderColor: theme.colors[alert.borderKey],
				},
			]}
		>
			{/* ── Row 1: icon  |  badges + time ── */}
			<View style={styles.row1}>
				<View style={[styles.iconCircle, { backgroundColor: theme.colors[alert.iconBg] }]}>
					<WarningIcon color={alert.iconColor} width={20} height={20} />
				</View>

				<View style={styles.row1Right}>
					{/* Badges */}
					<View style={styles.badgeRow}>
						<View style={[styles.typeBadge, { backgroundColor: theme.colors.card1 }]}>
							<Text style={[styles.typeText, { color: theme.colors.textPrimary }]}>{alert.type}</Text>
						</View>
						<View style={[styles.titleBadge, { backgroundColor: theme.colors.primaryHover }]}>
							<Text style={[styles.titleText, { color: theme.colors.textPrimary }]}>
								{alert.title}
							</Text>
						</View>
					</View>

					{/* Timestamp */}
					<View style={styles.timeCol}>
						<Text style={[styles.timeText, { color: theme.colors.textSecondary }]}>
							{alert.time}
						</Text>
						<Text style={[styles.timeAgo, { color: theme.colors.textSecondary }]}>
							({alert.timeAgo})
						</Text>
					</View>
				</View>
			</View>

			{/* ── Row 2: description ── */}
			<Text style={[styles.desc, { color: theme.colors.textPrimary }]}>{alert.desc}</Text>

			{/* ── Row 3: location breadcrumb ── */}
			{!!alert.location && (
				<Text style={[styles.location, { color: theme.colors.textSecondary }]}>
					{alert.location}
				</Text>
			)}

			{/* ── Row 4: device  |  acknowledge ── */}
			<View style={styles.footerRow}>
				<View style={styles.deviceRow}>
					<View style={[styles.deviceDot, { backgroundColor: alert.dotColor }]} />
					<Text style={[styles.deviceId, { color: theme.colors.textSecondary }]}>
						{alert.device}
					</Text>
				</View>

				{alert.acknowledged ? (
					<View style={[styles.ackBadge, { backgroundColor: theme.colors.greenLight }]}>
						<Text style={styles.ackText}>Acknowledged</Text>
					</View>
				) : (
					<TouchableOpacity
						{...elementProps("RecentAlerts_Button1")}
						style={[styles.ackBtn, { backgroundColor: theme.colors.primaryBrand }]}
						activeOpacity={0.85}
					>
						<Text style={styles.ackBtnText}>Acknowledge</Text>
					</TouchableOpacity>
				)}
			</View>
		</View>
	);
};

// ─── Section ─────────────────────────────────────────────────────────────────

export default function RecentAlerts() {
	const { theme } = useTheme();
	const navigation = useNavigation();

	return (
		<View style={[styles.section, { backgroundColor: theme.colors.card1 }]}>
			{/* Header */}
			<View style={styles.header}>
				<View>
					<Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
						Recent Alerts
					</Text>
					<Text style={[styles.sectionSub, { color: theme.colors.textSecondary }]}>
						3 active alerts requiring attention
					</Text>
				</View>
				<TouchableOpacity
					{...elementProps("RecentAlerts_AlertScreen_Button")}
					style={styles.viewMoreBtn}
					activeOpacity={0.7}
					onPress={() => {
						navigation.navigate("AlertScreen");
					}}
				>
					<Text style={[styles.viewMoreText, { color: theme.colors.primaryBrand }]}>View More</Text>
					<ArrowIcon direction="right" color={theme.colors.primaryBrand} height={10} />
				</TouchableOpacity>
			</View>

			{/* Single-column card list */}
			{alerts.map((alert, i) => (
				<AlertCard key={i} alert={alert} />
			))}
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

	// Card — full width, single column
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

	// Description
	desc: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
		lineHeight: rfFromPx(19),
	},

	// Location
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
	},
	ackBtnText: {
		fontSize: rfFromPx(12),
		fontWeight: "600",
		color: "#FFFFFF",
	},
});
