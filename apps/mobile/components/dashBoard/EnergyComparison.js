// components/dashBoard/EnergyComparisonChart.jsx

import React, { useMemo } from "react";
import { View, Text, StyleSheet, Dimensions, ScrollView } from "react-native";
import { BarChart } from "react-native-chart-kit";
import Svg, { Path } from "react-native-svg";
import { useTheme, elementProps } from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import EnergyInsight from "./EnergyComparison/EnergyInsight";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Lightning bolt icon ──────────────────────────────────────────────────────

const BoltIcon = ({ size = 28, color = "#C8922A" }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M13 3L4.5 13.5H11L10 21L19.5 10H13L13 3Z"
			stroke={color}
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</Svg>
);

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({ theme, message }) => (
	<View style={[styles.emptyWrap, { backgroundColor: theme.colors.card1 }]}>
		{/* Icon with subtle halo */}
		<View style={[styles.emptyIconHalo, { backgroundColor: "rgba(200,146,42,0.04)" }]}>
			<View
				style={[
					styles.emptyIconInner,
					{
						backgroundColor: theme.colors.card2,
						borderColor: "rgba(200,146,42,0.22)",
					},
				]}
			>
				<BoltIcon size={28} color="#C8922A" />
			</View>
		</View>

		<Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
			No energy data yet
		</Text>
		<Text style={[styles.emptySub, { color: theme.colors.textSecondary }]}>{message}</Text>
	</View>
);

// ─── Shimmer skeleton ─────────────────────────────────────────────────────────

const Skeleton = ({ theme }) => <SkeletonPrimary theme={theme} />;

// Amber-toned skeleton matching primary brand
const SkeletonPrimary = ({ theme }) => {
	const isDark = theme.mode === "dark";
	return (
		<View
			style={[
				styles.skeleton,
				{
					backgroundColor: isDark ? "rgba(201,163,95,0.15)" : "rgba(201,163,95,0.2)",
				},
			]}
		/>
	);
};

// ─── Total energy pill ────────────────────────────────────────────────────────

const TotalPill = ({ total, unit }) => (
	<View style={styles.totalPill}>
		<Text style={styles.totalPillText}>
			Total: {total} {unit ?? "Units"}
		</Text>
	</View>
);

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function EnergyComparisonChart({
	data,
	isLoading = false,
	title = "Energy Consumption Comparison",
	subtitle = "Location-wise energy usage",
}) {
	const { theme } = useTheme();

	// Map locations → chart-kit data shape, normalised so max bar fills the chart
	const { chartData, formatYLabel } = useMemo(() => {
		if (!Array.isArray(data?.locations) || data.locations.length === 0)
			return { chartData: null, formatYLabel: (v) => v };

		const locs = data.locations;
		const rawVals = locs.map((loc) => loc.energy?.value ?? 0);
		const maxVal = Math.max(...rawVals, 0.001);
		const scale = 100 / maxVal;
		const dp = maxVal < 1 ? 2 : maxVal < 10 ? 1 : 0;

		return {
			chartData: {
				labels: locs.map((loc) => {
					const name = loc.name ?? "Unknown";
					return name.length > 8 ? name.slice(0, 8) + "…" : name;
				}),
				datasets: [{ data: rawVals.map((v) => Math.round(v * scale * 100) / 100) }],
			},
			formatYLabel: (scaled) => {
				const real = parseFloat(scaled) / scale;
				return isNaN(real) ? "0" : real.toFixed(dp);
			},
		};
	}, [data]);

	const locations = Array.isArray(data?.locations) ? data.locations : [];
	const hasLocations = locations.length > 0;
	const hasData = data?.hasData === true;
	const hasMultiple = locations.length > 1;
	const singleLocation = hasLocations && !hasMultiple ? locations[0] : null;

	const emptyMessage = !hasLocations
		? "No location hierarchy found. Add locations to start comparing energy usage."
		: "No energy data recorded for these locations yet.";

	// Chart width: scrollable if many locations
	const chartWidth = Math.max(
		SCREEN_WIDTH - wpFromPx(48), // card padding accounted for
		chartData ? chartData.labels.length * wpFromPx(110) : SCREEN_WIDTH - wpFromPx(48),
	);

	const chartConfig = {
		backgroundColor: theme.colors.card1,
		backgroundGradientFrom: theme.colors.card1,
		backgroundGradientTo: theme.colors.card1,
		decimalPlaces: 0,
		color: (opacity = 1) => `rgba(200, 146, 42, ${opacity})`,
		labelColor: () => theme.colors.textSecondary,
		barPercentage: 0.85,
		fillShadowGradient: "#C8922A",
		fillShadowGradientOpacity: 1,
		propsForBackgroundLines: {
			stroke: theme.colors.divider1,
			strokeDasharray: "",
		},
		propsForLabels: {
			fontSize: rfFromPx(10),
		},
		propsForVerticalLabels: {
			fontSize: rfFromPx(10),
		},
		barRadius: wpFromPx(6),
		paddingLeft: wpFromPx(20),
		paddingRight: wpFromPx(8),
		formatYLabel,
	};

	return (
		<View
			{...elementProps("EnergyComparisonChart_Container")}
			style={[styles.card, { backgroundColor: theme.colors.card1 }]}
		>
			{/* Header */}
			<View style={styles.header}>
				<Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>
				<Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
					{subtitle}
					{data?.unit ? ` (${data.unit})` : ""}
				</Text>
			</View>

			{/* Loading */}
			{isLoading && <Skeleton theme={theme} />}

			{/* No data */}
			{!isLoading && (!hasLocations || !hasData) && (
				<EmptyState theme={theme} message={emptyMessage} />
			)}

			{/* Single location — summary card instead of comparison */}
			{!isLoading &&
				hasLocations &&
				hasData &&
				!hasMultiple &&
				singleLocation &&
				(() => {
					const val = singleLocation.energy?.value ?? 0;
					const unit = singleLocation.energy?.unit ?? data?.unit ?? "Units";
					const fmtVal = val >= 1000 ? `${(val / 1000).toFixed(2)}k` : String(val);
					const isDark = theme.mode === "dark";
					return (
						<View style={{ paddingVertical: wpFromPx(4) }}>
							<View
								style={{
									flexDirection: "row",
									alignItems: "center",
									justifyContent: "space-between",
									marginBottom: 14,
								}}
							>
								<View>
									<Text
										style={{
											fontSize: rfFromPx(10),
											color: theme.colors.textSecondary,
											marginBottom: 2,
										}}
									>
										Location
									</Text>
									<Text
										style={{
											fontSize: rfFromPx(16),
											fontWeight: "700",
											color: theme.colors.textPrimary,
										}}
									>
										{singleLocation.name ?? "—"}
									</Text>
								</View>
								<View style={{ alignItems: "flex-end" }}>
									<Text
										style={{
											fontSize: rfFromPx(10),
											color: theme.colors.textSecondary,
											marginBottom: 2,
										}}
									>
										Energy consumed
									</Text>
									<Text
										style={{
											fontSize: rfFromPx(28),
											fontWeight: "900",
											color: "#C8922A",
											letterSpacing: -1,
											lineHeight: rfFromPx(32),
										}}
									>
										{fmtVal}
									</Text>
									<Text style={{ fontSize: rfFromPx(11), color: theme.colors.textSecondary }}>
										{unit}
									</Text>
								</View>
							</View>
							{/* Full-width amber bar */}
							<View
								style={{
									height: 10,
									borderRadius: 99,
									backgroundColor: isDark ? "rgba(255,255,255,0.08)" : "#F3E8D4",
									overflow: "hidden",
								}}
							>
								<View
									style={{
										height: "100%",
										width: "100%",
										backgroundColor: "#C8922A",
										borderRadius: 99,
									}}
								/>
							</View>
							<Text
								style={{
									fontSize: rfFromPx(10),
									color: theme.colors.textSecondary,
									marginTop: 8,
									lineHeight: rfFromPx(14),
								}}
							>
								Add more locations to compare energy consumption across your hierarchy.
							</Text>
						</View>
					);
				})()}

			{/* Multi-location comparison chart */}
			{!isLoading && hasLocations && hasData && hasMultiple && (
				<>
					{data?.totalEnergy > 0 && <TotalPill total={data.totalEnergy} unit={data.unit} />}

					<ScrollView
						horizontal
						showsHorizontalScrollIndicator={false}
						contentContainerStyle={{ paddingRight: wpFromPx(8) }}
					>
						<BarChart
							data={chartData}
							width={chartWidth}
							height={hpFromPx(280)}
							chartConfig={chartConfig}
							fromZero
							withInnerLines
							withHorizontalLabels
							showValuesOnTopOfBars
							yAxisSuffix=""
							yLabelsOffset={4}
							segments={4}
							style={{ marginLeft: 0 }}
						/>
					</ScrollView>

					<EnergyInsight locations={data?.locations ?? []} />
				</>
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
	},

	header: {
		marginBottom: hpFromPx(12),
	},
	title: {
		fontSize: rfFromPx(16),
		fontWeight: "600",
		marginBottom: hpFromPx(2),
	},
	subtitle: {
		fontSize: rfFromPx(11),
	},

	skeleton: {
		height: hpFromPx(220),
		borderRadius: wpFromPx(8),
		opacity: 0.4,
	},

	// Empty state
	emptyWrap: {
		minHeight: hpFromPx(280),
		alignItems: "center",
		justifyContent: "center",
		padding: wpFromPx(20),
	},
	emptyIconHalo: {
		width: wpFromPx(96),
		height: wpFromPx(96),
		borderRadius: wpFromPx(48),
		alignItems: "center",
		justifyContent: "center",
		marginBottom: hpFromPx(14),
	},
	emptyIconInner: {
		width: wpFromPx(64),
		height: wpFromPx(64),
		borderRadius: wpFromPx(32),
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	emptyTitle: {
		fontSize: rfFromPx(14),
		fontWeight: "700",
		marginBottom: hpFromPx(6),
		textAlign: "center",
	},
	emptySub: {
		fontSize: rfFromPx(11.5),
		textAlign: "center",
		maxWidth: wpFromPx(240),
		lineHeight: rfFromPx(17),
	},

	// Total pill
	totalPill: {
		alignSelf: "flex-start",
		backgroundColor: "rgba(200,146,42,0.1)",
		paddingHorizontal: wpFromPx(12),
		paddingVertical: hpFromPx(4),
		borderRadius: wpFromPx(999),
		marginBottom: hpFromPx(10),
	},
	totalPillText: {
		fontSize: rfFromPx(11),
		color: "#C8922A",
		fontWeight: "600",
	},

	footnote: {
		fontSize: rfFromPx(11),
		textAlign: "right",
		marginTop: hpFromPx(6),
	},
});
