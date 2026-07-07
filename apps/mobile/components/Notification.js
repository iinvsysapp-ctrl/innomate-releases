import React, { useEffect, useRef, useState, useCallback, useMemo, memo } from "react";
import {
	SafeAreaView,
	StyleSheet,
	Text,
	View,
	TouchableOpacity,
	FlatList,
	ActivityIndicator,
	Animated,
} from "react-native";
import moment from "moment-timezone";
import { useSelector } from "react-redux";
import HighVoltageSVG from "../assets/Svg/highVoltageSVG";
import LowVoltageSVG from "../assets/Svg/lowVoltageSVG";
import HighCurrentSVG from "../assets/Svg/highCurrentSVG";
import NotificationSVG from "../assets/Svg/notificationSVG";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, height } from "../config/theme";
import UpdateSVG from "../assets/Svg/UpdateSVG";
import SuccessSVG from "../assets/Svg/SuccessSVG";
import { useResponsive } from "../config/responsiveConvert";
import SkeletonLoader from "../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import {
	useTheme,
	mergeGroupedNotifications,
	getNotificationsAPI,
	flattenSections,
	markAsReadAPI,
	getTimeDisplay,
	KebabMenuIcon,
	removeNotificationAPI,
	NetworkErrorScreen,
	elementProps,
} from "@packages/shared";
import SettingIconSVG from "../assets/Svg/SettingsIconSVG";
import EditIconSVG from "../assets/Svg/edit_svg";
import HeaderComponent from "./header_component";

const NOTIFICATION_TYPES = [
	{ type: 5, Icon: HighCurrentSVG },
	{ type: 8, Icon: HighVoltageSVG },
	{ type: 9, Icon: LowVoltageSVG },
	{ type: 10, Icon: UpdateSVG },
	{ type: 11, Icon: SuccessSVG },
];

const FIRMWARE_NOTIFICATION_TYPE = 10;

const TickSelectedIcon = memo(({ size, color, textColor, testProps }) => {
	const scaleAnim = useRef(new Animated.Value(0)).current;

	useEffect(() => {
		Animated.spring(scaleAnim, {
			toValue: 1,
			useNativeDriver: true,
			tension: 200,
			friction: 10,
		}).start();
	}, []);

	return (
		<Animated.View
			{...testProps}
			style={{
				width: size,
				height: size,
				borderRadius: size / 2,
				backgroundColor: color,
				alignItems: "center",
				justifyContent: "center",
				transform: [{ scale: scaleAnim }],
			}}
		>
			<Text
				style={{
					color: textColor,
					fontSize: size * 0.48,
					fontWeight: "bold",
					includeFontPadding: false,
					lineHeight: size * 0.6,
				}}
			>
				✓
			</Text>
		</Animated.View>
	);
});

const BottomActionBar = memo(
	({ visible, selectedCount, selectedTab, theme, onCancel, onDelete, isDeleting, styles }) => {
		const slideAnim = useRef(new Animated.Value(100)).current;
		const opacityAnim = useRef(new Animated.Value(0)).current;

		useEffect(() => {
			Animated.parallel([
				Animated.spring(slideAnim, {
					toValue: visible ? 0 : 100,
					useNativeDriver: true,
					tension: 120,
					friction: 14,
				}),
				Animated.timing(opacityAnim, {
					toValue: visible ? 1 : 0,
					duration: 180,
					useNativeDriver: true,
				}),
			]).start();
		}, [visible]);

		if (!visible && opacityAnim._value === 0) return null;

		return (
			<Animated.View
				{...elementProps("Notification_BottomBar")}
				style={[
					styles.bottomBar,
					{ backgroundColor: theme.colors.card1 },
					{ transform: [{ translateY: slideAnim }], opacity: opacityAnim },
				]}
			>
				<View style={styles.bottomBarInfo}>
					<Text
						{...elementProps("Notification_BottomBar_Count")}
						style={[styles.bottomBarCount, { color: theme.colors.textPrimary }]}
					>
						{selectedCount} selected
					</Text>
					<Text
						{...elementProps("Notification_BottomBar_Tab")}
						style={[styles.bottomBarSub, { color: theme.colors.textSecondary }]}
					>
						From {selectedTab}
					</Text>
				</View>

				<TouchableOpacity
					{...elementProps("Notification_BottomBar_Cancel")}
					style={[styles.cancelBtn, { borderColor: theme.colors.divider1 }]}
					onPress={onCancel}
					activeOpacity={0.7}
				>
					<Text style={[styles.cancelBtnText, { color: theme.colors.textPrimary }]}>Cancel</Text>
				</TouchableOpacity>

				<TouchableOpacity
					{...elementProps("Notification_BottomBar_Delete")}
					style={[styles.deleteBtn, isDeleting && { opacity: 0.7 }]}
					onPress={onDelete}
					disabled={isDeleting}
					activeOpacity={0.8}
				>
					{isDeleting ? (
						<ActivityIndicator size="small" color="#fff" />
					) : (
						<Text style={styles.deleteBtnText}>Delete</Text>
					)}
				</TouchableOpacity>
			</Animated.View>
		);
	},
);

// ─────────────────────────────────────────────────────────────────────────────
// NotificationCard — memoized per-row component with its own animations
// Separating this prevents ALL cards from re-rendering when only one changes.
// ─────────────────────────────────────────────────────────────────────────────

const NotificationCard = memo(
	({
		item,
		isMultiSelectMode,
		isSelected,
		onToggle,
		onOpen,
		theme,
		isDark,
		iconSize,
		styles,
		isTablet,
		wpFromPx,
	}) => {
		// Card background animates between unread / selected / default
		const bgAnim = useRef(new Animated.Value(isSelected ? 1 : 0)).current;
		// Icon container fades when in multi-select but not selected
		const dimAnim = useRef(new Animated.Value(1)).current;

		useEffect(() => {
			Animated.timing(bgAnim, {
				toValue: isSelected ? 1 : 0,
				duration: 200,
				useNativeDriver: false, // backgroundColor cannot use native driver
			}).start();
		}, [isSelected]);

		useEffect(() => {
			Animated.timing(dimAnim, {
				toValue: isMultiSelectMode && !isSelected ? 0.45 : 1,
				duration: 180,
				useNativeDriver: true,
			}).start();
		}, [isMultiSelectMode, isSelected]);

		if (item.itemType === "header") {
			return (
				<Text
					{...elementProps(`Notification_Section_${item.label}`)}
					style={[
						styles.sectionHeader,
						{ color: isDark ? "rgba(121, 121, 121, 1)" : "rgba(50, 50, 50, 1)" },
					]}
				>
					{item.label}
				</Text>
			);
		}

		const FindType = NOTIFICATION_TYPES.find((t) => t.type == item.type);
		const timeshown = getTimeDisplay(item.created_at, null);

		// Background color interpolation: transparent/unread → selected highlight
		const selectedBg = theme.colors.primaryBrand + "20";
		const unreadBg = item.is_read ? "transparent" : theme.colors.card1;
		const cardBg = bgAnim.interpolate({
			inputRange: [0, 1],
			outputRange: [unreadBg, selectedBg],
		});

		// Icon: show tick (animated) when selected, normal icon otherwise
		const iconNode =
			isMultiSelectMode && isSelected ? (
				<TickSelectedIcon
					size={iconSize}
					color={theme.colors.primaryBrand}
					textColor={theme.colors.textButton}
					testProps={elementProps(`Notification_TickIcon_${item.id}`)}
				/>
			) : FindType ? (
				<FindType.Icon {...elementProps(`Notification_Icon_${item.id}`)} />
			) : (
				<NotificationSVG {...elementProps(`Notification_DefaultSVG_${item.id}`)} />
			);

		const cardBody = (
			<Animated.View
				{...elementProps(`Notification_Card_${item.id}`)}
				style={[styles.notificationCard, { backgroundColor: cardBg }]}
			>
				{/* Icon dims smoothly when unselected in multi-select */}
				<Animated.View style={{ opacity: dimAnim }}>{iconNode}</Animated.View>

				{/* Text content also dims */}
				<Animated.View
					{...elementProps(`Notification_CardContent_${item.id}`)}
					style={{
						marginLeft: wpFromPx(isTablet ? 16 : 8),
						flex: 1,
						opacity: dimAnim,
					}}
				>
					<Text
						{...elementProps(`Notification_Title_${item.id}`)}
						style={[
							styles.notificationTitle,
							{
								color: isDark ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 1)",
								flexShrink: 1,
								flexWrap: "wrap",
							},
						]}
					>
						{item?.content}

						{item?.path && (
							<>
								{"\n"}
								<Text style={{ color: "rgba(121, 121, 121, 1)", marginTop: 4 }}>
									{item.path.replace(/\\/g, "/")}
								</Text>
							</>
						)}

						{"\n"}
						<Text
							{...elementProps(`Notification_Time_${item.id}`)}
							style={{ color: "rgba(121, 121, 121, 1)", fontSize: 12, marginTop: 4 }}
						>
							{timeshown}
						</Text>
					</Text>
				</Animated.View>
			</Animated.View>
		);

		if (isMultiSelectMode) {
			return (
				<TouchableOpacity
					activeOpacity={0.8}
					onPress={() => onToggle(item.id)}
					{...elementProps(`Notification_SelectableCard_${item.id}`)}
				>
					{cardBody}
				</TouchableOpacity>
			);
		}

		if (Number(item.type) === FIRMWARE_NOTIFICATION_TYPE) {
			return (
				<TouchableOpacity
					activeOpacity={0.8}
					onPress={() => onOpen?.(item)}
					{...elementProps(`Notification_OpenCard_${item.id}`)}
				>
					{cardBody}
				</TouchableOpacity>
			);
		}

		return cardBody;
	},
);

// ─────────────────────────────────────────────────────────────────────────────
// Static stylesheet — outside component, created once
// ─────────────────────────────────────────────────────────────────────────────

const createStyles = (wpFromPx, hpFromPx, rfFromPx, isTablet) =>
	StyleSheet.create({
		container: { flex: 1 },
		header: { flexDirection: "row" },
		body: { width: "100%", alignSelf: "center", flex: 1 },
		tab: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
		greenDot: {
			color: "rgba(73, 194, 64, 1)",
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
		notificationCard: {
			width: "100%",
			borderRadius: 10,
			flexDirection: "row",
			alignItems: "center",
			paddingVertical: hpFromPx(isTablet ? 18 : 13),
			paddingHorizontal: wpFromPx(isTablet ? 7 : 3),
			marginBottom: hpFromPx(10),
		},
		notificationTitle: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontFamily: FONT_FAMILY_REGULAR,
			textAlign: "left",
			paddingRight: wpFromPx(10),
		},
		sectionHeader: {
			fontSize: rfFromPx(isTablet ? 22 : 14),
			fontFamily: FONT_FAMILY_BOLD,
			marginBottom: hpFromPx(isTablet ? 20 : 5),
		},
		noMoreText: {
			fontFamily: FONT_FAMILY_REGULAR,
			textAlign: "center",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "rgba(121, 121, 121, 1)",
		},
		bottomBar: {
			flexDirection: "row",
			alignItems: "center",
			paddingHorizontal: wpFromPx(16),
			paddingVertical: hpFromPx(20),
		},
		bottomBarInfo: { flex: 1 },
		bottomBarCount: {
			fontSize: rfFromPx(isTablet ? 16 : 13),
			fontFamily: FONT_FAMILY_BOLD,
		},
		bottomBarSub: {
			fontSize: rfFromPx(isTablet ? 13 : 11),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		cancelBtn: {
			paddingHorizontal: wpFromPx(16),
			paddingVertical: hpFromPx(8),
			borderRadius: 20,
			borderWidth: 1,
			marginRight: wpFromPx(10),
		},
		cancelBtnText: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		deleteBtn: {
			paddingHorizontal: wpFromPx(16),
			paddingVertical: hpFromPx(8),
			borderRadius: 20,
			backgroundColor: "rgba(220, 60, 60, 1)",
		},
		deleteBtnText: {
			fontSize: rfFromPx(isTablet ? 15 : 13),
			fontFamily: FONT_FAMILY_BOLD,
			color: "#fff",
		},
	});

// ─────────────────────────────────────────────────────────────────────────────
// Main component
// ─────────────────────────────────────────────────────────────────────────────

const Notification = ({ navigation, route }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { theme } = useTheme();

	const initialTab = route?.params?.tab === "Devices" ? "Devices" : "Users";
	console.error("Notification initialTab", initialTab, route?.params?.tab);

	const isDark = app_theme?.mode === "dark";
	const iconSize = wpFromPx(isTablet ? 40 : 32);

	// Stable stylesheet — only recomputed when responsive values change
	const styles = useMemo(
		() => createStyles(wpFromPx, hpFromPx, rfFromPx, isTablet),
		[wpFromPx, hpFromPx, rfFromPx, isTablet],
	);

	// ── Notification list state ──────────────────────────────────────────────
	const viewableNotificationIds = useRef(new Set());
	const markReadTimeout = useRef(null);
	const selectedTabRef = useRef(initialTab);

	const [selectedTab, setSelectedTab] = useState(initialTab);
	const [notifications, setNotifications] = useState([]);
	const [sectionData, setSectionData] = useState({});
	const [userAllRead, setUserAllRead] = useState(true);
	const [deviceAllRead, setDeviceAllRead] = useState(true);
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(false);
	const [loader, setLoader] = useState(false);
	const [error, setError] = useState(null);

	// ── Multi-select state ───────────────────────────────────────────────────
	const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
	const [isSelectAll, setIsSelectAll] = useState(false);
	const [selectedIds, setSelectedIds] = useState(new Set());
	const [isDeleting, setIsDeleting] = useState(false);

	// Refs — stale-closure-safe reads in async / useRef callbacks
	const isSelectAllRef = useRef(false);
	const isMultiSelectModeRef = useRef(false);

	useEffect(() => {
		isSelectAllRef.current = isSelectAll;
	}, [isSelectAll]);
	useEffect(() => {
		isMultiSelectModeRef.current = isMultiSelectMode;
	}, [isMultiSelectMode]);

	// ── extraData — forces FlatList to re-render cells on mode/selection change
	// Without this, cells keep a stale closure and taps never fire toggleSelectItem
	const flatListExtraData = useMemo(
		() => ({ isMultiSelectMode, selectedIds }),
		[isMultiSelectMode, selectedIds],
	);

	// ── Helpers ──────────────────────────────────────────────────────────────
	const getOnlyNotificationItems = useCallback(
		(list) => list.filter((n) => n.itemType === "notification"),
		[],
	);

	const groupNotifications = useCallback((data = []) => {
		const sections = { Today: [], Yesterday: [], "Last 7 Days": [], "Last 30 Days": [] };
		const today = moment().startOf("day");
		console.error("groupNotifications data", JSON.stringify(today));
		data.forEach((item) => {
			const daysAgo = today.diff(moment(item.created_at).startOf("day"), "days");
			if (daysAgo === 0) sections.Today.push(item);
			else if (daysAgo === 1) sections.Yesterday.push(item);
			else if (daysAgo >= 2 && daysAgo <= 7) sections["Last 7 Days"].push(item);
			else if (daysAgo >= 8 && daysAgo <= 30) sections["Last 30 Days"].push(item);
		});
		console.error("groupNotifications sections", JSON.stringify(sections));
		return sections;
	}, []);

	// ── Fetch ─────────────────────────────────────────────────────────────────
	const fetchNotifications = useCallback(
		async (tab = "Users", pageNo = 1) => {
			if (pageNo === 1) setError(null);
			try {
				setLoading(true);
				const result = await getNotificationsAPI(tab === "Users" ? 0 : 1, pageNo);
				if (!result) throw new Error("Network error");
				setTotalPages(result.totalPages);
				setUserAllRead(result.user_all_read);
				setDeviceAllRead(result.device_all_read);
				const newGrouped = groupNotifications(result.notifications);

				setSectionData((prev) => {
					const merged = pageNo === 1 ? newGrouped : mergeGroupedNotifications(prev, newGrouped);
					setNotifications(flattenSections(merged));

					if (isSelectAllRef.current) {
						const newIds = result.notifications.map((n) => n.id);
						setSelectedIds((prev) => {
							const next = new Set(prev);
							newIds.forEach((id) => next.add(id));
							return next;
						});
					}
					return merged;
				});
			} catch (err) {
				if (pageNo === 1) setError(err);
			} finally {
				setLoading(false);
				setLoader(false);
			}
		},
		[groupNotifications],
	);

	// Retry — re-fetches only the current tab from page 1
	const retryFetch = useCallback(() => {
		setError(null);
		setLoader(true);
		setPage(1);
		setNotifications([]);
		fetchNotifications(selectedTabRef.current, 1);
	}, [fetchNotifications]);

	useEffect(() => {
		selectedTabRef.current = initialTab;
		setLoader(true);
		fetchNotifications(initialTab, 1);
		return () => {
			if (markReadTimeout.current) clearTimeout(markReadTimeout.current);
		};
	}, []);

	// ── Tab switch ────────────────────────────────────────────────────────────
	const handleTabSwitch = useCallback(
		(tab) => {
			if (tab === selectedTabRef.current) return;
			selectedTabRef.current = tab;
			setSelectedTab(tab);
			setIsMultiSelectMode(false);
			setIsSelectAll(false);
			setSelectedIds(new Set());
			isSelectAllRef.current = false;
			isMultiSelectModeRef.current = false;
			setLoader(true);
			setPage(1);
			setNotifications([]);
			fetchNotifications(tab, 1);
		},
		[fetchNotifications],
	);
	useEffect(() => {
		const tab = route?.params?.tab;
		if (tab === "Devices" || tab === "Users") handleTabSwitch(tab);
	}, [route?.params?.tab, handleTabSwitch]);

	const loadMore = useCallback(() => {
		if (page < totalPages && !loading) {
			const nextPage = page + 1;
			setPage(nextPage);
			fetchNotifications(selectedTabRef.current, nextPage);
		}
	}, [page, totalPages, loading, fetchNotifications]);

	// ── Mark-read on scroll (paused during multi-select) ─────────────────────
	const onViewableItemsChanged = useRef(({ viewableItems }) => {
		if (isMultiSelectModeRef.current) return;
		const unreadIds = [];
		viewableItems.forEach(({ item }) => {
			if (
				item?.itemType === "notification" &&
				!item?.is_read &&
				item?.type != FIRMWARE_NOTIFICATION_TYPE &&
				!viewableNotificationIds.current.has(item.id)
			) {
				viewableNotificationIds.current.add(item.id);
				unreadIds.push(item.id);
			}
		});
		if (!unreadIds.length) return;
		if (markReadTimeout.current) clearTimeout(markReadTimeout.current);
		markReadTimeout.current = setTimeout(() => {
			const ids = [...viewableNotificationIds.current];
			markAsReadAPI(ids, selectedTabRef.current === "Users" ? 0 : 1);
			setNotifications((prev) =>
				prev.map((n) => (ids.includes(n.id) ? { ...n, is_read: true } : n)),
			);
			setSectionData((prev) => {
				const updated = { ...prev };
				Object.keys(updated).forEach((section) => {
					updated[section] = updated[section].map((item) =>
						ids.includes(item.id) ? { ...item, is_read: true } : item,
					);
				});
				return updated;
			});
			viewableNotificationIds.current.clear();
		}, 200);
	}).current;

	// ── Menu actions ──────────────────────────────────────────────────────────
	const handleSelectAll = useCallback(() => {
		setIsMultiSelectMode(true);
		setIsSelectAll(true);
		isSelectAllRef.current = true;
		isMultiSelectModeRef.current = true;
		setSelectedIds(new Set(getOnlyNotificationItems(notifications).map((n) => n.id)));
	}, [notifications, getOnlyNotificationItems]);

	const handleMultiSelect = useCallback(() => {
		setIsMultiSelectMode(true);
		setIsSelectAll(false);
		isMultiSelectModeRef.current = true;
		isSelectAllRef.current = false;
		setSelectedIds(new Set());
	}, []);

	const handleCancel = useCallback(() => {
		setIsMultiSelectMode(false);
		setIsSelectAll(false);
		setSelectedIds(new Set());
		isSelectAllRef.current = false;
		isMultiSelectModeRef.current = false;
	}, []);

	const handleDelete = useCallback(async () => {
		try {
			setIsDeleting(true);
			const tabinfo = selectedTabRef.current === "Users" ? "users" : "device";
			const result = await removeNotificationAPI(
				isSelectAllRef.current,
				[...selectedIds],
				tabinfo,
			);
			if (result) {
				handleCancel();
				setLoader(true);
				setPage(1);
				setNotifications([]);
				fetchNotifications(selectedTabRef.current, 1);
			}
		} catch (err) {
			// log("Error deleting notifications:", err);
		} finally {
			setIsDeleting(false);
		}
	}, [selectedIds, handleCancel, fetchNotifications]);

	const toggleSelectItem = useCallback((id) => {
		setSelectedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) {
				next.delete(id);
				setIsSelectAll(false);
				isSelectAllRef.current = false;
			} else {
				next.add(id);
			}
			return next;
		});
	}, []);

	const handleCardOpen = useCallback(
		(item) => {
			if (item?.type == FIRMWARE_NOTIFICATION_TYPE && item.is_read == true) return;
			const ids = [item.id];
			markAsReadAPI(ids, selectedTabRef.current === "Users" ? 0 : 1);
			setNotifications((prev) =>
				prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)),
			);
			setSectionData((prev) => {
				const updated = { ...prev };
				Object.keys(updated).forEach((section) => {
					updated[section] = updated[section].map((it) =>
						it.id === item.id ? { ...it, is_read: true } : it,
					);
				});
				return updated;
			});
			navigation.navigate("OnTheAir", {
				title: "Firmware Update",
			});
		},
		[navigation],
	);

	// ── Stable keyExtractor (use item id, not index, for correct diffing) ─────
	const keyExtractor = useCallback(
		(item, idx) => (item?.id ? item.id.toString() : idx.toString()),
		[],
	);

	// ── renderItem — uses memoized NotificationCard so only touched rows update
	const renderItem = useCallback(
		({ item }) => (
			<NotificationCard
				item={item}
				isMultiSelectMode={isMultiSelectMode}
				isSelected={selectedIds.has(item.id)}
				onToggle={toggleSelectItem}
				onOpen={handleCardOpen}
				theme={theme}
				isDark={isDark}
				iconSize={iconSize}
				styles={styles}
				isTablet={isTablet}
				wpFromPx={wpFromPx}
			/>
		),
		[
			isMultiSelectMode,
			selectedIds,
			toggleSelectItem,
			handleCardOpen,
			theme,
			isDark,
			iconSize,
			styles,
			isTablet,
			wpFromPx,
		],
	);

	// ── Menu items ────────────────────────────────────────────────────────────
	const menuItems = useMemo(
		() => [
			{ label: "Select All", onPress: handleSelectAll },
			{ label: "Multi Select", onPress: handleMultiSelect },
		],
		[handleSelectAll, handleMultiSelect],
	);

	const showBottomBar = isMultiSelectMode && selectedIds.size > 0;

	// ─────────────────────────────────────────────────────────────────────────
	// Render
	// ─────────────────────────────────────────────────────────────────────────
	return (
		<SafeAreaView
			{...elementProps("Notification_SafeAreaView")}
			style={[styles.container, { backgroundColor: theme.colors.background }]}
		>
			<HeaderComponent
				navigation={navigation}
				title="Notification"
				menuIcon={KebabMenuIcon}
				menuItems={menuItems}
				style={{ justifyContent: "center" }}
			/>

			{loader ? (
				<SkeletonLoader type="notification" />
			) : (
				<NetworkErrorScreen
					loading={false}
					error={error}
					onRetry={retryFetch}
					theme={theme}
					style={{ flex: 1 }}
				>
					<View {...elementProps("Notification_Body")} style={styles.body}>
						{/* ── Tabs ────────────────────────────────────────────── */}
						<View {...elementProps("Notification_HeaderTabs")} style={styles.header}>
							{["Users", "Devices"].map((tab) => {
								const isSelected = selectedTab === tab;
								const hasUnread =
									(tab === "Users" && !userAllRead) || (tab === "Devices" && !deviceAllRead);

								return (
									<TouchableOpacity
										key={tab}
										{...elementProps(`Notification_Tab_${tab}`)}
										style={[
											{
												alignItems: "center",
												width: "50%",
												paddingVertical: hpFromPx(10),
												borderBottomWidth: isSelected ? 1 : 0,
											},
											isDark && { borderBottomColor: "rgba(242, 242, 242, 1)" },
										]}
										onPress={() => handleTabSwitch(tab)}
										activeOpacity={0.7}
									>
										<Text
											{...elementProps(`Notification_TabText_${tab}`)}
											style={[
												styles.tab,
												{
													color: isSelected
														? isDark
															? "rgba(242, 242, 242, 1)"
															: "rgba(50, 50, 50, 1)"
														: "rgba(121, 121, 121, 1)",
												},
											]}
										>
											{tab}
											{hasUnread && (
												<Text {...elementProps(`Notification_UnreadDot_${tab}`)} style={styles.greenDot}>
													{" "}
													•
												</Text>
											)}
										</Text>
									</TouchableOpacity>
								);
							})}
						</View>

						{/* ── List ─────────────────────────────────────────────── */}
						<FlatList
							{...elementProps("Notification_FlatList")}
							data={notifications}
							keyExtractor={keyExtractor}
							renderItem={renderItem}
							// ↓ Forces cells to re-render when mode or selection changes
							extraData={flatListExtraData}
							onViewableItemsChanged={onViewableItemsChanged}
							viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
							onEndReached={loadMore}
							onEndReachedThreshold={0.5}
							removeClippedSubviews={true}
							windowSize={10}
							maxToRenderPerBatch={10}
							initialNumToRender={10}
							ListFooterComponent={
								<View
									{...elementProps("Notification_ListFooter")}
									style={
										notifications.length === 0
											? { height: height / 1.3, justifyContent: "center" }
											: { height: height / 5 }
									}
								>
									{loading ? (
										<ActivityIndicator
											{...elementProps("Notification_ListFooter_Loader")}
											style={{ marginVertical: 16 }}
										/>
									) : (
										<Text {...elementProps("Notification_NoMoreText")} style={styles.noMoreText}>
											No more notifications
										</Text>
									)}
								</View>
							}
							contentContainerStyle={{ padding: 16 }}
							showsVerticalScrollIndicator={false}
						/>
					</View>
				</NetworkErrorScreen>
			)}

			{/* Animated bottom bar — slides up/down */}
			<BottomActionBar
				visible={showBottomBar}
				selectedCount={selectedIds.size}
				selectedTab={selectedTab}
				theme={theme}
				onCancel={handleCancel}
				onDelete={handleDelete}
				isDeleting={isDeleting}
				styles={styles}
			/>
		</SafeAreaView>
	);
};

export default Notification;
