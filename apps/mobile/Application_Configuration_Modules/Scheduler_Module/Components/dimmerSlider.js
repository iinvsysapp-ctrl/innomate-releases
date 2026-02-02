import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { View, Text, StyleSheet, PanResponder, Animated, Dimensions } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import {
	DEFAULT_LIGHT_DIMMER,
	FAN_CONTROL,
	FAN_CONTROL_CONFIG,
	LIGHT_DIMMER,
} from "../../../constants";

const { width } = Dimensions.get("window");
const SLIDER_WIDTH = width - 80; // Padding on sides

const DimmerSlider = ({
	connectivity = false,
	conrtolType = FAN_CONTROL,
	minValue = 0,
	maxValue = 100,
	initialValue = DEFAULT_LIGHT_DIMMER,
	onValueChange,
	onValueChangeComplete,
	labels = [""],
	showTicks = true,
	showToolTip = true,
}) => {
	const [sliderValue, setSliderValue] = useState(initialValue);
	const previousValue = useRef(initialValue);
	const lastCompletedValue = useRef(initialValue);
	const pan = useRef(
		new Animated.Value(((initialValue - minValue) / (maxValue - minValue)) * SLIDER_WIDTH),
	).current;

	const mapFanValueToStep = (value) => {
		const index = FAN_CONTROL_CONFIG.indexOf(value);
		if (index === -1) return 0; // fallback
		return index * 25; // 0,25,50,75,100
	};
	const updateSliderFromInitialValue = useCallback(() => {
		let adjustedValue = initialValue;

		if (conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER) {
			// Convert actual fan value (40,55,70,85) → step (25,50,75,100)
			adjustedValue = mapFanValueToStep(initialValue);
		}

		adjustedValue = Math.max(minValue, Math.min(maxValue, adjustedValue));

		const newPosition = ((adjustedValue - minValue) / (maxValue - minValue)) * SLIDER_WIDTH;

		pan.setValue(newPosition);
		setSliderValue(adjustedValue);
		previousValue.current = adjustedValue;
		lastCompletedValue.current = adjustedValue;
	}, [initialValue, conrtolType, minValue, maxValue, pan, connectivity]);

	useEffect(() => {
		updateSliderFromInitialValue();
	}, [updateSliderFromInitialValue, connectivity]);

	// Only show ticks if control type is FAN_CONTROL
	const shouldShowTicks =
		(conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER) && showTicks;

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

				onPanResponderMove: Animated.event([null, { dx: pan }], {
					useNativeDriver: false,
					listener: (_, gestureState) => {
						if (!connectivity) return;

						let currentPosition = pan._offset + gestureState.dx;
						let clampedPosition = Math.max(0, Math.min(SLIDER_WIDTH, currentPosition));
						const percentage = clampedPosition / SLIDER_WIDTH;

						let calculatedValue = Math.round(minValue + percentage * (maxValue - minValue));

						if (conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER) {
							const step = 25;
							calculatedValue = Math.round(calculatedValue / step) * step;
							calculatedValue = Math.max(minValue, Math.min(maxValue, calculatedValue));
						}

						setSliderValue(calculatedValue);

						if (calculatedValue !== previousValue.current) {
							previousValue.current = calculatedValue;

							if (onValueChange) {
								if (conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER) {
									onValueChange(FAN_CONTROL_CONFIG[calculatedValue / 25]);
								} else {
									onValueChange(calculatedValue);
								}
							}
						}
					},
				}),

				onPanResponderRelease: () => {
					if (!connectivity) return;

					pan.flattenOffset();

					let finalValue = Math.max(0, Math.min(SLIDER_WIDTH, pan._value));
					const percentage = finalValue / SLIDER_WIDTH;

					let calculatedValue = Math.round(minValue + percentage * (maxValue - minValue));

					if (conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER) {
						const step = 25;
						calculatedValue = Math.round(calculatedValue / step) * step;
						calculatedValue = Math.max(minValue, Math.min(maxValue, calculatedValue));

						const snappedPercentage = (calculatedValue - minValue) / (maxValue - minValue);
						finalValue = snappedPercentage * SLIDER_WIDTH;
					}

					setSliderValue(calculatedValue);
					previousValue.current = calculatedValue;

					if (calculatedValue !== lastCompletedValue.current) {
						lastCompletedValue.current = calculatedValue;

						if (onValueChangeComplete) {
							if (conrtolType === FAN_CONTROL || conrtolType === LIGHT_DIMMER) {
								onValueChangeComplete(FAN_CONTROL_CONFIG[calculatedValue / 25]);
							} else {
								onValueChangeComplete(calculatedValue);
							}
						}
					}

					Animated.spring(pan, {
						toValue: finalValue,
						useNativeDriver: false,
						tension: 100,
						friction: 10,
					}).start();
				},
			}),
		[connectivity, conrtolType, minValue, maxValue, onValueChange, onValueChangeComplete],
	);

	// Calculate tick positions
	const tickPositions = [0, 0.25, 0.5, 0.75, 1];
	const labelPositions = [
		{ position: 0, label: labels[0] },
		{ position: 0.5, label: labels[1] },
		{ position: 1, label: labels[2] },
	];

	return (
		<View style={[styles.container, !connectivity && styles.disabledContainer]}>
			{/* Labels */}
			{/* <View style={styles.labelsContainer}>
				{labelPositions.map((item, index) => (
					<Text
						key={index}
						style={[
							styles.label,
							{
								position: "absolute",
								left: item.position * SLIDER_WIDTH - 30,
							},
							!connectivity && styles.disabledText,
						]}
					>
						{item.label}
					</Text>
				))}
			</View> */}

			{/* Slider Track */}
			<View style={styles.sliderContainer}>
				<LinearGradient
					colors={
						!connectivity ? ["#D3D3D3", "#A8A8A8", "#808080"] : ["#E8E0D5", "#D4B896", "#C9A876"]
					}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={[styles.track, { height: !showToolTip ? 10 : 30 }]}
				>
					{/* Tick marks - only show for FAN_CONTROL */}
					{shouldShowTicks &&
						tickPositions.map((position, index) => (
							<>
								{(index == 1 || index == 2 || index == 3) && (
									<View
										key={index}
										style={[
											styles.tick,
											{
												left: position * SLIDER_WIDTH,
												height: index === 2 ? 16 : 16,
											},
										]}
									/>
								)}
							</>
						))}
				</LinearGradient>

				{/* Thumb */}
				<Animated.View
					{...panResponder.panHandlers}
					style={[
						styles.thumb,
						{
							transform: [{ translateX: pan }],
						},
						!connectivity && styles.disabledThumb,
					]}
				>
					{/* Tooltip */}
					{showToolTip && (
						<>
							{conrtolType == FAN_CONTROL || conrtolType === LIGHT_DIMMER ? (
								<View style={[styles.tooltip, { elevation: connectivity ? 3 : 0 }]}>
									<Text style={styles.tooltipText}>
										{sliderValue == 0
											? "Very Low"
											: sliderValue == 25
											? "Low"
											: sliderValue == 50
											? "Medium"
											: sliderValue == 75
											? "High"
											: "Very High"}
									</Text>
								</View>
							) : (
								<View style={[styles.tooltip, { elevation: connectivity ? 3 : 0 }]}>
									<Text style={styles.tooltipText}>{sliderValue}%</Text>
								</View>
							)}
						</>
					)}
					<View style={[styles.thumbInner, !connectivity && styles.disabledThumbInner]} />
				</Animated.View>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		alignItems: "center",
		paddingVertical: 5,
		// paddingHorizontal: 40,
	},
	disabledContainer: {
		opacity: 0.5,
	},
	labelsContainer: {
		width: SLIDER_WIDTH,
		height: 30,
		marginBottom: 10,
		position: "relative",
	},
	label: {
		fontSize: 14,
		color: "#666",
		fontWeight: "500",
		width: 60,
		textAlign: "center",
	},
	disabledText: {
		color: "#999",
	},
	sliderContainer: {
		height: 10,
		justifyContent: "center",
		position: "relative",
	},
	track: {
		height: 30,
		width: SLIDER_WIDTH,
		borderRadius: 20,
		position: "relative",
		overflow: "visible",
	},
	tick: {
		position: "absolute",
		width: 2,
		backgroundColor: "rgba(255, 255, 255, 0.5)",
		top: "50%",
		transform: [{ translateY: -8 }],
	},
	thumb: {
		position: "absolute",
		width: 30,
		height: 30,
		borderRadius: 30 / 2,
		backgroundColor: "white",
		justifyContent: "center",
		alignItems: "center",
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.25,
		shadowRadius: 3.84,
		elevation: 5,
		left: -15,
	},
	disabledThumb: {
		backgroundColor: "#FBFBFB",
		elevation: 2,
	},
	thumbInner: {
		width: 20,
		height: 20,
		borderRadius: 20 / 2,
		backgroundColor: "#F5F5F5",
	},
	disabledThumbInner: {
		backgroundColor: "#FBFBFB",
	},
	tooltip: {
		position: "absolute",
		top: -45,
		backgroundColor: "white",
		paddingHorizontal: 8,
		alignItems: "center",
		justifyContent: "center",
		width: 80,
		paddingVertical: 6,
		borderRadius: 8,
		shadowColor: "#000",
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.15,
		shadowRadius: 4,
		elevation: 3,
	},
	tooltipText: {
		fontSize: 14,
		fontWeight: "600",
		color: "#333",
	},
});

export default DimmerSlider;
