import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { height, FONT_FAMILY_REGULAR } from "../config/theme";
import { useSelector } from "react-redux";
import { elementProps } from "@packages/shared";
const HeirarchyoneCard = ({ title, Image, onPress, isSelected, style }) => {
	const THEME = useSelector((state) => state.ui_state.app_theme);

	return (
		<TouchableOpacity
			{...elementProps("HeirarchyoneCard_button")}
			onPress={onPress}
			style={[styles.container, style]}
		>
			<View
				{...elementProps("HeirarchyoneCard_ImageContainer")}
				style={[
					styles.imageContainer,
					{
						backgroundColor: THEME.profileBoxColor,
						borderColor: isSelected ? "rgba(203, 175, 135, 1)" : "transparent",
					},
				]}
			>
				<Image {...elementProps("HeirarchyoneCard_Image")} />
			</View>
			<Text
				{...elementProps("HeirarchyoneCard_Title")}
				style={[styles.text, { color: THEME.themeAutoIconUnSelectedColor }]}
			>
				{title}
			</Text>
		</TouchableOpacity>
	);
};

export default HeirarchyoneCard;

const styles = StyleSheet.create({
	container: {
		height: "100%",
		width: "100%",
		alignItems: "center",
		justifyContent: "center",
	},
	imageContainer: {
		borderWidth: 0.5,
		alignItems: "center",
		width: "100%",
		borderRadius: 12,
		justifyContent: "center",
		aspectRatio: 1,
	},
	text: {
		fontFamily: FONT_FAMILY_REGULAR,
		fontWeight: "400",
		fontSize: 12,
		marginTop: height * 0.01,
	},
});
