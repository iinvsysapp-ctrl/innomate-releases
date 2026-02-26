import { useState, useEffect, useCallback, useMemo, useReducer, useContext } from "react";
import { getDeviceTimeZone } from "@packages/shared/src/statistics_module/statistics_pojo";
import { useDispatch, useSelector } from "react-redux";
import {
	getCurrentEpoch,
	getMonthStartEpoch,
	groupDataByWeek,
} from "@packages/shared/src/statistics_module/statistics_utils";
import {
	analyticsReducer,
	filterAPIPayload,
	filterReducer,
} from "@packages/shared/src/statistics_module/statistics_helper";
import {
	getCummulationAPI,
	getMonthlySessionAPI,
} from "@packages/shared/src/statistics_module/statistics_api";
import { setAnalyticsCard } from "@packages/shared/src/redux/slice/analytics_slice";
import SummaryCard from "../components/summarCard";

// ─── Constants ────────────────────────────────────────────────────────────────
const PRIMARY_COLOR = "#CBAF87";
const CHART_HEIGHT = 240; // px — concrete height so bars always render

// ─── Demo data ────────────────────────────────────────────────────────────────
const DEMO_CHART_DATA = {
	"Week 1": [
		{ x: "27", y: 56, magnitude: "", unit: "Units", value: 56 },
		{ x: "28", y: 22, magnitude: "", unit: "Units", value: 22 },
		{ x: "29", y: 35, magnitude: "", unit: "Units", value: 35 },
		{ x: "30", y: 22, magnitude: "", unit: "Units", value: 22 },
		{ x: "01", y: 18, magnitude: "", unit: "Units", value: 18 },
		{ x: "02", y: 42, magnitude: "", unit: "Units", value: 42 },
		{ x: "03", y: 60, magnitude: "", unit: "Units", value: 60 },
	],
	"Week 2": [
		{ x: "04", y: 30, magnitude: "", unit: "Units", value: 30 },
		{ x: "05", y: 45, magnitude: "", unit: "Units", value: 45 },
		{ x: "06", y: 28, magnitude: "", unit: "Units", value: 28 },
		{ x: "07", y: 52, magnitude: "", unit: "Units", value: 52 },
		{ x: "08", y: 38, magnitude: "", unit: "Units", value: 38 },
		{ x: "09", y: 20, magnitude: "", unit: "Units", value: 20 },
		{ x: "10", y: 65, magnitude: "", unit: "Units", value: 65 },
	],
	"Week 3": [
		{ x: "11", y: 40, magnitude: "", unit: "Units", value: 40 },
		{ x: "12", y: 33, magnitude: "", unit: "Units", value: 33 },
		{ x: "13", y: 55, magnitude: "", unit: "Units", value: 55 },
		{ x: "14", y: 25, magnitude: "", unit: "Units", value: 25 },
		{ x: "15", y: 48, magnitude: "", unit: "Units", value: 48 },
		{ x: "16", y: 36, magnitude: "", unit: "Units", value: 36 },
		{ x: "17", y: 70, magnitude: "", unit: "Units", value: 70 },
	],
	"Week 4": [
		{ x: "18", y: 15, magnitude: "", unit: "Units", value: 15 },
		{ x: "19", y: 42, magnitude: "", unit: "Units", value: 42 },
		{ x: "20", y: 38, magnitude: "", unit: "Units", value: 38 },
		{ x: "21", y: 60, magnitude: "", unit: "Units", value: 60 },
		{ x: "22", y: 22, magnitude: "", unit: "Units", value: 22 },
		{ x: "23", y: 50, magnitude: "", unit: "Units", value: 50 },
		{ x: "24", y: 45, magnitude: "", unit: "Units", value: 45 },
	],
};

const DEMO_SUMMARY = {
	energy: { label: "Energy Usage", value: 123, unit: "Units", magnitude: "" },
	water: { label: "Water Usage", value: "214", unit: "Liters", magnitude: "" },
};

const MONTHS = [
	{ label: "This Month", end_epoch: Date.now(), year: new Date().getFullYear() },
	{
		label: "Last Month",
		end_epoch: Date.now() - 30 * 86400000,
		year: new Date().getFullYear(),
	},
	{
		label: "2 Months Ago",
		end_epoch: Date.now() - 60 * 86400000,
		year: new Date().getFullYear(),
	},
	{
		label: "3 Months Ago",
		end_epoch: Date.now() - 90 * 86400000,
		year: new Date().getFullYear() - (new Date().getMonth() < 3 ? 1 : 0),
	},
];

// ─── Icons ────────────────────────────────────────────────────────────────────
const ThunderIcon = () => (
	<svg viewBox="0 0 24 24" fill="currentColor" style={{ width: 16, height: 16, flexShrink: 0 }}>
		<path d="M13 2L4.5 13.5H11L10 22L19.5 10.5H13L13 2Z" />
	</svg>
);
const ClockIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth="2"
		style={{ width: 16, height: 16, flexShrink: 0 }}
	>
		<circle cx="12" cy="12" r="10" />
		<polyline points="12 6 12 12 16 14" />
	</svg>
);
const FilterIcon = () => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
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

// ─── Animated Bar ─────────────────────────────────────────────────────────────
/**
 * Key fix: uses a pixel height derived from CHART_HEIGHT — never collapses.
 * CSS transition fires after mount via a tiny setTimeout.
 */
const AnimatedBar = ({ heightPx, delay = 0 }) => {
	const [h, setH] = useState(0);
	useEffect(() => {
		const t = setTimeout(() => setH(heightPx), delay + 40);
		return () => clearTimeout(t);
	}, [heightPx, delay]);

	return (
		<div
			style={{
				width: "50%",
				height: h,
				backgroundColor: PRIMARY_COLOR,
				borderRadius: "15px 15px 0 0",
				transition: "height 0.55s cubic-bezier(0.34, 1.3, 0.64, 1)",
				transitionDelay: `${delay}ms`,
			}}
		/>
	);
};

// ─── Bar Chart ────────────────────────────────────────────────────────────────
/**
 * The root fix: CHART_HEIGHT is a concrete pixel value set at the module level.
 * The bar area has an explicit `height: CHART_HEIGHT` so bars always have space.
 * No flex-1 or percentage heights that depend on an unconstrained parent.
 */
const BarChart = ({ data = [], selectedUsageTab = "energy" }) => {
	const maxVal = useMemo(() => {
		if (!data.length) return 1;
		return Math.max(...data.map((d) => parseFloat(d.y) || 0), 1);
	}, [data]);

	if (!data || data.length === 0) {
		return (
			<div
				style={{
					height: CHART_HEIGHT + 48,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				<p style={{ fontSize: 13, color: "#797979" }}>No data available.</p>
			</div>
		);
	}

	const LABEL_H = 24; // px reserved above each bar for the value label
	const XAXIS_H = 32; // px for x-axis labels below
	const BAR_AREA = CHART_HEIGHT - LABEL_H; // drawable bar space

	return (
		<div style={{ width: "100%" }}>
			{/* Bar + label rows */}
			<div style={{ display: "flex", alignItems: "flex-end", height: CHART_HEIGHT }}>
				{data.map((d, i) => {
					const pct = (parseFloat(d.y) || 0) / maxVal;
					const barPx = Math.round(pct * BAR_AREA);
					const label =
						d.y > 0
							? selectedUsageTab === "energy"
								? `${d.y}${d.magnitude || ""}`
								: `${d.y}${d.unit ? " " + d.unit : ""}`
							: "";

					return (
						<div
							key={i}
							style={{
								flex: 1,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								justifyContent: "flex-end",
								height: "100%",
							}}
						>
							{/* Value label — fixed 24px slot */}
							<div
								style={{
									height: LABEL_H,
									display: "flex",
									alignItems: "flex-end",
									justifyContent: "center",
									paddingBottom: 4,
								}}
							>
								<span style={{ fontSize: 10, color: "#797979", whiteSpace: "nowrap", lineHeight: 1 }}>
									{label}
								</span>
							</div>
							{/* Animated bar */}
							<AnimatedBar heightPx={barPx} delay={i * 55} />
						</div>
					);
				})}
			</div>

			{/* X-axis label row */}
			<div style={{ display: "flex", gap: 8, marginTop: 8, height: XAXIS_H }}>
				{data.map((d, i) => (
					<div key={i} style={{ flex: 1, textAlign: "center", fontSize: 11, color: "#797979" }}>
						{d.x}
					</div>
				))}
			</div>
		</div>
	);
};

// ─── Chart Tabs ───────────────────────────────────────────────────────────────
const ChartTabs = ({ tabs = [], selectedTab, onTabChange, darkMode }) => (
	<div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4, marginTop: 14 }}>
		{tabs.map((tab) => {
			const active = selectedTab === tab.key;
			return (
				<button
					key={tab.key}
					onClick={() => onTabChange(tab.key)}
					style={{
						flexShrink: 0,
						padding: "7px 18px",
						borderRadius: 10,
						fontSize: 13,
						fontWeight: active ? 600 : 500,
						cursor: "pointer",
						border: active ? "none" : `1px solid ${darkMode ? "#3a3d41" : "#e5e7eb"}`,
						backgroundColor: active ? PRIMARY_COLOR : darkMode ? "#2a2d31" : "#fff",
						color: active ? "#fff" : darkMode ? "#9b9b9b" : "#323232",
						transition: "all 0.18s",
					}}
				>
					{tab.label}
				</button>
			);
		})}
	</div>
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
				style={{ backgroundColor: bg, borderRadius: 20, padding: 24, width: "90%", maxWidth: 380 }}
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
						backgroundColor: PRIMARY_COLOR,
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

const StatisticsWeb = () => {
	const [loader, setLoader] = useState(false);
	const [showExport, setShowExport] = useState(false);
	const [cardType, setCardType] = useState(ENERGY);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [selectedMonthEpoch, setSelectedMonthEpoch] = useState(0);
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const user_id = useSelector((state) => state.user_state.user_id);
	const deviceInstall = route.params?.deviceInstallation || {};
	const [deviceRegion, setDeviceRegion] = useState("");
	// const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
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
	const dispatch = useDispatch();

	const updateAnalytics = (payload) => dispatchAnalytics({ type: "SET_ALL", payload });
	const updateFilter = (payload) => dispatchFilter({ type: "SET_ALL", payload });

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
			analytics_card_update?.cardData || WATER,
			filter,
			shareInfo,
			startEpoch,
			deviceRegion,
			installationEpoch,
		);
		setLoader(false);
	};

	const proccessData = (epoch) => {
		const objectData = filterState.urlObject ? filterState.urlObject : null;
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

	useEffect(() => {
		apiFunctionCall();
		return async () => {
			dispatch(
				setAnalyticsCard({
					cardData: "energy",
				}),
			);
			setShowExport(false);
		};
	}, [analytics_card_update?.cardData]);
	// Theme tokens
	const bg = darkMode ? "#1A1D21" : "#F4F4F4";
	const cardBg = darkMode ? "#23262A" : "#FFFFFF";
	const txtMain = darkMode ? "#FFFFFF" : "#23262A";
	const txtMute = darkMode ? "#9b9b9b" : "#797979";
	const divider = darkMode ? "#2a2d31" : "#e5e7eb";

	return (
		<div
			style={{
				minHeight: "100vh",
				backgroundColor: bg,
				fontFamily: "'DM Sans','Helvetica Neue',sans-serif",
			}}
		>
			{/* ── Header ── */}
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
							borderRadius: 12,
							border: `1px solid ${showFilter ? PRIMARY_COLOR : divider}`,
							backgroundColor: showFilter ? PRIMARY_COLOR : "transparent",
							color: showFilter ? "#fff" : txtMute,
							fontSize: 13,
							fontWeight: 500,
							cursor: "pointer",
						}}
					>
						<FilterIcon />
						<span>Filter</span>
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
							borderRadius: 12,
							backgroundColor: PRIMARY_COLOR,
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

			{/* ── Body ── */}
			<main className="stats-main">
				<div className="stats-layout">
					{/* ── Left panel ── */}
					<div className="stats-left">
						{/* Energy / Duration toggle */}
						<div
							style={{
								borderRadius: 16,
								padding: 4,
								backgroundColor: cardBg,
								boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
								display: "flex",
								gap: 4,
							}}
						>
							{[ENERGY, WATER].map((type) => (
								<button
									key={type}
									onClick={() => setCardType(type)}
									style={{
										flex: 1,
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										gap: 8,
										padding: "10px 0",
										borderRadius: 12,
										border: "none",
										backgroundColor: cardType === type ? PRIMARY_COLOR : "transparent",
										color: cardType === type ? "#fff" : txtMute,
										fontSize: 13,
										fontWeight: 500,
										cursor: "pointer",
										transition: "all 0.2s",
									}}
								>
									{type === "energy" ? <ThunderIcon /> : <ClockIcon />}
									{type === "energy" ? "Energy Used" : "Water Used"}
								</button>
							))}
						</div>

						{/* Summary card */}
						<SummaryCard
							cards={analyticsState.summaryCards}
							onRefresh={handleRefresh}
							app_theme={app_theme}
							selectIndex={analyticsState.selectedUsageTab}
							onMonthChangeFunc={handleMonthFunc}
							onMonthChange={setSelectedMonthEpoch}
							selectedMonthEpoch={selectedMonthEpoch}
							cardData={analytics_card_update?.cardData}
							deviceRegion={deviceRegion}
						/>

						{/* Date Range list */}
						<div
							style={{
								borderRadius: 16,
								overflow: "hidden",
								backgroundColor: cardBg,
								boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
							}}
						>
							<div
								style={{
									padding: "10px 16px",
									fontSize: 11,
									fontWeight: 600,
									textTransform: "uppercase",
									letterSpacing: "0.06em",
									color: txtMute,
									borderBottom: `1px solid ${divider}`,
								}}
							>
								Date Range
							</div>
							{MONTHS.map((m, i) => {
								const isAct = selectedEpoch === m.end_epoch;
								return (
									<button
										key={i}
										onClick={() => setSelectedEpoch(m.end_epoch)}
										style={{
											width: "100%",
											textAlign: "left",
											padding: "11px 16px",
											fontSize: 13,
											fontWeight: isAct ? 600 : 400,
											color: isAct ? "#fff" : txtMute,
											backgroundColor: isAct ? PRIMARY_COLOR : "transparent",
											border: "none",
											borderBottom: i < MONTHS.length - 1 ? `1px solid ${divider}` : "none",
											cursor: "pointer",
											transition: "background 0.15s",
										}}
									>
										{m.label}
									</button>
								);
							})}
						</div>

						{/* Inline Filter */}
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
										style={{ background: "none", border: "none", cursor: "pointer", color: txtMute }}
									>
										<XIcon />
									</button>
								</div>
								<FilterPanel onClose={() => setShowFilter(false)} darkMode={darkMode} />
							</div>
						)}
					</div>

					{/* ── Right panel: chart ── */}
					<div
						style={{
							flex: 1,
							borderRadius: 16,
							padding: "20px 24px",
							backgroundColor: cardBg,
							boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
							minWidth: 0,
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
										style={{ background: "none", border: "none", cursor: "pointer", color: txtMute }}
									>
										<XIcon />
									</button>
								</div>
								<ExportPanel darkMode={darkMode} onClose={() => setShowExport(false)} />
							</>
						) : (
							<>
								<div>
									<h2 style={{ fontSize: 18, fontWeight: 700, color: txtMain, margin: 0 }}>
										Energy Usage Trend
									</h2>
									<p style={{ fontSize: 12, color: txtMute, marginTop: 3 }}>Last 7 days</p>
								</div>

								{/* ✅ Fixed-height bar chart wrapper — no flex-1, no min-h-0 */}
								<div style={{ marginTop: 24 }}>
									<BarChart data={chartData} selectedUsageTab={cardType} />
								</div>
							</>
						)}
					</div>
				</div>
			</main>

			{/* ── Info Modal ── */}
			<InfoModal visible={showInfo} onClose={() => setShowInfo(false)} darkMode={darkMode} />

			{/* ── Responsive styles ── */}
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
				/* Hide scrollbars on tab row */
				::-webkit-scrollbar { display: none; }
			`}</style>
		</div>
	);
};

export default StatisticsWeb;
