// components/dashBoard/VoltageMonitoring/VoltageChart.jsx

import React, { useMemo } from "react";
import { View, Text, StyleSheet, Dimensions, ScrollView } from "react-native";
import { LineChart } from "react-native-chart-kit";
import Svg, { Path, Circle, Line as SvgLine } from "react-native-svg";
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Data normalizer (same as web) ────────────────────────────────────────────

const normalizeVoltageData = (data) => {
	if (data?.series && Array.isArray(data.series)) {
		return data.series.map((m) => ({
			month: m.label,
			highV: m.highVoltage ?? 0,
			lowV: m.lowVoltage ?? 0,
			highA: m.highCurrent ?? 0,
			lowA: m.lowCurrent ?? 0,
		}));
	}
	if (Array.isArray(data)) {
		return data.map((m) => ({
			month: m.month_name ?? m.label ?? "",
			highV: m.high_voltage_count ?? m.highVoltage ?? 0,
			lowV: m.low_voltage_count ?? m.lowVoltage ?? 0,
			highA: m.high_current_count ?? m.highCurrent ?? 0,
			lowA: m.low_current_count ?? m.lowCurrent ?? 0,
		}));
	}
	return [];
};

// ─── Empty state with ghost lines ─────────────────────────────────────────────

const EmptyState = ({ theme }) => {
	const isDark = theme.mode === "dark";

	const lines = [
		{
			d: "M0,65 C50,50 100,80 150,60 C200,40 250,70 300,55 C340,44 370,58 400,52",
			stroke: "#EA580C",
			dashed: false,
		},
		{
			d: "M0,80 C60,95 110,60 160,78 C210,96 260,55 310,72 C350,84 380,68 400,75",
			stroke: "#0EA5E9",
			dashed: true,
		},
		{
			d: "M0,50 C45,68 90,42 140,55 C190,68 235,38 285,50 C330,60 370,44 400,48",
			stroke: "#7C3AED",
			dashed: false,
		},
		{
			d: "M0,90 C55,75 105,100 155,85 C205,70 255,95 305,80 C345,68 378,84 400,82",
			stroke: "#EC4899",
			dashed: true,
		},
	];
	const dotYs = [60, 78, 50, 85];

	return (
		<View style={styles.emptyWrap}>
			{/* Ghost multi-line backdrop */}
			<Svg viewBox="0 0 400 130" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
				{/* Faint horizontal grid */}
				{[30, 55, 80, 105].map((y) => (
					<SvgLine
						key={y}
						x1="0"
						y1={y}
						x2="400"
						y2={y}
						stroke={isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.04)"}
						strokeWidth="1"
					/>
				))}
				{/* Lines */}
				{lines.map((l, i) => (
					<React.Fragment key={i}>
						<Path
							d={l.d}
							fill="none"
							stroke={l.stroke}
							strokeWidth="1.8"
							strokeOpacity={isDark ? 0.18 : 0.13}
							strokeDasharray={l.dashed ? "5 4" : undefined}
						/>
						<Circle
							cx="200"
							cy={dotYs[i]}
							r="3"
							fill={l.stroke}
							fillOpacity={isDark ? 0.22 : 0.16}
						/>
					</React.Fragment>
				))}
			</Svg>

			{/* Centered text card */}
			<View style={styles.emptyContent}>
				<View
					style={[
						styles.emptyIconCircle,
						{
							backgroundColor: isDark ? "rgba(124,58,237,0.12)" : "rgba(124,58,237,0.08)",
							borderColor: isDark ? "rgba(124,58,237,0.25)" : "rgba(124,58,237,0.18)",
						},
					]}
				>
					<Svg width="22" height="22" viewBox="0 0 24 24" fill="none">
						<Path
							d="M13 2L4.5 13.5H11L10 22L20.5 10H14L13 2Z"
							stroke="#7C3AED"
							strokeWidth="1.6"
							strokeLinejoin="round"
						/>
					</Svg>
				</View>

				<Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
					No Power Fluctuations Detected
				</Text>
				<Text style={[styles.emptySub, { color: theme.colors.textSecondary }]}>
					All voltage and current levels are within normal range
				</Text>
			</View>
		</View>
	);
};

// ─── Main chart ───────────────────────────────────────────────────────────────

const SERIES_COLORS = {
	highV: "#EA580C",
	lowV: "#0EA5E9",
	highA: "#7C3AED",
	lowA: "#EC4899",
};

export default function VoltageChart({ theme, activeTab, data }) {
	const chartData = useMemo(() => normalizeVoltageData(data), [data]);

	const showVoltage = activeTab === "both" || activeTab === "voltage";
	const showCurrent = activeTab === "both" || activeTab === "current";

	const isEmpty =
		chartData.length === 0 ||
		chartData.every((row) => {
			const vals = [];
			if (showVoltage) vals.push(row.highV, row.lowV);
			if (showCurrent) vals.push(row.highA, row.lowA);
			return vals.every((v) => v === 0);
		});

	if (isEmpty) return <EmptyState theme={theme} />;

	// Build datasets based on active tab
	const datasets = [];
	if (showVoltage) {
		datasets.push({
			data: chartData.map((r) => r.highV),
			color: (opacity = 1) => `rgba(234, 88, 12, ${opacity})`,
			strokeWidth: 2,
		});
		datasets.push({
			data: chartData.map((r) => r.lowV),
			color: (opacity = 1) => `rgba(14, 165, 233, ${opacity})`,
			strokeWidth: 2,
		});
	}
	if (showCurrent) {
		datasets.push({
			data: chartData.map((r) => r.highA),
			color: (opacity = 1) => `rgba(124, 58, 237, ${opacity})`,
			strokeWidth: 2,
		});
		datasets.push({
			data: chartData.map((r) => r.lowA),
			color: (opacity = 1) => `rgba(236, 72, 153, ${opacity})`,
			strokeWidth: 2,
		});
	}

	const chartConfig = {
		backgroundColor: theme.colors.card1,
		backgroundGradientFrom: theme.colors.card1,
		backgroundGradientTo: theme.colors.card1,
		decimalPlaces: 0,
		color: (opacity = 1) => `rgba(160, 110, 30, ${opacity})`,
		labelColor: () => theme.colors.textSecondary,
		propsForDots: {
			r: "3",
			strokeWidth: "0",
		},
		propsForBackgroundLines: {
			stroke: theme.colors.divider1,
			strokeDasharray: "",
		},
		propsForLabels: {
			fontSize: rfFromPx(10),
		},
		// Hide the area fill — we want pure lines
		fillShadowGradientOpacity: 0,
		fillShadowGradientFromOpacity: 0,
		fillShadowGradientToOpacity: 0,
	};

	// Make chart wide enough that 12 month labels don't overlap
	const chartWidth = Math.max(SCREEN_WIDTH - wpFromPx(48), chartData.length * wpFromPx(60));

	return (
		<ScrollView
			horizontal
			showsHorizontalScrollIndicator={false}
			contentContainerStyle={{ paddingRight: wpFromPx(8) }}
		>
			<LineChart
				data={{
					labels: chartData.map((r) => r.month),
					datasets,
				}}
				width={chartWidth}
				height={hpFromPx(230)}
				chartConfig={chartConfig}
				bezier
				withInnerLines
				withOuterLines={false}
				withVerticalLines={false}
				withHorizontalLabels
				withVerticalLabels
				withShadow={false}
				fromZero
				yAxisSuffix=""
				style={styles.chart}
				segments={5}
			/>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	chart: {
		marginLeft: -wpFromPx(8),
	},

	emptyWrap: {
		height: hpFromPx(230),
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
	},
	emptyContent: {
		alignItems: "center",
		zIndex: 1,
	},
	emptyIconCircle: {
		width: wpFromPx(48),
		height: wpFromPx(48),
		borderRadius: BORDER_RADIUS.md,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
		marginBottom: hpFromPx(12),
	},
	emptyTitle: {
		fontSize: rfFromPx(13),
		fontWeight: "600",
		marginBottom: hpFromPx(4),
		textAlign: "center",
	},
	emptySub: {
		fontSize: rfFromPx(11),
		textAlign: "center",
		maxWidth: wpFromPx(240),
		lineHeight: rfFromPx(16),
	},
});
