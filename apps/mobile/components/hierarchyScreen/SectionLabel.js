import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@innomate/theme";
import { pluralise, elementProps } from "@packages/shared";

const SectionLabel = ({ type, count = 0 }) => {
	const { theme } = useTheme();
	const label = pluralise(type).toUpperCase();

	return (
		<View
          {...elementProps("SectionLabel_Container")} style={styles.row}>
			<View style={[styles.line, { backgroundColor: theme.colors.divider1 }]} />
			<View style={[styles.pill, { backgroundColor: theme.colors.primaryLight }]}>
				<Text style={[styles.label, { color: theme.colors.primaryBrand }]}>{label}</Text>
				{count > 0 && (
					<View style={styles.countWrapper}>
						<View style={[styles.dot, { backgroundColor: theme.colors.primaryBrand }]} />
						<Text style={[styles.count, { color: theme.colors.primaryBrand }]}>{count}</Text>
					</View>
				)}
			</View>
			<View style={[styles.line, { backgroundColor: theme.colors.divider1 }]} />
		</View>
	);
};

const styles = StyleSheet.create({
	row: {
		flexDirection: "row",
		alignItems: "center",
		marginVertical: 10,
		paddingHorizontal: 4,
	},
	line: { flex: 1, height: 1 },
	pill: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		paddingHorizontal: 10,
		paddingVertical: 4,
		borderRadius: 999,
		minWidth: 80,
	},
	label: { fontSize: 10, fontWeight: "600", letterSpacing: 0.5 },
	countWrapper: { flexDirection: "row", alignItems: "center", marginLeft: 6 },
	dot: { width: 3, height: 3, borderRadius: 999, marginRight: 4 },
	count: { fontSize: 10, fontWeight: "600" },
});

export default SectionLabel;
