import { useCallback, useContext, useMemo, useReducer, useState } from "react";
import { SafeAreaView, Text, View } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { elementProps } from "../helper/elementid";
import ExportStatistics_Screen from "./export_statistics";
import Header from "./Components/Header";
import BreadcrumbWithFilter from "./Components/BreadcrumbWithFilter";
import SummaryCards from "./Components/SummaryCards";
import {
	analyticsReducer,
	filterAPIPayload,
	nonFilterAPIPayload,
} from "@packages/shared/src/statistics_module/statistics_helper";
import { getDeviceTimeZone } from "../Application_Configuration_Modules/pojoFile/common_pojo";
import { getMonthStartEpoch, groupDataByWeek } from "@packages/shared";
import { AuthContext } from "../Store/context";
import {
	getCummulationAPI,
	getMonthlySessionAPI,
} from "@packages/shared/src/statistics_module/statistics_api";
import { setAnalyticsCard } from "@packages/shared/src/redux/slice/analytics_slice";
import ChartTabs from "./Components/ChartTabs";
import BarChart from "./Components/BarChart";
import { useFocusEffect } from "@react-navigation/native";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import { useResponsive } from "../config/responsiveConvert";
import { getCurrentEpoch } from "@packages/shared/src/statistics_module/statistics_utils";

const summaryCardsStaticData = [
	{ label: "Active Duration", value: 0, key: "duration", unit: "mins", magnitude: "" },
];

const DURATION = "duration";
const NoDeviceFound = "No associated devices found for you at the selected location.";

const Active_Duration_Screen = ({ navigation, route }) => {
	const [loader, setLoader] = useState(false);
	const [showExport, setShowExport] = useState(false);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [selectedMonthEpoch, setSelectedMonthEpoch] = useState(0);
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const { loginState } = useContext(AuthContext);
	const { userDetails } = loginState;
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
			userDetails,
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
		const payloadData = await filterAPIPayload(
			filter,
			endEpoch,
			startEpoch,
			deviceRegion,
			installationEpoch,
			userDetails,
			shareScreenInfo,
		);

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
			const match = responseData[item.key];

			if (item.key == "duration") {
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

	const handleRefreshStatus = () => {
		setSelectedMonthEpoch(currentEpoch);
		let currentEpoch = getCurrentEpoch();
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
						cardData: "energy",
					}),
				);
				setShowExport(false);
			};
		}, []),
	);

	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: app_theme.background }}>
			<Header
				title={showExport ? "Download Report" : "Statistics"}
				onBack={() => (showExport ? setShowExport(false) : navigation.goBack())}
				onFilter={() => {
					setShowExport(true);
				}}
				filter={false}
				app_theme={app_theme}
				{...elementProps("ActiveDuration_Header")}
			/>
			{loader ? (
				<SkeletonLoader type="analytics" />
			) : (
				<View style={{ flex: 1, paddingHorizontal: wpFromPx(20) }}>
					{analyticsState.pairedDevice != NoDeviceFound ? (
						<>
							{showExport ? (
								<ExportStatistics_Screen
									statisticsType={DURATION}
									hideExport={() => setShowExport(false)}
								/>
							) : (
								<>
									<BreadcrumbWithFilter
										breadcrumb={route?.params?.breadcum?.length > 0 ? route?.params?.breadcum : ""}
										onFilterClick={() => {}}
										app_theme={app_theme}
										showFilterReset={true}
										cardData={DURATION}
										{...elementProps("activeDuration_Breadcrumb")}
									/>

									<SummaryCards
										cards={analyticsState.summaryCards}
										onClick={handleRefreshStatus}
										app_theme={app_theme}
										onMonthChangeFunc={handleMonthFunc}
										onMonthChange={setSelectedMonthEpoch}
										selectedMonthEpoch={selectedMonthEpoch}
										cardData={analytics_card_update?.cardData}
										deviceRegion={deviceRegion}
										onTabChange={(e) => {}}
									/>

									<ChartTabs
										tabs={analyticsState.tabLabels}
										selectedTab={analyticsState.selectedTab}
										onTabChange={(e) => updateAnalytics({ selectedTab: e })}
										app_theme={app_theme}
										{...elementProps("ActiveDuration_ChartTabs")}
									/>
									<BarChart
										{...elementProps("ActiveDuration_BarChart")}
										data={chart}
										selectedUsageTab={analyticsState.selectedUsageTab}
									/>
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
export default Active_Duration_Screen;
