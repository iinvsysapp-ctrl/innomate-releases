import {
	sceneListCreation,
	useTheme,
	elementProps,
	getAllScene,
	removeScene,
	KebabMenuIcon,
	InfoIcon,
	DialogService,
	NetworkErrorScreen,
	useNetworkFetch,
	useMinimumLoading,
	DeleteIcon,
} from "@packages/shared";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import {
	StyleSheet,
	Text,
	View,
	TouchableOpacity,
	FlatList,
	Animated,
	Easing,
	ActivityIndicator,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { useCallback, useEffect, useRef, useState } from "react";
import HeaderComponent from "../../components/header_component";
import EditIconSVG from "../../assets/Svg/edit_svg";
import RightArrowSVG from "../../AccountsManagement/HelpSupportSvg/RightArrowSvg";
import SceneSVGNO from "../../assets/Svg/SceneSVGNO";
import { TAB_BAR_HEIGHT } from "../../Application_Configuration_Modules/common_constants";
import SceneInfoPopup from "../components/scene_info_popup";
import { MOBILE_SCREEN_PADDING } from "../../utils/Utils";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

// ─── Design Tokens ────────────────────────────────────────────────────────────
const COLORS = {
	background: "#FDF6F0",
	card: "#FFFFFF",
	primary: "#C9A97A", // warm gold
	primaryText: "#FFFFFF",
	text: "#2D2D2D",
	subText: "#9A9A9A",
	border: "#F0E8DF",
	skeletonBase: "#EDE5DC",
	skeletonHighlight: "#F7F0E8",
	destructive: "#C9A97A",
	checkboxBorder: "#C9A97A",
	checkboxFill: "#C9A97A",
	startedBg: "#E8DDD2",
	startedText: "#8B7355",
};

const RADIUS = { card: BORDER_RADIUS.sm, button: 50, checkbox: 4 };

// ─── Skeleton Loader ──────────────────────────────────────────────────────────
const SkeletonCard = ({ shimmerAnim, theme }) => {
	const shimmerStyle = {
		backgroundColor: shimmerAnim.interpolate({
			inputRange: [0, 1],
			outputRange: [theme.colors.card2, theme.colors.card3],
		}),
	};

	return (
		<View style={[skeletonStyles.card, { backgroundColor: theme.colors.card1 }]}>
			<View style={skeletonStyles.content}>
				<View style={skeletonStyles.textBlock}>
					<Animated.View style={[skeletonStyles.titleBar, shimmerStyle]} />
					<Animated.View style={[skeletonStyles.subBar, shimmerStyle]} />
				</View>
				<Animated.View style={[skeletonStyles.button, shimmerStyle]} />
			</View>
		</View>
	);
};

const skeletonStyles = StyleSheet.create({
	card: {
		backgroundColor: COLORS.card,
		borderRadius: RADIUS.card,
		padding: 16,
		marginBottom: 12,
	},
	content: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	textBlock: { flex: 1, gap: 8 },
	titleBar: {
		height: 14,
		width: "55%",
		borderRadius: 7,
	},
	subBar: {
		height: 10,
		width: "75%",
		borderRadius: 5,
	},
	button: {
		height: 32,
		width: 88,
		borderRadius: RADIUS.button,
	},
});

// ─── Empty State ──────────────────────────────────────────────────────────────
const EmptyState = ({ onCreatePress, onInfoPress, theme }) => (
	<View style={[emptyStyles.wrapper]}>
		<View style={[emptyStyles.card, { backgroundColor: theme.colors.card1 }]}>
			<View
				style={[emptyStyles.iconCircle, { backgroundColor: theme.colors.primaryBrand + "30" }]}
			>
				{/* Magic-wand / sparkle icon */}
				<Text style={[emptyStyles.iconText, { color: theme.colors.primaryBrand }]}>
					<SceneSVGNO width={48} height={48} color={theme.colors.primaryBrand} />
				</Text>
			</View>
			<Text style={[emptyStyles.title, { color: theme.colors.textPrimary }]}>
				Create a New Scene
			</Text>
			<Text
				style={[emptyStyles.subtitle, { color: theme.colors.textSecondary, marginBottom: 12 }]}
			>
				Control multiple devices at once by{"\n"}grouping actions into a single scene
			</Text>
			<TouchableOpacity
				{...elementProps("SceneHome_EmptyInfo_Button")}
				onPress={onInfoPress}
				activeOpacity={0.8}
				style={{
					flexDirection: "row",
					alignItems: "center",
					gap: 6,
					backgroundColor: theme.colors.primaryBrand + "14",
					borderRadius: 50,
					paddingVertical: 6,
					paddingHorizontal: 14,
					marginBottom: 24,
				}}
			>
				<InfoIcon color={theme.colors.primaryBrand} width={14} height={14} />
				<Text style={{ color: theme.colors.primaryBrand, fontSize: 12, fontWeight: "600" }}>
					Scene Info
				</Text>
			</TouchableOpacity>

			<TouchableOpacity
				{...elementProps("SceneHome_CreatePress_Button")}
				style={[emptyStyles.ctaBtn, { backgroundColor: theme.colors.primaryBrand }]}
				onPress={onCreatePress}
				activeOpacity={0.85}
			>
				<Text style={[emptyStyles.ctaText, { color: theme.colors.textButton }]}>
					＋ Create New Scene
				</Text>
			</TouchableOpacity>
		</View>
	</View>
);

const emptyStyles = StyleSheet.create({
	wrapper: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		paddingHorizontal: MOBILE_SCREEN_PADDING,
	},
	card: {
		backgroundColor: COLORS.card,
		padding: 32,
		alignItems: "center",
		width: "100%",
		borderRadius: BORDER_RADIUS.md,
	},
	iconCircle: {
		width: 72,
		height: 72,
		borderRadius: 36,
		backgroundColor: COLORS.skeletonHighlight,
		justifyContent: "center",
		alignItems: "center",
		marginBottom: 20,
	},
	iconText: {
		fontSize: 28,
		color: COLORS.primary,
	},
	title: {
		fontSize: 17,
		fontWeight: "700",
		color: COLORS.text,
		marginBottom: 10,
		textAlign: "center",
		letterSpacing: 0.2,
	},
	subtitle: {
		fontSize: 13,
		color: COLORS.subText,
		textAlign: "center",
		lineHeight: 20,
		marginBottom: 24,
	},
	ctaBtn: {
		backgroundColor: COLORS.primary,
		borderRadius: RADIUS.button,
		paddingVertical: 12,
		paddingHorizontal: 28,
		width: "100%",
		alignItems: "center",
	},
	ctaText: {
		color: COLORS.primaryText,
		fontSize: 14,
		fontWeight: "600",
		letterSpacing: 0.3,
	},
});

// ─── Scene Card ───────────────────────────────────────────────────────────────
const SceneCard = ({
	item,
	editMode,
	selected,
	onToggleSelect,
	onStartPress,
	navigation,
	theme,
	isTriggering,
}) => {
	const scaleAnim = useRef(new Animated.Value(1)).current;

	const handlePressIn = () => {
		Animated.spring(scaleAnim, {
			toValue: 0.97,
			useNativeDriver: true,
		}).start();
	};

	const handlePressOut = () => {
		Animated.spring(scaleAnim, {
			toValue: 1,
			useNativeDriver: true,
		}).start();
	};

	return (
		<Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
			<TouchableOpacity
				{...elementProps("SceneHome_scene_Button")}
				activeOpacity={editMode ? 0.7 : 1}
				onPressIn={handlePressIn}
				onPressOut={handlePressOut}
				onPress={() =>
					navigation.navigate("scene", { scene_id: item._id, scene_name: item.scene_name })
				}
				style={[
					cardStyles.card,
					{
						backgroundColor:
							editMode && selected ? theme.colors.primaryBrand + "26" : theme.colors.card1,
					},
				]}
			>
				<View style={cardStyles.row}>
					{/* Text section */}
					<View style={cardStyles.textBlock}>
						<Text style={[cardStyles.title, { color: theme.colors.textPrimary }]}>
							{item.scene_name}
						</Text>
						{/* <Text style={cardStyles.meta}>
							{item.users ?? 5} Users • {item.rooms ?? 12} Rooms
						</Text>
						<Text style={cardStyles.meta}>• {item.devices ?? 30} Devices</Text> */}
					</View>

					{/* Right section */}
					<View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
						{editMode ? (
							<TouchableOpacity
								{...elementProps("SceneHome_Button3")}
								onPress={() => onToggleSelect(item._id)}
								style={[cardStyles.checkbox, selected && cardStyles.checkboxSelected]}
							>
								{selected && <Text style={cardStyles.checkmark}>✓</Text>}
							</TouchableOpacity>
						) : (
							<TouchableOpacity
								{...elementProps("SceneHome_Button4")}
								style={[
									cardStyles.startBtn,
									{ backgroundColor: theme.colors.primaryBrand },
									isTriggering && cardStyles.startBtnDisabled,
								]}
								onPress={() => onStartPress(item._id)}
								activeOpacity={0.8}
								disabled={isTriggering}
							>
								{isTriggering ? (
									<View style={cardStyles.startBtnContent}>
										<ActivityIndicator size="small" color={COLORS.primaryText} />
										<Text style={[cardStyles.startBtnText]}>Starting...</Text>
									</View>
								) : (
									<Text style={[cardStyles.startBtnText]}>{"Let's Start"}</Text>
								)}
							</TouchableOpacity>
						)}

						<RightArrowSVG height={12} color={theme.colors.textSecondary} />
					</View>
				</View>
			</TouchableOpacity>
		</Animated.View>
	);
};

const cardStyles = StyleSheet.create({
	card: {
		// backgroundColor: COLORS.card,
		borderRadius: BORDER_RADIUS.sm,
		padding: 16,
		marginBottom: 6,
		shadowColor: "#C9A97A22",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.25,
		shadowRadius: 8,
		elevation: 2,
	},
	row: {
		flexDirection: "row",
		alignItems: "center",
		justifyContent: "space-between",
	},
	textBlock: { flex: 1, gap: 3 },
	title: {
		fontSize: 15,
		fontWeight: "700",
		color: COLORS.text,
		letterSpacing: 0.15,
		marginBottom: 4,
	},
	meta: {
		fontSize: 11,
		color: COLORS.subText,
		lineHeight: 16,
	},
	startBtn: {
		backgroundColor: COLORS.primary,
		paddingVertical: 8,
		paddingHorizontal: 16,
		borderRadius: RADIUS.button,
		minWidth: 90,
		alignItems: "center",
	},
	startBtnContent: {
		flexDirection: "row",
		alignItems: "center",
		gap: 6,
	},
	startBtnDisabled: {
		opacity: 0.7,
	},
	startedBtn: {
		backgroundColor: COLORS.startedBg,
	},
	startBtnText: {
		color: COLORS.primaryText,
		fontSize: 12,
		fontWeight: "600",
	},
	startedBtnText: {
		color: COLORS.startedText,
	},
	checkbox: {
		width: 22,
		height: 22,
		borderRadius: RADIUS.checkbox,
		borderWidth: 1.5,
		borderColor: COLORS.checkboxBorder,
		justifyContent: "center",
		alignItems: "center",
		marginLeft: 12,
	},
	checkboxSelected: {
		backgroundColor: COLORS.checkboxFill,
		borderColor: COLORS.checkboxFill,
	},
	checkmark: {
		color: "#FFF",
		fontSize: 13,
		fontWeight: "700",
		lineHeight: 15,
	},
});

// ─── Main Screen ──────────────────────────────────────────────────────────────
const MenuObj = [{ label: "edit", icon: EditIconSVG }];

const Scene_Home = () => {
	const [showMenu, setShowMenu] = useState(false);
	const [scenes, setScenes] = useState([]);
	const [editMode, setEditMode] = useState(false);
	const [selectedIds, setSelectedIds] = useState([]);
	const [selectAll, setSelectAll] = useState(false);
	const [triggeringSceneId, setTriggeringSceneId] = useState(null);
	const [deleting, setDeleting] = useState(false);
	const userDetails = useSelector((state) => state.user_state.profileInfo);

	const shimmerAnim = useRef(new Animated.Value(0)).current;
	const firstFocus = useRef(true);
	const navigation = useNavigation();
	const dispatch = useDispatch();
	const { theme } = useTheme();

	// Shimmer loop
	useEffect(() => {
		const loop = Animated.loop(
			Animated.sequence([
				Animated.timing(shimmerAnim, {
					toValue: 1,
					duration: 900,
					easing: Easing.inOut(Easing.ease),
					useNativeDriver: false,
				}),
				Animated.timing(shimmerAnim, {
					toValue: 0,
					duration: 900,
					easing: Easing.inOut(Easing.ease),
					useNativeDriver: false,
				}),
			]),
		);
		loop.start();
		return () => loop.stop();
	}, [shimmerAnim]);

	// fetchData only calls this page's API — hook owns loading/error/retry
	const fetchData = useCallback(async () => {
		const result = await getAllScene();
		setScenes(result ?? []);
	}, []);

	const { loading, error, retry } = useNetworkFetch(fetchData, []);
	// Hold the skeleton for a beat so fast responses don't flash it
	const showSkeleton = useMinimumLoading(loading);

	// Re-fetch when navigating back to this screen; skip the initial focus
	// so mount fetch and focus fetch don't both fire on first render
	useFocusEffect(
		useCallback(() => {
			if (firstFocus.current) {
				firstFocus.current = false;
				return;
			}
			retry();
		}, [retry]),
	);

	const handleNavigateMenu = (index) => {
		setShowMenu(false);
		if (index === 0) {
			setEditMode(true);
		}
	};

	const handleToggleSelect = (id) => {
		setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
	};

	const handleSelectAll = () => {
		if (selectAll) {
			setSelectedIds([]);
			setSelectAll(false);
		} else {
			setSelectedIds(scenes.map((s) => s._id));
			setSelectAll(true);
		}
	};

	const handleDeleteSelected = async () => {
		if (deleting || selectedIds.length === 0) return;
		setDeleting(true);
		try {
			const results = await Promise.all(selectedIds.map((id) => removeScene(id)));
			const removedCount = results.filter((r) => r?.status >= 200 && r?.status <= 299).length;
			if (removedCount > 0) {
				toastShow(`Scene${removedCount > 1 ? "s" : ""} deleted successfully`);
			}
		} finally {
			setDeleting(false);
			setSelectedIds([]);
			setSelectAll(false);
			setEditMode(false);
			retry();
		}
	};

	const handleStartPress = async (id) => {
		if (!id || triggeringSceneId) return;
		setTriggeringSceneId(id);
		setScenes((prev) => prev.map((s) => (s._id === id ? { ...s, started: !s.started } : s)));
		console.error("Starting scene with ID:", id, userDetails);
		try {
			await sceneListCreation(id, userDetails);
		} finally {
			setTriggeringSceneId(null);
		}
	};

	const handleExitEdit = () => {
		setEditMode(false);
		setSelectedIds([]);
		setSelectAll(false);
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			paddingBottom: TAB_BAR_HEIGHT,
		},
		listContainer: {
			flexGrow: 1,
			paddingHorizontal: MOBILE_SCREEN_PADDING,
			paddingTop: 12,
			paddingBottom: 16,
		},
		skeletonList: {
			flex: 1,
			paddingHorizontal: 16,
			paddingTop: 12,
		},
		selectAllRow: {
			flexDirection: "row",
			justifyContent: "flex-end",
			marginBottom: 8,
			paddingHorizontal: MOBILE_SCREEN_PADDING,
		},
		selectAllText: {
			fontSize: 13,
			color: COLORS.primary,
			fontWeight: "600",
		},
		footer: {
			paddingHorizontal: 16,
			paddingTop: 16,
		},
		addBtn: {
			backgroundColor: COLORS.primary,
			borderRadius: RADIUS.button,
			paddingVertical: 14,
			alignItems: "center",
		},
		addBtnText: {
			color: COLORS.primaryText,
			fontSize: 15,
			fontWeight: "600",
			letterSpacing: 0.3,
		},
		deleteBtn: {
			backgroundColor: COLORS.primary,
			borderRadius: RADIUS.button,
			paddingVertical: 14,
			alignItems: "center",
			opacity: selectedIds.length === 0 ? 0.55 : 1,
		},
		deleteBtnText: {
			color: COLORS.primaryText,
			fontSize: 15,
			fontWeight: "600",
			letterSpacing: 0.3,
		},
	});

	return (
		<View style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<HeaderComponent
				navigation={navigation}
				onBackPress={editMode ? handleExitEdit : undefined}
				title={"Scenes"}
				menuIcon={KebabMenuIcon}
				menuItems={
					!editMode && !showSkeleton && scenes.length > 0
						? [
								{ label: "Delete", onPress: () => setEditMode(true) },
								{
									label: "Scene Info",
									onPress: () =>
										DialogService.show({
											model: 7,
											ispopup: false,
											title: "Scene Info",
											component: SceneInfoPopup,
										}),
								},
							]
						: []
				}
				theme={theme}
			/>

			{showSkeleton && (
				<View style={[styles.skeletonList, { backgroundColor: theme.colors.background }]}>
					{[1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
						<SkeletonCard key={k} shimmerAnim={shimmerAnim} theme={theme} />
					))}
				</View>
			)}

			{!showSkeleton && (
				<NetworkErrorScreen
					loading={false}
					error={error}
					onRetry={retry}
					theme={theme}
					style={{ flex: 1 }}
				>
					{scenes.length === 0 ? (
						<EmptyState
							theme={theme}
							onCreatePress={() => navigation.navigate("createScene", { mode: "create" })}
							onInfoPress={() =>
								DialogService.show({
									model: 7,
									ispopup: false,
									title: "Scene Info",
									component: SceneInfoPopup,
								})
							}
						/>
					) : (
						<>
							{editMode && (
								<View style={styles.selectAllRow}>
									<TouchableOpacity
										{...elementProps("SceneHome_SelectAll_Button")}
										onPress={handleSelectAll}
									>
										<Text style={styles.selectAllText}>{selectAll ? "Deselect All" : "Select All"}</Text>
									</TouchableOpacity>
								</View>
							)}

							<FlatList
								initialNumToRender={10}
								maxToRenderPerBatch={10}
								windowSize={11}
								data={scenes}
								keyExtractor={(item) => item._id}
								contentContainerStyle={styles.listContainer}
								renderItem={({ item }) => (
									<SceneCard
										item={item}
										editMode={editMode}
										selected={selectedIds.includes(item._id)}
										onToggleSelect={handleToggleSelect}
										onStartPress={handleStartPress}
										isTriggering={triggeringSceneId === item._id}
										navigation={navigation}
										theme={theme}
									/>
								)}
								showsVerticalScrollIndicator={false}
							/>

							<View style={styles.footer}>
								{editMode ? (
									<View
										{...elementProps("SceneHome_DeleteBar")}
										style={{
											flexDirection: "row",
											alignItems: "center",
											justifyContent: "space-between",
											gap: 12,
											backgroundColor: theme.colors.card1,
											borderRadius: BORDER_RADIUS.sm,
											paddingVertical: 10,
											paddingHorizontal: 16,
										}}
									>
										<Text
											style={{
												color: theme.colors.textPrimary,
												fontSize: 13,
												fontWeight: "600",
												flex: 1,
											}}
										>
											{selectedIds.length > 0
												? `${selectedIds.length} scene${selectedIds.length > 1 ? "s" : ""} selected`
												: "Select scenes to delete"}
										</Text>
										<TouchableOpacity
											{...elementProps("SceneHome_CancelDelete_Button")}
											style={{
												borderRadius: 50,
												borderWidth: 1,
												borderColor: theme.colors.divider1,
												paddingVertical: 10,
												paddingHorizontal: 20,
											}}
											onPress={handleExitEdit}
											activeOpacity={0.85}
										>
											<Text
												style={{
													color: theme.colors.textSecondary,
													fontSize: 13,
													fontWeight: "600",
												}}
											>
												Cancel
											</Text>
										</TouchableOpacity>
										<TouchableOpacity
											{...elementProps("SceneHome_DeleteSelected_Button")}
											style={{
												backgroundColor: theme.colors.red,
												borderRadius: 50,
												paddingVertical: 10,
												paddingHorizontal: 24,
												opacity: selectedIds.length === 0 || deleting ? 0.4 : 1,
											}}
											onPress={() => {
												DialogService.show({
													model: 3,
													title: `Delete Scene${selectedIds.length > 1 ? "s" : ""}`,
													desc: `Are you sure you want to delete ${selectedIds.length} scene${
														selectedIds.length > 1 ? "s" : ""
													}? This action cannot be undone.`,
													but1Text: "Cancel",
													but2Text: "Delete",
													variant: "danger",
													icon: () => <DeleteIcon color={theme.colors.redLight} height={24} width={20} />,
													iconBgColor: theme.colors.redVeryLight,
													but2Func: async () => handleDeleteSelected(),
												});
											}}
											disabled={selectedIds.length === 0 || deleting}
											activeOpacity={0.85}
										>
											<Text style={[styles.deleteBtnText]}>{deleting ? "Deleting..." : "Delete"}</Text>
										</TouchableOpacity>
									</View>
								) : (
									<TouchableOpacity
										{...elementProps("SceneHome_createScene_Button")}
										style={[styles.addBtn, { backgroundColor: theme.colors.primaryBrand }]}
										onPress={() => navigation.navigate("createScene", { mode: "create" })}
										activeOpacity={0.85}
									>
										<Text style={[styles.addBtnText]}>Add Scene</Text>
									</TouchableOpacity>
								)}
							</View>
						</>
					)}
				</NetworkErrorScreen>
			)}
		</View>
	);
};

export default Scene_Home;
