import React, { useState, useRef, useCallback, useMemo, useEffect } from "react";
import {
	SafeAreaView,
	StyleSheet,
	Text,
	View,
	ImageBackground,
	TouchableOpacity,
	Animated,
	FlatList,
	Dimensions,
	BackHandler,
	ToastAndroid,
	Platform,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useResponsive } from "../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../config/theme";
import Icon from "react-native-vector-icons/Feather";
import { useFocusEffect, useRoute } from "@react-navigation/native";
import Globalstrings from "../Application_Configuration_Modules/Localisation/Localisation";
import {
	applyAppConfigData,
	setIsOnboarding,
	socketioIntialize_Func,
	storage,
	elementProps,
} from "@packages/shared";
import { socketIntialize_Func } from "../InstantSocket/InstantSocketIntialize";
import { useTheme } from "@innomate/theme";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const BACK_PRESS_TIMEOUT = 2000;

const OnBoarding_Screen = ({ navigation }) => {
	const route = useRoute();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const dispatch = useDispatch();

	const [index, setIndex] = useState(0);
	const flatListRef = useRef(null);
	const backPressCountRef = useRef(0);
	const backTimerRef = useRef(null);
	const { theme } = useTheme();
	const encoded = route.params?.config;
	const config = useMemo(() => {
		if (!encoded) return null;
		try {
			return JSON.parse(decodeURIComponent(encoded));
		} catch (error) {
			console.error("Onboarding config parse error", error);
			return null;
		}
	}, [encoded]);

	useEffect(() => {
		if (!config) return;
		applyAppConfigData(config);
		storage.setItem("app_config_data", config);
		socketIntialize_Func();
		socketioIntialize_Func();
	}, [config]);

	// Memoized onboarding data
	const onboardingData = useMemo(
		() => [
			{
				image: isTablet
					? require("../assets/images/onboarding_screen1_new_tab.jpg")
					: require("../assets/images/onboarding_screen1_new.jpg"),
				title: `Welcome to The\n${Globalstrings.Home} App`,
				descrp: "Connect your smart devices in seconds. Scan, tap, and manage lights and plugs.",
			},
			{
				image: isTablet
					? require("../assets/images/onboarding_screen2_new_tab.png")
					: require("../assets/images/onboarding_screen2_new.png"),
				title: "Secure Setup\nMade Easy",
				descrp: "Secure pairing made simple, connect devices safely and stay in control.",
			},
			{
				image: isTablet
					? require("../assets/images/onborading_screen3_tab.png")
					: require("../assets/images/onboarding_screen3_new_tab.png"),
				title: "Tailored to Your\nNeeds",
				descrp: "Choose what matters most: energy, convenience, or security-from the start.",
			},
		],
		[isTablet],
	);

	// Animated dot widths
	const animatedWidths = useRef(
		onboardingData.map((_, i) => new Animated.Value(i === 0 ? wpFromPx(22) : wpFromPx(7))),
	).current;

	// Clear back press timer utility
	const clearBackPressTimer = useCallback(() => {
		if (backTimerRef.current) {
			clearTimeout(backTimerRef.current);
			backTimerRef.current = null;
		}
		backPressCountRef.current = 0;
	}, []);

	// Animate dot widths
	const animateDotWidths = useCallback(
		(newIndex) => {
			Animated.parallel(
				animatedWidths.map((anim, i) =>
					Animated.timing(anim, {
						toValue: i === newIndex ? wpFromPx(22) : wpFromPx(7),
						duration: 250,
						useNativeDriver: false,
					}),
				),
			).start();
		},
		[animatedWidths, wpFromPx],
	);

	// Navigate to a specific index
	const navigateToIndex = useCallback(
		(newIndex) => {
			flatListRef.current?.scrollToIndex({ index: newIndex, animated: true });
			setIndex(newIndex);
			animateDotWidths(newIndex);
			clearBackPressTimer();
		},
		[animateDotWidths, clearBackPressTimer],
	);

	// Handle next button
	const handleNext = useCallback(() => {
		if (index < onboardingData.length - 1) {
			navigateToIndex(index + 1);
		} else {
			storage.setItem("onboarding", "true");
			dispatch(setIsOnboarding(true));
			navigation.replace("SignIn");
		}
	}, [index, onboardingData.length, navigateToIndex, dispatch, navigation]);

	// Handle back button
	const handleBack = useCallback(() => {
		if (index > 0) {
			navigateToIndex(index - 1);
			return true;
		}
		return false;
	}, [index, navigateToIndex]);

	// Handle skip
	const handleSkip = useCallback(() => {
		dispatch(setIsOnboarding(true));
		storage.setItem("onboarding", "true");
		navigation.replace("SignIn");
	}, [dispatch, navigation]);

	// Handle scroll end (swipe gesture)
	const onScrollEnd = useCallback(
		(e) => {
			const newIndex = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
			if (newIndex !== index) {
				setIndex(newIndex);
				animateDotWidths(newIndex);
				clearBackPressTimer();
			}
		},
		[index, animateDotWidths, clearBackPressTimer],
	);

	// Hardware back button handler
	const handleHardwareBackPress = useCallback(() => {
		// Navigate back if not on first slide
		if (index > 0) {
			return handleBack();
		}

		// Double-tap to exit logic on first slide
		if (backPressCountRef.current === 0) {
			backPressCountRef.current = 1;

			if (Platform.OS === "android") {
				ToastAndroid.show("Press back again to exit", ToastAndroid.SHORT);
			}

			backTimerRef.current = setTimeout(() => {
				backPressCountRef.current = 0;
			}, BACK_PRESS_TIMEOUT);

			return true;
		}

		// Second press - exit app
		clearBackPressTimer();
		BackHandler.exitApp();
		return true;
	}, [index, handleBack, clearBackPressTimer]);

	// Setup hardware back button listener
	useFocusEffect(
		useCallback(() => {
			const backHandler = BackHandler.addEventListener(
				"hardwareBackPress",
				handleHardwareBackPress,
			);

			return () => {
				backHandler.remove();
				clearBackPressTimer();
			};
		}, [handleHardwareBackPress, clearBackPressTimer]),
	);

	// Render item for FlatList
	const renderItem = useCallback(
		({ item }) => (
			<ImageBackground source={item.image} style={styles.backgroundImage} resizeMode="cover">
				<View style={[styles.overlay, { backgroundColor: theme.colors.card1 }]} />
			</ImageBackground>
		),
		[app_theme?.mode],
	);

	// Get item layout for FlatList optimization
	const getItemLayout = useCallback(
		(_, i) => ({
			length: SCREEN_WIDTH,
			offset: SCREEN_WIDTH * i,
			index: i,
		}),
		[],
	);

	// Key extractor
	const keyExtractor = useCallback((_, i) => i.toString(), []);

	// Memoized values
	const buttonText = useMemo(
		() => (index === onboardingData.length - 1 ? "Get Started" : "Next"),
		[index, onboardingData.length],
	);

	const currentData = useMemo(() => onboardingData[index], [onboardingData, index]);

	const isDarkMode = app_theme?.mode === "dark";
	const textColor = theme.colors.text;

	return (
		<SafeAreaView
			style={[styles.container, { backgroundColor: theme.colors.background }]}
			{...elementProps("Onboarding_SafeAreaView")}
		>
			<View {...elementProps("Onboarding_MainContainer")} style={styles.container}>
				{/* Back Button */}
				{index > 0 && (
					<TouchableOpacity
						{...elementProps("Onboarding_BackButton")}
						style={[styles.backIcon, { backgroundColor: theme.colors.background }]}
						onPress={handleBack}
						activeOpacity={0.7}
					>
						<Icon
							{...elementProps("Onboarding_BackIcon")}
							name="chevron-left"
							size={hpFromPx(isTablet ? 25 : 22)}
							color={theme.colors.textPrimary}
						/>
					</TouchableOpacity>
				)}

				{/* Skip Button */}
				{index < onboardingData.length - 1 && (
					<TouchableOpacity
						{...elementProps("Onboarding_SkipButton")}
						style={styles.skipview}
						onPress={handleSkip}
						activeOpacity={0.7}
					>
						<Text
							{...elementProps("Onboarding_SkipText")}
							style={[
								isDarkMode ? styles.skipTextDark : styles.skipTextLight,
								{ color: theme.colors.textPrimary },
							]}
						>
							Skip
						</Text>
					</TouchableOpacity>
				)}

				{/* Background Image Carousel */}
				<FlatList
					{...elementProps("Onboarding_FlatList")}
					ref={flatListRef}
					data={onboardingData}
					keyExtractor={keyExtractor}
					renderItem={renderItem}
					horizontal
					pagingEnabled
					showsHorizontalScrollIndicator={false}
					onMomentumScrollEnd={onScrollEnd}
					getItemLayout={getItemLayout}
					initialNumToRender={1}
					maxToRenderPerBatch={1}
					windowSize={3}
					removeClippedSubviews
					scrollEventThrottle={16}
				/>

				{/* Bottom Content Container */}
				<View
					{...elementProps(`Onboarding_ImageOverlay_${index}`)}
					style={[styles.bottomContainer, { backgroundColor: theme.colors.card1 }]}
				>
					{/* Page Indicators */}
					<View
						{...elementProps("Onboarding_IndicatorContainer")}
						style={styles.indicatorContainer}
					>
						{animatedWidths.map((animWidth, i) => (
							<Animated.View
								{...elementProps(`Onboarding_Dot_${i}`)}
								key={i}
								style={[
									styles.dot,
									{
										width: animWidth,
										backgroundColor: i === index ? theme.colors.primaryBrand : theme.colors.textPrimary,
									},
								]}
							/>
						))}
					</View>

					{/* Title */}
					<Text {...elementProps("Onboarding_Title")} style={[styles.title, { color: textColor }]}>
						{currentData.title}
					</Text>

					{/* Description */}
					<Text
						{...elementProps("Onboarding_Subtitle")}
						style={[styles.subtitle, { color: textColor }]}
					>
						{currentData.descrp}
					</Text>

					{/* Next/Get Started Button */}
					<TouchableOpacity
						{...elementProps("Onboarding_NextButton")}
						style={[
							styles.button,
							{
								backgroundColor: theme.colors.primaryBrand,
								borderRadius: theme.buttons.borderRadius,
							},
						]}
						onPress={handleNext}
						activeOpacity={0.8}
					>
						<Text
							{...elementProps("Onboarding_NextButtonText")}
							style={[styles.buttonText, { color: theme.colors.textButton }]}
						>
							{buttonText}
						</Text>
					</TouchableOpacity>
				</View>
			</View>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: { flex: 1 },
	backgroundImage: {
		width: SCREEN_WIDTH,
		flex: 1,
	},
	overlay: {
		...StyleSheet.absoluteFillObject,
		opacity: 0.32,
	},
	skipview: {
		position: "absolute",
		top: 44,
		right: 21,
		zIndex: 10,
		height: 33,
		width: 60,
		alignItems: "center",
		justifyContent: "center",
	},
	skipTextDark: {
		fontFamily: FONT_FAMILY_BOLD,
		fontSize: 18,
		textShadowColor: "rgba(0, 0, 0, 0.8)",
		textShadowOffset: { width: 0, height: 1 },
		textShadowRadius: 2,
	},
	skipTextLight: {
		fontFamily: FONT_FAMILY_BOLD,
		fontSize: 18,
	},
	backIcon: {
		position: "absolute",
		top: 44,
		left: 21,
		zIndex: 10,
		backgroundColor: "#23262A",
		borderRadius: 16.5,
		height: 33,
		width: 33,
		alignItems: "center",
		justifyContent: "center",
	},
	bottomContainer: {
		borderTopLeftRadius: 30,
		borderTopRightRadius: 30,
		alignItems: "center",
		width: "100%",
		paddingHorizontal: 25,
		position: "absolute",
		bottom: 0,
	},
	indicatorContainer: {
		flexDirection: "row",
		gap: 8,
		paddingTop: 77,
	},
	dot: {
		height: 5,
		borderRadius: 5,
	},
	title: {
		fontSize: 28,
		textAlign: "center",
		fontFamily: FONT_FAMILY_BOLD,
		paddingTop: 34,
	},
	subtitle: {
		fontSize: 16,
		textAlign: "center",
		opacity: 0.7,
		paddingTop: 20,
		paddingBottom: 19,
		fontFamily: FONT_FAMILY_REGULAR,
	},
	button: {
		// backgroundColor: "#D2B07F",
		// borderRadius: 10,
		width: "100%",
		height: 55,
		alignItems: "center",
		justifyContent: "center",
		marginBottom: 77,
	},
	buttonText: {
		color: "#FFF",
		fontFamily: FONT_FAMILY_BOLD,
		fontSize: 16,
	},
});

export default OnBoarding_Screen;
