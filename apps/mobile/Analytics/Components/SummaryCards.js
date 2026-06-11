import React, { useRef, useCallback, useMemo, useState, useEffect } from "react";
import {
	View,
	Text,
	StyleSheet,
	TouchableOpacity,
	PixelRatio,
	DeviceEventEmitter,
} from "react-native";
import { useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import ThunderIcon from "../SvgIcon/ThunderIconSvg";
import { useDispatch, useSelector } from "react-redux";
import {
	elementProps,
	setAnalyticsCard,
	WaterIcon,
	appEventEmitter,
	ENERGY,
	getUserDetails,
	InfoIcon,
	refreshAnalytics,
	WATER,
} from "@packages/shared";
import MonthDropdown from "./MonthDropDown";
import Alert from "../../AccountsManagement/Components/Alert";
import DotIcon from "react-native-vector-icons/Entypo";
import { displayValue } from "../Utils";
import { useFocusEffect } from "@react-navigation/native";

import ThunderSVG from "@packages/shared/src/commonAssets/icons/thunder_svg";
import WaterSVG from "@packages/shared/src/commonAssets/icons/water_svg";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

const TIMER_DURATION = 150; // seconds

// ─── Pure helpers (outside component — no closure/stale-ref risk) ─────────────

const formatTime = (seconds) => {
	const mins = Math.floor(seconds / 60);
	const secs = seconds % 60;
	return `${mins}:${secs.toString().padStart(2, "0")}`;
};

/**
 * Builds a unique key for this screen instance + cardData combination.
 * This is the critical piece — it scopes timer state so screens don't bleed into each other.
 */
const buildTimerKey = (deviceId, switchId, cardData) =>
	`${deviceId ?? "global"}_${switchId ?? "0"}_${cardData}`;

// ─────────────────────────────────────────────────────────────────────────────
const EMPTY_TIMER_MAP = {};
const EMPTY_ANALYTICS_CARD = {};
const SummaryCards = ({
	cards = [],
	onClick,
	onMonthChangeFunc,
	onMonthChange,
	selectedMonthEpoch,
	cardData = "",
	deviceRegion,
	theme,
}) => {
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

	/**
	 * Instead of reading the whole analytics_card object (which is shared across
	 * all screens), we read ONLY the timer map — a dictionary keyed by
	 * `${deviceId}_${switchId}_${cardData}` — so each screen has its own slot.
	 */
	const analyticsTimerMap = useSelector(
		(state) => state.analytics_state.analytics_card?.timerMap || EMPTY_TIMER_MAP,
	);
	const analyticsCardMeta = useSelector(
		(state) => state.analytics_state.analytics_card || EMPTY_ANALYTICS_CARD,
	);
	const user_id = useSelector((state) => state.user_state.user_id);

	const dispatch = useDispatch();

	const [showInfo, setShowInfo] = useState(false);
	const [updateStatus, setUpdateStatus] = useState(false);
	const [refreshTimer, setRefreshTimer] = useState(0); // seconds remaining — local only

	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const scaledFontSize = PixelRatio.getFontScale();

	// ── Refs ──────────────────────────────────────────────────────────────────
	const timerRef = useRef(null);
	const refreshTimeoutRef = useRef(null);

	/**
	 * latestRef keeps mutable references to the freshest values so interval/
	 * timeout callbacks never capture stale closures.
	 */
	const latestRef = useRef({});
	latestRef.current = {
		analyticsCardMeta,
		analyticsTimerMap,
		cardData,
		onClick,
		dispatch,
	};

	const isTimerRunning = refreshTimer > 0;

	// ── Derive this screen's unique timer key ─────────────────────────────────
	const timerKey = useMemo(
		() => buildTimerKey(analyticsCardMeta?.device_id, analyticsCardMeta?.switchId, cardData),
		[analyticsCardMeta?.device_id, analyticsCardMeta?.switchId, cardData],
	);

	// ── Styles ────────────────────────────────────────────────────────────────
	const styles = StyleSheet.create({
		container: {
			// backgroundColor: theme.colors.card1,
			paddingHorizontal: wpFromPx(20),
			borderRadius: BORDER_RADIUS.md,
			paddingVertical: hpFromPx(20),
			marginTop: 10,
		},
		usageLabelRow: {
			flexDirection: "row",
			marginTop: 20,
			gap: 8,
		},
		usageLabelText: {
			fontSize: rfFromPx(14),
			// color: theme.colors.textSecondary,
			fontFamily: FONT_FAMILY_REGULAR,
		},
		cardTitle: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(16),
			color: theme.colors?.textPrimary,
		},
		cardValue: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: scaledFontSize > 1.15 ? rfFromPx(22) : rfFromPx(24),
			// color: theme.colors.green,
		},
		timerText: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: scaledFontSize > 1.15 ? rfFromPx(10) : rfFromPx(12),
			// color: theme.colors?.textPrimary,
			marginTop: 5,
		},
		tabButton: {
			flexDirection: "row",
			alignItems: "center",
			height: "100%",
			width: "50%",
			justifyContent: "center",
			borderRadius: 10,
		},
		singleTabButton: {
			flexDirection: "row",
			alignItems: "center",
			height: "100%",
			width: "100%",
			justifyContent: "center",
			borderRadius: 10,
			borderColor: PRIMARY_COLOR,
			borderWidth: 1,
		},
	});

	// ── Timer helpers ─────────────────────────────────────────────────────────

	const clearTimer = useCallback(() => {
		if (timerRef.current) {
			clearInterval(timerRef.current);
			timerRef.current = null;
		}
		setRefreshTimer(0);
	}, []);

	/**
	 * Persist the target timestamp into Redux under THIS screen's unique key
	 * inside a `timerMap`. Other screens read their own key — no cross-screen bleed.
	 */
	const persistTargetTime = useCallback(
		(targetTimestamp) => {
			const { analyticsCardMeta, analyticsTimerMap, dispatch } = latestRef.current;
			dispatch(
				setAnalyticsCard({
					...analyticsCardMeta,
					timerMap: {
						...analyticsTimerMap,
						[timerKey]: targetTimestamp,
					},
				}),
			);
		},
		[timerKey],
	);

	/**
	 * Starts a countdown interval from `targetTimestamp`.
	 * No-ops if already running. Clears itself when it reaches 0.
	 */
	const startTimerInterval = useCallback(
		(targetTimestamp) => {
			const initialRemaining = Math.ceil((targetTimestamp - Date.now()) / 1000);
			if (initialRemaining <= 0) {
				clearTimer();
				return;
			}

			// Prevent duplicate intervals
			if (timerRef.current) return;

			setRefreshTimer(initialRemaining);

			timerRef.current = setInterval(() => {
				const { analyticsTimerMap, dispatch, analyticsCardMeta } = latestRef.current;
				const currentTarget = analyticsTimerMap[timerKey];

				if (!currentTarget) {
					clearTimer();
					return;
				}

				const remaining = Math.max(0, Math.ceil((currentTarget - Date.now()) / 1000));
				setRefreshTimer(remaining);

				if (remaining <= 0) {
					clearInterval(timerRef.current);
					timerRef.current = null;
					// Clear only THIS screen's timer slot in the map
					dispatch(
						setAnalyticsCard({
							...analyticsCardMeta,
							timerMap: {
								...latestRef.current.analyticsTimerMap,
								[timerKey]: 0,
							},
						}),
					);
				}
			}, 1000);
		},
		[clearTimer, timerKey],
	);

	const setTimerTargetTime = useCallback(
		(targetTimestamp) => {
			persistTargetTime(targetTimestamp);
			if (targetTimestamp > Date.now()) {
				startTimerInterval(targetTimestamp);
			} else {
				clearTimer();
			}
		},
		[persistTargetTime, startTimerInterval, clearTimer],
	);

	// ── Focus effect — restore timer on focus, cleanup on blur ───────────────
	useFocusEffect(
		useCallback(() => {
			// On focus: check if a timer was already running for THIS screen's key
			const existingTarget = latestRef.current.analyticsTimerMap[timerKey];
			if (existingTarget && existingTarget > Date.now()) {
				startTimerInterval(existingTarget);
			} else if (existingTarget && existingTarget <= Date.now()) {
				// Expired while away — clean it up
				persistTargetTime(0);
				setRefreshTimer(0);
			}

			// Network listener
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

			// Analytics refresh event — only react if it matches THIS screen's cardData
			const handleRefreshAnalyticsStatus = () => {
				const { analyticsCardMeta, cardData, onClick } = latestRef.current;

				if (analyticsCardMeta?.prevCardState && analyticsCardMeta.prevCardState === cardData) {
					if (refreshTimeoutRef.current) {
						clearTimeout(refreshTimeoutRef.current);
					}
					refreshTimeoutRef.current = setTimeout(() => {
						refreshTimeoutRef.current = null;
						const targetEndTime = Date.now() + TIMER_DURATION * 1000;
						setTimerTargetTime(targetEndTime);
						onClick(cardData);
						setUpdateStatus(false);
					}, 5000);
				}
			};

			appEventEmitter.on("refresh_analytics_update_status", handleRefreshAnalyticsStatus);

			return () => {
				appEventEmitter.off("refresh_analytics_update_status", handleRefreshAnalyticsStatus);
				networkStatusListener.remove();
				// Stop the local interval on blur — target time stays in Redux
				// so it resumes correctly when the screen comes back into focus
				if (timerRef.current) {
					clearInterval(timerRef.current);
					timerRef.current = null;
				}
				if (refreshTimeoutRef.current) {
					clearTimeout(refreshTimeoutRef.current);
					refreshTimeoutRef.current = null;
				}
			};
		}, [timerKey, startTimerInterval, clearTimer, setTimerTargetTime, persistTargetTime]),
	);

	// ── Refresh handler ───────────────────────────────────────────────────────
	const handleRefresh = useCallback(() => {
		if (isTimerRunning) return;

		setUpdateStatus(true);

		try {
			if (!user_id) return;

			const { analyticsCardMeta, cardData } = latestRef.current;

			const payload = shareScreenInfo?.isSharedScreen
				? { shared: true, assignedFrom: shareScreenInfo.user_id, user_id: user_id }
				: { shared: false, user_id: user_id };

			// Spread ALL existing meta — only override prevCardState
			dispatch(
				setAnalyticsCard({
					...analyticsCardMeta,
					prevCardState: cardData,
				}),
			);
			refreshAnalytics(payload, setUpdateStatus);
		} catch {
			clearTimer();
			setTimerTargetTime(0);
			setUpdateStatus(false);
		}
	}, [isTimerRunning, shareScreenInfo, dispatch, clearTimer, setTimerTargetTime]);

	// ── Display value ─────────────────────────────────────────────────────────
	const [displayVal, setDisplayVal] = useState(null);

	useEffect(() => {
		try {
			setDisplayVal(
				cardData == ENERGY
					? `${cards?.[0]?.value ?? 0}${cards?.[0]?.magnitude ?? ""} ${cards?.[0]?.unit ?? ""}`
					: cardData == WATER
					? `${cards?.[1]?.value ?? 0}${cards?.[1]?.magnitude ?? ""} ${cards?.[1]?.unit ?? ""}`
					: displayValue(cards[0]?.value) ?? "0s",
			);
		} catch {
			setDisplayVal("0");
		}
	}, [cardData, cards]);

	const renderedCardValue = useMemo(
		() =>
			displayVal ??
			(cardData == ENERGY
				? `${cards?.[0]?.value ?? 0}${cards?.[0]?.magnitude ?? ""} ${cards?.[0]?.unit ?? ""}`
				: cardData == WATER
				? `${cards?.[1]?.value ?? 0}${cards?.[1]?.magnitude ?? ""} ${cards?.[1]?.unit ?? ""}`
				: "0s"),
		[displayVal, cardData, cards],
	);

	// ── Render ────────────────────────────────────────────────────────────────
	return (
		<View
			style={[styles.container, { backgroundColor: theme.colors.card1 }]}
			{...elementProps("SummaryCards_Container")}
		>
			<MonthDropdown
				selectedEpoch={selectedMonthEpoch || Date.now()}
				onMonthChange={onMonthChange}
				onMonthChangeFunc={onMonthChangeFunc}
				theme={theme}
				isTimerRunning={isTimerRunning}
				deviceRegion={deviceRegion}
			/>

			<View>
				{/* ── Tab switcher ── */}
				<View style={styles.usageLabelRow}>
					{cardData == ENERGY ? (
						<ThunderSVG color={theme.colors.green} />
					) : cardData == WATER ? (
						<WaterSVG color={theme.colors.green} />
					) : (
						<ThunderSVG color={theme.colors.green} />
					)}
					<Text style={[styles.usageLabelText, { color: theme.colors.textSecondary }]}>
						{cardData == ENERGY
							? "Energy Used"
							: cardData == WATER
							? "Water Used"
							: "Active Duration"}
					</Text>
					<TouchableOpacity
						{...elementProps("SummaryCards_Button1")}
						onPress={() => setShowInfo(true)}
						hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
					>
						<InfoIcon size={17} color={theme.colors.primaryBrand} />
					</TouchableOpacity>
				</View>
				{/* ── Value + refresh row ── */}
				<View style={{ flexDirection: "row", justifyContent: "space-between" }}>
					<View
						style={{
							flexDirection: "row",
							alignItems: "flex-end",
							paddingTop: hpFromPx(8),
						}}
					>
						<Text
							{...elementProps("anlaytics_month_value")}
							style={[styles.cardValue, { color: theme.colors.green }]}
						>
							{renderedCardValue}
						</Text>
					</View>

					<View style={{ justifyContent: "flex-end", alignItems: "flex-end" }}>
						{updateStatus && (
							<Text
								style={[
									styles.cardTitle,
									{ fontSize: rfFromPx(14), opacity: 0.6, color: theme.colors?.textPrimary },
								]}
							>
								Refreshing...
							</Text>
						)}

						{isTimerRunning ? (
							<Text style={[styles.timerText, { color: theme.colors?.textPrimary }]}>
								Next refresh in: {formatTime(refreshTimer)}
							</Text>
						) : !updateStatus ? (
							<TouchableOpacity
								{...elementProps("SummaryCards_Refresh_Button")}
								onPress={handleRefresh}
								activeOpacity={0.7}
							>
								<Text style={[styles.cardTitle, { fontSize: rfFromPx(14) }]}>Tap to refresh</Text>
							</TouchableOpacity>
						) : null}
					</View>
				</View>
			</View>

			{/* ── Info Alert ── */}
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
						{[
							"Tap Refresh to view the latest statistics data",
							"If some devices are offline during refresh, their statistics may not show the most recent values.",
							"Statistics data (date-wise) is shown based on the device's time zone.",
						].map((msg, i) => (
							<View
								key={i}
								style={{
									flexDirection: "row",
									alignItems: "flex-start",
									marginTop: i === 2 ? "1%" : 0,
								}}
							>
								<DotIcon
									name="dot-single"
									size={wpFromPx(30)}
									color={"#797979"}
									style={{ marginTop: -5 }}
								/>
								<Text style={styles.cardTitle}>{msg}</Text>
							</View>
						))}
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
