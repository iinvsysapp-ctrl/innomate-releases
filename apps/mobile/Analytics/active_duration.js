import { useCallback, useContext, useMemo, useReducer, useState } from "react";
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { elementProps } from "../helper/elementid";
import ExportStatistics_Screen from "./export_statistics";
import Header from "./Components/Header";
import BreadcrumbWithFilter from "./Components/BreadcrumbWithFilter";
import {
	analyticsReducer,
	filterAPIPayload,
	getMonthStartEpoch,
	groupDataByWeek,
	getCummulationAPI,
	getMonthlySessionAPI,
	setAnalyticsCard,
	getCurrentEpoch,
	getDeviceTimeZone,
	useTheme,
	ENERGY,
	DURATION,
} from "@packages/shared";
import { useFocusEffect } from "@react-navigation/native";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import { useResponsive } from "../config/responsiveConvert";
import SummaryCards from "./Components/SummaryCards";
import ChartTabs from "./Components/ChartTabs";
import BarChart from "./Components/BarChart";
import ShareUserWorkspace from "../components/user-share/ShareUserWorkspace";
import InfoIcon_SVG from "./SvgIcon/infoIcon_Svg";
import NoDeviceComponent from "./Components/noDeviceComponent";

const summaryCardsStaticData = [
	{ label: "Active Duration", value: 0, key: DURATION, unit: "mins", magnitude: "" },
];

const NoDeviceFound = "No associated devices found for you at the selected location.";

const Active_Duration_Screen = ({ navigation, route }) => {
	const { theme } = useTheme();
	const [loader, setLoader] = useState(false);
	const [showExport, setShowExport] = useState(false);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [selectedMonthEpoch, setSelectedMonthEpoch] = useState(0);
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const user_id = useSelector((state) => state.user_state.user_id);

	const deviceInstall = route.params?.deviceInstallation || {};
	const [deviceRegion, setDeviceRegion] = useState("");
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const [analyticsState, dispatchAnalytics] = useReducer(analyticsReducer, {
		summaryCards: summaryCardsStaticData,
		selectedUsageTab: DURATION,
		tabLabels: [],
		selectedTab: "",
		chartData: {},
		nodeConfig: "1",
		pairedDevice: "",
	});
	const dispatch = useDispatch();

	const updateAnalytics = (payload) => dispatchAnalytics({ type: "SET_ALL", payload });

	const getSessionData = async (
		endEpoch,
		type,
		filter,
		shareInfo,
		startEpoch,
		deviceRegion,
		installationEpoch,
	) => {
		setLoader(true);
		let sessionData = await filterAPIPayload(
			filter,
			endEpoch,
			startEpoch,
			deviceRegion,
			installationEpoch,
			user_id,
			shareScreenInfo,
		);
		sessionData.usage_type = type;
		if (!sessionData?.timezone) {
			updateAnalytics({
				pairedDevice: NoDeviceFound,
			});
			setLoader(false);
			return;
		}

		const responseData = await getMonthlySessionAPI(sessionData);
		if (!responseData) return;
		const getLocalDevZone = getDeviceTimeZone();
		setDeviceRegion(getLocalDevZone || "UTC");
		const result = groupDataByWeek(responseData, type, getLocalDevZone?.timezone);
		const tabKeys = Object.keys(result);
		updateAnalytics({
			chartData: result,
			tabLabels: tabKeys.map((key) => ({ key, label: key })),
			selectedTab: tabKeys[0],
			nodeConfig: sessionData?.node_type === "2" ? "2" : "1",
		});
		setLoader(false);
	};

	const retriveAnayticsData = async (
		endEpoch,
		type,
		filter,
		shareInfo,
		startEpoch,
		deviceRegion,
		installationEpoch,
	) => {
		setLoader(true);
		let payloadData = await filterAPIPayload(
			filter,
			endEpoch,
			startEpoch,
			deviceRegion,
			installationEpoch,
			user_id,
			shareScreenInfo,
		);
		payloadData.usage_type = type;
		if (!payloadData?.timezone) {
			updateAnalytics({
				pairedDevice: NoDeviceFound,
			});
			setLoader(false);
			return;
		}
		const responseData = await getCummulationAPI(payloadData);
		if (!responseData) return;
		const merged = summaryCardsStaticData.map((item) => {
			const match = responseData;

			if (item.key == DURATION) {
				return match ? { ...item, value: match } : item;
			}
		});

		updateAnalytics({
			summaryCards: merged,
			pairedDevice: "",
		});
		await getSessionData(
			endEpoch,
			analytics_card_update?.cardData || DURATION,
			filter,
			shareInfo,
			startEpoch,
			deviceRegion,
			installationEpoch,
		);
		setLoader(false);
	};

	const proccessData = (epoch) => {
		const { device_id, switchId } = analytics_card_update || {};
		const objectData = { device_id, switch_id: switchId, node_type: "1" };
		let deviceTimeZone = deviceInstall?.installationEpoch ? deviceInstall : getDeviceTimeZone();
		let monthStart = getMonthStartEpoch(epoch, deviceTimeZone?.timezone);
		retriveAnayticsData(
			Math.floor(epoch / 1000),
			analytics_card_update?.cardData || DURATION,
			objectData,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			deviceTimeZone?.timezone,
			deviceTimeZone?.installationEpoch,
		);
	};

	const handleRefresh = () => {
		setLoader(true);
		let currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		proccessData(currentEpoch);
	};

	const handleMonthFunc = (endEpoch) => {
		proccessData(endEpoch);
	};

	const chart = useMemo(
		() => analyticsState.chartData[analyticsState.selectedTab] || [],
		[analyticsState],
	);

	const apiFunctionCall = () => {
		const currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		proccessData(currentEpoch);
	};

	useFocusEffect(
		useCallback(() => {
			apiFunctionCall();
			return async () => {
				dispatch(
					setAnalyticsCard({
						cardData: ENERGY,
					}),
				);
				setShowExport(false);
			};
		}, []),
	);

	return (
		<SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
			<Header
				title={showExport ? "Download Report" : "Statistics"}
				onBack={() => (showExport ? setShowExport(false) : navigation.goBack())}
				onFilter={() => {
					setShowExport(true);
				}}
				filter={false}
				theme={theme}
				{...elementProps("ActiveDuration_Header")}
			/>
			{loader ? (
				<SkeletonLoader type="analytics" />
			) : (
				<View style={{ flex: 1 }}>
					{analyticsState.pairedDevice != NoDeviceFound ? (
						<>
							{showExport ? (
								<>
									<View style={styles.hintRow}>
										<View style={[styles.hintPill, { backgroundColor: theme.colors.card1 }]}>
											<InfoIcon_SVG isTablet={isTablet} color={theme.colors.textSecondary} />
											<Text style={[styles.hintText, { color: theme.colors.textSecondary }]}>
												Choose a device to generate the report.
											</Text>
										</View>
									</View>
									<ShareUserWorkspace
										module="statistics"
										downloadTabs={[{ label: "Active Duration", key: DURATION }]}
										onCancel={() => {}}
										onSubmit={() => {
											setShowExport(false);
										}}
										deviceTimeZone={deviceInstall}
									/>
								</>
							) : (
								<>
									<BreadcrumbWithFilter
										breadcrumb={route?.params?.breadcum?.length > 0 ? route?.params?.breadcum : []}
										theme={theme}
									/>
									<ScrollView
										style={{ flex: 1 }}
										showsVerticalScrollIndicator={false}
										contentContainerStyle={{ paddingBottom: 32 }}
									>
										<View style={styles.section}>
											<SummaryCards
												cards={analyticsState.summaryCards}
												onClick={handleRefresh}
												onMonthChangeFunc={handleMonthFunc}
												onMonthChange={setSelectedMonthEpoch}
												selectedMonthEpoch={selectedMonthEpoch}
												cardData={analytics_card_update?.cardData}
												deviceRegion={deviceRegion}
												onTabChange={(e) => {
													dispatch(setAnalyticsCard({ cardData: e }));
												}}
												theme={theme}
											/>
										</View>
										<ChartTabs
											tabLabels={analyticsState.tabLabels}
											selectedTab={analyticsState.selectedTab}
											onTabChange={(e) => updateAnalytics({ selectedTab: e })}
											theme={theme}
											{...elementProps("ActiveDuration_ChartTabs")}
										/>
										<View style={styles.section}>
											<View style={[styles.chartCard, { backgroundColor: theme.colors.card1 }]}>
												<BarChart
													{...elementProps("ActiveDuration_BarChart")}
													data={chart}
													selectedUsageTab={analyticsState.selectedUsageTab}
													theme={theme}
												/>
											</View>
										</View>
									</ScrollView>
								</>
							)}
						</>
					) : (
						<NoDeviceComponent />
					)}
				</View>
			)}
		</SafeAreaView>
	);
};
const styles = StyleSheet.create({
	safeArea: {
		flex: 1,
	},
	filterOverlay: {
		flex: 1,
	},
	hintRow: {
		alignItems: "center",
		marginBottom: 12,
	},
	hintPill: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		backgroundColor: "rgba(255,255,255,0.75)",
		borderRadius: 20,
		paddingHorizontal: 14,
		paddingVertical: 6,
	},
	hintText: { fontSize: 13, color: "#8A8A8A" },
	section: {
		paddingHorizontal: 16,
		marginBottom: 16,
	},
	chartCard: {
		borderRadius: 16,
		paddingTop: 20,
		paddingHorizontal: 16,
		paddingBottom: 12,
		shadowColor: "#F1EBE6",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.07,
		shadowRadius: 6,
		elevation: 8,
	},
});
export default Active_Duration_Screen;
