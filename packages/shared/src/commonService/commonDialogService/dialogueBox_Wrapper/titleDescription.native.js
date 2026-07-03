import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { elementProps } from "../../helper";
import { useTheme, FONT_FAMILY_REGULAR, FONT_FAMILY_BOLD } from "@packages/shared";

const TitleDescription = (props) => {
	const { theme } = useTheme();
	const styles = StyleSheet.create({
		groupStyle: {
			width: "90%",
			marginVertical: "3%",
		},
		titleStyle: {
			color: theme.colors.textPrimary,
			fontSize: 19,
			fontFamily: FONT_FAMILY_BOLD,
			marginBottom: "4%",
			textAlign: "center",
		},
		descriptionStyle: {
			fontSize: 16,
			color: theme.colors.textSecondary,
			fontFamily: FONT_FAMILY_REGULAR,
			marginBottom: "4%",
		},
	});
	return (
		<View {...elementProps("titleDescription_Container")} style={styles.groupStyle}>
			<Text style={styles.titleStyle}>{props.Title}</Text>
			{props.Description && <Text style={styles.descriptionStyle}>{props.Description}</Text>}
			{props.note && (
				<Text
					style={[styles.descriptionStyle, { fontStyle: "normal", marginTop: 15, fontSize: 14 }]}
				>
					<Text style={{ fontWeight: "bold", fontSize: 14 }}>NOTE: </Text>
					{props.note}
				</Text>
			)}
		</View>
	);
};

export default TitleDescription;
