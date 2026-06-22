import React, { useState, useEffect, useMemo, useReducer } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	analyticsReducer,
	DURATION,
	filterAPIPayload,
	filterReducer,
	getCummulationAPI,
	getCurrentEpoch,
	getDeviceZone,
	getMonthlySessionAPI,
	getMonthStartEpoch,
	getUserBasedPayload,
	groupDataByWeek,
	setAnalyticsCard,
	elementProps,
	ArrowIcon,
} from "@packages/shared";
import { useTheme } from "@innomate/theme";
import SummaryCard from "../components/summarCard";
import BarChart from "../components/barChart";
import ChartTab from "../components/chartTab";
import ShareUserWorkspace from "../../../components/shareUser/ShareUserWorkspace";
import FilterComponent from "../components/filter";
import StatisticsTab from "../components/statisticsTab";
import StatisticsSkeleton from "../components/statistics_skeletonLoader";
import { useLocation, useNavigate } from "react-router-dom";
import { decryptRouteId } from "../../switches/SwitchesInfo";
import { FONT } from "../../../config/fontConfig";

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
const InfoModal = ({ visible, onClose, darkMode }) => {
	if (!visible) return null;
	const { theme } = useTheme();
	const bg = darkMode ? "#23262A" : "#fff";
	const txt = darkMode ? "#9b9b9b" : "#797979";
	const ttl = darkMode ? "#fff" : "#23262A";
	const bullets = [
		"Tap Refresh to view the latest statistics data.",
		"If some devices are offline during refresh, their statistics may not show the most recent values.",
		"Statistics data (date-wise) is shown based on the device's time zone.",
	];
	return (
		<div
			{...elementProps("active_duration_statistics_Container")}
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
						{...elementProps("ActiveDurationStatistics_Close_Button")}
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
					{...elementProps("ActiveDurationStatistics_Close_Button")}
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
	{ label: "Active Duration", value: 0, unit: "s", key: DURATION },
];

const NoDeviceFound = "No associated devices found for you at the selected location.";

const ActiveDuration_Statistics = () => {
	const { theme } = useTheme();
	const navigate = useNavigate();
	const location = useLocation();
	const queryParams = new URLSearchParams(location.search);
	const encryptedData = queryParams.get("id");
	const routeParams = useMemo(
		() => (encryptedData ? decryptRouteId(encryptedData) : {}),
		[encryptedData],
	);
	const { deviceInstallation } = routeParams;

	const [loader, setLoader] = useState(false);
	const [showFilter, setShowFilter] = useState(false);
	const [pageType, setPageType] = useState("stats");
	const [showInfo, setShowInfo] = useState(false);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [selectedMonthEpoch, setSelectedMonthEpoch] = useState(0);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const user_id = useSelector((state) => state.user_state.user_id);
	// const [oldestDeviceTime, setOldestDeviceTime] = useState({});
	const [analyticsState, dispatchAnalytics] = useReducer(analyticsReducer, {
		summaryCards: summaryCardsStaticData,
		selectedUsageTab: DURATION,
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
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const { mode } = useTheme();

	let darkMode = !mode;

	const updateAnalytics = (payload) => dispatchAnalytics({ type: "SET_ALL", payload });
	const updateFilter = (payload) => dispatchFilter({ type: "SET_ALL", payload });

	const handleInfoModel = () => setShowInfo(true);

	const getSessionData = async (
		endEpoch,
		type,
		filter,
		shareInfo,
		startEpoch,
		deviceRegion,
		installationEpoch,
	) => {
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
			updateAnalytics({ pairedDevice: NoDeviceFound });

			return;
		}

		const responseData = await getCummulationAPI(payloadData);
		if (!responseData) return;

		const merged = summaryCards.map((item) => {
			return { ...item, value: responseData };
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
		const objectData = {
			device_id: analytics_card_update?.device_id,
			switch_id: analytics_card_update?.switchId,
		};
		const monthStart = getMonthStartEpoch(epoch, deviceInstallTime?.timezone);
		retriveAnayticsData(
			Math.floor(epoch / 1000),
			DURATION,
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
		proccessData(currentEpoch, deviceInstallation, analyticsState.summaryCards);
	};

	const handleMonthFunc = (endEpoch) => {
		proccessData(endEpoch, deviceInstallation, analyticsState.summaryCards);
	};

	const handleFilterSubmit = (data) => {
		updateFilter({ breadcrumb: data?.breadcrumb, data: data });
		let currentEpoch = getCurrentEpoch();
		const monthStart = getMonthStartEpoch(currentEpoch, deviceInstallation?.timezone);
		// dispatch(setAnalyticsCard({ cardData: data?.selectedType }));
		retriveAnayticsData(
			Math.floor(currentEpoch / 1000),
			data?.selectedType || DURATION,
			data,
			shareScreenInfo,
			Math.floor(monthStart / 1000),
			deviceInstallation?.timezone,
			deviceInstallation?.installationEpoch,
			analyticsState.summaryCards,
		);
		setPageType("stats");
		setShowFilter(false);
	};

	const onDownload = async (data) => {
		setPageType("stats");
	};

	// const handleResetFilter = async () => {
	// 	updateFilter({ breadcrumb: [], data: "" });
	// 	const currentEpoch = getCurrentEpoch();
	// 	const monthStart = getMonthStartEpoch(currentEpoch, deviceInstallation?.timezone);
	// 	retriveAnayticsData(
	// 		Math.floor(currentEpoch / 1000),
	// 		DURATION,
	// 		null,
	// 		shareScreenInfo,
	// 		Math.floor(monthStart / 1000),
	// 		deviceInstallation?.timezone,
	// 		deviceInstallation?.installationEpoch,
	// 		analyticsState.summaryCards,
	// 	);
	// };

	const chart = useMemo(
		() => analyticsState.chartData[analyticsState.selectedTab] || [],
		[analyticsState],
	);

	const fetchData = async (summaryCards) => {
		setLoader(true);
		const currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		// const oldestDeviceTimeZone = await getDeviceZone(getUserBasedPayload());
		// setOldestDeviceTime(oldestDeviceTimeZone);
		proccessData(currentEpoch, deviceInstallation, summaryCards);
	};

	useEffect(() => {
		if (!analyticsState.summaryCards.length) return;
		fetchData(analyticsState.summaryCards);
	}, []);

	if (loader) {
		return <StatisticsSkeleton darkMode={mode == "dark"} />;
	}
	return (
		<div style={{ minHeight: "100vh", overflowY: "auto", background: theme.colors.background }}>
			{/* ── Header ── */}
			<header className="stats-header pb-4" style={{ background: theme.colors.background }}>
				<div className="stats-header-left ">
					<div className="flex items-start gap-3 mb-1">
						{/* {pageType !== "stats" && ( */}
						<button
							{...elementProps("ActiveDurationStatistics_Button3")}
							onClick={() => {
								// setShowFilter(false);

								pageType == "export" ? setPageType("stats") : navigate(-1);
							}}
							className="flex justify-center items-center h-8 w-8 rounded-full border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors"
							style={{
								backgroundColor: theme.colors.card1,
							}}
						>
							<ArrowIcon height={12} color={theme.colors.textPrimary} />
						</button>

						<div className="flex flex-col items-start">
							<h1
								className="font-bold leading-tight"
								style={{
									color: theme.colors.text,
									fontSize: FONT.SCREENTITLE,
									margin: 0,
								}}
							>
								{pageType === "filter"
									? "Filter Statistics"
									: pageType === "export"
										? "Download Report"
										: "Statistics"}
							</h1>
							<p
								className="font-normal hidden md:block "
								style={{ color: theme.colors.textSecondary, fontSize: FONT.SECONDARY, margin: 0 }}
							>
								{pageType === "filter"
									? "Select a hierarchy level, device, or individual switch to include in the report."
									: pageType === "export"
										? "Export analytics data based on hierarchy and time range."
										: "Monitor performance and analyze key insights across your devices and network."}
							</p>
						</div>
					</div>
				</div>

				<div className="stats-header-actions">
					<button
						{...elementProps("ActiveDurationStatistics_Button4")}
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
			</header>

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
				</div>
			)}

			{/* ── Main Content ── */}
			<main>
				{pageType === "filter" ? (
					<FilterComponent
						onClose={() => setShowFilter(false)}
						onFilterSubmit={handleFilterSubmit}
						initialFilter={filterState.data}
						statisticsType={analyticsState.summaryCards}
						theme={theme}
					/>
				) : pageType === "export" ? (
					<ShareUserWorkspace
						module={"statistics"}
						onSubmit={onDownload}
						downloadTab={summaryCardsStaticData}
					/>
				) : (
					<div className="stats-layout">
						{/* ── Left panel ── */}
						<div className="stats-left">
							<StatisticsTab
								tab={analyticsState.summaryCards}
								theme={theme}
								selectedType={analyticsState.selectedUsageTab}
							/>

							<SummaryCard
								cards={analyticsState.summaryCards}
								onRefresh={handleRefresh}
								app_theme={app_theme}
								selectIndex={analyticsState.selectedUsageTab}
								onMonthChangeFunc={handleMonthFunc}
								onMonthChange={setSelectedMonthEpoch}
								selectedMonthEpoch={selectedMonthEpoch}
								cardData={DURATION}
								deviceRegion={deviceInstallation}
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
									{"Active Duration Trend"}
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

export default ActiveDuration_Statistics;
