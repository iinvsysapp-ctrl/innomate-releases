import React, { useRef, useState, useEffect } from "react";
import {
	Animated,
	Easing,
	Modal,
	Platform,
	StyleSheet,
	Text,
	TouchableOpacity,
	TouchableWithoutFeedback,
	Vibration,
	View,
} from "react-native";
import { useTheme } from "@packages/shared";
import { useSelector } from "react-redux";
import { useResponsive } from "./config";

// ─── Sub-icons (inline SVG-style via react-native-svg) ────────────────────────
import Svg, { Path, Rect, Circle, Line } from "react-native-svg";

const IconVolumeMute = ({ color, size = 20 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path d="M11 5L6 9H2v6h4l5 4V5z" fill={color} />
		<Line x1="23" y1="9" x2="17" y2="15" stroke={color} strokeWidth="2" strokeLinecap="round" />
		<Line x1="17" y1="9" x2="23" y2="15" stroke={color} strokeWidth="2" strokeLinecap="round" />
	</Svg>
);

const IconVolumeOn = ({ color, size = 20 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path d="M11 5L6 9H2v6h4l5 4V5z" fill={color} />
		<Path
			d="M15.54 8.46a5 5 0 0 1 0 7.07"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<Path
			d="M19.07 4.93a10 10 0 0 1 0 14.14"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
		/>
	</Svg>
);

const IconPlay = ({ color, size = 20 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path d="M5 3l14 9-14 9V3z" fill={color} />
	</Svg>
);

const IconPause = ({ color, size = 20 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Rect x="6" y="4" width="4" height="16" rx="1" fill={color} />
		<Rect x="14" y="4" width="4" height="16" rx="1" fill={color} />
	</Svg>
);

const IconPower = ({ color, size = 18 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path
			d="M12 2v10M6.3 5.3A8 8 0 1 0 17.7 5.3"
			stroke={color}
			strokeWidth="2"
			strokeLinecap="round"
		/>
	</Svg>
);

const IconMinus = ({ color, size = 18 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Line
			x1="5"
			y1="12"
			x2="19"
			y2="12"
			stroke={color}
			strokeWidth="2.5"
			strokeLinecap="round"
		/>
	</Svg>
);

const IconPlus = ({ color, size = 18 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Line
			x1="12"
			y1="5"
			x2="12"
			y2="19"
			stroke={color}
			strokeWidth="2.5"
			strokeLinecap="round"
		/>
		<Line
			x1="5"
			y1="12"
			x2="19"
			y2="12"
			stroke={color}
			strokeWidth="2.5"
			strokeLinecap="round"
		/>
	</Svg>
);

const IconClose = ({ color, size = 16 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Line x1="18" y1="6" x2="6" y2="18" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
		<Line x1="6" y1="6" x2="18" y2="18" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
	</Svg>
);

const IconChevronDown = ({ color, size = 16 }) => (
	<Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
		<Path d="M6 9l6 6 6-6" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
	</Svg>
);

const FingerprintButton = ({
	onPress,
	children,
	style,
	disabled = false,
	vibrateMs = 14,
	brandColor = "#C9A36A",
	activeOpacity = 1,
}) => {
	const pressScale = useRef(new Animated.Value(1)).current;
	const rippleProgress = useRef(new Animated.Value(0)).current;

	const runPressFeedback = () => {
		if (disabled) return;

		Vibration.vibrate(vibrateMs);

		rippleProgress.setValue(0);
		Animated.timing(rippleProgress, {
			toValue: 1,
			duration: 430,
			easing: Easing.out(Easing.quad),
			useNativeDriver: true,
		}).start();

		Animated.sequence([
			Animated.timing(pressScale, {
				toValue: 0.92,
				duration: 70,
				easing: Easing.out(Easing.quad),
				useNativeDriver: true,
			}),
			Animated.spring(pressScale, {
				toValue: 1,
				speed: 24,
				bounciness: 8,
				useNativeDriver: true,
			}),
		]).start();

		onPress?.();
	};

	const ring1Scale = rippleProgress.interpolate({
		inputRange: [0, 1],
		outputRange: [0.48, 1.65],
	});
	const ring2Scale = rippleProgress.interpolate({
		inputRange: [0, 1],
		outputRange: [0.38, 1.9],
	});
	const ringOpacity = rippleProgress.interpolate({
		inputRange: [0, 0.5, 1],
		outputRange: [0, 0.2, 0],
	});

	return (
		<TouchableOpacity
			activeOpacity={activeOpacity}
			disabled={disabled}
			onPress={runPressFeedback}
		>
			<Animated.View style={[style, { transform: [{ scale: pressScale }] }]}>
				<Animated.View
					pointerEvents="none"
					style={[
						styles.fingerprintRing,
						{
							borderColor: brandColor,
							opacity: ringOpacity,
							transform: [{ scale: ring1Scale }],
						},
					]}
				/>
				<Animated.View
					pointerEvents="none"
					style={[
						styles.fingerprintRing,
						{
							borderColor: brandColor,
							opacity: ringOpacity,
							transform: [{ scale: ring2Scale }],
						},
					]}
				/>
				{children}
			</Animated.View>
		</TouchableOpacity>
	);
};

// ─── Main Component ────────────────────────────────────────────────────────────
const IR_CMD = {
	POWER_ON: 0,
	POWER_OFF: 1,
	HOME: 2,
	BACK: 3,
	UP: 4,
	DOWN: 5,
	LEFT: 6,
	RIGHT: 7,
	OK: 8,
	VOL_UP: 9,
	VOL_DOWN: 10,
	MUTE: 11,
	UNMUTE: 12,
	MENU: 13,
	PLAY: 14,
	PAUSE: 15,
};

const mapIRTouchToValue = (action, state = {}) => {
	switch (action) {
		case "POWER_ON":
			return IR_CMD.POWER_ON;
		case "POWER_OFF":
			return IR_CMD.POWER_OFF;
		case "POWER_TOGGLE": {
			const code = state?.powerOn ? IR_CMD.POWER_OFF : IR_CMD.POWER_ON;
			return code;
		}
		case "MUTE_UNMUTE":
			return state?.isMuted ? IR_CMD.UNMUTE : IR_CMD.MUTE;
		case "MUTE_TOGGLE":
			return state?.isMuted ? IR_CMD.UNMUTE : IR_CMD.MUTE;
		case "PLAY":
			return IR_CMD.PLAY;
		case "PAUSE":
			return IR_CMD.PAUSE;
		default:
			return null;
	}
};

const IRRemoteModal = ({
	visible,
	onClose,
	deviceName = "TV Remote",
	modelName = "",
	onCommandTouch,
}) => {
	const { theme } = useTheme();
	const isTablet = useSelector((s) => s.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();

	const [isMuted, setIsMuted] = useState(false);
	const [isPlaying, setIsPlaying] = useState(true);
	const [volume, setVolume] = useState(42);
	const [actuallyVisible, setActuallyVisible] = useState(false);

	const emitTouchValue = (action) => {
		console.error("Emitting command for action:", action, "with state:", {
			isMuted,
			isPlaying,
			volume,
		});
		const value = mapIRTouchToValue(action, { isMuted });
		console.error("Mapped action to value:", value, value != null);
		if (value != null) {
			onCommandTouch(value);
		}
	};

	// Animation refs
	const slideAnim = useRef(new Animated.Value(90)).current;
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const scaleAnim = useRef(new Animated.Value(0.92)).current;

	useEffect(() => {
		if (visible) {
			setActuallyVisible(true);
			Animated.parallel([
				Animated.timing(fadeAnim, {
					toValue: 1,
					duration: 280,
					easing: Easing.out(Easing.ease),
					useNativeDriver: true,
				}),
				Animated.spring(slideAnim, {
					toValue: 0,
					tension: 65,
					friction: 11,
					useNativeDriver: true,
				}),
			]).start();
		} else {
			Animated.parallel([
				Animated.timing(fadeAnim, {
					toValue: 0,
					duration: 280,
					easing: Easing.in(Easing.ease),
					useNativeDriver: true,
				}),
				Animated.timing(slideAnim, {
					toValue: 180,
					duration: 280,
					easing: Easing.in(Easing.ease),
					useNativeDriver: true,
				}),
			]).start(() => {
				// Hide modal only after animations complete
				setActuallyVisible(false);
			});
		}
	}, [visible]);

	const handleVolumeChange = (delta) => {
		setVolume((prev) => Math.min(100, Math.max(0, prev + delta)));
	};

	const textPrimary = theme.colors.textPrimary;
	const textSecondary = theme.colors.textSecondary;
	const btnBg = theme.colors.card2;
	const btnBorder = theme.colors.divider1;
	const BRAND = theme.colors.primaryBrand;
	const POWER_ON_COLOR = "#22C55E";
	const POWER_OFF_COLOR = "#EF4444";

	const circleBtn = {
		width: wpFromPx(isTablet ? 72 : 54),
		height: wpFromPx(isTablet ? 72 : 54),
		borderRadius: wpFromPx(isTablet ? 36 : 27),
		backgroundColor: btnBg,
		borderWidth: 1,
		borderColor: btnBorder,
		alignItems: "center",
		justifyContent: "center",
		overflow: "visible",
	};

	const sectionPillStyle = {
		// backgroundColor: btnBg,
		borderRadius: wpFromPx(32),
		borderWidth: 1,
		borderColor: btnBorder,
		paddingHorizontal: wpFromPx(8),
		paddingVertical: hpFromPx(8),
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	};

	return (
		<Modal transparent visible={actuallyVisible} animationType="none" statusBarTranslucent>
			<TouchableWithoutFeedback onPress={onClose}>
				<Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
			</TouchableWithoutFeedback>

			<Animated.View
				style={{
					...StyleSheet.absoluteFillObject,
					justifyContent: "flex-end",
					transform: [{ translateY: slideAnim }],
				}}
				pointerEvents="box-none"
			>
				<View
					style={{
						height: "35%",
						backgroundColor: theme.colors.card1,
						borderTopLeftRadius: wpFromPx(34),
						borderTopRightRadius: wpFromPx(34),
						// borderWidth: 1,
						// borderColor: theme.colors.divider,
						paddingHorizontal: wpFromPx(14),
						paddingTop: hpFromPx(14),
						paddingBottom: hpFromPx(Platform.OS === "ios" ? 34 : 24),
					}}
				>
					<View
						style={{
							flexDirection: "row",
							alignItems: "center",
							justifyContent: "space-between",
							marginBottom: hpFromPx(20),
						}}
					>
						<View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
							<Text
								style={{
									color: theme.colors.primaryBrand,
									fontSize: rfFromPx(isTablet ? 20 : 16),
									fontWeight: "600",
								}}
							>
								{deviceName || ""}
							</Text>
						</View>
						<FingerprintButton
							onPress={onClose}
							brandColor={BRAND}
							style={[
								circleBtn,
								{ width: wpFromPx(42), height: wpFromPx(42), borderRadius: wpFromPx(21) },
							]}
						>
							<IconChevronDown color={textSecondary} size={rfFromPx(16)} />
						</FingerprintButton>
					</View>

					<View style={{ marginBottom: hpFromPx(18) }}>
						<View style={[sectionPillStyle, { width: "50%" }]}>
							<FingerprintButton
								onPress={() => {
									emitTouchValue("POWER_ON");
								}}
								brandColor={POWER_ON_COLOR}
								style={[
									circleBtn,
									{
										backgroundColor: btnBg,
										borderColor: btnBorder,
									},
								]}
							>
								<IconPower color={POWER_ON_COLOR} size={rfFromPx(20)} />
							</FingerprintButton>
							<View style={[styles.verticalDivider, { backgroundColor: BRAND }]} />
							<FingerprintButton
								onPress={() => {
									emitTouchValue("POWER_OFF");
								}}
								brandColor={POWER_OFF_COLOR}
								style={[
									circleBtn,
									{
										backgroundColor: btnBg,
										borderColor: btnBorder,
									},
								]}
							>
								<IconPower color={POWER_OFF_COLOR} size={rfFromPx(20)} />
							</FingerprintButton>
						</View>
					</View>

					<View
						style={{ flexDirection: "row", justifyContent: "space-between", gap: wpFromPx(12) }}
					>
						<View style={[sectionPillStyle, { flex: 1 }]}>
							<FingerprintButton
								onPress={() => {
									emitTouchValue("MUTE_UNMUTE");
									setIsMuted((prev) => !prev);
								}}
								brandColor={BRAND}
								style={circleBtn}
							>
								<IconVolumeOn color={textPrimary} size={rfFromPx(18)} />
							</FingerprintButton>
							<View style={[styles.verticalDivider, { backgroundColor: BRAND }]} />
							<FingerprintButton
								onPress={() => {
									emitTouchValue("MUTE_TOGGLE");
									setIsMuted((prev) => !prev);
								}}
								brandColor={BRAND}
								style={[
									circleBtn,
									{
										backgroundColor: btnBg,
										borderColor: btnBorder,
									},
								]}
							>
								{isMuted ? (
									<IconVolumeMute color="#FFFFFF" size={rfFromPx(18)} />
								) : (
									<IconVolumeMute color={textPrimary} size={rfFromPx(18)} />
								)}
							</FingerprintButton>
						</View>

						<View style={[sectionPillStyle, { flex: 1 }]}>
							<FingerprintButton
								onPress={() => {
									emitTouchValue("PLAY");
									setIsPlaying(true);
									handleVolumeChange(5);
								}}
								brandColor={BRAND}
								style={[
									circleBtn,
									{
										backgroundColor: btnBg,
										borderColor: btnBorder,
									},
								]}
							>
								<IconPlay color={isPlaying ? "#FFFFFF" : textPrimary} size={rfFromPx(18)} />
							</FingerprintButton>
							<View style={[styles.verticalDivider, { backgroundColor: BRAND }]} />
							<FingerprintButton
								onPress={() => {
									emitTouchValue("PAUSE");
									setIsPlaying(false);
									handleVolumeChange(-5);
								}}
								brandColor={BRAND}
								style={[
									circleBtn,
									{
										backgroundColor: btnBg,
										borderColor: btnBorder,
									},
								]}
							>
								<IconPause color={!isPlaying ? "#FFFFFF" : textPrimary} size={rfFromPx(18)} />
							</FingerprintButton>
						</View>
					</View>
				</View>
			</Animated.View>
		</Modal>
	);
};

const styles = StyleSheet.create({
	backdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0, 0, 0, 0.55)",
	},
	fingerprintRing: {
		position: "absolute",
		width: "100%",
		height: "100%",
		borderRadius: 999,
		borderWidth: 1.2,
	},
	handleBarWrap: {
		alignItems: "center",
		marginBottom: 10,
	},
	handleBar: {
		width: 54,
		height: 4,
		borderRadius: 4,
	},
	softTrack: {
		alignSelf: "flex-end",
		width: 44,
		height: 24,
		borderRadius: 14,
		padding: 3,
		justifyContent: "center",
	},
	softKnob: {
		width: 18,
		height: 18,
		borderRadius: 10,
	},
	verticalDivider: {
		width: 1,
		height: "58%",
		opacity: 0.9,
	},
});

export default IRRemoteModal;
