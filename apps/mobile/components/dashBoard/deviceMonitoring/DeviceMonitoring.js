// components/dashBoard/DeviceMonitoring.jsx

import React, { useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Svg, { Circle, Defs, Ellipse, G, Line, RadialGradient, Stop } from "react-native-svg";
import { ArrowIcon, DeviceIcon, useTheme, elementProps } from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";

import DeviceTable from "./DeviceMonitoring/DeviceTable";

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({ theme }) => (
	<View style={styles.emptyWrap}>
		{/* Radial glow + rings + node connectors */}
		<Svg
			viewBox="0 0 400 240"
			preserveAspectRatio="xMidYMid meet"
			style={StyleSheet.absoluteFill}
		>
			<Defs>
				<RadialGradient id="emptyGlow" cx="50%" cy="50%" r="50%">
					<Stop offset="0%" stopColor={theme.colors.primaryBrand} stopOpacity="0.07" />
					<Stop offset="100%" stopColor={theme.colors.primaryBrand} stopOpacity="0" />
				</RadialGradient>
			</Defs>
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
			{[
				[90, 60, 130, 90],
				[310, 60, 270, 90],
				[80, 150, 130, 135],
				[320, 150, 270, 135],
			].map(([x1, y1, x2, y2], i) => (
				<G key={i}>
					<Line
						x1={x1}
						y1={y1}
						x2={x2}
						y2={y2}
						stroke={theme.colors.primaryBrand}
						strokeOpacity="0.12"
						strokeWidth="0.8"
						strokeDasharray="3 3"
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
		<View style={styles.emptyIconWrap}>
			<View
				style={[
					styles.emptyIconCircle,
					{
						backgroundColor: theme.colors.card2,
						borderColor: "rgba(99,179,237,0.25)",
					},
				]}
			>
				<DeviceIcon />
				{/* Offline dot */}
				<View style={[styles.offlineDot, { backgroundColor: theme.colors.card1 }]}>
					<View
						style={[
							styles.offlineDotInner,
							{
								backgroundColor: theme.colors.inactive ?? "#9CA3AF",
								borderColor: theme.colors.border ?? "#E5E7EB",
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
			<Text style={[styles.emptySub, { color: theme.colors.textSecondary }]}>
				No devices have been paired or were active during this period
			</Text>
		</View>
	</View>
);

// ─── Skeleton loader ──────────────────────────────────────────────────────────

const COL_FLEX = [2, 2.5, 1, 1.3, 1.3];

const DeviceMonitoringSkeleton = ({ theme, rows = 3 }) => {
	const anim = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
				Animated.timing(anim, { toValue: 0, duration: 900, useNativeDriver: true }),
			]),
		).start();
	}, []);
	const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] });
	const isDark = theme.mode === "dark";
	const Box = ({ w, h, r = 6, style }) => (
		<Animated.View
			style={[
				{
					width: w ?? "100%",
					height: h,
					borderRadius: r,
					backgroundColor: isDark ? "#3a3a3a" : "#e5e7eb",
					opacity,
				},
				style,
			]}
		/>
	);

	return (
		<View style={skel.wrap}>
			{/* Header row */}
			<View style={[skel.headerRow, { backgroundColor: theme.colors.background }]}>
				{[60, 70, 45, 50, 50].map((w, i) => (
					<View key={i} style={{ flex: COL_FLEX[i] }}>
						<Box w={w} h={10} r={5} />
					</View>
				))}
			</View>
			{/* Data rows */}
			{Array.from({ length: rows }).map((_, i) => (
				<View
					key={i}
					style={[skel.dataRow, { backgroundColor: theme.colors.card5 }, i < rows - 1 && skel.rowGap]}
				>
					{/* Appliance */}
					<View style={[skel.applianceCell, { flex: COL_FLEX[0] }]}>
						<Box w={30} h={30} r={15} />
						<View style={{ flex: 1, gap: 5 }}>
							<Box w="75%" h={11} r={5} />
							<Box w="50%" h={9} r={4} />
						</View>
					</View>
					{/* Location */}
					<View style={{ flex: COL_FLEX[1] }}>
						<Box w="80%" h={10} r={4} />
					</View>
					{/* Status */}
					<View style={{ flex: COL_FLEX[2] }}>
						<Box w={40} h={18} r={99} />
					</View>
					{/* Energy */}
					<View style={{ flex: COL_FLEX[3] }}>
						<Box w={42} h={11} r={4} />
					</View>
					{/* Runtime */}
					<View style={{ flex: COL_FLEX[4] }}>
						<Box w={38} h={11} r={4} />
					</View>
				</View>
			))}
		</View>
	);
};

const skel = StyleSheet.create({
	wrap: { width: "100%" },
	headerRow: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 12,
		paddingHorizontal: 16,
		paddingVertical: 10,
		marginBottom: 8,
		gap: 6,
	},
	dataRow: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 10,
		paddingHorizontal: 16,
		paddingVertical: 12,
		gap: 6,
	},
	rowGap: { marginBottom: 4 },
	applianceCell: { flexDirection: "row", alignItems: "center", gap: 8 },
});

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function DeviceMonitoring({ data = [], onViewMore, loading = false }) {
	const { theme } = useTheme();
	const navigation = useNavigation();

	const isEmpty = !data || data.length === 0;

	const handleViewMore = () => {
		if (onViewMore) onViewMore();
		else navigation.navigate("DeviceMonitoring");
	};

	return (
		<View
			{...elementProps("DeviceMonitoring_Container")}
			style={[styles.card, { backgroundColor: theme.colors.card1 }]}
		>
			{/* Header */}
			<View style={styles.header}>
				<View style={{ flex: 1 }}>
					<Text style={[styles.title, { color: theme.colors.textPrimary }]}>
						Device Monitoring & Power Analysis
					</Text>
					<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
						Real-time status and power surge alerts
					</Text>
				</View>

				{!isEmpty && (
					<TouchableOpacity
						{...elementProps("DeviceMonitoring_ViewMoreButton")}
						onPress={handleViewMore}
						activeOpacity={0.7}
						style={styles.viewMoreBtn}
					>
						<Text style={[styles.viewMoreText, { color: theme.colors.primaryBrand }]}>
							View More
						</Text>
						<ArrowIcon direction="right" color={theme.colors.primaryBrand} height={10} />
					</TouchableOpacity>
				)}
			</View>

			{loading ? (
				<DeviceMonitoringSkeleton theme={theme} />
			) : isEmpty ? (
				<EmptyState theme={theme} />
			) : (
				<DeviceTable devices={data} />
			)}
		</View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	card: {
		marginBottom: hpFromPx(16),
		borderRadius: wpFromPx(20),
		padding: wpFromPx(16),
		minHeight: hpFromPx(320),
	},
	header: {
		flexDirection: "row",
		alignItems: "flex-start",
		marginBottom: hpFromPx(14),
		gap: wpFromPx(10),
	},
	title: {
		fontSize: rfFromPx(16),
		fontWeight: "700",
	},
	subtitle: {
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

	// Empty
	emptyWrap: {
		flex: 1,
		minHeight: hpFromPx(240),
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: wpFromPx(16),
		overflow: "hidden",
	},
	emptyIconWrap: {
		marginBottom: hpFromPx(18),
		zIndex: 2,
	},
	emptyIconCircle: {
		width: wpFromPx(76),
		height: wpFromPx(76),
		borderRadius: wpFromPx(38),
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	offlineDot: {
		position: "absolute",
		top: -2,
		right: -2,
		width: wpFromPx(16),
		height: wpFromPx(16),
		borderRadius: wpFromPx(8),
		alignItems: "center",
		justifyContent: "center",
	},
	offlineDotInner: {
		width: wpFromPx(9),
		height: wpFromPx(9),
		borderRadius: wpFromPx(4.5),
		borderWidth: 1.5,
	},
	emptyTextWrap: {
		alignItems: "center",
		zIndex: 2,
	},
	emptyTitle: {
		fontSize: rfFromPx(14),
		fontWeight: "700",
		letterSpacing: 0.2,
		marginBottom: hpFromPx(7),
		textAlign: "center",
	},
	emptySub: {
		fontSize: rfFromPx(11.5),
		textAlign: "center",
		lineHeight: rfFromPx(17),
		maxWidth: wpFromPx(240),
	},
});
