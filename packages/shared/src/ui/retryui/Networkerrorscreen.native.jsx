import React, { useEffect, useRef } from "react";
import {
	View,
	Text,
	TouchableOpacity,
	ActivityIndicator,
	StyleSheet,
	Animated,
	Easing,
} from "react-native";
import Svg, { Path, Circle, Polygon, Line } from "react-native-svg";
import LottieView from "lottie-react-native";

export function NetworkErrorScreen({ loading, error, onRetry, theme, children, style }) {
	const brand = theme?.colors?.primaryBrand ?? "#C9AC84";
	const bg = theme?.colors?.background ?? "#faf8f5";
	const card = theme?.colors?.card1 ?? "#ffffff";
	const text = theme?.colors?.textPrimary ?? "#1a1a1a";

	// Fade-in animation for error card
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const slideAnim = useRef(new Animated.Value(30)).current;

	useEffect(() => {
		if (error) {
			Animated.parallel([
				Animated.timing(fadeAnim, {
					toValue: 1,
					duration: 380,
					easing: Easing.out(Easing.cubic),
					useNativeDriver: true,
				}),
				Animated.timing(slideAnim, {
					toValue: 0,
					duration: 380,
					easing: Easing.out(Easing.cubic),
					useNativeDriver: true,
				}),
			]).start();
		} else {
			fadeAnim.setValue(0);
			slideAnim.setValue(30);
		}
	}, [error]);

	const styles = StyleSheet.create({
		center: {
			flex: 1,
			alignItems: "center",
			justifyContent: "center",
			backgroundColor: bg,
		},
		iconCircle: {
			width: 96,
			height: 96,
			borderRadius: 48,
			alignItems: "center",
			justifyContent: "center",
			backgroundColor: `${brand}1e`,
			marginBottom: 24,
		},
		title: {
			fontSize: 17,
			fontWeight: "600",
			color: text,
			marginBottom: 8,
			textAlign: "center",
		},
		message: {
			fontSize: 13,
			color: `${text}90`,
			textAlign: "center",
			lineHeight: 20,
			paddingHorizontal: 32,
			marginBottom: 32,
		},
		retryBtn: {
			flexDirection: "row",
			alignItems: "center",
			gap: 8,
			paddingVertical: 13,
			paddingHorizontal: 36,
			borderRadius: 50,
			backgroundColor: brand,
		},
		retryText: {
			color: "#fff",
			fontSize: 14,
			fontWeight: "600",
		},
	});

	// ── Loading ────────────────────────────────────────────────────────────────
	if (loading) {
		return (
			<View style={[styles.center, style]}>
				<ActivityIndicator size="large" color={brand} />
			</View>
		);
	}

	// ── Error ──────────────────────────────────────────────────────────────────
	if (error) {
		// const isNetworkError =
		// 	error.message?.toLowerCase().includes("network") ||
		// 	error.message?.toLowerCase().includes("fetch");

		// const msg = isNetworkError
		// 	? "Please check your internet connection and try again."
		// 	: "We couldn't complete your request right now. Please check your internet connection and try again. If the problem persists, try again later.";

		return (
			<View style={[styles.center, style]}>
				<Animated.View
					style={{
						opacity: fadeAnim,
						transform: [{ translateY: slideAnim }],
						alignItems: "center",
					}}
				>
					{/* Icon */}
					<LottieView
						// ref={animationRef}
						source={require("../../../../../apps/mobile/assets/Lottie/Errormessage.json")}
						loop={true}
						autoPlay
						// speed={speed}
						style={{
							height: 120,
							width: 120,
							backgroundColor: "transparent",
						}}
					/>
					{/* <View style={styles.iconCircle}>
						<AlertIcon color={brand} />
					</View> */}

					{/* Text */}
					<Text style={styles.title}>Oops! Something went wrong</Text>
					<Text style={styles.message}>
						We couldn't complete your request right now. Please check your internet connection and
						try again. If the problem persists, try again later.
					</Text>

					{/* Retry */}
					<TouchableOpacity activeOpacity={0.82} onPress={onRetry} style={styles.retryBtn}>
						<RefreshIcon />
						<Text style={styles.retryText}>Try Again</Text>
					</TouchableOpacity>
				</Animated.View>
			</View>
		);
	}

	// ── Normal content ─────────────────────────────────────────────────────────
	return children ?? null;
}

// ── SVG icons ──────────────────────────────────────────────────────────────────
const AlertIcon = ({ color = "#C9AC84" }) => (
	<Svg
		width="44"
		height="44"
		viewBox="0 0 24 24"
		fill="none"
		stroke={color}
		strokeWidth="1.8"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
		<Line x1="12" y1="9" x2="12" y2="13" />
		<Line x1="12" y1="17" x2="12.01" y2="17" strokeWidth="2.5" />
	</Svg>
);

const RefreshIcon = () => (
	<Svg
		width="15"
		height="15"
		viewBox="0 0 24 24"
		fill="none"
		stroke="#fff"
		strokeWidth="2.5"
		strokeLinecap="round"
		strokeLinejoin="round"
	>
		<Path d="M23 4v6h-6" />
		<Path d="M1 20v-6h6" />
		<Path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
	</Svg>
);
