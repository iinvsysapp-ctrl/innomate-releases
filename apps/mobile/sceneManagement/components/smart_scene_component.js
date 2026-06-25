// import { useCallback, useContext, useEffect, useState } from "react";
// import {
// 	FlatList,
// 	StyleSheet,
// 	Text,
// 	TouchableOpacity,
// 	View,
// 	ActivityIndicator,
// } from "react-native";
// import { useSelector } from "react-redux";
// import { useResponsive } from "../../config/responsiveConvert";
// import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
// import AddIconSVg from "../../assets/Svg/AddIconSVG";
// import { toPascalCase } from "../../UserControl_Management/helper";
// import { AuthContext } from "../../Store/context";
// import { sceneListCreation } from "../helper";
// import { SCENE_LIMIT } from "../../constants";
// import Icon from "react-native-vector-icons/AntDesign";
// import { useFocusEffect } from "@react-navigation/native";
// import SkeletonPlaceholder from "react-native-skeleton-placeholder";
// import LightbulbIdeasIcon from "../../assets/Svg/LightbulbIdeasIcon";
// import Ionicons from "react-native-vector-icons/MaterialCommunityIcons";
// import {
// 	apiService,
// 	elementProps
// } from "@packages/shared";

// const SmartScene_Component = ({ navigation }) => {
// 	const [scenes, setScenes] = useState([]);
// 	const [loading, setLoading] = useState(true); // Add loading state

// 	const app_theme = useSelector((state) => state.ui_state.app_theme);
// 	const isTablet = useSelector((state) => state.ui_state.isTablet);
// 	const { loginState } = useContext(AuthContext);
// 	const { userDetails } = loginState;
// 	const { hpFromPx, wpFromPx, rfFromPx } = useResponsive();
// 	const THEME = useSelector((state) => state.ui_state.app_theme);

// 	const getScenes = async () => {
// 		try {
// 			setLoading(true); // Start loading
// 			const payload = {
// 				method: "get",
// 				url: "users/get-all-scenes",
// 				data: "",
// 			};

// 			const response = await apiService(payload);
// 			if (response?.status >= 200 && response?.status <= 299) {
// 				setScenes(response?.data?.scenes || []);
// 			}
// 		} catch (error) {
// 			//console.error("Error fetching scenes:", error);
// 		} finally {
// 			setLoading(false); // Stop loading regardless of success/failure
// 		}
// 	};

// 	// Use useFocusEffect to reload when screen comes into focus
// 	useFocusEffect(
// 		useCallback(() => {
// 			getScenes();
// 		}, []),
// 	);

// 	// Main function
// 	const getSceneList_SerialNo = async (sceneId) => {
// 		console.error("Scene list creation initiated for scene ID:", userDetails);
// 		sceneListCreation(sceneId, userDetails);
// 	};

// 	const styles = StyleSheet.create({
// 		title: {
// 			fontFamily: FONT_FAMILY_BOLD,
// 			fontSize: rfFromPx(isTablet ? 22 : 18),
// 			marginVertical: hpFromPx(20),
// 		},
// 		addCard: {
// 			width: wpFromPx(isTablet ? 150 : 110),
// 			height: hpFromPx(isTablet ? 130 : 110),
// 			borderWidth: 1,
// 			borderStyle: "dashed",
// 			borderRadius: 10,
// 			borderColor: PRIMARY_COLOR,
// 			alignItems: "center",
// 			justifyContent: "center",
// 			backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#FFFFFF",
// 		},
// 		sceneCard: {
// 			width: wpFromPx(isTablet ? 150 : 110),
// 			height: hpFromPx(isTablet ? 130 : 110),
// 			borderRadius: 10,
// 			borderWidth: 1,
// 			paddingTop: hpFromPx(isTablet ? 17 : 16),
// 			paddingBottom: hpFromPx(isTablet ? 12 : 6),
// 			paddingLeft: wpFromPx(isTablet ? 12 : 6),
// 			paddingRight: wpFromPx(isTablet ? 12 : 6),
// 			justifyContent: "space-between",
// 			alignItems: "center",
// 		},
// 		sceneName: {
// 			fontSize: rfFromPx(isTablet ? 16 : 14),
// 			textAlign: "center",
// 			fontFamily: FONT_FAMILY_REGULAR,
// 			color: "#797979",
// 		},
// 		startButton: {
// 			backgroundColor: PRIMARY_COLOR,
// 			borderRadius: 5,
// 			paddingVertical: hpFromPx(6),
// 			paddingHorizontal: wpFromPx(12),
// 			alignItems: "center",
// 		},
// 		startButtonText: {
// 			color: "#fff",
// 			fontSize: rfFromPx(14),
// 			fontFamily: FONT_FAMILY_REGULAR,
// 		},
// 		container: {
// 			width: "100%",
// 			height: hpFromPx(77),
// 			flexDirection: "row",
// 			alignItems: "center",
// 			borderRadius: 10,
// 			paddingVertical: hpFromPx(10),
// 			paddingHorizontal: wpFromPx(20),
// 		},
// 		sceneIcon: {
// 			aspectRatio: 1,
// 			height: "100%",
// 			alignItems: "center",
// 			justifyContent: "center",
// 			borderRadius: 10,
// 		},
// 		content: {
// 			paddingLeft: wpFromPx(isTablet ? 26 : 14),
// 			flex: 1,
// 			height: "100%",
// 			justifyContent: "center",
// 		},
// 		subtitle: {
// 			fontSize: rfFromPx(isTablet ? 16 : 12),
// 			fontWeight: "400",
// 			fontFamily: FONT_FAMILY_REGULAR,
// 			paddingTop: hpFromPx(4),
// 			paddingRight: wpFromPx(4),
// 		},
// 		noscenetitle: {
// 			fontSize: rfFromPx(isTablet ? 18 : 14),
// 			fontWeight: "400",
// 			fontFamily: FONT_FAMILY_BOLD,
// 		},
// 		loadingContainer: {
// 			flex: 1,
// 			justifyContent: "center",
// 			alignItems: "center",
// 			minHeight: hpFromPx(isTablet ? 130 : 110),
// 		},
// 	});

// 	/** Render a scene card */
// 	const renderSceneCard = ({ item }) => {
// 		// Prevent accidental render of add_new as a scene card
// 		if (item._id === "add_new") return null;

// 		return (
// 			<TouchableOpacity
// 				{...elementProps(`SceneCard_${item._id}`)}
// 				onPress={() =>
// 					navigation.navigate("scene", { scene_id: item._id, scene_name: item.scene_name })
// 				}
// 			>
// 				<View
// 					{...elementProps(`SceneCardContainer_${item._id}`)}
// 					style={[
// 						styles.sceneCard,
// 						{
// 							borderColor: PRIMARY_COLOR,
// 							backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#FFFFFF",
// 						},
// 					]}
// 				>
// 					<Text {...elementProps(`SceneName_${item._id}`)} style={[styles.sceneName]}>
// 						{toPascalCase(item.scene_name || "Scene Name")}
// 					</Text>
// 					<TouchableOpacity
// 						{...elementProps(`SceneStartBtn_${item._id}`)}
// 						style={styles.startButton}
// 						onPress={() => getSceneList_SerialNo(item._id)}
// 					>
// 						<Text {...elementProps(`SceneName_${item._id}`)} style={styles.startButtonText}>
// 							Let's Start
// 						</Text>
// 					</TouchableOpacity>
// 				</View>
// 			</TouchableOpacity>
// 		);
// 	};
// 	if (loading) {
// 		return (
// 			<View {...elementProps("SmartScene_Container")} style={{ flex: 1 }}>
// 				<Text
// 					{...elementProps("SmartScene_Title")}
// 					style={[styles.title, { color: app_theme.text }]}
// 				>
// 					Smart Scenes
// 				</Text>
// 				<View style={styles.loadingContainer}>
// 					{/* <ActivityIndicator size="large" color={PRIMARY_COLOR} /> */}
// 				</View>
// 			</View>
// 		);
// 	}

// 	return (
// 		<View {...elementProps("SmartScene_Container")} style={{ flex: 1 }}>
// 			{/* Title */}
// 			<Text
// 				{...elementProps("SmartScene_Title")}
// 				style={[styles.title, { color: app_theme.text }]}
// 			>
// 				Smart Scenes
// 			</Text>
// 			{scenes.length !== 0 ? (
// 				<FlatList
// 					{...elementProps("SmartScene_FlatList")}
// 					data={[{ _id: "add_new" }, ...scenes]}
// 					renderItem={({ item }) =>
// 						item._id === "add_new" && scenes.length < SCENE_LIMIT ? (
// 							<TouchableOpacity
// 								{...elementProps("AddNewScene_Card")}
// 								style={styles.addCard}
// 								onPress={() => navigation.navigate("createScene", { mode: "create" })}
// 							>
// 								<AddIconSVg {...elementProps("AddNewScene_Icon")} color={PRIMARY_COLOR} />
// 							</TouchableOpacity>
// 						) : (
// 							renderSceneCard({ item })
// 						)
// 					}
// 					keyExtractor={(item) => String(item._id)}
// 					horizontal
// 					showsHorizontalScrollIndicator={false}
// 					contentContainerStyle={{ gap: wpFromPx(15) }}
// 				/>
// 			) : (
// 				<TouchableOpacity
// 					{...elementProps("SmartSceneComponent_createScene_Button")}
// 					style={[styles.container, { backgroundColor: THEME.profileBoxColor }]}
// 					onPress={() => navigation.navigate("createScene", { mode: "create" })}
// 				>
// 					<View
// 						{...elementProps("ProfileImageContainer")}
// 						style={[styles.sceneIcon, { backgroundColor: "#D9D9D9" }]}
// 					>
// 						<LightbulbIdeasIcon size={35} />
// 						{/* <Ionicons name="home-group-plus" size={28} color="#040403bb" /> */}
// 					</View>
// 					<View {...elementProps("HierarchyTextContainer")} style={styles.content}>
// 						<Text
// 							{...elementProps("HierarchyListTitle")}
// 							style={[styles.noscenetitle, { color: THEME.text }]}
// 						>
// 							No Smart Scenes Created Yet
// 						</Text>
// 						<Text
// 							{...elementProps("HierarchyListSubtitle")}
// 							style={[styles.subtitle, { color: THEME.themeAutoIconSelectedColor }]}
// 						>
// 							Create routines like Morning, Sleep, Away Mode
// 						</Text>
// 					</View>

// 					<Icon
// 						{...elementProps("SCH_ADD_PLUS_ICON")}
// 						name="plus"
// 						size={20}
// 						style={{ width: 17.2 }}
// 						color={"#797979"}
// 						onPress={() => {}}
// 					/>
// 				</TouchableOpacity>
// 			)}
// 		</View>
// 	);
// };

// export default SmartScene_Component;
