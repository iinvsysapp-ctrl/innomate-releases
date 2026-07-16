import React, { useRef, useEffect } from "react";
import {
	StyleSheet,
	Modal,
	TouchableWithoutFeedback,
	Animated,
	PanResponder,
	Keyboard,
	Platform,
	Dimensions,
} from "react-native";
import { useTheme } from "@innomate/theme";

const SCREEN_HEIGHT = Dimensions.get("window").height;
const DISMISS_THRESHOLD = 120;

const BottomPopup = ({ onClose, Component, notClose = false }) => {
	const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
	const backdropOpacity = useRef(new Animated.Value(0)).current;
	const keyboardOffset = useRef(new Animated.Value(0)).current;
	const closeRef = useRef(null);
	const isKeyboardVisible = useRef(false);
	const { theme } = useTheme();
	const KEYBOARD_OVERLAP = 30;

	const handleClose = () => {
		Keyboard.dismiss();
		Animated.parallel([
			Animated.timing(translateY, {
				toValue: SCREEN_HEIGHT,
				duration: 250,
				useNativeDriver: true,
			}),
			Animated.timing(backdropOpacity, {
				toValue: 0,
				duration: 200,
				useNativeDriver: true,
			}),
		]).start(() => onClose?.());
	};
	closeRef.current = handleClose;

	const handleBackdropPress = () => {
		if (isKeyboardVisible.current) {
			Keyboard.dismiss();
			return;
		}
		if (notClose) {
			return;
		}
		handleClose();
	};

	const panResponderRef = useRef(null);
	if (!panResponderRef.current) {
		panResponderRef.current = PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponder: (_, { dy }) => dy > 5,
			onPanResponderMove: (_, { dy }) => {
				if (dy > 0) translateY.setValue(dy);
			},
			onPanResponderRelease: (_, { dy, vy }) => {
				if (dy > DISMISS_THRESHOLD || vy > 0.5) {
					closeRef.current();
				} else {
					Animated.spring(translateY, {
						toValue: 0,
						stiffness: 400,
						damping: 30,
						useNativeDriver: true,
					}).start();
				}
			},
		});
	}

	useEffect(() => {
		const metrics = Keyboard.metrics?.();
		if (metrics?.height) {
			keyboardOffset.setValue(-metrics.height);
			isKeyboardVisible.current = true;
		}

		Animated.parallel([
			Animated.spring(translateY, {
				toValue: 0,
				stiffness: 400,
				damping: 40,
				useNativeDriver: true,
			}),
			Animated.timing(backdropOpacity, {
				toValue: 0.55,
				duration: 200,
				useNativeDriver: true,
			}),
		]).start();

		const showEvt = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
		const hideEvt = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

		const showSub = Keyboard.addListener(showEvt, (e) => {
			isKeyboardVisible.current = true;
			Animated.timing(keyboardOffset, {
				toValue: -(e.endCoordinates.height - KEYBOARD_OVERLAP),
				duration: Platform.OS === "ios" ? e.duration || 250 : 200,
				useNativeDriver: true,
			}).start();
		});

		const hideSub = Keyboard.addListener(hideEvt, (e) => {
			isKeyboardVisible.current = false;
			Animated.timing(keyboardOffset, {
				toValue: 0,
				duration: Platform.OS === "ios" ? e?.duration || 250 : 200,
				useNativeDriver: true,
			}).start();
		});

		return () => {
			showSub.remove();
			hideSub.remove();
		};
	}, []);

	const styles = StyleSheet.create({
		backdrop: {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
		},
		popup: {
			borderTopLeftRadius: 30,
			borderTopRightRadius: 30,
			backgroundColor: theme.colors.card1,
			overflow: "hidden",
			elevation: 10,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: -2 },
			shadowOpacity: 0.2,
			shadowRadius: 6,
		},
		pillWrapper: { alignItems: "center", paddingTop: 12, paddingBottom: 8 },
		pill: { width: 40, height: 4, borderRadius: 2, backgroundColor: theme.colors.divider1 },
	});

	return (
		<Modal
			transparent
			visible={true}
			animationType="none"
			onRequestClose={handleClose}
			statusBarTranslucent
		>
			<Animated.View style={{ flex: 1, justifyContent: "flex-end" }}>
				<TouchableWithoutFeedback onPress={handleBackdropPress}>
					<Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
				</TouchableWithoutFeedback>

				<Animated.View
					style={[
						styles.popup,
						{ transform: [{ translateY: Animated.add(translateY, keyboardOffset) }] },
					]}
				>
					<Animated.View {...panResponderRef.current.panHandlers} style={styles.pillWrapper}>
						<Animated.View style={styles.pill} />
					</Animated.View>

					<Component />
				</Animated.View>
			</Animated.View>
		</Modal>
	);
};

export default BottomPopup;
