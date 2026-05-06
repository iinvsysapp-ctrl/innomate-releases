import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Animated } from "react-native";
import { elementProps } from "@packages/shared";

const ShimmerBox = ({ style, delay = 0 }) => {
	const shimmer = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.loop(
			Animated.sequence([
				Animated.delay(delay * 1000),
				Animated.timing(shimmer, {
					toValue: 1,
					duration: 1200,
					useNativeDriver: false,
				}),
				Animated.timing(shimmer, {
					toValue: 0,
					duration: 0,
					useNativeDriver: false,
				}),
			]),
		).start();
	}, []);

	const backgroundColor = shimmer.interpolate({
		inputRange: [0, 1],
		outputRange: ["#e5e7eb", "#f3f4f6"],
	});

	return <Animated.View style={[style, { backgroundColor }]} />;
};

const DetailSkeleton = () => {
	return (
		<View
          {...elementProps("DetailContentSkeleton_Container")} style={styles.container}>
			{/* title */}
			<View style={styles.titleBlock}>
				<ShimmerBox style={[styles.box, { height: 24, width: "75%", borderRadius: 12 }]} />
				<ShimmerBox
					delay={0.1}
					style={[styles.box, { height: 12, width: "50%", borderRadius: 999 }]}
				/>
			</View>

			{/* device card */}
			<View style={styles.deviceCard}>
				<ShimmerBox style={{ width: 44, height: 44, borderRadius: 12 }} />
				<View style={{ flex: 1, gap: 6 }}>
					<ShimmerBox delay={0.1} style={{ height: 10, width: 48, borderRadius: 999 }} />
					<ShimmerBox delay={0.2} style={{ height: 28, width: 64, borderRadius: 12 }} />
				</View>
			</View>

			{/* fields */}
			<View style={{ gap: 12 }}>
				<ShimmerBox style={{ height: 10, width: 80, borderRadius: 999 }} />
				<ShimmerBox delay={0.05} style={{ height: 40, width: "100%", borderRadius: 12 }} />
				<ShimmerBox delay={0.1} style={{ height: 10, width: 40, borderRadius: 999 }} />
				<ShimmerBox delay={0.15} style={{ height: 40, width: "100%", borderRadius: 12 }} />
			</View>

			{/* actions */}
			<View style={{ gap: 8 }}>
				<ShimmerBox style={{ height: 10, width: 56, borderRadius: 999 }} />

				{[0, 1, 2].map((i) => (
					<View key={i} style={styles.actionRow}>
						<ShimmerBox delay={i * 0.08} style={{ width: 16, height: 16, borderRadius: 4 }} />
						<ShimmerBox
							delay={i * 0.1}
							style={{
								height: 12,
								borderRadius: 999,
								flex: 1,
								width: `${55 + i * 10}%`,
							}}
						/>
					</View>
				))}
			</View>

			{/* buttons */}
			<View style={styles.buttonRow}>
				<ShimmerBox style={styles.button} />
				<ShimmerBox delay={0.2} style={styles.button} />
			</View>
		</View>
	);
};

export default DetailSkeleton;

const styles = StyleSheet.create({
	container: {
		padding: 12,
		gap: 20,
	},
	box: {
		backgroundColor: "#e5e7eb",
	},
	titleBlock: {
		gap: 8,
	},
	deviceCard: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		backgroundColor: "#fafaf9",
		borderWidth: 1,
		borderColor: "#fde68a",
		borderRadius: 20,
		padding: 16,
	},
	actionRow: {
		flexDirection: "row",
		alignItems: "center",
		gap: 12,
		paddingVertical: 10,
	},
	buttonRow: {
		flexDirection: "row",
		gap: 12,
	},
	button: {
		flex: 1,
		height: 44,
		borderRadius: 999,
		backgroundColor: "#e5e7eb",
	},
});
