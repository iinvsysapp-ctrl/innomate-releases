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

const THERMOSTAT_LABELS = ["Off", "Low", "Med", "High", "Auto"];
const THERMOSTAT_VALUES = [100, 2, 1, 0, 3];
const THERMO_STEPS = THERMOSTAT_VALUES.length;

// How far past a midpoint (in px) before snapping to next step.
// Increase this to make snapping less sensitive.
const SNAP_HYSTERESIS = 6;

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
	dimmerData,
}) => {
	const FAN_STEPS = FAN_CONTROL_CONFIG.length;

	const isThermostatStepped = conrtolType === THERMOSTAT;
	const isFanLike = conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER;
	const { thermostatLabels, thermostatValues } = useMemo(() => {
		if (!dimmerData || dimmerData.length === 0) {
			return {
				thermostatLabels: ["Off", "On", "Auto"],
				thermostatValues: [0, 1, 3],
			};
		}
		return {
			thermostatLabels: dimmerData.map((item) => item.label),
			thermostatValues: dimmerData.map((item) => item.value),
		};
	}, [dimmerData]);

	const thermoSteps = thermostatValues.length;
	const stepCount = isThermostatStepped ? thermoSteps : FAN_STEPS;
	const STEP_WIDTH = SLIDER_WIDTH / (stepCount - 1);

	const [sliderValue, setSliderValue] = useState(initialValue);
	const [tooltipVisible, setTooltipVisible] = useState(false);

	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const previousValue = useRef(initialValue);
	const lastCompletedValue = useRef(initialValue);
	const committedPosition = useRef(0);
	const dragStartPosition = useRef(0);
	// Track which index the thumb is currently "locked" to during a stepped drag
	const currentStepIndex = useRef(0);
	const activeSpring = useRef(null);
	const tooltipTimer = useRef(null);
	const pan = useRef(new Animated.Value(0)).current;

	const onValueChangeRef = useRef(onValueChange);
	const onValueChangeCompleteRef = useRef(onValueChangeComplete);
	useEffect(() => {
		onValueChangeRef.current = onValueChange;
	}, [onValueChange]);
	useEffect(() => {
		onValueChangeCompleteRef.current = onValueChangeComplete;
	}, [onValueChangeComplete]);

	// ── Tooltip helpers ───────────────────────────────────────────────────────

	const showTooltip = useCallback(() => {
		if (!showToolTip) return;
		if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		setTooltipVisible(true);
	}, [showToolTip]);

	const hideTooltipAfterDelay = useCallback(() => {
		if (!showToolTip) return;
		tooltipTimer.current = setTimeout(() => {
			setTooltipVisible(false);
		}, 1500);
	}, [showToolTip]);

	useEffect(
		() => () => {
			if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		},
		[],
	);

	// ── Helpers ───────────────────────────────────────────────────────────────

	const mapFanValueToIndex = (value) => {
		if (value <= 25) return 0;
		if (value <= 50) return 1;
		if (value <= 75) return 2;
		return 3;
	};

	const mapThermoValueToIndex = useCallback(
		(value) => {
			const index = thermostatValues.indexOf(value);
			return index === -1 ? 0 : index;
		},
		[thermostatValues],
	);

	const resolveValue = useCallback(
		(px, anchorIndex = null) => {
			const clamped = Math.max(0, Math.min(SLIDER_WIDTH, px));

			if (isFanLike || isThermostatStepped) {
				const totalSteps = isFanLike ? FAN_STEPS : thermoSteps;
				let index;

				if (anchorIndex !== null) {
					const anchorPx = anchorIndex * STEP_WIDTH;
					const halfStep = STEP_WIDTH / 2;
					if (clamped > anchorPx + halfStep + SNAP_HYSTERESIS) {
						index = Math.min(totalSteps - 1, anchorIndex + 1);
					} else if (clamped < anchorPx - halfStep - SNAP_HYSTERESIS) {
						index = Math.max(0, anchorIndex - 1);
					} else {
						index = anchorIndex;
					}
				} else {
					index = Math.max(0, Math.min(totalSteps - 1, Math.round(clamped / STEP_WIDTH)));
				}

				const snapPx = index * STEP_WIDTH;
				// ✅ Fix 2: return actual thermostatValues[index], not raw index
				const value = isFanLike ? FAN_CONTROL_CONFIG[index] : thermostatValues[index];
				return { value, snapPx, index };
			}

			const value = Math.round(minValue + (clamped / SLIDER_WIDTH) * (maxValue - minValue));
			return { value, snapPx: clamped, index: null };
		},
		[isFanLike, isThermostatStepped, STEP_WIDTH, minValue, maxValue, thermostatValues],
		//                                                                 ✅ add thermostatValues dep
	);
	const resolveValueRef = useRef(resolveValue);
	useEffect(() => {
		resolveValueRef.current = resolveValue;
	}, [resolveValue]);
	const snapTo = useCallback(
		(snapPx) => {
			if (activeSpring.current) {
				activeSpring.current.stop();
				activeSpring.current = null;
			}
			activeSpring.current = Animated.spring(pan, {
				toValue: snapPx,
				speed: 40,
				bounciness: 2,
				useNativeDriver: false,
			});
			activeSpring.current.start(() => {
				activeSpring.current = null;
			});
		},
		[pan],
	);

	// ── Init / reset ──────────────────────────────────────────────────────────

	// 3. Fix updateSliderFromInitialValue deps — add thermostatValues so it
	//    re-runs when dimmerData changes and mapThermoValueToIndex is stable
	const updateSliderFromInitialValue = useCallback(() => {
		let value, snapPx, index;

		if (isFanLike) {
			index = mapFanValueToIndex(initialValue);
			value = FAN_CONTROL_CONFIG[index];
			snapPx = index * STEP_WIDTH;
		} else if (isThermostatStepped) {
			index = mapThermoValueToIndex(initialValue);
			value = thermostatValues[index]; // ✅ actual value, not index
			snapPx = index * STEP_WIDTH;
		} else {
			value = initialValue;
			snapPx = ((initialValue - minValue) / (maxValue - minValue)) * SLIDER_WIDTH;
			index = null;
		}

		if (activeSpring.current) {
			activeSpring.current.stop();
			activeSpring.current = null;
		}
		pan.setValue(snapPx);
		committedPosition.current = snapPx;
		if (index !== null) currentStepIndex.current = index;
		setSliderValue(value);
		previousValue.current = value;
		lastCompletedValue.current = value;
	}, [initialValue, conrtolType, mapThermoValueToIndex, STEP_WIDTH]); // ← added mapThermoValueToIndex

	useEffect(() => {
		updateSliderFromInitialValue();
	}, [updateSliderFromInitialValue, connectivity]);

	// ── Track tap ─────────────────────────────────────────────────────────────

	const handleTrackTap = useCallback(
		(event) => {
			if (!connectivity) return;
			const tapX = Math.max(0, Math.min(SLIDER_WIDTH, event.nativeEvent.locationX));
			// No anchor for taps — snap to nearest step directly
			const { value, snapPx, index } = resolveValue(tapX, null);

			setSliderValue(value);
			previousValue.current = value;
			committedPosition.current = snapPx;
			if (index !== null) currentStepIndex.current = index;

			onValueChangeRef.current?.(value);
			if (value !== lastCompletedValue.current) {
				lastCompletedValue.current = value;
				onValueChangeCompleteRef.current?.(value);
			}

			showTooltip();
			hideTooltipAfterDelay();
			snapTo(snapPx);
		},
		[connectivity, resolveValue, snapTo, showTooltip, hideTooltipAfterDelay],
	);

	// ── Pan responder ─────────────────────────────────────────────────────────
	const panResponder = useMemo(
		() =>
			PanResponder.create({
				onStartShouldSetPanResponder: () => connectivity,
				onMoveShouldSetPanResponder: () => connectivity,

				onPanResponderGrant: () => {
					if (!connectivity) return;
					if (activeSpring.current) {
						activeSpring.current.stop();
						activeSpring.current = null;
					}
					dragStartPosition.current = committedPosition.current;
					if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
					setTooltipVisible(true);
				},

				onPanResponderMove: (_, { dx }) => {
					if (!connectivity) return;

					const absPx = Math.max(0, Math.min(SLIDER_WIDTH, dragStartPosition.current + dx));
					pan.setValue(absPx);

					// ✅ Always use latest resolveValue via ref
					const { value, index } = resolveValueRef.current(absPx, currentStepIndex.current);

					if (value !== previousValue.current) {
						previousValue.current = value;
						if (index !== null) currentStepIndex.current = index;
						setSliderValue(value);
						onValueChangeRef.current?.(value);
					}
				},

				onPanResponderRelease: (_, { dx }) => {
					if (!connectivity) return;

					const absPx = Math.max(0, Math.min(SLIDER_WIDTH, dragStartPosition.current + dx));

					// ✅ On release — no anchor, snap cleanly to nearest step
					const { value, snapPx, index } = resolveValueRef.current(absPx, null);

					committedPosition.current = snapPx;
					if (index !== null) currentStepIndex.current = index;

					setSliderValue(value);
					if (value !== lastCompletedValue.current) {
						lastCompletedValue.current = value;
						onValueChangeCompleteRef.current?.(value);
					}

					snapTo(snapPx);
					tooltipTimer.current = setTimeout(() => setTooltipVisible(false), 1500);
				},

				onPanResponderTerminate: (_, { dx }) => {
					if (!connectivity) return;
					const absPx = Math.max(0, Math.min(SLIDER_WIDTH, dragStartPosition.current + (dx ?? 0)));
					const { snapPx, index } = resolveValueRef.current(absPx, null);
					committedPosition.current = snapPx;
					if (index !== null) currentStepIndex.current = index;
					snapTo(snapPx);
					tooltipTimer.current = setTimeout(() => setTooltipVisible(false), 1500);
				},
			}),
		[connectivity, snapTo], // ✅ resolveValue removed — accessed via ref instead
	);

	// ── Label ─────────────────────────────────────────────────────────────────

	const getLabel = () => {
		if (isThermostatStepped) {
			// sliderValue is now the actual value (0, 1, 3), find its label
			const idx = thermostatValues.indexOf(sliderValue);
			return thermostatLabels[idx] ?? "–";
		}
		if (conrtolType === FAN_CONTROL) {
			if (sliderValue === 25) return "Low";
			if (sliderValue === 50) return "Medium";
			if (sliderValue === 75) return "High";
			return "Maximum";
		}
		return `${sliderValue}%`;
	};

	const showSteppedTicks = isFanLike || isThermostatStepped;
	const tickConfig = isThermostatStepped ? thermostatValues : FAN_CONTROL_CONFIG;
	const lastTickIndex = tickConfig.length - 1;
	const TRACK_HEIGHT = isTablet ? 20 : 10;

	return (
		<View style={[styles.container, !connectivity && styles.disabledContainer]}>
			<View style={[styles.sliderContainer, { height: TRACK_HEIGHT }]}>
				<LinearGradient
					colors={
						!connectivity ? ["#D3D3D3", "#A8A8A8", "#808080"] : ["#E8E0D5", "#D4B896", "#C9A876"]
					}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={[styles.track, { height: TRACK_HEIGHT }]}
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
										height: i === 0 || i === lastTickIndex ? 0 : TRACK_HEIGHT * 0.5,
										top: "50%",
										transform: [{ translateY: -(TRACK_HEIGHT * 0.25) }],
									},
								]}
							/>
						))}
				</LinearGradient>

				<Animated.View
					{...panResponder.panHandlers}
					style={[
						styles.thumb,
						{ transform: [{ translateX: pan }], top: TRACK_HEIGHT / 2 - 15 },
						!connectivity && styles.disabledThumb,
					]}
				>
					{/* Tooltip above — only visible during interaction */}
					{showToolTip && tooltipVisible && (
						<View style={styles.tooltip}>
							<Text style={styles.tooltipText}>{getLabel()}</Text>
						</View>
					)}
					<View style={styles.thumbInner} />
					{/* Permanent label below thumb */}
					<Text style={styles.labelBelow}>{getLabel()}</Text>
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
		width: SLIDER_WIDTH,
		justifyContent: "center",
		position: "relative",
	},
	track: {
		position: "absolute",
		top: 0,
		left: 0,
		width: SLIDER_WIDTH,
		borderRadius: 20,
		overflow: "hidden",
	},
	tick: {
		position: "absolute",
		width: 2,
		backgroundColor: "rgba(255,255,255,0.6)",
		borderRadius: 1,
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
		elevation: 3,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 1 },
		shadowOpacity: 0.1,
		shadowRadius: 3,
	},
	tooltipText: {
		fontSize: 14,
		fontWeight: "600",
		color: "#333",
		fontFamily: FONT_FAMILY_REGULAR,
	},
	labelBelow: {
		position: "absolute",
		top: 32,
		fontSize: 11,
		fontWeight: "600",
		color: "#555",
		fontFamily: FONT_FAMILY_REGULAR,
		textAlign: "center",
		width: 60,
		left: -15, // center under the 30px thumb
	},
});
