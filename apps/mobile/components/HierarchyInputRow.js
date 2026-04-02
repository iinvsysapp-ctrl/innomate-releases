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

// ─── Tooltip component ────────────────────────────────────────────────────────
const ErrorTooltip = ({ visible, message, errorColor, errorBg, leftOffset }) => {
	const opacity = useRef(new Animated.Value(0)).current;
	const translateY = useRef(new Animated.Value(4)).current;

	useEffect(() => {
		Animated.parallel([
			Animated.timing(opacity, {
				toValue: visible ? 1 : 0,
				duration: visible ? 160 : 200,
				useNativeDriver: true,
			}),
			Animated.timing(translateY, {
				toValue: visible ? 0 : 4,
				duration: visible ? 160 : 200,
				useNativeDriver: true,
			}),
		]).start();
	}, [visible]);

	return (
		<Animated.View
			pointerEvents="none"
			style={[
				styles.tooltipWrap,
				{
					opacity,
					transform: [{ translateY }],
					left: leftOffset,
				},
			]}
		>
			{/* Bubble */}
			<View
				style={[
					styles.tooltipBubble,
					{
						backgroundColor: errorBg,
						borderColor: errorColor,
					},
				]}
			>
				<WarningIcon color={errorColor} />
				<Text style={[styles.tooltipText, { color: errorColor }]} numberOfLines={1}>
					{message ?? "Only letters, numbers and _ allowed"}
				</Text>
			</View>

			{/* Downward caret — same triangle as web */}
			<View
				style={[
					styles.tooltipCaret,
					{
						borderTopColor: errorColor,
					},
				]}
			/>
		</Animated.View>
	);
};

// ─── Main component ───────────────────────────────────────────────────────────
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
		? app_theme.colors.primaryBrand ?? "#C9A35F"
		: app_theme.colors.divider1 ?? "#D0CBC1";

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
				Animated.timing(removalAnim, {
					toValue: 0,
					duration: 300,
					useNativeDriver: true,
				}),
				Animated.timing(connectorOpacity, {
					toValue: 0,
					duration: 300,
					useNativeDriver: true,
				}),
			]).start(() => setIsVisible(false));
		}
	}, [removingIndex]);

	// ── Error → shake + show tooltip ──────────────────────────────────────
	useEffect(() => {
		if (tooltipTimer.current) clearTimeout(tooltipTimer.current);

		if (hasError) {
			shake();
			setShowTooltip(true);
			// auto-dismiss after 2.5 s, same as web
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
			{/* SVG connector between rows */}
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

			{/* Row: tooltip sits ABOVE the card, card animates in */}
			<Animated.View
				style={{
					opacity: removalAnim,
					transform: [{ translateY }, { scale }],
					paddingTop: rowPaddingTop,
					paddingLeft: index * CONNECTOR_WIDTH,
				}}
			>
				{/*
				  Tooltip is absolute, positioned above this Animated.View.
				  bottom = "100%" puts the caret tip flush with the card top edge.
				  We subtract 6 px so the caret overlaps the card by 6 px (same
				  visual as web's `bottom: calc(100% - 10px)`).
				*/}
				<ErrorTooltip
					visible={showTooltip}
					message={errorMessage}
					errorColor={errorColor}
					errorBg={errorBg}
					leftOffset={tooltipLeftOff}
				/>

				{/* Card — shakeX applied here only, tooltip is independent */}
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
		/*
		 * Sits above the card.
		 * rowPaddingTop is 16 for index > 0, 0 for index 0.
		 * We can't know it here statically, so we use a generous
		 * negative value that clears the card top in both cases.
		 * The parent Animated.View has paddingTop already, so
		 * bottom: 0 of the parent == card top edge.
		 */
		bottom: "100%",
		marginBottom: -6, // overlap card top by 6 px (caret rests on card)
		zIndex: 10,
		flexDirection: "column",
		alignItems: "flex-start",
	},
	tooltipBubble: {
		flexDirection: "row",
		alignItems: "center",
		borderWidth: 0.5,
		borderRadius: 8,
		paddingHorizontal: 10,
		paddingVertical: 5,
	},
	tooltipText: {
		fontSize: 12,
		fontFamily: FONT_FAMILY_REGULAR,
		lineHeight: 18,
		marginLeft: 6,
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
		// borderTopColor set dynamically
	},
});
