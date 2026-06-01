import React, { useState, useEffect, useRef } from "react";
import {
	View,
	Text,
	StyleSheet,
	Modal,
	TouchableOpacity,
	TouchableWithoutFeedback,
	ScrollView,
	SafeAreaView,
	Platform,
	Animated,
} from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

import { useTheme } from "@packages/shared/theme";
import { getAllDeviceList } from "@packages/shared";
import { useResponsive, wpFromPx } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD } from "../../config/theme";
import HeaderComponent from "../../components/header_component";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";
import { MARGIN } from "@packages/shared/theme";

// ── BLE / Connection imports (same as routerOptions.js) ────────────────────────
import ConnectionHandler from "../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication";
import { BLE } from "../../Application_Configuration_Modules/Pairing_Communication_Module/config/pairingConfig";
import { PRODUCT_TYPE } from "../../constants";

// ── Step definitions (Router check BEFORE Establish BLE Connectivity) ──────────
const STEPS = [
	{
		id: 1,
		title: "Start Troubleshoot",
		desc: "Initializing device diagnostics",
		icon: "play-circle-outline",
		iconBg: "#E1F5EE",
		iconColor: "#0F6E56",
	},
	{
		id: 2,
		title: "Troubleshooting Device",
		desc: "Scanning device hardware and services",
		icon: "stethoscope",
		iconBg: "#E6F1FB",
		iconColor: "#185FA5",
	},
	{
		id: 3,
		title: "Enabling BLE",
		desc: "Activating Bluetooth Low Energy module",
		icon: "bluetooth",
		iconBg: "#E6F1FB",
		iconColor: "#185FA5",
	},
	{
		id: 4,
		title: "Checking Router",
		desc: "Validating gateway and server connection",
		icon: "wifi",
		iconBg: "#FAEEDA",
		iconColor: "#854F0B",
	},
	{
		id: 5,
		title: "Establish BLE Connectivity",
		desc: "Synchronizing secure device communication",
		icon: "bluetooth-connect",
		iconBg: "#E6F1FB",
		iconColor: "#185FA5",
	},
];

// Total visual animation: 30 s  |  BLE attempt: 22 s (2 s delay + 20 s wait)
// Both start together so BLE resolves at ~22 s, well before animation ends at 30 s.
const TOTAL_DURATION = 30000;
const STEP_COUNT = STEPS.length;
const STEP_DURATION = TOTAL_DURATION / STEP_COUNT;

// ── Helpers (mirrors AbstractForceConnection in routerOptions.js) ──────────────
const retryDelay = (ms) => new Promise((res) => setTimeout(res, ms));

/**
 * Mirrors AbstractForceConnection from routerOptions.js exactly.
 * Demolishes the current connection, then forces a BLE reconnect and waits
 * 20 seconds for it to establish (same flow as the router module).
 */
const performBLEConnection = async (deviceObj) => {
	switch (PRODUCT_TYPE) {
		case "5":
			await ConnectionHandler.demolishConnection();
			await retryDelay(2000);
			ConnectionHandler.establishCommunication([deviceObj], true);
			await retryDelay(20000);
			break;
		default:
			// For other product types the BLE force-connect path is not used;
			// treat as immediately resolved so the animation can still complete.
			break;
	}
};

// ── Circular progress (SVG 270° arc) ──────────────────────────────────────────
const CircularProgress = ({ progress, theme, rfFromPx, isTablet }) => {
	const size = isTablet ? 180 : 150;
	const strokeWidth = isTablet ? 13 : 11;
	const radius = (size - strokeWidth) / 2;
	const circumference = 2 * Math.PI * radius;
	const maxArc = (270 / 360) * circumference;
	const progressArc = maxArc * (progress / 100);

	return (
		<View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
			<Svg width={size} height={size} style={{ position: "absolute" }}>
				{/* Grey track */}
				<Circle
					cx={size / 2}
					cy={size / 2}
					r={radius}
					stroke={theme.colors.border || "#E0E0E0"}
					strokeWidth={strokeWidth}
					fill="none"
					strokeDasharray={[maxArc, circumference - maxArc]}
					strokeDashoffset={0}
					rotation={135}
					origin={`${size / 2}, ${size / 2}`}
					strokeLinecap="round"
				/>
				{/* Gold progress arc */}
				<Circle
					cx={size / 2}
					cy={size / 2}
					r={radius}
					stroke="#C9952A"
					strokeWidth={strokeWidth}
					fill="none"
					strokeDasharray={[progressArc || 0.01, circumference - (progressArc || 0.01)]}
					strokeDashoffset={0}
					rotation={135}
					origin={`${size / 2}, ${size / 2}`}
					strokeLinecap="round"
				/>
			</Svg>
			<View style={{ alignItems: "center" }}>
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 28 : 24),
						fontFamily: FONT_FAMILY_BOLD,
						color: theme.colors.text,
					}}
				>
					{Math.round(progress)}%
				</Text>
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 11 : 9),
						color: theme.colors.textSecondary,
						letterSpacing: 1.5,
						marginTop: 2,
					}}
				>
					COMPLETE
				</Text>
			</View>
		</View>
	);
};

// ── BLE Connected Successfully sheet ─────────────────────────────────────────
const SuccessPopup = ({ visible, onProceed, theme, rfFromPx, isTablet }) => {
	const slideAnim = useRef(new Animated.Value(500)).current;

	useEffect(() => {
		Animated.spring(slideAnim, {
			toValue: visible ? 0 : 500,
			useNativeDriver: true,
			tension: 65,
			friction: 11,
		}).start();
	}, [visible]);

	const s = StyleSheet.create({
		overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.50)", justifyContent: "flex-end" },
		sheet: {
			backgroundColor: theme.colors.background,
			borderTopLeftRadius: 24,
			borderTopRightRadius: 24,
			paddingBottom: Platform.OS === "ios" ? 40 : 32,
		},
		handle: {
			width: 36, height: 4,
			backgroundColor: theme.colors.border || "#E0E0E0",
			borderRadius: 2, alignSelf: "center", marginTop: 12,
		},
		iconWrap: {
			width: 72, height: 72, borderRadius: 36,
			backgroundColor: "#E1F5EE",
			alignItems: "center", justifyContent: "center",
			alignSelf: "center", marginTop: 26,
		},
		title: {
			fontSize: rfFromPx(isTablet ? 20 : 17),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center", marginTop: 14, marginHorizontal: 24,
		},
		body: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			color: theme.colors.textSecondary,
			textAlign: "center", lineHeight: 20,
			marginTop: 8, marginHorizontal: 24,
		},
		btn: {
			marginHorizontal: 20, marginTop: 24,
			paddingVertical: 15, borderRadius: 14,
			backgroundColor: "#0F6E56",
			alignItems: "center", justifyContent: "center",
			flexDirection: "row", gap: 8,
		},
		btnText: {
			fontSize: rfFromPx(isTablet ? 16 : 15),
			fontFamily: FONT_FAMILY_BOLD,
			color: "#FFFFFF",
		},
	});

	return (
		<Modal visible={visible} transparent animationType="none" statusBarTranslucent>
			<View style={s.overlay}>
				<TouchableWithoutFeedback onPress={() => {}}>
					<Animated.View style={[s.sheet, { transform: [{ translateY: slideAnim }] }]}>
						<View style={s.handle} />
						<View style={s.iconWrap}>
							<MaterialCommunityIcons name="check-circle" size={42} color="#0F6E56" />
						</View>
						<Text style={s.title}>BLE Connected Successfully!</Text>
						<Text style={s.body}>
							Now you can proceed with troubleshooting your smart panel.
						</Text>
						<TouchableOpacity style={s.btn} activeOpacity={0.8} onPress={onProceed}>
							<MaterialCommunityIcons name="arrow-right-circle-outline" size={20} color="#FFFFFF" />
							<Text style={s.btnText}>Proceed with Troubleshoot</Text>
						</TouchableOpacity>
					</Animated.View>
				</TouchableWithoutFeedback>
			</View>
		</Modal>
	);
};

// ── BLE Connection Failed sheet ───────────────────────────────────────────────
const FailurePopup = ({ visible, onRetry, onCancel, theme, rfFromPx, isTablet }) => {
	const slideAnim = useRef(new Animated.Value(500)).current;

	useEffect(() => {
		Animated.spring(slideAnim, {
			toValue: visible ? 0 : 500,
			useNativeDriver: true,
			tension: 65,
			friction: 11,
		}).start();
	}, [visible]);

	const s = StyleSheet.create({
		overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.50)", justifyContent: "flex-end" },
		sheet: {
			backgroundColor: theme.colors.background,
			borderTopLeftRadius: 24,
			borderTopRightRadius: 24,
			paddingBottom: Platform.OS === "ios" ? 40 : 32,
		},
		handle: {
			width: 36, height: 4,
			backgroundColor: theme.colors.border || "#E0E0E0",
			borderRadius: 2, alignSelf: "center", marginTop: 12,
		},
		iconWrap: {
			width: 72, height: 72, borderRadius: 36,
			backgroundColor: "#FCEBEB",
			alignItems: "center", justifyContent: "center",
			alignSelf: "center", marginTop: 26,
		},
		title: {
			fontSize: rfFromPx(isTablet ? 20 : 17),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center", marginTop: 14, marginHorizontal: 24,
		},
		body: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			color: theme.colors.textSecondary,
			textAlign: "center", lineHeight: 20,
			marginTop: 8, marginHorizontal: 24,
		},
		infoNote: {
			flexDirection: "row", gap: 8, alignItems: "flex-start",
			marginHorizontal: 20, marginTop: 16,
			backgroundColor: "#FFF3CD",
			borderRadius: 10, padding: 12,
		},
		infoNoteText: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 13 : 12),
			color: "#856404",
			lineHeight: 18,
		},
		btnRow: { flexDirection: "row", gap: 10, marginHorizontal: 20, marginTop: 20 },
		cancelBtn: {
			flex: 1, paddingVertical: 13, borderRadius: 12,
			alignItems: "center", justifyContent: "center",
			borderWidth: 0.5, borderColor: theme.colors.border || "#E0E0E0",
		},
		cancelText: {
			fontSize: rfFromPx(isTablet ? 15 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.textSecondary,
		},
		retryBtn: {
			flex: 2, paddingVertical: 13, borderRadius: 12,
			flexDirection: "row", alignItems: "center",
			justifyContent: "center", gap: 8,
			backgroundColor: "#A32D2D",
		},
		retryText: {
			fontSize: rfFromPx(isTablet ? 15 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			color: "#FFFFFF",
		},
	});

	return (
		<Modal visible={visible} transparent animationType="none" statusBarTranslucent>
			<View style={s.overlay}>
				<TouchableWithoutFeedback onPress={() => {}}>
					<Animated.View style={[s.sheet, { transform: [{ translateY: slideAnim }] }]}>
						<View style={s.handle} />
						<View style={s.iconWrap}>
							<MaterialCommunityIcons name="bluetooth-off" size={38} color="#A32D2D" />
						</View>
						<Text style={s.title}>BLE Connection Failed</Text>
						<Text style={s.body}>
							Unable to establish Bluetooth connection with the smart panel.
						</Text>
						<View style={s.infoNote}>
							<MaterialCommunityIcons
								name="alert-outline" size={16} color="#856404"
								style={{ marginTop: 1 }}
							/>
							<Text style={s.infoNoteText}>
								Make sure Bluetooth is ON and your phone is within{" "}
								<Text style={{ fontFamily: FONT_FAMILY_BOLD }}>5 metres</Text>{" "}
								of the smart panel, then retry.
							</Text>
						</View>
						<View style={s.btnRow}>
							<TouchableOpacity style={s.cancelBtn} activeOpacity={0.7} onPress={onCancel}>
								<Text style={s.cancelText}>Cancel</Text>
							</TouchableOpacity>
							<TouchableOpacity style={s.retryBtn} activeOpacity={0.8} onPress={onRetry}>
								<MaterialCommunityIcons name="refresh" size={18} color="#FFFFFF" />
								<Text style={s.retryText}>Retry</Text>
							</TouchableOpacity>
						</View>
					</Animated.View>
				</TouchableWithoutFeedback>
			</View>
		</Modal>
	);
};

// ── Main screen ───────────────────────────────────────────────────────────────
const TroubleShootProgress = (props) => {
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { theme } = useTheme();
	const { hpFromPx, rfFromPx } = useResponsive();

	const serial_no = props?.route?.params?.serial_no;
	const Access = props?.route?.params?.Access;

	// ── UI state ─────────────────────────────────────────────────────────────
	const [progress, setProgress] = useState(0);
	const [currentStep, setCurrentStep] = useState(0);
	const [completedSteps, setCompletedSteps] = useState(new Set());
	const [dotsCount, setDotsCount] = useState(1);
	const [successVisible, setSuccessVisible] = useState(false);
	const [failureVisible, setFailureVisible] = useState(false);

	// retryCount increment re-triggers the main useEffect (restart everything)
	const [retryCount, setRetryCount] = useState(0);

	// ── Refs ──────────────────────────────────────────────────────────────────
	const timerRef = useRef(null);
	const dotsRef = useRef(null);
	const startTimeRef = useRef(Date.now());

	// ── Core effect: runs on mount and on every retry ─────────────────────────
	useEffect(() => {
		let isCancelled = false;

		// Reset visual state at start of each run (including retry)
		setProgress(0);
		setCurrentStep(0);
		setCompletedSteps(new Set());
		setSuccessVisible(false);
		setFailureVisible(false);
		startTimeRef.current = Date.now();

		// Flags to synchronise the two async paths (animation + BLE).
		// Both must complete before we decide the result.
		const flags = { bleFinished: false, animFinished: false };

		/**
		 * Called when both paths have finished.
		 * Mirrors the connection check in routerOptions.onEntering():
		 *   connectionStatus.get(serial_no) === BLE  →  success
		 *   otherwise                                 →  failure
		 */
		const resolveResult = () => {
			if (isCancelled) return;
			const connection = ConnectionHandler.connectionStatus.get(serial_no);
			const isConnected = connection === BLE;
			setTimeout(() => {
				if (isCancelled) return;
				if (isConnected) {
					setSuccessVisible(true);
				} else {
					setFailureVisible(true);
				}
			}, 600);
		};

		// ── Path 1: Actual BLE connection (mirrors AbstractForceConnection) ───
		// Get the full device object so establishCommunication has BLE_mac etc.
		const deviceList = getAllDeviceList() || [];
		const deviceObj =
			deviceList.find((d) => d?.serial_no === serial_no) ||
			{ serial_no, BLE_mac: "" }; // safe fallback (empty BLE_mac uses serial_no as identifier)

		performBLEConnection(deviceObj).then(() => {
			flags.bleFinished = true;
			if (flags.animFinished) resolveResult();
		});

		// ── Path 2: 30-second visual animation ───────────────────────────────
		dotsRef.current = setInterval(() => {
			setDotsCount((prev) => (prev >= 3 ? 1 : prev + 1));
		}, 400);

		timerRef.current = setInterval(() => {
			if (isCancelled) {
				clearInterval(timerRef.current);
				clearInterval(dotsRef.current);
				return;
			}
			const elapsed = Date.now() - startTimeRef.current;
			const rawProgress = Math.min((elapsed / TOTAL_DURATION) * 100, 100);
			setProgress(rawProgress);

			const stepIndex = Math.min(
				Math.floor(elapsed / STEP_DURATION),
				STEP_COUNT - 1,
			);
			setCurrentStep(stepIndex);

			const completed = new Set();
			for (let i = 0; i < stepIndex; i++) completed.add(i);
			setCompletedSteps(completed);

			if (elapsed >= TOTAL_DURATION) {
				clearInterval(timerRef.current);
				clearInterval(dotsRef.current);
				setProgress(100);
				setCurrentStep(-1);
				setCompletedSteps(new Set(STEPS.map((_, i) => i)));
				flags.animFinished = true;
				if (flags.bleFinished) resolveResult();
			}
		}, 80);

		return () => {
			isCancelled = true;
			clearInterval(timerRef.current);
			clearInterval(dotsRef.current);
		};
	}, [retryCount]); // eslint-disable-line react-hooks/exhaustive-deps

	// ── Handlers ──────────────────────────────────────────────────────────────
	const handleSuccessProceed = () => {
		setSuccessVisible(false);
		navigation.navigate("TroubleShootActions", { serial_no, Access });
	};

	const handleRetry = () => {
		// Hiding failure popup + incrementing retryCount re-runs the effect above,
		// which resets all state and starts the BLE + animation from scratch.
		setFailureVisible(false);
		setRetryCount((prev) => prev + 1);
	};

	const handleCancel = () => {
		setFailureVisible(false);
		navigation.goBack();
	};

	// ── Styles ────────────────────────────────────────────────────────────────
	const styles = StyleSheet.create({
		container: { flex: 1, backgroundColor: theme.colors.background },
		inner: {
			flex: 1,
			paddingHorizontal: isTablet
				? wpFromPx(TAB_SCREEN_PADDING)
				: wpFromPx(MOBILE_SCREEN_PADDING),
		},
		progressWrap: {
			alignItems: "center",
			marginTop: hpFromPx(MARGIN),
			marginBottom: hpFromPx(4),
		},
		titleText: {
			fontSize: rfFromPx(isTablet ? 22 : 18),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center",
			marginTop: hpFromPx(14),
		},
		subtitleText: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			color: theme.colors.textSecondary,
			textAlign: "center",
			marginTop: 4,
			lineHeight: 18,
		},
		estimatedCard: {
			flexDirection: "row",
			alignItems: "center",
			gap: 10,
			backgroundColor: theme.colors.surface || "#F5F5F5",
			borderRadius: 12,
			padding: 14,
			marginTop: hpFromPx(16),
			borderWidth: 0.5,
			borderColor: theme.colors.border || "#E0E0E0",
		},
		estimatedLabel: {
			fontSize: rfFromPx(isTablet ? 11 : 10),
			color: theme.colors.textSecondary,
			letterSpacing: 1,
		},
		estimatedValue: {
			fontSize: rfFromPx(isTablet ? 15 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			marginTop: 2,
		},
		stepsWrap: { marginTop: hpFromPx(20), gap: hpFromPx(10) },
		stepCard: {
			flexDirection: "row",
			alignItems: "center",
			gap: 13,
			padding: 14,
			borderRadius: 14,
			borderWidth: 0.5,
			borderColor: theme.colors.border || "#E0E0E0",
			backgroundColor: theme.colors.card || theme.colors.surface || "#FFFFFF",
		},
		stepCardActive: {
			borderColor: "#C9952A",
			backgroundColor: "#FFFBF2",
		},
		stepIconWrap: {
			width: 44, height: 44, borderRadius: 12,
			alignItems: "center", justifyContent: "center",
		},
		stepBody: { flex: 1 },
		stepTitle: {
			fontSize: rfFromPx(isTablet ? 16 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			marginBottom: 2,
		},
		stepTitlePending: { color: theme.colors.textSecondary },
		stepDesc: {
			fontSize: rfFromPx(isTablet ? 13 : 12),
			color: theme.colors.textSecondary,
			lineHeight: 16,
		},
		stepRight: { flexDirection: "row", alignItems: "center", gap: 6 },
		doneBadge: {
			flexDirection: "row", alignItems: "center", gap: 4,
			backgroundColor: "#E1F5EE",
			borderRadius: 20, paddingVertical: 3, paddingHorizontal: 10,
		},
		doneBadgeText: {
			fontSize: rfFromPx(isTablet ? 12 : 11),
			fontFamily: FONT_FAMILY_BOLD,
			color: "#0F6E56",
		},
		dotsText: {
			fontSize: rfFromPx(isTablet ? 18 : 16),
			fontFamily: FONT_FAMILY_BOLD,
			color: "#C9952A",
			letterSpacing: 2,
			width: 28,
		},
	});

	// ── Step card renderer ────────────────────────────────────────────────────
	const renderStep = (step, index) => {
		const isDone = completedSteps.has(index);
		const isActive = currentStep === index;
		const isPending = !isDone && !isActive;
		const dots = ".".repeat(dotsCount);

		return (
			<View
				key={step.id}
				style={[styles.stepCard, isActive && styles.stepCardActive]}
			>
				<View
					style={[
						styles.stepIconWrap,
						{
							backgroundColor: isDone
								? "#E1F5EE"
								: isPending
								? theme.colors.surface || "#F0F0F0"
								: step.iconBg,
						},
					]}
				>
					{isDone ? (
						<MaterialCommunityIcons name="check-circle" size={24} color="#0F6E56" />
					) : (
						<MaterialCommunityIcons
							name={step.icon}
							size={22}
							color={isPending ? theme.colors.border || "#C0C0C0" : step.iconColor}
						/>
					)}
				</View>

				<View style={styles.stepBody}>
					<Text style={[styles.stepTitle, isPending && styles.stepTitlePending]}>
						{step.title}
					</Text>
					<Text style={styles.stepDesc}>{step.desc}</Text>
				</View>

				<View style={styles.stepRight}>
					{isDone && (
						<View style={styles.doneBadge}>
							<Text style={styles.doneBadgeText}>Done</Text>
						</View>
					)}
					{isActive && <Text style={styles.dotsText}>{dots}</Text>}
				</View>
			</View>
		);
	};

	// ── Render ────────────────────────────────────────────────────────────────
	return (
		<SafeAreaView style={styles.container}>
			<HeaderComponent
				onPressTrigger={() => {}}
				navigation={navigation}
				showMenu={false}
				toggleMenu={() => {}}
				title="Troubleshoot"
				menuItems={[]}
				showBack={true}
			/>

			<View style={styles.inner}>
				<ScrollView
					keyboardShouldPersistTaps="handled"
					contentInsetAdjustmentBehavior="never"
					style={{ flex: 1 }}
					contentContainerStyle={{ paddingBottom: 30 }}
				>
					{/* Circular progress */}
					<View style={styles.progressWrap}>
						<CircularProgress
							progress={progress}
							theme={theme}
							rfFromPx={rfFromPx}
							isTablet={isTablet}
						/>
					</View>

					<Text style={styles.titleText}>Checking Device Connectivity</Text>
					<Text style={styles.subtitleText}>
						Verifying Bluetooth and network communication.
					</Text>

					{/* Estimated time */}
					<View style={styles.estimatedCard}>
						<MaterialCommunityIcons name="clock-outline" size={24} color="#C9952A" />
						<View>
							<Text style={styles.estimatedLabel}>ESTIMATED TIME</Text>
							<Text style={styles.estimatedValue}>Approximately 30 secs</Text>
						</View>
					</View>

					{/* Step cards */}
					<View style={styles.stepsWrap}>
						{STEPS.map((step, index) => renderStep(step, index))}
					</View>
				</ScrollView>
			</View>

			{/* Success sheet — shown when BLE connection established */}
			<SuccessPopup
				visible={successVisible}
				onProceed={handleSuccessProceed}
				theme={theme}
				rfFromPx={rfFromPx}
				isTablet={isTablet}
			/>

			{/* Failure sheet — shown when BLE connection could not be established */}
			<FailurePopup
				visible={failureVisible}
				onRetry={handleRetry}
				onCancel={handleCancel}
				theme={theme}
				rfFromPx={rfFromPx}
				isTablet={isTablet}
			/>
		</SafeAreaView>
	);
};

export default TroubleShootProgress;
