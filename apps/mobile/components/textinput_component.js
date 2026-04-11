import { StyleSheet, Text, View, TextInput, TouchableOpacity } from "react-native";
import { useState } from "react";
import { useResponsive } from "../config/responsiveConvert";
import Pass_View_SVG from "../assets/Svg/pass_view_svg";
import Pass_Hide_SVG from "../assets/Svg/pass_hide_svg";
import { FONT_FAMILY_REGULAR } from "../config/theme";
import { useSelector } from "react-redux";
import { elementProps } from "../helper/elementid";
import { useTheme } from "@packages/shared";

const TextInputComponent = ({
	inputField,
	handleChange,
	handleBlur,
	values,
	errors,
	touched,
	isEditable = true,
	style,
}) => {
	const [passVisibility, setPassVisibility] = useState({});

	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { theme } = useTheme();

	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

	const togglePasswordVisibility = (fieldName) => {
		setPassVisibility((prevState) => ({
			...prevState,
			[fieldName]: !prevState[fieldName],
		}));
	};

	const Styles = StyleSheet.create({
		main_view: {},
		input_view: {
			alignItems: "center",
			justifyContent: "center",
			marginBottom: hpFromPx(18),
		},
		label: {
			fontSize: rfFromPx(16),
			fontFamily: FONT_FAMILY_REGULAR,
			alignSelf: "flex-start",
			marginBottom: hpFromPx(14),
		},
		input: {
			width: "100%",
			backgroundColor: "#DDDDDD",
			borderRadius: 10,
		},
		inputView: {
			flexDirection: "row",
			alignItems: "center",
		},
		textInput: {
			width: "70%",
			// color: "#797979",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 16),
			// fontWeight: "400",
			height: hpFromPx(isTablet ? 70 : 55),
		},
		errorView: {
			width: "100%",
			justifyContent: "flex-start",
			// backgroundColor: "blue",
			marginTop: hpFromPx(8),
		},
		errorText: {
			color: "#FF3B30",
			fontSize: rfFromPx(isTablet ? 14 : 12),
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});

	return (
		<View style={Styles.main_view}>
			{inputField.map((item, index) => (
				<View key={index} style={Styles.input_view}>
					{/* Label */}
					{item.label && (
						<Text style={[Styles.label, { color: theme.colors.textPrimary }]}>{item.label}</Text>
					)}
					<View
						style={[
							Styles.input,
							{
								borderRadius: theme.buttons.inputsField.radius,
								backgroundColor: theme.colors.card1,
								color: theme.colors.textPrimary,
								...style,
							},
							errors[item?.name] && touched[item?.name] && { borderWidth: 1, borderColor: "#FF3B30" },
						]}
					>
						<View style={Styles.inputView}>
							{item?.icon && (
								<View
									style={{
										width: wpFromPx(isTablet ? 100 : 50),
										alignItems: "center",
									}}
								>
									{item.icon}
								</View>
							)}
							<TextInput
								{...elementProps(`${item.name}Input`)}
								placeholderTextColor={theme.colors.textSecondary}
								autoComplete="off"
								placeholder={`${item.placeholder}`}
								// default to secure (encrypted) when passVisibility for this field is falsy
								secureTextEntry={item.password ? !passVisibility[item.name] : false}
								onChangeText={handleChange(item.name)}
								onBlur={handleBlur(item.name)}
								value={values[item.name]}
								editable={isEditable}
								maxLength={item.placeholder == "Username" ? 15 : 30}
								style={[
									Styles.textInput,
									{
										color: theme.colors.textPrimary,
										paddingLeft: !item?.icon ? wpFromPx(20) : wpFromPx(0),
									},
								]}
							/>
							{item.password && (
								<TouchableOpacity
									{...elementProps(`${item.name}PasswordToggle`)}
									style={{ position: "absolute", right: 21 }}
									onPress={() => togglePasswordVisibility(item.name)}
								>
									{/* show closed/hidden icon when secure (encrypted) */}
									{!passVisibility[item.name] ? (
										<Pass_Hide_SVG color={theme.colors.textSecondary} />
									) : (
										<Pass_View_SVG color={theme.colors.textSecondary} />
									)}
								</TouchableOpacity>
							)}
						</View>
					</View>

					{errors[item.name] && touched[item.name] && (
						<View style={Styles.errorView}>
							<Text style={Styles.errorText}>{errors[item.name]}</Text>
						</View>
					)}
				</View>
			))}
		</View>
	);
};

export default TextInputComponent;
