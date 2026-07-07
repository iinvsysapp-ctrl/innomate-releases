import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { spacing, radius, shadow } from "./Theme";
import { wpFromPx } from "../../config/responsiveConvert";
import { elementProps } from "@packages/shared";

export default function SharedHierarchy() {
	const [expanded, setExpanded] = useState(false);

	return (
		<View
          {...elementProps("SharedHierarchy_Container")} style={styles.section}>
			<Text style={styles.sectionTitle}>Shared Hierarchy</Text>
			<TouchableOpacity
				{...elementProps("SharedHierarchy_Button")}
				style={styles.card}
				onPress={() => setExpanded(!expanded)}
				activeOpacity={0.8}
			>
				<View style={styles.row}>
					<View style={styles.avatar}>
						<Text style={styles.avatarText}>AB</Text>
					</View>
					<View style={styles.info}>
						<Text style={styles.name}>ABCD Hierarchy List</Text>
						<Text style={styles.sub}>Alex Liu · Super User</Text>
					</View>
					<Text style={styles.chevron}>{expanded ? "▲" : "▼"}</Text>
				</View>
			</TouchableOpacity>
		</View>
	);
}

const styles = StyleSheet.create({
	section: {
		marginHorizontal: spacing.lg,
		marginBottom: spacing.md,
	},
	sectionTitle: {
		fontSize: 13,
		fontWeight: "700",
		// marginBottom: spacing.sm,
	},
	card: {
		borderRadius: wpFromPx(20),
		padding: spacing.md,
		borderWidth: 1,
		...shadow.card,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
	},
	avatar: {
		width: 40,
		height: 40,
		borderRadius: 20,
		justifyContent: "center",
		alignItems: "center",
		borderWidth: 1.5,
	},
	avatarText: {
		fontSize: 13,
		fontWeight: "700",
	},
	info: {
		flex: 1,
		marginLeft: spacing.md,
	},
	name: {
		fontSize: 13,
		fontWeight: "600",
	},
	sub: {
		fontSize: 11,
		marginTop: 2,
	},
	chevron: {
		fontSize: 10,
	},
});
