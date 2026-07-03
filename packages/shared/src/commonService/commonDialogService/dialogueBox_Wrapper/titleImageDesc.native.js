import { View, Text, Image, StyleSheet } from "react-native";
import { elementProps } from "../../helper";
import { useTheme, FONT_FAMILY_SEMIBOLD, FONT_FAMILY_REGULAR } from "@packages/shared";

const TitleImageDesc = (props) => {
	const { theme } = useTheme();

	const styles = StyleSheet.create({
		groupStyle: {
			width: "90%",
			marginVertical: "5%",
		},
		titleStyle: {
			color: theme.colors.textPrimary,
			fontSize: 19,
			fontWeight: "600",
			fontFamily: FONT_FAMILY_SEMIBOLD,
			marginBottom: "3%",
		},
		descriptionStyle: {
			fontSize: 16,
			color: theme.colors.textSecondary,
			fontFamily: FONT_FAMILY_REGULAR,
			marginBottom: "5%",
		},
	});
	return (
		<View {...elementProps("titleImageDesc_Container")} style={styles.groupStyle}>
			<Text style={styles.titleStyle}>{props.Title}</Text>
			<View style={{ alignItems: "center", justifyContent: "center" }}>{props.Image}</View>

			<Text style={styles.descriptionStyle}>{props.Description}</Text>
		</View>
	);
};

export default TitleImageDesc;
