import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import MonthDropdown from "./monthDropdown";
import { useTheme } from "@innomate/theme";
import {
	displayValue,
	InfoIcon,
	refreshAnalytics,
	setAnalyticsCard,
	socketEventEmitter,
	ThunderIcon,
	TIMER_DURATION,
	WaterIcon,
} from "@packages/shared";
import { useDispatch, useSelector } from "react-redux";

const PRIMARY_COLOR = "#CBAF87";
const GREEN_COLOR = "#49C240";

const SummaryCard = ({
	cards = [],
	onRefresh,
	app_theme,
	onMonthChangeFunc,
	onMonthChange,
	selectedMonthEpoch,
	cardData = "",
	deviceRegion,
	handleInfoModel,
	userID,
	shareScreenInfo,
}) => {
	const { theme } = useTheme();
	const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

	const [displayVal, setDisplayVal] = useState(null);
	const [updateStatus, setUpdateStatus] = useState(false);

	const dispatch = useDispatch();
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);

	const targetTime =
		cardData === "energy"
			? analytics_card_update?.energyTargetTime || 0
			: cardData === "water"
				? analytics_card_update?.waterTargetTime || 0
				: analytics_card_update?.durationTargetTime || 0;

	const [now, setNow] = useState(() => Date.now());
	const refreshTimer = targetTime ? Math.max(0, Math.ceil((targetTime - now) / 1000)) : 0;
	const isTimerRunning = refreshTimer > 0;

	useEffect(() => {
		if (!isTimerRunning) return;
		const id = setInterval(() => setNow(Date.now()), 1000);
		return () => clearInterval(id);
	}, [isTimerRunning]);

	const latestRef = useRef({});
	latestRef.current = { analytics_card_update, cardData, onRefresh, dispatch };

	const setTimerTargetTime = useCallback((timestamp) => {
		const { analytics_card_update, cardData, dispatch } = latestRef.current;
		dispatch(
			setAnalyticsCard({
				...analytics_card_update,
				energyTargetTime: analytics_card_update?.energyTargetTime || 0,
				waterTargetTime: analytics_card_update?.waterTargetTime || 0,
				durationTargetTime: analytics_card_update?.durationTargetTime || 0,
				...(cardData === "energy"
					? { energyTargetTime: timestamp }
					: cardData === "water"
						? { waterTargetTime: timestamp }
						: { durationTargetTime: timestamp }),
			}),
		);
	}, []);

	useEffect(() => {
		if (targetTime && now >= targetTime) {
			setTimerTargetTime(0);
		}
	}, [now, targetTime, setTimerTargetTime]);

	const refreshTimeoutRef = useRef(null);

	const refreshAnalyticsStatus = useCallback(() => {
		if (refreshTimeoutRef.current) {
			clearTimeout(refreshTimeoutRef.current);
		}
		refreshTimeoutRef.current = setTimeout(() => {
			refreshTimeoutRef.current = null;
			const { cardData, onRefresh } = latestRef.current;
			setTimerTargetTime(Date.now() + TIMER_DURATION * 1000);
			onRefresh(cardData);
			setUpdateStatus(false);
		}, 5000);
	}, [setTimerTargetTime]);

	useEffect(() => {
		socketEventEmitter.on("refresh_analytics_update_status", refreshAnalyticsStatus);
		return () => {
			socketEventEmitter.off("refresh_analytics_update_status", refreshAnalyticsStatus);
			if (refreshTimeoutRef.current) {
				clearTimeout(refreshTimeoutRef.current);
				refreshTimeoutRef.current = null;
			}
		};
	}, [refreshAnalyticsStatus]);

	useEffect(() => {
		try {
			setDisplayVal(
				cardData === "energy"
					? `${cards?.[0]?.value ?? 0}${cards?.[0]?.magnitude ?? ""} ${cards?.[0]?.unit ?? ""}`
					: cardData === "water"
						? `${cards?.[1]?.value ?? 0}${cards?.[1]?.magnitude ?? ""} ${cards?.[1]?.unit ?? ""}`
						: (displayValue(cards[0]?.value) ?? "0s"),
			);
		} catch {
			setDisplayVal("0");
		}
	}, [cardData, cards]);

	const renderedCardValue = useMemo(
		() =>
			displayVal ??
			(cardData === "energy"
				? `${cards?.[0]?.value ?? 0}${cards?.[0]?.magnitude ?? ""} ${cards?.[0]?.unit ?? ""}`
				: cardData === "water"
					? `${cards?.[1]?.value ?? 0}${cards?.[1]?.magnitude ?? ""} ${cards?.[1]?.unit ?? ""}`
					: "0s"),
		[displayVal, cardData, cards],
	);

	const handleRefresh = useCallback(() => {
		if (isTimerRunning || updateStatus || !userID) return;
		setUpdateStatus(true);
		try {
			const payload = shareScreenInfo?.isSharedScreen
				? { shared: true, assignedFrom: shareScreenInfo.user_id, user_id: userID }
				: { shared: false, user_id: userID };
			dispatch(setAnalyticsCard({ ...analytics_card_update, prevCardState: cardData }));
			refreshAnalytics(payload, setUpdateStatus);
		} catch {
			setTimerTargetTime(0);
			setUpdateStatus(false);
		}
	}, [
		isTimerRunning,
		updateStatus,
		userID,
		shareScreenInfo,
		dispatch,
		analytics_card_update,
		cardData,
		setTimerTargetTime,
	]);

	const RefreshIcon = () => (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			style={{ width: 13, height: 13 }}
		>
			<polyline points="23 4 23 10 17 10" />
			<path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
		</svg>
	);

	const txtM = "#9b9b9b";

	return (
		<div
			style={{
				borderRadius: 16,
				padding: "16px 20px",
				backgroundColor: "#FFFFFF",
				boxShadow: "0 1px 8px rgba(0,0,0,0.06)",
			}}
		>
			<MonthDropdown
				selectedEpoch={selectedMonthEpoch}
				onMonthChange={onMonthChange}
				onMonthChangeFunc={onMonthChangeFunc}
				app_theme={app_theme}
				deviceRegion={deviceRegion}
			/>

			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: 6,
					marginTop: 14,
					marginBottom: 8,
				}}
			>
				<span>
					{cardData === "energy" ? (
						<ThunderIcon color={GREEN_COLOR} />
					) : cardData === "water" ? (
						<WaterIcon color={GREEN_COLOR} />
					) : (
						<ThunderIcon color={GREEN_COLOR} />
					)}
				</span>
				<span style={{ fontSize: 13, color: txtM }}>
					{cardData === "energy"
						? "Energy Usage"
						: cardData === "water"
							? "Water Usage"
							: "Active Duration"}
				</span>
				<button
					onClick={handleInfoModel}
					style={{
						background: "none",
						border: "none",
						cursor: "pointer",
						color: txtM,
						display: "flex",
						alignItems: "center",
						padding: 0,
					}}
				>
					<InfoIcon color={PRIMARY_COLOR} />
				</button>
			</div>

			<div
				style={{
					display: "flex",
					alignItems: "flex-end",
					justifyContent: "space-between",
					gap: 8,
				}}
			>
				<span
					style={{
						fontSize: 20,
						fontWeight: 700,
						color: GREEN_COLOR,
						lineHeight: 1,
					}}
				>
					{renderedCardValue}
				</span>

				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "flex-end",
						gap: 4,
						paddingBottom: 3,
					}}
				>
					{updateStatus && (
						<span style={{ fontSize: 11, color: txtM, opacity: 0.6 }}>Refreshing...</span>
					)}
					{isTimerRunning ? (
						<span style={{ fontSize: 11, color: txtM }}>Next refresh in: {fmt(refreshTimer)}</span>
					) : !updateStatus ? (
						<button
							onClick={handleRefresh}
							style={{
								display: "flex",
								alignItems: "center",
								gap: 4,
								fontSize: 12,
								color: txtM,
								background: "none",
								border: "none",
								cursor: "pointer",
							}}
						>
							<RefreshIcon /> Tap to refresh
						</button>
					) : null}
				</div>
			</div>
		</div>
	);
};

export default SummaryCard;
