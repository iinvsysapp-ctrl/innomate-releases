import React, { useState, useEffect, useMemo, useReducer } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	analyticsReducer,
	ENERGY,
	filterAPIPayload,
	filterReducer,
	getCummulationAPI,
	getCurrentEpoch,
	getDayEndEpoch,
	getDayStartEpoch,
	getDeviceZone,
	getExportFile,
	getIsWaterAPI,
	getMonthlySessionAPI,
	getMonthStartEpoch,
	getUserBasedPayload,
	groupDataByWeek,
	NetworkErrorScreen,
	nonFilterAPIPayload,
	setAnalyticsCard,
	ThunderIcon,
	WATER,
	WaterIcon,
	elementProps,
} from "@packages/shared";
import { useTheme } from "@innomate/theme";
import SummaryCard from "../components/summarCard";
import BarChart from "../components/barChart";
import ChartTab from "../components/chartTab";
import ShareUserWorkspace from "../../../components/shareUser/ShareUserWorkspace";
import FilterComponent from "../components/filter";
import StatisticsTab from "../components/statisticsTab";
import StatisticsSkeleton from "../components/statistics_skeletonLoader";
import { FONT } from "../../../config/fontConfig";
import ContextMenu from "../../../components/common/ContextMenu";
import ScreenHeader from "../../../components/common/ScreenHeader";
import useBreakpoint from "../../../hooks/useBreakpoint";

const PRIMARY_COLOR = "#CBAF87";

const FilterIcon = ({ color }) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="2"
		style={{ width: 15, height: 15 }}
	>
		<line x1="4" y1="6" x2="20" y2="6" />
		<line x1="8" y1="12" x2="16" y2="12" />
		<line x1="11" y1="18" x2="13" y2="18" />
	</svg>
);

const DownloadIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		style={{ width: 15, height: 15 }}
	>
		<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
		<polyline points="7 10 12 15 17 10" />
		<line x1="12" y1="15" x2="12" y2="3" />
	</svg>
);

const XIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		style={{ width: 16, height: 16 }}
	>
		<line x1="18" y1="6" x2="6" y2="18" />
		<line x1="6" y1="6" x2="18" y2="18" />
	</svg>
);

// ─── Info Modal ───────────────────────────────────────────────────────────────
const InfoModal = ({ visible, onClose }) => {
	if (!visible) return null;
	const { theme } = useTheme();
	const bullets = [
		"Tap Refresh to view the latest statistics data.",
		"If some devices are offline during refresh, their statistics may not show the most recent values.",
		"Statistics data (date-wise) is shown based on the device's time zone.",
	];
	return (
		<div
			{...elementProps("Statistics_Container")}
			style={{
				position: "fixed",
				inset: 0,
				zIndex: 50,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: "rgba(0,0,0,0.4)",
				padding: "16px",
			}}
		>
			<div
				style={{
					backgroundColor: theme.colors.card2,
					borderRadius: 20,
					padding: 24,
					width: "100%",
					maxWidth: 380,
				}}
			>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						marginBottom: 16,
					}}
				>
					<span style={{ fontWeight: 700, fontSize: 15, color: theme.colors.textPrimary }}>
						Statistics Info
					</span>
					<button
						{...elementProps("Statistics_Close_Button")}
						onClick={onClose}
						style={{
							background: "none",
							border: "none",
							cursor: "pointer",
							color: theme.colors.textSecondary,
						}}
					>
						<XIcon />
					</button>
				</div>
				<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
					{bullets.map((b, i) => (
						<div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
							<span
								style={{
									marginTop: 5,
									width: 6,
									height: 6,
									borderRadius: "50%",
									backgroundColor: "#797979",
									flexShrink: 0,
									display: "inline-block",
								}}
							/>
							<span style={{ fontSize: 13, color: theme.colors.textSecondary, lineHeight: 1.55 }}>
								{b}
							</span>
						</div>
					))}
				</div>
				<button
					{...elementProps("Statistics_Close_Button")}
					onClick={onClose}
					style={{
						marginTop: 20,
						width: "100%",
						padding: "11px 0",
						borderRadius: 12,
						backgroundColor: theme.colors.primaryBrand,
						color: "#fff",
						fontWeight: 600,
						fontSize: 14,
						border: "none",
						cursor: "pointer",
					}}
				>
					Ok
				</button>
			</div>
		</div>
	);
};

// ─── Main Statistics Component ────────────────────────────────────────────────
const summaryCardsStaticData = [
	{ label: "Energy Usage", value: 0, unit: "Units", key: ENERGY, magnitude: "" },
	{ label: "Water Usage", value: 0, unit: "Liters", key: WATER, magnitude: "" },
];

const NoDeviceFound = "No associated devices found for you at the selected location.";

const Statistics = () => {
	const { theme } = useTheme();
	const [loader, setLoader] = useState(true);
	const [networkError, setNetworkError] = useState(null);
	const [showFilter, setShowFilter] = useState(false);
	const [pageType, setPageType] = useState("stats");
	const [showInfo, setShowInfo] = useState(false);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [selectedMonthEpoch, setSelectedMonthEpoch] = useState(0);
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const user_id = useSelector((state) => state.user_state.user_id);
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
		urlObject: null,
		breadcrumb: [],
	});
	const [savedFilter, setSavedFilter] = useState(null);
	const dispatch = useDispatch();
	const { mode } = useTheme();

	let darkMode = !mode;

	const updateAnalytics = (payload) => dispatchAnalytics({ type: "SET_ALL", payload });
	const updateFilter = (payload) => dispatchFilter({ type: "SET_ALL", payload });

	const handleInfoModel = () => setShowInfo(true);
	const breakPoint = useBreakpoint();
	const isDesktop = breakPoint >= 1024;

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
			return;
		}

		const responseData = await getMonthlySessionAPI(sessionData);
		if (!responseData) return;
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

	const retriveAnayticsData = async (
		endEpoch,
		type,
		filter,
		shareInfo,
		startEpoch,
		deviceRegion,
		installationEpoch,
		summaryCards,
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
	};

	const proccessData = (epoch, deviceInstallTime, summaryCards) => {
		const objectData = filterState.data ?? null;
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

	const handleRefresh = () => {
		setLoader(true);
		let currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		proccessData(currentEpoch, oldestDeviceTime, analyticsState.summaryCards);
	};

	const handleMonthFunc = (endEpoch) => {
		proccessData(endEpoch, oldestDeviceTime, analyticsState.summaryCards);
	};

	const handleFilterSubmit = (data) => {
		updateFilter({ breadcrumb: data?.breadcrumb, data: data });
		let currentEpoch = getCurrentEpoch();
		const monthStart = getMonthStartEpoch(currentEpoch, oldestDeviceTime?.timezone);
		dispatch(setAnalyticsCard({ cardData: data?.selectedType }));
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
		setPageType("stats");
		setShowFilter(false);
	};

	const onDownload = async (data) => {
		setPageType("stats");
	};

	const handleResetFilter = async () => {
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

	const chart = useMemo(
		() => analyticsState.chartData[analyticsState.selectedTab] || [],
		[analyticsState],
	);

	const fetchData = async (summaryCards) => {
		setLoader(true);
		setNetworkError(null);
		const currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		try {
			const oldestDeviceTimeZone = await getDeviceZone(getUserBasedPayload());
			if (!oldestDeviceTimeZone?.timezone) {
				updateAnalytics({ pairedDevice: NoDeviceFound });
				setLoader(false);
				return;
			}
			setOldestDeviceTime(oldestDeviceTimeZone);
			proccessData(currentEpoch, oldestDeviceTimeZone, summaryCards);
		} catch (err) {
			setNetworkError(err instanceof Error ? err : new Error("Network error"));
			setLoader(false);
		}
	};

	useEffect(() => {
		if (!analyticsState.summaryCards.length) return;
		fetchData(analyticsState.summaryCards);
	}, [analytics_card_update?.cardData]);

	const getStatisticsType = async () => {
		dispatch(setAnalyticsCard({ cardData: ENERGY }));
		const responseData = await getIsWaterAPI(shareScreenInfo);
		const cards = responseData?.is_water_available
			? summaryCardsStaticData
			: [summaryCardsStaticData[0]];
		updateAnalytics({ summaryCards: cards });
		return cards;
	};

	const runInit = () => {
		setNetworkError(null);
		setLoader(true);
		getStatisticsType()
			.then((cards) => fetchData(cards))
			.catch((err) => {
				setNetworkError(err instanceof Error ? err : new Error("Network error"));
				setLoader(false);
			});
	};

	useEffect(() => {
		runInit();
	}, []);

	const txtMute = darkMode ? "#9b9b9b" : "#797979";
	const Menu = () => (
		<ContextMenu
			items={[
				{
					label: "Filter Statistics",
					onClick: () => {
						setPageType("filter");
						setShowFilter(true);
					},
				},
				{
					label: "Download Report",
					onClick: () => setPageType("export"),
				},
			]}
		/>
	);

	if (networkError) {
		return (
			<NetworkErrorScreen
				loading={false}
				error={networkError}
				onRetry={runInit}
				theme={theme}
				style={{ minHeight: "100vh" }}
			/>
		);
	}

	if (loader) {
		return <StatisticsSkeleton darkMode={mode == "dark"} />;
	}
	return (
		<div style={{ minHeight: "100vh", overflowY: "auto", background: theme.colors.background }}>
			{/* ── Header ── */}
			<ScreenHeader
				title={
					pageType === "filter"
						? "Filter Statistics"
						: pageType === "export"
							? "Download Report"
							: "Statistics"
				}
				subtitle={
					isDesktop
						? pageType === "filter"
							? "Select a hierarchy level, device, or individual switch to include in the report."
							: pageType === "export"
								? "Export analytics data based on hierarchy and time range."
								: "Monitor performance and analyze key insights across your devices and network."
						: null
				}
				onBack={
					pageType !== "stats"
						? () => {
								setShowFilter(false);
								setPageType("stats");
							}
						: undefined
				}
				rightSlot={
					isDesktop ? (
						<div className="stats-header-actions">
							<button
								{...elementProps("Statistics_Button4")}
								onClick={() => {
									setShowFilter((f) => !f);
									setPageType("filter");
								}}
								className="stats-btn-filter"
								style={{
									display: "flex",
									alignItems: "center",
									gap: 6,
									borderRadius: 36,
									border: `1px solid ${theme.colors.primaryBrand}`,
									color: txtMute,
									fontSize: 13,
									fontWeight: 500,
									cursor: "pointer",
									backgroundColor: "transparent",
								}}
							>
								<FilterIcon color={theme.colors.primaryBrand} />
								<span className="stats-btn-filter-label" style={{ color: theme.colors.primaryBrand }}>
									Filter
								</span>
							</button>

							<button
								{...elementProps("Statistics_Button5")}
								onClick={() => setPageType("export")}
								className="stats-btn-download"
								style={{
									display: "flex",
									alignItems: "center",
									gap: 6,
									borderRadius: 36,
									backgroundColor: theme.colors.primaryBrand,
									color: "#fff",
									border: "none",
									fontSize: 13,
									fontWeight: 600,
									cursor: "pointer",
								}}
							>
								<DownloadIcon />
								<span className="stats-btn-download-label">Download</span>
							</button>
						</div>
					) : (
						<Menu />
					)
				}
			/>

			{/* ── Breadcrumb ── */}
			{filterState.breadcrumb.length > 0 && pageType === "stats" && (
				<div className="stats-breadcrumb">
					<div style={{ overflow: "hidden", minWidth: 0, flex: 1 }}>
						{filterState.breadcrumb.map((part, i) => (
							<React.Fragment key={i}>
								{i > 0 && (
									<span className="text-xs" style={{ color: "#78716c" }}>
										&gt;
									</span>
								)}
								<span
									className="text-xs px-1"
									style={{
										color: i === filterState.breadcrumb.length - 1 ? "#C9A35F" : "#78716c",
										fontWeight: i === filterState.breadcrumb.length - 1 ? 700 : 500,
									}}
								>
									{part}
								</span>
							</React.Fragment>
						))}
					</div>
					<div
						onClick={handleResetFilter}
						style={{
							cursor: "pointer",
							fontSize: "13px",
							color: theme.colors.primaryBrand,
							flexShrink: 0,
							fontWeight: 600,
							whiteSpace: "nowrap",
							textDecorationLine: "underline",
						}}
					>
						Reset Filter
					</div>
				</div>
			)}

			{/* ── Main Content ── */}
			<main className="pt-4">
				{pageType === "filter" ? (
					<FilterComponent
						onClose={() => setShowFilter(false)}
						onFilterSubmit={handleFilterSubmit}
						initialFilter={filterState.data}
						statisticsType={analyticsState.summaryCards}
						theme={theme}
						selectedStatisticsType={analytics_card_update?.cardData}
					/>
				) : pageType === "export" ? (
					<ShareUserWorkspace
						module={"statistics"}
						onSubmit={onDownload}
						downloadTab={[summaryCardsStaticData[0]]}
					/>
				) : (
					<div className="stats-layout">
						{/* ── Left panel ── */}
						<div className="stats-left">
							<StatisticsTab
								tab={analyticsState.summaryCards}
								theme={theme}
								onClick={(e) => dispatch(setAnalyticsCard({ cardData: e }))}
								selectedType={analytics_card_update?.cardData}
							/>

							<SummaryCard
								cards={analyticsState.summaryCards}
								onRefresh={handleRefresh}
								app_theme={app_theme}
								selectIndex={analyticsState.selectedUsageTab}
								onMonthChangeFunc={handleMonthFunc}
								onMonthChange={setSelectedMonthEpoch}
								selectedMonthEpoch={selectedMonthEpoch}
								cardData={analytics_card_update?.cardData}
								deviceRegion={oldestDeviceTime}
								handleInfoModel={handleInfoModel}
								userID={user_id}
								shareScreenInfo={shareScreenInfo}
							/>

							<ChartTab
								tabs={analyticsState.tabLabels}
								selectedTab={analyticsState.selectedTab}
								onTabChange={(e) => updateAnalytics({ selectedTab: e })}
							/>
						</div>

						{/* ── Right panel — chart ── */}
						<div
							className="stats-right"
							style={{
								borderRadius: 16,
								backgroundColor: theme.colors.card1,
								boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
							}}
						>
							<div>
								<h2
									style={{
										fontSize: 18,
										fontWeight: 700,
										color: theme.colors.textPrimary,
										margin: 0,
									}}
								>
									{analytics_card_update?.cardData === ENERGY
										? "Energy Usage Trend"
										: "Water Usage Trend"}
								</h2>
								<p style={{ fontSize: 12, color: theme.colors.textSecondary, marginTop: 3 }}>
									{analyticsState.selectedTab}
								</p>
							</div>
							{/* <div style={{ marginTop: 24 }}> */}
							<BarChart data={chart} selectedUsageTab={analyticsState.selectedUsageTab} />
							{/* </div> */}
						</div>
					</div>
				)}
			</main>

			<InfoModal visible={showInfo} onClose={() => setShowInfo(false)} darkMode={darkMode} />

			<style>{`
				/* ── Base ── */
				*,
				*::before,
				*::after { box-sizing: border-box; }

				/* ── Header ── */
				.stats-header {
					position: sticky;
					top: 0;
					z-index: 30;
					display: flex;
					align-items: flex-start;
					justify-content: space-between;
					gap: 12px;
					{/* padding: 12px 24px; */}
					flex-wrap: wrap;
				}
				.stats-header-left {
					flex: 1;
					min-width: 0;
				}
				.stats-title {
					font-size: 1.5rem; /* 24px */
				}
				.stats-subtitle {
					font-size: 0.875rem; /* 14px */
					margin-top: 2px;
				}
				.stats-header-actions {
					display: flex;
					align-items: center;
					gap: 10px;
					flex-shrink: 0;
					padding-top: 16px;
				}
				.stats-btn-filter {
					padding: 8px 14px;
				}
				.stats-btn-download {
					padding: 8px 14px;
				}

				/* ── Breadcrumb ── */
				.stats-breadcrumb {
					padding: 0 24px 8px;
					display: flex;
					flex-direction: row;
					justify-content: space-between;
					align-items: center;
					gap: 8px;
				}

				/* ── Main ── */
				.stats-main {
					 padding: 0 24px;
					 
				}

				/* ── Layout ── */
				.stats-layout {
					display: flex;
					flex-direction: row;
					gap: 20px;
					align-items: flex-start;
				}
				.stats-left {
					width: 300px;
					flex-shrink: 0;
					display: flex;
					flex-direction: column;
					gap: 16px;
				}
				.stats-right {
					flex: 1;
					padding: 20px 24px;
					min-width: 0;
					width: 100%;
					
				}

				/* ── Tablet (≤ 1024px) ── */
				@media (max-width: 1024px) {
					.stats-left {
						width: 260px;
					}
				}

				/* ── Small tablet / large mobile (≤ 768px) ── */
				@media (max-width: 768px) {
					.stats-layout {
						flex-direction: column;
					}
					.stats-left {
						width: 100%;
					}
					.stats-main {
						padding: 16px;
					}
					.stats-header {
						padding: 12px 16px;
					}
					.stats-breadcrumb {
						padding: 0 16px 8px;
					}
					.stats-right {
						padding: 16px;
					}
				}

				/* ── Mobile (≤ 480px) ── */
				@media (max-width: 480px) {
					.stats-main {
						padding: 12px;
					}
					.stats-header {
						padding: 10px 12px;
						gap: 8px;
					}
					.stats-breadcrumb {
						padding: 0 12px 8px;
					}
					.stats-title {
						font-size: 1.25rem; /* 20px */
					}
					.stats-subtitle {
						font-size: 0.8rem;
					}
					.stats-btn-filter {
						padding: 8px 10px;
					}
					.stats-btn-download {
						padding: 8px 12px;
					}
					.stats-btn-download-label {
						display: none;
					}
					.stats-btn-filter-label{
						display: none;
					}
					.stats-right {
						padding: 14px 12px;
					}
				}

				/* ── Very small (≤ 360px) ── */
				@media (max-width: 360px) {
					.stats-header-actions {
						gap: 6px;
					}
					.stats-btn-filter {
						padding: 7px 8px;
						font-size: 12px;
					}
					.stats-btn-download {
						padding: 7px 10px;
						font-size: 12px;
					}
				}

				::-webkit-scrollbar { display: none; }
			`}</style>
		</div>
	);
};

export default Statistics;
