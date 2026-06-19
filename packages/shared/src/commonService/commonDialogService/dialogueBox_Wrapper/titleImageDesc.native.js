import { View, Text, Image, StyleSheet } from "react-native";
import { elementProps } from "../../helper";
import { useTheme } from "@packages/shared";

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
			fontFamily: "ApercuPro-Medium",
			marginBottom: "3%",
		},
		descriptionStyle: {
			fontSize: 16,
			color: theme.colors.textSecondary,
			fontFamily: "ApercuPro-Regular",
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
