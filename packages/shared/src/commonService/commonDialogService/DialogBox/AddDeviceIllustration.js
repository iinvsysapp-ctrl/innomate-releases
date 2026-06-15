import React, { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Ellipse, G, Line, Path, Rect } from "react-native-svg";

const BRAND = "#C9A35F";
const BRAND_LIGHT = "#FFF5E3";
const BRAND_AMBER = "#E8B84B";
const CARD_BORDER = "#EFE4CF";
const CX = 130;
const CY = 75;

const SVG_PROPS = {
	width: 260,
	height: 155,
	viewBox: "0 0 260 155",
	fill: "none",
};

const AnimatedCircleSvg = Animated.createAnimatedComponent(Circle);

function usePingPong(duration, delay) {
	const val = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		const anim = Animated.loop(
			Animated.sequence([
				...(delay ? [Animated.delay(delay)] : []),
				Animated.timing(val, {
					toValue: 1,
					duration: duration / 2,
					easing: Easing.inOut(Easing.ease),
					useNativeDriver: true,
				}),
				Animated.timing(val, {
					toValue: 0,
					duration: duration / 2,
					easing: Easing.inOut(Easing.ease),
					useNativeDriver: true,
				}),
			]),
		);
		anim.start();
		return () => anim.stop();
	}, []);
	return val;
}

function useSpin(duration, delay) {
	const val = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		const anim = Animated.loop(
			Animated.sequence([
				...(delay ? [Animated.delay(delay)] : []),
				Animated.timing(val, {
					toValue: 1,
					duration,
					easing: Easing.linear,
					useNativeDriver: true,
				}),
			]),
		);
		anim.start();
		return () => anim.stop();
	}, []);
	return val;
}

function usePulse(duration, delay) {
	const val = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		const anim = Animated.loop(
			Animated.sequence([
				...(delay ? [Animated.delay(delay)] : []),
				Animated.timing(val, {
					toValue: 1,
					duration,
					easing: Easing.out(Easing.ease),
					useNativeDriver: false,
				}),
				Animated.timing(val, { toValue: 0, duration: 0, useNativeDriver: false }),
			]),
		);
		anim.start();
		return () => anim.stop();
	}, []);
	const r = val.interpolate({ inputRange: [0, 1], outputRange: [24, 52] });
	const opacity = val.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] });
	return { r, opacity };
}

const AddDeviceIllustration = React.memo(() => {
	const floatY = usePingPong(3000);
	const bounceScale = usePingPong(2000);
	const glowOpacity = usePingPong(2000);
	const spinVal = useSpin(8000);
	const orb1Spin = useSpin(5000);
	const orb2Spin = useSpin(7000);
	const pulse1 = usePulse(2200);
	const pulse2 = usePulse(2200, 900);
	const sigDriver = usePingPong(2000);

	const sig1 = sigDriver.interpolate({
		inputRange: [0, 0.25, 0.5, 1],
		outputRange: [1, 0, 0, 1],
	});
	const sig2 = sigDriver.interpolate({
		inputRange: [0, 0, 0.25, 0.75, 1],
		outputRange: [0, 1, 1, 0, 0],
	});
	const sig3 = sigDriver.interpolate({
		inputRange: [0, 0.5, 0.75, 1],
		outputRange: [0, 0, 1, 0],
	});

	const deviceTranslateY = floatY.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
	const screenGlow = glowOpacity.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
	const ringRotate = spinVal.interpolate({
		inputRange: [0, 1],
		outputRange: ["0deg", "360deg"],
	});
	const orb1Rotate = orb1Spin.interpolate({
		inputRange: [0, 1],
		outputRange: ["0deg", "360deg"],
	});
	const orb2Rotate = orb2Spin.interpolate({
		inputRange: [0, 1],
		outputRange: ["180deg", "540deg"],
	});
	const badgeScale = bounceScale.interpolate({ inputRange: [0, 1], outputRange: [1, 1.15] });

	return (
		<View style={styles.wrapper}>
			{/* Shadow ellipse */}
			<Svg {...SVG_PROPS}>
				<Ellipse cx={130} cy={145} rx={52} ry={6} fill={BRAND} opacity={0.12} />
			</Svg>

			{/* Spinning dashed ring */}
			<Animated.View
				style={[styles.abs, { transform: [{ rotate: ringRotate }] }]}
				pointerEvents="none"
			>
				<Svg {...SVG_PROPS}>
					<Circle
						cx={CX}
						cy={CY}
						r={56}
						stroke={BRAND}
						strokeWidth={0.8}
						strokeDasharray="4 6"
						opacity={0.25}
					/>
				</Svg>
			</Animated.View>

			{/* Pulse rings */}
			<Svg {...SVG_PROPS} style={styles.abs}>
				<AnimatedCircleSvg
					cx={CX}
					cy={CY}
					r={pulse1.r}
					fill="none"
					stroke={BRAND}
					strokeWidth={1.2}
					opacity={pulse1.opacity}
				/>
				<AnimatedCircleSvg
					cx={CX}
					cy={CY}
					r={pulse2.r}
					fill="none"
					stroke={BRAND}
					strokeWidth={1.2}
					opacity={pulse2.opacity}
				/>
			</Svg>

			{/* Chips + device body — all float together */}
			<Animated.View
				style={[styles.abs, { transform: [{ translateY: deviceTranslateY }] }]}
				pointerEvents="none"
			>
				<Svg {...SVG_PROPS}>
					{/* Info chip left */}
					<G transform="translate(30,56)">
						<Rect width={38} height={22} rx={11} fill="white" stroke={CARD_BORDER} strokeWidth={1} />
						<Circle cx={11} cy={11} r={5} fill={CARD_BORDER} />
						<Rect x={20} y={7} width={13} height={3} rx={1.5} fill={BRAND} opacity={0.5} />
						<Rect x={20} y={12} width={9} height={3} rx={1.5} fill={CARD_BORDER} />
					</G>
					{/* Info chip right */}
					<G transform="translate(193,72)">
						<Rect width={34} height={20} rx={10} fill="white" stroke={CARD_BORDER} strokeWidth={1} />
						<Circle cx={10} cy={10} r={4} fill={BRAND_AMBER} opacity={0.7} />
						<Rect x={18} y={6.5} width={11} height={3} rx={1.5} fill={BRAND} opacity={0.5} />
						<Rect x={18} y={11} width={8} height={3} rx={1.5} fill={CARD_BORDER} />
					</G>
					{/* Wifi anchor dot */}
					<Circle cx={161} cy={37} r={2.2} fill={BRAND} />
					{/* Device body */}
					<Rect
						x={96}
						y={30}
						width={68}
						height={90}
						rx={18}
						fill="white"
						stroke={CARD_BORDER}
						strokeWidth={1.5}
					/>
					<Rect x={118} y={34} width={24} height={5} rx={2.5} fill={CARD_BORDER} />
					<Rect x={104} y={44} width={52} height={38} rx={8} fill={BRAND_LIGHT} />
					<Rect x={118} y={109} width={24} height={3} rx={1.5} fill={CARD_BORDER} />
					<Rect x={163} y={48} width={3.5} height={16} rx={1.75} fill={CARD_BORDER} />
					<Rect x={93} y={50} width={3.5} height={10} rx={1.75} fill={CARD_BORDER} />
					<Rect x={93} y={64} width={3.5} height={10} rx={1.75} fill={CARD_BORDER} />
				</Svg>
			</Animated.View>

			{/* Screen glow */}
			<Animated.View style={[styles.abs, { opacity: screenGlow }]} pointerEvents="none">
				<Svg {...SVG_PROPS}>
					<Rect x={110} y={50} width={22} height={3} rx={1.5} fill={BRAND} opacity={0.55} />
					<Rect x={110} y={57} width={32} height={3} rx={1.5} fill={BRAND} opacity={0.35} />
					<Rect x={110} y={64} width={18} height={3} rx={1.5} fill={BRAND} opacity={0.22} />
				</Svg>
			</Animated.View>

			{/* Wifi arcs — shared driver, staggered via interpolate */}
			<Animated.View style={[styles.abs, { opacity: sig3 }]} pointerEvents="none">
				<Svg {...SVG_PROPS}>
					<Path d="M152 35 Q161 24 170 35" stroke={BRAND} strokeWidth={2} strokeLinecap="round" />
				</Svg>
			</Animated.View>
			<Animated.View style={[styles.abs, { opacity: sig2 }]} pointerEvents="none">
				<Svg {...SVG_PROPS}>
					<Path
						d="M155.5 30 Q161 21 166.5 30"
						stroke={BRAND}
						strokeWidth={2}
						strokeLinecap="round"
					/>
				</Svg>
			</Animated.View>
			<Animated.View style={[styles.abs, { opacity: sig1 }]} pointerEvents="none">
				<Svg {...SVG_PROPS}>
					<Path d="M159 26 Q161 22 163 26" stroke={BRAND} strokeWidth={2} strokeLinecap="round" />
				</Svg>
			</Animated.View>

			{/* Orbiting dot 1 */}
			<Animated.View
				style={[styles.abs, { transform: [{ rotate: orb1Rotate }] }]}
				pointerEvents="none"
			>
				<Svg {...SVG_PROPS}>
					<Circle cx={CX + 46} cy={CY} r={4} fill={BRAND} opacity={0.7} />
				</Svg>
			</Animated.View>

			{/* Orbiting dot 2 */}
			<Animated.View
				style={[styles.abs, { transform: [{ rotate: orb2Rotate }] }]}
				pointerEvents="none"
			>
				<Svg {...SVG_PROPS}>
					<Circle cx={CX + 36} cy={CY} r={3} fill={BRAND_AMBER} opacity={0.55} />
				</Svg>
			</Animated.View>

			{/* + badge — positioned absolutely so only scale is needed in transform */}
			<Animated.View
				style={[styles.badge, { transform: [{ scale: badgeScale }] }]}
				pointerEvents="none"
			>
				<Svg width={32} height={32} viewBox="0 0 32 32" fill="none">
					<Circle cx={16} cy={16} r={16} fill={BRAND} />
					<Line
						x1={16}
						y1={9}
						x2={16}
						y2={23}
						stroke="white"
						strokeWidth={2.5}
						strokeLinecap="round"
					/>
					<Line
						x1={9}
						y1={16}
						x2={23}
						y2={16}
						stroke="white"
						strokeWidth={2.5}
						strokeLinecap="round"
					/>
				</Svg>
			</Animated.View>

			<Text style={styles.label}>Pair your smart device</Text>
		</View>
	);
});

AddDeviceIllustration.displayName = "AddDeviceIllustration";

const styles = StyleSheet.create({
	wrapper: {
		height: 155,
		alignItems: "center",
		justifyContent: "flex-end",
		paddingVertical: 10,
	},
	abs: {
		...StyleSheet.absoluteFillObject,
	},
	badge: {
		position: "absolute",
		top: CY - 16,
		left: CX - 16,
		width: 32,
		height: 32,
	},
	label: {
		fontSize: 11,
		fontWeight: "500",
		letterSpacing: 0.5,
		color: BRAND,
		position: "relative",
		zIndex: 10,
	},
});

export default AddDeviceIllustration;
