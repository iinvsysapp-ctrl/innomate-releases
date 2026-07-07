import { View, Text, TextInput, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import React, { useRef, useState } from "react";
import { PRIMARY, SECONDARY, FONT_FAMILY_REGULAR } from "@packages/shared";
import TitleImageDesc from "../dialogueBox_Wrapper/titleImageDesc.native";
import CheckBox from "@react-native-community/checkbox";
import { elementProps } from "../../helper";
const { width } = Dimensions.get("window");
import { useTheme } from "@packages/shared";

const DoubleButInpImgCheckIcon = (props) => {
	const { theme } = useTheme();
	const [isDisabled, setIsDisabled] = useState(false);
	const timeoutRef = useRef(null);

	const handleSubmit = () => {
		if (isDisabled) return;

		setIsDisabled(true);

		props.submit_dismissModal();

		timeoutRef.current = setTimeout(() => {
			setIsDisabled(false);
		}, 2000);
	};
	return (
		<>
			<TitleImageDesc Title={props.title} Description={props.desc} Image={props.image} />

			<TextInput
				{...elementProps("DoubleButInpImgCheckIcon_Input")}
				placeholder={props.placeholder}
				style={{
					color: theme.colors.textPrimary,
					fontFamily: FONT_FAMILY_REGULAR,
					width: "90%",
					borderBottomColor: SECONDARY,
					borderBottomWidth: 1,
					paddingVertical: 2,
				}}
				secureTextEntry={!props.isChecked}
				onChangeText={(text) => props.handleChange(text)}
				defaultValue={props.input1Value}
			/>

			<View
				style={{
					width: "95%",
					flexDirection: "row",
					alignItems: "center",
					justifyContent: "flex-start",
					marginVertical: "2%",
				}}
			>
				<CheckBox
					value={props.isChecked}
					tintColors={{
						true: PRIMARY,
						false: SECONDARY,
					}}
					onValueChange={() => props.setIsChecked(!props.isChecked)}
				/>
				<Text
					style={{
						color: theme.colors.textPrimary,
						fontFamily: FONT_FAMILY_REGULAR,
						marginLeft: "2%",
					}}
				>
					{props.checkboxText}
				</Text>
			</View>
			<View style={styles.iconGroup}>
				{props.icon}
				<Text style={{ marginLeft: "2%" }}>{props.iconText}</Text>
			</View>
			{props?.iconText1 && (
				<View style={styles.iconGroup}>
					{props.icon1}
					<Text style={{ marginLeft: "2%" }}>{props.iconText1}</Text>
				</View>
			)}
			<View
				style={{
					width: "95%",
					flexDirection: "row",
					justifyContent: "space-around",
					paddingTop: "5%",
					marginBottom: "5%",
				}}
			>
				<View>
					<TouchableOpacity
						{...elementProps("DoubleButInpImgCheckIcon_Button1")}
						onPress={props.cancel_dismissModal}
						style={{
							borderWidth: 1,
							alignItems: "center",
							backgroundColor: theme.colors.card1,
							padding: "2%",
							width: width * 0.3,
							borderRadius: 25,
							borderColor: theme.colors.primaryBrand,
						}}
					>
						<Text
							style={{
								color: theme.colors.primaryBrand,
								fontFamily: FONT_FAMILY_REGULAR,
								fontSize: 18,
								fontWeight: "normal",
								top: 2,
							}}
						>
							Cancel
						</Text>
					</TouchableOpacity>
				</View>
				<View>
					<TouchableOpacity
						{...elementProps("DoubleButInpImgCheckIcon_Submit_Button")}
						onPress={handleSubmit}
						disabled={isDisabled}
						style={{
							alignItems: "center",
							backgroundColor: theme.colors.primaryBrand,
							padding: "2%",
							borderRadius: 25,
							width: width * 0.3,
						}}
					>
						<Text
							style={{
								color: theme.colors.textButton,
								fontFamily: FONT_FAMILY_REGULAR,
								fontSize: 18,
								fontWeight: "normal",
								top: 2,
							}}
						>
							Submit
						</Text>
					</TouchableOpacity>
				</View>
			</View>
		</>
	);
};

const styles = StyleSheet.create({
	iconGroup: {
		display: "flex",
		width: "90%",
		flexDirection: "row",
		alignItems: "center",
	},
});

export default DoubleButInpImgCheckIcon;
