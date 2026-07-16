import React from "react";
import { Easing, Text } from "react-native";
// import Accounts from "./Application_Configuration_Modules/Component_Layer/accounts";
// import Accounts from "./Application_Configuration_Modules/Component_Layer/Accounts/accountsMain";
// import Devices from "./screens/devices";
// import Home from "./screens/home";
// import Maintenance from "./components/Maintenance";
import Settings from "./components/Settings";
import AddDevice from "./components/AddDevice";
// import AddNewDevice from "./screens/addNewDevice";
import AddNewDevice from "./Application_Configuration_Modules/Pairing_Communication_Module/Pairing_Module/pairing_Screen";
// import UserConfig from "./components/UserConfig";
// import Analytics from "./Application_Configuration_Modules/Analytics_Application_Config/Analytics_screens/Analytics";
import Pairing from "./Application_Configuration_Modules/commonScreen/Pairing";
// import TokenEntry from "./components/TokenEntry";
import ShareDevice from "./Application_Configuration_Modules/commonScreen/shareDevice";
import Scheduler from "./Application_Configuration_Modules/Scheduler_Module/Scheduler";
import UsageLimit from "./components/settings/UsageLimit";
import { Stack } from "./App";
import Report from "./Application_Configuration_Modules/Component_Layer/Report/Report";
import MultiChoice from "./screens/MultiChoice";
import SingleChoice from "./screens/SingleChoice";
// import PairedDevice from "./Application_Configuration_Modules/commonScreen/PairedDevice";
import Energy_Savings from "./Application_Configuration_Modules/commonScreen/Energy_Savings";
// import Support from "./Application_Configuration_Modules/Component_Layer/Report/Support";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Home_SVG from "./assets/Svg/home_svg";
import Room_SVG from "./assets/Svg/room_svg";
import Analytics_SVG from "./assets/Svg/analytics_svg";
import Settings_SVG from "./assets/Svg/settings_svg";
import Setting_Screen from "./AccountsManagement/settings";
import ProfileScreen from "./AccountsManagement/Profile";
import HelpSupport from "./AccountsManagement/HelpSupport";
import QRScanner_Screen from "./screens/QRScanner_Screen";
import { View } from "react-native";
import AnalyticsMain from "./Analytics/AnalyticsMain";
// import Floor_screen from "./screens/floor/floor";
// import Homes_screen from "./screens/floor/home_screen.js";
// import Rooms_screen from "./screens/floor/rooms";
import SharedScreen from "./screens/sharedScreen";
import Switches_Screen from "./screens/floor/switches_screen";
import UserControl_Screen from "./UserControl_Management/screens/user_control";
import ShareControl_Screen from "./UserControl_Management/screens/share_control";
import EditUserControl_Screen from "./UserControl_Management/screens/edit_user_control";
import SettingsIndex from "./screens/settingsModule/settingsIndex.js";
import SettingConfiguration from "./screens/settingsModule/settingsComponents/SettingsConfiguration.js";
import DeviceConfigurationScreen from "./screens/DeviceConfigurationScreen.js";
import Notification from "./components/Notification.js";
import { useDispatch, useSelector } from "react-redux";
import { useResponsive } from "./config/responsiveConvert.js";
// import Apartment_screen from "./screens/floor/apartment.js";
import FirmwareIndex from "./screens/settingsModule/settingsComponents/FirmwareIndex.js";
import SwitchBoardEdit from "./screens/floor/switch_board_edit.js";
import { PRIMARY_COLOR } from "./Application_Configuration_Modules/common_constants.js";
import Create_Scene_Screen from "./sceneManagement/screens/create_scene_screen.js";
import Scene_Screen from "./sceneManagement/screens/scene_Screen.js";
// import RegionList from "./components/RegionList.js";
// import TimezoneList from "./components/TimeZoneList.js";
import {
	elementProps,
	ENERGY,
	setAnalyticsCard,
	setHierarchyFilterData,
	setStatisticsFilterData,
} from "@packages/shared";
import RegionList from "./components/RegionList.js";
import TimezoneList from "./components/TimeZoneList.js";
import Devices_Screen from "./screens/floor/Devices_Screen.js";
import RouterList_Screen from "./routerManagement/screens/router_list_screen.js";
import SelectedRouterList_Screen from "./routerManagement/screens/selected_router_list_screen.js";
import DevicesByRouter_Screen from "./routerManagement/screens/device_by_router_screen.js";
import RouterUpdateStatus_Screen from "./routerManagement/screens/router_update_status_screen.js";
import RouterUpdateSummary_Screen from "./routerManagement/screens/update_device_summary_screen.js";
import Product_Selection from "./screens/productSelection/product_selection.js";
import Unlinked_Device from "./screens/unlinkedDevice/unlinked_device.js";
import DeviceHierarchyScreen from "./screens/DeviceHierarchyScreen/DeviceHierarchyScreen.js";
import EditDevice from "./screens/editDevice/edit_device.js";
import Contactinformation from "./screens/Contactinformation.js";
import OTP_Screen from "./screens/OTP_screen.js";
import Verification_Screen from "./screens/Verification_screen.js";
import ActiveSessions from "./screens/activesession.js";
import ManageHierarchy from "./screens/ManageHierarchy.js";
import Active_Duration_Screen from "./Analytics/active_duration.js";
import HierarchySetup from "./screens/hierarchy.js";
import GlobalTimeZoneScreen from "./AccountsManagement/GlobalTimeZoneScreen.js";
import DashboardScreen from "./screens/dashBoard.js";
import CostSavings from "./screens/CostSavings.js";
import RecentAlertScreen from "./screens/RecentAlertScreen.js";
import DeviceMonitoringScreen from "./screens/DeviceMonitoringScreen.js";
import Scene_Home from "./sceneManagement/screens/Scene_Home.js";
import SceneSVG from "./assets/Svg/SceneSVG.js";
import { useTheme } from "@packages/shared";
import OnTheAir from "./screens/onTheAir/onTheAir.js";
import TroubleShootIndex from "./screens/settingsModule/TroubleShootIndex.js";
import TroubleShootProgress from "./screens/settingsModule/TroubleShootProgress.js";
import TroubleShootActions from "./screens/settingsModule/TroubleShootActions.js";
import TroubleShootFirmware from "./screens/settingsModule/TroubleShootFirmware.js";
import OTADevicesCard from "./screens/onTheAir/OtaDevicesCard.js";
import FilterScreen from "./Analytics/Components/Filter.js";
import ExportStatistics_Screen from "./Analytics/export_statistics.js";
// import ExportStatistics_Screen from "./Analytics/export_statistics.js";

const Tab = createBottomTabNavigator();

const BottomTabNavigator = () => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const { theme } = useTheme();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx } = useResponsive();
	const Dispatch = useDispatch();

	return (
		<Tab.Navigator
			initialRouteName="Homescreen"
			screenOptions={{
				headerShown: false,
				tabBarShowLabel: false,
				tabBarStyle: {
					position: "absolute",
					backgroundColor: theme.colors.card1,
					borderWidth: 1,
					borderColor: app_theme?.mode === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)",
					height: hpFromPx(80),
					paddingBottom: hpFromPx(8),
					paddingTop: hpFromPx(8),
					borderTopColor: "transparent",
					borderRadius: 36,
					marginHorizontal: 12,
					marginBottom: 12,
					shadowColor: "#000",
					shadowOffset: { width: 0, height: 20 },
					shadowOpacity: app_theme?.mode === "dark" ? 0.6 : 0.15,
					shadowRadius: 30,
					elevation: 25,
					borderTopWidth: 1,
				},
			}}
		>
			<Tab.Screen
				name="DashBoard"
				component={DashboardScreen}
				options={{
					tabBarIcon: ({ focused }) => (
						<View
							{...elementProps("Tab_Home_Container")}
							style={{
								backgroundColor: focused ? theme.colors.primaryActive : "transparent",
								borderRadius: wpFromPx(isTablet ? 54 : 48) / 2,
								alignItems: "center",
								justifyContent: "center",
								width: wpFromPx(isTablet ? 54 : 48),
								height: wpFromPx(isTablet ? 54 : 48),
							}}
						>
							<Home_SVG
								{...elementProps("Tab_Home_Icon")}
								Colorvalue={focused ? theme.colors.primaryBrand : theme.colors.textSecondary}
							/>
						</View>
					),
				}}
			/>
			<Tab.Screen
				name="Apartment"
				component={DeviceHierarchyScreen}
				listeners={({ navigation, route }) => ({
					tabPress: (e) => {
						setHierarchyFilterData("");
					},
				})}
				options={{
					tabBarIcon: ({ focused }) => (
						<View
							{...elementProps("Tab_Apartment_Container")}
							style={{
								backgroundColor: focused ? theme.colors.primaryActive : "transparent",
								borderRadius: wpFromPx(isTablet ? 54 : 48) / 2,
								alignItems: "center",
								justifyContent: "center",
								width: wpFromPx(isTablet ? 54 : 48),
								height: wpFromPx(isTablet ? 54 : 48),
							}}
						>
							<Room_SVG
								{...elementProps("Tab_Apartment_Icon")}
								Colorvalue={focused ? theme.colors.primaryBrand : theme.colors.textSecondary}
							/>
						</View>
					),
				}}
			/>
			<Tab.Screen
				name="Scene"
				component={Scene_Home}
				options={{
					tabBarIcon: ({ focused }) => (
						<View
							{...elementProps("Tab_Scene_Container")}
							style={{
								backgroundColor: focused ? theme.colors.primaryActive : "transparent",
								borderRadius: wpFromPx(isTablet ? 54 : 48) / 2,
								alignItems: "center",
								justifyContent: "center",
								width: wpFromPx(isTablet ? 54 : 48),
								height: wpFromPx(isTablet ? 54 : 48),
							}}
						>
							<SceneSVG
								{...elementProps("Tab_Scene_Icon")}
								Colorvalue={focused ? theme.colors.primaryBrand : theme.colors.textSecondary}
							/>
						</View>
					),
				}}
			/>
			<Tab.Screen
				name="analyticsMain"
				component={AnalyticsMain}
				listeners={({ navigation, route }) => ({
					tabPress: (e) => {
						Dispatch(setAnalyticsCard({ cardData: ENERGY }));
						setStatisticsFilterData("");
					},
				})}
				options={{
					tabBarIcon: ({ focused }) => (
						<View
							{...elementProps("Tab_Analytics_Container")}
							style={{
								backgroundColor: focused ? theme.colors.primaryActive : "transparent",
								borderRadius: wpFromPx(isTablet ? 54 : 48) / 2,
								alignItems: "center",
								justifyContent: "center",
								width: wpFromPx(isTablet ? 54 : 48),
								height: wpFromPx(isTablet ? 54 : 48),
							}}
						>
							<Analytics_SVG
								{...elementProps("Tab_Analytics_Icon")}
								Colorvalue={focused ? theme.colors.primaryBrand : theme.colors.textSecondary}
							/>
						</View>
					),
				}}
			/>
			<Tab.Screen
				name="Settings"
				component={Setting_Screen}
				options={{
					tabBarIcon: ({ focused }) => (
						<View
							{...elementProps("Tab_Settings_Container")}
							style={{
								backgroundColor: focused ? theme.colors.primaryActive : "transparent",
								borderRadius: wpFromPx(isTablet ? 54 : 48) / 2,
								alignItems: "center",
								justifyContent: "center",
								width: wpFromPx(isTablet ? 54 : 48),
								height: wpFromPx(isTablet ? 54 : 48),
							}}
						>
							<Settings_SVG
								{...elementProps("Tab_Settings_Icon")}
								Colorvalue={focused ? theme.colors.primaryBrand : theme.colors.textSecondary}
							/>
						</View>
					),
				}}
			/>
		</Tab.Navigator>
	);
};

export function LoggedInStack() {
	return (
		<Stack.Navigator
			initialRouteName="initalScreen"
			screenOptions={{
				headerShown: false,
				gestureEnabled: true,
				gestureDirection: "horizontal",
				cardShadowEnabled: false,
				detachPreviousScreen: false,

				cardStyle: {
					backgroundColor: "rgba(0,0,0,0.5)",
				},
				// 👇 Custom transition
				cardStyleInterpolator: ({ current, layouts }) => {
					return {
						cardStyle: {
							transform: [
								{
									translateX: current.progress.interpolate({
										inputRange: [0, 1],
										outputRange: [layouts.screen.width, 0], // screen slides in from right
									}),
								},
							],
						},
					};
				},
				transitionSpec: {
					open: {
						animation: "timing",
						config: { duration: 300, easing: Easing.out(Easing.ease) },
					},
					close: {
						animation: "timing",
						config: { duration: 300, easing: Easing.out(Easing.ease) },
					},
				},
			}}
		>
			<Stack.Screen name="initalScreen" component={BottomTabNavigator} />
			{/* <Stack.Screen name="Analytics" component={Analytics} /> */}
			<Stack.Screen name="creatHierarchy" component={HierarchySetup} />
			<Stack.Screen name="hierarchy" component={ManageHierarchy} />
			<Stack.Screen name="DashBoard" component={DashboardScreen} />
			<Stack.Screen name="AddNewDevice" component={AddNewDevice} />
			{/* <Stack.Screen name="Accounts" component={Accounts} /> */}
			{/* <Stack.Screen name="Devices" component={Devices} /> */}
			{/* <Stack.Screen name="Maintenance" component={Maintenance} /> */}
			<Stack.Screen name="Notification" component={Notification} />
			{/* <Stack.Screen name="Settings" component={Settings} /> */}
			<Stack.Screen name="Scheduler" component={Scheduler} />
			<Stack.Screen name="AddDevice" component={AddDevice} options={{ gestureEnabled: false }} />
			<Stack.Screen
				name="DeviceConfigurationScreen"
				component={DeviceConfigurationScreen}
				options={{ gestureEnabled: false }}
			/>
			<Stack.Screen name="ProductSelection" component={Product_Selection} />
			<Stack.Screen name="UnlinkedDevice" component={Unlinked_Device} />
			<Stack.Screen name="EditDevice" component={EditDevice} />
			<Stack.Screen name="Pairing" component={Pairing} />
			<Stack.Screen name="ShareDevice" component={ShareDevice} />
			<Stack.Screen name="QRScanner" component={QRScanner_Screen} />
			<Stack.Screen name="CostSavings" component={CostSavings} />
			<Stack.Screen name="DeviceMonitoring" component={DeviceMonitoringScreen} />
			<Stack.Screen name="AlertScreen" component={RecentAlertScreen} />
			<Stack.Screen name="SharedScreen" component={SharedScreen} />
			{/* <Stack.Screen name="TokenEntry" component={TokenEntry} /> */}
			{/* <Stack.Screen name="PairedDevice" component={PairedDevice} /> */}
			{/* <Stack.Screen name="UserConfig" component={UserConfig} /> */}
			<Stack.Screen name="MultiChoice" component={MultiChoice} />
			<Stack.Screen name="SingleChoice" component={SingleChoice} />
			<Stack.Screen name="UsageLimit" component={UsageLimit} />
			<Stack.Screen name="reportScreen" component={Report} />
			<Stack.Screen name="Energy_Saving" component={Energy_Savings} />
			{/* <Stack.Screen name="Support" component={Support} /> */}
			<Stack.Screen name="profileScreen" component={ProfileScreen} />
			<Stack.Screen name="helpSupport" component={HelpSupport} />
			{/* <Stack.Screen name="HomeScreen" component={Homes_screen} /> */}
			{/* <Stack.Screen name="Rooms" component={Rooms_screen} /> */}
			{/* <Stack.Screen name="Floor" component={Floor_screen} /> */}
			<Stack.Screen name="Switches" component={Switches_Screen} />
			<Stack.Screen name="DevicesScreen" component={Devices_Screen} />
			<Stack.Screen name="userControl" component={UserControl_Screen} />
			<Stack.Screen name="shareControl" component={ShareControl_Screen} />
			<Stack.Screen name="editUserControl" component={EditUserControl_Screen} />
			<Stack.Screen name="SettingsIndex" component={SettingsIndex} />
			<Stack.Screen name="SettingConfiguration" component={SettingConfiguration} />
			<Stack.Screen name="FirmwareIndex" component={FirmwareIndex} />
			<Stack.Screen name="OnTheAir" component={OnTheAir} />
			<Stack.Screen name="OTADevicesCard" component={OTADevicesCard} />
			<Stack.Screen name="SwitchBoardEdit" component={SwitchBoardEdit} />
			<Stack.Screen name="createScene" component={Create_Scene_Screen} />
			<Stack.Screen name="scene" component={Scene_Screen} />
			<Stack.Screen name="RegionList" component={RegionList} />
			<Stack.Screen name="TimeZoneList" component={TimezoneList} />
			<Stack.Screen name="routerList" component={RouterList_Screen} />
			<Stack.Screen name="selectedRouterList" component={SelectedRouterList_Screen} />
			<Stack.Screen name="deviceByRouter" component={DevicesByRouter_Screen} />
			<Stack.Screen name="routerUpdateStatus" component={RouterUpdateStatus_Screen} />
			<Stack.Screen name="routerUpdateSummary" component={RouterUpdateSummary_Screen} />
			<Stack.Screen name="activesession" component={ActiveSessions} />
			<Stack.Screen name="ContactInformation" component={Contactinformation} />
			<Stack.Screen name="otpScreen" component={OTP_Screen} />
			<Stack.Screen name="Verification" component={Verification_Screen} />
			<Stack.Screen name="activeDuration" component={Active_Duration_Screen} />
			<Stack.Screen name="TroubleShootIndex" component={TroubleShootIndex} />
			<Stack.Screen name="TroubleShootProgress" component={TroubleShootProgress} />
			<Stack.Screen name="TroubleShootActions" component={TroubleShootActions} />
			<Stack.Screen name="TroubleShootFirmware" component={TroubleShootFirmware} />
			<Stack.Screen name="filter" component={FilterScreen} />
			<Stack.Screen name="exportStatistics" component={ExportStatistics_Screen} />
			<Stack.Screen name="GlobalTimezone" component={GlobalTimeZoneScreen} />

			{/* <Stack.Screen name="Verification" component={Verification_Screen} /> */}

			{/* <Stack.Screen name ='Report_Completed_Screen' component={ReportCompletedScreen} /> */}
			{/* <Stack.Screen name='BleListeners' component={BleListeners} /> */}
		</Stack.Navigator>
	);
}
