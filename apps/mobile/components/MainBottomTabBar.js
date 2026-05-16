import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { useResponsive } from "../config/responsiveConvert";
import { PRIMARY_COLOR } from "../Application_Configuration_Modules/common_constants";
import Home_SVG from "../assets/Svg/home_svg";
import Room_SVG from "../assets/Svg/room_svg";
import Analytics_SVG from "../assets/Svg/analytics_svg";
import Settings_SVG from "../assets/Svg/settings_svg";
import { elementProps } from "@packages/shared";
const MainBottomTabBar = ({ currentTab = "Apartment" }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx } = useResponsive();
	const navigation = useNavigation();

	const tabs = [
		{
			name: "Home",
			icon: Home_SVG,
			elementId: "Tab_Home",
		},
		{
			name: "Apartment",
			icon: Room_SVG,
			elementId: "Tab_Apartment",
		},
		{
			name: "analyticsMain",
			icon: Analytics_SVG,
			elementId: "Tab_Analytics",
		},
		{
			name: "Settings",
			icon: Settings_SVG,
			elementId: "Tab_Settings",
		},
	];

	const handleTabPress = (tabName) => {
		if (tabName === "Apartment") {
			// Reset apartment stack when going back
			navigation.reset({
				index: 0,
				routes: [
					{
						name: "initalScreen",
						state: {
							routes: [{ name: "Apartment" }],
							index: 0,
						},
					},
				],
			});
		} else {
			navigation.navigate("initalScreen", { screen: tabName });
		}
	};

	return (
		<View
			style={[
				styles.container,
				{
					backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#FFFFFF",
					height: hpFromPx(100),
					paddingBottom: hpFromPx(20),
					borderTopColor: PRIMARY_COLOR,
				},
			]}
		>
			{tabs.map((tab) => {
				const isFocused = currentTab === tab.name;
				const IconComponent = tab.icon;

				return (
					<TouchableOpacity
						{...elementProps("MainBottomTabBar_Button")}
						key={tab.name}
						onPress={() => handleTabPress(tab.name)}
						style={styles.tabButton}
						activeOpacity={0.7}
					>
						<View
							{...elementProps(`${tab.elementId}_Container`)}
							style={{
								backgroundColor: isFocused ? app_theme.tabBarSelectColor : "transparent",
								borderRadius: wpFromPx(isTablet ? 60 : 55) / 2,
								alignItems: "center",
								justifyContent: "center",
								width: wpFromPx(isTablet ? 60 : 55),
								height: wpFromPx(isTablet ? 60 : 55),
								borderWidth: 3,
								borderColor: isFocused ? app_theme.tabBarBorderColor : "transparent",
							}}
						>
							<IconComponent
								{...elementProps(`${tab.elementId}_Icon`)}
								Colorvalue={isFocused ? app_theme.text : "#797979"}
							/>
						</View>
					</TouchableOpacity>
				);
			})}
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		flexDirection: "row",
		justifyContent: "space-around",
		alignItems: "center",
		shadowColor: PRIMARY_COLOR,
		shadowOffset: { width: 0, height: 0 },
		shadowOpacity: 1,
		shadowRadius: 2,
		elevation: 30,
		borderTopWidth: 0.5,
	},
	tabButton: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
	},
});

export default MainBottomTabBar;
