import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { spacing, radius, shadow } from "./Theme";
import { elementProps } from "@packages/shared";

const avatarColors = ["#C8922A", "#16A34A", "#DC2626", "#7C3AED"];
const initials = ["A", "B", "C", "D"];

export default function UsersSection() {
	return (
		<View
          {...elementProps("UserSection_Container")} style={styles.card}>
			<View style={styles.row}>
				<Text style={styles.label}>Users</Text>
				<View style={styles.avatarRow}>
					{initials.map((letter, i) => (
						<View
							key={i}
							style={[
								styles.avatar,
								{ backgroundColor: avatarColors[i], marginLeft: i > 0 ? -8 : 0 },
							]}
						>
							<Text style={styles.avatarText}>{letter}</Text>
						</View>
					))}
					<View style={styles.countBadge}>
						<Text style={styles.countText}>6 Users</Text>
					</View>
				</View>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	card: {
		marginHorizontal: spacing.lg,
		marginBottom: spacing.md,
		borderRadius: radius.lg,
		padding: spacing.md,
		borderWidth: 1,
		...shadow.card,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	label: {
		fontSize: 13,
		fontWeight: "600",
	},
	avatarRow: {
		flexDirection: "row",
		alignItems: "center",
	},
	avatar: {
		width: 28,
		height: 28,
		borderRadius: 14,
		justifyContent: "center",
		alignItems: "center",
		borderWidth: 2,
	},
	avatarText: {
		fontSize: 11,
		fontWeight: "700",
	},
	countBadge: {
		marginLeft: spacing.sm,
		paddingHorizontal: spacing.sm,
		paddingVertical: 3,
		borderRadius: radius.sm,
	},
	countText: {
		fontSize: 11,
		fontWeight: "600",
	},
});
