import { useTheme, elementProps } from "@packages/shared";
import { StyleSheet, View, Text } from "react-native";
import { rfFromPx } from "../../config/responsiveConvert";

const StatCard = ({ icon, label, value }) => {
	const { theme } = useTheme();

	return (
		<View
          {...elementProps("StatCard_Container")} style={[styles.card, { backgroundColor: theme.colors.card2 }]}>
			{/* LEFT: Icon circle */}
			<View
				style={[
					styles.iconCircle,
					{ backgroundColor: theme.colors.primaryBrand + "20" }, // light tint
				]}
			>
				{icon}
			</View>

			{/* RIGHT: Label + Value */}
			<View style={styles.textContainer}>
				<Text style={[styles.label, { color: theme.colors.textSecondary }]}>{label}</Text>
				<Text style={[styles.value, { color: theme.colors.text }]}>{value ?? 0}</Text>
			</View>
		</View>
	);
};

export default StatCard;

const styles = StyleSheet.create({
	card: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 28,
		padding: 25,
		gap: 12,
		flex: 1,
	},

	iconCircle: {
		width: 40,
		height: 40,
		borderRadius: 20,
		alignItems: "center",
		justifyContent: "center",
	},

	textContainer: {
		flex: 1,
		justifyContent: "center",
	},

	label: {
		fontSize: rfFromPx(14),
		fontWeight: "600",
		marginBottom: 2,
	},

	value: {
		fontSize: rfFromPx(20),
		fontWeight: "600",
	},
});
