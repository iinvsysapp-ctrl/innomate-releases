import React, { useCallback, useEffect, useRef, useState } from "react";
import {
	SafeAreaView,
	ScrollView,
	StyleSheet,
	StatusBar,
	TouchableOpacity,
	BackHandler,
	AppState,
} from "react-native";
import Header from "../components/dashBoard/Header";
import UsersSection from "../components/dashBoard/UserSection";
import SharedHierarchy from "../components/dashBoard/SharedHierarchy";
import DashboardOverview from "../components/dashBoard/DashboardOverview";
import RecentAlerts from "../components/dashBoard/RecentAlerts";
import AnnualEnergyChart from "../components/dashBoard/AnualEnergyCharts";
import EnergyComparisonChart from "../components/dashBoard/EnergyComparison";
import ApplianceStatus from "../components/dashBoard/ApplianceStatus";
import CostSavings from "../components/dashBoard/CostSavings";
import DeviceMonitoring from "../components/dashBoard/DeviceMonitoring";
import AIInsights from "../components/dashBoard/Aiinsights";
import {
	appEventEmitter,
	clearShareScreen,
	getDeviceZone,
	getUserBasedPayload,
	removeAsyncStorage,
	removeUserToken,
	toastShow,
	useTheme,
	elementProps,
	DialogService,
	getUserInfo,
	setProfileInfo,
	NetworkErrorScreen,
} from "@packages/shared";
import TopCardsSection from "../components/TopCardsSection";
import EnableScreenSharing from "../components/EnableScreenSharing";
import { wpFromPx } from "../config/responsiveConvert";
import AddIconRoundSVG from "../assets/Svg/AddIconRoundSVG";
import RNExitApp from "react-native-exit-app";
import NetInfo from "@react-native-community/netinfo";
import {
	backgroundAction1,
	localNetworkPermission,
} from "../Application_Configuration_Modules/Utility_Layer/home_helper";
import { AuthContext } from "../Store/context";
import { useDispatch, useSelector } from "react-redux";
import { TAB_BAR_HEIGHT } from "../Application_Configuration_Modules/common_constants";
import AppScrollView from "../utils/AppScrollview";
import { sendMessage } from "../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import { MOBILE_SCREEN_PADDING } from "../utils/Utils";
import { useFocusEffect } from "@react-navigation/native";

// Components

export default function DashboardScreen({ navigation }) {
	const { theme } = useTheme();
	const [showOptions, setOptions] = useState(false);
	const [lastBackPressed, setLastBackPressed] = useState(false);
	const backPressCount = useRef(0);
	const backPressTimer = useRef(null);
	const appState = useRef(AppState.currentState);
	const { signOut } = React.useContext(AuthContext);
	const reducerDispatch = useDispatch();
	const userState = useSelector((state) => state.user_state);
	const [error, setError] = useState(null);
	const [loader, setloader] = useState(false);
	/**
  @description 
  This hook manages side effects related to the component's lifecycle. It checks if there are associative devices available; if so, it calls the `localNetworkPermission` function to request local network permissions. 
  It sets up an event listener for hardware back button presses to invoke the `goBack` function. Additionally, it subscribes to network connectivity changes using the `NetInfo` listener. 
  If the internet is reachable and there are associative devices, it triggers multiple API calls: `api_buffer_call`, `Offline_Data_Trigger_Func_Call`, and `Geyser_session_data_sync_with_server` with the list of associative devices. 
  The hook logs the length and content of `associative_devices` for debugging purposes. 
  Upon component unmounting, it cleans up the event listeners to prevent memory leaks.
  @copyright Last modified 22/10/2024 prasanthi 
  @param {Object} associative_devices - An array of devices associated with the user
  @returns void
 */

	useEffect(() => {
		localNetworkPermission();
		const backHandler = BackHandler.addEventListener("hardwareBackPress", goBack);
		const subscription = AppState.addEventListener("change", backgroundAction);
		const subscribe = NetInfo.addEventListener((data) => {
			// data.isInternetReachable &&
			// associative_devices?.length &&
			// (api_buffer_call(),
			// Offline_Data_Trigger_Func_Call(associative_devices),
			// Geyser_session_data_sync_with_server(associative_devices));
		});
		return () => {
			subscribe();
			subscription.remove();
			backHandler.remove();
		};
	}, [showOptions, lastBackPressed]);

	useEffect(() => {
		appEventEmitter.on("fore_logout_out", foreLogoutOut);
		appEventEmitter.on("SendBLEMessage", sendBLEMessage_Func);
		return () => {
			appEventEmitter.off("fore_logout_out", foreLogoutOut);
			appEventEmitter.off("SendBLEMessage", sendBLEMessage_Func);
		};
	}, []);

	const sendBLEMessage_Func = (
		frame,
		serial_no,
		interFace,
		auth,
		forceinterface,
		Msg_Id,
		Trans_Id,
		Data,
	) => {
		sendMessage(frame, serial_no, interFace, auth, forceinterface, Msg_Id, Trans_Id, Data);
	};

	const logoutconfirm = async () => {
		DialogService.hide();
		signOut();
		reducerDispatch(removeUserToken());
		removeAsyncStorage(["SCREEN_SHARED"]);
		reducerDispatch(clearShareScreen());
	};

	const foreLogoutOut = () => {
		DialogService.hide();
		setTimeout(() => {
			DialogService.show({
				model: 3,
				title: LocalStrings.Logout,
				desc: LocalStrings.LogoutDescription,
				but2Text: Globalstrings.ok,
				but2Func: () => logoutconfirm(),
			});
		}, 100);
	};
	useEffect(() => {
		console.log("####");
		getDeviceZone(getUserBasedPayload());
	}, []);

	const backgroundAction = (nextAppState) => {
		backgroundAction1(appState, nextAppState);
		appState.current = nextAppState;
	};

	/**
	 * @description Handles the back navigation behavior. If the user can navigate back within the app, it goes back to the previous screen.
	 * If not, it handles a double-tap on the back button to exit the app. It also checks and hides options if they are shown.
	 * @param {Object} navigation - The navigation object used for managing screen transitions.
	 * @param {boolean} showOptions - A boolean state to check if options are visible on the screen.
	 * @param {function} setOptions - A setter function to hide the options.
	 * @param {number} lastBackPressed - The timestamp of the last back button press.
	 * @param {function} setLastBackPressed - A setter function to update the timestamp of the last back button press.
	 * @param {function} closeApplication - A function that closes the application.
	 * @returns {boolean} Always returns true to indicate the back press was handled.
	 * @copyright Last modified 22/10/2024 prasanthi
	 */

	const goBack = () => {
		if (!navigation.canGoBack()) {
			if (showOptions) {
				setOptions(false);
				return true;
			}

			if (backPressCount.current === 0) {
				backPressCount.current = 1;
				toastShow("Press back again to exit");

				backPressTimer.current = setTimeout(() => {
					backPressCount.current = 0;
				}, 2000);

				return true;
			} else {
				if (backPressTimer.current) {
					clearTimeout(backPressTimer.current);
					backPressTimer.current = null;
				}
				backPressCount.current = 0;
				RNExitApp.exitApp();
				return true;
			}
		} else {
			navigation.goBack();
		}
		return true;
	};

	const fetchUserDetails = useCallback(async () => {
		setError(null);
		setloader(true);
		try {
			const result = await getUserInfo();
			reducerDispatch(setProfileInfo(result));
		} catch (err) {
			setError(err);
		} finally {
			setloader(false);
		}
	});

	useFocusEffect(
		useCallback(() => {
			fetchUserDetails();
		}, [reducerDispatch, setProfileInfo]),
	);

	return (
		<SafeAreaView
			{...elementProps("dashBoard_Container")}
			style={[styles.safe, { backgroundColor: theme.colors.background }]}
		>
			<NetworkErrorScreen loading={loader} error={error} onRetry={fetchUserDetails} theme={theme}>
				{/* Fixed Header */}
				<Header />

				{/* Scrollable content */}
				<AppScrollView
					style={styles.scroll}
					contentContainerStyle={styles.content}
					showsVerticalScrollIndicator={false}
				>
					{/* <UsersSection /> */}
					<TopCardsSection userShared={{}} navigation={navigation} />
					<EnableScreenSharing usersShared={{}} />

					<DashboardOverview />
					{/* <RecentAlerts /> */}
					{/* <AnnualEnergyChart /> */}
					{/* <EnergyComparisonChart /> */}
					{/* <ApplianceStatus /> */}
					{/* <CostSavings /> */}
					{/* <DeviceMonitoring /> */}
					<AIInsights />
				</AppScrollView>
				{!userState?.shareScreen?.role && (
					<TouchableOpacity
						{...elementProps("DashBoard_AddNewDevice_Button")}
						onPress={() => {
							navigation.navigate("AddNewDevice");
						}}
						style={{ position: "absolute", bottom: 100, right: 20 }}
					>
						<AddIconRoundSVG />
					</TouchableOpacity>
				)}
			</NetworkErrorScreen>
		</SafeAreaView>
	);
}

const styles = StyleSheet.create({
	safe: {
		flex: 1,
		paddingHorizontal: wpFromPx(MOBILE_SCREEN_PADDING),
	},
	scroll: {
		flex: 1,
	},
	content: {
		paddingTop: 8,
		// paddingBottom: 90,
	},
});
