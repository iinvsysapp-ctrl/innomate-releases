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
import Svg, { Line, Path } from "react-native-svg";

/**
 * NetworkErrorScreen  (React Native / Mobile)
 *
 * Wrap your screen body with this component.
 * It shows a spinner while loading, an error card on failure,
 * and the normal children when everything is fine.
 *
 * Props:
 *   loading  {boolean}        - Show a spinner.
 *   error    {Error | null}   - Error from useNetworkFetch.
 *   onRetry  {() => void}     - Retry handler.
 *   theme    {object}         - Theme object ({ colors: { ... } }).
 *   children {ReactNode}      - Normal screen content.
 *   style    {object}         - Optional wrapper style override.
 */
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
		const isNetworkError =
			error.message?.toLowerCase().includes("network") ||
			error.message?.toLowerCase().includes("fetch");

		const msg = isNetworkError
			? "Please check your internet connection and try again."
			: "Please check your internet connection and try again.";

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
					<View style={styles.iconCircle}>
						<WifiOffIcon color={brand} />
					</View>

					{/* Text */}
					<Text style={styles.title}>No Connection</Text>
					<Text style={styles.message}>{msg}</Text>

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
const WifiOffIcon = ({ color = "#C9AC84" }) => (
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
		<Line x1="1" y1="1" x2="23" y2="23" />
		<Path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55" />
		<Path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39" />
		<Path d="M10.71 5.05A16 16 0 0 1 22.56 9" />
		<Path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88" />
		<Path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
		<Line x1="12" y1="20" x2="12.01" y2="20" strokeWidth="2.5" />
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
