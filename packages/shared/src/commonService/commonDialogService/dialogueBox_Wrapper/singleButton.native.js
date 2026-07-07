import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { PRIMARY } from "@innomate/theme";
import { elementProps } from "../../helper";
import { useTheme, FONT_FAMILY_REGULAR } from "@packages/shared";
import { BORDER_RADIUS } from "@innomate/theme/base/spacing";

const SingleButton = ({ text, onClick, variant = "primary" }) => {
	const { theme } = useTheme();
	const variantStyles = {
		primary: {
			background: theme.colors.primaryBrand,
			color: theme.colors.textButton,
			borderColor: "transparent",
		},
		danger: {
			background: theme.colors.red,
			color: theme.colors.textButton,
			borderColor: "transparent",
		},
		outline: {
			background: "transparent",
			color: theme.colors.textSecondary,
			borderColor: theme.colors.textSecondary,
		},
		brand: {
			background: theme.colors.card1,
			color: theme.colors.primaryBrand,
			borderColor: theme.colors.primaryBrand,
		},
	};

	const style = variantStyles[variant];

	return (
		<TouchableOpacity
			{...elementProps("SingleButton_Button")}
			onPress={onClick}
			style={[
				styles.button,
				{
					backgroundColor: style.background,
					borderColor: style.borderColor,
				},
			]}
		>
			<Text style={[styles.text, { color: style.color }]}>{text}</Text>
		</TouchableOpacity>
	);
};

const styles = StyleSheet.create({
	button: {
		borderWidth: 1,
		borderRadius: BORDER_RADIUS.md,
		width: "100%",
		height: 40,
		alignItems: "center",
		justifyContent: "center",
	},

	text: {
		fontSize: 15,
		fontFamily: FONT_FAMILY_REGULAR,
		fontWeight: "600",
		textAlign: "center",
	},
});

export default SingleButton;
