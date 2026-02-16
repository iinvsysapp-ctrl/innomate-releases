import React, { useEffect, useRef } from "react";
import {
	View,
	Text,
	Animated,
	StyleSheet,
	Dimensions,
	Platform,
	StatusBar,
} from "react-native";
import { hpFromPx, rfFromPx, useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import { useSelector } from "react-redux";
import { displayValue } from "../Utils";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const COLORS = {
	bar: "#D6C6A1",
	label: "#222",
};

const BarChart = ({ data = [], selectedUsageTab, filter }) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const insets = useSafeAreaInsets();
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get("window");
	// ✅ Detect curved display (basic approximation)
	const aspectRatio = SCREEN_HEIGHT / SCREEN_WIDTH;
	const isSmallDevice = SCREEN_HEIGHT < 700; // small screens
	const isMediumDevice = SCREEN_HEIGHT >= 700 && SCREEN_HEIGHT < 900;
	const isLargeDevice = SCREEN_HEIGHT >= 900;
	const isCurvedScreen =
		Platform.OS === "android" &&
		(aspectRatio > 2.0 || (SCREEN_WIDTH > 380 && SCREEN_HEIGHT > 800));

	const getChartHeight = () => {
		// ✅ Base height = 50% of total screen
		let chartContainerHeight = isTablet
			? SCREEN_HEIGHT * (Platform.OS === "android" ? 0.37 : 0.35)
			: SCREEN_HEIGHT > 801
				? Platform.OS === "android"
					? SCREEN_HEIGHT * 0.37
					: SCREEN_HEIGHT * 0.32
				: Platform.OS === "android"
					? selectedUsageTab == "duration"
						? SCREEN_HEIGHT * 0.36
						: SCREEN_HEIGHT * 0.36
					: SCREEN_HEIGHT * 0.3;

		const safeAreaAdjustment =
			insets.bottom + (Platform.OS === "android" ? StatusBar.currentHeight || 0 : 20);

		chartContainerHeight -= safeAreaAdjustment * 0.5;

		if (isCurvedScreen) {
			chartContainerHeight -= hpFromPx(30);
		}

		// ✅ Ensure minimum and max bounds
		return Math.max(150, Math.min(chartContainerHeight, SCREEN_HEIGHT * 0.5));
	};

	const CHART_HEIGHT = getChartHeight();

	const BAR_MARGIN = hpFromPx(8);
	const NUM_BARS = 7;

	// ✅ Dynamic chart width
	const CHART_WIDTH = SCREEN_WIDTH - wpFromPx(80);

	// ✅ Dynamic bar width (so it scales well)
	const BAR_WIDTH = (CHART_WIDTH - (NUM_BARS + 1) * BAR_MARGIN) / NUM_BARS;

	const LABEL_HEIGHT = hpFromPx(50); // space for vertical label
	const BAR_RADIUS = BAR_WIDTH / 2; // rounded top corners
	let baseMargin;

	if (isSmallDevice) {
		baseMargin = hpFromPx(Platform.OS === "android" ? 5 : 20); // compact margin for small phones
	} else if (isMediumDevice) {
		baseMargin = hpFromPx(40); // balanced margin for mid-size phones
	} else {
		baseMargin = hpFromPx(60); // spacious margin for large devices/tablets
	}

	const styles = StyleSheet.create({
		chartContainer: {
			width: "100%",
			justifyContent: "space-between",
			marginTop: isTablet
				? analytics_card_update.cardData === "energy"
					? baseMargin * 2.2
					: baseMargin * 2.2
				: analytics_card_update.cardData === "energy"
					? baseMargin
					: baseMargin,
		},
		noDataText: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(16),
			fontWeight: "400",
			color: "#797979",
		},
		chartContainer1: {
			width: "100%",
			alignItems: "center",
			paddingVertical: isTablet ? hpFromPx(200) : hpFromPx(80),
			justifyContent: "center",
			flex: 1,
		},
		barsRow: {
			flexDirection: "row",
			alignItems: "flex-end",
			height: CHART_HEIGHT + LABEL_HEIGHT + hpFromPx(20),
			// gap: wpFromPx(15),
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
			// backgroundColor: "blue",
			marginBottom: isTablet ? hpFromPx(25) : hpFromPx(14),
			// flex: 1,
		},
		valueLabel: {
			fontSize: rfFromPx(isTablet ? 13 : 12),
			color: "#797979",
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
			transform: [{ rotate: "-90deg" }],
			// backgroundColor: "red",
			// height: "60%",
			width: hpFromPx(70),
			paddingLeft: isTablet ? wpFromPx(8) : wpFromPx(22),
		},
		bar: {
			width: BAR_WIDTH * 0.7, // ✅ slightly smaller for spacing
			backgroundColor: PRIMARY_COLOR,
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

	if (!data || data.length === 0) {
		return (
			<View style={styles.chartContainer1}>
				<Text style={styles.noDataText}>No data available.</Text>
			</View>
		);
	}

	if (data && data.length) {
		// Animated values
		// const animatedValues = useRef(data.map((d) => new Animated.Value(0))).current;
		const animatedValues = React.useMemo(() => data.map(() => new Animated.Value(0)), [data]);

		const magnitudeMultiplier = {
			"": 1,
			K: 1000,
			M: 1000000,
			B: 1000000000,
			T: 1000000000000,
			P: 1000000000000000,
		};

		const unitToMinutes = {
			sec: 1 / 60, // 1 second = 1/60 minute
			min: 1, // 1 minute = 1 minute
			hr: 60, // 1 hour = 60 minutes
			day: 60 * 24, // 1 day = 24 hours = 1440 minutes
			month: 60 * 24 * 30, // Approx 1 month = 30 days = 43200 minutes
			year: 60 * 24 * 365, // Approx 1 year = 365 days = 525600 minutes
		};
		const parseYValue = (yObj) => {
			if (selectedUsageTab === "energy") {
				const value = parseFloat(yObj.y || 0);
				const multiplier = magnitudeMultiplier[yObj.magnitude] || 1;
				return value * multiplier;
			} else {
				const value = parseFloat(yObj.y || 0);
				const multiplier = unitToMinutes[yObj.unit] || 1;
				return value * multiplier;
			}
		};

		useEffect(() => {
			data.forEach((d, i) => {
				Animated.timing(animatedValues[i], {
					toValue: parseYValue(d),
					duration: 600,
					useNativeDriver: false,
				}).start();
			});
		}, [data]);

		const parsedYValues = data.map(parseYValue);
		const nonZeroValues = parsedYValues.filter((v) => v > 0);

		let visualMaxY;
		if (nonZeroValues.length === 0) {
			visualMaxY = 1;
		} else {
			const minY = Math.min(...nonZeroValues);
			const maxY = Math.max(...nonZeroValues);
			visualMaxY = maxY - minY < 0.01 ? maxY + 0.1 : maxY;
		}

		return (
			<View style={styles.chartContainer}>
				{/* <Text
					style={{
						textAlign: "left",
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: rfFromPx(isTablet ? 18 : 14),
						color: "#797979",
					}}
				>
					{selectedUsageTab === "energy" ? "Energy Consumed (in Units)" : ""}
				</Text> */}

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
										{selectedUsageTab === "energy"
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
	}
};

export default BarChart;
