import { View, Text, TextInput, StyleSheet } from "react-native";
import SingleButton from "../dialogueBox_Wrapper/singleButton.native";
import { elementProps } from "../../helper";
import { useTheme, FONT_FAMILY_REGULAR, FONT_FAMILY_SEMIBOLD, FONT_FAMILY_BOLD } from "@packages/shared";

const DoubleButInpTitleDesc = (props) => {
	const { theme } = useTheme();
	const styles = StyleSheet.create({
		container: {
			width: "100%",
		},

		title: {
			color: theme.colors.textPrimary,
			fontSize: 19,
			fontFamily: FONT_FAMILY_BOLD,
			marginBottom: "4%",
			textAlign: "left",
			paddingHorizontal: 22,
			paddingTop: 12,
		},

		illusWrap: {
			marginHorizontal: 22,
			marginBottom: 10,
			borderRadius: 20,
			backgroundColor: theme.colors.primaryLight,
			alignItems: "center",
			overflow: "hidden",
		},

		fieldWrap: {
			paddingHorizontal: 22,
			fontSize: 16,
			color: theme.colors.textSecondary,
			fontFamily: FONT_FAMILY_REGULAR,
			marginBottom: "4%",
		},
		fieldLabel: {
			fontSize: 12,
			fontWeight: "500",
			fontFamily: FONT_FAMILY_SEMIBOLD,
			marginBottom: 7,
		},

		input: {
			width: "100%",
			borderWidth: 1.5,
			borderRadius: 14,
			paddingVertical: 13,
			paddingHorizontal: 14,
			fontSize: 14,
			fontFamily: FONT_FAMILY_REGULAR,
			height: 50,
		},

		hint: {
			fontSize: 11,
			marginTop: 6,
			lineHeight: 16,
			fontFamily: FONT_FAMILY_REGULAR,
		},

		buttonGroup: {
			flexDirection: "row",
			justifyContent: "space-between",
			paddingHorizontal: "5%",
			paddingVertical: "2%",
		},
		buttonWrapper: {
			flex: 1,
			marginHorizontal: "1.5%",
		},
	});
	return (
		<View style={styles.container}>
			{/* Title — left aligned, no TitleDescription wrapper */}
			<Text style={[styles.title, { color: theme.colors.textPrimary }]}>{props.title}</Text>

			{/* Illustration banner */}
			{props.illustration && (
				<View style={styles.illusWrap}>
					{typeof props.illustration === "function" ? props.illustration() : props.illustration}
				</View>
			)}

			<View style={styles.fieldWrap}>
				{props.desc ? (
					<Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>
						{props.desc}
					</Text>
				) : null}

				{/* Bordered box input */}
				<TextInput
					{...elementProps("DoubleButInpTitleDesc_Input")}
					placeholder={props.placeholder}
					placeholderTextColor={theme.colors.textSecondary}
					style={[
						styles.input,
						{
							color: theme.colors.textPrimary,
							borderColor: theme.colors.primaryBrand,
							backgroundColor: theme.colors.card1,
						},
					]}
					onChangeText={props.handleChange}
					value={props.input2Value}
				/>

				{/* Hint text below input */}
				{props.hint ? (
					<Text style={[styles.hint, { color: theme.colors.textSecondary }]}>{props.hint}</Text>
				) : null}
			</View>

			{/* Buttons */}
			<View style={[styles.buttonGroup, !props.but1Text && { justifyContent: "center" }]}>
				{props.but1Text ? (
					<View style={styles.buttonWrapper}>
						<SingleButton
							text={props.but1Text}
							onClick={props.cancel_dismissModal}
							variant={props.variant === "danger" ? "outline" : "brand"}
						/>
					</View>
				) : null}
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

export default DoubleButInpTitleDesc;
