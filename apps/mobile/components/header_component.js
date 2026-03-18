import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_BOLD, height, width } from "../config/theme";
import Icon from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import MenuIconSVG from "../assets/Svg/MenuIconSVG";
import BackIconSvg from "../Application_Configuration_Modules/commonAssets/svg/BackIconSVG";
import { hpFromPx, rfFromPx, useResponsive } from "../config/responsiveConvert";
import { elementProps } from "../helper/elementid";
import { ArrowIcon } from "@packages/shared";

const HeaderComponent = ({
	navigation,
	menuAvailable = true,
	showMenu,
	toggleMenu,
	title = "",
	Component = null,
	onPressTrigger,
}) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const styles = StyleSheet.create({
		header: {
			width: "90%",
			height: 50,
			justifyContent: "center",
			alignSelf: "center",
		},
		title: {
			fontSize: rfFromPx(24),
			fontWeight: "600",
			textAlign: "center",
		},
		left: {
			position: "absolute",
			left: 0,
			height: "100%",
			justifyContent: "center",
			// paddingHorizontal: 10,
		},
		right: {
			position: "absolute",
			right: 0,
			height: "100%",
			justifyContent: "center",
			paddingHorizontal: 10,
		},
		side: {
			// width: 50,
			alignItems: "center",
			justifyContent: "center",
		},
		center: {
			flex: 1,
			alignItems: "center",
			justifyContent: "center",
		},

		headerTitle: {
			fontSize: title.length <= 15 ? rfFromPx(isTablet ? 40 : 25) : rfFromPx(isTablet ? 30 : 16),
			fontFamily: FONT_FAMILY_BOLD,
			textAlign: "center",
		},
	});
	return (
		<View style={styles.header}>
			{/* LEFT */}
			<TouchableOpacity
				onPress={() => {
					navigation.goBack();
					onPressTrigger && onPressTrigger();
				}}
				style={styles.left}
			>
				<ArrowIcon />
			</TouchableOpacity>

			{/* CENTER */}
			<View style={styles.center}>
				<Text
					numberOfLines={1}
					style={[
						styles.title,
						{
							color: app_theme.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(35, 38, 42, 1)",
						},
					]}
				>
					{title}
				</Text>
			</View>

			{/* RIGHT */}
			<View style={styles.right}>
				{menuAvailable && !showMenu && (
					<TouchableOpacity onPress={toggleMenu}>
						<MenuIconSVG color={app_theme.mode == "dark" ? "white" : "#000"} />
					</TouchableOpacity>
				)}
				{Component ? <Component /> : <></>}
			</View>
		</View>
	);
};

export default HeaderComponent;
