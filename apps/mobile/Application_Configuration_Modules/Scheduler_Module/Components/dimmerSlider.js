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
import { elementProps } from "@packages/shared";

const { width } = Dimensions.get("window");
const SLIDER_WIDTH = width - 80;
const SNAP_HYSTERESIS = 6;
const LABEL_HEIGHT = 18; // space reserved below track for labels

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
	// pass your theme primary color here, fallback to brand gold
	primaryColor = "#C9A050",
}) => {
	const FAN_STEPS = FAN_CONTROL_CONFIG.length;

	const isThermostatStepped = conrtolType === THERMOSTAT;
	const isSwitch = conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER;
	console.warn("dimmer data", JSON.stringify(dimmerData));
	const { thermostatLabels, thermostatValues } = useMemo(() => {
		if (!dimmerData || dimmerData.length === 0) {
			return { thermostatLabels: ["Off", "On", "Auto"], thermostatValues: [0, 1, 2] };
		}

		// Handle string array: ["LOW", "MEDIUM", "HIGH", "AUTO"]
		if (typeof dimmerData[0] === "string") {
			const labelMap = {
				LOW: "Low",
				MEDIUM: "Medium",
				HIGH: "High",
				AUTO: "Auto",
				OFF: "Off",
			};
			return {
				thermostatLabels: dimmerData.map((s) => labelMap[s] ?? s),
				thermostatValues: dimmerData.map((_, i) => i),
			};
		}

		// Handle object array: [{ label, value }]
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

	const showTooltipFn = useCallback(() => {
		if (!showToolTip) return;
		if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		setTooltipVisible(true);
	}, [showToolTip]);

	const hideTooltipAfterDelay = useCallback(() => {
		if (!showToolTip) return;
		tooltipTimer.current = setTimeout(() => setTooltipVisible(false), 1500);
	}, [showToolTip]);

	useEffect(
		() => () => {
			if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		},
		[],
	);

	const mapFanValueToIndex = (value) => {
		if (value <= 25) return 0;
		if (value <= 50) return 1;
		if (value <= 75) return 2;
		return 3;
	};

	const mapThermoValueToIndex = useCallback(
		(value) => {
			const i = thermostatValues.indexOf(value);
			return i === -1 ? 0 : i;
		},
		[thermostatValues],
	);

	const resolveValue = useCallback(
		(px, anchorIndex = null) => {
			const clamped = Math.max(0, Math.min(SLIDER_WIDTH, px));
			if (isSwitch || isThermostatStepped) {
				const totalSteps = isSwitch ? FAN_STEPS : thermoSteps;
				let index;
				if (anchorIndex !== null) {
					const anchorPx = anchorIndex * STEP_WIDTH;
					const halfStep = STEP_WIDTH / 2;
					if (clamped > anchorPx + halfStep + SNAP_HYSTERESIS)
						index = Math.min(totalSteps - 1, anchorIndex + 1);
					else if (clamped < anchorPx - halfStep - SNAP_HYSTERESIS)
						index = Math.max(0, anchorIndex - 1);
					else index = anchorIndex;
				} else {
					index = Math.max(0, Math.min(totalSteps - 1, Math.round(clamped / STEP_WIDTH)));
				}
				const snapPx = index * STEP_WIDTH;
				const value = isSwitch ? FAN_CONTROL_CONFIG[index] : thermostatValues[index];
				return { value, snapPx, index };
			}
			const value = Math.round(minValue + (clamped / SLIDER_WIDTH) * (maxValue - minValue));
			return { value, snapPx: clamped, index: null };
		},
		[isSwitch, isThermostatStepped, STEP_WIDTH, minValue, maxValue, thermostatValues],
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

	const updateSliderFromInitialValue = useCallback(() => {
		let value, snapPx, index;
		if (isSwitch) {
			index = mapFanValueToIndex(initialValue);
			value = FAN_CONTROL_CONFIG[index];
			snapPx = index * STEP_WIDTH;
		} else if (isThermostatStepped) {
			index = mapThermoValueToIndex(initialValue);
			value = thermostatValues[index];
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
	}, [initialValue, conrtolType, mapThermoValueToIndex, STEP_WIDTH]);
	const isThermostatSteppedRef = useRef(isThermostatStepped);
	useEffect(() => {
		isThermostatSteppedRef.current = isThermostatStepped;
	}, [isThermostatStepped]);
	useEffect(() => {
		updateSliderFromInitialValue();
	}, [updateSliderFromInitialValue, connectivity]);

	const handleTrackTap = useCallback(
		(event) => {
			if (!connectivity) return;
			const tapX = Math.max(0, Math.min(SLIDER_WIDTH, event.nativeEvent.locationX));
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
			showTooltipFn();
			hideTooltipAfterDelay();
			snapTo(snapPx);
		},
		[connectivity, resolveValue, snapTo, showTooltipFn, hideTooltipAfterDelay],
	);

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

					// For thermostat stepped: resolve freely (null anchor), not ±1 limited
					const anchor = isThermostatStepped ? null : currentStepIndex.current;
					const { value, index } = resolveValueRef.current(absPx, anchor);
					console.warn(
						"valueeeeeeeeee",
						JSON.stringify(value),
						JSON.stringify(previousValue.current),
					);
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
		[connectivity, snapTo],
	);

	// ── Label helpers ─────────────────────────────────────────────────────────

	const getTooltipLabel = () => {
		if (isThermostatStepped) {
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

	// For stepped sliders: one label per tick
	const tickLabels = useMemo(() => {
		if (isThermostatStepped) return thermostatLabels;
		if (isSwitch) return ["Low", "Med", "High", "Max"];
		return [];
	}, [isThermostatStepped, isSwitch, thermostatLabels]);

	// Which tick index is currently active?
	const activeTickIndex = useMemo(() => {
		if (isThermostatStepped) {
			const i = thermostatValues.indexOf(sliderValue);
			return i === -1 ? 0 : i;
		}
		if (isSwitch) return mapFanValueToIndex(sliderValue);
		return -1;
	}, [sliderValue, isThermostatStepped, isSwitch, thermostatValues]);

	const showSteppedTicks = isSwitch || isThermostatStepped;
	const tickConfig = isThermostatStepped ? thermostatValues : FAN_CONTROL_CONFIG;
	const lastTickIndex = tickConfig.length - 1;
	const TRACK_HEIGHT = isTablet ? 20 : 18;

	// Total container height = track + thumb overflow + label row below
	const THUMB_RADIUS = 15;
	const CONTAINER_HEIGHT = TRACK_HEIGHT + THUMB_RADIUS + LABEL_HEIGHT;

	return (
		<View
			{...elementProps("dimmerSlider_Container")}
			style={[styles.container, !connectivity && styles.disabledContainer]}
		>
			{/* Fixed-height wrapper so nothing clips */}
			<View style={[styles.sliderContainer, { height: CONTAINER_HEIGHT }]}>
				{/* ── Track ── */}
				<LinearGradient
					colors={
						!connectivity ? ["#D3D3D3", "#A8A8A8", "#808080"] : ["#E8E0D5", "#D4B896", "#C9A876"]
					}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={[styles.track, { height: TRACK_HEIGHT, top: THUMB_RADIUS - TRACK_HEIGHT / 2 }]}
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
										height: i === 0 || i === lastTickIndex ? 0 : TRACK_HEIGHT * 0.6,
										top: "50%",
										transform: [{ translateY: -(TRACK_HEIGHT * 0.3) }],
									},
								]}
							/>
						))}
				</LinearGradient>

				{/* ── Thumb ── */}
				<Animated.View
					{...panResponder.panHandlers}
					style={[
						styles.thumb,
						{ transform: [{ translateX: pan }], top: 0 },
						!connectivity && styles.disabledThumb,
					]}
				>
					{/* Tooltip above thumb — only during interaction */}
					{showToolTip && tooltipVisible && (
						<View style={styles.tooltip}>
							<Text style={styles.tooltipText}>{getTooltipLabel()}</Text>
						</View>
					)}
					<View style={styles.thumbInner} />
				</Animated.View>

				{/* ── Static tick labels below track ── */}
				{showSteppedTicks && tickLabels.length > 0 && (
					<View
						style={[
							styles.labelsRow,
							{ top: THUMB_RADIUS * 2 + 4 }, // sits just below the thumb
						]}
					>
						{tickLabels.map((label, i) => {
							const isActive = i === activeTickIndex;
							// Left-align first, right-align last, center the rest
							let textAlign = "center";
							if (i === 0) textAlign = "left";
							if (i === lastTickIndex) textAlign = "right";
							let left = i * STEP_WIDTH - 24;

							if (i === 0) left = 0; // stick to left edge
							if (i === lastTickIndex) left = SLIDER_WIDTH - 48;
							return (
								<Text
									key={i}
									style={[
										styles.tickLabel,
										{
											// position each label centered on its tick
											position: "absolute",
											left,
											width: 48,
											textAlign,
											color: isActive ? primaryColor : "#999",
											fontWeight: isActive ? "700" : "400",
											fontSize: isActive ? 12 : 11,
										},
									]}
								>
									{label}
								</Text>
							);
						})}
					</View>
				)}
			</View>
		</View>
	);
};

export default DimmerSlider;

const styles = StyleSheet.create({
	container: {
		alignItems: "center",
		// paddingVertical: 5,
	},
	disabledContainer: { opacity: 0.5 },
	sliderContainer: {
		width: SLIDER_WIDTH,
		position: "relative",
	},
	track: {
		position: "absolute",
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
		zIndex: 10,
	},
	disabledThumb: { elevation: 0 },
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
		zIndex: 20,
	},
	tooltipText: {
		fontSize: 14,
		fontWeight: "600",
		color: "#333",
		fontFamily: FONT_FAMILY_REGULAR,
	},
	labelsRow: {
		position: "absolute",
		left: 0,
		width: SLIDER_WIDTH,
		height: LABEL_HEIGHT,
	},
	tickLabel: {
		fontFamily: FONT_FAMILY_REGULAR,
		includeFontPadding: false,
	},
});
