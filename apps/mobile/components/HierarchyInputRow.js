import React, { useEffect, useRef, useState, useCallback } from "react";
import { View, Animated, Text, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import HierarchyInputItem from "./hierarchyScreen/HierarchyInputComponent";
import { FONT_FAMILY_REGULAR } from "../config/theme";
import { WarningIcon } from "@packages/shared";

// ─── Shake animation helper ───────────────────────────────────────────────────
function useShakeAnim() {
	const shakeX = useRef(new Animated.Value(0)).current;

	const shake = useCallback(() => {
		shakeX.setValue(0);
		Animated.sequence([
			Animated.timing(shakeX, { toValue: -6, duration: 60, useNativeDriver: true }),
			Animated.timing(shakeX, { toValue: 6, duration: 60, useNativeDriver: true }),
			Animated.timing(shakeX, { toValue: -4, duration: 50, useNativeDriver: true }),
			Animated.timing(shakeX, { toValue: 4, duration: 50, useNativeDriver: true }),
			Animated.timing(shakeX, { toValue: 0, duration: 40, useNativeDriver: true }),
		]).start();
	}, [shakeX]);

	return { shakeX, shake };
}

// ─── Main ─────────────────────────────────────────────────────────────────────
const HierarchyInputRow = ({
	index,
	val,
	ds,
	CONNECTOR_WIDTH = 40,
	inputRefs,
	handleTextChange,
	app_theme,
	handleRemove,
	removingIndex,
	isLast,
	rowId,
	errorMessage,
	hasError,
}) => {
	const [isVisible, setIsVisible] = useState(true);
	const [isFocused, setIsFocused] = useState(false);
	const [showTooltip, setShowTooltip] = useState(false);

	const removalAnim = useRef(new Animated.Value(0)).current;
	const connectorOpacity = useRef(new Animated.Value(1)).current;
	const tooltipTimer = useRef(null);

	const { shakeX, shake } = useShakeAnim();

	const errorColor = app_theme?.colors?.red ?? "#E05252";
	const errorBg = app_theme?.mode === "dark" ? "rgba(224,82,82,0.13)" : "rgba(252,235,235,1)";

	const connectorColor = isFocused
		? app_theme?.colors?.primaryBrand ?? "#C9A35F"
		: app_theme?.colors?.divider1 ?? "#D0CBC1";

	// ── Entry animation ────────────────────────────────────────────────────
	useEffect(() => {
		removalAnim.setValue(0);
		Animated.timing(removalAnim, {
			toValue: 1,
			duration: 300,
			useNativeDriver: true,
		}).start();
	}, []);

	// ── Removal animation ──────────────────────────────────────────────────
	useEffect(() => {
		if (removingIndex !== null && index >= removingIndex) {
			Animated.parallel([
				Animated.timing(removalAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
				Animated.timing(connectorOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
			]).start(() => setIsVisible(false));
		}
	}, [removingIndex]);

	// ── hasError → shake card + show tooltip ──────────────────────────────
	// Fires for both invalid-char errors AND duplicate name errors.
	useEffect(() => {
		if (tooltipTimer.current) clearTimeout(tooltipTimer.current);

		if (hasError) {
			shake();
			setShowTooltip(true);
			tooltipTimer.current = setTimeout(() => setShowTooltip(false), 2500);
		} else {
			setShowTooltip(false);
		}

		return () => {
			if (tooltipTimer.current) clearTimeout(tooltipTimer.current);
		};
	}, [hasError]);

	if (!isVisible) return null;

	const scale = removalAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] });
	const translateY = removalAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });

	const rowPaddingTop = index > 0 ? 16 : 0;
	const tooltipLeftOff = index * CONNECTOR_WIDTH + 20;

	return (
		<View style={{ overflow: "visible" }}>
			{/* SVG connector */}
			{index > 0 && (
				<Animated.View
					style={{
						position: "absolute",
						left: (index - 1) * CONNECTOR_WIDTH + CONNECTOR_WIDTH / 2 + 10,
						top: 0,
						height: ds.svgH + 10,
						width: CONNECTOR_WIDTH,
						opacity: connectorOpacity,
						zIndex: -1,
					}}
				>
					<Svg width={CONNECTOR_WIDTH} height={ds.svgH + 10} style={{ overflow: "visible" }}>
						<Path d={ds.svgPath} stroke={connectorColor} strokeWidth={2} fill="none" />
					</Svg>
				</Animated.View>
			)}

			{/* Row wrapper */}
			<Animated.View
				style={{
					opacity: removalAnim,
					transform: [{ translateY }, { scale }],
					paddingTop: rowPaddingTop,
					paddingLeft: index * CONNECTOR_WIDTH,
				}}
			>
				{/* Card — shake applied here only */}
				<Animated.View style={{ transform: [{ translateX: shakeX }] }}>
					<HierarchyInputItem
						index={index}
						value={val.value}
						inputRef={(ref) => (inputRefs.current[index] = ref)}
						onChangeText={(text) => handleTextChange(text, index)}
						app_theme={app_theme}
						placeholder={`Level ${index + 1}`}
						handleRemove={() => handleRemove(rowId)}
						onFocus={() => setIsFocused(true)}
						onBlur={() => setIsFocused(false)}
						errorMessage={errorMessage}
						hasError={hasError}
					/>
				</Animated.View>
			</Animated.View>
		</View>
	);
};

export default HierarchyInputRow;

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	tooltipWrap: {
		position: "absolute",
		bottom: "100%",
		marginBottom: -6, // caret overlaps card top
		zIndex: 10,
		flexDirection: "column",
		alignItems: "flex-start",
		// Limit tooltip width so it doesn't go full-screen on wide devices
		maxWidth: 280,
	},
	tooltipBubble: {
		flexDirection: "row",
		alignItems: "flex-start", // flex-start so icon aligns top when text wraps
		borderWidth: 0.5,
		borderRadius: 8,
		paddingHorizontal: 10,
		paddingVertical: 6,
	},
	tooltipText: {
		fontSize: 12,
		fontFamily: FONT_FAMILY_REGULAR,
		lineHeight: 18,
		marginLeft: 6,
		// flex: 1 allows the text to wrap within the bubble's maxWidth
		flex: 1,
	},
	tooltipCaret: {
		marginLeft: 14,
		width: 0,
		height: 0,
		borderLeftWidth: 5,
		borderRightWidth: 5,
		borderTopWidth: 5,
		borderLeftColor: "transparent",
		borderRightColor: "transparent",
	},
});
