import React, { useEffect, useRef, useState, useCallback } from "react";
import { View, Animated, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import HierarchyInputItem from "./hierarchyScreen/HierarchyInputComponent";
import { elementProps } from "@packages/shared";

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

const HierarchyInputRow = ({
	index,
	val,
	ds,
	CONNECTOR_WIDTH = 40,
	inputRefs,
	handleTextChange,
	app_theme,
	handleRemove,
	isLast,
	rowId,
	hasError,
	errorMessage,
}) => {
	const [isVisible] = useState(true);
	const [isFocused, setIsFocused] = useState(false);

	const removalAnim = useRef(new Animated.Value(0)).current;
	const connectorOpacity = useRef(new Animated.Value(1)).current;
	const { shakeX, shake } = useShakeAnim();

	const connectorColor = isFocused
		? app_theme?.colors?.primaryBrand ?? "#C9A35F"
		: app_theme?.colors?.divider1 ?? "#D0CBC1";

	useEffect(() => {
		removalAnim.setValue(0);
		Animated.timing(removalAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
	}, []);

	// Shake on error
	useEffect(() => {
		if (hasError) shake();
	}, [hasError]);

	if (!isVisible) return null;

	const scale = removalAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] });
	const translateY = removalAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });
	const rowPaddingTop = index > 0 ? 16 : 0;

	return (
		<View
          {...elementProps("HierarchyInputRow_Container")} style={{ overflow: "visible" }}>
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

			<Animated.View
				style={{
					opacity: removalAnim,
					transform: [{ translateY }, { scale }],
					paddingTop: rowPaddingTop,
					paddingLeft: index * CONNECTOR_WIDTH,
				}}
			>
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
						hasError={hasError}
						errorMessage={errorMessage}
					/>
				</Animated.View>
			</Animated.View>
		</View>
	);
};

export default HierarchyInputRow;
