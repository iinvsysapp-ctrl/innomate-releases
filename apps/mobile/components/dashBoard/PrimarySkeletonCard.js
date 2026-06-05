/**
 * PrimarySkeletonCard — amber-toned skeleton placeholder used across
 * all dashboard section cards while data is loading.
 *
 * Props:
 *   rows     {number}   — number of skeleton rows inside the card  (default 3)
 *   rowHeight{number}   — height of each skeleton row in dp        (default 60)
 *   gap      {number}   — gap between rows in dp                   (default 10)
 */
import React, { useEffect, useRef } from "react";
import { View, Animated, StyleSheet } from "react-native";
import { useTheme } from "@packages/shared";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";

export default function PrimarySkeletonCard({ rows = 3, rowHeight = 60, gap = 10 }) {
	const { theme } = useTheme();
	const isDark = theme.mode === "dark";

	const anim = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.timing(anim, { toValue: 1, duration: 900, useNativeDriver: true }),
				Animated.timing(anim, { toValue: 0, duration: 900, useNativeDriver: true }),
			]),
		).start();
	}, [anim]);

	const opacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] });

	const rowBg = isDark ? "rgba(201,163,95,0.18)" : "rgba(201,163,95,0.22)";

	return (
		<View style={[s.wrap, { gap }]}>
			{Array.from({ length: rows }).map((_, i) => (
				<Animated.View
					key={i}
					style={[
						s.row,
						{ height: rowHeight, backgroundColor: rowBg, opacity },
					]}
				/>
			))}
		</View>
	);
}

const s = StyleSheet.create({
	wrap: { paddingHorizontal: wpFromPx(14), paddingVertical: wpFromPx(14) },
	row:  { borderRadius: 10, width: "100%" },
});
