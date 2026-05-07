import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { rfFromPx, wpFromPx, hpFromPx } from "../../config/responsiveConvert";
import { useTheme, elementProps } from "@packages/shared";

// ─── Data ─────────────────────────────────────────────────────────────────────

const ON_COUNT = 18;
const OFF_COUNT = 4;
const TOTAL = ON_COUNT + OFF_COUNT;
const ON_PERCENT = Math.round((ON_COUNT / TOTAL) * 100); // 82
const OFF_PERCENT = 100 - ON_PERCENT; // 18

// ─── Donut Chart ──────────────────────────────────────────────────────────────

function DonutChart({ onPercent = ON_PERCENT, size = 180, strokeWidth = 28 }) {
	const { theme } = useTheme();

	const r = (size - strokeWidth) / 2;
	const cx = size / 2;
	const cy = size / 2;
	const circumference = 2 * Math.PI * r;

	// Green arc: covers onPercent of the circle
	const greenDash = (onPercent / 100) * circumference;
	const greenGap = circumference - greenDash;

	// Red arc: covers offPercent of the circle
	// Starts exactly where green ends → offset = -greenDash from top
	const offPercent = 100 - onPercent;
	const redDash = (offPercent / 100) * circumference;
	const redGap = circumference - redDash;

	// Both arcs start from 12 o'clock (-90°)
	// Red arc starts right after green arc ends
	const redRotation = -90 + (onPercent / 100) * 360;

	return (
		<View
          {...elementProps("ApplianceStatus_Container")} style={{ width: size, height: size }}>
			<Svg width={size} height={size}>
				{/* Track (light grey background ring) */}
				<Circle
					cx={cx}
					cy={cy}
					r={r}
					fill="none"
					stroke={theme.colors.border ?? "#EFEFEF"}
					strokeWidth={strokeWidth}
				/>

				{/* Green arc — ON */}
				<Circle
					cx={cx}
					cy={cy}
					r={r}
					fill="none"
					stroke={theme.colors.green ?? "#22C55E"}
					strokeWidth={strokeWidth}
					strokeDasharray={`${greenDash} ${greenGap}`}
					strokeLinecap="butt"
					rotation={-90}
					origin={`${cx}, ${cy}`}
				/>

				{/* Red arc — OFF */}
				<Circle
					cx={cx}
					cy={cy}
					r={r}
					fill="none"
					stroke={theme.colors.red ?? "#EF4444"}
					strokeWidth={strokeWidth}
					strokeDasharray={`${redDash} ${redGap}`}
					strokeLinecap="butt"
					rotation={redRotation}
					origin={`${cx}, ${cy}`}
				/>
			</Svg>
		</View>
	);
}

// ─── Legend Row ───────────────────────────────────────────────────────────────

function LegendRow({ color, label, count, percent }) {
	const { theme } = useTheme();
	return (
		<View style={styles.legendRow}>
			<View style={[styles.dot, { backgroundColor: color }]} />
			<Text style={[styles.legendLabel, { color: theme.colors.textPrimary }]}>{label}</Text>
			<Text style={[styles.legendCount, { color: theme.colors.textPrimary }]}>
				{count}{" "}
				<Text style={[styles.legendPct, { color: theme.colors.textSecondary }]}>({percent}%)</Text>
			</Text>
		</View>
	);
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function ApplianceStatus() {
	const { theme } = useTheme();

	return (
		<View style={[styles.card, { backgroundColor: theme.colors.card1 }]}>
			{/* Header */}
			<Text style={[styles.title, { color: theme.colors.textPrimary }]}>Appliances Status</Text>
			<Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
				Appliances ON vs Appliances OFF
			</Text>

			{/* Donut — centered */}
			<View style={styles.chartWrap}>
				<DonutChart onPercent={ON_PERCENT} size={wpFromPx(180)} strokeWidth={wpFromPx(30)} />
			</View>

			{/* Legend */}
			<View style={styles.legend}>
				<LegendRow
					color={theme.colors.green ?? "#22C55E"}
					label="Appliances ON"
					count={ON_COUNT}
					percent={ON_PERCENT}
				/>
				<LegendRow
					color={theme.colors.red ?? "#EF4444"}
					label="Appliances OFF"
					count={OFF_COUNT}
					percent={OFF_PERCENT}
				/>
			</View>
		</View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	card: {
		borderRadius: wpFromPx(20),
		padding: wpFromPx(16),
		marginBottom: hpFromPx(14),
	},

	title: {
		fontSize: rfFromPx(18),
		fontWeight: "700",
		letterSpacing: -0.2,
	},
	sub: {
		fontSize: rfFromPx(11),
		marginTop: hpFromPx(2),
		marginBottom: hpFromPx(16),
	},

	// Donut centered
	chartWrap: {
		alignItems: "center",
		justifyContent: "center",
		marginBottom: hpFromPx(16),
	},

	// Divider
	divider: {
		height: 1,
		marginBottom: hpFromPx(14),
	},

	// Legend
	legend: {
		gap: hpFromPx(10),
	},
	legendRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(8),
	},
	dot: {
		width: wpFromPx(10),
		height: wpFromPx(10),
		borderRadius: wpFromPx(5),
		flexShrink: 0,
	},
	legendLabel: {
		flex: 1,
		fontSize: rfFromPx(13),
	},
	legendCount: {
		fontSize: rfFromPx(13),
		fontWeight: "700",
	},
	legendPct: {
		fontWeight: "400",
	},
});
