import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import TitleDescription from "../dialogueBox_Wrapper/titleDescription.native";
import { elementProps } from "../../helper";
import { useTheme, FONT_FAMILY_REGULAR } from "@packages/shared";
import { BORDER_RADIUS } from "@innomate/theme/base/spacing";

const SingleButTitleDesc = (props) => {
	const { theme } = useTheme();
	return (
		<>
			<TitleDescription Title={props.title} Description={props.desc} />

			<View style={styles.iconGroup}>
				{props.icon}
				<Text style={{ marginLeft: "2%", color: theme.colors.textPrimary }}>{props.iconText}</Text>
			</View>
			<View
				style={{
					width: "95%",
					flexDirection: "row",
					justifyContent: "center",
					alignItems: "center",
					paddingTop: "5%",
					marginBottom: "5%",
				}}
			>
				<TouchableOpacity
					{...elementProps("SingleButIconTitleDesc_Button")}
					onPress={props.submit_dismissModal}
					style={{
						alignItems: "center",
						justifyContent: "center",
						backgroundColor: theme.colors.primaryBrand,
						padding: "2%",

						width: 130,
						borderRadius: 25,
					}}
				>
					<Text
						style={{
							color: theme.colors.textButton,
							backgroundColor: theme.colors.primaryBrand,
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: 18,
							fontWeight: "normal",
							textAlign: "center",
						}}
					>
						Cancel
					</Text>
				</TouchableOpacity>
			</View>
		</>
	);
};

const styles = StyleSheet.create({
	iconGroup: {
		paddingHorizontal: "2%",
		display: "flex",
		width: "100%",
		flexDirection: "row",
		alignItems: "center",
	},
});

export default SingleButTitleDesc;
