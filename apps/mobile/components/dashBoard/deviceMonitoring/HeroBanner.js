// components/deviceMonitoringScreen/HeroBanner.js

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import LinearGradient from "react-native-linear-gradient"; // or expo-linear-gradient

const HeroBanner = ({ devices = [], loading = false }) => {
	const activeCount = devices.filter((d) => d.status === "ON").length;
	const overtimeCount = devices.filter((d) => d.overtimeWarn || d.alert).length;
	const totalEnergy = devices.reduce(
		(sum, d) => sum + (typeof d.energy === "number" ? d.energy : d.energy?.value ?? 0),
		0,
	);
	const energyUnit = devices.length > 0 ? devices[0].energy?.unit ?? "kWh" : "kWh";

	const stats = [
		{ label: "Total Devices", value: String(devices.length), color: "#FFE57A" },
		{ label: "Active", value: String(activeCount), color: "#fff" },
		{
			label: "Total Energy",
			value: `${totalEnergy.toFixed(1)} ${energyUnit}`,
			color: "#fff",
		},
		{
			label: "Overtime",
			value: String(overtimeCount),
			color: overtimeCount > 0 ? "#FFB84A" : "#fff",
		},
	];

	return (
		<LinearGradient
			colors={["#7C4A00", "#B8720F", "#D4922A", "#E8B84B", "#C8922A"]}
			start={{ x: 0, y: 0 }}
			end={{ x: 1, y: 1 }}
			style={styles.wrap}
		>
			{/* Decorative circles — matching web */}
			<View style={styles.circle1} />
			<View style={styles.circle2} />

			{/* Tag */}
			<View style={styles.tag}>
				<View style={styles.tagDot} />
				<Text style={styles.tagText}>POWER OVERVIEW</Text>
			</View>

			<Text style={styles.title}>Device Monitoring</Text>

			{/* Stats row */}
			<View style={styles.statsRow}>
				{stats.map((s, i) => (
					<React.Fragment key={s.label}>
						{i > 0 && <View style={styles.sep} />}
						<View style={styles.statItem}>
							<Text style={styles.statLabel}>{s.label}</Text>
							<Text style={[styles.statValue, { color: loading ? "#fff" : s.color }]}>
								{loading ? "—" : s.value}
							</Text>
						</View>
					</React.Fragment>
				))}
			</View>
		</LinearGradient>
	);
};

export default HeroBanner;

const styles = StyleSheet.create({
	wrap: {
		borderRadius: 18,
		padding: 18,
		paddingBottom: 16,
		marginBottom: 12,
		overflow: "hidden",
		position: "relative",
	},

	// Decorative circles
	circle1: {
		position: "absolute",
		right: -10,
		top: -20,
		width: 110,
		height: 110,
		borderRadius: 55,
		backgroundColor: "rgba(255,255,255,0.08)",
	},
	circle2: {
		position: "absolute",
		right: 20,
		bottom: -30,
		width: 70,
		height: 70,
		borderRadius: 35,
		backgroundColor: "rgba(255,255,255,0.05)",
	},

	// Tag pill
	tag: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
		backgroundColor: "rgba(255,255,255,0.18)",
		borderRadius: 20,
		paddingHorizontal: 10,
		paddingVertical: 3,
		alignSelf: "flex-start",
		marginBottom: 9,
	},
	tagDot: {
		width: 6,
		height: 6,
		borderRadius: 3,
		backgroundColor: "#FFE57A",
	},
	tagText: {
		fontSize: 10,
		fontWeight: "700",
		color: "#fff",
		letterSpacing: 0.7,
	},

	title: {
		fontSize: 20,
		fontWeight: "900",
		color: "#fff",
		letterSpacing: -0.5,
		marginBottom: 10,
	},

	// Stats
	statsRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 16,
		flexWrap: "nowrap",
	},
	sep: {
		width: 1,
		height: 28,
		backgroundColor: "rgba(255,255,255,0.2)",
	},
	statItem: {
		flexShrink: 1,
	},
	statLabel: {
		fontSize: 10,
		color: "rgba(255,255,255,0.55)",
		marginBottom: 3,
	},
	statValue: {
		fontSize: 14,
		fontWeight: "800",
	},
});
