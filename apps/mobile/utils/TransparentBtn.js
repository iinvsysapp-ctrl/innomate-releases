import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { TouchableOpacity, Text, StyleSheet, Animated, View, Vibration } from "react-native";
import { hpFromPx, rfFromPx } from "../config/responsiveConvert";
import { useTheme } from "@react-navigation/native";
import { elementProps } from "@packages/shared";

const PRIMARY_COLOR = "#C4A882";

// TransparentBtn.js

const TransparentButton = forwardRef(
	(
		{
			onPress,
			disabled = false,
			Icon,
			buttonWidth,
			leftIndent = 0,
			label = "Add Hierarchy",
			color = PRIMARY_COLOR,
		},
		ref,
	) => {
		const scaleAnim = useRef(new Animated.Value(1)).current;
		const shakeAnim = useRef(new Animated.Value(0)).current;
		const mountAnim = useRef(new Animated.Value(0)).current; // 0 = hidden, 1 = visible
		const COLOR = color;

		useEffect(() => {
			Animated.spring(mountAnim, {
				toValue: 1,
				useNativeDriver: true,
				tension: 60,
				friction: 10,
			}).start();
		}, []);

		const indentAnim = useRef(new Animated.Value(leftIndent)).current;
		const widthAnim = useRef(new Animated.Value(buttonWidth || 0)).current;
		useEffect(() => {
			Animated.parallel([
				Animated.spring(indentAnim, {
					toValue: leftIndent,
					useNativeDriver: false,
					tension: 60,
					friction: 10,
				}),
				Animated.spring(widthAnim, {
					toValue: buttonWidth || 0,
					useNativeDriver: false,
					tension: 60,
					friction: 10,
				}),
			]).start();
		}, [leftIndent, buttonWidth]);

		const handlePressIn = () => {
			if (disabled) return; // 👈 add this
			Animated.spring(scaleAnim, {
				toValue: 0.97,
				useNativeDriver: true,
				speed: 30,
				bounciness: 4,
			}).start();
		};

		const handlePressOut = () => {
			if (disabled) return; // 👈 add this
			Animated.spring(scaleAnim, {
				toValue: 1,
				useNativeDriver: true,
				speed: 20,
				bounciness: 6,
			}).start();
		};

		const triggerShake = () => {
			Vibration.vibrate(100);
			Animated.sequence([
				Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
				Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
				Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
				Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
				Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
			]).start();
		};

		useImperativeHandle(ref, () => ({ shake: triggerShake }));

		const opacity = mountAnim;
		const translateY = mountAnim.interpolate({
			inputRange: [0, 1],
			outputRange: [10, 0],
		});

		return (
			<Animated.View
				{...elementProps("TransparentBtn_Button")}
				style={{
					width: buttonWidth ? widthAnim : "100%",
					marginLeft: leftIndent ? indentAnim : 0,
				}}
			>
				<Animated.View
					style={{
						opacity,
						transform: [{ translateY }, { scale: scaleAnim }, { translateX: shakeAnim }],
					}}
				>
					<TouchableOpacity
						{...elementProps("TransparentBtn_Press_Button")}
						onPress={onPress}
						onPressIn={handlePressIn}
						onPressOut={handlePressOut}
						disabled={false}
						activeOpacity={disabled ? 1 : 0.7}
						style={[styles.button, disabled && styles.disabled, { borderColor: COLOR }]}
					>
						{Icon && (
							<View style={styles.iconWrapper}>
								<Icon />
							</View>
						)}
						<Text style={[styles.label, { color: COLOR }]}>{label}</Text>
					</TouchableOpacity>
				</Animated.View>
			</Animated.View>
		);
	},
);

export default TransparentButton;

const styles = StyleSheet.create({
	button: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "center",
		height: 45,
		borderRadius: 28,
		borderWidth: 1.5,
		fontSize: rfFromPx(16),
		backgroundColor: "transparent",
	},
	disabled: {
		opacity: 0.4,
	},
	iconWrapper: {
		width: 22,
		height: 22,
		marginRight: 10,
		alignItems: "center",
		justifyContent: "center",
	},
	label: {
		fontSize: 14,
		fontWeight: "500",
		letterSpacing: 0.2,
		textAlign: "center",
	},
});
