// import { View, Text, TextInput, StyleSheet } from "react-native";
// import React from "react";
// import TitleDescription from "../dialogueBox_Wrapper/titleDescription";
// import SingleButton from "../dialogueBox_Wrapper/singleButton";
// import { SECONDARY } from "../../../config/theme";
// import { useSelector } from "react-redux";
// import { elementProps } from "@packages/shared";

// const DoubleButInpTitleDesc = (props) => {
// 	const app_theme = useSelector((state) => state.ui_state.app_theme);

// 	return (
// 		<>
// 			<TitleDescription Title={props.title} Description={props.desc} />
// 			<TextInput
// 				{...elementProps("DoubleButInpTitleDesc_Input")}
// 				placeholder={props.placeholder}
// 				placeholderTextColor={app_theme?.secondaryColor || "#999"}
// 				style={{
// 					color: "#000",
// 					fontFamily: "OpenSans-Regular",
// 					width: "90%",
// 					borderBottomColor: SECONDARY,
// 					borderBottomWidth: 1,
// 					paddingVertical: 2,
// 				}}
// 				onChangeText={props.handleChange}
// 			/>
// 			<View style={{ marginTop: "5%" }}>
// 				<View style={styles.buttonGroup}>
// 					{props.but1Text !== "" ? (
// 						<SingleButton text={props.but1Text} onClick={props.cancel_dismissModal} />
// 					) : (
// 						<></>
// 					)}
// 					<SingleButton text={props.but2Text} onClick={props.submit_dismissModal} />
// 				</View>
// 			</View>
// 		</>
// 	);
// };

// const styles = StyleSheet.create({
// 	buttonGroup: {
// 		display: "flex",
// 		// backgroundColor: "yellow",
// 		width: "100%",
// 		flexDirection: "row",
// 		justifyContent: "flex-end",
// 	},
// });

// export default DoubleButInpTitleDesc;
