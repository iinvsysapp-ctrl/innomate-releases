import React, { useRef, useEffect } from "react";
import { View, Text, Animated } from "react-native";
import SwitchToggle from "react-native-switch-toggle";
import PowerIconSVG from "../../Application_Configuration_Modules/commonAssets/svg/PowerIconSVG";
import { IS_SMALL_SCREEN } from "../../Application_Configuration_Modules/common_constants";

const SwitchToggleButton = ({
	switchOn,
	isConnected,
	isLocked, // dims the track only (matches old containerStyle opacity behavior)
	wrapperOpacity, // optional Animated.Value/number for outer fade-in (e.g. toggleFadeAnim)
	theme,
	wpFromPx,
	hpFromPx,
	rfFromPx,
	isTablet,
	elementProps,
	testId = "Switch_Toggle",
	onPress, // (toggleValue: boolean) => void
}) => {
	const trackWidth = wpFromPx(isTablet ? 80 : IS_SMALL_SCREEN ? 56 : 64);
	const trackHeight = hpFromPx(isTablet ? 40 : IS_SMALL_SCREEN ? 28 : 32);
	const trackRadius = wpFromPx(isTablet ? 20 : IS_SMALL_SCREEN ? 14 : 16);
	const padding = wpFromPx(IS_SMALL_SCREEN ? 3 : 4);
	const circleSize = wpFromPx(isTablet ? 32 : IS_SMALL_SCREEN ? 22 : 24);
	const DURATION = 300;

	const animValue = useRef(new Animated.Value(switchOn ? 1 : 0)).current;

	useEffect(() => {
		Animated.timing(animValue, {
			toValue: switchOn ? 1 : 0,
			duration: isConnected ? DURATION : 0,
			useNativeDriver: false,
		}).start();
	}, [switchOn]);

	const iconLeft = animValue.interpolate({
		inputRange: [0, 1],
		outputRange: [padding, trackWidth - circleSize - padding],
	});

	return (
		<Animated.View style={{ opacity: wrapperOpacity !== undefined ? wrapperOpacity : 1 }}>
			<View style={{ justifyContent: "center", alignItems: "center" }}>
				<SwitchToggle
					{...(elementProps ? elementProps(testId) : {})}
					switchOn={switchOn}
					duration={DURATION}
					containerStyle={{
						width: trackWidth,
						height: trackHeight,
						borderRadius: trackRadius,
						padding,
						opacity: isLocked ? 0.5 : 1,
					}}
					circleStyle={{
						width: circleSize,
						height: circleSize,
						borderRadius: circleSize / 2,
						alignItems: "center",
						justifyContent: "center",
					}}
					onPress={() => {
						const toggleValue = !switchOn;
						onPress && onPress(toggleValue);
					}}
					circleColorOff={theme.colors.textButton}
					circleColorOn={theme.colors.textButton}
					backgroundColorOn={theme.colors.primaryBrand}
					backgroundColorOff={theme.colors.card3}
				/>

				<View
					pointerEvents="none"
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						width: trackWidth,
						height: trackHeight,
						justifyContent: "center",
					}}
				>
					{switchOn ? (
						<Text
							style={{
								position: "absolute",
								left: wpFromPx(isTablet ? 12 : IS_SMALL_SCREEN ? 6 : 8),
								fontSize: rfFromPx(isTablet ? 11 : IS_SMALL_SCREEN ? 8 : 11),
								fontWeight: "700",
								letterSpacing: 0.3,
								color: theme.colors.textButton,
							}}
						>
							ON
						</Text>
					) : (
						<Text
							style={{
								position: "absolute",
								right: wpFromPx(isTablet ? 12 : IS_SMALL_SCREEN ? 4 : 8),
								fontSize: rfFromPx(isTablet ? 11 : IS_SMALL_SCREEN ? 8 : 11),
								fontWeight: "700",
								letterSpacing: 0.3,
								color: theme.colors.textButton,
							}}
						>
							OFF
						</Text>
					)}
				</View>

				{/* Power icon — travels inside the moving circle only */}
				<View
					pointerEvents="none"
					style={{
						position: "absolute",
						top: 0,
						left: 0,
						width: trackWidth,
						height: trackHeight,
						justifyContent: "center",
					}}
				>
					<Animated.View
						style={{
							position: "absolute",
							left: iconLeft,
							width: circleSize,
							height: circleSize,
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<PowerIconSVG
							size={IS_SMALL_SCREEN ? 10 : 12}
							color={switchOn ? theme.colors.primaryBrand : theme.colors.card3}
						/>
					</Animated.View>
				</View>
			</View>
		</Animated.View>
	);
};

export default React.memo(SwitchToggleButton);
