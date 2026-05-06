import React from "react";
import { View, StyleSheet } from "react-native";
import ShimmerBox from "../../../utils/ShimmerEffect";
import { elementProps } from "@packages/shared";

const SkeletonRow = ({ w = 70, delay = 0, indent = false }) => (
	<View style={[styles.row, indent && styles.indent]}>
		<View style={styles.iconPlaceholder} />
		<ShimmerBox style={styles.avatar} delay={delay} />
		<View style={styles.textBlock}>
			<ShimmerBox style={[styles.titleLine, { width: `${w}%` }]} delay={delay + 0.05} />
			<ShimmerBox style={styles.subLine} delay={delay + 0.1} />
		</View>
		<ShimmerBox style={styles.badge} delay={delay + 0.15} />
	</View>
);

const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: 8,
		paddingHorizontal: 2,
		paddingVertical: 8,
		borderRadius: 12,
	},
	indent: { marginLeft: 20 },
	iconPlaceholder: { width: 20, height: 20 },
	avatar: { width: 36, height: 36, borderRadius: 18 },
	textBlock: { flex: 1, gap: 6 },
	titleLine: { height: 12, borderRadius: 999 },
	subLine: { height: 10, borderRadius: 999, width: "25%" },
	badge: { height: 20, width: 56, borderRadius: 999 },
});

export default SkeletonRow;
