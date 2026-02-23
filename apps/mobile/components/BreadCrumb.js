// Breadcrumb.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { ArrowIcon } from "@packages/shared";
import { hpFromPx } from "../config/responsiveConvert";

const Breadcrumb = () => {
	return (
		<View style={styles.breadcrumb}>
			<Text style={styles.gray}>Apartment 1</Text>

			<View style={styles.arrow}>
				<ArrowIcon direction="right" size={8} color="#6B6B6B99" />
			</View>

			<Text style={styles.active}>Floor 1</Text>
		</View>
	);
};

export default Breadcrumb;

const styles = StyleSheet.create({
	breadcrumb: {
		flexDirection: "row",
		alignItems: "center",
		marginBottom: 6,
		paddingVertical: hpFromPx(16),
	},
	gray: {
		fontSize: 13,
		color: "#9E9590",
	},
	active: {
		fontSize: 13,
		color: "#C4933A",
	},
	arrow: {
		marginHorizontal: 6,
	},
});
