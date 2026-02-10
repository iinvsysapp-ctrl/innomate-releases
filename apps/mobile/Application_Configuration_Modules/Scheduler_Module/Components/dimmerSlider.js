import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { View, Text, StyleSheet, PanResponder, Animated, Dimensions } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { DEFAULT_LIGHT_DIMMER, FAN_CONTROL, FAN_CONTROL_CONFIG } from "../../../constants";
import { FONT_FAMILY_REGULAR } from "../../common_constants";

const { width } = Dimensions.get("window");
const SLIDER_WIDTH = width - 80;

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
	const FAN_STEPS = FAN_CONTROL_CONFIG.length;
	const STEP_WIDTH = SLIDER_WIDTH / (FAN_STEPS - 1);

	const [sliderValue, setSliderValue] = useState(initialValue);

	const previousValue = useRef(initialValue);
	const lastCompletedValue = useRef(initialValue);

	const pan = useRef(new Animated.Value(0)).current;

	const mapFanValueToIndex = (value) => {
		if (value <= 25) return 0;
		if (value <= 50) return 1;
		if (value <= 75) return 2;
		return 3;
	};

	// const updateSliderFromInitialValue = useCallback(() => {
	// 	if (conrtolType === FAN_CONTROL) {
	// 		const index = mapFanValueToIndex(initialValue);
	// 		pan.setValue(index * STEP_WIDTH);
	// 		setSliderValue(FAN_CONTROL_CONFIG[index]);
	// 	} else {
	// 		const position = ((initialValue - minValue) / (maxValue - minValue)) * SLIDER_WIDTH;
	// 		pan.setValue(position);
	// 		setSliderValue(initialValue);
	// 	}

	// 	previousValue.current = initialValue;
	// 	lastCompletedValue.current = initialValue;
	// }, [initialValue, conrtolType]);

	const updateSliderFromInitialValue = useCallback(() => {
		if (conrtolType === FAN_CONTROL) {
			const index = mapFanValueToIndex(initialValue);
			const fanValue = FAN_CONTROL_CONFIG[index];

			pan.setValue(index * STEP_WIDTH);
			setSliderValue(fanValue);

			previousValue.current = fanValue;
			lastCompletedValue.current = fanValue;
		} else {
			const position = ((initialValue - minValue) / (maxValue - minValue)) * SLIDER_WIDTH;

			pan.setValue(position);
			setSliderValue(initialValue);

			previousValue.current = initialValue;
			lastCompletedValue.current = initialValue;
		}
	}, [initialValue, conrtolType, initialValue]);

	useEffect(() => {
		updateSliderFromInitialValue();
	}, [updateSliderFromInitialValue, connectivity]);

	const panResponder = useMemo(
		() =>
			PanResponder.create({
				onStartShouldSetPanResponder: () => connectivity,
				onMoveShouldSetPanResponder: () => connectivity,

				onPanResponderGrant: () => {
					if (!connectivity) return;
					pan.setOffset(pan._value);
					pan.setValue(0);
				},

				onPanResponderMove: (_, gestureState) => {
					if (!connectivity) return;

					pan.setValue(gestureState.dx);

					let currentPosition = pan._offset + gestureState.dx;
					currentPosition = Math.max(0, Math.min(SLIDER_WIDTH, currentPosition));

					if (conrtolType === FAN_CONTROL) {
						const index = Math.round(currentPosition / STEP_WIDTH);
						const finalIndex = Math.max(0, Math.min(FAN_STEPS - 1, index));
						const value = FAN_CONTROL_CONFIG[finalIndex];

						if (value !== previousValue.current) {
							previousValue.current = value;
							setSliderValue(value);
							onValueChange?.(value);
						}
						return;
					}

					// LIGHT DIMMER
					const percentage = currentPosition / SLIDER_WIDTH;
					const value = Math.round(minValue + percentage * (maxValue - minValue));

					if (value !== previousValue.current) {
						previousValue.current = value;
						setSliderValue(value);
						onValueChange?.(value);
					}
				},

				onPanResponderRelease: () => {
					if (!connectivity) return;

					pan.flattenOffset();

					// FAN SNAP
					if (conrtolType === FAN_CONTROL) {
						const index = Math.round(pan._value / STEP_WIDTH);
						const finalIndex = Math.max(0, Math.min(FAN_STEPS - 1, index));
						const value = FAN_CONTROL_CONFIG[finalIndex];
						const finalPosition = finalIndex * STEP_WIDTH;

						setSliderValue(value);

						if (value !== lastCompletedValue.current) {
							lastCompletedValue.current = value;
							onValueChangeComplete?.(value);
						}

						Animated.spring(pan, {
							toValue: finalPosition,
							useNativeDriver: false,
						}).start();
						return;
					}

					// LIGHT DIMMER RELEASE
					let finalPosition = Math.max(0, Math.min(SLIDER_WIDTH, pan._value));
					const percentage = finalPosition / SLIDER_WIDTH;
					const value = Math.round(minValue + percentage * (maxValue - minValue));

					setSliderValue(value);

					if (value !== lastCompletedValue.current) {
						lastCompletedValue.current = value;
						onValueChangeComplete?.(value);
					}

					Animated.spring(pan, {
						toValue: finalPosition,
						useNativeDriver: false,
					}).start();
				},
			}),
		[connectivity, conrtolType],
	);

	return (
		<View style={[styles.container, !connectivity && styles.disabledContainer]}>
			<View style={styles.sliderContainer}>
				<LinearGradient
					colors={
						!connectivity ? ["#D3D3D3", "#A8A8A8", "#808080"] : ["#E8E0D5", "#D4B896", "#C9A876"]
					}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={[styles.track, { height: showToolTip ? 30 : 10 }]}
				>
					{conrtolType === FAN_CONTROL &&
						showTicks &&
						FAN_CONTROL_CONFIG.map((_, i) => (
							<View
								key={i}
								style={[
									styles.tick,
									{
										left: i * STEP_WIDTH,
										height: i == 0 || i == 3 ? 0 : showToolTip ? 16 : 10,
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
					{showToolTip && (
						<View style={styles.tooltip}>
							<Text style={styles.tooltipText}>
								{conrtolType === FAN_CONTROL
									? sliderValue === 25
										? "Low"
										: sliderValue === 50
											? "Medium"
											: sliderValue === 75
												? "High"
												: "Very High"
									: `${sliderValue}%`}
							</Text>
						</View>
					)}
					<View style={styles.thumbInner} />
				</Animated.View>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: { alignItems: "center", paddingVertical: 5 },
	disabledContainer: { opacity: 0.5 },
	sliderContainer: { height: 30, justifyContent: "center" },
	track: {
		width: SLIDER_WIDTH,
		borderRadius: 20,
	},
	tick: {
		position: "absolute",
		width: 2,
		height: 16,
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
		elevation: 0,
	},
	tooltipText: {
		fontSize: 14,
		fontWeight: "600",
		color: "#333",
		fontFamily: FONT_FAMILY_REGULAR,
	},
});

export default DimmerSlider;
