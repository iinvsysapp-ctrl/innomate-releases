import { useState, useEffect, useMemo, useReducer } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
	analyticsReducer,
	filterAPIPayload,
	filterReducer,
	getCummulationAPI,
	getCurrentEpoch,
	getDeviceZone,
	getIsWaterAPI,
	getMonthlySessionAPI,
	getMonthStartEpoch,
	getUserBasedPayload,
	groupDataByWeek,
	nonFilterAPIPayload,
	setAnalyticsCard,
	ThunderIcon,
	WaterIcon,
} from "@packages/shared";
import { useTheme } from "@innomate/theme";
import SummaryCard from "../components/summarCard";
import BarChart from "../components/barChart";
import ChartTab from "../components/chartTab";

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
const ChevronDown = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		style={{ width: 15, height: 15, flexShrink: 0 }}
	>
		<polyline points="6 9 12 15 18 9" />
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
			style={{
				position: "fixed",
				inset: 0,
				zIndex: 50,
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				backgroundColor: "rgba(0,0,0,0.4)",
			}}
		>
			<div
				style={{
					backgroundColor: bg,
					borderRadius: 20,
					padding: 24,
					width: "90%",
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
					<span style={{ fontWeight: 700, fontSize: 15, color: ttl }}>Statistics Info</span>
					<button
						onClick={onClose}
						style={{ background: "none", border: "none", cursor: "pointer", color: txt }}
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
							<span style={{ fontSize: 13, color: txt, lineHeight: 1.55 }}>{b}</span>
						</div>
					))}
				</div>
				<button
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

// ─── Filter Panel ─────────────────────────────────────────────────────────────
const FilterPanel = ({ onClose, darkMode }) => {
	const [expanded, setExpanded] = useState(0);
	const [selected, setSelected] = useState(null);
	const nodes = [
		{
			label: "List of Buildings",
			options: [
				{ name: "Block A", _id: "a1" },
				{ name: "Block B", _id: "a2" },
			],
		},
		{
			label: "List of Floors",
			options: [
				{ name: "Floor 1", _id: "f1" },
				{ name: "Floor 2", _id: "f2" },
			],
		},
	];
	const border = darkMode ? "#3a3d41" : `${PRIMARY_COLOR}40`;
	const itemBg = darkMode ? "#23262A" : "#fff";
	const headerBg = darkMode ? "#2a2d31" : "#fafafa";
	const txtColor = darkMode ? "#9b9b9b" : "#797979";
	const titleColor = darkMode ? "#fff" : "#23262A";

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
			{nodes.map((node, i) => (
				<div
					key={i}
					style={{ borderRadius: 12, border: `1px solid ${border}`, overflow: "hidden" }}
				>
					<button
						onClick={() => setExpanded(expanded === i ? -1 : i)}
						style={{
							width: "100%",
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							padding: "12px 16px",
							backgroundColor: headerBg,
							border: "none",
							cursor: "pointer",
						}}
					>
						<span style={{ fontWeight: 600, fontSize: 13, color: titleColor }}>{node.label}</span>
						<ChevronDown />
					</button>
					{expanded === i &&
						node.options.map((opt, j) => (
							<button
								key={j}
								onClick={() => setSelected(opt._id)}
								style={{
									width: "100%",
									display: "flex",
									justifyContent: "space-between",
									alignItems: "center",
									padding: "11px 16px",
									fontSize: 13,
									color: txtColor,
									backgroundColor: itemBg,
									border: "none",
									borderTop: `1px solid ${border}`,
									cursor: "pointer",
									textAlign: "left",
								}}
							>
								<span>{opt.name}</span>
								<div
									style={{
										width: 18,
										height: 18,
										borderRadius: "50%",
										border: `2px solid ${PRIMARY_COLOR}`,
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
									}}
								>
									{selected === opt._id && (
										<div
											style={{
												width: 10,
												height: 10,
												borderRadius: "50%",
												backgroundColor: PRIMARY_COLOR,
											}}
										/>
									)}
								</div>
							</button>
						))}
				</div>
			))}
			<button
				onClick={onClose}
				style={{
					width: "100%",
					padding: "11px 0",
					borderRadius: 12,
					backgroundColor: PRIMARY_COLOR,
					color: "#fff",
					fontWeight: 600,
					fontSize: 14,
					border: "none",
					cursor: "pointer",
				}}
			>
				Done
			</button>
		</div>
	);
};

// ─── Export Panel ─────────────────────────────────────────────────────────────
const ExportPanel = ({ darkMode, onClose }) => {
	const border = darkMode ? "#3a3d41" : `${PRIMARY_COLOR}50`;
	const txtColor = darkMode ? "#9b9b9b" : "#797979";
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
			<p style={{ fontSize: 13, color: txtColor }}>
				Download your statistics report for the selected period.
			</p>
			{["PDF Report", "CSV Export", "Excel Sheet"].map((fmt) => (
				<button
					key={fmt}
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						padding: "12px 16px",
						borderRadius: 12,
						border: `1px solid ${border}`,
						backgroundColor: "transparent",
						fontSize: 13,
						color: txtColor,
						cursor: "pointer",
					}}
				>
					<span>{fmt}</span>
					<DownloadIcon />
				</button>
			))}
			<button
				onClick={onClose}
				style={{
					marginTop: 4,
					width: "100%",
					padding: "11px 0",
					borderRadius: 12,
					backgroundColor: PRIMARY_COLOR,
					color: "#fff",
					fontWeight: 600,
					fontSize: 14,
					border: "none",
					cursor: "pointer",
				}}
			>
				Close
			</button>
		</div>
	);
};

// ─── Main Statistics Component ────────────────────────────────────────────────
const summaryCardsStaticData = [
	{ label: "Energy Usage", value: 0, unit: "Units", key: "energy", magnitude: "" },
	{ label: "Water Usage", value: 0, unit: "Liters", key: "water", magnitude: "" },
];

const ENERGY = "energy";
const WATER = "water";

const NoDeviceFound = "No associated devices found for you at the selected location.";

const Statistics = () => {
	const { theme } = useTheme();
	const [loader, setLoader] = useState(false);
	const [showExport, setShowExport] = useState(false);
	const [showFilter, setShowFilter] = useState(false);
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
		summaryCards: [],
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
	const dispatch = useDispatch();
	const { mode } = useTheme();

	let darkMode = !mode;

	const updateAnalytics = (payload) => dispatchAnalytics({ type: "SET_ALL", payload });
	const updateFilter = (payload) => dispatchFilter({ type: "SET_ALL", payload });

	const handleInfoModel = () => {
		setShowInfo(true);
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
		setLoader(true);
		const payloadData = filter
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

		if (!payloadData?.timezone) {
			updateAnalytics({ pairedDevice: NoDeviceFound });
			setLoader(false);
			return;
		}

		const responseData = await getCummulationAPI(payloadData);
		if (!responseData) return;

		const merged = summaryCards.map((item) => {
			const match = responseData[item.key];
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
	const handleRefresh = () => {
		let currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		proccessData(currentEpoch, oldestDeviceTime);
	};

	const handleMonthFunc = (endEpoch) => {
		proccessData(endEpoch, oldestDeviceTime);
	};

	const chart = useMemo(
		() => analyticsState.chartData[analyticsState.selectedTab] || [],
		[analyticsState],
	);

	const fetchData = async (summaryCards) => {
		const currentEpoch = getCurrentEpoch();
		setSelectedMonthEpoch(currentEpoch);
		const oldestDeviceTimeZone = await getDeviceZone(getUserBasedPayload());
		setOldestDeviceTime(oldestDeviceTimeZone);
		proccessData(currentEpoch, oldestDeviceTimeZone, summaryCards);
	};
	useEffect(() => {
		if (!analyticsState.summaryCards.length) return;
		fetchData(analyticsState.summaryCards);
	}, [analytics_card_update?.cardData]);

	const getStatisticsType = async () => {
		// const responseData = await getIsWaterAPI();
		const responseData = { is_water: true };
		const cards = responseData?.is_water ? summaryCardsStaticData : [summaryCardsStaticData[0]];
		updateAnalytics({ summaryCards: cards });
		return cards;
	};
	useEffect(() => {
		const init = async () => {
			const cards = await getStatisticsType();
			await fetchData(cards);
		};
		init();
	}, []);
	// ─── Theme tokens ──────────────────────────────────────────────────────────
	const cardBg = darkMode ? "#23262A" : "#FFFFFF";
	const txtMain = darkMode ? "#FFFFFF" : "#23262A";
	const txtMute = darkMode ? "#9b9b9b" : "#797979";
	const divider = darkMode ? "#3a3d41" : "#e5e7eb";

	return (
		<div
			style={{
				minHeight: "100vh",
				// backgroundColor: theme.colors.primaryBrand,
				// fontFamily: theme.typography.fontFamily.medium,
			}}
		>
			<header
				style={{
					position: "sticky",
					top: 0,
					zIndex: 30,
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					padding: "12px 24px",
				}}
			>
				<div></div>
				<div style={{ display: "flex", alignItems: "center", gap: 10 }}>
					<button
						onClick={() => {
							setShowFilter((f) => !f);
							setShowExport(false);
						}}
						style={{
							display: "flex",
							alignItems: "center",
							gap: 6,
							padding: "8px 14px",
							borderRadius: 36,
							border: `1px solid ${showFilter ? theme.colors.primaryBrand : theme.colors.primaryBrand}`,
							// backgroundColor: showFilter ? theme.colors.primaryBrand : cardBg,
							color: showFilter ? "#fff" : txtMute,
							fontSize: 13,
							fontWeight: 500,
							cursor: "pointer",
						}}
					>
						<FilterIcon color={theme.colors.primaryBrand} />
						<span style={{ color: theme.colors.primaryBrand }}>Filter</span>
					</button>
					<button
						onClick={() => {
							setShowExport((e) => !e);
							setShowFilter(false);
						}}
						style={{
							display: "flex",
							alignItems: "center",
							gap: 6,
							padding: "8px 14px",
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
						<span>Download</span>
					</button>
				</div>
			</header>

			<main className="stats-main">
				<div className="stats-layout">
					<div className="stats-left">
						{/* Energy / Water toggle */}
						<div
							style={{
								borderRadius: 36,
								padding: 4,
								backgroundColor: cardBg,
								boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
								display: "flex",
								gap: 4,
							}}
						>
							{/* {analyticsState.summaryCards.map((type) => (
								<button
									key={type}
									onClick={() => dispatch(setAnalyticsCard({ cardData: type?.key }))}
									style={{
										flex: 1,
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										gap: 8,
										padding: "10px 0",
										borderRadius: 36,
										border: "none",
										backgroundColor:
											analytics_card_update?.cardData === type
												? theme.colors.primaryBrand
												: "transparent",
										color: analytics_card_update?.cardData === type ? "#fff" : txtMute,
										fontSize: 13,
										fontWeight: 500,
										cursor: "pointer",
										transition: "all 0.2s",
									}}
								>
									{type === "energy" ? (
										<ThunderIcon
											color={
												analytics_card_update?.cardData === ENERGY ? "white" : theme.colors.primaryBrand
											}
										/>
									) : (
										<WaterIcon
											color={
												analytics_card_update?.cardData === WATER ? "white" : theme.colors.primaryBrand
											}
										/>
									)}
									{type === "energy" ? "Energy Used" : "Water Used"}
								</button>
							))} */}
							{analyticsState.summaryCards.map((type) => (
								<button
									key={type.key}
									onClick={() => dispatch(setAnalyticsCard({ cardData: type?.key }))}
									style={{
										flex: 1,
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										gap: 8,
										padding: "10px 0",
										borderRadius: 36,
										border: "none",
										fontSize: 13,
										fontWeight: 500,
										cursor: "pointer",
										transition: "all 0.2s",
										backgroundColor:
											analytics_card_update?.cardData === type.key // ← was: === type (object)
												? theme.colors.primaryBrand
												: "transparent",
										color: analytics_card_update?.cardData === type.key ? "#fff" : txtMute, // ← same fix
									}}
								>
									{type.key === "energy" ? ( // ← was: type === "energy"
										<ThunderIcon
											color={
												analytics_card_update?.cardData === ENERGY ? "white" : theme.colors.primaryBrand
											}
										/>
									) : (
										<WaterIcon
											color={
												analytics_card_update?.cardData === WATER ? "white" : theme.colors.primaryBrand
											}
										/>
									)}
									{type.key === "energy" ? "Energy Used" : "Water Used"} {/* ← same fix */}
								</button>
							))}
						</div>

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

						{showFilter && (
							<div
								style={{
									borderRadius: 16,
									padding: 16,
									backgroundColor: cardBg,
									boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
								}}
							>
								<div
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										marginBottom: 12,
									}}
								>
									<span style={{ fontWeight: 600, fontSize: 14, color: txtMain }}>Filter</span>
									<button
										onClick={() => setShowFilter(false)}
										style={{
											background: "none",
											border: "none",
											cursor: "pointer",
											color: txtMute,
										}}
									>
										<XIcon />
									</button>
								</div>
								<FilterPanel onClose={() => setShowFilter(false)} darkMode={darkMode} />
							</div>
						)}
					</div>

					{/* Right panel — chart */}
					<div
						style={{
							flex: 1,
							borderRadius: 16,
							padding: "20px 24px",
							backgroundColor: cardBg,
							boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
							minWidth: 0,
							width: "100%",
						}}
					>
						{showExport ? (
							<>
								<div
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										marginBottom: 16,
									}}
								>
									<span style={{ fontWeight: 700, fontSize: 15, color: txtMain }}>Download Report</span>
									<button
										onClick={() => setShowExport(false)}
										style={{
											background: "none",
											border: "none",
											cursor: "pointer",
											color: txtMute,
										}}
									>
										<XIcon />
									</button>
								</div>
								<ExportPanel darkMode={darkMode} onClose={() => setShowExport(false)} />
							</>
						) : (
							<>
								<div>
									<h2
										style={{
											fontSize: 18,
											fontWeight: 700,
											color: txtMain,
											margin: 0,
										}}
									>
										{analytics_card_update?.cardData == ENERGY
											? "Energy Usage Trend"
											: "Water Usage Trend"}
									</h2>
									<p style={{ fontSize: 12, color: txtMute, marginTop: 3 }}>
										{analyticsState.selectedTab}
									</p>
								</div>
								<div style={{ marginTop: 24 }}>
									<BarChart data={chart} selectedUsageTab={analyticsState.selectedUsageTab} />
								</div>
							</>
						)}
					</div>
				</div>
			</main>

			<InfoModal visible={showInfo} onClose={() => setShowInfo(false)} darkMode={darkMode} />

			<style>{`
				.stats-main   { padding: 24px; }
				.stats-layout { display: flex; flex-direction: row; gap: 20px; align-items: flex-start; }
				.stats-left   { width: 300px; flex-shrink: 0; display: flex; flex-direction: column; gap: 16px; }

				@media (max-width: 1024px) {
					.stats-left { width: 260px; }
				}
				@media (max-width: 768px) {
					.stats-layout { flex-direction: column; }
					.stats-left   { width: 100%; }
					.stats-main   { padding: 16px; }
				}
				@media (max-width: 480px) {
					.stats-main { padding: 12px; }
				}
				::-webkit-scrollbar { display: none; }
			`}</style>
		</div>
	);
};

export default Statistics;
