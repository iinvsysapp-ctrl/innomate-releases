import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_BOLD, height, width } from "../config/theme";
import Icon from "react-native-vector-icons/Ionicons";
import { useSelector } from "react-redux";
import MenuIconSVG from "../assets/Svg/MenuIconSVG";
import BackIconSvg from "../Application_Configuration_Modules/commonAssets/svg/BackIconSVG";
import { useResponsive } from "../config/responsiveConvert";
import { elementProps } from "../helper/elementid";

const HeaderComponent = ({ navigation, showMenu, toggleMenu, title = "", onPressTrigger }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const styles = StyleSheet.create({
		header: {
			marginTop: hpFromPx(15),
			marginBottom: hpFromPx(20),
			width: "100%",
			height: hpFromPx(isTablet ? 70 : 50),
			flexDirection: "row",
			// justifyContent: "space-between",
			alignItems: "center",
			// backgroundColor: "red",
		},
		headerTitle: {
			// textTransform: "capitalize",
			fontSize: title.length <= 15 ? rfFromPx(isTablet ? 40 : 25) : rfFromPx(isTablet ? 30 : 16),
			color: "#000",
			// backgroundColor: "red",
			width: "100%",
			fontFamily: FONT_FAMILY_BOLD,
			textAlign: "center",
			// textShadowColor: "rgba(0, 0, 0, 0.24)",
			// textShadowOffset: { width: 0, height: 2 },
			// textShadowRadius: 4,
		},
		menuIcon: {
			//   width: width / 6,
			height: "100%",
			alignItems: "center",
			justifyContent: "center",
			paddingLeft: isTablet ? 20 : 20,
			position: "absolute",
			left: 0,
			zIndex: 999,
		},
	});
	return (
		<View {...elementProps("Header_Container_")} style={styles.header}>
			<TouchableOpacity
				{...elementProps("Header_Back_Button")}
				onPress={() => {
					navigation.goBack();
					if (onPressTrigger) {
						onPressTrigger();
					}
				}}
				style={styles.menuIcon}
			>
				<BackIconSvg
					{...elementProps("Header_BackIcon")}
					color={app_theme.mode == "dark" ? "white" : "#000"}
				/>
				{/* <Icon
     name="chevron-back"
     size={24}
     color={app_theme.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(35, 38, 42, 1)"}
    /> */}
			</TouchableOpacity>
			<Text
				{...elementProps("Header_Title")}
				style={[
					styles.headerTitle,
					{
						color: app_theme.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(35, 38, 42, 1)",
					},
				]}
			>
				{title}
			</Text>
			{showMenu ? (
				<View {...elementProps("Header_MenuPlaceholder")} style={[styles.menuIcon]}></View>
			) : (
				<TouchableOpacity
					{...elementProps("Header_MenuButton")}
					onPress={toggleMenu}
					style={{
						backgroundColor:
							app_theme.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
						borderTopLeftRadius: 10,
						borderBottomLeftRadius: 10,
						height: "100%",
						alignItems: "center",
						justifyContent: "center",
						width: wpFromPx(isTablet ? 127 : 70),
						position: "absolute",
						right: 0,
						zIndex: 999,
					}}
				>
					<MenuIconSVG
						{...elementProps("Header_MenuIcon")}
						color={app_theme.mode == "dark" ? "white" : "#000"}
					/>
					{/* <Icon name="list-outline" size={24} color={app_theme.mode == "dark" ? "white" : "#000"} /> */}
				</TouchableOpacity>
			)}
		</View>
	);
};

export default HeaderComponent;
