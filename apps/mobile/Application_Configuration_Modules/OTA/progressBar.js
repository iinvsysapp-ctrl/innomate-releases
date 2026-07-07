import React, { useState, useEffect, useRef } from "react";
import { StyleSheet, Text, View, Animated } from "react-native";
import { elementProps } from "@packages/shared";

/**
 * ProgressBar
 * @param {number}  currentValue  — 0–100
 * @param {number}  height        — bar height in px  (default 6)
 * @param {string}  color         — fill colour (pass theme.colors.primaryBrand)
 * @param {string}  trackColor    — track background  (pass theme.colors.border)
 */
const ProgressBar = ({ currentValue, height = 6, color, trackColor }) => {
	const [progressState, setProgressState] = useState(0);
	const animatedValue = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		animatedValue.addListener(({ value }) => {
			setProgressState(parseInt(value, 10));
		});
		Animated.timing(animatedValue, {
			toValue: currentValue,
			duration: 100,
			useNativeDriver: false, // width % cannot use native driver
		}).start();
	}, [currentValue]);

	return (
		<View
			{...elementProps("progressBar_Container")}
			style={[
				styles.container,
				{
					height,
					borderRadius: height,
					backgroundColor: trackColor || "rgba(0,0,0,0.12)",
				},
			]}
		>
			<Animated.View
				style={{
					width: progressState + "%",
					height,
					borderRadius: height,
					backgroundColor: color || "#C9A35F",
				}}
			/>
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		width: "100%",
		overflow: "hidden",
	},
});

export default ProgressBar;
