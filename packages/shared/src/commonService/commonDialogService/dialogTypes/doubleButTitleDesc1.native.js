import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import TitleDescription from "../dialogueBox_Wrapper/titleDescription.native";
import { elementProps } from "../../helper";
import SingleButton from "../dialogueBox_Wrapper/singleButton.native";

const DoubleButTitleDesc1 = (props) => {
	const styles = StyleSheet.create({
		container: { justifyContent: "space-around", alignItems: "center", width: "100%" },
		buttonGroup: {
			display: "flex",
			width: "100%",
			flexDirection: "row",
			justifyContent: "space-between",
			paddingHorizontal: "4%",
			marginBottom: "4%",
		},

		buttonWrapper: {
			flex: 1,
			marginHorizontal: "1.5%",
		},
	});
	return (
		<View {...elementProps("doubleButTitleDesc1_Container")} style={styles.container}>
			<TitleDescription Title={props.title} Description={props.desc} />
			<View style={styles.buttonGroup}>
				<View style={styles.buttonWrapper}>
					<SingleButton
						text={props.but1Text}
						onClick={props.cancel_dismissModal}
						variant={props.variant === "danger" ? "outline" : "brand"}
					/>
				</View>
				<View style={styles.buttonWrapper}>
					<SingleButton
						text={props.but2Text}
						onClick={props.submit_dismissModal}
						variant={props.variant === "danger" ? "danger" : "primary"}
					/>
				</View>
			</View>
		</View>
	);
};

export default DoubleButTitleDesc1;
