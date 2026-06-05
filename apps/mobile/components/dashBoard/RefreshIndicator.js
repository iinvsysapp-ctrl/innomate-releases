// components/dashBoard/RefreshIndicator.js
// Mobile equivalent of the web RefreshIndicator — progress ring + tap to refresh

import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Svg, { Circle, Path, Polyline } from "react-native-svg";
import { elementProps, useTheme } from "@packages/shared";
import { rfFromPx, wpFromPx } from "../../config/responsiveConvert";

const RADIUS = 8;
const CIRC = 2 * Math.PI * RADIUS;
const INTERVAL_MS = 30_000;
const RING_SIZE = 22;

export default function RefreshIndicator({ onRefresh, refreshing = false, lastUpdated }) {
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

	// ── Tick every second for "updated Xs ago" ────────────────────────────────
	const [, tick] = useState(0);
	useEffect(() => {
		const id = setInterval(() => tick((n) => n + 1), 1000);
		return () => clearInterval(id);
	}, []);

	// ── Progress ring fill (0..1 over INTERVAL_MS) ────────────────────────────
	const lastTs =
		lastUpdated instanceof Date
			? lastUpdated.getTime()
			: typeof lastUpdated === "number"
				? lastUpdated
				: Date.now();
	const elapsedMs = Math.max(Date.now() - lastTs, 0);
	const progress = Math.min(elapsedMs / INTERVAL_MS, 1);
	const dashOffset = CIRC * (1 - progress);

	// ── "updated Xs ago" label ────────────────────────────────────────────────
	const secondsAgo = Math.floor(elapsedMs / 1000);
	const ago =
		secondsAgo < 5
			? "just now"
			: secondsAgo < 60
				? `${secondsAgo}s ago`
				: `${Math.floor(secondsAgo / 60)}m ago`;

	const trackColor = isDark ? "rgba(255,255,255,0.1)" : "rgba(201,146,42,0.18)";
	const bgColor = refreshing
		? isDark ? "rgba(201,146,42,0.12)" : "#FAEEDA"
		: isDark ? "rgba(255,255,255,0.04)" : theme.colors.card1;
	const borderColor = refreshing ? brand : (theme.colors.divider1 ?? "rgba(0,0,0,0.1)");

	return (
		<TouchableOpacity
			onPress={() => !refreshing && onRefresh?.()}
			activeOpacity={refreshing ? 1 : 0.7}
			style={[s.pill, { backgroundColor: bgColor, borderColor }]}
			{...elementProps("RefreshIndicator")}
		>
			{/* Progress ring + refresh-arrow icon */}
			<Animated.View
				style={{
					width: RING_SIZE,
					height: RING_SIZE,
					transform: [{ rotate: refreshing ? spin : "-90deg" }],
				}}
			>
				<Svg width={RING_SIZE} height={RING_SIZE} viewBox="0 0 22 22">
					{/* Track circle */}
					<Circle
						cx={11} cy={11} r={RADIUS}
						fill="none"
						stroke={trackColor}
						strokeWidth={2}
					/>
					{/* Progress arc */}
					<Circle
						cx={11} cy={11} r={RADIUS}
						fill="none"
						stroke={brand}
						strokeWidth={2}
						strokeLinecap="round"
						strokeDasharray={`${CIRC}`}
						strokeDashoffset={refreshing ? 0 : dashOffset}
					/>
				</Svg>
			</Animated.View>

			{/* Refresh arrow icon — centred on top of the ring */}
			<View style={s.arrowWrap} pointerEvents="none">
				<Svg
					width={10} height={10}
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
			</View>

			{/* "Live" / "Refreshing…" label */}
			<Text style={[s.liveText, { color: refreshing ? brand : theme.colors.textPrimary }]}>
				{refreshing ? "Refreshing…" : "Live"}
			</Text>

			{/* Dot + "Xs ago" — hidden while refreshing */}
			{!refreshing && (
				<>
					<View style={[s.dot, { backgroundColor: theme.colors.divider1 }]} />
					<Text style={[s.agoText, { color: theme.colors.textSecondary }]}>
						{ago}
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
		gap: wpFromPx(6),
		paddingLeft: wpFromPx(8),
		paddingRight: wpFromPx(12),
		paddingVertical: wpFromPx(5),
		borderRadius: 999,
		borderWidth: 1,
	},
	// Arrow icon sits centred over the ring
	arrowWrap: {
		position: "absolute",
		left: wpFromPx(8) + (RING_SIZE - 10) / 2,   // pill paddingLeft + ring centre offset
		top: wpFromPx(5) + (RING_SIZE - 10) / 2,     // pill paddingVertical + ring centre offset
	},
	liveText: {
		fontSize: rfFromPx(11),
		fontWeight: "600",
		letterSpacing: 0.1,
	},
	dot: {
		width: 3,
		height: 3,
		borderRadius: 99,
	},
	agoText: {
		fontSize: rfFromPx(11),
		fontWeight: "500",
	},
});
