// components/dashBoard/VoltageMonitoring/VoltageLegend.jsx

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { hpFromPx, rfFromPx, wpFromPx } from "../../../config/responsiveConvert";
import { IS_SMALL_SCREEN } from "../../../Application_Configuration_Modules/common_constants";

const SERIES = [
	{
		key: "highV",
		color: "#EA580C",
		label: "High Voltage",
		dashed: false,
		tabs: ["both", "voltage"],
	},
	{
		key: "lowV",
		color: "#0EA5E9",
		label: "Low Voltage",
		dashed: true,
		tabs: ["both", "voltage"],
	},
	{
		key: "highA",
		color: "#7C3AED",
		label: "High Current",
		dashed: false,
		tabs: ["both", "current"],
	},
	{
		key: "lowA",
		color: "#EC4899",
		label: "Low Current",
		dashed: true,
		tabs: ["both", "current"],
	},
];

const LegendSwatch = ({ color, dashed }) => {
	if (dashed) {
		return (
			<View style={styles.dashedSwatch}>
				<View style={[styles.dashSegment, { backgroundColor: color }]} />
				<View style={[styles.dashSegment, { backgroundColor: color }]} />
			</View>
		);
	}
	return <View style={[styles.solidSwatch, { backgroundColor: color }]} />;
};

export default function VoltageLegend({ theme, activeTab }) {
	const visible = SERIES.filter((s) => s.tabs.includes(activeTab));

	return (
		<View style={[styles.container, { borderTopColor: theme.colors.divider1 }]}>
			{/* Series items */}
			<View style={styles.itemsWrap}>
				{visible.map((s) => (
					<View key={s.key} style={styles.item}>
						<LegendSwatch color={s.color} dashed={s.dashed} />
						<Text
							style={[styles.itemLabel, { color: theme.colors.textSecondary }]}
							numberOfLines={1}
						>
							{s.label}
						</Text>
					</View>
				))}
			</View>

			{/* Axis hints */}
			<View style={styles.axisHints}>
				{(activeTab === "both" || activeTab === "voltage") && (
					<Text style={[styles.axisText, { color: "#EA580C" }]}>← V axis</Text>
				)}
				{(activeTab === "both" || activeTab === "current") && (
					<Text style={[styles.axisText, { color: "#7C3AED" }]}>A axis →</Text>
				)}
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		alignItems: "center",
		flexWrap: "wrap",
		paddingTop: hpFromPx(10),
		marginTop: hpFromPx(8),
		borderTopWidth: 1,
		gap: hpFromPx(8),
	},
	itemsWrap: {
		flexDirection: "row",
		alignItems: "center",
		flexWrap: "wrap",
		flex: 1,
		gap: wpFromPx(14),
	},
	item: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(6),
	},
	itemLabel: {
		fontSize: IS_SMALL_SCREEN ? rfFromPx(10) : rfFromPx(11),
	},

	solidSwatch: {
		width: wpFromPx(16),
		height: 2,
		borderRadius: 2,
	},
	dashedSwatch: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(2),
	},
	dashSegment: {
		width: wpFromPx(6),
		height: 2,
		borderRadius: 1,
	},

	axisHints: {
		flexDirection: "row",
		alignItems: "center",
		gap: wpFromPx(10),
	},
	axisText: {
		fontSize: rfFromPx(10),
		opacity: 0.75,
	},
});
