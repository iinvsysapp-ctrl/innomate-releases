import React, { useEffect, useRef, useState } from "react";
import { View, Animated, Text } from "react-native";
import Svg, { Path } from "react-native-svg";
import HierarchyInputItem from "./hierarchyScreen/HierarchyInputComponent";
import { FONT_FAMILY_REGULAR } from "../config/theme";
import { WarningIcon } from "@packages/shared";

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
	const removalAnim = useRef(new Animated.Value(1)).current;
	const connectorOpacity = useRef(new Animated.Value(1)).current;
	const tooltipOpacity = useRef(new Animated.Value(0)).current;
	const [isFocused, setIsFocused] = useState(false);

	const connectorColor = isFocused
		? app_theme.colors.primaryBrand ?? "#C9A35F"
		: app_theme.colors.divider1 ?? "#2A2A2E";

	const errorColor = app_theme?.colors?.red ?? "#E05252";
	const errorBg = app_theme?.mode === "dark" ? "rgba(224,82,82,0.13)" : "rgba(252,235,235,1)";

	// ── Entry animation ──────────────────────────────────────────────────────
	useEffect(() => {
		removalAnim.setValue(0);
		Animated.timing(removalAnim, {
			toValue: 1,
			duration: 300,
			useNativeDriver: true,
		}).start();
	}, []);

	// ── Removal animation ────────────────────────────────────────────────────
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

	// ── Tooltip fade ─────────────────────────────────────────────────────────
	useEffect(() => {
		Animated.timing(tooltipOpacity, {
			toValue: hasError ? 1 : 0,
			duration: hasError ? 160 : 200,
			useNativeDriver: true,
		}).start();
	}, [hasError]);

	if (!isVisible) return null;

	const scale = removalAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] });
	const translateY = removalAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });

	const rowPaddingTop = index > 0 ? 16 : 0;

	return (
		<View style={{ overflow: "visible" }}>
			{/* ── SVG connector — anchored to card top, unaffected by tooltip ── */}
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

			{/* ── Row: tooltip + card ── */}
			<Animated.View
				style={{
					opacity: removalAnim,
					transform: [{ translateY }, { scale }],
					paddingTop: rowPaddingTop,
					paddingLeft: index * CONNECTOR_WIDTH,
				}}
			>
				{/* Tooltip — absolutely positioned above the card */}
				<Animated.View
					pointerEvents="none"
					style={{
						position: "absolute",
						top: rowPaddingTop - 34, // sits just above card top
						left: index * CONNECTOR_WIDTH + 20, // align with card left edge + margin
						opacity: tooltipOpacity,
						zIndex: 10,
						flexDirection: "column",
						alignItems: "flex-start",
					}}
				>
					{/* Tooltip bubble */}
					<View
						style={{
							backgroundColor: errorBg,
							borderWidth: 0.5,
							borderColor: errorColor,
							borderRadius: 8,
							paddingHorizontal: 10,
							paddingVertical: 5,
							flexDirection: "row",
						}}
					>
						<WarningIcon />
						<Text
							style={{
								fontSize: 12,
								fontFamily: FONT_FAMILY_REGULAR,
								color: errorColor,
								lineHeight: 16,
								marginLeft: 7,
							}}
							numberOfLines={1}
						>
							{errorMessage ?? "Only letters, numbers and _ allowed"}
						</Text>
					</View>
					{/* Caret triangle pointing down */}
					<View
						style={{
							marginLeft: 14,
							width: 0,
							height: 0,
							borderLeftWidth: 5,
							borderRightWidth: 5,
							borderTopWidth: 5,
							borderLeftColor: "transparent",
							borderRightColor: "transparent",
							borderTopColor: errorColor,
						}}
					/>
				</Animated.View>

				{/* Card */}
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
		</View>
	);
};

export default HierarchyInputRow;
