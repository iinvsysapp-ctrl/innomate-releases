import { MotionSensor_SVG, elementProps } from "@packages/shared";
import React, { useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Animated, Easing } from "react-native";

const MotionSensorCard = ({ theme }) => {
	const pulseAnim = useRef(new Animated.Value(0)).current;
	const waveAnim1 = useRef(new Animated.Value(0)).current;
	const waveAnim2 = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		// Pulse glow on icon background
		Animated.loop(
			Animated.sequence([
				Animated.timing(pulseAnim, {
					toValue: 1,
					duration: 1800,
					easing: Easing.inOut(Easing.ease),
					useNativeDriver: true,
				}),
				Animated.timing(pulseAnim, {
					toValue: 0,
					duration: 1800,
					easing: Easing.inOut(Easing.ease),
					useNativeDriver: true,
				}),
			]),
		).start();

		// Staggered wave opacity animations
		Animated.loop(
			Animated.sequence([
				Animated.timing(waveAnim1, {
					toValue: 1,
					duration: 900,
					easing: Easing.out(Easing.ease),
					useNativeDriver: true,
				}),
				Animated.timing(waveAnim1, {
					toValue: 0.3,
					duration: 900,
					easing: Easing.in(Easing.ease),
					useNativeDriver: true,
				}),
			]),
		).start();

		setTimeout(() => {
			Animated.loop(
				Animated.sequence([
					Animated.timing(waveAnim2, {
						toValue: 1,
						duration: 900,
						easing: Easing.out(Easing.ease),
						useNativeDriver: true,
					}),
					Animated.timing(waveAnim2, {
						toValue: 0.3,
						duration: 900,
						easing: Easing.in(Easing.ease),
						useNativeDriver: true,
					}),
				]),
			).start();
		}, 450);
	}, []);

	const iconGlowOpacity = pulseAnim.interpolate({
		inputRange: [0, 1],
		outputRange: [0.35, 0.7],
	});

	return (
		<View
          {...elementProps("motionSensorCard_Container")} style={styles.wrapper}>
			{/* Motion Control Card */}
			<View style={[styles.card, { backgroundColor: theme.colors.card1 }]}>
				<View style={styles.cardContent}>
					{/* Icon container */}
					{/* <View style={styles.iconWrapper}> */}
					{/* <Animated.View style={[styles.iconGlow, { opacity: iconGlowOpacity }]} /> */}
					<View style={styles.iconContainer}>
						<MotionSensor_SVG />
					</View>
					{/* </View> */}

					{/* Text block */}
					<View style={styles.textBlock}>
						<Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
							Motion Control
						</Text>
						<Text style={[styles.cardDescription, { color: theme.colors.textSecondary }]}>
							Automatically turn the lights ON when the motion is detected and OFF when the area is
							empty.
						</Text>
					</View>
				</View>
			</View>
		</View>
	);
};

const styles = StyleSheet.create({
	wrapper: {
		gap: 12,
		marginBottom: 10,
		// paddingHorizontal: 16,
	},

	// ── Motion Control card ──────────────────────────────────────────
	card: {
		backgroundColor: "#1E1F23",
		borderRadius: 20,
		paddingVertical: 15,
		paddingHorizontal: 10,
		// borderWidth: 1,
		// borderColor: "rgba(255,255,255,0.06)",
		// shadowColor: "#000",
		// shadowOffset: { width: 0, height: 6 },
		// shadowOpacity: 0.4,
		// shadowRadius: 16,
		// elevation: 10,
	},
	cardContent: {
		flexDirection: "row",
		alignItems: "flex-start",
		gap: 16,
	},

	// Icon
	iconWrapper: {
		position: "relative",
		width: 72,
		height: 72,
		alignItems: "center",
		justifyContent: "center",
	},
	iconGlow: {
		position: "absolute",
		width: 72,
		height: 72,
		borderRadius: 36,
		backgroundColor: "#C8963E",
	},
	iconContainer: {
		// width: 64,
		// height: 64,
		// borderRadius: 32,
		// backgroundColor: "#2A2B30",
		alignItems: "center",
		justifyContent: "center",
		// borderWidth: 1,
		// borderColor: "rgba(200,150,62,0.25)",
	},

	// Text
	textBlock: {
		flex: 1,
		paddingTop: 4,
		gap: 8,
	},
	cardTitle: {
		fontSize: 16,
		fontWeight: "700",
		color: "#EDECEA",
		// letterSpacing: -0.3,
	},
	cardDescription: {
		fontSize: 12,
		fontWeight: "400",
		color: "#8C8A87",
		// lineHeight: 20,
	},

	// ── Analytics card ───────────────────────────────────────────────
	analyticsCard: {
		backgroundColor: "#1E1F23",
		borderRadius: 20,
		paddingHorizontal: 22,
		paddingVertical: 22,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		borderWidth: 1,
		borderColor: "rgba(255,255,255,0.06)",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 6 },
		shadowOpacity: 0.4,
		shadowRadius: 16,
		elevation: 10,
	},
	analyticsLeft: {
		gap: 6,
	},
	analyticsLabel: {
		fontSize: 17,
		fontWeight: "600",
		color: "#EDECEA",
		letterSpacing: -0.2,
	},
	analyticsValue: {
		fontSize: 28,
		fontWeight: "700",
		color: "#C8963E",
		letterSpacing: -0.5,
	},
	analyticsButton: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
		paddingVertical: 10,
		paddingHorizontal: 4,
	},
	analyticsButtonText: {
		fontSize: 15,
		fontWeight: "600",
		color: "#C8963E",
		letterSpacing: -0.1,
	},
});

export default MotionSensorCard;
