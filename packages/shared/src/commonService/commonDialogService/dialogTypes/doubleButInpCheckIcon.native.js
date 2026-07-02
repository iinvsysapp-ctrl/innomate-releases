import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { PRIMARY, SECONDARY, FONT_FAMILY_REGULAR } from "@packages/shared";
import TitleDescription from "../dialogueBox_Wrapper/titleDescription.native";
import CheckBox from "@react-native-community/checkbox";
import { elementProps } from "../../helper";
import { useTheme } from "@packages/shared";

const DoubleButInpCheckIcon = (props) => {
	const { theme } = useTheme();
	return (
		<>
			<TitleDescription Title={props.title} Description={props.desc} />
			{props.extraTag === true && (
				<TextInput
					{...elementProps("DoubleButInpCheckIcon_Input1")}
					placeholder={props.placeholder}
					style={{
						color: theme.colors.textPrimary,
						fontFamily: FONT_FAMILY_REGULAR,
						width: "90%",
						borderBottomColor: SECONDARY,
						borderBottomWidth: 1,
						paddingVertical: 2,
					}}
					onChangeText={(text) => props.handleChange(text)}
					defaultValue={props.input1Value}
				/>
			)}

			<TextInput
				{...elementProps("DoubleButInpCheckIcon_Input2")}
				placeholderTextColor={theme.colors.textSecondary}
				placeholder={props.input2Plac}
				style={{
					color: theme.colors.textPrimary,
					fontFamily: FONT_FAMILY_REGULAR,
					width: "90%",
					borderBottomColor: SECONDARY,
					borderBottomWidth: 1,
					paddingVertical: 2,
				}}
				secureTextEntry={!props.isChecked}
				onChangeText={(text) => {
					props.input2Func(text);
				}}
				defaultValue={props.input2Value}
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
						true: theme.colors.primaryBrand,
						false: theme.colors.avatarActive,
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
			<View
				style={{
					paddingBottom: "4%",
					width: "90%",
				}}
			>
				<Text
					style={{
						color: theme.colors.textPrimary,
						fontFamily: FONT_FAMILY_REGULAR,
						fontSize: 13,
						textAlign: "left",
						fontFamily: FONT_FAMILY_REGULAR,
					}}
				>
					<Text style={{ color: theme.colors.primaryBrand }}>{props.icon}</Text> {props.iconText}
				</Text>
			</View>
			{props?.iconText1 && (
				<View
					style={{
						width: "90%",
					}}
				>
					<Text
						style={{
							color: theme.colors.textPrimary,
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: 13,
							textAlign: "left",
							fontFamily: FONT_FAMILY_REGULAR,
						}}
					>
						<Text style={{ color: theme.colors.primaryBrand }}>{props.icon}</Text> {props.iconText}
					</Text>
				</View>
			)}
			<View
				style={{
					width: "100%",
					flexDirection: "row",
					justifyContent: "center",
					alignItems: "center",
					gap: 20,
					paddingTop: "5%",
					marginBottom: "5%",
				}}
			>
				<View>
					<TouchableOpacity
						{...elementProps("DoubleButInpCheckIcon_Button1")}
						onPress={props.cancel_dismissModal}
						style={{
							borderWidth: 1,
							alignItems: "center",
							justifyContent: "center",
							backgroundColor: theme.colors.card1,
							padding: "2%",
							borderColor: theme.colors.primaryBrand,
							width: 110,
							borderRadius: 25,
						}}
					>
						<Text
							style={{
								color: theme.colors.primaryBrand,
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
				<View>
					<TouchableOpacity
						{...elementProps("DoubleButInpCheckIcon_Button2")}
						onPress={props.submit_dismissModal}
						style={{
							alignItems: "center",
							justifyContent: "center",
							backgroundColor: theme.colors.primaryBrand,
							padding: "2%",
							borderRadius: 25,
							width: 110,
						}}
					>
						<Text
							style={{
								color: theme.colors.textButton,
								fontFamily: FONT_FAMILY_REGULAR,
								fontSize: 18,
								fontWeight: "normal",
								textAlign: "center",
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

export default DoubleButInpCheckIcon;
