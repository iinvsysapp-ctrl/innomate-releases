import React from "react";
import { View, Text, StyleSheet } from "react-native";
import NotificationComponent from "../homeScreen/NotificationComponent";
import { useSelector } from "react-redux";
import { hpFromPx, rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { ManageDeviceIcon, SettingsIcon, useTheme } from "@packages/shared";

export default function Header() {
	const userDetails = useSelector((state) => state.user_state.profileInfo);
	const { theme } = useTheme();

	return (
		<View style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<View>
				<Text style={[styles.name, { color: theme.colors.text }]}>
					{userDetails?.name || "Alex"}
				</Text>

				<Text style={[styles.sub, { color: theme.colors.textSecondary }]}>
					Welcome to your Home
				</Text>
			</View>

			<View style={styles.actions}>
				{/* Notification */}
				<View style={[styles.iconWrapper, { backgroundColor: theme.colors.primarybg }]}>
					<NotificationComponent number={3} />
				</View>

				{/* Manage Device */}
				<View style={[styles.iconWrapper, { backgroundColor: theme.colors.primarybg }]}>
					<ManageDeviceIcon />
				</View>

				{/* Settings */}
				<View style={[styles.iconWrapper, { backgroundColor: theme.colors.primarybg }]}>
					<SettingsIcon />
				</View>
			</View>
		</View>
	);
}
const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		paddingVertical: hpFromPx(16),
	},

	name: {
		fontSize: rfFromPx(28),
		fontWeight: "700",
		letterSpacing: -0.3,
	},

	sub: {
		fontSize: 11,
		marginTop: 1,
	},

	actions: {
		flexDirection: "row",
		gap: wpFromPx(10),
		alignItems: "center",
	},

	iconWrapper: {
		width: 40,
		height: 40,
		borderRadius: 20,
		justifyContent: "center",
		alignItems: "center",
	},
});
