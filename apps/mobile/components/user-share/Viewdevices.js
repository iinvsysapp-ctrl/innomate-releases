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
import { RootSiblingParent } from "react-native-root-siblings";
import { useTheme } from "@innomate/theme";
import SelectedDevicesPanel from "./SelectedDevicesPanel";
import ExportStatisticsPanel from "../../Analytics/Components/exportStatisticsPanel";
import { elementProps } from "@packages/shared";

const BREAKPOINT_XL = 1280;

export default function Viewdevices({
	selectedDevices = [],
	selectedHierarchyCount = 0,
	onRemove = () => {},
	onResetSelection = () => {},
	users = "",
	onUsersChange = () => {},
	userNameError = "",
	selectedRole = "2",
	onRoleChange = () => {},
	permissionOptions = [],
	onShare = () => {},
	onCancel = () => {},
	onPanelClosed = () => {},
	sharing = false,
	shareLocked = false,
	module = "",
	// Statistics-specific
	downloadTabs = [],
	onDownload = () => {},
	downloading = false,
	// QR-specific
	showQRCode = false,
	setShowQRCode = () => {},
	onGenerateQR = () => {},
	deviceTimeZone,
}) {
	const { theme } = useTheme();
	// ── Responsive ───────────────────────────────────────────────────────────
	const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);
	useEffect(() => {
		const sub = Dimensions.addEventListener("change", ({ window }) =>
			setScreenWidth(window.width),
		);
		return () => sub?.remove();
	}, []);
	const isXl = screenWidth >= BREAKPOINT_XL;

	// ── State ────────────────────────────────────────────────────────────────
	const [isPanelOpen, setIsPanelOpen] = useState(false);
	const [showResetConfirm, setShowResetConfirm] = useState(false);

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
			onPanelClosed();
		}
	}, [selectedDevices.length, hierarchyCount, onPanelClosed]);

	// ── Swipe-reveal animation ────────────────────────────────────────────────
	const swipeAnim = useRef(new Animated.Value(0)).current;
	useEffect(() => {
		Animated.timing(swipeAnim, {
			toValue: showResetConfirm ? -80 : 0,
			duration: 200,
			useNativeDriver: true,
		}).start();
	}, [showResetConfirm]);

	// ── Sheet animations ──────────────────────────────────────────────────────
	const { height: SCREEN_H } = Dimensions.get("window");
	const sheetAnim = useRef(new Animated.Value(SCREEN_H)).current;
	const backdropAnim = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		if (isPanelOpen) {
			Animated.parallel([
				Animated.timing(sheetAnim, { toValue: 0, duration: 280, useNativeDriver: true }),
				Animated.timing(backdropAnim, { toValue: 1, duration: 280, useNativeDriver: true }),
			]).start();
		} else {
			Animated.parallel([
				Animated.timing(sheetAnim, { toValue: SCREEN_H, duration: 260, useNativeDriver: true }),
				Animated.timing(backdropAnim, { toValue: 0, duration: 260, useNativeDriver: true }),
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

	const isStatistics = module === "statistics";

	const closeSheet = () => {
		setIsPanelOpen(false);
		!isStatistics && onCancel();
	};

	return (
		<>
			{/* ── Floating selection bar ── */}
			<View style={[styles.barWrapper, { borderRadius: btnRadius }]}>
				{/* Reset row (revealed on swipe) */}
				<View style={styles.resetRow}>
					<TouchableOpacity
						{...elementProps("Viewdevices_Button1")}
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

				{/* Animated bar */}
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
					<View style={styles.barLabels}>
						<Text numberOfLines={1} style={styles.selectionLabel}>
							{selectionLabel}
						</Text>
						<Text numberOfLines={1} style={styles.hierarchyLabel}>
							{hierarchyLabel}
						</Text>
					</View>

					{/* Action button */}
					<TouchableOpacity
						{...elementProps("Viewdevices_Button2")}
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

					{/* X / reset toggle */}
					<TouchableOpacity
						{...elementProps("Viewdevices_Button3")}
						onPress={() => setShowResetConfirm((prev) => !prev)}
						style={styles.closeBarBtn}
						hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
					>
						<Text style={styles.closeBarText}>✕</Text>
					</TouchableOpacity>
				</Animated.View>
			</View>

			{/* ── Bottom-sheet Modal ── */}
			<Modal
				visible={isPanelOpen}
				transparent
				animationType="none"
				onRequestClose={closeSheet}
				statusBarTranslucent
			>
				<RootSiblingParent>
					{/* Backdrop */}
					<Animated.View
						style={[styles.backdrop, { opacity: backdropAnim }]}
						pointerEvents={isPanelOpen ? "auto" : "none"}
					>
						<TouchableOpacity
							{...elementProps("Viewdevices_CloseSheet_Button")}
							style={StyleSheet.absoluteFill}
							activeOpacity={1}
							onPress={closeSheet}
						/>
					</Animated.View>

					{/* Sheet */}
					<Animated.View style={[styles.sheet, { transform: [{ translateY: sheetAnim }] }]}>
						{isStatistics ? (
							<ExportStatisticsPanel
								selectedDevices={selectedDevices}
								onRemove={onRemove}
								onDownload={onDownload}
								downloading={downloading}
								onCancel={closeSheet}
								downloadTabs={downloadTabs}
								isMobileSheet
								deviceTimeZone={deviceTimeZone}
							/>
						) : (
							<SelectedDevicesPanel
								selectedDevices={selectedDevices}
								onRemove={onRemove}
								users={users}
								onUsersChange={onUsersChange}
								userNameError={userNameError}
								selectedRole={selectedRole}
								onRoleChange={onRoleChange}
								permissionOptions={permissionOptions}
								onShare={onShare}
								sharing={sharing}
								shareLocked={shareLocked}
								onCancel={closeSheet}
								module={module}
								isMobileSheet
								showQRCode={showQRCode}
								setShowQRCode={setShowQRCode}
								onGenerateQR={onGenerateQR}
							/>
						)}
					</Animated.View>
				</RootSiblingParent>
			</Modal>
		</>
	);
}

const { height: SCREEN_H } = Dimensions.get("window");

const styles = StyleSheet.create({
	barWrapper: {
		width: "100%",
		overflow: "hidden",
		position: "relative",
	},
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
		backgroundColor: "rgba(254,202,202,0.8)",
	},
	removeBtn: {
		paddingHorizontal: 12,
		paddingVertical: 4,
	},
	removeBtnText: {
		color: "#e11d48",
		fontSize: 14,
		fontWeight: "600",
	},
	bar: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 16,
		paddingVertical: 10,
		gap: 12,
	},
	barLabels: {
		flex: 1,
		minWidth: 0,
	},
	selectionLabel: {
		fontSize: 13,
		fontWeight: "600",
		color: "#44403c",
	},
	hierarchyLabel: {
		fontSize: 11,
		color: "#78716c",
		marginTop: 1,
	},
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
	backdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0,0,0,0.35)",
		zIndex: 40,
	},
	sheet: {
		position: "absolute",
		top: "30%",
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
