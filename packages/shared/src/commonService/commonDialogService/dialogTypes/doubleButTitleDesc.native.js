import { View, Text, StyleSheet } from "react-native";
import React from "react";
import TitleDescription from "../dialogueBox_Wrapper/titleDescription.native";
import SingleButton from "../dialogueBox_Wrapper/singleButton.native";
import { useTheme } from "@packages/shared";

const DoubleButTitleDesc = (props) => {
	const { theme } = useTheme();

	const styles = StyleSheet.create({
		container: {
			width: "100%",
			alignItems: "center",
			paddingTop: "3%",
			paddingBottom: "5%",
		},
		buttonGroup: {
			display: "flex",
			width: "100%",
			flexDirection: "row",
			justifyContent: "space-between",
			paddingHorizontal: "4%",
		},
		iconGroup: {
			display: "flex",
			width: "90%",
			flexDirection: "row",
			alignItems: "center",
		},
		iconWrapper: {
			width: "100%",
			alignItems: "center",
			justifyContent: "center",
			marginVertical: "2%",
		},
		iconBackground: {
			width: 56,
			height: 56,
			borderRadius: 28,
			backgroundColor: props.iconBgColor,
			alignItems: "center",
			justifyContent: "center",
		},
		buttonWrapper: {
			flex: 1,
			marginHorizontal: "1.5%",
		},
	});
	return (
		<>
			<View style={styles.container}>
				{props.icon && (
					<View style={styles.iconWrapper}>
						<View style={styles.iconBackground}>
							{typeof props.icon === "function" ? props.icon() : props.icon}
						</View>
					</View>
				)}
				<TitleDescription Title={props.title} Description={props.desc} note={props.note} />

				<View style={[styles.buttonGroup, !props.but1Text && { justifyContent: "center" }]}>
					{props.but1Text && (
						<View style={styles.buttonWrapper}>
							<SingleButton
								text={props.but1Text}
								onClick={props.cancel_dismissModal}
								variant={props.variant === "danger" ? "outline" : "brand"}
							/>
						</View>
					)}
					<View style={styles.buttonWrapper}>
						<SingleButton
							text={props.but2Text}
							onClick={props.submit_dismissModal}
							variant={props.variant === "danger" ? "danger" : "primary"}
						/>
					</View>
				</View>
			</View>
		</>
	);
};

export default DoubleButTitleDesc;
