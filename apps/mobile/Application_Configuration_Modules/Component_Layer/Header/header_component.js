import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { FONT_FAMILY_BOLD, height, width } from "../../common_constants";
import { useSelector } from "react-redux";
import BackIconSVG from "../../commonAssets/svg/BackIconSVG";
import MenuIconSVG from "../../commonAssets/svg/MenuIconSVG";
import { useResponsive } from "../../Scheduler_Module/scheduler_component/config";
import { elementProps } from "@packages/shared";

const HeaderComponent = ({
	navigation,
	showMenu,
	toggleMenu,
	title,
	popup: { schedulePopUp, isopenclose },
}) => {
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
			fontSize: title.length < 15 ? rfFromPx(isTablet ? 40 : 25) : rfFromPx(isTablet ? 24 : 15),
			color: "#000",
			// backgroundColor: "red",
			width: "100%",
			fontFamily: FONT_FAMILY_BOLD,
			textAlign: "center",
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
		<View
          {...elementProps("header_component_Container")} style={styles.header}>
			<TouchableOpacity
				{...elementProps("HeaderComponent_Button1")}
				onPress={() => {
					if (schedulePopUp) {
						return;
					}

					if (isopenclose) {
						navigation.goBack();
						navigation.goBack();
					} else {
						navigation.goBack();
					}
				}}
				style={styles.menuIcon}
			>
				<BackIconSVG color={app_theme?.mode == "dark" ? "white" : "#000"} />
			</TouchableOpacity>
			<Text
				style={[
					styles.headerTitle,
					{
						color: app_theme?.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(35, 38, 42, 1)",
					},
				]}
			>
				{title}
			</Text>
			{showMenu ? (
				<View style={[styles.menuIcon]}></View>
			) : (
				<TouchableOpacity
					{...elementProps("HeaderComponent_ToggleMenu_Button")}
					onPress={toggleMenu}
					style={{
						backgroundColor:
							app_theme?.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
						borderTopLeftRadius: 10,
						borderBottomLeftRadius: 10,
						height: "100%",
						alignItems: "center",
						justifyContent: "center",
						width: wpFromPx(isTablet ? 127 : 69),
						position: "absolute",
						right: 0,
						zIndex: 999,
					}}
				>
					<MenuIconSVG color={app_theme?.mode == "dark" ? "white" : "#000"} />
				</TouchableOpacity>
			)}
		</View>
	);
};

export default HeaderComponent;
