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

// ── BLE / Connection imports ───────────────────────────────────────────────────
import ConnectionHandler from "../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/establish_Communication";
import { BLE } from "../../Application_Configuration_Modules/Pairing_Communication_Module/config/pairingConfig";
import { PRODUCT_TYPE } from "../../constants";

// ── Step definitions ───────────────────────────────────────────────────────────
const STEPS = [
	{
		id: 1,
		title: "Start Troubleshoot",
		desc: "Initializing device diagnostics",
		icon: "play-circle-outline",
		semantic: "green",
	},
	{
		id: 2,
		title: "Troubleshooting Device",
		desc: "Scanning device hardware and services",
		icon: "stethoscope",
		semantic: "blue",
	},
	{
		id: 3,
		title: "Enabling BLE",
		desc: "Activating Bluetooth Low Energy module",
		icon: "bluetooth",
		semantic: "primary",
	},
	{
		id: 4,
		title: "Checking Router",
		desc: "Validating gateway and server connection",
		icon: "wifi",
		semantic: "amber",
	},
	{
		id: 5,
		title: "Establish BLE Connectivity",
		desc: "Synchronizing secure device communication",
		icon: "bluetooth-connect",
		semantic: "primary",
	},
];

// ── Semantic → theme-aware colors ─────────────────────────────────────────────
const getStepColors = (semantic, theme) => {
	switch (semantic) {
		case "red":
			return { iconBg: theme.colors.redSubtleBg, iconColor: theme.colors.red };
		case "blue":
			return { iconBg: theme.colors.blueVeryLight, iconColor: theme.colors.blueIcon };
		case "green":
			return { iconBg: theme.colors.greenLight, iconColor: theme.colors.green };
		case "amber":
		case "primary":
		default:
			return { iconBg: theme.colors.primaryLight, iconColor: theme.colors.primaryBrand };
	}
};

// ── Timing constants ───────────────────────────────────────────────────────────
const TOTAL_DURATION = 30000;
const STEP_COUNT = STEPS.length;
const STEP_DURATION = TOTAL_DURATION / STEP_COUNT;

// ── Helpers ────────────────────────────────────────────────────────────────────
const retryDelay = (ms) => new Promise((res) => setTimeout(res, ms));

const performBLEConnection = async (deviceObj) => {
	switch (PRODUCT_TYPE) {
		case "5":
			await ConnectionHandler.demolishConnection();
			await retryDelay(2000);
			ConnectionHandler.establishCommunication([deviceObj], true);
			await retryDelay(20000);
			break;
		default:
			break;
	}
};

// ── Percentage label ───────────────────────────────────────────────────────────
const ProgressLabel = ({ progressAnim, theme, rfFromPx, isTablet }) => {
	const [display, setDisplay] = useState(0);

	useEffect(() => {
		const id = progressAnim.addListener(({ value }) => {
			const rounded = Math.round(value);
			setDisplay((prev) => (prev !== rounded ? rounded : prev));
		});
		return () => progressAnim.removeListener(id);
	}, [progressAnim]);

	return (
		<View style={{ alignItems: "center" }}>
			<Text
				style={{
					fontSize: rfFromPx(isTablet ? 28 : 24),
					fontFamily: FONT_FAMILY_BOLD,
					color: theme.colors.text,
				}}
			>
				{display}%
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
	);
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// ── Circular progress ──────────────────────────────────────────────────────────
const CircularProgress = ({ progressAnim, theme, rfFromPx, isTablet }) => {
	const size = isTablet ? 180 : 150;
	const strokeWidth = isTablet ? 13 : 11;
	const radius = (size - strokeWidth) / 2;
	const circumference = 2 * Math.PI * radius;
	const maxArc = (270 / 360) * circumference;

	const strokeDashoffset = progressAnim.interpolate({
		inputRange: [0, 100],
		outputRange: [circumference, circumference - maxArc],
		extrapolate: "clamp",
	});

	return (
		<View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
			<Svg width={size} height={size} style={{ position: "absolute" }}>
				{/* Track */}
				<Circle
					cx={size / 2}
					cy={size / 2}
					r={radius}
					stroke={theme.colors.border}
					strokeWidth={strokeWidth}
					fill="none"
					strokeDasharray={`${maxArc} ${circumference - maxArc}`}
					strokeDashoffset={0}
					rotation={135}
					origin={`${size / 2}, ${size / 2}`}
					strokeLinecap="round"
				/>
				{/* Progress arc — primary brand color */}
				<AnimatedCircle
					cx={size / 2}
					cy={size / 2}
					r={radius}
					stroke={theme.colors.primaryBrand}
					strokeWidth={strokeWidth}
					fill="none"
					strokeDasharray={`${circumference} ${circumference}`}
					strokeDashoffset={strokeDashoffset}
					rotation={135}
					origin={`${size / 2}, ${size / 2}`}
					strokeLinecap="round"
				/>
			</Svg>
			<ProgressLabel
				progressAnim={progressAnim}
				theme={theme}
				rfFromPx={rfFromPx}
				isTablet={isTablet}
			/>
		</View>
	);
};

// ── BLE Connected Successfully sheet ──────────────────────────────────────────
const SuccessPopup = ({ visible, onClose, onProceed, theme, rfFromPx, isTablet }) => {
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
		overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "flex-end" },
		sheet: {
			backgroundColor: theme.colors.card1,
			borderTopLeftRadius: 28,
			borderTopRightRadius: 28,
			paddingBottom: Platform.OS === "ios" ? 44 : 36,
		},
		handle: {
			width: 40,
			height: 4,
			backgroundColor: theme.colors.border,
			borderRadius: 2,
			alignSelf: "center",
			marginTop: 14,
		},
		closeRow: {
			alignItems: "flex-end",
			paddingHorizontal: 20,
			paddingTop: 10,
		},
		closeBtn: {
			width: 34,
			height: 34,
			borderRadius: 17,
			backgroundColor: theme.colors.card2,
			alignItems: "center",
			justifyContent: "center",
		},
		iconGlowWrap: {
			alignSelf: "center",
			marginTop: 8,
			width: 90,
			height: 90,
			borderRadius: 45,
			backgroundColor: theme.colors.greenLight,
			alignItems: "center",
			justifyContent: "center",
		},
		iconInner: {
			width: 72,
			height: 72,
			borderRadius: 36,
			backgroundColor: theme.colors.green,
			alignItems: "center",
			justifyContent: "center",
		},
		title: {
			fontSize: rfFromPx(isTablet ? 20 : 18),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center",
			marginTop: 16,
			marginHorizontal: 24,
		},
		body: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			color: theme.colors.textSecondary,
			textAlign: "center",
			lineHeight: 20,
			marginTop: 8,
			marginHorizontal: 28,
		},
		btn: {
			marginHorizontal: 20,
			marginTop: 24,
			paddingVertical: 16,
			borderRadius: 30,
			backgroundColor: theme.colors.green,
			alignItems: "center",
			justifyContent: "center",
			flexDirection: "row",
			gap: 8,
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

						{/* Close button */}
						<View style={s.closeRow}>
							<TouchableOpacity style={s.closeBtn} activeOpacity={0.7} onPress={onClose}>
								<MaterialCommunityIcons
									name="close"
									size={18}
									color={theme.colors.textSecondary}
								/>
							</TouchableOpacity>
						</View>

						{/* Icon with glow ring */}
						<View style={s.iconGlowWrap}>
							<View style={s.iconInner}>
								<MaterialCommunityIcons name="check" size={36} color="#FFFFFF" />
							</View>
						</View>

						<Text style={s.title}>BLE Connected Successfully!</Text>
						<Text style={s.body}>
							Your device is now connected and communicating securely.
						</Text>

						<TouchableOpacity style={s.btn} activeOpacity={0.8} onPress={onProceed}>
							<Text style={s.btnText}>Proceed with Troubleshoot</Text>
							<MaterialCommunityIcons name="arrow-right" size={18} color="#FFFFFF" />
						</TouchableOpacity>
					</Animated.View>
				</TouchableWithoutFeedback>
			</View>
		</Modal>
	);
};

// ── BLE Connection Failed sheet ────────────────────────────────────────────────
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
		overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "flex-end" },
		sheet: {
			backgroundColor: theme.colors.card1,
			borderTopLeftRadius: 28,
			borderTopRightRadius: 28,
			paddingBottom: Platform.OS === "ios" ? 44 : 36,
		},
		handle: {
			width: 40,
			height: 4,
			backgroundColor: theme.colors.border,
			borderRadius: 2,
			alignSelf: "center",
			marginTop: 14,
		},
		closeRow: {
			alignItems: "flex-end",
			paddingHorizontal: 20,
			paddingTop: 10,
		},
		closeBtn: {
			width: 34,
			height: 34,
			borderRadius: 17,
			backgroundColor: theme.colors.card2,
			alignItems: "center",
			justifyContent: "center",
		},
		iconGlowWrap: {
			alignSelf: "center",
			marginTop: 8,
			width: 90,
			height: 90,
			borderRadius: 45,
			backgroundColor: theme.colors.redSubtleBg,
			alignItems: "center",
			justifyContent: "center",
		},
		iconInner: {
			width: 72,
			height: 72,
			borderRadius: 36,
			backgroundColor: theme.colors.red,
			alignItems: "center",
			justifyContent: "center",
		},
		title: {
			fontSize: rfFromPx(isTablet ? 20 : 18),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.text,
			textAlign: "center",
			marginTop: 16,
			marginHorizontal: 24,
		},
		body: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			color: theme.colors.textSecondary,
			textAlign: "center",
			lineHeight: 20,
			marginTop: 8,
			marginHorizontal: 28,
		},
		retryBtn: {
			marginHorizontal: 20,
			marginTop: 24,
			paddingVertical: 16,
			borderRadius: 30,
			backgroundColor: theme.colors.red,
			alignItems: "center",
			justifyContent: "center",
			flexDirection: "row",
			gap: 8,
		},
		retryText: {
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

						{/* Close button */}
						<View style={s.closeRow}>
							<TouchableOpacity style={s.closeBtn} activeOpacity={0.7} onPress={onCancel}>
								<MaterialCommunityIcons
									name="close"
									size={18}
									color={theme.colors.textSecondary}
								/>
							</TouchableOpacity>
						</View>

						{/* Icon with glow ring */}
						<View style={s.iconGlowWrap}>
							<View style={s.iconInner}>
								<MaterialCommunityIcons name="bluetooth-off" size={34} color="#FFFFFF" />
							</View>
						</View>

						<Text style={s.title}>BLE Connection Failed</Text>
						<Text style={s.body}>
							Unable to establish a secure BLE connection with the device.
						</Text>

						<TouchableOpacity style={s.retryBtn} activeOpacity={0.8} onPress={onRetry}>
							<MaterialCommunityIcons name="refresh" size={18} color="#FFFFFF" />
							<Text style={s.retryText}>Retry</Text>
						</TouchableOpacity>
					</Animated.View>
				</TouchableWithoutFeedback>
			</View>
		</Modal>
	);
};

// ── Main screen ────────────────────────────────────────────────────────────────
const TroubleShootProgress = (props) => {
	const navigation = useNavigation();
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { theme } = useTheme();
	const { hpFromPx, rfFromPx } = useResponsive();

	const serial_no = props?.route?.params?.serial_no;
	const Access = props?.route?.params?.Access;

	const progressAnim = useRef(new Animated.Value(0)).current;

	const [currentStep, setCurrentStep] = useState(0);
	const [completedSteps, setCompletedSteps] = useState(new Set());
	const [dotsCount, setDotsCount] = useState(1);
	const [successVisible, setSuccessVisible] = useState(false);
	const [failureVisible, setFailureVisible] = useState(false);
	const [retryCount, setRetryCount] = useState(0);

	const stepTimerRef = useRef(null);
	const dotsRef = useRef(null);
	const animRef = useRef(null);

	useEffect(() => {
		let isCancelled = false;

		progressAnim.setValue(0);
		setCurrentStep(0);
		setCompletedSteps(new Set());
		setSuccessVisible(false);
		setFailureVisible(false);

		const flags = { bleFinished: false, animFinished: false };

		const resolveResult = () => {
			if (isCancelled) return;
			const connection = ConnectionHandler.connectionStatus.get(serial_no);
			const isConnected = connection === BLE;
			setTimeout(() => {
				if (isCancelled) return;
				if (isConnected) setSuccessVisible(true);
				else setFailureVisible(true);
			}, 600);
		};

		const deviceList = getAllDeviceList() || [];
		const deviceObj = deviceList.find((d) => d?.serial_no === serial_no) || {
			serial_no,
			BLE_mac: "",
		};

		performBLEConnection(deviceObj).then(() => {
			flags.bleFinished = true;
			if (flags.animFinished) resolveResult();
		});

		animRef.current = Animated.timing(progressAnim, {
			toValue: 100,
			duration: TOTAL_DURATION,
			useNativeDriver: false,
		});

		animRef.current.start(({ finished }) => {
			if (!finished || isCancelled) return;
			setCurrentStep(-1);
			setCompletedSteps(new Set(STEPS.map((_, i) => i)));
			flags.animFinished = true;
			if (flags.bleFinished) resolveResult();
		});

		const startTime = Date.now();

		stepTimerRef.current = setInterval(() => {
			if (isCancelled) {
				clearInterval(stepTimerRef.current);
				return;
			}
			const elapsed = Date.now() - startTime;
			if (elapsed >= TOTAL_DURATION) {
				clearInterval(stepTimerRef.current);
				return;
			}

			const stepIndex = Math.min(Math.floor(elapsed / STEP_DURATION), STEP_COUNT - 1);

			setCurrentStep((prev) => {
				if (prev === stepIndex) return prev;
				const completed = new Set();
				for (let i = 0; i < stepIndex; i++) completed.add(i);
				setCompletedSteps(completed);
				return stepIndex;
			});
		}, 500);

		dotsRef.current = setInterval(() => {
			setDotsCount((prev) => (prev >= 3 ? 1 : prev + 1));
		}, 400);

		return () => {
			isCancelled = true;
			animRef.current?.stop();
			clearInterval(stepTimerRef.current);
			clearInterval(dotsRef.current);
		};
	}, [retryCount]); // eslint-disable-line react-hooks/exhaustive-deps

	const backHandler = async () => {
		const deviceList = getAllDeviceList() || [];
		const deviceObj = deviceList.find((d) => d?.serial_no === serial_no) || {
			serial_no,
			BLE_mac: "",
		};
		AbstractForceServerConnection(deviceObj);
	};

	const AbstractForceServerConnection = async (deviceObj) => {
		switch (PRODUCT_TYPE) {
			case "5":
				await ConnectionHandler.demolishConnection();
				await retryDelay(2000);
				ConnectionHandler.establishCommunication([deviceObj], false);
				break;
			default:
				break;
		}
	};

	useEffect(() => {
		const unsubscribe = navigation.addListener("beforeRemove", backHandler);
		return unsubscribe;
	}, []);

	const handleSuccessProceed = () => {
		setSuccessVisible(false);
		navigation.navigate("TroubleShootActions", { serial_no, Access });
	};

	const handleRetry = () => {
		setFailureVisible(false);
		setRetryCount((prev) => prev + 1);
	};

	const handleCancel = () => {
		const deviceList = getAllDeviceList() || [];
		const deviceObj = deviceList.find((d) => d?.serial_no === serial_no) || {
			serial_no,
			BLE_mac: "",
		};
		AbstractForceServerConnection(deviceObj);
		setFailureVisible(false);
		navigation.goBack();
	};

	// ── Styles ──────────────────────────────────────────────────────────────────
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
			backgroundColor: theme.colors.primaryLight,
			borderRadius: 14,
			padding: 14,
			marginTop: hpFromPx(16),
		},
		estimatedLabelWrap: { flex: 1 },
		estimatedLabel: {
			fontSize: rfFromPx(isTablet ? 11 : 10),
			color: theme.colors.primaryBrand,
			letterSpacing: 1,
			fontFamily: FONT_FAMILY_BOLD,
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
			borderRadius: 16,
			borderWidth: 0.5,
			borderColor: theme.colors.border,
			backgroundColor: theme.colors.card1,
		},
		stepCardActive: {
			borderColor: theme.colors.primaryBrand,
			backgroundColor: theme.colors.activeCard,
		},
		stepIconWrap: {
			width: 44,
			height: 44,
			borderRadius: 12,
			alignItems: "center",
			justifyContent: "center",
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
			flexDirection: "row",
			alignItems: "center",
			gap: 4,
			backgroundColor: theme.colors.greenLight,
			borderRadius: 20,
			paddingVertical: 4,
			paddingHorizontal: 10,
		},
		doneBadgeText: {
			fontSize: rfFromPx(isTablet ? 12 : 11),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.green,
		},
		dotsText: {
			fontSize: rfFromPx(isTablet ? 18 : 16),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.primaryBrand,
			letterSpacing: 2,
			width: 28,
		},
	});

	// ── Step card renderer ──────────────────────────────────────────────────────
	const renderStep = (step, index) => {
		const isDone = completedSteps.has(index);
		const isActive = currentStep === index;
		const isPending = !isDone && !isActive;
		const dots = ".".repeat(dotsCount);
		const sc = getStepColors(step.semantic, theme);

		return (
			<View key={step.id} style={[styles.stepCard, isActive && styles.stepCardActive]}>
				<View
					style={[
						styles.stepIconWrap,
						{
							backgroundColor: isDone
								? theme.colors.greenLight
								: isPending
								? theme.colors.card2
								: sc.iconBg,
						},
					]}
				>
					{isDone ? (
						<MaterialCommunityIcons name="check-circle" size={24} color={theme.colors.green} />
					) : (
						<MaterialCommunityIcons
							name={step.icon}
							size={22}
							color={isPending ? theme.colors.textSecondary : sc.iconColor}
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

	// ── Render ──────────────────────────────────────────────────────────────────
	return (
		<SafeAreaView style={styles.container}>
			<HeaderComponent
				onPressTrigger={() => {
					backHandler();
				}}
				navigation={navigation}
				showMenu={false}
				toggleMenu={() => {}}
				title="BLE Troubleshooting"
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
							progressAnim={progressAnim}
							theme={theme}
							rfFromPx={rfFromPx}
							isTablet={isTablet}
						/>
					</View>

					<Text style={styles.titleText}>Checking Device Connectivity</Text>
					<Text style={styles.subtitleText}>Verifying Bluetooth and network communication.</Text>

					{/* Estimated time */}
					<View style={styles.estimatedCard}>
						<MaterialCommunityIcons
							name="clock-outline"
							size={26}
							color={theme.colors.primaryBrand}
						/>
						<View style={styles.estimatedLabelWrap}>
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

			{/* Success sheet */}
			<SuccessPopup
				visible={successVisible}
				onClose={() => setSuccessVisible(false)}
				onProceed={handleSuccessProceed}
				theme={theme}
				rfFromPx={rfFromPx}
				isTablet={isTablet}
			/>

			{/* Failure sheet */}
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
