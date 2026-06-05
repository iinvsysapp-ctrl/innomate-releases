// screens/DashboardScreen.js
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
	SafeAreaView,
	ScrollView,
	StyleSheet,
	StatusBar,
	TouchableOpacity,
	BackHandler,
	AppState,
	RefreshControl,
} from "react-native";
import Header from "../components/dashBoard/Header";
import DashboardOverview from "../components/dashBoard/DashboardOverview";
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
	updateAlert,
	getUnackCountAPI,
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

// ── New dashboard data hook ────────────────────────────────────────────────────

// ── New dashboard section components ─────────────────────────────────────────
// import EnergyCard from "../components/dashBoard/new/EnergyCard";
// import PowerChartCard from "../components/dashBoard/new/PowerChartCard";
// import DeviceMonitoringCard from "../components/dashBoard/new/DeviceMonitoringCard";
// import CostSavingsCard from "../components/dashBoard/new/CostSavingsCard";
// import EnergyComparisonCard from "../components/dashBoard/new/EnergyComparisonCard";
// import DeviceHealthCard from "../components/dashBoard/new/DeviceHealthCard";
import useDashboardData from "@packages/shared/src/dashboard/src/hooks/useDashboardData";
import RecentAlerts from "../components/dashBoard/RecentAlerts";
import CostSavings from "../components/dashBoard/CostSavings";
import BottomPopup from "../components/BottomPopup";
import CostConfigSheet from "../components/costSavings/CostConfigSheet";
import EnergyComparisonChart from "../components/dashBoard/EnergyComparison";
import OverallEnergyChart from "../components/dashBoard/OverallEnergyChart";
import VoltageMonitoring from "../components/dashBoard/voltageMonitoring/VoltageMonitoring";
import DeviceMonitoring from "../components/dashBoard/DeviceMonitoring";
import DeviceHealth from "../components/dashBoard/DeviceHealth";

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
	const [acknowledging, setAcknowledging] = useState(null);
	const [costSheetOpen, setCostSheetOpen] = useState(false);
	const [unackCount, setUnackCount] = useState(0);

	// ── New dashboard data ──────────────────────────────────────────────────────
	const profile = useSelector((s) => s.user_state.profileInfo);
	const userId = profile?._id;
	const sharedInfo = useSelector((s) => s.user_state.shareScreen);

	const { data, loading, refreshing, refresh, lastUpdated, sectionErrors } = useDashboardData({
		userId,
		sharedInfo,
		deviceMonitoringConfig: {
			month: new Date().getMonth() + 1,
			year: new Date().getFullYear(),
			sortBy: "energy_consume",
			sortOrder: "desc",
			page: 1,
			limit: 4,
			overtimeThresholdHours: 150,
		},
		powerChart: { filter: "all" },
	});
	// ───────────────────────────────────────────────────────────────────────────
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
		const subscribe = NetInfo.addEventListener((data) => {});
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
		getDeviceZone(getUserBasedPayload());
	}, []);

	const backgroundAction = (nextAppState) => {
		backgroundAction1(appState, nextAppState);
		appState.current = nextAppState;
	};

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
	const handleAcknowledge = useCallback(
		async (alertId) => {
			if (!alertId || acknowledging) return;
			setAcknowledging(alertId);
			try {
				const res = await updateAlert(alertId);
				if (res?.success) {
					await refresh();
				} else {
					toastShow(res?.message ?? "Failed to acknowledge alert");
				}
			} catch {
				toastShow("Network error while acknowledging");
			} finally {
				setAcknowledging(null);
			}
		},
		[acknowledging, refresh],
	);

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

	const fetchUnackCount = useCallback(async () => {
		try {
			const res = await getUnackCountAPI();
			if (res?.status >= 200 && res?.status <= 299) {
				setUnackCount(res.data?.data?.unacknowledged_count ?? 0);
			}
		} catch {}
	}, []);

	useFocusEffect(
		useCallback(() => {
			fetchUserDetails();
			fetchUnackCount();
		}, [reducerDispatch, setProfileInfo, fetchUnackCount]),
	);

	return (
		<SafeAreaView
			{...elementProps("dashBoard_Container")}
			style={[styles.safe, { backgroundColor: theme.colors.background }]}
		>
			{/* Fixed Header — unchanged */}
			<Header />

			{/* Scrollable content */}
			<AppScrollView
				style={styles.scroll}
				contentContainerStyle={styles.content}
				showsVerticalScrollIndicator={false}
				refreshControl={
					<RefreshControl
						refreshing={refreshing}
						onRefresh={refresh}
						tintColor={theme.colors.primaryBrand}
						colors={[theme.colors.primaryBrand]}
					/>
				}
			>
				{/* ── Existing sections (unchanged) ── */}
				<TopCardsSection userShared={{}} navigation={navigation} />
				<EnableScreenSharing usersShared={{}} />
				{/* ── New: Overview stat cards ── */}
				<DashboardOverview
					data={data}
					loading={loading}
					refreshing={refreshing}
					onRefresh={refresh}
					lastUpdated={lastUpdated}
				/>
				<RecentAlerts
					alertsData={data?.alerts}
					onAcknowledge={handleAcknowledge}
					acknowledging={acknowledging}
					unackCount={unackCount}
				/>
				<OverallEnergyChart
					data={data?.energy}
					loading={loading}
					error={sectionErrors?.energy}
					onRetry={refresh}
				/>
				<CostSavings data={data?.costSavings} onConfigure={() => setCostSheetOpen(true)} />
				<VoltageMonitoring data={data?.powerChart} />
				<DeviceMonitoring
					data={data?.deviceMonitoring}
					onViewMore={() => navigation.navigate("DeviceMonitoring")}
				/>
				<EnergyComparisonChart data={data?.energyComparison} loading={loading} />

				{/* ── New: Energy 12-month chart ── */}
				{/* <EnergyCard energy={data?.energy} loading={loading} /> */}
				{/* ── New: Voltage & current monitoring ── */}
				{/* <PowerChartCard powerChart={data?.powerChart} loading={loading} /> */}
				{/* ── New: Device monitoring table ── */}
				{/* <DeviceMonitoringCard deviceMonitoring={data?.deviceMonitoring} loading={loading} /> */}
				{/* ── New: Cost savings ── */}
				{/* <CostSavingsCard costSavings={data?.costSavings} loading={loading} /> */}
				{/* ── New: Energy comparison by location ── */}
				{/* <EnergyComparisonCard energyComparison={data?.energyComparison} loading={loading} /> */}
				{/* ── Device Health Summary ── */}
				<DeviceHealth data={data} />
				{/* ── Existing: AI Insights (kept at bottom) ── */}
				<AIInsights />
			</AppScrollView>
			{costSheetOpen && (
				<BottomPopup
					theme={theme}
					onClose={() => setCostSheetOpen(false)}
					Component={() => (
						<CostConfigSheet
							onClose={() => setCostSheetOpen(false)}
							onSaved={() => {
								setCostSheetOpen(false);
								refresh();
							}}
						/>
					)}
				/>
			)}
			{/* FAB — unchanged */}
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
			<NetworkErrorScreen />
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
	},
	fab: {
		position: "absolute",
		bottom: 100,
		right: 20,
	},
});
