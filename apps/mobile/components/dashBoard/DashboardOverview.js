import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { spacing, radius, shadow } from "./Theme";
import {
	ConnectivityIcon,
	CostIcon,
	EnergyIcon,
	PowerOffIcon,
	PowerOnIcon,
	RefreshIcon,
	TotalDeviceIcon,
	useTheme,
	elementProps,
} from "@packages/shared";
import { rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";

const stats = [
	{
		label: "Total Devices",
		value: "248",
		sub: "Across all locations",
		icon: <TotalDeviceIcon height={30} />,
		iconBg: "primaryActive",
		badge: null,

		color: "#C8922A",
		bg: "#FFF8EE",
	},
	{
		label: "Powered ON Appliances",
		value: "186",
		sub: "Currently Running",
		icon: <PowerOnIcon height={25} />,
		iconBg: "greenHierarchy1",

		color: "#16A34A",
		bg: "#F0FDF4",
		badge: { text: "4.2%", color: "green", bg: "greenHierarchy1", up: true },
	},
	{
		label: "Powered Off Appliances",
		value: "62",
		iconBg: "redSubtleBg",

		sub: "1 offline",
		icon: <PowerOffIcon height={25} />,
		color: "#DC2626",
		bg: "#FEF2F2",
		badge: { text: "2%", color: "red", bg: "redSubtleBg", up: false },
	},
	{
		label: "Connectivity",
		value: "234",
		valueSuffix: " Devices",
		iconBg: "greenHierarchy1",

		sub: "Units",
		icon: <ConnectivityIcon height={23} />,
		color: "#C8922A",
		bg: "#FFF8EE",
		badge: { text: "94.2%", color: "green", bg: "greenHierarchy1", up: true },
	},
	{
		label: "Energy Consumed",
		value: "240 kWh",
		iconBg: "primaryActive",

		sub: "Increased from last month",
		icon: <EnergyIcon height={25} />,
		color: "#6B7280",
		bg: "#F3F4F6",
		badge: { text: "8.4%", color: "green", bg: "greenHierarchy1", up: true },
	},
	{
		label: "Energy Cost",
		value: "₹ 8,340",
		iconBg: "greenHierarchy1",

		sub: "last month expenditure",
		icon: <CostIcon height={23} />,
		color: "#C8922A",
		bg: "#FFF8EE",
		badge: { text: "5.2%", color: "green", bg: "greenHierarchy1", up: true },
	},
];

function StatCard({ card }) {
	const { theme } = useTheme();

	return (
		<View
			{...elementProps("DashboardOverview_Container")}
			style={[styles.card, { backgroundColor: theme.colors.card1 }]}
		>
			<View style={styles.row}>
				{/* LEFT COLUMN (icon + badge) */}
				<View style={styles.leftCol}>
					<View style={[styles.iconCircle, { backgroundColor: theme.colors[card?.iconBg] }]}>
						{card?.icon}
					</View>

					{card?.badge && (
						<View
							style={[
								styles.badge,
								{
									backgroundColor: theme.colors[card.badge.bg],
								},
							]}
						>
							<Text
								style={{
									color: theme.colors[card.badge.color],
									fontSize: 10,
									fontWeight: "600",
								}}
							>
								{card.badge.up ? "▲" : "▼"} {card.badge.text}
							</Text>
						</View>
					)}
				</View>

				{/* RIGHT COLUMN (content) */}
				<View style={styles.rightCol}>
					{/* Label */}
					<Text style={[styles.label, { color: theme.colors.textPrimary }]} numberOfLines={2}>
						{card?.label}
					</Text>

					{/* Value */}
					<Text style={[styles.value, { color: theme.colors.textPrimary }]}>
						{card?.value}
						{card?.valueSuffix && (
							<Text
								style={{
									color: theme.colors.textSecondary,
									fontSize: 12,
									fontWeight: "400",
								}}
							>
								{card?.valueSuffix}
							</Text>
						)}
					</Text>

					{/* Sub text */}
					<Text style={[styles.sub, { color: theme.colors.textSecondary }]}>{card?.sub}</Text>
				</View>
			</View>
		</View>
	);
}

export default function DashboardOverview() {
	const { theme } = useTheme();

	return (
		<View style={styles.section}>
			<View style={styles.header}>
				<Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Dashboard Overview</Text>
				<View style={styles.headerBtns}>
					<View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
						{/* Dot */}
						{/* <View
							style={{
								width: 6,
								height: 6,
								borderRadius: 3,
								backgroundColor: theme.colors.green,
							}}
						/>

						<Text
							style={{
								fontSize: 11,
								color: theme.colors.green,
							}}
						>
							Auto Sync · 5s
						</Text> */}
					</View>
					{/* <TouchableOpacity
					{...elementProps("DashboardOverview_Button")}
						style={[styles.btnFilled, { backgroundColor: theme.colors.primaryBrand }]}
					>
						<RefreshIcon color="white" />
						<Text style={styles.btnFilledText}>Refresh</Text>
					</TouchableOpacity> */}
				</View>
			</View>
			{/* <View style={styles.grid}>
				{stats.map((item, i) => (
					<StatCard key={i} card={item} />
				))}
			</View> */}
		</View>
	);
}

const styles = StyleSheet.create({
	section: {
		marginVertical: spacing.md,
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: spacing.md,
		flexWrap: "wrap",
		gap: spacing.sm,
	},
	row: {
		flexDirection: "row",
		flex: 1,
	},
	leftCol: {
		flexDirection: "column",
		justifyContent: "space-between",
		alignItems: "center",
	},
	rightCol: {
		flex: 1,
		marginLeft: wpFromPx(10),
		justifyContent: "space-between",
	},
	badge: {
		paddingHorizontal: 6,
		paddingVertical: 2,
		borderRadius: 6,
		marginTop: 6,
	},
	iconCircle: {
		width: 44,
		height: 44,
		borderRadius: 22,
		justifyContent: "center",
		alignItems: "center",
	},
	sectionTitle: {
		fontSize: rfFromPx(18),
		fontWeight: "600",
		fontFamily: FONT_FAMILY_BOLD,
	},
	headerBtns: {
		flexDirection: "row",
		gap: spacing.sm,
	},
	btnOutline: {
		borderWidth: 1,
		// borderColor: colors.border,
		borderRadius: radius.sm,
		paddingHorizontal: spacing.sm,
		paddingVertical: 5,
	},
	btnOutlineText: {
		fontSize: 10,
		// color: colors.textSub,
		fontWeight: "500",
	},
	btnFilled: {
		// backgroundColor: colors.primary,
		color: "white",
		borderRadius: wpFromPx(16),
		paddingHorizontal: spacing.sm,
		paddingVertical: 5,
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.xs,
	},
	btnFilledText: {
		fontSize: 10,
		color: "white",
		fontWeight: "600",
	},
	grid: {
		flexDirection: "row",
		gap: spacing.sm,
		flexWrap: "wrap",
		justifyContent: "space-between",
	},
	card: {
		width: "48%",
		borderRadius: wpFromPx(20),
		padding: wpFromPx(16),
		marginBottom: spacing.sm,
	},
	iconWrap: {
		width: 32,
		height: 32,
		borderRadius: radius.sm,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: spacing.sm,
	},
	icon: { fontSize: 16 },
	value: {
		fontSize: 18,
		fontWeight: "800",
		letterSpacing: -0.5,
	},
	label: {
		fontSize: 12,
		fontWeight: "600",
	},
	sub: {
		fontSize: 10,
	},
});
