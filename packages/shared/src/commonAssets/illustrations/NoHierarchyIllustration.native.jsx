import React, { useEffect, useRef } from "react";
import { View, Animated, Easing, StyleSheet } from "react-native";
import { useTheme } from "@innomate/theme";
import Svg, { Path } from "react-native-svg";

const SIZE = 200;
const CENTER = SIZE / 2;
const RADIUS = 82;
const ICON_SIZE = 34;

const BuildingIcon = () => (
	<Svg width="18" height="18" viewBox="0 0 18 18" fill="none">
		<Path
			d="M14.0156 8.01562V0H3.98438V3.98438H0V18H8.01562V14.0156H9.98438V18H18V8.01562H14.0156ZM3.98438 15.9844H2.01562V14.0156H3.98438V15.9844ZM3.98438 12H2.01562V9.98438H3.98438V12ZM3.98438 8.01562H2.01562V6H3.98438V8.01562ZM8.01562 12H6V9.98438H8.01562V12ZM8.01562 8.01562H6V6H8.01562V8.01562ZM8.01562 3.98438H6V2.01562H8.01562V3.98438ZM12 12H9.98438V9.98438H12V12ZM12 8.01562H9.98438V6H12V8.01562ZM12 3.98438H9.98438V2.01562H12V3.98438ZM15.9844 15.9844H14.0156V14.0156H15.9844V15.9844ZM15.9844 12H14.0156V9.98438H15.9844V12Z"
			fill="#C9A35F"
		/>
	</Svg>
);

const LayersIcon = () => (
	<Svg width="18" height="20" viewBox="0 0 18 20" fill="none">
		<Path
			d="M9 16.5469L1.64062 10.7812L0 12.0469L9 19.0312L18 12.0469L16.3594 10.7812L9 16.5469ZM9 13.9688L16.3594 8.25L18 6.98438L9 0L0 6.98438L1.64062 8.25L9 13.9688ZM9 2.53125L14.7188 6.98438L9 11.4375L3.28125 6.98438L9 2.53125Z"
			fill="#C9A35F"
		/>
	</Svg>
);

const NetworkIcon = () => (
	<Svg width="20" height="20" viewBox="0 0 20 20" fill="none">
		<Path
			d="M17.5 5.42969C16.1328 5.42969 15 6.52344 15 7.92969C15 7.96875 15 8.04688 15 8.08594L13.3203 8.67188C12.7734 7.65625 11.7969 6.91406 10.625 6.71875V4.92188C11.7188 4.64844 12.5 3.67188 12.5 2.5C12.5 1.13281 11.3672 0 10 0C8.63281 0 7.5 1.13281 7.5 2.5C7.5 3.67188 8.28125 4.64844 9.375 4.92188V6.71875C8.20312 6.91406 7.22656 7.65625 6.67969 8.67188L5 8.08594C5 8.04688 5 7.96875 5 7.92969C5 6.52344 3.86719 5.42969 2.5 5.42969C1.13281 5.42969 0 6.52344 0 7.92969C0 9.29688 1.13281 10.4297 2.5 10.4297C3.39844 10.4297 4.14062 9.96094 4.60938 9.25781L6.28906 9.84375C6.13281 10.8984 6.44531 12.0703 7.1875 12.9297L6.01562 14.375C5.70312 14.2578 5.35156 14.1797 5 14.1797C3.63281 14.1797 2.5 15.2734 2.5 16.6797C2.5 18.0469 3.63281 19.1797 5 19.1797C6.36719 19.1797 7.5 18.0469 7.5 16.6797C7.5 16.0938 7.30469 15.5859 6.99219 15.1562L8.16406 13.7109C9.29688 14.3359 10.7031 14.3359 11.8359 13.7109L13.0078 15.1562C12.6953 15.5859 12.5 16.0938 12.5 16.6797C12.5 18.0469 13.6328 19.1797 15 19.1797C16.3672 19.1797 17.5 18.0469 17.5 16.6797C17.5 15.2734 16.3672 14.1797 15 14.1797C14.6484 14.1797 14.2969 14.2578 13.9844 14.375L12.8125 12.8906C13.5938 12.0312 13.8672 10.8984 13.7109 9.84375L15.3906 9.25781C15.8594 9.96094 16.6016 10.3906 17.5 10.3906C18.8672 10.3906 20 9.29688 20 7.89062C20 6.52344 18.8672 5.42969 17.5 5.42969Z"
			fill="#C9A35F"
		/>
	</Svg>
);

const ORBIT_ICONS = [
	{ angle: -90, Icon: BuildingIcon },
	{ angle: 30, Icon: LayersIcon },
	{ angle: 150, Icon: NetworkIcon },
];

const HierarchyIllustration = () => {
	const { theme } = useTheme();
	const rotation = useRef(new Animated.Value(0)).current;
	const fadeIn = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.parallel([
			Animated.timing(fadeIn, {
				toValue: 1,
				duration: 400,
				useNativeDriver: true,
			}),
			Animated.loop(
				Animated.timing(rotation, {
					toValue: 1,
					duration: 20000,
					easing: Easing.linear,
					useNativeDriver: true,
				}),
			),
		]).start();
	}, []);

	const rotate = rotation.interpolate({
		inputRange: [0, 1],
		outputRange: ["0deg", "360deg"],
	});

	return (
		<View style={styles.wrapper}>
			{/* outer ring */}
			<View style={[styles.outerRing, { backgroundColor: theme.colors.primaryHover }]} />

			{/* inner card circle */}
			<View style={[styles.innerCard, { backgroundColor: theme.colors.card1 }]} />

			{/* center icon */}
			<Animated.View style={[styles.centerIcon, { opacity: fadeIn }]}>
				<Svg width="30" height="30" viewBox="0 0 40 40" fill="none">
					<Path
						d="M8.35257 26.6429V19.7857H31.2097V26.6429M19.7857 19.7857V12.9286M12.9286 1.5H26.6429V12.9286H12.9286V1.5ZM24.3571 26.6429H38.0714V38.0714H24.3571V26.6429ZM1.5 26.6429H15.2143V38.0714H1.5V26.6429Z"
						stroke="#C9A35F"
						strokeWidth="3"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</Svg>
			</Animated.View>

			{/* rotating orbit */}
			<Animated.View style={[styles.orbit, { transform: [{ rotate }] }]}>
				{ORBIT_ICONS.map(({ angle, Icon }, i) => {
					const rad = (angle * Math.PI) / 180;
					const x = CENTER + RADIUS * Math.cos(rad) - ICON_SIZE / 2;
					const y = CENTER + RADIUS * Math.sin(rad) - ICON_SIZE / 2;
					return (
						<View
							key={i}
							style={[styles.orbitIcon, { left: x, top: y, backgroundColor: theme.colors.card1 }]}
						>
							{/* counter-rotate so icons stay upright */}
							<Animated.View
								style={{
									transform: [
										{
											rotate: rotation.interpolate({
												inputRange: [0, 1],
												outputRange: ["0deg", "-360deg"],
											}),
										},
									],
								}}
							>
								<Icon />
							</Animated.View>
						</View>
					);
				})}
			</Animated.View>
		</View>
	);
};

const styles = StyleSheet.create({
	wrapper: {
		width: SIZE,
		height: SIZE,
		alignItems: "center",
		justifyContent: "center",
	},
	outerRing: {
		position: "absolute",
		width: SIZE,
		height: SIZE,
		borderRadius: SIZE / 2,
	},
	innerCard: {
		position: "absolute",
		width: SIZE - 48,
		height: SIZE - 48,
		borderRadius: (SIZE - 48) / 2,
	},
	centerIcon: {
		position: "absolute",
		zIndex: 10,
		alignItems: "center",
		justifyContent: "center",
	},
	orbit: {
		position: "absolute",
		width: SIZE,
		height: SIZE,
	},
	orbitIcon: {
		position: "absolute",
		width: ICON_SIZE,
		height: ICON_SIZE,
		borderRadius: ICON_SIZE / 2,
		alignItems: "center",
		justifyContent: "center",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.1,
		shadowRadius: 4,
		elevation: 3,
	},
});

export default HierarchyIllustration;
