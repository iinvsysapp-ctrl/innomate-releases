import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import LottieView from "lottie-react-native";
import { elementProps } from "@packages/shared";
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
			borderRadius: 36,
			borderWidth: props.borderWidth ?? 0,
			borderColor: props.borderColor ?? PRIMARY_COLOR,
		},
		button_text: {
			fontFamily: FONT_FAMILY_BOLD,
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
						backgroundColor: props.backgroundColor ?? theme.colors.primaryBrand,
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
								{
									color: props?.isNotPrimary ? theme.colors.primaryBrand : props.color ?? "white",
								},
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
