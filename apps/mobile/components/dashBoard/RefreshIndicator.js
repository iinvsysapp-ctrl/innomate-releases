// components/dashBoard/RefreshIndicator.js
// Mobile equivalent of the web RefreshIndicator — green dot + countdown + auto-refresh

import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, { Path, Polyline } from "react-native-svg";
import { elementProps, useTheme } from "@packages/shared";
import { rfFromPx, wpFromPx } from "../../config/responsiveConvert";
import { IS_SMALL_SCREEN } from "../../Application_Configuration_Modules/common_constants";

const INTERVAL_MS = 300_000; // 5 minutes

export default function RefreshIndicator({
	onRefresh,
	refreshing = false,
	lastUpdated,
	intervalMs = INTERVAL_MS,
}) {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";
	const brand = theme.colors.primaryBrand ?? "#C8922A";

	// ── Spin animation while refreshing ───────────────────────────────────────
	const spinVal = useRef(new Animated.Value(0)).current;
	const spinAnim = useRef(null);
	useEffect(() => {
		if (refreshing) {
			spinAnim.current = Animated.loop(
				Animated.timing(spinVal, {
					toValue: 1,
					duration: 700,
					easing: Easing.linear,
					useNativeDriver: true,
				}),
			);
			spinAnim.current.start();
		} else {
			spinAnim.current?.stop();
			spinVal.setValue(0);
		}
		return () => spinAnim.current?.stop();
	}, [refreshing]);

	const spin = spinVal.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });

	// ── Green dot pulse animation ─────────────────────────────────────────────
	const pulseVal = useRef(new Animated.Value(1)).current;
	useEffect(() => {
		const anim = Animated.loop(
			Animated.sequence([
				Animated.timing(pulseVal, {
					toValue: 0.45,
					duration: 1000,
					easing: Easing.ease,
					useNativeDriver: true,
				}),
				Animated.timing(pulseVal, {
					toValue: 1,
					duration: 1000,
					easing: Easing.ease,
					useNativeDriver: true,
				}),
			]),
		);
		anim.start();
		return () => anim.stop();
	}, []);

	// ── Tick + auto-refresh ────────────────────────────────────────────────────
	const [, tick] = useState(0);
	const refreshingRef = useRef(refreshing);
	refreshingRef.current = refreshing;
	const onRefreshRef = useRef(onRefresh);
	onRefreshRef.current = onRefresh;
	const firedRef = useRef(false);

	useEffect(() => {
		firedRef.current = false;
	}, [lastUpdated]);

	useEffect(() => {
		const getLastTs = () =>
			lastUpdated instanceof Date
				? lastUpdated.getTime()
				: typeof lastUpdated === "number"
				? lastUpdated
				: Date.now();

		const id = setInterval(() => {
			tick((n) => n + 1);
			if (!firedRef.current) {
				const elapsed = Math.max(Date.now() - getLastTs(), 0);
				if (elapsed >= intervalMs && !refreshingRef.current) {
					firedRef.current = true;
					onRefreshRef.current?.();
				}
			}
		}, 1000);
		return () => clearInterval(id);
	}, [lastUpdated, intervalMs]);

	// ── Countdown ─────────────────────────────────────────────────────────────
	const lastTs =
		lastUpdated instanceof Date
			? lastUpdated.getTime()
			: typeof lastUpdated === "number"
			? lastUpdated
			: Date.now();
	const elapsedMs = Math.max(Date.now() - lastTs, 0);
	const remaining = Math.max(intervalMs - elapsedMs, 0);
	const remSecs = Math.ceil(remaining / 1000);
	const mins = Math.floor(remSecs / 60);
	const secs = remSecs % 60;
	const countdown = `${mins}:${String(secs).padStart(2, "0")}`;

	const bgColor = refreshing
		? isDark
			? "rgba(201,146,42,0.12)"
			: "#FAEEDA"
		: isDark
		? "rgba(255,255,255,0.04)"
		: theme.colors.card1;
	const borderColor = refreshing ? brand : theme.colors.divider1 ?? "rgba(0,0,0,0.1)";

	const countdownLabel = IS_SMALL_SCREEN
		? `Refresh ${countdown}`
		: `Auto refresh in ${countdown}`;

	return (
		<TouchableOpacity
			onPress={() => !refreshing && onRefresh?.()}
			activeOpacity={refreshing ? 1 : 0.65}
			style={[s.pill, { backgroundColor: bgColor, borderColor }]}
			{...elementProps("RefreshIndicator")}
		>
			{/* Green dot or spinning arrow */}
			{refreshing ? (
				<Animated.View style={{ transform: [{ rotate: spin }] }}>
					<Svg
						width={IS_SMALL_SCREEN ? 12 : 14}
						height={IS_SMALL_SCREEN ? 12 : 14}
						viewBox="0 0 24 24"
						fill="none"
						stroke={brand}
						strokeWidth={2.6}
						strokeLinecap="round"
						strokeLinejoin="round"
					>
						<Polyline points="23 4 23 10 17 10" />
						<Polyline points="1 20 1 14 7 14" />
						<Path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
					</Svg>
				</Animated.View>
			) : (
				<Animated.View style={[s.greenDot, { opacity: pulseVal }]} />
			)}

			{/* Label */}
			<Text
				style={[s.liveText, { color: refreshing ? brand : theme.colors.textPrimary }]}
				numberOfLines={1}
				maxFontSizeMultiplier={1.2}
			>
				{refreshing ? "Refreshing…" : "Live"}
			</Text>

			{/* Separator + countdown */}
			{!refreshing && (
				<>
					<View style={[s.dot, { backgroundColor: theme.colors.divider1 }]} />
					<Text
						style={[s.countdownText, { color: theme.colors.textSecondary }]}
						numberOfLines={1}
						ellipsizeMode="clip"
						maxFontSizeMultiplier={1.2}
					>
						{countdownLabel}
					</Text>
				</>
			)}
		</TouchableOpacity>
	);
}

const s = StyleSheet.create({
	pill: {
		flexDirection: "row",
		alignItems: "center",
		alignSelf: "flex-start",
		flexShrink: 1,
		maxWidth: "100%",
		gap: wpFromPx(IS_SMALL_SCREEN ? 4 : 6),
		paddingLeft: wpFromPx(IS_SMALL_SCREEN ? 8 : 10),
		paddingRight: wpFromPx(IS_SMALL_SCREEN ? 9 : 12),
		paddingVertical: wpFromPx(IS_SMALL_SCREEN ? 4 : 5),
		borderRadius: 999,
		borderWidth: 1,
	},
	greenDot: {
		width: 7,
		height: 7,
		borderRadius: 99,
		backgroundColor: "#22C55E",
	},
	liveText: {
		fontSize: rfFromPx(IS_SMALL_SCREEN ? 10 : 11),
		fontWeight: "600",
		letterSpacing: 0.1,
		flexShrink: 0,
	},
	dot: {
		width: 3,
		height: 3,
		borderRadius: 99,
		flexShrink: 0,
	},
	countdownText: {
		fontSize: rfFromPx(IS_SMALL_SCREEN ? 10 : 11),
		fontWeight: "500",
		fontVariant: ["tabular-nums"],
		flexShrink: 1,
	},
});
