// components/deviceMonitoringScreen/BottomSheet.js

import React, { useEffect, useRef } from "react";
import {
	Modal,
	View,
	Text,
	Pressable,
	ScrollView,
	StyleSheet,
	Animated,
	Dimensions,
	TouchableOpacity,
} from "react-native";
import { useTheme } from "@packages/shared";
import InspectorPanel from "./InspectorPanel";

const SCREEN_HEIGHT = Dimensions.get("window").height;
const SHEET_MAX_HEIGHT = SCREEN_HEIGHT * 0.88; // matches web's maxHeight: "88%"

const BottomSheet = ({ device, open, onClose }) => {
	const { theme } = useTheme();

	// Slide animation — mirrors web's translateY(0) ↔ translateY(100%)
	const translateY = useRef(new Animated.Value(SHEET_MAX_HEIGHT)).current;

	useEffect(() => {
		Animated.spring(translateY, {
			toValue: open ? 0 : SHEET_MAX_HEIGHT,
			useNativeDriver: true,
			damping: 20, // matches cubic-bezier(0.32,0.72,0,1) feel
			stiffness: 200,
			mass: 0.8,
		}).start();
	}, [open]);

	return (
		<Modal
			visible={open}
			transparent
			animationType="none" // we handle animation ourselves
			statusBarTranslucent
			onRequestClose={onClose}
		>
			{/* Backdrop — matches web's rgba(0,0,0,0.35) */}
			<Pressable style={styles.backdrop} onPress={onClose} />

			{/* Sheet */}
			<Animated.View
				style={[
					styles.sheet,
					{
						backgroundColor: theme.colors.card1,
						maxHeight: SHEET_MAX_HEIGHT,
						transform: [{ translateY }],
					},
				]}
			>
				{/* Drag handle — matches web's 36×4 bar */}
				<View style={styles.handleWrap}>
					<View
						style={[
							styles.handle,
							{
								backgroundColor: theme.mode === "dark" ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.15)",
							},
						]}
					/>
				</View>

				{/* Content */}
				<View style={styles.content}>
					{device ? (
						<InspectorPanel device={device} />
					) : (
						<View style={styles.emptyWrap}>
							<Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
								No device selected
							</Text>
						</View>
					)}
				</View>
			</Animated.View>
		</Modal>
	);
};

export default BottomSheet;

const styles = StyleSheet.create({
	// Backdrop — covers full screen behind sheet
	backdrop: {
		position: "absolute",
		top: 0,
		left: 0,
		right: 0,
		bottom: 0,
		backgroundColor: "rgba(0,0,0,0.35)",
	},

	// Sheet — anchored to bottom, rounded top corners
	sheet: {
		position: "absolute",
		bottom: 0,
		left: 0,
		right: 0,
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		paddingTop: 8,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: -4 },
		shadowOpacity: 0.12,
		shadowRadius: 32,
		elevation: 12,
	},

	// Drag handle bar
	handleWrap: {
		alignItems: "center",
		paddingBottom: 4,
	},
	handle: {
		width: 36,
		height: 4,
		borderRadius: 2,
	},

	// Flex content area
	content: {
		flex: 1,
		overflow: "hidden",
	},

	emptyWrap: {
		flex: 1,
		alignItems: "center",
		justifyContent: "center",
		paddingVertical: 48,
	},
	emptyText: {
		fontSize: 13,
	},
});
