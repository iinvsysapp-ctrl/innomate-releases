import React, { useCallback, useRef, useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity, Image, Appearance } from "react-native";

import { useDispatch, useSelector } from "react-redux";
import { darkTheme, FONT_FAMILY_BOLD, lightTheme, TITLE_FONT_SIZE } from "../config/theme";
import { useResponsive } from "../config/responsiveConvert";
import RightArrowSvg from "./RightArrowSvg";
import ThemeComponent from "./ThemeComponent";
import MenuItemList from "./MenuItem";
import ShareIconSvg from "./MenuItemsSvg/ShareIconSvg";
import HelpIconSvg from "./MenuItemsSvg/HelpIconSvg";
import LogoutIconSvg from "./MenuItemsSvg/LogoutIconSvg";
import Alert from "./Components/Alert";
import { SUB_URL } from "../constants";
import {
	APP_CONFIG,
	APP_CONFIG_BOOTSTRAP_GLOBAL_KEY,
	APP_CONFIG_DATA_KEY,
	storage,
	uploadFilesApi,
	setAppTheme,
	elementProps,
	clearShareScreen,
	removeUserToken,
	setProfileInfo,
	clearProfileInfo,
	setIsOnboarding,
	apiService,
	NetworkErrorScreen,
	useNetworkFetch,
} from "@packages/shared";
import { AuthContext } from "../Store/context";
import { getFirstLetter } from "./Config/Config";
import AsyncStorage from "@react-native-async-storage/async-storage";
import HierarchyIcon from "./ProfileSvg/HierarchyIconSvg";
import ShareIconSVG from "../assets/Svg/share_svg";
import { CONSOLE } from "../Application_Configuration_Modules/api/base_url";
import BackIcon_Component from "../UserControl_Management/components/back_icon";

import DeviceInfo from "react-native-device-info";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import Router_SVG from "./Router_Svg";
import { removeAsyncStorage } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";

import { useFocusEffect } from "@react-navigation/native";
import { useTheme } from "@innomate/theme";
import { ScrollView } from "react-native-gesture-handler";
import { USERID } from "@repo/auth";
import { TAB_BAR_HEIGHT } from "../Application_Configuration_Modules/common_constants";
import HeaderComponent from "../components/header_component";

const capitalizeFirstLetter = (str) => {
	if (!str) return "";
	return str.charAt(0).toUpperCase() + str.slice(1);
};
const Setting_Screen = ({ navigation }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { signOut, userDetailUpdate } = React.useContext(AuthContext);
	// const { loginState, signOut, userDetailUpdate, languageUpdate } =
	//  React.useContext(AuthContext);
	const reducerDispatch = useDispatch();
	const [showAlert, setShowAlert] = useState(false);
	const [themePreference, setThemePreference] = useState("auto");
	const { theme, mode, setMode } = useTheme();
	const firstFocus = useRef(true);

	const normalizeThemePreference = (value) => {
		if (value == "light" || value == "dark" || value == "auto") return value;
		return "auto";
	};

	const preferenceToProfileCode = (value) =>
		value == "light" ? "1" : value == "dark" ? "2" : "3";

	const baseMenuItems_Prod = [
		{
			key: "hierarchy",
			label: "Hierarchy",
			icon: <HierarchyIcon />,
			showArrow: true,
		},
		{
			key: "QRScanner",
			label: "Scan to Pair",
			icon: <ShareIconSvg />,
			showArrow: true,
		},
		{
			key: "helpSupport",
			label: "Help",
			icon: <HelpIconSvg />,
			showArrow: true,
		},

		{
			key: "routerList",
			label: "Router Configuration",
			icon: <Router_SVG />,
			showArrow: true,
		},

		{
			key: "logout",
			label: "Logout",
			icon: <LogoutIconSvg />,
			showArrow: false,
		},
	];

	const baseMenuItems_Dev = [
		{
			key: "hierarchy",
			label: "Hierarchy",
			icon: <HierarchyIcon />,
			showArrow: true,
		},
		{
			key: "QRScanner",
			label: "Scan to Pair",
			icon: <ShareIconSvg />,
			showArrow: true,
		},
		{
			key: "helpSupport",
			label: "Help",
			icon: <HelpIconSvg />,
			showArrow: true,
		},

		{
			key: "routerList",
			label: "Router Configuration",
			icon: <Router_SVG />,
			showArrow: true,
		},

		{
			key: "logout",
			label: "Logout",
			icon: <LogoutIconSvg />,
			showArrow: false,
		},
		{
			key: "sharelog",
			label: "Share log",
			icon: <ShareIconSVG />,
			showArrow: false,
		},
	];

	const appVersion = DeviceInfo.getVersion();

	const [menuItems, setMenuItems] = useState(CONSOLE ? baseMenuItems_Dev : baseMenuItems_Prod);

	const getHierarchyFunc = async () => {
		var payload = {
			url: SUB_URL.GET_HIERARCHY,
			method: "get",
		};
		const response = await apiService(payload);

		if (!response) throw new Error("Network error");
		if (response?.status >= 200 && response?.status <= 299) {
			if (response?.data?.hierarchy_level?.length === 0) {
				setMenuItems((prev) => {
					const alreadyAdded = prev.some((item) => item.key === "hierarchy");
					if (alreadyAdded) return prev;

					return [
						{
							key: "hierarchy",
							label: "Hierarchy",
							icon: <HierarchyIcon />,
							showArrow: true,
						},
						...prev,
					];
				});
			} else {
				setMenuItems(CONSOLE ? baseMenuItems_Dev : baseMenuItems_Prod);
			}
		} else {
			throw new Error("Network error");
		}
	};

	const navigateFun = (key) => {
		if (key === "logout") {
			setShowAlert(true);
		} else if (key === "hierarchy") {
			navigation.navigate("hierarchy");
		} else if (key === "sharelog") {
			uploadFilesApi();
		} else if (key === "QRScanner") {
			navigation.reset({
				index: 1,
				routes: [
					{
						name: "initalScreen",
						state: {
							type: "tab",
							routes: [
								{ name: "Home" },
								{ name: "Apartment" },
								{ name: "analyticsMain" },
								{ name: "Settings" },
							],
							index: 3,
						},
					},
					{ name: "QRScanner" },
				],
			});
		} else if (key === "helpSupport") {
			navigation.reset({
				index: 1,
				routes: [
					{
						name: "initalScreen",
						state: {
							type: "tab",
							routes: [
								{ name: "Home" },
								{ name: "Apartment" },
								{ name: "analyticsMain" },
								{ name: "Settings" },
							],
							index: 3,
						},
					},
					{ name: "helpSupport" },
				],
			});
		} else {
			navigation.navigate(key);
		}
	};

	const handleDisconnect = async () => {
		// Add your disconnect logic here

		const SessionId = await storage.getItem("session_id");

		var payload = {
			url: SUB_URL.LOGOUT_SESSION(SessionId),
			method: "get",
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			//    reducerDispatch(profileInfoAction(response.data.user));
			setShowAlert(false);
			signOut();
			reducerDispatch(clearProfileInfo());
			reducerDispatch(removeUserToken());
			removeAsyncStorage(["SCREEN_SHARED"]);
			reducerDispatch(clearShareScreen());
			await storage.multiRemove([
				"userToken",
				"session_id",
				USERID,
				"socket_id",
				"app",
				"user_id",
				APP_CONFIG_DATA_KEY,
			]);
			delete globalThis[APP_CONFIG_BOOTSTRAP_GLOBAL_KEY];
		}
	};

	const getProfileApi = async () => {
		const storedTheme = normalizeThemePreference(await storage.getItem("appTheme"));
		const profileThemeValue = preferenceToProfileCode(storedTheme);
		setThemePreference(storedTheme);

		var payload = {
			url: SUB_URL.PROFILE,
			method: "get",
		};

		const response = await apiService(payload);

		if (!response) throw new Error("Network error");
		if (response?.status >= 200 && response?.status <= 299) {
			var tempProfileData = response.data.user;

			reducerDispatch(setProfileInfo(tempProfileData));
		} else {
			reducerDispatch(setProfileInfo({ app_theme: profileThemeValue }));
			throw new Error("Network error");
		}
	};

	const fetchInitial = useCallback(async () => {
		await Promise.all([getProfileApi(), getHierarchyFunc()]);
	}, []);

	const { loading, error: networkError, retry } = useNetworkFetch(fetchInitial, []);

	useFocusEffect(
		useCallback(() => {
			if (firstFocus.current) {
				firstFocus.current = false;
				return;
			}
			retry();
		}, [retry]),
	);
	// const updateTheme = (res) => {
	// 	payload = {
	// 		url: SUB_URL.USER_INFO_UPDATE,
	// 		method: "put",
	// 		data: { app_theme: res },
	// 	};
	// 	apiService(payload);
	// };

	const themeUpdateFunc = async (value) => {
		await storage.setItem("appTheme", value);
		const profileThemeValue = value == "auto" ? "3" : value == "light" ? "1" : "2";
		setThemePreference(value);

		// updateTheme(res);
		setMode(value == "light" ? "light" : value == "dark" ? "dark" : Appearance.getColorScheme());
		if (value == "auto") {
			var color = Appearance.getColorScheme();
			reducerDispatch(setAppTheme(color == "light" ? lightTheme : darkTheme));
		} else {
			reducerDispatch(setAppTheme(value == "light" ? lightTheme : darkTheme));
		}
		var temp = { ...profileInfo };
		temp.app_theme = profileThemeValue;
		reducerDispatch(setProfileInfo(temp));
		// const formData = new FormData();
		// formData.append("app_theme", key);
		// const payload = {
		//  headers: API_CONFIG.MULTIPART_FORM,
		//  url: SUB_URL.USER_INFO_UPDATE,
		//  data: formData,
		//  method: "put",
		// };
		// await userInfoUpdateApi(payload, key);
	};

	//  const userInfoUpdateApi = async (data, value) => {
	//   const response = await apiService(data);

	//   if (response?.status >= 200 && response?.status <= 299) {
	//    //    if (type == 1) {
	//    var temp = { ...profileInfo };
	//    temp.app_theme = value;
	//    reducerDispatch(profileInfoAction(temp));
	//    toastShow("Theme updated successfully");
	//    await AsyncStorage.setItem("appTheme", themeConfig(value));
	//    if (themeConfig(value) == "auto") {
	//     var color = Appearance.getColorScheme();
	//     reducerDispatch(updateApptheme(color == "light" ? lightTheme : darkTheme));
	//    } else {
	//     reducerDispatch(updateApptheme(themeConfig(value) == "light" ? lightTheme : darkTheme));
	//    }
	//   }
	//  };

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			width: "90%",
			alignSelf: "center",
		},
		menuSection: {
			marginTop: hpFromPx(30),
			flex: 1,
			borderRadius: 10,
		},
		menuScrollContent: {
			paddingBottom: hpFromPx(2),
			marginTop: 15,
		},
		versionText: {
			textAlign: "center",
			paddingTop: hpFromPx(10),
			// paddingBottom: hpFromPx(8),
		},

		headerText: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(TITLE_FONT_SIZE),
			lineHeight: 28, // 100% of fontSize (28px)
			letterSpacing: 0, // 0% letter spacing
			textAlign: "center",
		},
		profileContainer: {
			height: hpFromPx(isTablet ? 120 : 96),
			width: "100%",
			borderRadius: 10,
			justifyContent: "center",
		},
		profileAvatar: {
			height: hpFromPx(76),
			width: wpFromPx(76),
			backgroundColor: "rgba(121, 121, 121, 1)",
			borderRadius: 10,
			alignItems: "center",
			justifyContent: "center",
		},

		userNameText: {
			fontFamily: FONT_FAMILY_BOLD, // Ensure Lato is properly linked or loaded
			fontSize: rfFromPx(isTablet ? 22 : 16),
			// lineHeight: 16, // 100% of font size (16px)
			letterSpacing: 0, // 0% = 0 px
		},
		firstItem: {
			borderTopStartRadius: 10,
			borderTopEndRadius: 10,
		},
	});

	const handleRetry = () => {
		retry();
	};

	return (
		<View
			{...elementProps("SettingScreen_SafeArea")}
			style={{
				flex: 1,
				backgroundColor: theme.colors.background,
				paddingBottom: TAB_BAR_HEIGHT,
			}}
		>
			{/* <BackIcon_Component
				title={"Settings"}
				navigation={navigation}
				theme={theme}
				{...elementProps("SettingScreen_BackIcon")}
			/> */}
			<HeaderComponent
				navigation={navigation}
				title={"Settings"}
				theme={theme}
				{...elementProps("SettingScreen_BackIcon")}
			/>

			<NetworkErrorScreen
				loading={false}
				error={networkError}
				onRetry={handleRetry}
				theme={theme}
				style={{ flex: 1 }}
			>
				{loading ? (
					<SkeletonLoader type={"settings"} itemCount={menuItems?.length} />
				) : (
					<>
						<ScrollView
							showsVerticalScrollIndicator={false}
							contentContainerStyle={styles.menuScrollContent}
							{...elementProps("SettingScreen_ScrollView")}
						>
							<View style={[styles.container]} {...elementProps("SettingScreen_MainContainer")}>
								<View
									style={[
										styles.profileContainer,
										{
											backgroundColor: app_theme.profileBoxColor,
										},
									]}
									{...elementProps("SettingScreen_ProfileContainer")}
								>
									<TouchableOpacity
										onPress={() => {
											navigation.navigate("profileScreen");
										}}
									>
										<View
											style={{
												flexDirection: "row",
												justifyContent: "space-between",
												// backgroundColor: "red",
												// padding: "3%",
												alignItems: "center",
												paddingHorizontal: wpFromPx(isTablet ? 22 : 10),
											}}
											{...elementProps("SettingScreen_ProfileRow")}
										>
											<View
												style={{
													flexDirection: "row",
													alignItems: "center",
													// backgroundColor: "red",
													gap: wpFromPx(13),
												}}
												{...elementProps("SettingScreen_ProfileInfo")}
											>
												{profileInfo?.profile_img != null ? (
													<View style={[styles.profileAvatar]}>
														<Image
															//   key={idx}
															source={{
																uri:
																	APP_CONFIG.BASEURL +
																	`users/download-image?file_name=` +
																	profileInfo?.profile_img,
															}}
															//  resizeMethod="resize"
															//  resizeMode="stretch"
															resizeMode="cover"
															style={{
																width: "100%",
																height: "100%",
																borderRadius: 10,
															}}
															{...elementProps("SettingScreen_ProfileImage")}
														/>
													</View>
												) : (
													<View
														style={[styles.profileAvatar]}
														{...elementProps("SettingScreen_ProfileAvatar_Text")}
													>
														<Text
															style={{
																fontFamily: FONT_FAMILY_BOLD,
																color: "white",
																fontSize: rfFromPx(isTablet ? 40 : 30),
															}}
															{...elementProps("SettingScreen_ProfileInitial")}
														>
															{getFirstLetter(
																profileInfo?.username
																	? capitalizeFirstLetter(profileInfo?.username)
																	: "User Name",
															)}
														</Text>
													</View>
												)}
												{/* <View style={[styles.profileAvatar]} /> */}
												<Text
													style={[styles.userNameText, { color: app_theme.text }]}
													{...elementProps("SettingScreen_Username")}
												>
													{profileInfo?.username
														? capitalizeFirstLetter(profileInfo?.username)
														: "User Name"}
												</Text>
											</View>
											<View
												style={{
													paddingRight: wpFromPx(8),
												}}
												{...elementProps("SettingScreen_ProfileArrow")}
											>
												<RightArrowSvg />
											</View>
										</View>
									</TouchableOpacity>
								</View>
								<View
									style={{
										height: hpFromPx(isTablet ? 223 : 155),
										marginTop: hpFromPx(isTablet ? 24 : 15),
									}}
									{...elementProps("SettingScreen_ThemeComponentContainer")}
								>
									<ThemeComponent
										app_theme={app_theme}
										theme={themePreference}
										themeUpdateFunc={themeUpdateFunc}
										{...elementProps("SettingScreen_ThemeComponent")}
									/>
								</View>
								<View
									style={styles.menuSection}
									{...elementProps("SettingScreen_MenuItemListContainer")}
								>
									<MenuItemList
										menuItems={menuItems}
										navigateFun={navigateFun}
										navigation={navigation}
										{...elementProps("SettingScreen_MenuItemList")}
									/>
								</View>
								<Alert
									visible={showAlert}
									onClose={() => setShowAlert(false)}
									title={"Logout"}
									message={"Are you sure you want to log out of your account?"}
									description={"You will need to sign in again to access your account."}
									primaryButtonTitle={"Logout"}
									// primaryButtonIcon={require("../../assets/icons/dark/disconnect.png")}
									primaryButtonIcon={null}
									onPrimaryPress={handleDisconnect}
									secondaryButtonTitle={"Cancel"}
									buttonType="active"
									{...elementProps("SettingScreen_LogoutAlert")}
								/>
							</View>
						</ScrollView>
						<Text style={[styles.versionText, { color: app_theme.text }]}>
							App Version : {appVersion}
						</Text>
					</>
				)}
			</NetworkErrorScreen>
		</View>
	);
};

export default Setting_Screen;
