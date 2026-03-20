import React, { useEffect, useRef, useState } from "react";
import { View, Animated } from "react-native";
import Svg, { Path } from "react-native-svg";
import HierarchyInputItem from "./hierarchyScreen/HierarchyInputComponent";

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
}) => {
	const [isVisible, setIsVisible] = useState(true);

	const removalAnim = useRef(new Animated.Value(1)).current;
	const connectorOpacity = useRef(new Animated.Value(1)).current;
	const [isFocused, setIsFocused] = useState(false);
	const connectorColor = isFocused
		? app_theme.colors.primaryBrand ?? "#C9A35F"
		: app_theme.colors.divider1 ?? "#2A2A2E";
	useEffect(() => {
		removalAnim.setValue(0);
		Animated.timing(removalAnim, {
			toValue: 1,
			duration: 300,
			useNativeDriver: true,
		}).start();
	}, []);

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
			]).start(() => {
				setIsVisible(false);
			});
		}
	}, [removingIndex]);

	if (!isVisible) return null;

	const scale = removalAnim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] });
	const translateY = removalAnim.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] });
	const opacity = removalAnim;

	return (
		<View style={{ overflow: "hidden" }}>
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

			{/* Input row */}
			<Animated.View
				style={{
					opacity,
					transform: [{ translateY }, { scale }],
					paddingTop: index > 0 ? 16 : 0,
					paddingLeft: index * CONNECTOR_WIDTH,
				}}
			>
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
				/>
			</Animated.View>
		</View>
	);
};

export default HierarchyInputRow;
