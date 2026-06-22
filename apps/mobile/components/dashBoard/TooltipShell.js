// components/dashBoard/new/TooltipShell.js
import React, { useEffect, useRef, useState } from "react";
import {
	Modal,
	View,
	TouchableWithoutFeedback,
	Animated,
	Dimensions,
	StyleSheet,
} from "react-native";

const SCREEN_W = Dimensions.get("window").width;
const SCREEN_H = Dimensions.get("window").height;
const TOOLTIP_W = 220;
const MARGIN = 10;
const CARET_H = 7;
const CARET_W = 7;

const TooltipShell = ({ visible, position, onClose, palette, children }) => {
	const opacity = useRef(new Animated.Value(0)).current;
	const translateY = useRef(new Animated.Value(6)).current;
	const [tooltipH, setTooltipH] = useState(120); // sensible default, updated after first render

	useEffect(() => {
		if (visible) {
			Animated.parallel([
				Animated.timing(opacity, { toValue: 1, duration: 140, useNativeDriver: true }),
				Animated.timing(translateY, { toValue: 0, duration: 140, useNativeDriver: true }),
			]).start();
		} else {
			opacity.setValue(0);
			translateY.setValue(6);
		}
	}, [visible]);

	if (!visible) return null;

	// ── Horizontal: centre the tooltip over the tapped button, clamped to screen edges
	const buttonCentreX = (position.x ?? 0) + (position.width ?? 0) / 2;
	let tooltipLeft = buttonCentreX - TOOLTIP_W / 2;
	tooltipLeft = Math.max(MARGIN, Math.min(tooltipLeft, SCREEN_W - TOOLTIP_W - MARGIN));

	// ── Caret: points down toward the button
	const caretLeft = Math.max(
		10,
		Math.min(buttonCentreX - tooltipLeft - CARET_W, TOOLTIP_W - CARET_W * 2 - 4),
	);

	// ── Vertical: default is above the button; fall back to below if not enough space
	const spaceAbove = position.y ?? 0;
	const placeAbove = spaceAbove >= tooltipH + CARET_H + 8;
	const tooltipTop = placeAbove
		? (position.y ?? 0) - tooltipH - CARET_H - 4
		: (position.y ?? 0) + (position.height ?? 0) + CARET_H + 4;

	return (
		<Modal
			transparent
			visible={visible}
			animationType="none"
			onRequestClose={onClose}
			statusBarTranslucent
		>
			<TouchableWithoutFeedback onPress={onClose}>
				<View style={StyleSheet.absoluteFill}>
					{/* Inner touchable stops tap-inside from closing */}
					<TouchableWithoutFeedback>
						<Animated.View
							onLayout={(e) => setTooltipH(e.nativeEvent.layout.height)}
							style={{
								position: "absolute",
								left: tooltipLeft,
								top: tooltipTop,
								width: TOOLTIP_W,
								backgroundColor: palette.bg,
								borderWidth: 0.5,
								borderColor: palette.border,
								borderRadius: 14,
								padding: 13,
								opacity,
								transform: [{ translateY }],
								shadowColor: "#000",
								shadowOffset: { width: 0, height: 8 },
								shadowOpacity: 0.18,
								shadowRadius: 20,
								elevation: 16,
								zIndex: 9999,
							}}
						>
							{children}

							{/* Caret — points down when tooltip is above, up when below */}
							{placeAbove ? (
								// ▼ pointing down toward the button
								<View
									style={{
										position: "absolute",
										bottom: -CARET_H,
										left: caretLeft,
										width: 0,
										height: 0,
										borderLeftWidth: CARET_W,
										borderRightWidth: CARET_W,
										borderTopWidth: CARET_H,
										borderLeftColor: "transparent",
										borderRightColor: "transparent",
										borderTopColor: palette.bg,
									}}
								/>
							) : (
								<View
									style={{
										position: "absolute",
										top: -CARET_H,
										left: caretLeft,
										width: 0,
										height: 0,
										borderLeftWidth: CARET_W,
										borderRightWidth: CARET_W,
										borderBottomWidth: CARET_H,
										borderLeftColor: "transparent",
										borderRightColor: "transparent",
										borderBottomColor: palette.bg,
									}}
								/>
							)}
						</Animated.View>
					</TouchableWithoutFeedback>
				</View>
			</TouchableWithoutFeedback>
		</Modal>
	);
};

export default TooltipShell;
