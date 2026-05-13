import { AirQualitySensorIcon, COSensor_SVG, ELCBSensor_SVG, HumiditySensor_SVG, MultiSensor_SVG, NoiseSensor_SVG, SmokeSensor_SVG, TempSensor_SVG, elementProps } from "@packages/shared";
import React, { useEffect, useRef, useState } from "react";
import {
	View,
	Text,
	ScrollView,
	TouchableOpacity,
	StyleSheet,
	Animated,
	Dimensions,
	StatusBar,
	useWindowDimensions,
} from "react-native";
import { useSelector } from "react-redux";

// ─── Status badge colors ──────────────────────────────────────────────────────

// ─── Alert Banner ─────────────────────────────────────────────────────────────
const AlertBanner = ({ theme, periodic_values }) => {
	const flashAnim = useRef(new Animated.Value(1)).current;

	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(flashAnim, { toValue: 0.3, duration: 600, useNativeDriver: true }),
				Animated.timing(flashAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
			]),
		).start();
	}, []);

	return (
		<View
			{...elementProps("multiSensorCard_Container")}
			style={[
				styles.alertBanner,
				{
					backgroundColor: periodic_values?.smoke_detector
						? theme.colors.darkRed
						: theme.colors?.card1,
					borderWidth: periodic_values?.smoke_detector ? 1 : 0,
				},
			]}
		>
			<View style={styles.alertLeft}>
				<Animated.View
					style={[
						styles.alertIconBox,
						{
							// opacity: flashAnim,
							backgroundColor: theme.colors.card2,
						},
					]}
				>
					<SmokeSensor_SVG
						color={periodic_values?.smoke_detector ? theme.colors.red : theme.colors?.green}
					/>
				</Animated.View>
				<View style={styles.alertTextBlock}>
					<Text
						style={[
							styles.alertTitle,
							{
								color: periodic_values?.smoke_detector ? theme.colors.red : theme.colors?.textPrimary,
							},
						]}
					>
						Smoke Detection
					</Text>
					<Text style={[styles.alertSubtitle, { color: theme.colors?.textPrimary }]}>
						{periodic_values?.smoke_detector ? "Detected" : "Not Detected"}
					</Text>
				</View>
			</View>
			{periodic_values?.smoke_detector == 1 && (
				<Animated.View style={{ opacity: flashAnim }}>
					<TouchableOpacity
						{...elementProps("MultiSensorCard_Button")}
						style={[
							styles.alertBadge,
							{
								backgroundColor: periodic_values?.smoke_detector
									? theme.colors.red
									: theme.colors?.green,
							},
						]}
						activeOpacity={0.8}
					>
						<Text style={[styles.alertBadgeText, { color: "white" }]}>ALERT</Text>
					</TouchableOpacity>
				</Animated.View>
			)}
		</View>
	);
};

// ─── Sensor Tile ──────────────────────────────────────────────────────────────
const SensorTile = ({ icon, label, value, unit, status, tileWidth, delay = 0, theme }) => {
	const STATUS = {
		NORMAL: { label: "NORMAL", color: theme.colors.green, bg: "rgba(91,174,127,0.12)" },
		WARNING: { label: "WARNING", color: theme.colors.yellow, bg: "rgba(232,200,74,0.12)" },
		CRITICAL: { label: "CRITICAL", color: theme.colors.red, bg: "rgba(232,85,74,0.12)" },
		CONNECTED: { label: "CONNECTED", color: "#5BAE7F", bg: "rgba(91,174,127,0.12)" },
	};

	const fadeAnim = useRef(new Animated.Value(0)).current;
	const slideAnim = useRef(new Animated.Value(16)).current;
	const st = STATUS[status] || STATUS.NORMAL;

	// Card is square — height = width
	const cardSize = tileWidth;

	useEffect(() => {
		Animated.parallel([
			Animated.timing(fadeAnim, {
				toValue: 1,
				duration: 500,
				delay,
				useNativeDriver: true,
			}),
			Animated.timing(slideAnim, {
				toValue: 0,
				duration: 500,
				delay,
				useNativeDriver: true,
			}),
		]).start();
	}, []);

	return (
		<Animated.View
			style={[
				styles.tile,
				{
					width: cardSize,
					height: cardSize - 40,
					opacity: fadeAnim,
					transform: [{ translateY: slideAnim }],
					backgroundColor: theme?.colors?.card1 ?? "#1A1C23",
				},
			]}
		>
			{/* Top row: icon left, status+value right */}
			<View style={styles.tileTopRow}>
				{/* Icon */}
				<View style={[styles.tileIconBox, { backgroundColor: theme.colors.card2 }]}>{icon}</View>

				{/* Status badge + value stacked right */}
				<View style={styles.tileRightBlock}>
					<View style={[styles.statusBadge, { backgroundColor: st.bg }]}>
						<Text style={[styles.statusText, { color: st.color }]}>{st.label}</Text>
					</View>
					<View style={styles.tileValueRow}>
						<Text
							style={[styles.tileValue, { color: st.color }]}
							numberOfLines={1}
							adjustsFontSizeToFit
						>
							{value}
						</Text>
						{unit ? <Text style={[styles.tileUnit, { color: st.color }]}>{unit}</Text> : null}
					</View>
				</View>
			</View>

			{/* Bottom: label */}
			<Text style={[styles.tileLabel, { color: theme.colors?.textPrimary }]} numberOfLines={1}>
				{label}
			</Text>
		</Animated.View>
	);
};

// ─── Main Component ───────────────────────────────────────────────────────────
const MultiSensorCard = ({ theme, serial_no, switchData }) => {
	const { width } = useWindowDimensions();
	const periodic_val = useSelector(
		(state) => state.deviceStatus_state.periodic_data[serial_no],
	);
	const periodic_values = periodic_val?.[switchData?.enrg_id];

	console.log("Periodic data in MultiSensorCard:", JSON.stringify(periodic_values));

	const isTablet = width >= 600;

	// Gap between tiles
	const GAP = isTablet ? 14 : 12;
	// Horizontal padding of parent container (adjust to match your screen padding)
	const H_PAD = isTablet ? 24 : 16;
	const COLS = isTablet ? 3 : 2;

	// tileWidth fills the row exactly
	const tileWidth = (width - H_PAD * 2 - GAP * (COLS - 1)) / COLS;

	const liveDot = useRef(new Animated.Value(1)).current;
	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(liveDot, { toValue: 0.2, duration: 800, useNativeDriver: true }),
				Animated.timing(liveDot, { toValue: 1, duration: 800, useNativeDriver: true }),
			]),
		).start();
	}, []);

	const sensors = [
		{
			icon: <COSensor_SVG />,
			label: "Carbon Monoxide",
			value: periodic_values?.co_sensor_value ?? "- ",
			unit: " PPM",
			status:
				periodic_values?.co_sensor_sts == 0
					? "NORMAL"
					: periodic_values?.co_sensor_sts == 1
					? "WARNING"
					: periodic_values?.co_sensor_sts == 2
					? "CRITICAL"
					: "CONNECTED",
		},
		{
			icon: <AirQualitySensorIcon />,
			label: "Air Quality",
			value: periodic_values?.air_quality_sensor_value ?? "- ",
			unit: "mg/m³",
			status:
				periodic_values?.air_quality_sensor_sts == 0
					? "NORMAL"
					: periodic_values?.air_quality_sensor_sts == 1
					? "WARNING"
					: periodic_values?.air_quality_sensor_sts == 2
					? "CRITICAL"
					: "CONNECTED",
		},

		{
			icon: <HumiditySensor_SVG />,
			label: "Humidity",
			value: periodic_values?.humidity_sensor_value ?? "- ",
			unit: " %",
			status:
				periodic_values?.humidity_sensor_sts == 0
					? "NORMAL"
					: periodic_values?.humidity_sensor_sts == 1
					? "WARNING"
					: periodic_values?.humidity_sensor_sts == 2
					? "CRITICAL"
					: "CONNECTED",
		},
		{
			icon: <NoiseSensor_SVG />,
			label: "Noise Level",
			value: periodic_values?.noise_sensor_value ?? "- ",
			unit: " db",
			status:
				periodic_values?.noise_sensor_sts == 0
					? "NORMAL"
					: periodic_values?.noise_sensor_sts == 1
					? "WARNING"
					: periodic_values?.noise_sensor_sts == 2
					? "CRITICAL"
					: "CONNECTED",
		},
		{
			icon: <TempSensor_SVG />,
			label: "Temperature",
			value: periodic_values?.temp ?? "- ",
			unit: " °C",
			status: "CONNECTED",
		},
		{
			icon: <ELCBSensor_SVG />,
			label: "ELCB",
			value: "",
			unit: "",
			status: "CONNECTED",
		},
	];

	return (
		<View style={styles.root}>
			{/* Header */}
			<View style={styles.header}>
				<View style={styles.headerLeft}>
					<View style={[styles.headerIconBox, { backgroundColor: theme.colors?.card1 }]}>
						<MultiSensor_SVG />
					</View>
					<Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
						Multi-Sensors
					</Text>
				</View>
				<View style={styles.liveRow}>
					<Animated.View
						style={[styles.liveDot, { opacity: liveDot, backgroundColor: theme.colors.red }]}
					/>
					<Text style={[styles.liveText, { color: theme.colors.red }]}>LIVE</Text>
				</View>
			</View>

			{/* Alert Banner */}
			<AlertBanner theme={theme} periodic_values={periodic_values} />

			{/* Grid — use explicit row wrapping so gap is precise */}
			<View style={[styles.grid, { gap: GAP }]}>
				{sensors.map((s, i) => (
					<SensorTile key={s.label} {...s} tileWidth={tileWidth} delay={i * 80} theme={theme} />
				))}
			</View>

			<View style={{ height: 25 }} />
		</View>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	root: {},

	// Header
	header: {
		flexDirection: "row",
		alignItems: "center",
		// justifyContent: "space-between",
		marginBottom: 18,
	},
	headerLeft: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
	},
	headerIconBox: {
		// width: 48,
		// height: 48,
		borderRadius: 14,
		backgroundColor: "#1E2028",
		alignItems: "center",
		justifyContent: "center",
		// borderWidth: 1,
		// borderColor: "rgba(200,150,62,0.2)",
	},
	headerTitle: {
		fontSize: 20,
		fontWeight: "700",
		color: "#EDECEA",
		letterSpacing: -0.5,
	},
	liveRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		backgroundColor: "rgba(255,255,255,0.06)",
		paddingHorizontal: 12,
		paddingVertical: 6,
		borderRadius: 20,
	},
	liveDot: {
		width: 8,
		height: 8,
		borderRadius: 4,
		backgroundColor: "#D92D20",
	},
	liveText: {
		fontSize: 12,
		fontWeight: "700",
		color: "#EDECEA",
		letterSpacing: 1.2,
	},

	// Alert Banner
	alertBanner: {
		backgroundColor: "#1E1510",
		borderRadius: 16,
		borderWidth: 1,
		borderColor: "rgba(232,85,74,0.3)",
		padding: 16,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		marginBottom: 16,
	},
	alertLeft: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		flex: 1,
	},
	alertIconBox: {
		width: 44,
		height: 44,
		borderRadius: 12,
		backgroundColor: "rgba(232,85,74,0.15)",
		alignItems: "center",
		justifyContent: "center",
		// borderWidth: 1,
		borderColor: "rgba(232,85,74,0.3)",
	},
	alertTextBlock: {
		gap: 2,
	},
	alertTitle: {
		fontSize: 15,
		fontWeight: "700",
		color: "#E8554A",
		letterSpacing: -0.2,
	},
	alertSubtitle: {
		fontSize: 18,
		fontWeight: "600",
		color: "#EDECEA",
	},
	alertBadge: {
		backgroundColor: "#E8554A",
		paddingHorizontal: 14,
		paddingVertical: 7,
		borderRadius: 10,
	},
	alertBadgeText: {
		fontSize: 12,
		fontWeight: "800",
		color: "#fff",
		letterSpacing: 1,
	},

	// Grid
	grid: {
		flexDirection: "row",
		flexWrap: "wrap",
	},

	// Tile — height driven by explicit `height: cardSize` in component
	tile: {
		borderRadius: 18,
		padding: 18,
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.06)",
		// shadowColor: "#000",
		// shadowOffset: { width: 0, height: 4 },
		// shadowOpacity: 0.35,
		// shadowRadius: 12,
		// elevation: 8,
		// vertical distribution: top-row at top, label pinned to bottom
		justifyContent: "space-between",
	},

	// Top row inside tile
	tileTopRow: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
	},

	// Icon box
	tileIconBox: {
		width: 40,
		height: 40,
		borderRadius: 14,
		backgroundColor: "#23252E",
		alignItems: "center",
		justifyContent: "center",
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.07)",
	},

	// Right block: status + value
	tileRightBlock: {
		alignItems: "flex-end",
		gap: 4,
		flex: 1,
		paddingLeft: 8,
	},
	statusBadge: {
		paddingHorizontal: 8,
		paddingVertical: 3,
		borderRadius: 6,
	},
	statusText: {
		fontSize: 10,
		fontWeight: "700",
		letterSpacing: 0.8,
	},
	tileValueRow: {
		flexDirection: "row",
		alignItems: "flex-end",
		gap: 2,
		flexWrap: "wrap",
		justifyContent: "flex-end",
	},
	tileValue: {
		fontSize: 28,
		fontWeight: "800",
		letterSpacing: -1,
		lineHeight: 32,
	},
	tileUnit: {
		fontSize: 12,
		fontWeight: "600",
		paddingBottom: 3,
		opacity: 0.85,
	},

	// Label pinned to bottom
	tileLabel: {
		fontSize: 14,
		fontWeight: "500",
		color: "#7A7A82",
		letterSpacing: -0.1,
	},
});

export default MultiSensorCard;