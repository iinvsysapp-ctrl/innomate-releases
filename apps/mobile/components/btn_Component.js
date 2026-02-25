import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import LottieView from "lottie-react-native";
import { elementProps } from "../helper/elementid";
import { FONT_FAMILY_REGULAR, height, PRIMARY, PRIMARY_COLOR } from "../config/theme";
import { useResponsive } from "../config/responsiveConvert";
import withPreventDoubleClick from "../Application_Configuration_Modules/commonScreen/withPreventDoubleClick";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { useSelector } from "react-redux";
const PressableEx = withPreventDoubleClick(TouchableOpacity);
import { useTheme } from "@innomate/theme";
const ButtonComponent = (props) => {
	const isTablet = useSelector((state) => state.ui_state?.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const Icon = props?.icon ?? null;
	// const theme = props?.theme;
	const { theme } = useTheme();

	const Styles = StyleSheet.create({
		main_view: {
			height: hpFromPx(isTablet ? 62 : 55),
			width: wpFromPx(isTablet ? 460 : 380),
			alignSelf: "center",
		},
		button_view: {
			alignItems: "center",
			justifyContent: "center",
			height: "100%",
			width: "100%",
			backgroundColor: theme.colors.textSecondary,
			borderRadius: 36,
			// borderWidth: 1,
			borderColor: PRIMARY_COLOR,
		},
		button_text: {
			fontFamily: FONT_FAMILY_BOLD,
			color: "white",
			fontSize: rfFromPx(isTablet ? 22 : 16),
		},
	});

	return (
		<View style={Styles.main_view}>
			<PressableEx
				{...elementProps(`${props.buttonName}Button`)}
				disabled={props.disabled ? true : false}
				onPress={() => (props.loader ? () => {} : props.onPress())}
				style={[
					Styles.button_view,
					{
						// backgroundColor: props.disabled ? "#CCC" : props.isNotPrimary ? "white" : PRIMARY_COLOR,
						backgroundColor: theme.colors.textSecondary,
						opacity: props.loader || props.disabled ? 0.6 : 1,
					},
				]}
			>
				{props.loader ? (
					<Text {...elementProps(`${props.buttonName}Text`)} style={[Styles.button_text]}>
						{"Loading..."}
					</Text>
				) : (
					<View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
						{Icon}

						<Text
							style={[
								Styles.button_text,
								{ color: props.isNotPrimary ? theme.colors.textSecondary : "white" },
							]}
						>
							{props.buttonName}
						</Text>
					</View>
				)}
			</PressableEx>
		</View>
	);
};

export default ButtonComponent;
