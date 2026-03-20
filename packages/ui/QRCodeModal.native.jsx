import React, { useRef, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Animated, Easing } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { BlurView } from "@react-native-community/blur";
import { APP_IDENTIFIER } from "@packages/shared";

/**
 * Unified QR Code Modal — React Native (mobile)
 *
 * Props:
 *   visible    {boolean}  – show / hide the modal
 *   onCancel   {function} – called when Cancel is pressed
 *   userName   {string}   – encoded into the QR value
 *   theme      {object}   – shared theme object (theme.colors, theme.mode)
 */
const QRCodeModal = ({ visible, onCancel, userName, theme = {} }) => {
	const qrValue = `user_id=${userName},unique_id=${APP_IDENTIFIER}`;
	const isDark = theme?.mode === "dark";
	const c = theme?.colors ?? {};

	const cardBg = c.card1 ?? (isDark ? "#1E1E22" : "#FFFFFF");
	const qrBoxBg = c.card2 ?? (isDark ? "#2A2A2E" : "#F4F4F4");
	const qrFg = c.textPrimary ?? (isDark ? "#F5F5F5" : "#1C1C1E");
	const brand = c.primaryBrand ?? "#C9A35F";
	const textPrimary = c.textPrimary ?? (isDark ? "#F5F5F5" : "#1C1C1E");
	const textSecondary = c.textSecondary ?? (isDark ? "#B3B3B3" : "#6B6B6B");
	const backdropBg = isDark ? "rgba(0,0,0,0.72)" : "rgba(0,0,0,0.38)";

	// ── Animations ──────────────────────────────────────────────────────────
	const backdropAnim = useRef(new Animated.Value(0)).current;
	const cardScale = useRef(new Animated.Value(0.82)).current;
	const cardTranslateY = useRef(new Animated.Value(32)).current;
	const scanAnim = useRef(new Animated.Value(0)).current;
	const scanLoop = useRef(null);

	const QR_SIZE = 200;

	useEffect(() => {
		if (visible) {
			// Entrance
			Animated.parallel([
				Animated.timing(backdropAnim, {
					toValue: 1,
					duration: 180,
					useNativeDriver: true,
				}),
				Animated.spring(cardScale, {
					toValue: 1,
					friction: 7,
					tension: 80,
					useNativeDriver: true,
				}),
				Animated.spring(cardTranslateY, {
					toValue: 0,
					friction: 7,
					tension: 80,
					useNativeDriver: true,
				}),
			]).start();

			// Scan line loop (useNativeDriver: false for layout-based interpolation)
			scanAnim.setValue(0);
			scanLoop.current = Animated.loop(
				Animated.sequence([
					Animated.timing(scanAnim, {
						toValue: 1,
						duration: 2600,
						easing: Easing.linear,
						useNativeDriver: false,
					}),
					Animated.timing(scanAnim, {
						toValue: 0,
						duration: 2600,
						easing: Easing.linear,
						useNativeDriver: false,
					}),
				]),
			);
			scanLoop.current.start();
		} else {
			// Exit
			if (scanLoop.current) {
				scanLoop.current.stop();
			}
			Animated.parallel([
				Animated.timing(backdropAnim, {
					toValue: 0,
					duration: 160,
					useNativeDriver: true,
				}),
				Animated.timing(cardScale, {
					toValue: 0.82,
					duration: 160,
					useNativeDriver: true,
				}),
				Animated.timing(cardTranslateY, {
					toValue: 32,
					duration: 160,
					useNativeDriver: true,
				}),
			]).start();
		}

		return () => {
			if (scanLoop.current) {
				scanLoop.current.stop();
			}
		};
	}, [visible]);

	if (!visible) return null;

	const scanTop = scanAnim.interpolate({
		inputRange: [0, 1],
		outputRange: [0, QR_SIZE - 4],
	});

	const cornerStyles = [
		{ top: 0, left: 0, borderTopWidth: 2, borderLeftWidth: 2, borderTopLeftRadius: 8 },
		{ top: 0, right: 0, borderTopWidth: 2, borderRightWidth: 2, borderTopRightRadius: 8 },
		{ bottom: 0, left: 0, borderBottomWidth: 2, borderLeftWidth: 2, borderBottomLeftRadius: 8 },
		{
			bottom: 0,
			right: 0,
			borderBottomWidth: 2,
			borderRightWidth: 2,
			borderBottomRightRadius: 8,
		},
	];

	return (
		<View style={[StyleSheet.absoluteFill, styles.overlay]}>
			{/* Blurred backdrop */}
			<Animated.View
				style={[StyleSheet.absoluteFill, { backgroundColor: backdropBg, opacity: backdropAnim }]}
			>
				<BlurView
					blurType={isDark ? "dark" : "light"}
					blurAmount={10}
					style={StyleSheet.absoluteFill}
				/>
			</Animated.View>

			{/* Modal card */}
			<Animated.View
				style={[
					styles.card,
					{
						backgroundColor: cardBg,
						transform: [{ scale: cardScale }, { translateY: cardTranslateY }],
					},
				]}
			>
				{/* Header */}
				<Text style={[styles.title, { color: textPrimary }]}>Scan QR Code</Text>
				<Text style={[styles.subtitle, { color: textSecondary }]}>
					Share with <Text style={{ fontWeight: "600", color: textPrimary }}>{userName}</Text>
				</Text>

				{/* QR frame */}
				<View style={[styles.qrBox, { backgroundColor: qrBoxBg }]}>
					{/* Animated corner brackets */}
					{cornerStyles.map((s, i) => (
						<View key={i} style={[styles.corner, s, { borderColor: brand }]} />
					))}

					{/* QR code */}
					<QRCode
						value={qrValue}
						size={QR_SIZE}
						backgroundColor={qrBoxBg}
						color={qrFg}
						logoBackgroundColor="transparent"
					/>

					{/* Scan line */}
					<Animated.View style={[styles.scanLine, { backgroundColor: brand, top: scanTop }]} />
				</View>

				{/* Cancel */}
				<TouchableOpacity onPress={onCancel} style={styles.cancelBtn} activeOpacity={0.7}>
					<Text style={[styles.cancelText, { color: textSecondary }]}>Cancel</Text>
				</TouchableOpacity>
			</Animated.View>
		</View>
	);
};

export default QRCodeModal;

const styles = StyleSheet.create({
	overlay: {
		zIndex: 999,
		alignItems: "center",
		justifyContent: "center",
	},
	card: {
		borderRadius: 24,
		paddingHorizontal: 28,
		paddingTop: 28,
		paddingBottom: 20,
		alignItems: "center",
		width: "85%",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 8 },
		shadowOpacity: 0.22,
		shadowRadius: 24,
		elevation: 12,
	},
	title: {
		fontSize: 18,
		fontWeight: "600",
		marginBottom: 4,
	},
	subtitle: {
		fontSize: 13,
		marginBottom: 20,
	},
	qrBox: {
		borderRadius: 16,
		padding: 16,
		alignItems: "center",
		justifyContent: "center",
		position: "relative",
	},
	corner: {
		position: "absolute",
		width: 20,
		height: 20,
	},
	scanLine: {
		position: "absolute",
		left: 16,
		right: 16,
		height: 2,
		borderRadius: 1,
		opacity: 0.85,
	},
	cancelBtn: {
		marginTop: 22,
		paddingVertical: 10,
		paddingHorizontal: 40,
	},
	cancelText: {
		fontSize: 15,
		fontWeight: "500",
		textDecorationLine: "underline",
	},
});
