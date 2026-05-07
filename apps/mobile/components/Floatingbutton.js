// FloatingButton.js
import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { elementProps } from "@packages/shared";

const FloatingButton = ({ onClick }) => {
	return (
		<TouchableOpacity {...elementProps("Floatingbutton_Click_Button")} style={styles.fab} onPress={onClick}>
			<Text style={styles.text}>+</Text>
		</TouchableOpacity>
	);
};

export default FloatingButton;

const styles = StyleSheet.create({
	fab: {
		position: "absolute",
		bottom: 36,
		right: 24,
		width: 52,
		height: 52,
		borderRadius: 26,
		backgroundColor: "#C4933A",
		alignItems: "center",
		justifyContent: "center",
	},
	text: {
		color: "#FFF",
		fontSize: 28,
	},
});
