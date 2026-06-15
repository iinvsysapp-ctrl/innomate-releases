import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@packages/shared";

/**
 * @param {"ON"|"OFF"|"WARN"} status
 * @param {string}  [label]  — overrides the default label
 * @param {object}  [style]  — extra styles applied to the outer View
 */
const StatusBadge = ({ status = "ON", label, style }) => {
	const { theme } = useTheme();

	const bg =
		status === "ON"
			? theme.colors.greenHierarchy1
			: status === "WARN"
			? theme.colors.yellowSubtleBg ?? theme.colors.yellowHierarchy1
			: theme.colors.redSubtleBg;

	const fg =
		status === "ON"
			? theme.colors.green
			: status === "WARN"
			? theme.colors.yellow
			: theme.colors.red;

	return (
		<View style={[styles.badge, { backgroundColor: bg }, style]}>
			<Text style={[styles.label, { color: fg }]}>{label ?? status}</Text>
		</View>
	);
};

export default StatusBadge;

const styles = StyleSheet.create({
	badge: {
		alignSelf: "flex-start",
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 8,
		paddingVertical: 4,
		borderRadius: 20,
	},
	label: {
		fontSize: 10,
		fontWeight: "700",
		lineHeight: 12,
	},
});
