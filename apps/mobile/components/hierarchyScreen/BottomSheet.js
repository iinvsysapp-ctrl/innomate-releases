import React, { useEffect, useRef, useState } from "react";
import {
	View,
	StyleSheet,
	Modal,
	TouchableWithoutFeedback,
	Animated,
	PanResponder,
	Dimensions,
	Keyboard,
	Platform,
} from "react-native";
import { useTheme } from "@innomate/theme";
import { RootSiblingParent } from "react-native-root-siblings";

const SCREEN_HEIGHT = Dimensions.get("window").height;
const DISMISS_THRESHOLD = 120;
const MAX_SHEET_HEIGHT = SCREEN_HEIGHT * 0.88;

const BottomSheet = ({ visible, onClose, children, fullHeight = false }) => {
	const { theme } = useTheme();
	const [sheetHeight, setSheetHeight] = useState(0);
	const [kbHeight, setKbHeight] = useState(0);

	const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
	const backdropOpacity = useRef(new Animated.Value(0)).current;
	const panResponderRef = useRef(null);
	const closeRef = useRef(null);
	closeRef.current = close;

	// Track keyboard height — passed to children so they can adjust their scroll area
	useEffect(() => {
		const showEv = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
		const hideEv = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
		const s1 = Keyboard.addListener(showEv, (e) => setKbHeight(e.endCoordinates.height));
		const s2 = Keyboard.addListener(hideEv, () => setKbHeight(0));
		return () => {
			s1.remove();
			s2.remove();
		};
	}, []);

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
		if (visible && sheetHeight > 0) {
			translateY.setValue(SCREEN_HEIGHT);
			Animated.parallel([
				Animated.spring(translateY, {
					toValue: 0,
					stiffness: 400,
					damping: 40,
					useNativeDriver: true,
				}),
				Animated.timing(backdropOpacity, { toValue: 0.55, duration: 200, useNativeDriver: true }),
			]).start();
		}
	}, [visible, sheetHeight]);

	function close() {
		Keyboard.dismiss();
		Animated.parallel([
			Animated.timing(translateY, {
				toValue: SCREEN_HEIGHT,
				duration: 250,
				useNativeDriver: true,
			}),
			Animated.timing(backdropOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
		]).start(() => onClose?.());
	}

	if (!visible) return null;

	// Sheet never moves when keyboard appears — stays at its measured height.
	// Children receive keyboardHeight prop to adjust their own scroll area.
	const sheetH = fullHeight ? MAX_SHEET_HEIGHT : Math.min(sheetHeight, MAX_SHEET_HEIGHT);

	// Inject keyboardHeight into direct child so it can shrink its scroll area
	const childWithKb = React.isValidElement(children)
		? React.cloneElement(children, { keyboardHeight: kbHeight })
		: children;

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

					{/* Invisible measurement pass */}
					{sheetHeight === 0 && (
						<View
							style={styles.measureContainer}
							onLayout={(e) => setSheetHeight(e.nativeEvent.layout.height)}
						>
							<View style={styles.pillWrapper}>
								<View style={[styles.pill, { backgroundColor: theme.colors.divider1 }]} />
							</View>
							<View style={styles.measureContent}>{children}</View>
						</View>
					)}

					{/* Real sheet — fixed height, never moves with keyboard */}
					{sheetH > 0 && (
						<Animated.View
							style={[
								styles.sheet,
								{
									height: sheetH,
									backgroundColor: theme.colors.card1,
									transform: [{ translateY }],
								},
							]}
						>
							<View {...panResponderRef.current.panHandlers} style={styles.pillWrapper}>
								<View style={[styles.pill, { backgroundColor: theme.colors.divider1 }]} />
							</View>
							<View style={styles.content}>{childWithKb}</View>
						</Animated.View>
					)}
				</View>
			</RootSiblingParent>
		</Modal>
	);
};

const styles = StyleSheet.create({
	overlay: { flex: 1, justifyContent: "flex-end" },
	backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(15,8,0,1)" },
	measureContainer: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		opacity: 0,
		maxHeight: MAX_SHEET_HEIGHT,
	},
	measureContent: { flexShrink: 1 },
	sheet: {
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		overflow: "hidden",
		elevation: 20,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: -4 },
		shadowOpacity: 0.15,
		shadowRadius: 12,
	},
	pillWrapper: { alignItems: "center", paddingTop: 12, paddingBottom: 8 },
	pill: { width: 40, height: 4, borderRadius: 2 },
	content: { flex: 1 },
});

export default BottomSheet;
