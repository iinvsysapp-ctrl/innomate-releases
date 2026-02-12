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
import { View, StyleSheet, Text, TouchableOpacity, BackHandler, Platform } from "react-native";

import { useDispatch, useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";

// Custom components
import MonthDropdown from "./Components/MonthDropDown";
import SummaryCards from "./Components/SummaryCards";
import ChartTabs from "./Components/ChartTabs";
import BarChart from "./Components/BarChart";
import Header from "./Components/Header";
import BreadcrumbWithFilter from "./Components/BreadcrumbWithFilter";
import FilterScreen from "./Components/Filter";
import LoaderComponent from "../Application_Configuration_Modules/Component_Layer/LoaderPage/loader_component";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";

// Configs and utils
import { displayValue, getMonthStartEpoch, groupDataByWeek } from "./Utils";
import { APP_CONFIG, SUB_URL } from "../constants";
import { AuthContext } from "../Store/context";
import { useResponsive } from "../config/responsiveConvert";
import {
	CHILD_FONT_SIZE,
	FONT_FAMILY_BOLD,
	FONT_FAMILY_REGULAR,
	PRIMARY_COLOR,
	TEXT_FONT_SIZE,
} from "../config/theme";
import { apiService } from "../Application_Configuration_Modules/api/api_service";

import BackIcon_Component from "../UserControl_Management/components/back_icon";
import { elementProps } from "../helper/elementid";
import DialogService from "../Application_Configuration_Modules/Component_Layer/DialogBox/popUpClass";
import { analyticsCardUpdate } from "../Redux_Architecture/actions";
import BreadCrumbRight from "../Analytics/SvgIcon/BreadCrumbRightIcon";
import { toPascalCase } from "../UserControl_Management/helper";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import { getDeviceTimeZone } from "../Application_Configuration_Modules/pojoFile/common_pojo";
import ExportStatistics_Screen from "./export_statistics";
import { getDeviceZone } from "../Application_Configuration_Modules/Utility_Layer/home_helper";

const summaryCardsStaticData = [
	{ label: "Energy Usage", value: 0, unit: "Units", key: "energy", magnitude: "" },
	{ label: "Energy Duration", value: 0, key: "duration", unit: "mins", magnitude: "" },
	//  { label: "Active Duration", value: 0, unit: "mins", key: "active", magnitude: "" },
];

const analyticsReducer = (state, action) => {
	switch (action.type) {
		case "SET_ALL":
			return { ...state, ...action.payload };
		default:
			return state;
	}
};

const filterReducer = (state, action) => {
	switch (action.type) {
		case "SET_ALL":
			return { ...state, ...action.payload };
		default:
			return state;
	}
};

const AnalyticsMain = ({ navigation, route }) => {
	const { app_theme } = useSelector((state) => state.App_Theme);
	const { analytics_card_update } = useSelector((state) => state.AnalyticsUpdateState);
	const shareScreenInfo = useSelector((state) => state.Share_Screen.shareScreen);

	const { isTablet } = useSelector((state) => state.SystemInfo);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const Dispatch = useDispatch();

	const { loginState } = useContext(AuthContext);
	const { userDetails } = loginState;
	const didFetchRef = useRef(false);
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
	const [deviceRegion, setDeviceRegion] = useState("UTC");
	const [showExport, setShowExport] = useState(false);
	const [deviceInstall, setDeviceInstall] = useState(route.params?.deviceInstallation || {});

	const updateAnalytics = (payload) => dispatchAnalytics({ type: "SET_ALL", payload });
	const updateFilter = (payload) => dispatchFilter({ type: "SET_ALL", payload });

	const buildApiPayload = async (
		selected,
		endEpoch,
		startEpoch,
		deviceRegion,
		installationEpoch,
	) => {
		if (!selected) return null;
		let deviceTimeZone = installationEpoch
			? { installationEpoch: installationEpoch, timezone: deviceRegion }
			: getDeviceTimeZone();
		let data = {
			endEpoch: endEpoch,
			startEpoch:
				Math.floor(deviceTimeZone?.installationEpoch / 1000) > startEpoch
					? Math.floor(deviceTimeZone?.installationEpoch / 1000)
					: Math.floor(startEpoch),
			user_id: userDetails?.user_id,
			shared: false,
			timezone: deviceRegion || deviceTimeZone?.timezone,
		};
		if (shareScreenInfo?.isSharedScreen) {
			data = { ...data, shared: true, assignedFrom: shareScreenInfo.user_id };
		}
		if (selected.device_id && selected.switch_id) {
			return {
				...data,
				locationIds: [selected.device_id],
				switchId: selected.switch_id,
				node_type: selected?.node_type || "1",
			};
		} else if (selected.device_id) {
			return { ...data, locationIds: [selected.device_id] };
		} else if (selected.selected) {
			const { _id, type } = selected.selected;
			return { ...data, locationIds: [_id], loc_type: type };
		}
		return data;
	};
	const buildApiPayloadForShareUserCheck = async (
		endEpoch,
		shareInfo,
		startEpoch,
		deviceRegion,
		installationEpoch,
	) => {
		let deviceTimeZone = installationEpoch
			? { installationEpoch: installationEpoch, timezone: deviceRegion }
			: getDeviceTimeZone();

		let data = {
			endEpoch: endEpoch,
			startEpoch:
				Math.floor(deviceTimeZone?.installationEpoch / 1000) > startEpoch
					? Math.floor(deviceTimeZone?.installationEpoch / 1000)
					: Math.floor(startEpoch),
			user_id: userDetails?.user_id,
			shared: false,
			timezone: deviceRegion || deviceTimeZone?.timezone,
		};
		if (shareInfo?.isSharedScreen) {
			data = { ...data, shared: true, assignedFrom: shareInfo.user_id };
		}
		return data;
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
		const payloadData = filter
			? await buildApiPayload(filter, endEpoch, startEpoch, deviceRegion, installationEpoch)
			: await buildApiPayloadForShareUserCheck(
					endEpoch,
					shareInfo,
					startEpoch,
					deviceRegion,
					installationEpoch,
				);
		const payload = {
			url: SUB_URL.ANALYTICS_GET_CUMMULATION,
			data: payloadData,
			method: "post",
			baseUrl: APP_CONFIG.BASEURL1,
		};
		if (!payloadData?.timezone) {
			updateAnalytics({
				pairedDevice: "No associated devices found for you at the selected location.",
			});
			setLoader(false);
			return;
		}
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const merged = summaryCardsStaticData.map((item) => {
				const match = response.data[item.key];

				if (item.key == "duration") {
					return match;
				} else {
					return match
						? { ...item, value: match.value, unit: match.unit, magnitude: match.magnitude }
						: item;
				}
			});

			updateAnalytics({
				summaryCards: merged,
				selectedUsageTab: analytics_card_update?.cardData || "energy",
				pairedDevice: "",
			});
			await getSessionData(
				endEpoch,
				analytics_card_update?.cardData || "energy",
				filter,
				shareInfo,
				startEpoch,
				deviceRegion,
				installationEpoch,
			);
		}
		if (response?.status == 409) {
			updateAnalytics({
				pairedDevice: "No associated devices found for you at the selected location.",
			});
		}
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
			? await buildApiPayload(filter, endEpoch, startEpoch, deviceRegion, installationEpoch)
			: await buildApiPayloadForShareUserCheck(
					endEpoch,
					shareInfo,
					startEpoch,
					deviceRegion,
					installationEpoch,
				);
		sessionData.usage_type = type;
		if (!sessionData?.timezone) {
			updateAnalytics({
				pairedDevice: "No associated devices found for you at the selected location.",
			});
			setLoader(false);
			return;
		}

		const payload = {
			url: SUB_URL.ANALYTICS_GET_MONTHlY_SESSION,
			data: sessionData,
			method: "post",
			baseUrl: APP_CONFIG.BASEURL1,
		};

		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const getLocalDevZone = getDeviceTimeZone();
			saveConsole("GET POJO getLocalDevZone===>", getLocalDevZone);
			setDeviceRegion(getLocalDevZone || "UTC");
			const result = groupDataByWeek(response.data?.data, type, getLocalDevZone?.timezone);
			const tabKeys = Object.keys(result);

			updateAnalytics({
				chartData: result,
				tabLabels: tabKeys.map((key) => ({ key, label: key })),
				selectedTab: tabKeys[0],
				nodeConfig: sessionData?.node_type === "2" ? "2" : "1",
			});
			updateFilter({ active: false });
		}
		setLoader(false);
	};

	const handleRefreshStatus = async (e) => {
		updateAnalytics({ selectedUsageTab: analytics_card_update?.cardData || "energy" });
		const { device_id, switchId, cardData } = analytics_card_update || {};
		const objectData =
			cardData == "duration"
				? { device_id, switch_id: switchId, node_type: "1" }
				: filterState.urlObject;
		let deviceTimeZone = deviceInstall?.installationEpoch ? deviceInstall : getDeviceTimeZone();
		let monthStart = getMonthStartEpoch(new Date().getTime(), deviceTimeZone?.timezone);
		setSelectedMonthEpoch(new Date().getTime());
		retriveAnayticsData(
			Math.floor(new Date().getTime() / 1000),
			analytics_card_update?.cardData || "energy",
			objectData,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			deviceTimeZone?.timezone,
			deviceTimeZone?.installationEpoch,
		);
	};

	const handleMonthFunc = (endEpoch) => {
		updateAnalytics({ selectedUsageTab: analytics_card_update?.cardData || "energy" });
		const { device_id, switchId, cardData } = analytics_card_update || {};
		const objectData =
			cardData == "duration"
				? { device_id, switch_id: switchId, node_type: "1" }
				: filterState.urlObject;
		let deviceTimeZone = deviceInstall?.installationEpoch ? deviceInstall : getDeviceTimeZone();
		let monthStart = getMonthStartEpoch(endEpoch, deviceTimeZone?.timezone);
		retriveAnayticsData(
			Math.floor(endEpoch / 1000),
			analytics_card_update?.cardData || "energy",
			objectData,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			deviceTimeZone?.timezone,
			deviceTimeZone?.installationEpoch,
		);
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
		setSelectedMonthEpoch(new Date().getTime());
		updateAnalytics({ selectedUsageTab: "energy" });
		let monthStart = getMonthStartEpoch(new Date().getTime(), deviceInstallation?.timezone);
		retriveAnayticsData(
			Math.floor(new Date().getTime() / 1000),
			"energy",
			selectIdObject,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			deviceInstallation?.timezone,
			deviceInstallation?.installationEpoch,
		);
		setFilterSelected(true);
	};

	const apiFunctionCall = () => {
		didFetchRef.current = true;
		const now = new Date().getTime();
		setSelectedMonthEpoch(now);
		updateAnalytics({ nodeConfig: "1" });
		updateFilter({ data: [], urlObject: null });
		const { device_id, switchId, cardData } = analytics_card_update || {};

		const objectData =
			cardData == "duration" ? { device_id, switch_id: switchId, node_type: "1" } : null;
		let deviceTimeZone = deviceInstall?.installationEpoch ? deviceInstall : getDeviceTimeZone();
		let monthStart = getMonthStartEpoch(now, deviceTimeZone?.timezone);
		retriveAnayticsData(
			Math.floor(now / 1000),
			cardData || "energy",
			objectData,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			deviceTimeZone?.timezone,
			deviceTimeZone?.installationEpoch,
		);
	};
	useEffect(() => {
		if (analytics_card_update?.cardData == "duration") {
			updateFilter({ urlObject: null });
		}
	}, [analytics_card_update?.cardData]);

	const getPayload = () => {
		let payload = {};
		if (shareScreenInfo?.isSharedScreen) {
			payload = {
				shared: true,
				assignedFrom: shareScreenInfo.user_id,
				user_id: userDetails?.user_id,
			};
		} else {
			payload = { shared: false, user_id: userDetails?.user_id };
		}
		return payload;
	};

	useFocusEffect(
		useCallback(() => {
			let getDeviceTimezone = getDeviceTimeZone();
			if (!getDeviceTimezone?.timezone) {
				getDeviceZone(getPayload());
			}
			if (!didFetchRef.current && !filterState.urlObject) {
				apiFunctionCall();
			}
			return async () => {
				didFetchRef.current = false;
				setShowExport(false);
				Dispatch(
					analyticsCardUpdate({
						cardData: "energy",
						// refreshTimer: 0,
						// device_id: null,
						// switchId: null,
					}),
				);
			};
		}, [shareScreenInfo, analytics_card_update?.cardData, filterState.urlObject]),
	);

	useFocusEffect(
		useCallback(() => {
			return () => {
				setDeviceInstall({});
				navigation.setParams({ breadcum: [] });
				updateFilter({ active: false, data: [], urlObject: null, breadcrumb: [] });
			};
		}, [navigation]),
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
													selectIndex={analyticsState.selectedUsageTab}
													onMonthChangeFunc={handleMonthFunc}
													onMonthChange={setSelectedMonthEpoch}
													selectedMonthEpoch={selectedMonthEpoch}
													cardData={analytics_card_update?.cardData}
													deviceRegion={deviceRegion}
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
									<View {...elementProps("AnalyticsMain_NoDeviceFound")}>
										{/* {filterState.urlObject && ( */}
										{/* <BreadcrumbWithFilter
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
										/> */}
										{/* )} */}
										<View
											style={{
												height: "90%",
												alignItems: "center",
												justifyContent: "center",
												gap: 10,
											}}
										>
											<Text
												style={{
													fontFamily: FONT_FAMILY_REGULAR,
													fontSize: rfFromPx(isTablet ? 22 : 16),
													color: "#797979",
												}}
												{...elementProps("AnalyticsMain_NoDeviceFound_Text")}
											>
												No device found
											</Text>
										</View>
									</View>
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
										const now = new Date().getTime();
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
