/**
 * Viewdevices – React Native conversion
 *
 * Web source: Viewdevices (framer-motion + Tailwind + lucide-react + react-icons)
 * Converts:
 *  • motion.div  animate={{ x }}  swipe-to-reveal  → Animated.Value translateX
 *  • AnimatePresence bottom-sheet  y:"100%" → 0    → Animated.Value translateY in Modal
 *  • Backdrop fade (opacity 0 → 1)                 → Animated.Value opacity
 *  • lucide X icon                                 → Text "✕"
 *  • MdKeyboardDoubleArrowRight                    → Text "»"
 *  • xl:hidden (only shown on mobile/non-xl)       → Dimensions breakpoint check
 *  • Tailwind classes                              → StyleSheet
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
	Animated,
	Dimensions,
	Modal,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
} from "react-native";
import { useTheme } from "@innomate/theme";
import SelectedDevicesPanel from "./SelectedDevicesPanel";

const BREAKPOINT_XL = 1280;

export default function Viewdevices({
	selectedDevices = [],
	selectedHierarchyCount = 0,
	onRemove = () => {},
	onResetSelection = () => {},
	users = "",
	onUsersChange = () => {},
	selectedRole = "2",
	onRoleChange = () => {},
	permissionOptions = [],
	onShare = () => {},
	onCancel = () => {},
	sharing = false,
}) {
	const { theme } = useTheme();

	// ── Responsive: hidden on xl (mirrors xl:hidden) ────────────────────────
	const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);
	useEffect(() => {
		const sub = Dimensions.addEventListener("change", ({ window }) =>
			setScreenWidth(window.width),
		);
		return () => sub?.remove();
	}, []);
	const isXl = screenWidth >= BREAKPOINT_XL;

	// ── Local state ─────────────────────────────────────────────────────────
	const [isPanelOpen, setIsPanelOpen] = useState(false);
	const [showResetConfirm, setShowResetConfirm] = useState(false);

	// ── Derived labels ───────────────────────────────────────────────────────
	// const hierarchyCount = useMemo(() => {
	// 	const unique = new Set(
	// 		selectedDevices.map((d) => d?.breadcrumb || d?.parent_id || "").filter(Boolean),
	// 	);
	// 	return unique.size;
	// }, [selectedDevices]);
	const hierarchyCount = useMemo(() => {
		if (selectedHierarchyCount > 0) return selectedHierarchyCount;
		const uniqueHierarchy = new Set(
			selectedDevices
				.map((device) => device?.breadcrumb || device?.parent_id || "")
				.filter(Boolean),
		);
		return uniqueHierarchy.size;
	}, [selectedDevices, selectedHierarchyCount]);

	const selectionLabel = `${selectedDevices.length} Device${
		selectedDevices.length === 1 ? "" : "s"
	} Selected`;
	const hierarchyLabel = `Across ${hierarchyCount} Hierarch${
		hierarchyCount === 1 ? "y" : "ies"
	}`;

	// ── Auto-close panel when selections are cleared (after successful share) ──
	useEffect(() => {
		if (selectedDevices.length === 0 && hierarchyCount === 0) {
			setIsPanelOpen(false);
			setShowResetConfirm(false);
		}
	}, [selectedDevices.length, hierarchyCount]);

	// ── Swipe-reveal animation (mirrors motion.div animate={{ x }}) ──────────
	const swipeAnim = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		Animated.timing(swipeAnim, {
			toValue: showResetConfirm ? -80 : 0,
			duration: 200,
			useNativeDriver: true,
		}).start();
	}, [showResetConfirm]);

	// ── Bottom-sheet slide animation (mirrors y:"100%" → 0) ─────────────────
	const { height: SCREEN_H } = Dimensions.get("window");
	const sheetAnim = useRef(new Animated.Value(SCREEN_H)).current;
	const backdropAnim = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		if (isPanelOpen) {
			Animated.parallel([
				Animated.timing(sheetAnim, {
					toValue: 0,
					duration: 280,
					useNativeDriver: true,
				}),
				Animated.timing(backdropAnim, {
					toValue: 1,
					duration: 280,
					useNativeDriver: true,
				}),
			]).start();
		} else {
			Animated.parallel([
				Animated.timing(sheetAnim, {
					toValue: SCREEN_H,
					duration: 260,
					useNativeDriver: true,
				}),
				Animated.timing(backdropAnim, {
					toValue: 0,
					duration: 260,
					useNativeDriver: true,
				}),
			]).start();
		}
	}, [isPanelOpen]);

	// ── Theme tokens ─────────────────────────────────────────────────────────
	const primaryBrand = theme?.colors?.primaryBrand || "#C9A35F";
	const textButton = theme?.colors?.textButton || "#ffffff";
	const btnRadius = theme?.buttons?.borderRadius || 12;

	// ── Match web behavior: render if either devices or hierarchy is selected ─
	if (selectedDevices.length === 0 && hierarchyCount === 0) return null;

	// ── Hidden on xl screens (mirrors xl:hidden) ─────────────────────────────
	if (isXl) return null;

	// ── Close sheet helper ────────────────────────────────────────────────────
	const closeSheet = () => {
		setIsPanelOpen(false);
		onCancel();
	};

	return (
		<>
			{/* ── Floating bar ───────────────────────────────────────────────── */}
			<View style={[styles.barWrapper, { borderRadius: btnRadius }]}>
				{/* Swipe-reveal reset row (sits behind the animated bar) */}
				<View style={styles.resetRow}>
					<TouchableOpacity
						onPress={() => {
							onResetSelection();
							setShowResetConfirm(false);
							setIsPanelOpen(false);
						}}
						style={styles.removeBtn}
					>
						<Text style={styles.removeBtnText}>Remove</Text>
					</TouchableOpacity>
				</View>

				{/* Animated sliding bar */}
				<Animated.View
					style={[
						styles.bar,
						{
							backgroundColor: "#FCF4E4",
							borderRadius: btnRadius,
							transform: [{ translateX: swipeAnim }],
						},
					]}
				>
					{/* Labels */}
					<View style={styles.barLabels}>
						<Text numberOfLines={1} style={styles.selectionLabel}>
							{selectionLabel}
						</Text>
						<Text numberOfLines={1} style={styles.hierarchyLabel}>
							{hierarchyLabel}
						</Text>
					</View>

					{/* Next button */}
					<TouchableOpacity
						onPress={() => {
							setShowResetConfirm(false);
							setIsPanelOpen(true);
						}}
						style={[styles.nextBtn, { backgroundColor: primaryBrand }]}
						activeOpacity={0.8}
					>
						<Text style={[styles.nextBtnText, { color: textButton }]}>Next</Text>
						{/* <Text style={[styles.nextArrow, { color: textButton }]}>»</Text> */}
					</TouchableOpacity>

					{/* X / toggle reset */}
					<TouchableOpacity
						onPress={() => setShowResetConfirm((prev) => !prev)}
						style={styles.closeBarBtn}
						hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
					>
						<Text style={styles.closeBarText}>✕</Text>
					</TouchableOpacity>
				</Animated.View>
			</View>

			{/* ── Bottom-sheet Modal ──────────────────────────────────────────── */}
			<Modal
				visible={isPanelOpen}
				transparent
				animationType="none"
				onRequestClose={closeSheet}
				statusBarTranslucent
			>
				{/* Backdrop */}
				<Animated.View
					style={[styles.backdrop, { opacity: backdropAnim }]}
					pointerEvents={isPanelOpen ? "auto" : "none"}
				>
					<TouchableOpacity
						style={StyleSheet.absoluteFill}
						activeOpacity={1}
						onPress={closeSheet}
					/>
				</Animated.View>

				{/* Sheet */}
				<Animated.View style={[styles.sheet, { transform: [{ translateY: sheetAnim }] }]}>
					<SelectedDevicesPanel
						selectedDevices={selectedDevices}
						onRemove={onRemove}
						users={users}
						onUsersChange={onUsersChange}
						selectedRole={selectedRole}
						onRoleChange={onRoleChange}
						permissionOptions={permissionOptions}
						onShare={onShare}
						sharing={sharing}
						onCancel={closeSheet}
						isMobileSheet
					/>
				</Animated.View>
			</Modal>
		</>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const { height: SCREEN_H } = Dimensions.get("window");

const styles = StyleSheet.create({
	// ── Floating bar container ────────────────────────────────────────────
	barWrapper: {
		width: "100%",
		overflow: "hidden",
		position: "relative",
	},

	// ── Reset row (revealed on swipe) ─────────────────────────────────────
	resetRow: {
		position: "absolute",
		top: 0,
		bottom: 0,
		right: 0,
		left: 0,
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "flex-end",
		paddingRight: 12,
		backgroundColor: "rgba(254,202,202,0.8)", // rose-100/80
	},
	removeBtn: {
		paddingHorizontal: 12,
		paddingVertical: 4,
	},
	removeBtnText: {
		color: "#e11d48", // rose-600
		fontSize: 14,
		fontWeight: "600",
	},

	// ── Animated sliding bar ──────────────────────────────────────────────
	bar: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 16,
		paddingVertical: 10,
		gap: 12,
	},

	// ── Labels ────────────────────────────────────────────────────────────
	barLabels: {
		flex: 1,
		minWidth: 0,
	},
	selectionLabel: {
		fontSize: 13,
		fontWeight: "600",
		color: "#44403c", // stone-700
	},
	hierarchyLabel: {
		fontSize: 11,
		color: "#78716c", // stone-500
		marginTop: 1,
	},

	// ── Next button ───────────────────────────────────────────────────────
	nextBtn: {
		flexDirection: "row",
		alignItems: "center",
		gap: 4,
		borderRadius: 999,
		paddingHorizontal: 20,
		paddingVertical: 6,
		flexShrink: 0,
	},
	nextBtnText: {
		fontSize: 12,
		fontWeight: "600",
	},
	nextArrow: {
		fontSize: 13,
		fontWeight: "700",
	},

	// ── Close / toggle X button ───────────────────────────────────────────
	closeBarBtn: {
		width: 32,
		height: 32,
		borderRadius: 16,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	closeBarText: {
		fontSize: 14,
		color: "#78716c",
	},

	// ── Modal backdrop ────────────────────────────────────────────────────
	backdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0,0,0,0.35)",
		zIndex: 40,
	},

	// ── Bottom sheet ──────────────────────────────────────────────────────
	sheet: {
		position: "absolute",
		top: "15%",
		left: 0,
		right: 0,
		bottom: 0,
		maxHeight: SCREEN_H * 0.92,
		backgroundColor: "#fff",
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
		overflow: "hidden",
		zIndex: 50,
		shadowColor: "#000",
		shadowOpacity: 0.18,
		shadowRadius: 20,
		shadowOffset: { width: 0, height: -4 },
		elevation: 12,
	},
});
