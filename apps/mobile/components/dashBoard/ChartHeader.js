// components/dashBoard/ChartHeader.js

import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";

const ChartHeader = () => {
	const { theme } = useTheme();

	return (
		<View style={styles.container}>
			<View style={{ flex: 1 }}>
				<Text style={[styles.title, { color: theme.colors.textPrimary }]}>
					Overall Energy Consumed
				</Text>
				<Text style={[styles.subtitle, { color: theme.colors.primaryBrand }]}>
					Last 12 months data
				</Text>
			</View>
		</View>
	);
};

export default ChartHeader;

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		alignItems: "flex-start",
		justifyContent: "space-between",
		marginBottom: hpFromPx(4),
	},
	title: {
		fontSize: rfFromPx(16),
		fontWeight: "700",
	},
	subtitle: {
		fontSize: rfFromPx(11),
		marginTop: hpFromPx(2),
	},
	filterBtn: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: wpFromPx(12),
		paddingVertical: hpFromPx(5),
		borderRadius: wpFromPx(999),
		borderWidth: 1,
	},
	filterText: {
		fontSize: rfFromPx(11),
		fontWeight: "500",
	},
});
