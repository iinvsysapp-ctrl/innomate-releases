// components/dashBoard/OverallEnergyChart.jsx

import React, { useMemo } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	StyleSheet,
	Dimensions,
	Animated,
	ScrollView,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import { useTheme, elementProps, EnergyIcon } from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import ChartHeader from "./ChartHeader";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// ─── Header (stats row) ───────────────────────────────────────────────────────

// ─── Loading skeleton ─────────────────────────────────────────────────────────

const ChartSkeleton = ({ theme }) => {
	const opacity = React.useRef(new Animated.Value(0.5)).current;

	React.useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(opacity, {
					toValue: 1,
					duration: 700,
					useNativeDriver: true,
				}),
				Animated.timing(opacity, {
					toValue: 0.5,
					duration: 700,
					useNativeDriver: true,
				}),
			]),
		).start();
	}, []);

	const bars = useMemo(
		() => Array.from({ length: 18 }).map((_, i) => 30 + Math.sin(i * 0.6) * 50 + 30),
		[],
	);

	return (
		<Animated.View style={[styles.skeletonRow, { opacity }]}>
			{bars.map((h, i) => (
				<View
					key={i}
					style={{
						flex: 1,
						height: `${h}%`,
						backgroundColor: theme?.mode === "dark" ? "#1E2224" : "#E0E0E0",
						marginHorizontal: wpFromPx(2),
						borderTopLeftRadius: 4,
						borderTopRightRadius: 4,
					}}
				/>
			))}
		</Animated.View>
	);
};

// ─── Error state ──────────────────────────────────────────────────────────────

const ErrorState = ({ theme, onRetry }) => (
	<View style={styles.errorWrap}>
		<Text style={[styles.errorTitle, { color: theme.colors.red ?? "#DC2626" }]}>
			Couldn't load energy data
		</Text>
		<Text style={[styles.errorSub, { color: theme.colors.textSecondary }]}>
			Check your connection and try again
		</Text>
		{onRetry && (
			<TouchableOpacity
				onPress={onRetry}
				activeOpacity={0.85}
				style={[styles.retryBtn, { backgroundColor: theme.colors.primaryBrand }]}
			>
				<Text style={styles.retryBtnText}>Retry</Text>
			</TouchableOpacity>
		)}
	</View>
);

// ─── Empty state with ghost area curve ────────────────────────────────────────

const EmptyState = ({ theme, message = "No energy consumption recorded for this period" }) => {
	const isDark = theme.mode === "dark";

	const ghostStroke =
		"M0,80 C40,60 80,30 120,45 C160,60 200,20 240,35 C280,50 320,70 360,50 L400,55";
	const ghostFill = `${ghostStroke} L400,120 L0,120 Z`;

	const dots = [
		[0, 80],
		[120, 45],
		[240, 35],
		[360, 50],
		[400, 55],
	];

	return (
		<View style={styles.emptyWrap}>
			{/* Ghost area chart backdrop */}
			<Svg viewBox="0 0 400 120" preserveAspectRatio="none" style={StyleSheet.absoluteFill}>
				<Defs>
					<LinearGradient id="ghostGrad" x1="0" y1="0" x2="0" y2="1">
						<Stop offset="0%" stopColor="#C8922A" stopOpacity={isDark ? 0.13 : 0.1} />
						<Stop offset="100%" stopColor="#C8922A" stopOpacity={0} />
					</LinearGradient>
				</Defs>
				<Path d={ghostFill} fill="url(#ghostGrad)" />
				<Path
					d={ghostStroke}
					fill="none"
					stroke="#C8922A"
					strokeWidth="1.5"
					strokeOpacity={isDark ? 0.18 : 0.14}
					strokeDasharray="5 4"
				/>
				{dots.map(([cx, cy], i) => (
					<Circle key={i} cx={cx} cy={cy} r="3" fill="#C8922A" fillOpacity={isDark ? 0.2 : 0.15} />
				))}
			</Svg>

			{/* Icon with pulse ring */}
			<View style={styles.emptyIconWrap}>
				<View
					style={[
						styles.emptyIconCircle,
						{
							backgroundColor: isDark ? "rgba(200,146,42,0.13)" : "rgba(200,146,42,0.09)",
							borderColor: isDark ? "rgba(200,146,42,0.28)" : "rgba(200,146,42,0.22)",
						},
					]}
				>
					<EnergyIcon height={26} color="#C8922A" />
				</View>
				<View
					style={[
						styles.emptyPulseRing,
						{
							borderColor: isDark ? "rgba(200,146,42,0.18)" : "rgba(200,146,42,0.14)",
						},
					]}
				/>
			</View>

			<Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
				No consumption data
			</Text>
			<Text style={[styles.emptySub, { color: theme.colors.textSecondary }]}>{message}</Text>
		</View>
	);
};

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function OverallEnergyChart({ data, loading, error, onRetry }) {
	const { theme } = useTheme();

	const series = data?.series ?? [];
	const hasData = data?.hasData;
	const unit = data?.unit ?? "Units";

	// Prep chart-kit data
	const chartData = useMemo(() => {
		if (!series.length) return null;
		return {
			labels: series.map((s) => s.label),
			datasets: [
				{
					data: series.map((s) => s.value ?? 0),
					color: (opacity = 1) => `rgba(200, 146, 42, ${opacity})`,
					strokeWidth: 2,
				},
			],
		};
	}, [series]);

	const chartConfig = {
		backgroundColor: theme.colors.card1,
		backgroundGradientFrom: theme.colors.card1,
		backgroundGradientTo: theme.colors.card1,
		decimalPlaces: 2, // must be 2 so tick values aren't rounded to 0 before formatYLabel
		color: (opacity = 1) => `rgba(200, 146, 42, ${opacity})`,
		labelColor: () => theme.colors.textSecondary,
		fillShadowGradient: "#C8922A",
		fillShadowGradientOpacity: 0.25,
		propsForDots: {
			r: "3",
			strokeWidth: "0",
			fill: "#C8922A",
		},
		propsForBackgroundLines: {
			stroke: theme.colors.divider1,
			strokeDasharray: "",
		},
		propsForLabels: {
			fontSize: rfFromPx(8), // small enough so all 12 X-axis month labels fit
		},
		propsForHorizontalLabels: {
			fontSize: rfFromPx(9),
			fontWeight: "600",
		},
		paddingRight: 0,
		paddingLeft: 0,
	};

	const renderBody = () => {
		if (loading && !data) return <ChartSkeleton theme={theme} />;
		if (error && !data) return <ErrorState theme={theme} onRetry={onRetry} />;
		if (!series.length) return <EmptyState theme={theme} />;
		if (!hasData) {
			return <EmptyState theme={theme} message="All readings are 0 for this period." />;
		}

		// Screen - dashboard horizontal padding (~32px) + extra for Y-axis area
		const yAxisWidth = wpFromPx(36);
		const chartWidth = SCREEN_WIDTH - wpFromPx(20);

		return (
			<LineChart
				data={chartData}
				width={chartWidth}
				height={hpFromPx(240)}
				chartConfig={chartConfig}
				bezier
				withInnerLines
				withOuterLines={false}
				withVerticalLines={false}
				withHorizontalLabels
				withVerticalLabels
				fromZero
				yAxisInterval={1}
				yAxisSuffix=""
				segments={4}
				yAxisWidth={yAxisWidth}
				style={{ marginLeft: -wpFromPx(14) }}
				formatYLabel={(v) => {
					const n = Number(v);
					if (n === 0) return "0";
					if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
					if (n >= 1) return Math.round(n).toString();
					// small decimal values (e.g. 0.05, 0.1) — show 2 sig figures
					return n.toPrecision(2).replace(/\.?0+$/, "");
				}}
				formatXLabel={(label) => label?.slice(0, 3) ?? ""}
				renderDotContent={({ x, y, index, indexData }) => {
					if (!indexData || indexData === 0) return null;
					const label =
						indexData >= 1000
							? `${(indexData / 1000).toFixed(1)}k`
							: indexData % 1 === 0
							? String(Math.round(indexData))
							: indexData.toFixed(1);
					return (
						<Text
							key={index}
							style={{
								position: "absolute",
								top: y - 18,
								left: x - 14,
								width: 28,
								fontSize: rfFromPx(7),
								fontWeight: "700",
								color: "#C8922A",
								textAlign: "center",
							}}
						>
							{label}
						</Text>
					);
				}}
			/>
		);
	};

	return (
		<View
			{...elementProps("OverallEnergyChart_Container")}
			style={[styles.card, { backgroundColor: theme.colors.card1 }]}
		>
			<View style={{ paddingHorizontal: wpFromPx(16) }}>
				<ChartHeader />
			</View>
			{renderBody()}
		</View>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
	card: {
		marginBottom: hpFromPx(16),
		borderRadius: BORDER_RADIUS.sm,
		paddingTop: wpFromPx(16),
		paddingBottom: wpFromPx(8),
		overflow: "hidden",
	},

	// Header
	header: {
		marginBottom: hpFromPx(14),
	},
	title: {
		fontSize: rfFromPx(16),
		fontWeight: "700",
	},
	subtitle: {
		fontSize: rfFromPx(11),
		marginTop: hpFromPx(2),
	},
	statsRow: {
		flexDirection: "row",
		marginTop: hpFromPx(12),
		gap: wpFromPx(20),
	},
	statBlock: {
		// no fixed width — flow naturally
	},
	statValue: {
		fontSize: rfFromPx(16),
		fontWeight: "700",
		letterSpacing: -0.3,
	},
	statLabel: {
		fontSize: rfFromPx(10),
		marginTop: hpFromPx(1),
		letterSpacing: 0.3,
	},

	// Skeleton
	skeletonRow: {
		flexDirection: "row",
		alignItems: "flex-end",
		height: hpFromPx(220),
		paddingHorizontal: wpFromPx(8),
	},

	// Error
	errorWrap: {
		alignItems: "center",
		justifyContent: "center",
		height: hpFromPx(220),
		paddingHorizontal: wpFromPx(24),
	},
	errorTitle: {
		fontSize: rfFromPx(14),
		fontWeight: "700",
		marginBottom: hpFromPx(4),
	},
	errorSub: {
		fontSize: rfFromPx(12),
		fontWeight: "500",
		textAlign: "center",
		marginBottom: hpFromPx(10),
	},
	retryBtn: {
		paddingHorizontal: wpFromPx(16),
		paddingVertical: hpFromPx(6),
		borderRadius: wpFromPx(999),
	},
	retryBtnText: {
		color: "#fff",
		fontSize: rfFromPx(11),
		fontWeight: "700",
	},

	// Empty
	emptyWrap: {
		height: hpFromPx(260),
		alignItems: "center",
		justifyContent: "center",
		overflow: "hidden",
	},
	emptyIconWrap: {
		width: wpFromPx(64),
		height: wpFromPx(64),
		marginBottom: hpFromPx(14),
		alignItems: "center",
		justifyContent: "center",
	},
	emptyIconCircle: {
		width: wpFromPx(64),
		height: wpFromPx(64),
		borderRadius: BORDER_RADIUS.lg,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	emptyPulseRing: {
		position: "absolute",
		top: -5,
		left: -5,
		right: -5,
		bottom: -5,
		borderRadius: BORDER_RADIUS.lg,
		borderWidth: 1,
	},
	emptyTitle: {
		fontSize: rfFromPx(14),
		fontWeight: "600",
		marginBottom: hpFromPx(5),
		letterSpacing: -0.1,
		textAlign: "center",
	},
	emptySub: {
		fontSize: rfFromPx(12),
		textAlign: "center",
		lineHeight: rfFromPx(18),
		maxWidth: wpFromPx(240),
	},
});
