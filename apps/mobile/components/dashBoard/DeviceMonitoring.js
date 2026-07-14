// DeviceMonitoring.js

import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Svg, { Defs, RadialGradient, Stop, Ellipse, Circle, Line, G } from "react-native-svg";
import { spacing } from "./Theme";
import { ArrowIcon, useTheme, DeviceIcon, elementProps } from "@packages/shared";
import { useNavigation } from "@react-navigation/native";
import DeviceTable from "./deviceMonitoring/DeviceTable";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { hpFromPx } from "../../config/responsiveConvert";

// ---------------------------------------------------------------------------
// Empty State
// ---------------------------------------------------------------------------
function EmptyState({ theme }) {
	// Node connector coords matching web: [x1,y1, x2,y2]
	const connectors = [
		[90, 60, 130, 90],
		[310, 60, 270, 90],
		[80, 150, 130, 135],
		[320, 150, 270, 135],
	];

	return (
		<View style={styles.emptyWrapper}>
			{/* Radial glow SVG background */}
			<Svg
				style={StyleSheet.absoluteFillObject}
				viewBox="0 0 400 240"
				preserveAspectRatio="xMidYMid meet"
			>
				<Defs>
					<RadialGradient id="emptyGlow" cx="50%" cy="50%" r="50%">
						<Stop offset="0%" stopColor={theme.colors.primaryBrand} stopOpacity="0.07" />
						<Stop offset="100%" stopColor={theme.colors.primaryBrand} stopOpacity="0" />
					</RadialGradient>
				</Defs>

				{/* Glow ellipse */}
				<Ellipse cx="200" cy="120" rx="170" ry="110" fill="url(#emptyGlow)" />

				{/* Concentric rings */}
				{[100, 68, 38].map((r, i) => (
					<Circle
						key={r}
						cx="200"
						cy="120"
						r={r}
						fill="none"
						stroke={theme.colors.primaryBrand}
						strokeOpacity={0.07 + i * 0.035}
						strokeWidth="1"
					/>
				))}

				{/* Node connectors */}
				{connectors.map(([x1, y1, x2, y2], i) => (
					<G key={i}>
						<Line
							x1={x1}
							y1={y1}
							x2={x2}
							y2={y2}
							stroke={theme.colors.primaryBrand}
							strokeOpacity="0.12"
							strokeWidth="0.8"
							strokeDasharray="3,3"
						/>
						<Circle
							cx={x1}
							cy={y1}
							r="4"
							fill={theme.colors.card1}
							stroke={theme.colors.primaryBrand}
							strokeOpacity="0.3"
							strokeWidth="1"
						/>
						<Circle cx={x1} cy={y1} r="2" fill={theme.colors.primaryBrand} fillOpacity="0.25" />
					</G>
				))}
			</Svg>

			{/* Icon */}
			<View style={styles.emptyIconOuter}>
				<View
					style={[
						styles.emptyIconInner,
						{
							backgroundColor: theme.colors.card2,
							borderColor: "rgba(99,179,237,0.25)",
							shadowColor: theme.colors.primaryBrand,
						},
					]}
				>
					<DeviceIcon />
					{/* Offline dot */}
					<View style={[styles.offlineDotWrap, { backgroundColor: theme.colors.card1 }]}>
						<View
							style={[
								styles.offlineDot,
								{
									backgroundColor: theme.colors.inactive,
									borderColor: theme.colors.border,
								},
							]}
						/>
					</View>
				</View>
			</View>

			{/* Text */}
			<View style={styles.emptyTextWrap}>
				<Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
					No devices connected
				</Text>
				<Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
					No devices have been paired or were active during this period
				</Text>
			</View>
		</View>
	);
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------
export default function DeviceMonitoring({ data = [] }) {
	const { theme } = useTheme();
	const navigation = useNavigation();

	const isEmpty = !data || data.length === 0;

	return (
		<View
			{...elementProps("DeviceMonitoring_Container")}
			style={[styles.section, { backgroundColor: theme.colors.card1 }]}
		>
			{/* Header */}
			<View style={styles.header}>
				<View style={styles.headerText}>
					<Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
						Device Monitoring & Power Analysis
					</Text>
					<Text style={[styles.sectionSub, { color: theme.colors.textSecondary }]}>
						Real-time status and power surge alerts
					</Text>
				</View>

				{!isEmpty && (
					<TouchableOpacity
						{...elementProps("DeviceMonitoring_ViewMoreButton")}
						style={styles.viewMoreBtn}
						activeOpacity={0.7}
						onPress={() => navigation.navigate("DeviceMonitoring")}
					>
						<Text style={[styles.viewAll, { color: theme.colors.primaryBrand }]}>View More</Text>
						<ArrowIcon height={10} color={theme.colors.primaryBrand} direction="right" />
					</TouchableOpacity>
				)}
			</View>

			{/* Body */}
			{isEmpty ? <EmptyState theme={theme} /> : <DeviceTable devices={data} />}
		</View>
	);
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
	section: {
		marginBottom: hpFromPx(16),
		borderRadius: BORDER_RADIUS.sm,
		padding: spacing.md,
	},

	// Header
	header: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
		marginBottom: spacing.md,
	},
	headerText: {
		flex: 1,
	},
	sectionTitle: {
		fontSize: 18,
		fontWeight: "700",
	},
	sectionSub: {
		fontSize: 10,
		marginTop: 2,
	},
	viewMoreBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
		paddingTop: 2,
		flexShrink: 0,
		marginLeft: 8,
	},
	viewAll: {
		fontSize: 12,
		fontWeight: "600",
	},

	// Empty state
	emptyWrapper: {
		minHeight: 240,
		alignItems: "center",
		justifyContent: "center",
		paddingBottom: 24,
		overflow: "hidden",
		position: "relative",
	},
	emptyIconOuter: {
		zIndex: 2,
		marginBottom: 18,
	},
	emptyIconInner: {
		width: 76,
		height: 76,
		borderRadius: BORDER_RADIUS.lg,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
		shadowOffset: { width: 0, height: 0 },
		shadowOpacity: 0.1,
		shadowRadius: 16,
		elevation: 4,
	},
	offlineDotWrap: {
		position: "absolute",
		top: -2,
		right: -2,
		width: 16,
		height: 16,
		borderRadius: 8,
		alignItems: "center",
		justifyContent: "center",
	},
	offlineDot: {
		width: 9,
		height: 9,
		borderRadius: 4.5,
		borderWidth: 1.5,
	},
	emptyTextWrap: {
		zIndex: 2,
		alignItems: "center",
		marginBottom: 18,
		paddingHorizontal: 16,
	},
	emptyTitle: {
		fontSize: 14,
		fontWeight: "700",
		marginBottom: 7,
		letterSpacing: 0.1,
		textAlign: "center",
	},
	emptySubtitle: {
		fontSize: 12,
		textAlign: "center",
		lineHeight: 18,
		maxWidth: 210,
	},
});
