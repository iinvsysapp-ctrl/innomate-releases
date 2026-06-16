import React, { useEffect } from "react";
import {
	View,
	Text,
	Animated,
	StyleSheet,
	Dimensions,
	Platform,
	StatusBar,
} from "react-native";
import { useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import { useSelector } from "react-redux";
import { displayValue } from "../Utils";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ENERGY, WATER, elementProps } from "@packages/shared";
import { TAB_BAR_HEIGHT } from "../../Application_Configuration_Modules/common_constants";

const BarChart = ({ data = [], selectedUsageTab, theme }) => {
	// ─── ALL HOOKS UNCONDITIONALLY AT THE TOP ────────────────────────────────
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const insets = useSafeAreaInsets();
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);

	// ✅ useMemo at top level — never inside a conditional
	const animatedValues = React.useMemo(() => data.map(() => new Animated.Value(0)), [data]);

	// Measured height for the empty state so it fills the remaining screen
	const emptyRef = React.useRef(null);
	const [emptyHeight, setEmptyHeight] = React.useState(null);

	const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");

	const aspectRatio = SCREEN_HEIGHT / SCREEN_WIDTH;
	const isSmallDevice = SCREEN_HEIGHT < 700;
	const isMediumDevice = SCREEN_HEIGHT >= 700 && SCREEN_HEIGHT < 900;
	const isCurvedScreen =
		Platform.OS === "android" &&
		(aspectRatio > 2.0 || (SCREEN_WIDTH > 380 && SCREEN_HEIGHT > 800));

	const getChartHeight = () => {
		let chartContainerHeight = isTablet
			? SCREEN_HEIGHT * (Platform.OS === "android" ? 0.37 : 0.35)
			: SCREEN_HEIGHT > 801
			? Platform.OS === "android"
				? SCREEN_HEIGHT * 0.37
				: SCREEN_HEIGHT * 0.32
			: Platform.OS === "android"
			? SCREEN_HEIGHT * 0.36
			: SCREEN_HEIGHT * 0.3;

		const safeAreaAdjustment =
			insets.bottom + (Platform.OS === "android" ? StatusBar.currentHeight || 0 : 20);

		chartContainerHeight -= safeAreaAdjustment * 0.5;

		if (isCurvedScreen) {
			chartContainerHeight -= hpFromPx(30);
		}

		return Math.max(150, Math.min(chartContainerHeight, SCREEN_HEIGHT * 0.5));
	};

	const CHART_HEIGHT = getChartHeight();
	const BAR_MARGIN = hpFromPx(8);
	const NUM_BARS = 7;
	const CHART_WIDTH = SCREEN_WIDTH - wpFromPx(80);
	const BAR_WIDTH = (CHART_WIDTH - (NUM_BARS + 1) * BAR_MARGIN) / NUM_BARS;
	const LABEL_HEIGHT = hpFromPx(50);
	const BAR_RADIUS = BAR_WIDTH / 2;

	let baseMargin;
	if (isSmallDevice) {
		baseMargin = hpFromPx(Platform.OS === "android" ? 5 : 20);
	} else if (isMediumDevice) {
		baseMargin = hpFromPx(40);
	} else {
		baseMargin = hpFromPx(60);
	}

	// ─── Helpers (plain functions, not hooks) ────────────────────────────────
	const magnitudeMultiplier = {
		"": 1,
		K: 1000,
		M: 1000000,
		B: 1000000000,
		T: 1000000000000,
		P: 1000000000000000,
	};

	const unitToMinutes = {
		sec: 1 / 60,
		min: 1,
		hr: 60,
		day: 60 * 24,
		month: 60 * 24 * 30,
		year: 60 * 24 * 365,
	};

	const parseYValue = (yObj) => {
		if (selectedUsageTab == ENERGY || selectedUsageTab == WATER) {
			const value = parseFloat(yObj.y || 0);
			const multiplier = magnitudeMultiplier[yObj.magnitude] || 1;
			return value * multiplier;
		} else {
			const value = parseFloat(yObj.y || 0);
			const multiplier = unitToMinutes[yObj.unit] || 1;
			return value * multiplier;
		}
	};

	// ✅ useEffect at top level — runs every time data changes,
	//    but only animates when there is actually data
	useEffect(() => {
		if (!data || data.length === 0) return;

		data.forEach((d, i) => {
			// Reset to 0 first so re-renders animate from scratch
			animatedValues[i].setValue(0);
			Animated.timing(animatedValues[i], {
				toValue: parseYValue(d),
				duration: 600,
				useNativeDriver: false,
			}).start();
		});
	}, [data]);

	// ─── Styles (depend on layout values computed above) ─────────────────────
	const styles = StyleSheet.create({
		chartContainer: {
			width: "100%",
			justifyContent: "space-between",
			marginTop: isTablet ? baseMargin * 2.2 : baseMargin,
		},
		noDataText: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(16),
			fontWeight: "400",
			color: "#797979",
		},
		chartContainer1: {
			width: "100%",
			minHeight: hpFromPx(160),
			alignItems: "center",
			justifyContent: "center",
		},
		barsRow: {
			flexDirection: "row",
			alignItems: "flex-end",
			height: CHART_HEIGHT + LABEL_HEIGHT + hpFromPx(20),
		},
		barItem: {
			alignItems: "center",
			justifyContent: "flex-end",
			width: BAR_WIDTH,
			marginHorizontal: BAR_MARGIN / 2,
		},
		valueLabelContainer: {
			justifyContent: "center",
			alignItems: "center",
			marginBottom: isTablet ? hpFromPx(25) : hpFromPx(14),
		},
		valueLabel: {
			fontSize: rfFromPx(isTablet ? 13 : 12),
			color: "#797979",
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
			transform: [{ rotate: "-90deg" }],
			width: hpFromPx(70),
			paddingLeft: isTablet ? wpFromPx(8) : wpFromPx(22),
		},
		bar: {
			width: BAR_WIDTH * 0.7,
			backgroundColor: theme.colors.primaryBrand,
			marginBottom: 6,
		},
		xLabel: {
			fontSize: rfFromPx(isTablet ? 14 : 12),
			color: "#797979",
			marginTop: 2,
			width: BAR_WIDTH + 8,
			textAlign: "center",
		},
	});

	// ─── Render ───────────────────────────────────────────────────────────────
	// Early return AFTER all hooks — this is valid
	if (!data || data.length === 0) {
		return (
			<View
				ref={emptyRef}
				onLayout={() => {
					// Measure the container's on-screen position and grow it to fill
					// the remaining space down to the bottom of the screen.
					emptyRef.current?.measureInWindow((x, y, width, height) => {
						const available = SCREEN_HEIGHT - y - insets.bottom - TAB_BAR_HEIGHT - hpFromPx(20);
						if (available > 0 && Math.abs(available - (emptyHeight || 0)) > 1) {
							setEmptyHeight(available);
						}
					});
				}}
				style={[styles.chartContainer1, emptyHeight ? { height: emptyHeight } : null]}
			>
				<Text style={styles.noDataText}>No data available.</Text>
			</View>
		);
	}

	const parsedYValues = data.map(parseYValue);
	const nonZeroValues = parsedYValues.filter((v) => v > 0);

	let visualMaxY;
	if (nonZeroValues.length === 0) {
		visualMaxY = 1;
	} else {
		const maxY = Math.max(...nonZeroValues);
		const minY = Math.min(...nonZeroValues);
		visualMaxY = maxY - minY < 0.01 ? maxY + 0.1 : maxY;
	}

	return (
		<View {...elementProps("BarChart_Container")} style={styles.chartContainer}>
			<View style={styles.barsRow}>
				{data.map((d, i) => {
					const height = animatedValues[i].interpolate({
						inputRange: [0, visualMaxY],
						outputRange: [0, CHART_HEIGHT],
						extrapolate: "clamp",
					});

					const displayText = displayValue(d.value);

					return (
						<View key={i} style={styles.barItem}>
							{/* Value label */}
							<View style={styles.valueLabelContainer}>
								<Text style={styles.valueLabel}>
									{selectedUsageTab == ENERGY || selectedUsageTab == WATER
										? `${d.y > 0 ? d.y + d.magnitude : ""}`
										: `${d.y > 0 ? displayText : ""}`}
								</Text>
							</View>

							{/* Bar */}
							<Animated.View
								style={[
									styles.bar,
									{
										height,
										borderTopLeftRadius: BAR_RADIUS,
										borderTopRightRadius: BAR_RADIUS,
										borderBottomLeftRadius: 0,
										borderBottomRightRadius: 0,
									},
								]}
							/>

							{/* X-axis label */}
							<Text style={styles.xLabel}>{d.x}</Text>
						</View>
					);
				})}
			</View>
		</View>
	);
};

export default BarChart;
