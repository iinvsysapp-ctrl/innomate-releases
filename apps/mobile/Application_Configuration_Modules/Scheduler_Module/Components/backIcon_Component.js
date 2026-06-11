import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSelector } from "react-redux";
import BackIconSvg from "../../commonAssets/svg/BackIconSVG";
import { useResponsive } from "../scheduler_component/config";
import { FONT_FAMILY_BOLD } from "../../common_constants";
import { elementProps } from "@packages/shared";

const BackIcon_Component = ({ navigation, title, onPress }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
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
          {...elementProps("backIcon_Component_Container")} style={styles.header}>
			<TouchableOpacity
				{...elementProps("BackIconComponent_Button")}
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
				<BackIconSvg />
			</TouchableOpacity>
			{title && <Text style={[styles.title, { color: app_theme.text }]}>{title}</Text>}
		</View>
	);
};

export default BackIcon_Component;
