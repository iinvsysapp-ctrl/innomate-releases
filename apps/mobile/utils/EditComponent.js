import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { EditIcon, elementProps } from "@packages/shared";
import { rfFromPx } from "../config/responsiveConvert";

const EditComponent = () => {
	return (
		<TouchableOpacity {...elementProps("EditComponent_Button")} style={styles.editBtn}>
			<EditIcon />
			<Text style={styles.editText}>Edit</Text>
		</TouchableOpacity>
	);
};

export default EditComponent;

const styles = StyleSheet.create({
	editBtn: {
		flexDirection: "row",
		alignItems: "center",
	},
	editText: {
		marginLeft: 5,
		fontSize: rfFromPx(16),
		color: "#C4933A",
		fontWeight: "400",
	},
});
