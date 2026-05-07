import React from "react";
import { View, StyleSheet } from "react-native";
import ShimmerBox from "../../../utils/ShimmerEffect";
import { elementProps } from "@packages/shared";

const SectionLabelSkeleton = ({ shimmerColor = "#E0E0E0" }) => (
	<View style={styles.row}>
		<ShimmerBox style={styles.line} color={shimmerColor} delay={0} />
		<ShimmerBox style={styles.badge} color={shimmerColor} delay={0.05} />
	</View>
);

const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 10,
		paddingVertical: 6,
	},
	line: { height: 10, width: "35%", borderRadius: 999 },
	badge: { height: 18, width: 28, borderRadius: 999 },
});

export default SectionLabelSkeleton;
