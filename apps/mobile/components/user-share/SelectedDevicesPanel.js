/**
 * SelectedDevicesPanel – React Native conversion
 *
 * Web source: SelectedDevicesPanel (framer-motion + Tailwind)
 * Converts:
 *  • framer-motion animations  → Animated API
 *  • AnimatePresence           → conditional render + Animated
 *  • Tailwind classes          → StyleSheet
 *  • lucide-react icons        → unicode/emoji fallbacks (swap for
 *                                react-native-vector-icons if preferred)
 *  • window.matchMedia xl      → Dimensions + addEventListener
 *  • Fixed overlay drawer      → Modal (bottom-sheet on mobile,
 *                                side-panel on xl screens)
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
	Animated,
	Button,
	Dimensions,
	FlatList,
	Modal,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { useTheme } from "@innomate/theme";
import { SearchIcon, toBadge, elementProps } from "@packages/shared";
import QRCodeModal_Component from "./QRCodeModal_Component";
import { useSelector } from "react-redux";
import Octicons from "react-native-vector-icons/Octicons";
import { RootSiblingParent } from "react-native-root-siblings";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// ─── Constants ────────────────────────────────────────────────────────────────
const BREAKPOINT_XL = 1280; // mirrors Tailwind xl:

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns first 2 characters for the avatar badge */
function toLocalBadge(node) {
	// prefer the shared util, fall back to inline
	if (typeof toBadge === "function") return toBadge(node);
	const name = node?.name || node?.type || "";
	return name.slice(0, 2).toUpperCase();
}

// ─── DeviceRow ────────────────────────────────────────────────────────────────
function DeviceRow({ device, onRemove, primaryBrand, textButton }) {
	const fadeAnim = useRef(new Animated.Value(0)).current;
	const translateAnim = useRef(new Animated.Value(6)).current;

	useEffect(() => {
		Animated.parallel([
			Animated.timing(fadeAnim, { toValue: 1, duration: 180, useNativeDriver: true }),
			Animated.timing(translateAnim, { toValue: 0, duration: 180, useNativeDriver: true }),
		]).start();
	}, []);

	return (
		<Animated.View
			style={[
				styles.deviceRow,
				{
					backgroundColor: primaryBrand + "30",
					borderRadius: 40,
					opacity: fadeAnim,
					transform: [{ translateY: translateAnim }],
				},
			]}
		>
			{/* Badge */}
			<View
				{...elementProps("SelectedDevicesPanel_Container")}
				style={[styles.deviceBadge, { backgroundColor: primaryBrand }]}
			>
				<Text style={[styles.deviceBadgeText, { color: textButton || "#fff" }]}>
					{toLocalBadge(device)}
				</Text>
			</View>
			{/* Name + breadcrumb */}
			<View style={styles.deviceInfo}>
				<Text numberOfLines={1} style={styles.deviceName}>
					{device.name}
				</Text>
				<Text numberOfLines={1} style={styles.deviceType}>
					{device.breadcrumb || device.type}
				</Text>
			</View>
			{/* Remove */}
			<TouchableOpacity
				{...elementProps("SelectedDevicesPanel_Button1")}
				onPress={() => onRemove(device)}
				hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
				style={styles.removeBtn}
			>
				<Text style={styles.removeX}>✕</Text>
			</TouchableOpacity>
		</Animated.View>
	);
}

// ─── PermissionOption ─────────────────────────────────────────────────────────
function PermissionOption({
	role,
	active,
	onPress,
	primaryBrand,
	textPrimary,
	textSecondary,
	borderColor,
	borderRadius,
	theme,
}) {
	// Animate background color between inactive (#f9fafb) and active (#EFE4CF)
	const bgAnim = useRef(new Animated.Value(active ? 1 : 0)).current;
	// Animate radio dot scale
	const dotAnim = useRef(new Animated.Value(active ? 1 : 0)).current;

	useEffect(() => {
		Animated.parallel([
			Animated.timing(bgAnim, { toValue: active ? 1 : 0, duration: 180, useNativeDriver: false }),
			Animated.timing(dotAnim, { toValue: active ? 1 : 0, duration: 180, useNativeDriver: true }),
		]).start();
	}, [active]);

	const bg = bgAnim.interpolate({
		inputRange: [0, 1],
		outputRange: [theme.colors.card2, theme.colors.primaryBrand + "30"],
	});

	return (
		<TouchableOpacity
			{...elementProps("SelectedDevicesPanel_Press_Button")}
			onPress={onPress}
			activeOpacity={0.8}
		>
			<Animated.View
				style={[
					styles.permissionBtn,
					{
						backgroundColor: bg,
						borderColor: borderColor || "#e7e5e4",
						borderRadius: borderRadius || 12,
					},
				]}
			>
				{/* Label + description */}
				<View style={styles.permTextBlock}>
					<Text
						style={[styles.permName, { color: active ? primaryBrand : textPrimary || "#23262A" }]}
					>
						{role.role_name}
					</Text>
					{!!role.descrp && (
						<Text style={[styles.permDesc, { color: textSecondary || "#78716c" }]}>
							{role.descrp}
						</Text>
					)}
				</View>

				{/* Radio circle */}
				<View
					style={[
						styles.radioOuter,
						{ borderColor: active ? primaryBrand : textSecondary || "#78716c" },
					]}
				>
					<Animated.View
						style={[
							styles.radioInner,
							{
								backgroundColor: primaryBrand,
								transform: [{ scale: dotAnim }],
							},
						]}
					/>
				</View>
			</Animated.View>
		</TouchableOpacity>
	);
}

// ─── ViewAllDrawer ────────────────────────────────────────────────────────────
/**
 * On mobile  → bottom-sheet (slides up from bottom)   mirror: y: "100%" → 0
 * On xl      → side-panel  (slides in from right)     mirror: x: "100%" → 0
 */
export function ViewAllDrawer({
	visible,
	onClose,
	selectedDevices,
	onRemove,
	isXl,
	primaryBrand,
	textSecondary,
	card2,
	theme,
}) {
	const [searchText, setSearchText] = useState("");
	const { width: screenW, height: screenH } = Dimensions.get("window");

	// Single animated value for translate
	const slideAnim = useRef(new Animated.Value(isXl ? screenW : screenH)).current;

	useEffect(() => {
		if (visible) {
			Animated.timing(slideAnim, {
				toValue: 0,
				duration: 280,
				useNativeDriver: true,
			}).start();
		} else {
			Animated.timing(slideAnim, {
				toValue: isXl ? screenW : screenH,
				duration: 260,
				useNativeDriver: true,
			}).start();
		}
	}, [visible, isXl]);

	const filteredAll = useMemo(() => {
		const q = searchText.toLowerCase();
		if (!q) return selectedDevices;
		return selectedDevices.filter(
			(d) =>
				`${d?.name || ""}`.toLowerCase().includes(q) ||
				`${d?.type || ""}`.toLowerCase().includes(q),
		);
	}, [searchText, selectedDevices]);

	const drawerStyle = isXl
		? {
				// Side panel from right
				position: "absolute",
				top: 0,
				right: 0,
				bottom: 0,
				width: Math.min(screenW, 512), // max-w-lg ≈ 512
				transform: [{ translateX: slideAnim }],
		  }
		: {
				// Bottom sheet
				position: "absolute",
				top: "15%",
				left: 0,
				right: 0,
				bottom: 0,
				minHeight: screenH,
				borderTopLeftRadius: 24,
				borderTopRightRadius: 24,
				transform: [{ translateY: slideAnim }],
		  };

	return (
		<Modal
			visible={visible}
			transparent
			animationType="none"
			onRequestClose={() => {
				onClose();
				setSearchText("");
			}}
			statusBarTranslucent
		>
			{/* Backdrop */}
			<TouchableOpacity
				{...elementProps("SelectedDevicesPanel_Button3")}
				style={styles.backdrop}
				activeOpacity={1}
				onPress={() => {
					onClose();
					setSearchText("");
				}}
			/>

			{/* Drawer */}
			<Animated.View
				style={[styles.drawer, drawerStyle, { backgroundColor: theme.colors.card1 }]}
			>
				{/* Header */}
				<View style={styles.drawerHeader}>
					<View>
						<Text style={[styles.drawerTitle, { color: theme.colors.textPrimary }]}>
							Selected Devices ({selectedDevices.length})
						</Text>
						<Text style={[styles.drawerSub, { color: theme.colors.textSecondary }]}>
							Device Management
						</Text>
					</View>
					<TouchableOpacity
						{...elementProps("SelectedDevicesPanel_Button4")}
						onPress={() => {
							onClose();
							setSearchText("");
						}}
					>
						<Text style={[styles.drawerCloseText, { color: theme.colors.textPrimary }]}>✕</Text>
					</TouchableOpacity>
				</View>

				<View style={styles.divider} />

				{/* Search */}
				<View style={[styles.searchBar, { backgroundColor: card2 || "#f3f3f3" }]}>
					<Text style={styles.searchIcon}>
						<SearchIcon />
					</Text>
					<TextInput
						{...elementProps("SelectedDevicesPanel_SearchDevices_Input")}
						value={searchText}
						onChangeText={setSearchText}
						placeholder="Search Devices"
						placeholderTextColor="#a8a29e"
						style={styles.searchInput}
					/>
				</View>

				{/* List */}
				<FlatList
					data={filteredAll}
					keyExtractor={(item) => `all-${item._id}`}
					contentContainerStyle={styles.drawerListContent}
					showsVerticalScrollIndicator={false}
					ItemSeparatorComponent={() => <View style={{ height: 4 }} />}
					renderItem={({ item: device }) => (
						<View
							style={[styles.drawerDeviceRow, { backgroundColor: theme.colors.primaryBrand + "30" }]}
						>
							<View style={styles.deviceBadgeWrap}>
								<View style={[styles.deviceBadge, { backgroundColor: theme.colors.primaryBrand }]}>
									<Text style={styles.deviceBadgeText}>{toLocalBadge(device)}</Text>
								</View>
								<View style={styles.deviceInfo}>
									<Text
										numberOfLines={1}
										style={[styles.deviceName, { color: theme.colors.primaryBrand }]}
									>
										{device.name}
									</Text>
									<Text
										numberOfLines={1}
										style={[styles.deviceType, { color: theme.colors.textSecondary }]}
									>
										{device.breadcrumb || device.type}
									</Text>
								</View>
							</View>
							<TouchableOpacity
								{...elementProps("SelectedDevicesPanel_Button5")}
								onPress={() => onRemove(device)}
								hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
							>
								<Text style={styles.removeX}>✕</Text>
							</TouchableOpacity>
						</View>
					)}
					ListEmptyComponent={<Text style={styles.emptyText}>No matching devices.</Text>}
				/>
			</Animated.View>
		</Modal>
	);
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function SelectedDevicesPanel({
	selectedDevices,
	onRemove,
	users,
	onUsersChange,
	userNameError = "",
	selectedRole,
	onRoleChange,
	permissionOptions,
	onShare,
	onCancel,
	sharing,
	shareLocked = false,
	isMobileSheet = false,
	showQRCode = false,
	setShowQRCode = () => {},
	onGenerateQR = () => {},
}) {
	const { profileInfo, user_id } = useSelector((state) => state.user_state);
	const { theme } = useTheme();
	const [showAllDevices, setShowAllDevices] = useState(false);
	const insets = useSafeAreaInsets();

	// ── Responsive breakpoint ────────────────────────────────────────────────
	const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width);
	useEffect(() => {
		const sub = Dimensions.addEventListener("change", ({ window }) =>
			setScreenWidth(window.width),
		);
		return () => sub?.remove();
	}, []);
	const isXl = screenWidth >= BREAKPOINT_XL;

	// ── Theme tokens ─────────────────────────────────────────────────────────
	const primaryBrand = theme.colors?.primaryBrand || "#C9A35F";
	const textPrimary = theme.colors?.textPrimary || "#23262A";
	const textSecondary = theme.colors?.textSecondary || "#78716c";
	const textButton = theme.colors?.textButton || "#fff";
	const card2 = theme.colors?.card2 || "#f3f3f3";
	const btnRadius = theme.buttons?.borderRadius || 12;
	const inputRadius = theme.buttons?.inputsField?.radius || 12;

	// ── Share button spring ───────────────────────────────────────────────────
	const shareScale = useRef(new Animated.Value(1)).current;
	const onSharePressIn = () =>
		Animated.spring(shareScale, { toValue: 0.97, useNativeDriver: true }).start();
	const onSharePressOut = () =>
		Animated.spring(shareScale, { toValue: 1, useNativeDriver: true }).start();
	const shareButtonDisabled = sharing || shareLocked;
	const shareButtonLabel = sharing ? "Sharing..." : shareLocked ? "Shared" : "Share Access";

	// ─── Render ───────────────────────────────────────────────────────────────
	return (
		<RootSiblingParent>
			<View
				style={[
					styles.panel,
					isMobileSheet ? styles.panelMobileSheet : styles.panelDesktop,
					{ backgroundColor: theme.colors.card1 },
				]}
			>
				{/* ── Header ───────────────────────────────────────────────────────── */}
				<View style={styles.panelHeader}>
					<View
						style={{
							display: "flex",
							flexDirection: "row",
							alignItems: "center",
							justifyContent: "space-between",
						}}
					>
						<Text style={[styles.panelTitle, { color: theme.colors.textPrimary }]}>
							Share Device Access
						</Text>
						<TouchableOpacity
							{...elementProps("SelectedDevicesPanel_Cancel_Button")}
							onPress={onCancel}
							hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
						>
							<Octicons name="x" color={theme.colors.textPrimary} size={24} />
						</TouchableOpacity>
					</View>
					<View style={styles.badgePillWrap}>
						<Text
							style={[styles.badgePillText, { color: primaryBrand, backgroundColor: "#FFF5E3" }]}
						>
							{selectedDevices.length} Devices Selected
						</Text>
					</View>
				</View>

				<View style={[styles.divider, styles.dividerMx]} />

				{/* ── Scrollable body ─────────────────────────────────────────────── */}
				<ScrollView
					style={styles.scrollBody}
					nestedScrollEnabled
					showsVerticalScrollIndicator={false}
					contentContainerStyle={styles.scrollContent}
				>
					{/* SELECTED DEVICES */}
					<View style={styles.section}>
						<View style={styles.sectionRow}>
							<Text style={[styles.sectionLabel, { color: textPrimary }]}>
								Selected Devices ({selectedDevices.length})
							</Text>
							{selectedDevices.length > 0 && (
								<TouchableOpacity
									{...elementProps("SelectedDevicesPanel_Button7")}
									onPress={() => setShowAllDevices(true)}
								>
									<Text style={[styles.viewAllLink, { color: primaryBrand }]}>View All ↗</Text>
								</TouchableOpacity>
							)}
						</View>

						{/* Device list – max height mirrors max-h-44 (176px) */}
						<View style={styles.deviceListShadowWrap}>
							<View style={styles.deviceListCard}>
								{selectedDevices.length === 0 ? (
									<Text style={styles.emptyText}>No devices selected yet.</Text>
								) : (
									<ScrollView
										nestedScrollEnabled
										showsVerticalScrollIndicator
										contentContainerStyle={styles.deviceListContent}
									>
										{selectedDevices.map((device) => (
											<DeviceRow
												key={device._id}
												device={device}
												onRemove={onRemove}
												primaryBrand={primaryBrand}
												textButton={textButton}
											/>
										))}
									</ScrollView>
								)}
							</View>
						</View>
					</View>

					{/* SHARE WITH USER */}
					<View style={styles.section}>
						<Text style={[styles.sectionLabel, { color: textPrimary }]}>Share with User</Text>
						<View
							style={[
								styles.inputRow,
								{
									borderRadius: inputRadius,
									borderColor: userNameError ? "#dc2626" : "#e7e5e4",
									backgroundColor: "#f9fafb",
								},
							]}
						>
							<SearchIcon width={16} height={16} color="#a8a29e" />
							<TextInput
								{...elementProps("SelectedDevicesPanel_EnterUserName_Input")}
								value={users}
								onChangeText={onUsersChange}
								placeholder="Enter user name"
								placeholderTextColor="#a8a29e"
								style={styles.textInput}
								autoCapitalize="none"
							/>
						</View>
						{!!userNameError && <Text style={styles.inputErrorText}>{userNameError}</Text>}
					</View>

					{/* PERMISSION LEVEL */}
					<View style={styles.section}>
						<Text style={[styles.sectionLabel, { color: textPrimary }]}>Permission Level</Text>
						<View style={styles.permList}>
							{permissionOptions.map((role) => (
								<PermissionOption
									key={role.role_id}
									role={role}
									active={selectedRole === role.role_id}
									onPress={() => onRoleChange(role.role_id)}
									primaryBrand={primaryBrand}
									textPrimary={textPrimary}
									textSecondary={textSecondary}
									borderColor={card2}
									borderRadius={inputRadius}
									theme={theme}
								/>
							))}
						</View>
					</View>
				</ScrollView>

				{/* ── Footer ──────────────────────────────────────────────────────── */}
				<View style={[styles.divider, styles.dividerMx]} />
				<View
					style={[
						styles.footer,
						isMobileSheet ? styles.footerMobile : styles.footerDesktop,
						{ paddingBottom: Math.max(insets.bottom + 12, 16) },
					]}
				>
					{/* Cancel – mirrors `md:hidden` (only visible on non-xl / mobile sheet) */}
					{/* {(!isXl || isMobileSheet) && (
					<TouchableOpacity
						{...elementProps("SelectedDevicesPanel_Cancel_Button")}
						onPress={onCancel}
						style={[
							styles.cancelBtn,
							{
								borderColor: textSecondary,
								borderRadius: btnRadius,
							},
						]}
					>
						<Text style={[styles.cancelText, { color: textPrimary }]}>Cancel</Text>
					</TouchableOpacity>
				)} */}
					{/* Generate QR */}
					<TouchableOpacity
						{...elementProps("SelectedDevicesPanel_GenerateQR_Button")}
						onPress={onGenerateQR}
						style={[
							styles.qrBtn,
							{
								borderColor: primaryBrand,
								borderRadius: btnRadius,
							},
						]}
					>
						<Text style={[styles.qrBtnText, { color: primaryBrand }]}>Generate QR</Text>
					</TouchableOpacity>

					{/* Share */}
					<Animated.View style={[styles.shareBtnWrap, { transform: [{ scale: shareScale }] }]}>
						<TouchableOpacity
							{...elementProps("SelectedDevicesPanel_Share_Button")}
							onPress={onShare}
							disabled={shareButtonDisabled}
							onPressIn={shareButtonDisabled ? undefined : onSharePressIn}
							onPressOut={shareButtonDisabled ? undefined : onSharePressOut}
							style={[
								styles.shareBtn,
								{
									backgroundColor: primaryBrand,
									borderRadius: btnRadius,
									opacity: shareButtonDisabled ? 0.6 : 1,
								},
							]}
						>
							<Text style={[styles.shareBtnText, { color: textButton }]}>{shareButtonLabel}</Text>
						</TouchableOpacity>
					</Animated.View>
				</View>

				{/* ── QR Code Modal ──────────────────────────────────────────────── */}
				<QRCodeModal_Component
					visible={showQRCode}
					onCancel={() => setShowQRCode(false)}
					userId={user_id || ""}
					userName={profileInfo?.username || "User"}
					theme={theme}
				/>

				{/* ── View All Drawer ──────────────────────────────────────────────── */}
				<ViewAllDrawer
					visible={showAllDevices}
					onClose={() => setShowAllDevices(false)}
					selectedDevices={selectedDevices}
					onRemove={onRemove}
					isXl={isXl}
					primaryBrand={primaryBrand}
					textSecondary={textSecondary}
					card2={card2}
					theme={theme}
				/>
			</View>
		</RootSiblingParent>
	);
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const { height: SCREEN_H } = Dimensions.get("window");

const styles = StyleSheet.create({
	// ── Panel wrapper ──────────────────────────────────────────────────────
	panel: {
		flex: 1,
		overflow: "hidden",
	},
	panelDesktop: {
		borderRadius: 24,
		borderWidth: 1,
		// borderColor: "#e7e5e4",
	},
	panelMobileSheet: {
		maxHeight: SCREEN_H * 0.92,
		borderTopLeftRadius: 24,
		borderTopRightRadius: 24,
	},

	// ── Header ─────────────────────────────────────────────────────────────
	panelHeader: {
		paddingHorizontal: 20,
		paddingTop: 20,
		paddingBottom: 16,
	},
	panelTitle: {
		fontSize: 22,
		fontWeight: "700",
		lineHeight: 28,
	},
	badgePillWrap: {
		marginTop: 8,
		flexDirection: "row",
	},
	badgePillText: {
		paddingHorizontal: 12,
		paddingVertical: 4,
		borderRadius: 999,
		fontSize: 12,
		fontWeight: "600",
		overflow: "hidden",
	},

	// ── Divider ────────────────────────────────────────────────────────────
	divider: {
		height: 1,
		backgroundColor: "#e7e5e4",
	},
	dividerMx: {
		marginHorizontal: 20,
	},

	// ── Scroll body ────────────────────────────────────────────────────────
	scrollBody: {
		flex: 1,
		paddingHorizontal: 20,
	},
	scrollContent: {
		paddingTop: 16,
		paddingBottom: 16,
		gap: 20,
	},

	// ── Section ────────────────────────────────────────────────────────────
	section: {
		gap: 8,
	},
	sectionRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	sectionLabel: {
		fontSize: 11,
		fontWeight: "700",
		textTransform: "uppercase",
		letterSpacing: 0.5,
	},
	viewAllLink: {
		fontSize: 12,
		fontWeight: "600",
	},

	// ── Device list card ──────────────────────────────────────────────────
	deviceListShadowWrap: {
		borderRadius: 16,
		...Platform.select({
			ios: {
				shadowColor: "#000",
				shadowOpacity: 0.06,
				shadowRadius: 6,
				shadowOffset: { width: 0, height: 2 },
			},
			android: { elevation: 1 },
		}),
	},
	deviceListCard: {
		borderRadius: 16,
		overflow: "hidden",
		maxHeight: 176, // max-h-44
		backgroundColor: "#fff",
	},
	deviceListContent: {
		paddingVertical: 4,
	},

	// ── Device row ─────────────────────────────────────────────────────────
	deviceRow: {
		flexDirection: "row",
		alignItems: "center",
		paddingHorizontal: 8,
		paddingVertical: 8,
		marginBottom: 4,
		// borderRadius: 999,
		gap: 10,
	},
	deviceBadge: {
		width: 36,
		height: 36,
		borderRadius: 18,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},
	deviceBadgeText: {
		fontSize: 10,
		fontWeight: "700",
		color: "#fff",
	},
	deviceInfo: {
		flex: 1,
		minWidth: 0,
	},
	deviceName: {
		fontSize: 13,
		fontWeight: "600",
		color: "#1c1917",
	},
	deviceType: {
		fontSize: 11,
		color: "#78716c",
		marginTop: 1,
	},
	removeBtn: {
		flexShrink: 0,
		padding: 4,
	},
	removeX: {
		fontSize: 13,
		color: "#78716c",
	},

	// ── Input row ──────────────────────────────────────────────────────────
	inputRow: {
		flexDirection: "row",
		alignItems: "center",
		borderWidth: 1,
		paddingHorizontal: 12,
		paddingVertical: 10,
		gap: 8,
	},
	inputIcon: {
		fontSize: 13,
		color: "#a8a29e",
	},
	textInput: {
		flex: 1,
		fontSize: 14,
		fontWeight: "600",
		color: "#44403c",
		padding: 0,
	},
	inputErrorText: {
		marginTop: 6,
		fontSize: 12,
		fontWeight: "500",
		color: "#dc2626",
	},

	// ── Permission list ────────────────────────────────────────────────────
	permList: {
		gap: 8,
	},
	permissionBtn: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 12,
		borderWidth: 1,
	},
	permTextBlock: {
		flex: 1,
		minWidth: 0,
	},
	permName: {
		fontSize: 14,
		fontWeight: "600",
	},
	permDesc: {
		fontSize: 12,
		marginTop: 2,
		lineHeight: 16,
	},
	radioOuter: {
		width: 20,
		height: 20,
		borderRadius: 10,
		borderWidth: 2,
		alignItems: "center",
		justifyContent: "center",
		marginLeft: 12,
		flexShrink: 0,
	},
	radioInner: {
		width: 10,
		height: 10,
		borderRadius: 5,
	},

	// ── Footer ─────────────────────────────────────────────────────────────
	footer: {
		flexDirection: "row",
		gap: 12,
		paddingHorizontal: 20,
		paddingTop: 12,
	},
	footerMobile: {
		// paddingBottom: 16,
	},
	footerDesktop: {
		// paddingBottom: 80, // mirrors pb-20
	},
	cancelBtn: {
		flex: 1,
		borderWidth: 1,
		paddingVertical: 12,
		alignItems: "center",
		justifyContent: "center",
	},
	cancelText: {
		fontSize: 14,
		fontWeight: "600",
	},
	shareBtnWrap: {
		flex: 1,
	},
	shareBtn: {
		paddingVertical: 12,
		alignItems: "center",
		justifyContent: "center",
	},
	shareBtnText: {
		fontSize: 14,
		fontWeight: "700",
	},
	qrBtn: {
		flex: 1,
		paddingVertical: 12,
		alignItems: "center",
		justifyContent: "center",
		borderWidth: 1,
	},
	qrBtnText: {
		fontSize: 14,
		fontWeight: "700",
	},

	// ── Empty state ────────────────────────────────────────────────────────
	emptyText: {
		fontSize: 12,
		color: "#a8a29e",
		textAlign: "center",
		paddingVertical: 20,
	},

	// ── ViewAllDrawer ──────────────────────────────────────────────────────
	backdrop: {
		...StyleSheet.absoluteFillObject,
		backgroundColor: "rgba(0,0,0,0.4)",
	},
	drawer: {
		flex: 1,
		...Platform.select({
			ios: {
				shadowColor: "#000",
				shadowOpacity: 0.2,
				shadowRadius: 16,
				shadowOffset: { width: -4, height: 0 },
			},
			android: { elevation: 12 },
		}),
	},
	drawerHeader: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 20,
		paddingTop: 20,
		paddingBottom: 14,
	},
	drawerTitle: {
		fontSize: 20,
		fontWeight: "700",
		color: "#1c1917",
	},
	drawerSub: {
		fontSize: 14,
		color: "#78716c",
		marginTop: 2,
	},

	drawerCloseText: {
		fontSize: 14,
	},
	searchBar: {
		flexDirection: "row",
		alignItems: "center",
		borderRadius: 999,
		paddingHorizontal: 16,
		paddingVertical: 12,
		marginHorizontal: 16,
		marginVertical: 12,
		gap: 8,
	},
	searchIcon: {
		fontSize: 16,
	},
	searchInput: {
		flex: 1,
		fontSize: 15,
		color: "#23262A",
		padding: 0,
	},
	drawerListContent: {
		paddingHorizontal: 16,
		paddingBottom: 32,
	},
	drawerDeviceRow: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
		paddingHorizontal: 16,
		paddingVertical: 10,
		borderRadius: 999,
	},
	deviceBadgeWrap: {
		flexDirection: "row",
		alignItems: "center",
		flex: 1,
		minWidth: 0,
		gap: 12,
	},
});
