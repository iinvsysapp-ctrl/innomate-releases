import React, { useReducer, useMemo, useCallback, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useFocusEffect } from "@react-navigation/native";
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
	getIsWaterAPI,
	ENERGY,
	WATER,
	useTheme,
	ThunderIcon,
	WaterIcon,
	elementProps,
	KebabMenuIcon,
	getStatisticsFilterData,
	setStatisticsFilterData,
	getDeviceTimeZone,
	NetworkErrorScreen,
} from "@packages/shared";
import { rfFromPx, wpFromPx } from "../config/responsiveConvert";
import NoDeviceComponent from "./Components/noDeviceComponent";
import BarChart from "./Components/BarChart";
import SummaryCards from "./Components/SummaryCards";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../config/theme";
import NewFilterIcon_SVG from "./SvgIcon/newFilterIconSvg";
import DownloadIcon_SVG from "./SvgIcon/downloadIconSvg";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import ChartTabs from "./Components/ChartTabs";
import BreadcrumbWithFilter from "./Components/BreadcrumbWithFilter";
import AppScrollView from "../utils/AppScrollview";
import HeaderComponent from "../components/header_component";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../utils/Utils";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const summaryCardsStaticData = [
	{ label: "Energy Usage", value: 0, unit: "Units", key: ENERGY, magnitude: "" },
	{ label: "Water Usage", value: 0, unit: "litres", key: WATER, magnitude: "" },
];
const NoDeviceFound = "No associated devices found for you at the selected location.";

const AnalyticsMain = ({ navigation, route }) => {
	const { theme } = useTheme();

	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);

	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const user_id = useSelector((state) => state.user_state.user_id);
	const Dispatch = useDispatch();
	const [loader, setLoader] = useState(false);
	const [error, setError] = useState(null);
	const [selectedMonthEpoch, setSelectedMonthEpoch] = useState(0);
	const [oldestDeviceTime, setOldestDeviceTime] = useState({});

	const [analyticsState, dispatchAnalytics] = useReducer(analyticsReducer, {
		summaryCards: [summaryCardsStaticData[0]],
		selectedUsageTab: ENERGY,
		tabLabels: [],
		selectedTab: "",
		chartData: {},
		nodeConfig: "1",
		pairedDevice: "",
	});

	const [filterState, dispatchFilter] = useReducer(filterReducer, {
		active: false,
		data: [],
		breadcrumb: [],
	});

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
		if (!responseData) {
			setError(new Error("Network error"));
			setLoader(false);
			return;
		}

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
		if (!responseData) {
			setError(new Error("Network error"));
			return;
		}

		const result = groupDataByWeek(responseData, type, deviceRegion);
		const tabKeys = Object.keys(result);

		updateAnalytics({
			chartData: result,
			tabLabels: tabKeys.map((key) => ({ key, label: key })),
			selectedTab: tabKeys[0],
			nodeConfig: sessionData?.node_type === "2" ? "2" : "1",
		});
		setLoader(false);
	};

	const handleRefresh = () => {
		setLoader(true);
		let currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		proccessData(currentEpoch, oldestDeviceTime, analyticsState.summaryCards);
	};

	const proccessData = (epoch, deviceInstallTime, summaryCards) => {
		const objectData = getStatisticsFilterData() || null;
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

	const fetchData = async (summaryCards) => {
		setLoader(true);
		setError(null);
		try {
			const currentEpoch = getCurrentEpoch();
			setSelectedMonthEpoch(currentEpoch);
			const oldestDeviceTimeZone = await getDeviceZone(getUserBasedPayload());
			setOldestDeviceTime(oldestDeviceTimeZone);
			proccessData(currentEpoch, oldestDeviceTimeZone, summaryCards);
		} catch (err) {
			setError(err);
			setLoader(false);
		}
	};

	const getStatisticsType = async () => {
		const responseData = await getIsWaterAPI(shareScreenInfo);
		const cards = responseData?.is_water_available
			? summaryCardsStaticData
			: [summaryCardsStaticData[0]];
		updateAnalytics({ summaryCards: cards });
		return cards;
	};

	const retryFetch = useCallback(async () => {
		setError(null);
		const cards = await getStatisticsType();
		await fetchData(cards);
	}, []);

	const handleMonthFunc = (endEpoch) => {
		setLoader(true);
		proccessData(endEpoch, oldestDeviceTime, analyticsState.summaryCards);
	};

	useFocusEffect(
		useCallback(() => {
			setLoader(true);
			const init = async () => {
				let filterData = getStatisticsFilterData();
				const cards = await getStatisticsType();
				if (filterData) {
					handleFilter(filterData, cards);
				} else {
					await fetchData(cards);
				}
			};
			init();
		}, [analytics_card_update?.cardData]),
	);

	const chart = useMemo(
		() => analyticsState.chartData[analyticsState.selectedTab] || [],
		[analyticsState],
	);

	const hasNoDevice = analyticsState.pairedDevice === NoDeviceFound;

	const handleFilter = (data, cards) => {
		let currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		let deviceOldestTime = getDeviceTimeZone();
		const monthStart = getMonthStartEpoch(currentEpoch, deviceOldestTime?.timezone);
		Dispatch(setAnalyticsCard({ cardData: data?.selectedType }));
		retriveAnayticsData(
			Math.floor(currentEpoch / 1000),
			data?.selectedType || ENERGY,
			data,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			deviceOldestTime?.timezone,
			deviceOldestTime?.installationEpoch,
			cards,
		);
		updateFilter({ breadcrumb: data?.breadcrumb, data: data, active: false });
	};

	const handleResetFilter = () => {
		setStatisticsFilterData("");
		setLoader(true);
		updateFilter({ breadcrumb: [], data: "" });
		const currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		const monthStart = getMonthStartEpoch(currentEpoch, oldestDeviceTime?.timezone);
		retriveAnayticsData(
			Math.floor(currentEpoch / 1000),
			analytics_card_update?.cardData || ENERGY,
			null,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			oldestDeviceTime?.timezone,
			oldestDeviceTime?.installationEpoch,
			analyticsState.summaryCards,
		);
	};

	let MenuList = [
		{
			label: "Filter",
			icon: NewFilterIcon_SVG,
			onPress: () => {
				navigation.navigate("filter", {
					initialFilter: getStatisticsFilterData() && filterState.data,
				});
			},
		},
		{
			label: "Download Report",
			icon: DownloadIcon_SVG,
			onPress: () => {
				navigation.navigate("exportStatistics", {
					downloadTabs: downloadTabs,
					oldestDeviceTime: oldestDeviceTime,
				});
			},
		},
	];
	if (loader) {
		return (
			<View
				{...elementProps("AnalyticsMain_Container")}
				style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
			>
				<View style={styles.header}>
					<HeaderComponent
						navigation={navigation}
						title={"Statistics"}
						menuIcon={KebabMenuIcon}
						menuItems={MenuList}
					/>
				</View>
				<SkeletonLoader type="analytics" />
			</View>
		);
	}

	const downloadTabs = analyticsState.summaryCards.map((card) => ({
		key: card.key,
		label: card.key === ENERGY ? "Energy" : "Water",
	}));

	return (
		<View
			{...elementProps("AnalyticsMain_Container")}
			style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
		>
			<View style={styles.header}>
				<HeaderComponent
					{...elementProps("Statistics_Header")}
					navigation={navigation}
					title={"Statistics"}
					menuIcon={KebabMenuIcon}
					menuItems={MenuList}
				/>
			</View>

			{hasNoDevice ? (
				<NoDeviceComponent />
			) : (
				<>
					<View
						style={{
							justifyContent: "space-between",
							flexDirection: "row",
							marginBottom: 12,
							gap: 8,
							paddingHorizontal: isTablet
								? wpFromPx(TAB_SCREEN_PADDING)
								: wpFromPx(MOBILE_SCREEN_PADDING),
						}}
					>
						<BreadcrumbWithFilter
							breadcrumb={
								filterState.breadcrumb?.length > 0 && getStatisticsFilterData()
									? filterState.breadcrumb
									: []
							}
							theme={theme}
						/>
						{filterState.breadcrumb.length > 0 && getStatisticsFilterData() && (
							<TouchableOpacity
								{...elementProps("AnalyticsMain_ResetFilter_Button")}
								onPress={handleResetFilter}
								style={styles.filterBtn}
							>
								<Text
									style={[
										styles.filterBtnText,
										{ color: theme.colors.primaryBrand, textDecorationLine: "underline" },
									]}
								>
									Reset Filter
								</Text>
							</TouchableOpacity>
						)}
					</View>
					<NetworkErrorScreen
						loading={false}
						error={error}
						onRetry={retryFetch}
						theme={theme}
						style={{ flex: 1 }}
					>
						<View style={[styles.section, { marginBottom: 12 }]}>
							<View style={[styles.usageTabContainer, { backgroundColor: theme.colors.card1 }]}>
								{analyticsState.summaryCards.map((card) => {
									const isActive = (analytics_card_update?.cardData || ENERGY) == card.key;
									return (
										<TouchableOpacity
											{...elementProps("AnalyticsMain_Button6")}
											key={card.key}
											onPress={() => {
												Dispatch(setAnalyticsCard({ cardData: card.key }));
											}}
											style={[
												styles.usageTab,
												isActive && [
													styles.usageTabActive,
													{ backgroundColor: theme.colors.primaryBrand },
												],
												{ borderRadius: theme.buttons.inputsField.radius },
											]}
											activeOpacity={0.8}
										>
											{card.key == ENERGY ? (
												<ThunderIcon color={isActive ? "#FFFFFF" : theme.colors.primaryBrand} />
											) : (
												<WaterIcon color={isActive ? "#FFFFFF" : theme.colors.primaryBrand} />
											)}
											<Text
												style={[
													styles.usageTabText,
													{ color: theme.colors.textSecondary },
													isActive && styles.usageTabTextActive,
												]}
											>
												{card.key == ENERGY ? "Energy Used" : "Water Used"}
											</Text>
										</TouchableOpacity>
									);
								})}
							</View>
						</View>
						<AppScrollView
							{...elementProps("AnalyticsMain_ScrollView")}
							style={{ flex: 1 }}
							showsVerticalScrollIndicator={false}
							contentContainerStyle={{ paddingBottom: 32 }}
						>
							<View style={[styles.section, { marginBottom: 10 }]}>
								<SummaryCards
									cards={analyticsState.summaryCards}
									onClick={handleRefresh}
									onMonthChangeFunc={handleMonthFunc}
									onMonthChange={setSelectedMonthEpoch}
									selectedMonthEpoch={selectedMonthEpoch}
									cardData={analytics_card_update?.cardData}
									deviceRegion={oldestDeviceTime}
									onTabChange={(e) => {
										Dispatch(setAnalyticsCard({ cardData: e }));
									}}
									theme={theme}
								/>
							</View>

							<ChartTabs
								tabLabels={analyticsState.tabLabels}
								selectedTab={analyticsState.selectedTab}
								onTabChange={(e) => updateAnalytics({ selectedTab: e })}
								theme={theme}
							/>

							<View style={styles.section}>
								<View style={[styles.chartCard, { backgroundColor: theme.colors.card1 }]}>
									<BarChart
										data={chart}
										selectedUsageTab={analyticsState.selectedUsageTab}
										theme={theme}
									/>
								</View>
							</View>
						</AppScrollView>
					</NetworkErrorScreen>
				</>
			)}
		</View>
	);
};

const styles = StyleSheet.create({
	safeArea: {
		flex: 1,
	},
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	backBtn: {
		justifyContent: "center",
		alignItems: "flex-start",
	},
	headerTitle: {
		fontSize: rfFromPx(28),
		fontFamily: FONT_FAMILY_BOLD,
	},
	filterBtn: {
		flexDirection: "row",
		alignItems: "center",
	},
	filterBtnText: {
		fontSize: rfFromPx(14),
		fontFamily: FONT_FAMILY_REGULAR,
	},
	section: {
		paddingHorizontal: MOBILE_SCREEN_PADDING,
		marginTop: -8,
	},
	usageTabContainer: {
		flexDirection: "row",
		borderRadius: 30,
		padding: 5,
		shadowColor: "#F1EBE6",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.07,
		shadowRadius: 10,
		elevation: 2,
	},
	usageTab: {
		flex: 1,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		gap: 7,
		paddingVertical: 12,
		paddingHorizontal: 8,
		borderRadius: 26,
	},
	usageTabActive: {},
	usageTabText: {
		fontSize: rfFromPx(14),
		fontFamily: FONT_FAMILY_REGULAR,
	},
	usageTabTextActive: {
		color: "#fff",
	},
	chartCard: {
		borderRadius: BORDER_RADIUS.md,
		paddingTop: 20,
		paddingHorizontal: 16,
		paddingBottom: 12,
	},
});

export default AnalyticsMain;
