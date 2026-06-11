// components/dashBoard/EnergyComparison/EnergyInsight.jsx

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@packages/shared";
import { rfFromPx, wpFromPx, hpFromPx } from "../../../config/responsiveConvert";

const EnergyInsight = ({ locations = [] }) => {
	const { theme } = useTheme();

	const insight = React.useMemo(() => {
		// Need at least 2 locations total to be worth comparing
		if (locations.length < 2) return null;

		const withData = locations.filter((l) => (l.energy?.value ?? 0) > 0);

		// No location has any data — nothing to say
		if (withData.length === 0) return null;

		// Only one location has data — report it vs the zero-usage ones
		if (withData.length === 1) {
			const active = withData[0];
			const unit = active.energy?.unit || "Units";
			const zeroNames = locations
				.filter((l) => (l.energy?.value ?? 0) === 0)
				.map((l) => l.name)
				.join(", ");
			return `${active.name} consumed ${active.energy.value} ${unit} while ${zeroNames} recorded no usage this period.`;
		}

		// Two or more locations have data — compare highest vs lowest
		const sorted = [...withData].sort((a, b) => b.energy.value - a.energy.value);
		const highest = sorted[0];
		const lowest = sorted[sorted.length - 1];

		const diff = highest.energy.value - lowest.energy.value;
		const pct = lowest.energy.value > 0 ? Math.round((diff / lowest.energy.value) * 100) : null;
		const unit = highest.energy?.unit || "Units";

		if (pct !== null) {
			return `${highest.name} consumed ${pct}% more energy than ${lowest.name} this period (${highest.energy.value} vs ${lowest.energy.value} ${unit}).`;
		}

		return `${highest.name} consumed ${highest.energy.value} ${unit} while ${lowest.name} recorded no usage this period.`;
	}, [locations]);

	if (!insight) return null;

	return (
		<View
			style={[styles.container, { borderColor: theme.mode === "dark" ? "#4B3F1A" : "#FDE68A" }]}
		>
			<Text style={styles.bulb}>💡</Text>
			<Text style={[styles.text, { color: theme.colors.textSecondary }]}>{insight}</Text>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: wpFromPx(8),
		backgroundColor: "#FFFBF0",
		borderWidth: 1,
		borderRadius: wpFromPx(10),
		paddingHorizontal: wpFromPx(12),
		paddingVertical: hpFromPx(8),
		marginTop: hpFromPx(12),
	},
	bulb: {
		fontSize: rfFromPx(13),
		lineHeight: rfFromPx(18),
	},
	text: {
		flex: 1,
		fontSize: rfFromPx(11),
		lineHeight: rfFromPx(17),
	},
});

export default EnergyInsight;
