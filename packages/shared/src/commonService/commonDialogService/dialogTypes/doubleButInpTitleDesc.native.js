import { View, Text, TextInput, StyleSheet, Keyboard } from "react-native";
import { useRef } from "react";
import TitleDescription from "../dialogueBox_Wrapper/titleDescription.native";
import SingleButton from "../dialogueBox_Wrapper/singleButton.native";
import { SECONDARY } from "@packages/shared";
import { useSelector } from "react-redux";
import { elementProps } from "../../helper";

const DoubleButInpTitleDesc = (props) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const inputRef = useRef(null);
	const withDismiss = (handler) => () => {
		inputRef.current?.blur();
		Keyboard.dismiss();
		handler?.();
	};

	return (
		<>
			<TitleDescription Title={props.title} Description={props.desc} />
			<TextInput
				ref={inputRef}
				{...elementProps("DoubleButInpTitleDesc_Input")}
				placeholder={props.placeholder}
				placeholderTextColor={app_theme?.secondaryColor || "#999"}
				style={{
					color: "#000",
					fontFamily: "OpenSans-Regular",
					width: "90%",
					borderBottomColor: SECONDARY,
					borderBottomWidth: 1,
					paddingVertical: 2,
				}}
				onChangeText={props.handleChange}
			/>
			<View style={{ marginTop: "5%" }}>
				<View style={styles.buttonGroup}>
					{props.but1Text !== "" ? (
						<SingleButton text={props.but1Text} onClick={withDismiss(props.cancel_dismissModal)} />
					) : (
						<></>
					)}
					<SingleButton text={props.but2Text} onClick={withDismiss(props.submit_dismissModal)} />
				</View>
			</View>
		</>
	);
};

const styles = StyleSheet.create({
	buttonGroup: {
		display: "flex",
		// backgroundColor: "yellow",
		width: "100%",
		flexDirection: "row",
		justifyContent: "flex-end",
	},
});

export default DoubleButInpTitleDesc;
