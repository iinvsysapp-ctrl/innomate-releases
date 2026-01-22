import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { TouchableOpacity } from "react-native-gesture-handler";
import { width } from "../config/theme";
import { elementProps } from "../helper/elementid";

const AddCard = ({ title, Image, onPress, style }) => {
	return (
		<TouchableOpacity {...elementProps("Add_card")} onPress={onPress} style={[styles.container, style]}>
			{/* <View style={styles.imageContainer}>
				<Image />
			</View>
			<Text style={styles.text}>{title}</Text> */}
		</TouchableOpacity>
	);
};

export default AddCard;

const styles = StyleSheet.create({
	container: {
		width: "100%",
		height: "100%",
		// backgroundColor: "yellow",
	},

	textbox: {
		flex: 1,
		backgroundColor: "yellow",
		justifyContent: "center",
		alignItems: "flex-start",
	},
	row: {
		// backgroundColor: "violet",
		flex: 3,
		flexDirection: "row",
	},
	eachCard: {
		width: width * 0.2,
		marginHorizontal: width * 0.02,
	},
});
