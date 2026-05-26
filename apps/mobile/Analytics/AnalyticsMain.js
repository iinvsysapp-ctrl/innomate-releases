import React, { useReducer, useMemo, useCallback, useState, useRef } from "react";
import {
	View,
	Text,
	StyleSheet,
	ScrollView,
	TouchableOpacity,
	Platform,
	BackHandler,
} from "react-native";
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
	NetworkErrorScreen,
	elementProps,
	KebabMenuIcon,
} from "@packages/shared";
import { hpFromPx, rfFromPx, wpFromPx } from "../config/responsiveConvert";
import FilterScreen from "./Components/Filter";
import NoDeviceComponent from "./Components/noDeviceComponent";
import BarChart from "./Components/BarChart";
import SummaryCards from "./Components/SummaryCards";
import ShareUserWorkspace from "../components/user-share/ShareUserWorkspace";
import BackIcon_SVG from "./SvgIcon/BackIcon";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../config/theme";
import InfoIcon_SVG from "./SvgIcon/infoIcon_Svg";
import NewFilterIcon_SVG from "./SvgIcon/newFilterIconSvg";
import DownloadIcon_SVG from "./SvgIcon/downloadIconSvg";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import ChartTabs from "./Components/ChartTabs";
import BreadcrumbWithFilter from "./Components/BreadcrumbWithFilter";
import AppScrollView from "../utils/AppScrollview";
import HeaderComponent from "../components/header_component";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../utils/Utils";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

// ─── Theme ────────────────────────────────────────────────────────────────────
const COLORS = {
	background: "#F0EBE3",
	card: "#FFFFFF",
	primaryBrand: "#CBAF87",
	primaryBrandDark: "#B8956A",
	textPrimary: "#23262A",
	textSecondary: "#797979",
	textMuted: "#AAAAAA",
	green: "#3DB462",
	border: "#E8E0D5",
	overlay: "rgba(0,0,0,0.35)",
};

// ─── Static Data ──────────────────────────────────────────────────────────────
const summaryCardsStaticData = [
	{ label: "Energy Usage", value: 0, unit: "Units", key: ENERGY, magnitude: "" },
	{ label: "Water Usage", value: 0, unit: "litres", key: WATER, magnitude: "" },
];

const NoDeviceFound = "No associated devices found for you at the selected location.";

// ─── Main Component ───────────────────────────────────────────────────────────
const AnalyticsMain = ({ navigation }) => {
	const { theme } = useTheme();

	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const isFirstMount = useRef(true);

	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const user_id = useSelector((state) => state.user_state.user_id);
	const Dispatch = useDispatch();
	const [showExport, setShowExport] = useState(false);
	const [loader, setLoader] = useState(false);
	const [error, setError] = useState(null);
	const [selectedMonthEpoch, setSelectedMonthEpoch] = useState(0);
	const [oldestDeviceTime, setOldestDeviceTime] = useState({});

	const [analyticsState, dispatchAnalytics] = useReducer(analyticsReducer, {
		summaryCards: summaryCardsStaticData,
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
		urlObject: null,
		breadcrumb: [],
	});

	const updateAnalytics = (payload) => dispatchAnalytics({ type: "SET_ALL", payload });
	const updateFilter = (payload) => dispatchFilter({ type: "SET_ALL", payload });

	// ── Data Fetching ────────────────────────────────────────────────────────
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
		proccessData(endEpoch, oldestDeviceTime, analyticsState.summaryCards);
	};

	// ── Lifecycle ────────────────────────────────────────────────────────────
	useFocusEffect(
		useCallback(() => {
			const init = async () => {
				const cards = await getStatisticsType();
				await fetchData(cards);
			};
			init();
			return () => [setShowExport(false), updateFilter({ active: false })];
		}, []),
	);

	useFocusEffect(
		useCallback(() => {
			if (isFirstMount.current) {
				isFirstMount.current = false;
				return;
			}

			if (!analyticsState.summaryCards.length) return;
			fetchData(analyticsState.summaryCards);
		}, [analytics_card_update?.cardData]),
	);

	useFocusEffect(
		useCallback(() => {
			const handleBackAction = () => {
				navigation.goBack();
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

	const hasNoDevice = analyticsState.pairedDevice === NoDeviceFound;

	const handleFilterSubmit = (data) => {
		let currentEpoch = getCurrentEpoch();
		const monthStart = getMonthStartEpoch(currentEpoch, oldestDeviceTime?.timezone);
		Dispatch(setAnalyticsCard({ cardData: data?.selectedType }));
		retriveAnayticsData(
			Math.floor(currentEpoch / 1000),
			data?.selectedType || ENERGY,
			data,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			oldestDeviceTime?.timezone,
			oldestDeviceTime?.installationEpoch,
			analyticsState.summaryCards,
		);
		updateFilter({ breadcrumb: data?.breadcrumb, data: data, active: false });
	};

	const handleCloseFilter = () => {
		updateFilter({ active: false });
	};

	const handleResetFilter = () => {
		setLoader(true);
		updateFilter({ breadcrumb: [], data: "" });
		const currentEpoch = getCurrentEpoch();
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
				updateFilter({ active: true });
			},
		},
		{
			label: "Download Report",
			icon: DownloadIcon_SVG,
			onPress: () => {
				setShowExport(true);
			},
		},
	];
	// ── Render ───────────────────────────────────────────────────────────────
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
			{/* ── Filter Screen overlay ── */}
			{filterState.active && (
				<View style={styles.filterOverlay}>
					<FilterScreen
						initialFilter={filterState.data}
						onFilterSubmit={handleFilterSubmit}
						onClose={handleCloseFilter}
						onResetFilter={null}
						theme={theme}
						isTablet={isTablet}
					/>
					{/* <ShareUserWorkspace /> */}
				</View>
			)}

			{/* ── Export Screen overlay ── */}
			{showExport && (
				<View style={styles.filterOverlay}>
					{/* Header */}
					{/* <View style={[styles.header, { backgroundColor: theme.colors.background }]}>
						<TouchableOpacity
							{...elementProps("AnalyticsMain_Button1")}
							onPress={() => setShowExport(false)}
							style={styles.backBtn}
						>
							<BackIcon_SVG color={theme.colors.textPrimary} />
						</TouchableOpacity>
						<Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
							Download Report
						</Text>
						<View />
					</View> */}
					<HeaderComponent
						onBackPress={() => setShowExport(false)}
						title={"Download Report"}
						theme={theme}
						{...elementProps("AnalyticsMain_Button1")}
					/>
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
						downloadTabs={downloadTabs}
						onCancel={() => {}}
						onSubmit={() => setShowExport(false)}
						deviceTimeZone={oldestDeviceTime}
						treePanelMarginBottom={Platform.OS === "ios" ? hpFromPx(120) : hpFromPx(110)}
					/>
				</View>
			)}

			{/* ── Main Stats View ── */}
			{!filterState.active && !showExport && (
				<>
					{/* ── Header ── */}
					<View style={styles.header}>
						<HeaderComponent
							{...elementProps("Statistics_Header")}
							navigation={navigation}
							title={"Statistics"}
							menuIcon={KebabMenuIcon}
							menuItems={MenuList}
						/>
					</View>

					<NetworkErrorScreen
						loading={false}
						error={error}
						onRetry={retryFetch}
						theme={theme}
						style={{ flex: 1 }}
					>
						{hasNoDevice ? (
							<NoDeviceComponent />
						) : (
							<>
								{/* ── Breadcrumb + Filter Row ── */}
								<View
									style={{
										justifyContent: "flex-end",
										flexDirection: "row",
										gap: 8,
										paddingHorizontal: 16,
									}}
								>
									{filterState.breadcrumb.length > 0 && (
										<TouchableOpacity
											onPress={handleResetFilter}
											style={[
												styles.filterBtn,
												{
													borderRadius: theme.buttons.inputsField.radius,
													borderWidth: 1,
													borderColor: theme.colors.primaryBrand,
												},
											]}
										>
											<Text style={[styles.filterBtnText, { color: theme.colors.primaryBrand }]}>
												Reset Filter
											</Text>
										</TouchableOpacity>
									)}

									<TouchableOpacity
										{...elementProps("AnalyticsMain_ResetFilter_Button")}
										onPress={handleResetFilter}
										style={[
											styles.filterBtn,
											{
												borderRadius: theme.buttons.inputsField.radius,
												borderColor: theme.colors.primaryBrand,
											},
										]}
									>
										<NewFilterIcon_SVG color={theme.colors.primaryBrand} />
										{/* <Text style={styles.filterBtnText}>Filter</Text> */}
									</TouchableOpacity>
									<TouchableOpacity
										onPress={() => setShowExport(true)}
										style={[
											styles.filterBtn,
											{
												borderRadius: theme.buttons.inputsField.radius,
												borderColor: theme.colors.primaryBrand,
											},
										]}
									>
										<DownloadIcon_SVG color={theme.colors.primaryBrand} />
										{/* <Text style={styles.downloadBtnText}>Download</Text> */}
									</TouchableOpacity>
								</View>

								<BreadcrumbWithFilter
									breadcrumb={filterState.breadcrumb?.length > 0 ? filterState.breadcrumb : []}
									theme={theme}
								/>

								{/* ── Energy / Water Tab Toggle ── */}
								<View style={styles.section}>
									<View style={[styles.usageTabContainer, { backgroundColor: theme.colors.card1 }]}>
										{analyticsState.summaryCards.map((card) => {
											const isActive = (analytics_card_update?.cardData || ENERGY) == card.key;
											return (
												<TouchableOpacity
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
													<Text style={[styles.usageTabText, isActive && styles.usageTabTextActive]}>
														{card.key == ENERGY ? "Energy Used" : "Water Used"}
													</Text>
												</TouchableOpacity>
											);
										})}
									</View>
								</View>
								<ScrollView
									{...elementProps("AnalyticsMain_ScrollView")}
									style={{ flex: 1 }}
									showsVerticalScrollIndicator={false}
									contentContainerStyle={{ paddingBottom: 32 }}
								>
									{/* ── Summary Card ── */}
									<View style={styles.section}>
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

									{/* ── Week Tabs ── */}
									<ChartTabs
										tabLabels={analyticsState.tabLabels}
										selectedTab={analyticsState.selectedTab}
										onTabChange={(e) => updateAnalytics({ selectedTab: e })}
										theme={theme}
									/>

									{/* ── Bar Chart Card ── */}
									<View style={styles.section}>
										<View style={[styles.chartCard, { backgroundColor: theme.colors.card1 }]}>
											<BarChart
												data={chart}
												selectedUsageTab={analyticsState.selectedUsageTab}
												theme={theme}
											/>
										</View>
									</View>
								</ScrollView>
							</>
						)}
					</NetworkErrorScreen>
				</>
			)}
		</View>
	);
};

// ─── Styles ───────────────────────────────────────────────────────────────────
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
		marginTop: 8,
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

	// Header
	header: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		// paddingHorizontal: 16,
		// paddingTop: Platform.OS === "ios" ? 12 : 16,
		// paddingBottom: 12,
	},
	backBtn: {
		// width: 36,
		// height: 36,
		justifyContent: "center",
		alignItems: "flex-start",
	},
	headerTitle: {
		fontSize: rfFromPx(28),
		fontFamily: FONT_FAMILY_BOLD,
	},
	downloadBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		// backgroundColor: COLORS.card,
		borderWidth: 1,
		// borderColor: COLORS.border,
		borderRadius: 20,
		paddingVertical: 8,
		paddingHorizontal: 14,
		shadowColor: "#F1EBE6",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.08,
		shadowRadius: 4,
		elevation: 2,
	},
	downloadBtnText: {
		fontSize: 13,
		fontWeight: "600",
		// color: COLORS.textPrimary,
		marginLeft: 5,
	},

	// Breadcrumb row
	// breadcrumbRow: {
	// 	flexDirection: "row",
	// 	alignItems: "center",
	// 	paddingHorizontal: 16,
	// 	paddingVertical: 10,
	// 	gap: 3,
	// },
	// breadcrumbText: {
	// 	fontSize: rfFromPx(12),
	// 	fontFamily: FONT_FAMILY_REGULAR,
	// },
	// breadcrumbSep: {
	// 	fontSize: rfFromPx(12),
	// 	fontFamily: FONT_FAMILY_REGULAR,
	// },
	// breadcrumbActive: {
	// 	fontFamily: FONT_FAMILY_REGULAR,
	// },
	filterBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
		borderWidth: 1,
		// borderColor: COLORS.primaryBrand,
		paddingVertical: 7,
		paddingHorizontal: 13,
		backgroundColor: "transparent",
		flexShrink: 0,
	},
	filterBtnText: {
		fontSize: rfFromPx(12),
		fontFamily: FONT_FAMILY_REGULAR,
		color: COLORS.primaryBrand,
		// textDecorationLine: "underline",
	},

	// Section wrapper
	section: {
		paddingHorizontal: MOBILE_SCREEN_PADDING,
		// marginBottom: 16,
		marginTop: -8,
	},

	// Usage tab toggle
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
		// backgroundColor: "red",
	},
	usageTabActive: {
		backgroundColor: COLORS.primaryBrand,
	},
	usageTabText: {
		fontSize: rfFromPx(14),
		color: COLORS.textSecondary,
		fontFamily: FONT_FAMILY_REGULAR,
	},
	usageTabTextActive: {
		color: "#fff",
	},

	// Summary card
	summaryCard: {
		backgroundColor: COLORS.card,
		borderRadius: 16,
		padding: 20,
		shadowColor: "#F1EBE6",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.07,
		shadowRadius: 6,
		elevation: 8,
	},
	summaryCardHeader: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		marginBottom: 16,
	},
	summaryMonthText: {
		fontSize: 16,
		fontWeight: "600",
		color: COLORS.textPrimary,
	},
	changeText: {
		fontSize: 14,
		fontWeight: "600",
		color: COLORS.primaryBrand,
	},
	summaryDetailRow: {
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-end",
	},
	usageLabelRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
		marginBottom: 8,
	},

	valueRow: {
		flexDirection: "row",
		alignItems: "baseline",
		gap: 8,
	},
	valueText: {
		fontSize: 48,
		fontWeight: "700",
		lineHeight: 52,
		letterSpacing: -2,
	},
	unitText: {
		fontSize: 16,
		color: COLORS.textSecondary,
		fontWeight: "500",
	},
	refreshBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: 5,
		paddingBottom: 4,
	},
	refreshText: {
		fontSize: 13,
		color: COLORS.textMuted,
	},

	// Week tabs
	// weekTabsContainer: {
	// 	paddingHorizontal: 16,
	// 	paddingBottom: 16,
	// 	gap: 8,
	// 	flexDirection: "row",
	// },
	// weekTab: {
	// 	paddingVertical: 9,
	// 	paddingHorizontal: 14,
	// 	borderRadius: 22,
	// 	backgroundColor: COLORS.card,
	// 	shadowColor: "#F1EBE6",
	// 	shadowOffset: { width: 0, height: 1 },
	// 	shadowOpacity: 0.06,
	// 	shadowRadius: 3,
	// 	elevation: 8,
	// },
	// weekTabActive: {
	// 	backgroundColor: COLORS.primaryBrand,
	// 	shadowColor: "#F1EBE6",
	// 	shadowOpacity: 0.35,
	// 	elevation: 8,
	// },
	// weekTabText: {
	// 	fontSize: rfFromPx(12),
	// 	color: COLORS.textSecondary,
	// 	whiteSpace: "nowrap",
	// 	fontFamily: FONT_FAMILY_REGULAR,
	// },
	// weekTabTextActive: {
	// 	color: "#fff",
	// },

	// Chart card
	chartCard: {
		backgroundColor: COLORS.card,
		borderRadius: BORDER_RADIUS.md,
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

export default AnalyticsMain;
