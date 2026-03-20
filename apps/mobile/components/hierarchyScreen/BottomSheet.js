import React, { useEffect, useRef } from "react";
import {
	View,
	StyleSheet,
	Modal,
	TouchableWithoutFeedback,
	Animated,
	PanResponder,
	Dimensions,
	Keyboard,
} from "react-native";
import { useTheme } from "@innomate/theme";
import { RootSiblingParent } from "react-native-root-siblings";

const SCREEN_HEIGHT = Dimensions.get("window").height;
const DISMISS_THRESHOLD = 120;

const BottomSheet = ({ visible, onClose, children, fullHeight = false }) => {
	const { theme } = useTheme();
	const height = fullHeight ? SCREEN_HEIGHT * 0.82 : SCREEN_HEIGHT * 0.78;
	const translateY = useRef(new Animated.Value(height)).current;
	const backdropOpacity = useRef(new Animated.Value(0)).current;
	const panResponderRef = useRef(null);
	const closeRef = useRef(null);

	// Keep closeRef always up to date
	closeRef.current = close;
	if (!panResponderRef.current) {
		panResponderRef.current = PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponder: (_, { dy }) => dy > 5,
			onPanResponderMove: (_, { dy }) => {
				if (dy > 0) translateY.setValue(dy);
			},
			onPanResponderRelease: (_, { dy, vy }) => {
				if (dy > DISMISS_THRESHOLD || vy > 0.5) {
					close();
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
		if (visible) {
			translateY.setValue(height);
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
		}
	}, [visible]);

	const close = () => {
		Keyboard.dismiss();
		Animated.parallel([
			Animated.timing(translateY, { toValue: height, duration: 250, useNativeDriver: true }),
			Animated.timing(backdropOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
		]).start(() => onClose?.());
	};
	const panResponder = useRef(
		PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onMoveShouldSetPanResponder: (_, { dy }) => dy > 5,
			onPanResponderMove: (_, { dy }) => {
				if (dy > 0) translateY.setValue(dy);
			},
			onPanResponderRelease: (_, { dy, vy }) => {
				if (dy > DISMISS_THRESHOLD || vy > 0.5) {
					close();
				} else {
					Animated.spring(translateY, {
						toValue: 0,
						stiffness: 400,
						damping: 30,
						useNativeDriver: true,
					}).start();
				}
			},
		}),
	).current;

	if (!visible) return null;

	return (
		<Modal
			transparent
			visible={visible}
			animationType="none"
			onRequestClose={close}
			statusBarTranslucent
		>
			<RootSiblingParent>
				<View style={styles.overlay}>
					<TouchableWithoutFeedback onPress={close}>
						<Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
					</TouchableWithoutFeedback>

					<Animated.View
						style={[
							styles.sheet,
							{
								height,
								backgroundColor: theme.colors.card1,
								transform: [{ translateY }],
							},
						]}
					>
						<View {...panResponderRef.current.panHandlers} style={styles.pillWrapper}>
							<View style={[styles.pill, { backgroundColor: theme.colors.divider1 }]} />
						</View>
						<View style={styles.content}>{children}</View>
					</Animated.View>
				</View>
			</RootSiblingParent>
		</Modal>
	);
};

const styles = StyleSheet.create({
	overlay: { flex: 1, justifyContent: "flex-end" },
	backdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(15,8,0,1)",
	},
	sheet: {
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		overflow: "hidden",
		shadowColor: "#000",
		shadowOffset: { width: 0, height: -4 },
		shadowOpacity: 0.15,
		shadowRadius: 12,
		elevation: 20,
	},
	pillWrapper: { alignItems: "center", paddingTop: 12, paddingBottom: 8 },
	pill: { width: 40, height: 4, borderRadius: 2 },
	content: { flex: 1 },
});

export default BottomSheet;
