// components/dashBoard/VoltageMonitoring/VoltageMonitoringCard.jsx

import React from "react";
import { View, StyleSheet } from "react-native";
import { elementProps } from "@packages/shared";
import { hpFromPx, wpFromPx } from "../../../config/responsiveConvert";

export default function VoltageMonitoringCard({ children, theme }) {
	return (
		<View
			{...elementProps("VoltageMonitoring_Container")}
			style={[styles.card, { backgroundColor: theme.colors.card1 }]}
		>
			{children}
		</View>
	);
}

const styles = StyleSheet.create({
	card: {
		marginBottom: hpFromPx(16),
		borderRadius: wpFromPx(20),
		padding: wpFromPx(16),
	},
});
