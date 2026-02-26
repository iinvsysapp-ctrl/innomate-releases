import React, { useRef, useEffect, useCallback, useMemo, useState } from "react";
import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	PixelRatio,
	DeviceEventEmitter,
} from "react-native";
import { useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../config/theme";
import ThunderIcon from "../SvgIcon/ThunderIconSvg";
import { useDispatch, useSelector } from "react-redux";
import { elementProps } from "../../helper/elementid";
import MonthDropdown from "./MonthDropDown";
import InfoIcon_SVG from "../SvgIcon/infoIcon_Svg";
import { refreshAnalytics } from "../helper";
import { getUserDetails } from "../../Application_Configuration_Modules/pojoFile/common_pojo";
import Alert from "../../AccountsManagement/Components/Alert";
import DotIcon from "react-native-vector-icons/Entypo";
import EventEmitter from "../../InstantSocket/eventEmitterStore";
import { displayValue } from "../Utils";
import ClockIcon_SVG from "../../Application_Configuration_Modules/commonAssets/svg/clockIconSvg";
import { useFocusEffect } from "@react-navigation/native";
import { setAnalyticsCard } from "@packages/shared/src/redux/slice/analytics_slice";
import { getCurrentEpoch } from "@packages/shared/src/statistics_module/statistics_utils";

const TIMER_DURATION = 150;

const SummaryCards = ({
	cards = [],
	onClick,
	app_theme,
	onMonthChangeFunc,
	onMonthChange,
	selectedMonthEpoch,
	cardData = "",
	deviceRegion,
}) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const analytics_card_update = useSelector(
		(state) => state.analytics_state.analytics_card || {},
	);
	const dispatch = useDispatch();

	const [showInfo, setShowInfo] = useState(false);
	const [updateStatus, setUpdateStatus] = useState(false);

	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const scaledFontSize = PixelRatio.getFontScale();
	const [netwokisset, setnetworkisset] = useState(false);

	// Timer-related refs
	const timerRef = useRef(null);
	const refreshTimeoutRef = useRef(null);

	// ✅ Keep latest values in ref
	const latestRef = useRef({
		analytics_card_update,
		cardData,
		onClick,
		dispatch,
	});

	// Update ref on every render to avoid stale closures
	latestRef.current.analytics_card_update = analytics_card_update;
	latestRef.current.cardData = cardData;
	latestRef.current.onClick = onClick;
	latestRef.current.dispatch = dispatch;

	// ✅ CRITICAL: Get target end time for THIS card
	const getMyTargetTime = () => {
		if (cardData === "energy") {
			return analytics_card_update?.energyTargetTime || 0;
		} else if (cardData === "duration") {
			return analytics_card_update?.durationTargetTime || 0;
		}
		return 0;
	};

	// ✅ State to force UI re-render every second
	const [currentTime, setCurrentTime] = useState(() => getCurrentEpoch());

	// ✅ Calculate remaining time from target end time
	const calculateRemainingTime = useCallback(() => {
		const targetTime = getMyTargetTime();
		if (!targetTime) return 0;
		const remaining = Math.max(0, Math.ceil((targetTime - currentTime) / 1000));
		return remaining;
	}, [cardData, analytics_card_update, currentTime]);

	const refreshTimer = calculateRemainingTime();
	const isTimerRunning = refreshTimer > 0;

	// ✅ Styles
	const styles = useMemo(
		() =>
			StyleSheet.create({
				container: {
					backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#FFFFFF",
					// height: "20%",
					paddingHorizontal: wpFromPx(10),
					borderRadius: 10,
					paddingVertical: hpFromPx(16),
					// shadowColor: "#797979",
					// shadowOffset: { width: 0, height: 0 },
					// shadowOpacity: 1,
					// shadowRadius: 2,
					// elevation: 15,
				},
				cardTitle: {
					fontFamily: FONT_FAMILY_REGULAR,
					fontSize: rfFromPx(16),
					color: app_theme?.text,
				},
				cardValue: {
					fontFamily: FONT_FAMILY_BOLD,
					fontSize: scaledFontSize > 1.15 ? rfFromPx(22) : rfFromPx(24),
					color: "#49C240",
				},
				timerText: {
					fontFamily: FONT_FAMILY_REGULAR,
					fontSize: scaledFontSize > 1.15 ? rfFromPx(10) : rfFromPx(12),
					color: app_theme?.text,
					marginTop: 5,
				},
				disabledButton: { opacity: 0.5 },
			}),
		[app_theme, wpFromPx, hpFromPx, rfFromPx, scaledFontSize],
	);

	// ✅ CRITICAL: Store target end time in Redux (timestamp when timer should end)
	const setTimerTargetTime = useCallback((targetTimestamp) => {
		const { analytics_card_update, cardData, dispatch } = latestRef.current;

		const payload = {
			device_id: analytics_card_update?.device_id,
			switchId: analytics_card_update?.switchId,
			device_name: analytics_card_update?.device_name,
			switch_name: analytics_card_update?.switch_name,
			prevCardState: analytics_card_update?.prevCardState,
		};

		// ✅ Store target end time for this card, preserve the other
		if (cardData === "energy") {
			payload.energyTargetTime = targetTimestamp;
			payload.durationTargetTime = analytics_card_update?.durationTargetTime || 0;
		} else if (cardData === "duration") {
			payload.durationTargetTime = targetTimestamp;
			payload.energyTargetTime = analytics_card_update?.energyTargetTime || 0;
		}

		dispatch(setAnalyticsCard(payload));
	}, []);

	const clearTimer = useCallback(() => {
		if (timerRef.current) {
			clearInterval(timerRef.current);
			timerRef.current = null;
		}
	}, []);

	// ✅ Start Timer Interval - updates UI every second
	const startTimerInterval = useCallback(() => {
		// Prevent duplicate timers
		if (timerRef.current) {
			return;
		}

		const targetTime = getMyTargetTime();
		if (!targetTime) {
			return;
		}

		// ✅ Update UI every second
		timerRef.current = setInterval(() => {
			const { cardData, dispatch, analytics_card_update } = latestRef.current;
			const currentTarget =
				cardData === "energy"
					? analytics_card_update?.energyTargetTime
					: analytics_card_update?.durationTargetTime;

			if (!currentTarget) {
				clearTimer();
				return;
			}

			// ✅ Update current time to trigger re-render
			setCurrentTime(getCurrentEpoch());

			const remaining = Math.max(0, Math.ceil((currentTarget - getCurrentEpoch()) / 1000));

			if (remaining <= 0) {
				clearTimer();

				// Clear target time in Redux
				const payload = {
					device_id: analytics_card_update?.device_id,
					switchId: analytics_card_update?.switchId,
				};

				if (cardData === "energy") {
					payload.energyTargetTime = 0;
					payload.durationTargetTime = analytics_card_update?.durationTargetTime || 0;
				} else {
					payload.durationTargetTime = 0;
					payload.energyTargetTime = analytics_card_update?.energyTargetTime || 0;
				}

				dispatch(setAnalyticsCard(payload));
			}
		}, 1000);
	}, [clearTimer, getMyTargetTime]);

	const formatTime = useCallback((seconds) => {
		const mins = Math.floor(seconds / 60);
		const secs = seconds % 60;
		return `${mins}:${secs.toString().padStart(2, "0")}`;
	}, []);

	// ✅ Handle Analytics Refresh Event
	const refreshAnalyticsStatus = useCallback(
		(data) => {
			const { analytics_card_update, cardData, onClick } = latestRef.current;

			if (
				analytics_card_update?.prevCardState &&
				analytics_card_update?.prevCardState === cardData
			) {
				// Clear any existing timeout
				if (refreshTimeoutRef.current) {
					clearTimeout(refreshTimeoutRef.current);
					refreshTimeoutRef.current = null;
				}

				// Wait 5 seconds, then start the 30-second timer
				refreshTimeoutRef.current = setTimeout(() => {
					refreshTimeoutRef.current = null;

					// ✅ Calculate target end time (30 seconds from now)
					const targetEndTime = getCurrentEpoch() + TIMER_DURATION * 1000;
					setTimerTargetTime(targetEndTime);

					onClick(cardData);
					setUpdateStatus(false);
				}, 5000);
			} else {
			}
		},
		[setTimerTargetTime],
	);

	// ✅ Focus-based Event Subscription
	useFocusEffect(
		useCallback(() => {
			const networkStatusListener = DeviceEventEmitter.addListener("network_status", (status) => {
				if (status === false) {
					clearTimer();
					if (refreshTimeoutRef.current) {
						clearTimeout(refreshTimeoutRef.current);
						refreshTimeoutRef.current = null;
					}
					setUpdateStatus(false);
				}
			});

			// Subscribe to event
			EventEmitter.on("refresh_analytics_update_status", refreshAnalyticsStatus);

			// ✅ Start UI update interval if timer is active for this card
			const targetTime = getMyTargetTime();
			if (targetTime && targetTime > getCurrentEpoch()) {
				const remaining = Math.ceil((targetTime - getCurrentEpoch()) / 1000);
				startTimerInterval();
			} else if (targetTime && targetTime <= getCurrentEpoch()) {
				// Timer expired while away, clear it
				setTimerTargetTime(0);
			}
			return () => {
				// Unsubscribe
				EventEmitter.off("refresh_analytics_update_status", refreshAnalyticsStatus);
				networkStatusListener.remove();

				// ✅ Clear local interval ONLY (target time remains in Redux)
				clearTimer();

				// Clear refresh timeout
				if (refreshTimeoutRef.current) {
					clearTimeout(refreshTimeoutRef.current);
					refreshTimeoutRef.current = null;
				}
			};
		}, [
			cardData,
			refreshAnalyticsStatus,
			startTimerInterval,
			clearTimer,
			getMyTargetTime,
			setTimerTargetTime,
		]),
	);

	// ✅ Refresh Button Handler
	const handleRefresh = useCallback(() => {
		if (isTimerRunning) {
			return;
		}

		setUpdateStatus(true);

		try {
			const user_Id = getUserDetails()?.user_id;
			if (!user_Id) throw new Error("User ID not found");

			const payload = shareScreenInfo?.isSharedScreen
				? {
						shared: true,
						assignedFrom: shareScreenInfo.user_id,
						user_id: user_Id,
				  }
				: { shared: false, user_id: user_Id };

			// ✅ Set prevCardState and preserve both target times
			dispatch(
				setAnalyticsCard({
					prevCardState: cardData,
					energyTargetTime: analytics_card_update?.energyTargetTime || 0,
					durationTargetTime: analytics_card_update?.durationTargetTime || 0,
				}),
			);

			refreshAnalytics(payload, setUpdateStatus);
		} catch (error) {
			clearTimer();
			setTimerTargetTime(0);
			setUpdateStatus(false);
		}
	}, [
		isTimerRunning,
		shareScreenInfo,
		dispatch,
		clearTimer,
		cardData,
		analytics_card_update,
		setTimerTargetTime,
	]);

	// ✅ Compute Display Value
	const [displayVal, setDisplayVal] = useState(null);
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

	// ✅ Render
	return (
		<View style={styles.container} {...elementProps("SummaryCards_Container")}>
			<MonthDropdown
				selectedEpoch={selectedMonthEpoch}
				onMonthChange={onMonthChange}
				onMonthChangeFunc={onMonthChangeFunc}
				app_theme={app_theme}
				isTimerRunning={isTimerRunning}
				deviceRegion={deviceRegion}
			/>

			<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
				<View>
					<View
						style={{
							flexDirection: "row",
							alignItems: "center",
							paddingTop: hpFromPx(10),
						}}
					>
						{cardData === "energy" ? (
							<ThunderIcon width={wpFromPx(25)} height={hpFromPx(25)} />
						) : (
							<ClockIcon_SVG
								width={wpFromPx(isTablet ? 30 : 22)}
								height={hpFromPx(isTablet ? 30 : 22)}
							/>
						)}
						<Text style={[styles.cardTitle, { marginLeft: wpFromPx(8) }]}>
							{cardData === "energy" ? "Energy Usage" : "Active Duration"}
						</Text>
						<TouchableOpacity style={{ padding: 5 }} onPress={() => setShowInfo(true)}>
							<InfoIcon_SVG isTablet={isTablet} />
						</TouchableOpacity>
					</View>

					<View style={{ flexDirection: "row", alignItems: "flex-end" }}>
						<Text {...elementProps("anlaytics_month_value")} style={styles.cardValue}>
							{renderedCardValue}
						</Text>

						{/* {cardData === "energy" && (
							<Text style={[styles.cardTitle, { color: "#797979", fontSize: rfFromPx(18) }]}>
								Units
							</Text>
						)} */}
					</View>
				</View>

				<View style={{ justifyContent: "flex-end", alignItems: "flex-end" }}>
					{updateStatus && (
						<Text style={[styles.cardTitle, { fontSize: rfFromPx(14), opacity: 0.6 }]}>
							Refreshing...
						</Text>
					)}

					{isTimerRunning ? (
						<View style={{ alignItems: "flex-end" }}>
							<Text style={styles.timerText}>Next refresh in: {formatTime(refreshTimer)}</Text>
						</View>
					) : !updateStatus ? (
						<TouchableOpacity onPress={handleRefresh} activeOpacity={0.7}>
							<Text style={[styles.cardTitle, { fontSize: rfFromPx(14) }]}>Tap to refresh</Text>
						</TouchableOpacity>
					) : null}
				</View>
			</View>

			{/* Info Alert */}
			<Alert
				visible={showInfo}
				onClose={() => setShowInfo(false)}
				title={"Statistics Info"}
				message={
					<View
						style={{
							marginBottom: hpFromPx(isTablet ? 46 : 36),
							paddingHorizontal: wpFromPx(isTablet ? 60 : 20),
							alignItems: "flex-start",
						}}
					>
						<View style={{ flexDirection: "row", alignItems: "flex-start" }}>
							<DotIcon
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text style={[styles.cardTitle]}>Tap Refresh to view the latest statistics data</Text>
						</View>

						<View style={{ flexDirection: "row", alignItems: "flex-start" }}>
							<DotIcon
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text style={[styles.cardTitle]}>
								If some devices are offline during refresh, their statistics may not show the most
								recent values.
							</Text>
						</View>

						<View
							style={{
								flexDirection: "row",
								alignItems: "flex-start",
								marginTop: "1%",
							}}
						>
							<DotIcon
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text style={[styles.cardTitle]}>
								Statistics data (date-wise) is shown based on the device’s time zone.
							</Text>
						</View>
					</View>
				}
				description=""
				primaryButtonTitle="Ok"
				onPrimaryPress={() => setShowInfo(false)}
			/>
		</View>
	);
};

export default React.memo(SummaryCards);
