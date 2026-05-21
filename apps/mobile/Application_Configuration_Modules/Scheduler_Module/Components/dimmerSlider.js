import React, { useState, useRef, useEffect, useCallback, useMemo, memo } from "react";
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
const LABEL_HEIGHT = 18;

// Dimmer stepped config (Light Dimmer mode)
const DIMMER_STEP_VALUES = [25, 50, 75, 100];
const DIMMER_STEP_LABELS = ["25%", "50%", "75%", "100%"];

const INACTIVE_COLOR = "#999";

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
	primaryColor = "#C9A050",
}) => {
	const FAN_STEPS = FAN_CONTROL_CONFIG.length;

	const isThermostatStepped = conrtolType === THERMOSTAT;
	const isFanControl = conrtolType === FAN_CONTROL;
	const isLightDimmer = conrtolType === LIGHT_DIMMER;
	const isSwitch = isFanControl || isLightDimmer;

	// ── Thermostat step data ──────────────────────────────────────────────────
	const { thermostatLabels, thermostatValues } = useMemo(() => {
		console.warn("therrrrrrrrrrrrrrrrrrr", JSON.stringify(dimmerData));
		if (!dimmerData || dimmerData.length === 0) {
			return { thermostatLabels: ["Off", "On", "Auto"], thermostatValues: [0, 1, 2] };
		}
		if (typeof dimmerData[0] === "string") {
			const labelMap = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", AUTO: "Auto", OFF: "Off" };
			return {
				thermostatLabels: dimmerData.map((s) => labelMap[s] ?? s),
				thermostatValues: dimmerData.map((_, i) => i),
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

	// sliderValue is React state used ONLY for the initial render and the final
	// render after a drag completes. During an active drag, nothing here is
	// re-rendered — everything updates imperatively via refs.
	const [sliderValue, setSliderValue] = useState(initialValue);
	const [tooltipVisible, setTooltipVisible] = useState(false);

	const isTablet = useSelector((state) => state.ui_state.isTablet);

	// ── Refs ──────────────────────────────────────────────────────────────────
	const previousValue = useRef(initialValue);
	const lastCompletedValue = useRef(initialValue);
	const livePixel = useRef(0);
	const dragStartPosition = useRef(0);
	const currentStepIndex = useRef(0);
	const activeSpring = useRef(null);
	const tooltipTimer = useRef(null);
	const isDragging = useRef(false);
	const pan = useRef(new Animated.Value(0)).current;

	// Native view refs for imperative updates during drag
	const tooltipTextRef = useRef(null);
	const labelRefs = useRef([]);

	// Deferred parent emit — coalesces multiple changes into 1 call per frame
	const pendingEmitValue = useRef(null);
	const emitRafId = useRef(null);

	const onValueChangeRef = useRef(onValueChange);
	const onValueChangeCompleteRef = useRef(onValueChangeComplete);
	useEffect(() => {
		onValueChangeRef.current = onValueChange;
	}, [onValueChange]);
	useEffect(() => {
		onValueChangeCompleteRef.current = onValueChangeComplete;
	}, [onValueChangeComplete]);

	// Keep step config fresh inside the stale panResponder closure
	const stepInfoRef = useRef({
		isSwitch,
		isThermostatStepped,
		FAN_STEPS,
		thermoSteps,
		STEP_WIDTH,
	});
	useEffect(() => {
		stepInfoRef.current = { isSwitch, isThermostatStepped, FAN_STEPS, thermoSteps, STEP_WIDTH };
	}, [isSwitch, isThermostatStepped, FAN_STEPS, thermoSteps, STEP_WIDTH]);

	// ── Tooltip helpers ───────────────────────────────────────────────────────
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
			if (emitRafId.current !== null) cancelAnimationFrame(emitRafId.current);
		},
		[],
	);

	// ── Value mapping helpers ─────────────────────────────────────────────────
	const mapFanValueToIndex = (value) => {
		if (value <= 25) return 0;
		if (value <= 50) return 1;
		if (value <= 75) return 2;
		return 3;
	};

	const mapDimmerValueToIndex = (value) => {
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

	// ── Label resolver (used both for render and imperative updates) ──────────
	const labelForValue = useCallback(
		(val) => {
			if (isThermostatStepped) {
				const idx = thermostatValues.indexOf(val);
				return thermostatLabels[idx] ?? "–";
			}
			if (isFanControl) {
				const idx = FAN_CONTROL_CONFIG.indexOf(val);
				return idx !== -1 ? String(idx + 1) : String(val);
			}
			if (isLightDimmer) {
				const idx = DIMMER_STEP_VALUES.indexOf(val);
				return DIMMER_STEP_LABELS[idx] ?? "–";
			}
			return `${val}%`;
		},
		[isThermostatStepped, isFanControl, isLightDimmer, thermostatLabels, thermostatValues],
	);

	// ── Value resolver ────────────────────────────────────────────────────────
	const resolveValue = useCallback(
		(px, anchorIndex = null) => {
			const clamped = Math.max(0, Math.min(SLIDER_WIDTH, px));

			if (isSwitch || isThermostatStepped) {
				const totalSteps = isSwitch ? FAN_STEPS : thermoSteps;
				let index;

				if (anchorIndex !== null) {
					const rawIndex = Math.max(0, Math.min(totalSteps - 1, Math.round(clamped / STEP_WIDTH)));

					if (rawIndex === anchorIndex) {
						index = anchorIndex;
					} else {
						const anchorPx = anchorIndex * STEP_WIDTH;
						const halfStep = STEP_WIDTH / 2;
						const movingForward = rawIndex > anchorIndex;
						const boundary = movingForward
							? anchorPx + halfStep + SNAP_HYSTERESIS
							: anchorPx - halfStep - SNAP_HYSTERESIS;
						const pastBoundary = movingForward ? clamped >= boundary : clamped <= boundary;
						index = pastBoundary ? rawIndex : anchorIndex;
					}
				} else {
					index = Math.max(0, Math.min(totalSteps - 1, Math.round(clamped / STEP_WIDTH)));
				}

				const snapPx = index * STEP_WIDTH;
				let value;
				if (isFanControl) value = FAN_CONTROL_CONFIG[index];
				else if (isLightDimmer) value = DIMMER_STEP_VALUES[index];
				else value = thermostatValues[index];

				return { value, snapPx, index };
			}

			const value = Math.round(minValue + (clamped / SLIDER_WIDTH) * (maxValue - minValue));
			return { value, snapPx: clamped, index: null };
		},
		[
			isSwitch,
			isThermostatStepped,
			isFanControl,
			isLightDimmer,
			STEP_WIDTH,
			minValue,
			maxValue,
			thermostatValues,
			FAN_STEPS,
			thermoSteps,
		],
	);

	const resolveValueRef = useRef(resolveValue);
	useEffect(() => {
		resolveValueRef.current = resolveValue;
	}, [resolveValue]);

	const labelForValueRef = useRef(labelForValue);
	useEffect(() => {
		labelForValueRef.current = labelForValue;
	}, [labelForValue]);

	// ── Imperative updates (zero React re-render during drag) ─────────────────
	const setTooltipTextImperative = useCallback((value) => {
		const node = tooltipTextRef.current;
		if (!node) return;
		try {
			node.setNativeProps({ text: labelForValueRef.current(value) });
		} catch (e) {
			// Some RN versions/components don't accept text via setNativeProps;
			// silently fall back — release will trigger a normal render anyway.
		}
	}, []);

	const setTickHighlightImperative = useCallback(
		(activeIdx) => {
			const refs = labelRefs.current;
			for (let i = 0; i < refs.length; i++) {
				const ref = refs[i];
				if (!ref) continue;
				const isActive = i === activeIdx;
				try {
					ref.setNativeProps({
						style: {
							color: isActive ? primaryColor : INACTIVE_COLOR,
							fontSize: isActive ? 12 : 11,
							fontWeight: isActive ? "700" : "400",
						},
					});
				} catch (e) {
					// fall back to release-time render
				}
			}
		},
		[primaryColor],
	);

	// ── Deferred parent emit (1 call per frame max) ──────────────────────────
	const scheduleEmit = useCallback((value) => {
		pendingEmitValue.current = value;
		if (emitRafId.current !== null) return;
		emitRafId.current = requestAnimationFrame(() => {
			emitRafId.current = null;
			const v = pendingEmitValue.current;
			pendingEmitValue.current = null;
			if (v !== null && v !== undefined) {
				onValueChangeRef.current?.(v);
			}
		});
	}, []);

	// ── Spring snap ───────────────────────────────────────────────────────────
	const snapTo = useCallback(
		(snapPx) => {
			if (activeSpring.current) {
				activeSpring.current.stop();
				activeSpring.current = null;
			}
			activeSpring.current = Animated.spring(pan, {
				toValue: snapPx,
				speed: 50,
				bounciness: 0,
				useNativeDriver: false,
			});
			activeSpring.current.start(() => {
				activeSpring.current = null;
			});
		},
		[pan],
	);

	// ── Sync slider to initialValue ───────────────────────────────────────────
	const updateSliderFromInitialValue = useCallback(() => {
		let value, snapPx, index;

		if (isFanControl) {
			index = mapFanValueToIndex(initialValue);
			value = FAN_CONTROL_CONFIG[index];
			snapPx = index * STEP_WIDTH;
		} else if (isLightDimmer) {
			index = mapDimmerValueToIndex(initialValue);
			value = DIMMER_STEP_VALUES[index];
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
		livePixel.current = snapPx;
		if (index !== null) currentStepIndex.current = index;
		setSliderValue(value);
		previousValue.current = value;
		lastCompletedValue.current = value;
	}, [
		initialValue,
		conrtolType,
		isFanControl,
		isLightDimmer,
		isThermostatStepped,
		mapThermoValueToIndex,
		STEP_WIDTH,
		thermostatValues,
		minValue,
		maxValue,
	]);

	useEffect(() => {
		// Don't fight an active drag with prop updates
		if (isDragging.current) return;
		updateSliderFromInitialValue();
	}, [updateSliderFromInitialValue, connectivity]);

	// ── Track tap ─────────────────────────────────────────────────────────────
	const handleTrackTap = useCallback(
		(event) => {
			if (!connectivity) return;
			const tapX = Math.max(0, Math.min(SLIDER_WIDTH, event.nativeEvent.locationX));
			const { value, snapPx, index } = resolveValue(tapX, null);
			setSliderValue(value);
			previousValue.current = value;
			livePixel.current = snapPx;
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

					isDragging.current = true;
					dragStartPosition.current = livePixel.current;

					const {
						isSwitch: sw,
						isThermostatStepped: thermo,
						FAN_STEPS: fs,
						thermoSteps: ts,
						STEP_WIDTH: spw,
					} = stepInfoRef.current;
					if (sw || thermo) {
						const totalSteps = sw ? fs : ts;
						const liveIndex = Math.max(
							0,
							Math.min(totalSteps - 1, Math.round(livePixel.current / spw)),
						);
						currentStepIndex.current = liveIndex;
					}

					if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
					setTooltipVisible(true);
				},

				onPanResponderMove: (_, { dx }) => {
					if (!connectivity) return;
					const absPx = Math.max(0, Math.min(SLIDER_WIDTH, dragStartPosition.current + dx));
					pan.setValue(absPx);
					livePixel.current = absPx;

					const anchor = isThermostatStepped ? null : currentStepIndex.current;
					const { value, index } = resolveValueRef.current(absPx, anchor);

					if (value !== previousValue.current) {
						previousValue.current = value;
						if (index !== null) currentStepIndex.current = index;

						// ── Zero React re-render ──────────────────────────────────
						// Update tooltip text and tick label colors imperatively.
						// React state (sliderValue) does NOT change during drag.
						setTooltipTextImperative(value);
						if (index !== null) setTickHighlightImperative(index);

						// Parent callback is deferred to next frame so heavy parent
						// work can't block this move event. Coalesced to 1/frame.
						scheduleEmit(value);
					}
				},

				onPanResponderRelease: (_, { dx }) => {
					if (!connectivity) return;
					isDragging.current = false;
					const absPx = Math.max(0, Math.min(SLIDER_WIDTH, dragStartPosition.current + dx));
					const { value, snapPx, index } = resolveValueRef.current(absPx, null);
					livePixel.current = snapPx;
					if (index !== null) currentStepIndex.current = index;
					previousValue.current = value;

					// Cancel any pending emit and fire the final value now
					if (emitRafId.current !== null) {
						cancelAnimationFrame(emitRafId.current);
						emitRafId.current = null;
						pendingEmitValue.current = null;
					}

					// Single React render with the final value — re-syncs the JSX
					// with whatever was changed imperatively during drag.
					setSliderValue(value);
					onValueChangeRef.current?.(value);

					if (value !== lastCompletedValue.current) {
						lastCompletedValue.current = value;
						onValueChangeCompleteRef.current?.(value);
					}
					snapTo(snapPx);
					tooltipTimer.current = setTimeout(() => setTooltipVisible(false), 1500);
				},

				onPanResponderTerminate: (_, { dx }) => {
					if (!connectivity) return;
					isDragging.current = false;
					const absPx = Math.max(0, Math.min(SLIDER_WIDTH, dragStartPosition.current + (dx ?? 0)));
					const { value, snapPx, index } = resolveValueRef.current(absPx, null);
					livePixel.current = snapPx;
					if (index !== null) currentStepIndex.current = index;
					previousValue.current = value;

					if (emitRafId.current !== null) {
						cancelAnimationFrame(emitRafId.current);
						emitRafId.current = null;
						pendingEmitValue.current = null;
					}
					setSliderValue(value);

					snapTo(snapPx);
					tooltipTimer.current = setTimeout(() => setTooltipVisible(false), 1500);
				},
			}),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[connectivity, snapTo, setTooltipTextImperative, setTickHighlightImperative, scheduleEmit],
	);

	// ── Render-time tooltip label (used between drags only) ──────────────────
	const tooltipText = labelForValue(sliderValue);

	// ── Tick labels ───────────────────────────────────────────────────────────
	const tickLabels = useMemo(() => {
		if (isThermostatStepped) return thermostatLabels;
		if (isFanControl) return ["1", "2", "3", "4"];
		if (isLightDimmer) return DIMMER_STEP_LABELS;
		return [];
	}, [isThermostatStepped, isFanControl, isLightDimmer, thermostatLabels]);

	const activeTickIndex = useMemo(() => {
		if (isThermostatStepped) {
			const i = thermostatValues.indexOf(sliderValue);
			return i === -1 ? 0 : i;
		}
		if (isFanControl) return mapFanValueToIndex(sliderValue);
		if (isLightDimmer) return mapDimmerValueToIndex(sliderValue);
		return -1;
	}, [sliderValue, isThermostatStepped, isFanControl, isLightDimmer, thermostatValues]);

	const showSteppedTicks = isSwitch || isThermostatStepped;
	const tickConfig = isThermostatStepped ? thermostatValues : FAN_CONTROL_CONFIG;
	const lastTickIndex = tickConfig.length - 1;
	const TRACK_HEIGHT = isTablet ? 20 : 18;
	const THUMB_RADIUS = 15;
	const CONTAINER_HEIGHT = TRACK_HEIGHT + THUMB_RADIUS + LABEL_HEIGHT;

	// ── Render ────────────────────────────────────────────────────────────────
	return (
		<View
			{...elementProps("dimmerSlider_Container")}
			style={[styles.container, !connectivity && styles.disabledContainer]}
		>
			<View style={[styles.sliderContainer, { height: CONTAINER_HEIGHT }]}>
				{/* Track */}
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

				{/* Thumb */}
				<Animated.View
					{...panResponder.panHandlers}
					renderToHardwareTextureAndroid
					shouldRasterizeIOS
					style={[
						styles.thumb,
						{ transform: [{ translateX: pan }], top: 0 },
						!connectivity && styles.disabledThumb,
					]}
				>
					{showToolTip && tooltipVisible && (
						<View
							style={styles.tooltip}
							renderToHardwareTextureAndroid
							shouldRasterizeIOS
							pointerEvents="none"
						>
							<Text ref={tooltipTextRef} style={styles.tooltipText}>
								{tooltipText}
							</Text>
						</View>
					)}
					<View style={styles.thumbInner} />
				</Animated.View>

				{/* Step labels */}
				{showSteppedTicks && tickLabels.length > 0 && (
					<View style={[styles.labelsRow, { top: THUMB_RADIUS * 2 + 4 }]}>
						{tickLabels.map((label, i) => {
							const isActive = i === activeTickIndex;
							let textAlign = "center";
							if (i === 0) textAlign = "left";
							if (i === lastTickIndex) textAlign = "right";
							let left = i * STEP_WIDTH - 24;
							if (i === 0) left = 0;
							if (i === lastTickIndex) left = SLIDER_WIDTH - 48;

							return (
								<Text
									ref={(r) => {
										labelRefs.current[i] = r;
									}}
									key={i}
									style={[
										styles.tickLabel,
										{
											position: "absolute",
											left,
											width: 48,
											textAlign,
											color: isActive ? primaryColor : INACTIVE_COLOR,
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

export default memo(DimmerSlider);

const styles = StyleSheet.create({
	container: {
		alignItems: "center",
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
