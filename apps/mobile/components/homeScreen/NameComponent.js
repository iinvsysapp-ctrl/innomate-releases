import React, { useCallback, useEffect } from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { AuthContext } from "../../Store/context";
import { useFocusEffect } from "@react-navigation/native";
import { SUB_URL } from "../../constants";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { profileInfoAction } from "../../Redux_Architecture/actions";
import { useResponsive } from "../../config/responsiveConvert";
import {
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
} from "../../Application_Configuration_Modules/common_constants";
import { elementProps } from "../../helper/elementid";
import Globalstrings from "../../Application_Configuration_Modules/Localisation/Localisation";

const capitalizeFirstLetter = (str) => {
	if (!str) return "";
	return str.charAt(0).toUpperCase() + str.slice(1);
};
const NameComponent = () => {
	const reducerDispatch = useDispatch();
	const { isTablet } = useSelector((state) => state.SystemInfo);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const THEME = useSelector((state) => state.App_Theme.app_theme);
	const { profileInfo } = useSelector((state) => state.Profile_Info);

	const getProfileApi = async () => {
		var payload = {
			url: SUB_URL.PROFILE,
		};

		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			var tempProfileData = response?.data?.user;
			var appThemeCheck = await AsyncStorage.getItem("appTheme");
			if (appThemeCheck) {
				// var theme = await themeUpdateFunc(appThemeCheck);
				tempProfileData.app_theme = appThemeCheck;
			}

			reducerDispatch(profileInfoAction(tempProfileData));
		}
	};

	useFocusEffect(
		useCallback(() => {
			// if (!profileInfo || Object.keys(profileInfo).length === 0) {
			getProfileApi();
			// }
		}, [])
	);

	const styles = StyleSheet.create({
		container: {
			// justifyContent: "center",
			// alignItems: "center",
			// width: "100%",
			// height: "100%",
			// backgroundColor: "yellow",
		},

		nameText: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 40 : 28),
			textAlign: "left",
		},
		welcomeText: {
			width: "100%",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 16 : 12),
			fontWeight: "400",
			paddingTop: hpFromPx(5),
			// backgroundColor: "green",
		},
	});
	return (
		<View {...elementProps("User_Name_container")} style={styles.container}>
			<Text
				{...elementProps("User_Name_Text")}
				style={[styles.nameText, { color: THEME.themeAutoIconSelectedColor }]}
			>
				{profileInfo?.username ? capitalizeFirstLetter(profileInfo?.username) : "User Name"}
			</Text>

			<Text
				{...elementProps("WelcomeToYourSmartHomeText")}
				style={[styles.welcomeText, { color: THEME.themeAutoIconUnSelectedColor }]}
			>
				Welcome to your {Globalstrings.Home}
			</Text>
		</View>
	);
};

export default NameComponent;
