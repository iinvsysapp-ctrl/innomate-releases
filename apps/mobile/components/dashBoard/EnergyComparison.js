// components/dashBoard/EnergyComparisonChart.jsx

import React from "react";
import { View, Text, StyleSheet, Dimensions, ScrollView } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTheme, elementProps } from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import EnergyInsight from "./EnergyComparison/EnergyInsight";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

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

// Skeleton matching hierarchy-screen loader palette
const SkeletonPrimary = ({ theme }) => {
	const isDark = theme.mode === "dark";
	return (
		<View
			style={[
				styles.skeleton,
				{
					backgroundColor: isDark ? "#1E2224" : "#E0E0E0",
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

// ─── Comparison bar chart ──────────────────────────────────────────────────────
// Custom View-based chart: y-axis pinned to the left corner, wide bars centered
// across the full width (matches the web recharts layout).

const SEGMENTS = 4;
const Y_AXIS_W = wpFromPx(38);
const BAR_W = wpFromPx(46);
const SLOT_W = wpFromPx(96); // per-bar slot when the chart has to scroll

const ComparisonBars = ({ locations, theme }) => {
	const PLOT_H = hpFromPx(200);
	const vals = locations.map((l) => Number(l.energy?.value ?? 0));
	const rawMax = Math.max(...vals, 0);
	const dp = rawMax < 1 ? 2 : rawMax < 10 ? 1 : 0;
	// 15% headroom so the tallest bar + its value label fit inside the plot
	const niceMax = rawMax > 0 ? rawMax * 1.15 : 10;

	// y-axis tick values, top → bottom
	const yLabels = Array.from(
		{ length: SEGMENTS + 1 },
		(_, i) => (niceMax / SEGMENTS) * (SEGMENTS - i),
	);

	// Fill the available width when few bars (centered & wide); scroll when many
	const availWidth = SCREEN_WIDTH - wpFromPx(32) - Y_AXIS_W - wpFromPx(6);
	const contentWidth = Math.max(availWidth, locations.length * SLOT_W);
	const scrollable = contentWidth > availWidth + 1;
	const slotStyle = scrollable ? { width: SLOT_W } : { flex: 1 };

	const Plot = (
		<View style={{ width: contentWidth }}>
			<View style={{ height: PLOT_H }}>
				{/* horizontal grid lines */}
				{yLabels.map((_, i) => (
					<View
						key={`g${i}`}
						style={{
							position: "absolute",
							left: 0,
							right: 0,
							top: (PLOT_H / SEGMENTS) * i,
							height: StyleSheet.hairlineWidth,
							backgroundColor: theme.colors.divider1,
						}}
					/>
				))}
				{/* bars */}
				<View
					style={{
						flexDirection: "row",
						alignItems: "flex-end",
						justifyContent: "space-evenly",
						height: PLOT_H,
					}}
				>
					{locations.map((l, i) => {
						const v = Number(l.energy?.value ?? 0);
						const h = niceMax > 0 ? Math.max((v / niceMax) * PLOT_H, 2) : 2;
						return (
							<View
								key={`b${i}`}
								style={[slotStyle, { alignItems: "center", justifyContent: "flex-end" }]}
							>
								<Text
									style={{
										fontSize: rfFromPx(9),
										fontWeight: "700",
										color: theme.colors.textPrimary,
										marginBottom: 3,
									}}
								>
									{v.toFixed(dp)}
								</Text>
								<View
									style={{
										width: BAR_W,
										height: h,
										backgroundColor: "#C8922A",
										borderTopLeftRadius: wpFromPx(6),
										borderTopRightRadius: wpFromPx(6),
									}}
								/>
							</View>
						);
					})}
				</View>
			</View>
			{/* x-axis labels */}
			<View
				style={{ flexDirection: "row", justifyContent: "space-evenly", marginTop: hpFromPx(6) }}
			>
				{locations.map((l, i) => (
					<Text
						key={`x${i}`}
						numberOfLines={1}
						style={[
							slotStyle,
							{ textAlign: "center", fontSize: rfFromPx(9), color: theme.colors.textSecondary },
						]}
					>
						{l.name ?? "Unknown"}
					</Text>
				))}
			</View>
		</View>
	);

	return (
		<View style={{ flexDirection: "row" }}>
			{/* Y-axis pinned to the left corner */}
			<View style={{ width: Y_AXIS_W, height: PLOT_H }}>
				{yLabels.map((v, i) => (
					<Text
						key={`y${i}`}
						style={{
							position: "absolute",
							right: wpFromPx(4),
							top: (PLOT_H / SEGMENTS) * i - rfFromPx(6),
							fontSize: rfFromPx(9),
							color: theme.colors.textSecondary,
						}}
					>
						{v.toFixed(dp)}
					</Text>
				))}
			</View>
			{/* Plot area */}
			{scrollable ? (
				<ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
					{Plot}
				</ScrollView>
			) : (
				<View style={{ flex: 1, marginLeft: wpFromPx(6) }}>{Plot}</View>
			)}
		</View>
	);
};

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function EnergyComparisonChart({
	data,
	isLoading = false,
	title = "Energy Consumption Comparison",
	subtitle = "Location-wise energy usage",
}) {
	const { theme } = useTheme();

	const locations = Array.isArray(data?.locations) ? data.locations : [];
	const hasLocations = locations.length > 0;
	const hasData = data?.hasData === true;
	const hasMultiple = locations.length > 1;
	const singleLocation = hasLocations && !hasMultiple ? locations[0] : null;

	const emptyMessage = !hasLocations
		? "No location hierarchy found. Add locations to start comparing energy usage."
		: "No energy data recorded for these locations yet.";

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

					<ComparisonBars locations={locations} theme={theme} />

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
		borderRadius: BORDER_RADIUS.sm,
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
		borderRadius: BORDER_RADIUS.lg,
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
