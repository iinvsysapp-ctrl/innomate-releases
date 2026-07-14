// components/BottomPopup.jsx
// React Native equivalent of the web BottomSheet component.
// Drop-in replacement — accepts the same props: { open, onClose, children }
// Also re-exports a typed helper for the CostSavings usage pattern.

import React, { useEffect, useRef } from "react";
import {
	Modal,
	View,
	Text,
	TouchableOpacity,
	TouchableWithoutFeedback,
	Animated,
	PanResponder,
	ScrollView,
	StyleSheet,
	Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@packages/shared";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const DISMISS_THRESHOLD = 120;
const DISMISS_VELOCITY = 0.5;

/**
 * BottomPopup
 *
 * Props:
 *   open       {boolean}   — controls visibility
 *   onClose    {function}  — called when backdrop, ✕, or drag-to-dismiss fires
 *   children   {ReactNode} — content rendered inside the sheet
 *   maxHeight  {number}    — max sheet height as a fraction of screen (default 0.85)
 *   showHandle {boolean}   — show the drag handle bar (default true)
 *   showClose  {boolean}   — show the ✕ close button (default true)
 *   title      {string}    — optional title text in the header
 */
export default function BottomPopup({
	open,
	onClose,
	children,
	maxHeight = 0.9,
	minHeight = 0.75,
	showHandle = true,
	showClose = true,
	title,
}) {
	const { theme } = useTheme();
	const insets = useSafeAreaInsets();

	// Open/close slide animation (unrelated to drag gesture)
	const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
	const backdropOpacity = useRef(new Animated.Value(0)).current;

	// Drag-to-dismiss offset — kept separate from translateY so the two
	// animations never fight each other; combined only at render time.
	const dragY = useRef(new Animated.Value(0)).current;

	const onCloseRef = useRef(onClose);
	onCloseRef.current = onClose;

	useEffect(() => {
		if (open) {
			// Reset any leftover drag offset from a previous open/close cycle
			dragY.setValue(0);

			// Slide up + fade backdrop in
			Animated.parallel([
				Animated.spring(translateY, {
					toValue: 0,
					damping: 20,
					stiffness: 200,
					mass: 0.8,
					useNativeDriver: true,
				}),
				Animated.timing(backdropOpacity, {
					toValue: 1,
					duration: 250,
					useNativeDriver: true,
				}),
			]).start();
		} else {
			// Slide down + fade backdrop out
			Animated.parallel([
				Animated.timing(translateY, {
					toValue: SCREEN_HEIGHT,
					duration: 300,
					useNativeDriver: true,
				}),
				Animated.timing(backdropOpacity, {
					toValue: 0,
					duration: 250,
					useNativeDriver: true,
				}),
			]).start();
		}
	}, [open]);

	// ── Drag-to-dismiss ─────────────────────────────────────────────────────
	// Attached only to the handle + header row (not the ScrollView body) so
	// dragging the sheet down never intercepts normal content scrolling.
	const panResponderRef = useRef(null);
	if (!panResponderRef.current) {
		panResponderRef.current = PanResponder.create({
			onStartShouldSetPanResponder: () => true,
			onStartShouldSetPanResponderCapture: () => true,
			onMoveShouldSetPanResponder: (_, { dy }) => Math.abs(dy) > 5,
			onMoveShouldSetPanResponderCapture: (_, { dy }) => Math.abs(dy) > 5,
			onPanResponderMove: (_, { dy }) => {
				if (dy > 0) dragY.setValue(dy);
			},
			onPanResponderRelease: (_, { dy, vy }) => {
				if (dy > DISMISS_THRESHOLD || vy > DISMISS_VELOCITY) {
					// Finish the gesture visually, then let the parent flip `open`
					Animated.timing(dragY, {
						toValue: SCREEN_HEIGHT,
						duration: 200,
						useNativeDriver: true,
					}).start(() => onCloseRef.current?.());
				} else {
					Animated.spring(dragY, {
						toValue: 0,
						stiffness: 400,
						damping: 30,
						useNativeDriver: true,
					}).start();
				}
			},
			onPanResponderTerminate: () => {
				Animated.spring(dragY, {
					toValue: 0,
					stiffness: 400,
					damping: 30,
					useNativeDriver: true,
				}).start();
			},
		});
	}

	// Keep Modal mounted so the slide-out animation can play
	return (
		<Modal
			visible={open}
			transparent
			animationType="none"
			statusBarTranslucent
			onRequestClose={onClose}
		>
			{/* Backdrop */}
			<TouchableWithoutFeedback onPress={onClose}>
				<Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]} />
			</TouchableWithoutFeedback>

			{/* Sheet */}
			<Animated.View
				style={[
					styles.sheet,
					{
						backgroundColor: theme?.colors?.card1 ?? "#fff",
						minHeight: SCREEN_HEIGHT * minHeight,
						maxHeight: SCREEN_HEIGHT * maxHeight,
						paddingBottom: insets.bottom,
						transform: [{ translateY: Animated.add(translateY, dragY) }],
					},
				]}
			>
				{/* Drag handle */}
				{showHandle && (
					<View {...panResponderRef.current.panHandlers} style={styles.handleWrap}>
						<View
							style={[styles.handle, { backgroundColor: theme?.colors?.divider1 ?? "#D4C9B0" }]}
						/>
					</View>
				)}

				{/* Optional header row with title + close button */}
				{(showClose || title) && (
					<View {...panResponderRef.current.panHandlers} style={styles.headerRow}>
						{title ? (
							<Text style={[styles.titleText, { color: theme?.colors?.textPrimary ?? "#111" }]}>
								{title}
							</Text>
						) : (
							<View style={{ flex: 1 }} />
						)}
						{showClose && (
							<TouchableOpacity
								onPress={onClose}
								hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
								style={[
									styles.closeBtn,
									{
										backgroundColor: theme?.colors?.card2 ?? "#f0ece4",
										borderColor: theme?.colors?.divider1 ?? "#ddd",
									},
								]}
							>
								<Text style={[styles.closeBtnText, { color: theme?.colors?.textSecondary ?? "#888" }]}>
									✕
								</Text>
							</TouchableOpacity>
						)}
					</View>
				)}

				{/* Scrollable body */}
				<ScrollView
					style={{ flex: 1 }}
					showsVerticalScrollIndicator={false}
					keyboardShouldPersistTaps="handled"
					contentContainerStyle={styles.body}
				>
					{children}
				</ScrollView>
			</Animated.View>
		</Modal>
	);
}

const styles = StyleSheet.create({
	backdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0,0,0,0.4)",
	},
	sheet: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		borderTopLeftRadius: 20,
		borderTopRightRadius: 20,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: -8 },
		shadowOpacity: 0.2,
		shadowRadius: 20,
		elevation: 20,
	},
	handleWrap: {
		alignItems: "center",
		paddingTop: 12,
		paddingBottom: 4,
	},
	handle: {
		width: 40,
		height: 4,
		borderRadius: 2,
	},
	headerRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingTop: 8,
		paddingBottom: 4,
	},
	titleText: {
		flex: 1,
		fontSize: 15,
		fontWeight: "700",
		letterSpacing: -0.2,
	},
	closeBtn: {
		width: 28,
		height: 28,
		borderRadius: 14,
		borderWidth: 1,
		alignItems: "center",
		justifyContent: "center",
	},
	closeBtnText: {
		fontSize: 14,
		lineHeight: 18,
	},
	body: {
		flexGrow: 1,
	},
});
