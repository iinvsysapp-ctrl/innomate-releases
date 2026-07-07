import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { rfFromPx, useResponsive } from "../../config/responsiveConvert";
import { useSelector } from "react-redux";
import BackIconSvg from "../../Analytics/SvgIcon/BackIcon";
import { FONT_FAMILY_BOLD } from "../../Application_Configuration_Modules/common_constants";
import { useTheme, elementProps } from "@packages/shared";

const BackIcon_Component = ({ navigation, title, onPress }) => {
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const styles = StyleSheet.create({
		header: {
			height: "10%",
			alignItems: "center",
			flexDirection: "row",
			position: "relative",
		},
		title: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 40 : 26),
			width: "100%",
			textAlign: "center",
			// paddingRight: wpFromPx(50),
		},
	});

	return (
		<View
          {...elementProps("back_icon_Container")} style={styles.header}>
			<TouchableOpacity
				{...elementProps("BackIcon_Button")}
				style={{
					padding: wpFromPx(22),
					flex: 1,
					position: "absolute",
					zIndex: 10,
					// top: 0,
					left: 0,
				}}
				onPress={() => (onPress ? onPress() : navigation.goBack())}
			>
				<BackIconSvg color={theme.colors.textPrimary} />
			</TouchableOpacity>
			{title && <Text style={[styles.title, { color: theme.colors.textPrimary }]}>{title}</Text>}
		</View>
	);
};

export default BackIcon_Component;
