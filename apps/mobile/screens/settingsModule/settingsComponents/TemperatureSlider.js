import React, { useState, useEffect, useRef } from "react";
import { View, Text, Dimensions } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
	useSharedValue,
	useAnimatedStyle,
	runOnJS,
	withTiming,
} from "react-native-reanimated";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR } from "../../../config/theme";
import {
	LOW_TEMP_MAX as DEFAULT_LOW_TEMP_MAX,
	LOW_TEMP_MIN as DEFAULT_LOW_TEMP_MIN,
} from "@packages/shared";

// ─── Constants ────────────────────────────────────────────────────────────────
const SCREEN_WIDTH = Dimensions.get("window").width;

// Default/fallback width, used only when no `width` prop is supplied.
export const TEMP_SLIDER_WIDTH = SCREEN_WIDTH - 80;

// ─── TemperatureSlider ────────────────────────────────────────────────────────

/**
 * @param {object} props
 * @param {number}   [props.initialValue=24]   - Starting temperature in °C (TEMP_MIN–TEMP_MAX).
 * @param {function} [props.onValueChange]     - Called with the new integer °C value whenever it changes.
 * @param {object}   props.theme               - App theme object (colors.primaryBrand, colors.text, etc.).
 * @param {function} props.rfFromPx            - Responsive font-size helper.
 * @param {function} props.hpFromPx            - Responsive height helper.
 * @param {boolean}  [props.isTablet=false]    - Tablet layout flag.
 * @param {boolean}  [props.disabled=false]    - When true, dims the slider and disables interaction.
 * @param {number}   [props.width]             - Track width in px. Falls back to TEMP_SLIDER_WIDTH
 *                                                (screen-based) when not provided.
 * @param {{MIN?: number, MAX?: number}} [props.range] - Overrides the default LOW_TEMP_MIN/MAX bounds.
 */
const TemperatureSlider = ({
	initialValue = 24,
	onValueChange,
	theme,
	rfFromPx,
	hpFromPx,
	isTablet = false,
	disabled = false,
	width,
	range,
}) => {
	// Resolved bounds — prop wins, falls back to the shared defaults.
	// Named distinctly from the imports so there's no self-reference/TDZ risk.
	const minTemp = range?.MIN ?? DEFAULT_LOW_TEMP_MIN;
	const maxTemp = range?.MAX ?? DEFAULT_LOW_TEMP_MAX;

	// Resolved track width — prop wins, falls back to the screen-based default.
	const trackWidth = width && width > 0 ? width : TEMP_SLIDER_WIDTH;

	// Thumb position in pixels, 0..trackWidth. Lives entirely on the UI thread.
	const position = useSharedValue(
		((initialValue - minTemp) / (maxTemp - minTemp)) * trackWidth,
	);
	const startX = useSharedValue(0);

	const [currentTemp, setCurrentTemp] = useState(initialValue);
	const lastEmittedTemp = useRef(initialValue);

	// External value changes (toggle flip, initial load) OR the track width /
	// range changing both need to re-sync the thumb's pixel position —
	// otherwise the thumb stays at a position computed against stale bounds.
	useEffect(() => {
		const pos = ((initialValue - minTemp) / (maxTemp - minTemp)) * trackWidth;
		const clamped = Math.max(0, Math.min(trackWidth, pos));
		position.value = withTiming(clamped, { duration: 150 });
		setCurrentTemp(initialValue);
		lastEmittedTemp.current = initialValue;
	}, [initialValue, trackWidth, minTemp, maxTemp]);

	// Runs on JS thread — called via runOnJS from the worklet below, throttled
	// to only fire when the rounded temperature actually changes.
	const commitTemp = (temp) => {
		if (temp !== lastEmittedTemp.current) {
			lastEmittedTemp.current = temp;
			setCurrentTemp(temp);
			onValueChange?.(temp);
		}
	};

	// Recreated each render, so the worklet always closes over the current
	// trackWidth/minTemp/maxTemp — no stale-bounds bug if the row resizes or
	// a different range prop comes in.
	const panGesture = Gesture.Pan()
		.enabled(!disabled)
		.minDistance(2) // keeps tap-vs-drag feeling natural while still claiming the touch early
		.hitSlop({ top: 16, bottom: 16, left: 16, right: 16 })
		.shouldCancelWhenOutside(false)
		.onStart(() => {
			"worklet";
			startX.value = position.value;
		})
		.onUpdate((e) => {
			"worklet";
			const pos = Math.max(0, Math.min(trackWidth, startX.value + e.translationX));
			position.value = pos; // UI-thread only, no bridge hop — this is what kills the jank
			const temp = Math.round(minTemp + (pos / trackWidth) * (maxTemp - minTemp));
			runOnJS(commitTemp)(temp);
		})
		.onEnd(() => {
			"worklet";
			const temp = Math.round(minTemp + (position.value / trackWidth) * (maxTemp - minTemp));
			runOnJS(commitTemp)(temp);
		});

	const thumbStyle = useAnimatedStyle(() => ({
		transform: [{ translateX: position.value }],
	}));

	const filledStyle = useAnimatedStyle(() => ({
		width: position.value,
	}));

	const primaryColor = theme?.colors?.primaryBrand ?? "#C9A876";

	return (
		<View style={{ opacity: disabled ? 0.45 : 1, paddingHorizontal: 4 }}>
			{/* Label row */}
			<View
				style={{
					flexDirection: "row",
					justifyContent: "space-between",
					alignItems: "center",
					marginBottom: hpFromPx(10),
				}}
			>
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 18 : 14),
						fontFamily: FONT_FAMILY_BOLD,
						color: theme?.colors?.text ?? "#323232",
					}}
				>
					Temperature
				</Text>
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 28 : 22),
						fontFamily: FONT_FAMILY_BOLD,
						color: primaryColor,
					}}
				>
					{currentTemp}°C
				</Text>
			</View>

			{/* Track + Thumb */}
			<View style={{ height: 30, justifyContent: "center", width: trackWidth }}>
				{/* Background track */}
				<View
					style={{
						width: trackWidth,
						height: 6,
						borderRadius: 3,
						backgroundColor: "#E5E7EB",
						overflow: "hidden",
					}}
				>
					{/* Filled portion */}
					<Animated.View
						style={[
							{
								height: 6,
								borderRadius: 3,
								backgroundColor: primaryColor,
							},
							filledStyle,
						]}
					/>
				</View>

				{/* Thumb */}
				<GestureDetector gesture={panGesture}>
					<Animated.View
						style={[
							{
								position: "absolute",
								width: 28,
								height: 28,
								borderRadius: 14,
								backgroundColor: "#FFF",
								left: -14,
								top: 1,
								elevation: 4,
								shadowColor: "#000",
								shadowOffset: { width: 0, height: 2 },
								shadowOpacity: 0.15,
								shadowRadius: 4,
								justifyContent: "center",
								alignItems: "center",
							},
							thumbStyle,
						]}
					>
						<View
							style={{
								width: 18,
								height: 18,
								borderRadius: 9,
								backgroundColor: primaryColor,
							}}
						/>
					</Animated.View>
				</GestureDetector>
			</View>

			{/* Range labels */}
			<View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 6 }}>
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 13 : 11),
						color: theme?.colors?.textSecondary ?? "#797979",
						fontFamily: FONT_FAMILY_REGULAR,
					}}
				>
					{minTemp}°C
				</Text>
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 13 : 11),
						color: theme?.colors?.textSecondary ?? "#797979",
						fontFamily: FONT_FAMILY_REGULAR,
					}}
				>
					{maxTemp}°C
				</Text>
			</View>
		</View>
	);
};

export default TemperatureSlider;
