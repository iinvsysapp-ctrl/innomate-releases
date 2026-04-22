import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { View, Text, StyleSheet, PanResponder, Animated, Dimensions } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import {
	DEFAULT_LIGHT_DIMMER,
	FAN_CONTROL,
	FAN_CONTROL_CONFIG,
	LIGHT_DIMMER,
	THERMOSTAT,
} from "../../../constants";
import { FONT_FAMILY_REGULAR } from "../../common_constants";
import { useSelector } from "react-redux";

const { width } = Dimensions.get("window");
const SLIDER_WIDTH = width - 80;

const THERMOSTAT_LABELS = ["Off", "Low", "Med", "High", "Auto"]; // index 0–4
const THERMOSTAT_VALUES = [100, 2, 1, 0, 3]; // numeric values sent out
const THERMO_STEPS = THERMOSTAT_VALUES.length; // 5

const DimmerSlider = ({
	connectivity = false,
	conrtolType = FAN_CONTROL,
	minValue = 1,
	maxValue = 100,
	initialValue = DEFAULT_LIGHT_DIMMER,
	onValueChange,
	onValueChangeComplete,
	showTicks = true,
	showToolTip = true,
}) => {
	const FAN_STEPS = FAN_CONTROL_CONFIG.length; // 4

	const isThermostatStepped = conrtolType === THERMOSTAT;
	const isFanLike = conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER;

	const stepCount = isThermostatStepped ? THERMO_STEPS : FAN_STEPS;
	const STEP_WIDTH = SLIDER_WIDTH / (stepCount - 1);

	const [sliderValue, setSliderValue] = useState(initialValue);
	const { isTablet } = useSelector((state) => state.ui_state.isTablet);

	// ── All refs up-front ──────────────────────────────────────────────────────
	const previousValue = useRef(initialValue);
	const lastCompletedValue = useRef(initialValue);
	const currentPosition = useRef(0);
	const springAnim = useRef(null); // track active spring so we can stop it
	const pan = useRef(new Animated.Value(0)).current;

	// Keep latest callbacks in refs so panResponder (memoised) never goes stale
	const onValueChangeRef = useRef(onValueChange);
	const onValueChangeCompleteRef = useRef(onValueChangeComplete);
	useEffect(() => {
		onValueChangeRef.current = onValueChange;
	}, [onValueChange]);
	useEffect(() => {
		onValueChangeCompleteRef.current = onValueChangeComplete;
	}, [onValueChangeComplete]);

	// ─── Helpers ──────────────────────────────────────────────────────────────

	const mapFanValueToIndex = (value) => {
		if (value <= 25) return 0;
		if (value <= 50) return 1;
		if (value <= 75) return 2;
		return 3;
	};

	const mapThermoValueToIndex = (value) => {
		const index = THERMOSTAT_VALUES.indexOf(value);
		return index === -1 ? 0 : index;
	};

	const resolveValue = useCallback(
		(position) => {
			if (isFanLike) {
				const index = Math.max(0, Math.min(FAN_STEPS - 1, Math.round(position / STEP_WIDTH)));
				return { value: FAN_CONTROL_CONFIG[index], finalPosition: index * STEP_WIDTH };
			}
			if (isThermostatStepped) {
				const index = Math.max(0, Math.min(THERMO_STEPS - 1, Math.round(position / STEP_WIDTH)));
				return { value: index, finalPosition: index * STEP_WIDTH };
			}
			const percentage = position / SLIDER_WIDTH;
			const value = Math.round(minValue + percentage * (maxValue - minValue));
			return { value, finalPosition: position };
		},
		[isFanLike, isThermostatStepped, STEP_WIDTH, minValue, maxValue],
	);

	// ─── Snap helper — always stop previous spring first ──────────────────────
	const snapTo = useCallback(
		(finalPosition) => {
			if (springAnim.current) {
				springAnim.current.stop();
				springAnim.current = null;
			}
			springAnim.current = Animated.spring(pan, {
				toValue: finalPosition,
				useNativeDriver: false,
			});
			springAnim.current.start(() => {
				springAnim.current = null;
			});
		},
		[pan],
	);

	// ─── Initial setup ────────────────────────────────────────────────────────

	const updateSliderFromInitialValue = useCallback(() => {
		let index, value, position;

		if (isFanLike) {
			index = mapFanValueToIndex(initialValue);
			value = FAN_CONTROL_CONFIG[index];
			position = index * STEP_WIDTH;
		} else if (isThermostatStepped) {
			index = mapThermoValueToIndex(initialValue);
			value = index;
			position = index * STEP_WIDTH;
		} else {
			value = initialValue;
			position = ((initialValue - minValue) / (maxValue - minValue)) * SLIDER_WIDTH;
		}

		// Stop any running animation before resetting
		if (springAnim.current) {
			springAnim.current.stop();
			springAnim.current = null;
		}
		pan.setValue(position);
		currentPosition.current = position;
		setSliderValue(value);
		previousValue.current = value;
		lastCompletedValue.current = value;
	}, [initialValue, conrtolType]);

	useEffect(() => {
		updateSliderFromInitialValue();
	}, [updateSliderFromInitialValue, connectivity]);

	// ─── Track tap ────────────────────────────────────────────────────────────

	const handleTrackTap = useCallback(
		(event) => {
			if (!connectivity) return;

			const tapX = Math.max(0, Math.min(SLIDER_WIDTH, event.nativeEvent.locationX));
			const { value, finalPosition } = resolveValue(tapX);

			setSliderValue(value);
			previousValue.current = value;

			onValueChangeRef.current?.(value);

			if (value !== lastCompletedValue.current) {
				lastCompletedValue.current = value;
				onValueChangeCompleteRef.current?.(value);
			}

			currentPosition.current = finalPosition;
			snapTo(finalPosition);
		},
		[connectivity, resolveValue, snapTo],
	);

	// ─── Pan responder ────────────────────────────────────────────────────────

	const panResponder = useMemo(
		() =>
			PanResponder.create({
				onStartShouldSetPanResponder: () => connectivity,
				onMoveShouldSetPanResponder: () => connectivity,

				onPanResponderGrant: () => {
					if (!connectivity) return;

					// ✅ Stop any in-flight spring BEFORE setOffset
					// Without this, flattenOffset reads a mid-animation value and
					// the next drag starts from the wrong position, causing jump-back
					if (springAnim.current) {
						springAnim.current.stop();
						springAnim.current = null;
					}

					pan.setOffset(currentPosition.current);
					pan.setValue(0);
				},

				onPanResponderMove: (_, gestureState) => {
					if (!connectivity) return;

					const position = Math.max(
						0,
						Math.min(SLIDER_WIDTH, currentPosition.current + gestureState.dx),
					);
					pan.setValue(position - currentPosition.current);

					const { value } = resolveValue(position);
					if (value !== previousValue.current) {
						previousValue.current = value;
						setSliderValue(value);
						// ✅ Fire live callback on every step change while dragging
						onValueChangeRef.current?.(value);
					}
				},

				onPanResponderRelease: (_, gestureState) => {
					if (!connectivity) return;

					const position = Math.max(
						0,
						Math.min(SLIDER_WIDTH, currentPosition.current + gestureState.dx),
					);
					const { value, finalPosition } = resolveValue(position);

					pan.flattenOffset();
					currentPosition.current = finalPosition;

					setSliderValue(value);
					if (value !== lastCompletedValue.current) {
						lastCompletedValue.current = value;
						onValueChangeCompleteRef.current?.(value);
					}

					snapTo(finalPosition);
				},
			}),
		// ✅ Callbacks go through refs — no stale closure risk, no unnecessary rebuilds
		[connectivity, resolveValue, snapTo],
	);

	// ─── Tooltip label ────────────────────────────────────────────────────────

	const getTooltipLabel = () => {
		if (isThermostatStepped) {
			return THERMOSTAT_LABELS[sliderValue] ?? "–";
		}
		if (conrtolType === FAN_CONTROL) {
			if (sliderValue === 25) return "Low";
			if (sliderValue === 50) return "Medium";
			if (sliderValue === 75) return "High";
			return "Maximum";
		}
		return `${sliderValue}%`;
	};

	// ─── Tick config ──────────────────────────────────────────────────────────

	const showSteppedTicks = isFanLike || isThermostatStepped;
	const tickConfig = isThermostatStepped ? THERMOSTAT_VALUES : FAN_CONTROL_CONFIG;
	const lastTickIndex = tickConfig.length - 1;

	// ─── Render ───────────────────────────────────────────────────────────────

	return (
		<View style={[styles.container, !connectivity && styles.disabledContainer]}>
			<View style={styles.sliderContainer}>
				<LinearGradient
					colors={
						!connectivity ? ["#D3D3D3", "#A8A8A8", "#808080"] : ["#E8E0D5", "#D4B896", "#C9A876"]
					}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={[styles.track, { height: showToolTip ? 30 : isTablet ? 20 : 10 }]}
					onStartShouldSetResponder={() => true}
					onResponderRelease={handleTrackTap}
				>
					{showSteppedTicks &&
						showTicks &&
						tickConfig.map((_, i) => (
							<View
								key={i}
								style={[
									styles.tick,
									{
										left: i * STEP_WIDTH,
										height: i === 0 || i === lastTickIndex ? 0 : showToolTip ? 16 : 10,
										transform: [{ translateY: showToolTip ? -8 : -5 }],
									},
								]}
							/>
						))}
				</LinearGradient>

				<Animated.View
					{...panResponder.panHandlers}
					style={[
						styles.thumb,
						{ transform: [{ translateX: pan }] },
						!connectivity && styles.disabledThumb,
					]}
				>
					{!!showToolTip && (
						<View style={styles.tooltip}>
							<Text style={styles.tooltipText}>{getTooltipLabel()}</Text>
						</View>
					)}
					<View style={styles.thumbInner} />
				</Animated.View>
			</View>
		</View>
	);
};

export default DimmerSlider;

const styles = StyleSheet.create({
	container: {
		alignItems: "center",
		paddingVertical: 5,
	},
	disabledContainer: {
		opacity: 0.5,
	},
	sliderContainer: {
		height: 30,
		justifyContent: "center",
	},
	track: {
		width: SLIDER_WIDTH,
		borderRadius: 20,
	},
	tick: {
		position: "absolute",
		width: 2,
		backgroundColor: "rgba(255,255,255,0.6)",
		top: "50%",
		transform: [{ translateY: -8 }],
	},
	thumb: {
		position: "absolute",
		width: 30,
		height: 30,
		borderRadius: 15,
		backgroundColor: "#FFF",
		justifyContent: "center",
		alignItems: "center",
		left: -15,
		elevation: 5,
	},
	disabledThumb: {
		elevation: 0,
	},
	thumbInner: {
		width: 20,
		height: 20,
		borderRadius: 10,
		backgroundColor: "#F5F5F5",
	},
	tooltip: {
		position: "absolute",
		top: -45,
		width: 80,
		paddingVertical: 6,
		backgroundColor: "#FFF",
		borderRadius: 8,
		alignItems: "center",
		elevation: 0,
	},
	tooltipText: {
		fontSize: 14,
		fontWeight: "600",
		color: "#333",
		fontFamily: FONT_FAMILY_REGULAR,
	},
});
