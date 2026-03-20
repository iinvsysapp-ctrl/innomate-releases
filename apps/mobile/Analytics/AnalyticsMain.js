// React & React Native imports
import React, {
	useReducer,
	useMemo,
	useEffect,
	useCallback,
	useRef,
	useContext,
	useState,
} from "react";
import { View, StyleSheet, Text, BackHandler, Platform } from "react-native";

import { useDispatch, useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";

// Custom components
import SummaryCards from "./Components/SummaryCards";
import ChartTabs from "./Components/ChartTabs";
import BarChart from "./Components/BarChart";
import Header from "./Components/Header";
import BreadcrumbWithFilter from "./Components/BreadcrumbWithFilter";
import FilterScreen from "./Components/Filter";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";

// Configs and utils
import {
	getCurrentEpoch,
	getMonthStartEpoch,
	getUserBasedPayload,
	groupDataByWeek,
	setAnalyticsCard,
	getCummulationAPI,
	getMonthlySessionAPI,
	analyticsReducer,
	filterReducer,
	filterAPIPayload,
	nonFilterAPIPayload,
	getDeviceZone,
	getDeviceTimeZone,
} from "@packages/shared";
import { APP_CONFIG } from "../constants";
import { AuthContext } from "../Store/context";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../config/theme";
import { apiService } from "../Application_Configuration_Modules/api/api_service";

import BackIcon_Component from "../UserControl_Management/components/back_icon";
import { elementProps } from "../helper/elementid";
import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import ExportStatistics_Screen from "./export_statistics";
// import { getDeviceZone } from "../Application_Configuration_Modules/Utility_Layer/home_helper";

import NoDeviceComponent from "./Components/noDeviceComponent";

const summaryCardsStaticData = [
	{ label: "Energy Usage", value: 0, unit: "Units", key: "energy", magnitude: "" },
	{ label: "Water Usage", value: 0, key: "water", unit: "litres", magnitude: "" },
];

const ENERGY = "energy";
const WATER = "water";

const NoDeviceFound = "No associated devices found for you at the selected location.";

const AnalyticsMain = ({ navigation, route }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const Dispatch = useDispatch();

	const { loginState } = useContext(AuthContext);
	const [FilterSelected, setFilterSelected] = useState(false);
	const [showPopUp, setShowPopUp] = useState(false);

	const [analyticsState, dispatchAnalytics] = useReducer(analyticsReducer, {
		summaryCards: summaryCardsStaticData,
		selectedUsageTab: "energy",
		tabLabels: [],
		selectedTab: "",
		chartData: {},
		nodeConfig: "1",
		pairedDevice: "",
	});

	const [filterState, dispatchFilter] = useReducer(filterReducer, {
		active: false,
		data: [],
		urlObject: null,
		breadcrumb: [],
	});

	const [loader, setLoader] = useState(false);
	const [selectedMonthEpoch, setSelectedMonthEpoch] = useState(0);
	const [showExport, setShowExport] = useState(false);
	const [deviceInstall, setDeviceInstall] = useState(route.params?.deviceInstallation || {});
	const user_id = useSelector((state) => state.user_state.user_id);
	const [oldestDeviceTime, setOldestDeviceTime] = useState({});

	const updateAnalytics = (payload) => dispatchAnalytics({ type: "SET_ALL", payload });
	const updateFilter = (payload) => dispatchFilter({ type: "SET_ALL", payload });

	const retriveAnayticsData = async (
		endEpoch,
		type,
		filter,
		shareInfo,
		startEpoch,
		deviceRegion,
		installationEpoch,
		summaryCards = analyticsState.summaryCards,
	) => {
		let payloadData = filter
			? await filterAPIPayload(
					filter,
					endEpoch,
					startEpoch,
					deviceRegion,
					installationEpoch,
					user_id,
					shareScreenInfo,
			  )
			: await nonFilterAPIPayload(
					endEpoch,
					shareInfo,
					startEpoch,
					deviceRegion,
					installationEpoch,
					user_id,
			  );
		payloadData.usage_type = type;
		if (!payloadData?.timezone) {
			updateAnalytics({ pairedDevice: NoDeviceFound });
			setLoader(false);
			return;
		}

		const responseData = await getCummulationAPI(payloadData);
		if (!responseData) return;

		const merged = summaryCards.map((item) => {
			const match = responseData;
			return match
				? { ...item, value: match.value, unit: match.unit, magnitude: match.magnitude }
				: item;
		});

		updateAnalytics({ summaryCards: merged, pairedDevice: "" });
		await getSessionData(
			endEpoch,
			type,
			filter,
			shareInfo,
			startEpoch,
			deviceRegion,
			installationEpoch,
		);
		setLoader(false);
	};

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
		let sessionData = filter
			? await filterAPIPayload(
					filter,
					endEpoch,
					startEpoch,
					deviceRegion,
					installationEpoch,
					user_id,
					shareScreenInfo,
			  )
			: await nonFilterAPIPayload(
					endEpoch,
					shareInfo,
					startEpoch,
					deviceRegion,
					installationEpoch,
					user_id,
			  );

		sessionData.usage_type = type;
		if (!sessionData?.timezone) {
			updateAnalytics({ pairedDevice: NoDeviceFound });
			setLoader(false);
			return;
		}
		const responseData = await getMonthlySessionAPI(sessionData);
		if (!responseData) return;
		console.log("responseData +++" + JSON.stringify(responseData));

		const result = groupDataByWeek(responseData, type, deviceRegion);
		const tabKeys = Object.keys(result);
		console.log("tabKeys" + JSON.stringify(tabKeys));

		updateAnalytics({
			chartData: result,
			tabLabels: tabKeys.map((key) => ({ key, label: key })),
			selectedTab: tabKeys[0],
			nodeConfig: sessionData?.node_type === "2" ? "2" : "1",
		});
		setLoader(false);
	};

	const proccessData = (epoch, deviceInstallTime, summaryCards) => {
		const objectData = filterState.urlObject ?? null;
		const monthStart = getMonthStartEpoch(epoch, deviceInstallTime?.timezone);
		retriveAnayticsData(
			Math.floor(epoch / 1000),
			analytics_card_update?.cardData || ENERGY,
			objectData,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			deviceInstallTime?.timezone,
			deviceInstallTime?.installationEpoch,
			summaryCards,
		);
	};

	const handleRefreshStatus = async (e) => {
		let currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		proccessData(currentEpoch, oldestDeviceTime);
	};

	const handleMonthFunc = (endEpoch) => {
		proccessData(endEpoch, oldestDeviceTime);
	};

	const buildBreadcrumbs = (nodes) =>
		nodes
			.filter((node) => node?.selected)
			.map((node) => ({ label: node.selected.name, id: node.selected._id }));

	const onFilterSubmitFun = async (
		selectIdObject,
		filteredObject,
		isSwitchSelected = false,
		deviceInstallation = {},
	) => {
		setShowPopUp(isSwitchSelected);
		updateFilter({
			data: filteredObject,
			urlObject: selectIdObject,
			breadcrumb: buildBreadcrumbs(filteredObject),
			active: false,
		});
		setDeviceInstall(deviceInstallation);
		setSelectedMonthEpoch(Date.now());
		updateAnalytics({ selectedUsageTab: "energy" });
		let monthStart = getMonthStartEpoch(Date.now(), deviceInstallation?.timezone);
		retriveAnayticsData(
			Math.floor(Date.now() / 1000),
			"energy",
			selectIdObject,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			deviceInstallation?.timezone,
			deviceInstallation?.installationEpoch,
		);
		setFilterSelected(true);
	};

	const fetchData = async (summaryCards) => {
		setLoader(true);
		const currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		const oldestDeviceTimeZone = await getDeviceZone(getUserBasedPayload());
		setOldestDeviceTime(oldestDeviceTimeZone);
		proccessData(currentEpoch, oldestDeviceTimeZone, summaryCards);
	};

	useFocusEffect(
		useCallback(() => {
			if (!analyticsState.summaryCards.length) return;
			fetchData(analyticsState.summaryCards);
		}, [analytics_card_update?.cardData]),
	);

	const getStatisticsType = async () => {
		// const responseData = await getIsWaterAPI();
		const responseData = { is_water: true };
		const cards = responseData?.is_water ? summaryCardsStaticData : [summaryCardsStaticData[0]];
		updateAnalytics({ summaryCards: cards });
		return cards;
	};

	useFocusEffect(
		useCallback(() => {
			const init = async () => {
				const cards = await getStatisticsType();
				await fetchData(cards);
			};
			init();
		}, []),
	);

	useEffect(() => {
		if ((showPopUp && analyticsState.nodeConfig == "2") || analyticsState.nodeConfig == "3") {
			DialogService.show({
				model: 3,
				title: "Alert",
				desc:
					"Selected switch-level analytics will provide approximate insights with ~50% accuracy",
				but2Text: "Ok",
				but2Func: () => {
					setShowPopUp(false);
				},
			});
		}
	}, [showPopUp, analyticsState.nodeConfig]);

	useFocusEffect(
		useCallback(() => {
			const handleBackAction = () => {
				// if (analytics_card_update?.cardData === "duration") {

				navigation.goBack();
				// } else {
				// 	navigation.navigate("Home");
				// }
				return true;
			};

			if (Platform.OS === "android") {
				const backHandler = BackHandler.addEventListener("hardwareBackPress", handleBackAction);

				return () => backHandler.remove();
			}

			const unsubscribe = navigation.addListener("beforeRemove", (e) => {
				if (filterState.active) {
					e.preventDefault();
					updateFilter({ active: false });
				}
			});

			return unsubscribe;
		}, [filterState.active, navigation]),
	);

	const chart = useMemo(
		() => analyticsState.chartData[analyticsState.selectedTab] || [],
		[analyticsState],
	);

	const styles = StyleSheet.create({
		safeArea: { flex: 1 },
		container: { flex: 1, width: "90%", alignSelf: "center" },
		nodeDesContainer: {
			paddingVertical: hpFromPx(10),
			// paddingHorizontal: wpFromPx(20)
		},
		doneButton: {
			marginTop: 10,
			alignItems: "center",
			justifyContent: "center",
		},
		doneButtonText: {
			color: PRIMARY_COLOR,
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 22 : 16),
			textDecorationLine: "underline",
		},
		breadcrumbRow: {
			flexDirection: "row",
			alignItems: "center",
			paddingVertical: hpFromPx(20),
			backgroundColor: "red",
		},
		breadcrumbText: {
			color: "#797979",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			marginHorizontal: wpFromPx(2),
		},
	});

	return (
		<View
			{...elementProps("AnalyticsMain_SafeArea")}
			style={[styles.safeArea, { backgroundColor: app_theme.background }]}
		>
			{/* {loader ? (
    <SkeletonLoader type="analytics" />
  ) : (
    <> */}

			{analyticsState.pairedDevice !=
			"No associated devices found for you at the selected location." ? (
				<Header
					title={filterState.active ? "Filter" : showExport ? "Download Report" : "Statistics"}
					onBack={() =>
						filterState.active
							? updateFilter({ active: false })
							: showExport
							? setShowExport(false)
							: navigation.navigate("Home")
					}
					onFilter={() => {
						// navigation.navigate("exportStatistics", {
						// 	filterState: filterState?.data,
						// 	statisticsType: analytics_card_update?.cardData,
						// });
						setShowExport(true);
						// updateFilter({ active: true })
					}}
					filter={filterState.active || showExport}
					app_theme={app_theme}
					{...elementProps("AnalyticsMain_Header")}
				/>
			) : (
				<BackIcon_Component
					{...elementProps("BackIcon_component_Analytics")}
					navigation={navigation}
					title={"Statistics"}
				/>
			)}

			{loader ? (
				<SkeletonLoader type="analytics" />
			) : (
				<>
					<View style={styles.container} {...elementProps("AnalyticsMain_Container")}>
						{!filterState.active ? (
							<>
								{analyticsState.pairedDevice !=
								"No associated devices found for you at the selected location." ? (
									<View
										{...elementProps("AnalyticsMain_Content")}
										style={{ height: showExport ? "100%" : "90%" }}
									>
										{showExport ? (
											<ExportStatistics_Screen
												statisticsType={analytics_card_update?.cardData}
												hideExport={() => setShowExport(false)}
											/>
										) : (
											<>
												<BreadcrumbWithFilter
													breadcrumb={
														route?.params?.breadcum?.length > 0
															? route?.params?.breadcum
															: filterState?.breadcrumb
													}
													urlObject={filterState.urlObject}
													onFilterClick={() => {
														updateFilter({ active: true });
													}}
													app_theme={app_theme}
													showFilterReset={true}
													cardData={analytics_card_update?.cardData}
													{...elementProps("AnalyticsMain_Breadcrumb")}
												/>
												<SummaryCards
													cards={analyticsState.summaryCards}
													onClick={handleRefreshStatus}
													app_theme={app_theme}
													onMonthChangeFunc={handleMonthFunc}
													onMonthChange={setSelectedMonthEpoch}
													selectedMonthEpoch={selectedMonthEpoch}
													cardData={analytics_card_update?.cardData}
													deviceRegion={oldestDeviceTime}
													onTabChange={(e) => {
														Dispatch(setAnalyticsCard({ cardData: e }));
													}}
												/>

												<ChartTabs
													tabs={analyticsState.tabLabels}
													selectedTab={analyticsState.selectedTab}
													onTabChange={(e) => updateAnalytics({ selectedTab: e })}
													app_theme={app_theme}
													{...elementProps("AnalyticsMain_ChartTabs")}
												/>
												<BarChart
													{...elementProps("AnalyticsMain_BarChart")}
													data={chart}
													selectedUsageTab={analyticsState.selectedUsageTab}
													filter={filterState.urlObject}
												/>
											</>
										)}
									</View>
								) : (
									<NoDeviceComponent />
								)}
							</>
						) : (
							<View style={{ flex: 1 }} {...elementProps("AnalyticsMain_FilterScreenContainer")}>
								<FilterScreen
									filterData={filterState.data}
									onFilterSubmitFun={onFilterSubmitFun}
									urlObject={filterState.urlObject}
									{...elementProps("AnalyticsMain_FilterScreen")}
									onFilterReset={() => {
										setDeviceInstall({});
										updateFilter({ urlObject: null, data: [], breadcrumb: [] });
										//  setAnalyticsFilter({ urlObject: null, data: [], breadcrumb: [] });
										const now = Date.now();
										setSelectedMonthEpoch(now);
										updateAnalytics({ nodeConfig: "1" });
										let deviceTimeZone = getDeviceTimeZone();
										let monthStart = getMonthStartEpoch(now, deviceTimeZone?.timezone);
										retriveAnayticsData(
											Math.floor(now / 1000),
											"energy",
											null,
											shareScreenInfo,
											Math.floor(monthStart / 1000),
											deviceTimeZone?.timezone,
											deviceTimeZone?.installationEpoch,
										);
									}}
									deviceInstallationEpoch={deviceInstall}
								/>
							</View>
						)}
					</View>
				</>
			)}
		</View>
	);
};

export default AnalyticsMain;
