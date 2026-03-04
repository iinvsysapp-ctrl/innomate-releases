import { useCallback, useEffect, useMemo, useState } from "react";
import MonthDropdown from "./monthDropdown";
import { useTheme } from "@innomate/theme";
import { displayValue, getCurrentEpoch } from "@packages/shared";
import { useSelector } from "react-redux";

const SummaryCard = ({
	cards = [],
	onRefresh,
	app_theme,
	onMonthChangeFunc,
	onMonthChange,
	selectedMonthEpoch,
	cardData = "",
	deviceRegion,
}) => {
	const [isUpdating, setUpdating] = useState(false);
	const [showInfo, setShowInfo] = useState(false);
	const { theme } = useTheme();
	const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
	const [displayVal, setDisplayVal] = useState(null);

	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const [currentTime, setCurrentTime] = useState(() => getCurrentEpoch());

	const computeDisplayValue = useCallback(async () => {
		try {
			if (cardData === "energy") {
				const v = cards?.[0]?.value ?? 0;
				const mag = cards?.[0]?.magnitude ?? "";
				const unit = cards?.[0]?.unit ?? "";
				setDisplayVal(`${v}${mag} ${unit}`);
			} else {
				const computed = displayValue(cards?.[1]);
				setDisplayVal(computed ?? "0s");
			}
		} catch (err) {
			setDisplayVal("0s");
		}
	}, [cardData, cards]);

	useEffect(() => {
		computeDisplayValue();
	}, [computeDisplayValue]);

	const renderedCardValue = useMemo(
		() =>
			displayVal ??
			(cardData === "energy"
				? `${cards?.[0]?.value ?? 0}${cards?.[0]?.magnitude ?? ""} ${cards?.[0]?.unit ?? "Kwh"}`
				: "0s"),
		[displayVal, cardData, cards],
	);

	const getMyTargetTime = () => {
		if (cardData === "energy") {
			return analytics_card_update?.energyTargetTime || 0;
		} else if (cardData === "water") {
			return analytics_card_update?.waterTargetTime || 0;
		}
		return 0;
	};

	const calculateRemainingTime = useCallback(() => {
		const targetTime = getMyTargetTime();
		if (!targetTime) return 0;
		const remaining = Math.max(0, Math.ceil((targetTime - currentTime) / 1000));
		return remaining;
	}, [cardData, analytics_card_update, currentTime]);

	const refreshTimer = calculateRemainingTime();
	const isTimerRunning = refreshTimer > 0;

	// const txtM = darkMode ? "#9b9b9b" : "#797979";
	const txtM = "#9b9b9b";
	const ThunderIcon = () => (
		<svg
			viewBox="0 0 24 24"
			fill="currentColor"
			style={{ width: 16, height: 16, flexShrink: 0 }}
		>
			<path d="M13 2L4.5 13.5H11L10 22L19.5 10.5H13L13 2Z" />
		</svg>
	);
	const InfoIcon = () => (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			style={{ width: 14, height: 14 }}
		>
			<circle cx="12" cy="12" r="10" />
			<line x1="12" y1="8" x2="12" y2="12" />
			<line x1="12" y1="16" x2="12.01" y2="16" />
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
	return (
		<div
			style={{
				borderRadius: 16,
				padding: "16px 20px",
				backgroundColor: theme.colors.textSecondary,
				// boxShadow: darkMode ? "none" : "0 1px 8px rgba(0,0,0,0.06)",
			}}
		>
			<MonthDropdown
				selectedEpoch={selectedMonthEpoch}
				onMonthChange={onMonthChange}
				onMonthChangeFunc={onMonthChangeFunc}
				app_theme={app_theme}
				deviceRegion={deviceRegion}
			/>

			{/* Label row */}
			<div
				style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 14, marginBottom: 8 }}
			>
				<span style={{ color: theme.colors.primary }}>
					{cardData === "energy" ? <ThunderIcon /> : <ClockIcon />}
				</span>
				<span style={{ fontSize: 13, color: txtM }}>
					{cardData === "energy" ? "Energy Usage" : "Water Usage"}
				</span>
				<button
					onClick={() => setShowInfo(true)}
					style={{
						background: "none",
						border: "none",
						cursor: "pointer",
						color: txtM,
						display: "flex",
						alignItems: "center",
					}}
				>
					<InfoIcon />
				</button>
			</div>

			{/* Value + Refresh — same row, space-between, aligned to baseline */}
			<div
				style={{
					display: "flex",
					alignItems: "flex-end",
					justifyContent: "space-between",
					gap: 8,
				}}
			>
				{/* Value */}
				<div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
					<span style={{ fontSize: 38, fontWeight: 700, color: "#49C240", lineHeight: 1 }}>
						{renderedCardValue}
					</span>
					{/* {unit && <span style={{ fontSize: 14, color: txtM }}>{""}</span>} */}
				</div>

				{/* Refresh controls — bottom-aligned with value */}
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						alignItems: "flex-end",
						gap: 4,
						paddingBottom: 3,
					}}
				>
					{isUpdating && (
						<span style={{ fontSize: 11, color: txtM, opacity: 0.6 }}>Refreshing...</span>
					)}
					{isTimerRunning ? (
						<span style={{ fontSize: 11, color: txtM }}>Next refresh in: {fmt(refreshTimer)}</span>
					) : !isUpdating ? (
						<button
							onClick={onRefresh}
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
