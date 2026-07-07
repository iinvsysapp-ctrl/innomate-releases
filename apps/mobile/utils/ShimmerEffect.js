import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { elementProps } from "@packages/shared";

const ShimmerBox = ({ style = {}, delay = 0 }) => {
	const opacity = useRef(new Animated.Value(0.3)).current;

	useEffect(() => {
		const animation = Animated.loop(
			Animated.sequence([
				Animated.timing(opacity, {
					toValue: 1,
					duration: 800,
					delay: delay * 1000,
					useNativeDriver: true,
				}),
				Animated.timing(opacity, {
					toValue: 0.3,
					duration: 800,
					useNativeDriver: true,
				}),
			]),
		);
		animation.start();
		return () => animation.stop();
	}, []);

	return <Animated.View {...elementProps("ShimmerEffect_Container")} style={[styles.shimmer, style, { opacity }]} />;
};

const styles = StyleSheet.create({
	shimmer: {
		backgroundColor: "#E0E0E0",
	},
});

export default ShimmerBox;
