// import React, { useCallback, useState } from "react";
// import { View, StyleSheet, SafeAreaView, Dimensions } from "react-native";
// import HomeIconSVG from "../../assets/Svg/home_icon_svg"; // Your SVG icon
// import { FONT_FAMILY_BOLD, height } from "../../config/theme";
// import EditIconSVG from "../../assets/Svg/edit_svg";
// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import { useSelector } from "react-redux";
// import NetworkErrorScreen from "../../Application_Configuration_Modules/Component_Layer/NoInternet/no_internet_component";
// import MenuBarComponent from "../../Application_Configuration_Modules/Component_Layer/Menu/menu_component";
// import { rfFromPx } from "../../Application_Configuration_Modules/Scheduler_Module/scheduler_component/config";
// import { RenderBody, RenderHeader } from "./flat_home_component";
// import { useResponsive } from "../../config/responsiveConvert";
// import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
// import MainBottomTabBar from "../../components/MainBottomTabBar";
// import {
// 	apiService, getHierarchyDetails, getSharedHierarchy,
// 	elementProps
// } from "@packages/shared";

// const { width } = Dimensions.get("window");

// const MenuObj = [
// 	{
// 		text_name: "Add and Edit",
// 		icon_svg: <EditIconSVG />,
// 	},
// ];

// const Homes_screen = (props) => {
// 	const navigation = useNavigation();
// 	const app_theme = useSelector((state) => state.ui_state.app_theme);
// 	const HierarchyData = props.route?.params?.item;
// 	const hierarchyLevel = props.route?.params?.hierarchyLevel;
// 	const breadCrumbs = props.route?.params?.breadCrumbs;
// 	const getFloorData = props.route?.params?.getFloorData;
// 	const isSharedScreen = props.route?.params?.isSharedScreen || false;
// 	const user_id = props.route?.params?.user_id;
// 	const [showMenu, setShowMenu] = useState(false);
// 	const [HierarchyDetails, setHierarchyDetails] = useState([]);
// 	const [networkError, setNetworkError] = useState(false);
// 	const [loader, setLoader] = useState(true);
// 	const isTablet = useSelector((state) => state.ui_state.isTablet);
// 	const { wpFromPx, hpFromPx } = useResponsive();

// 	const toggleMenu = () => setShowMenu((prev) => !prev);
// 	const handleRoom = (item) => {
// 		const breadCrumbsData = getFloorData ? [item.name] : [...breadCrumbs, item.name];
// 		navigation.navigate("Rooms", {
// 			item,
// 			hierarchyLevel,
// 			breadCrumbs: breadCrumbsData,
// 			isSharedScreen,
// 			user_id,
// 		});
// 	};

// 	useFocusEffect(
// 		useCallback(() => {
// 			if (getFloorData) {
// 				getFloorDataAPI();
// 			} else {
// 				if (isSharedScreen) {
// 					getSharedHierarchyAPI(user_id, HierarchyData?.location_id);
// 				} else {
// 					getHierarchyDetailsAPI(HierarchyData?._id);
// 				}
// 			}
// 			return () => {
// 				setShowMenu(false);
// 			};
// 		}, []),
// 	);

// 	const getFloorDataAPI = async () => {
// 		const payload = {
// 			method: "get",
// 			url: `users/get-top-hierarchy`,
// 			data: "",
// 		};

// 		const response = await apiService(payload);
// 		if (response?.status >= 200 && response?.status <= 299) {
// 			const topHierarchy = response?.data?.topHierarchy;
// 			setHierarchyDetails(topHierarchy);
// 		} else {
// 			if (!(response?.status >= 400 && response?.status <= 499)) {
// 				setNetworkError(true);
// 			}
// 		}
// 		setLoader(false);
// 	};
// 	const getSharedHierarchyAPI = async (user_id, location_id) => {
// 		const sharedPayload = await getSharedHierarchy(user_id, location_id);
// 		setHierarchyDetails(sharedPayload?.data?.locations);
// 		setLoader(false);
// 	};

// 	const getHierarchyDetailsAPI = async (id) => {
// 		id = id || undefined;

// 		if (!id) {
// 			setLoader(false);
// 			return;
// 		}
// 		const result = await getHierarchyDetails(id);
// 		setHierarchyDetails(result.data.data || []);
// 		// const payload = {
// 		// 	method: "get",
// 		// 	url: `/users/get-sub-hierarchy?hierarchy_id=${id}`,
// 		// 	data: "",
// 		// };

// 		// const response = await apiService(payload);
// 		// if (response?.status >= 200 && response?.status <= 299) {
// 		// 	setLoader(false);
// 		// 	let leafHierarchyData = response?.data?.leafHierarchy;
// 		// 	if (isSharedScreen) {
// 		// 		leafHierarchyData = leafHierarchyData.filter((item) => {
// 		// 			return item.dev_role != null;
// 		// 		});
// 		// 	}
// 		// 	setHierarchyDetails(leafHierarchyData);
// 		// } else {
// 		// 	if (!(response?.status >= 400 && response?.status <= 499)) {
// 		// 		setNetworkError(true);
// 		// 	}
// 		// }
// 		setLoader(false);
// 	};

// 	const handleReload = () => {
// 		setNetworkError(false);
// 		setLoader(true);
// 		getHierarchyDetailsAPI(HierarchyData?._id);
// 	};

// 	const navigateToHierarchy = () => {
// 		if (getFloorData) {
// 			navigation.navigate("hierarchy", {
// 				HierarchyDetails,
// 				tabs: hierarchyLevel,
// 				parentHierarchy: null,
// 				activeTabIndex: 0,
// 				breadCrumbs: [],
// 				editHierarchy: true,
// 				node: 2,
// 			});
// 		} else {
// 			navigation.navigate("hierarchy", {
// 				HierarchyDetails,
// 				tabs: hierarchyLevel,
// 				parentHierarchy: HierarchyData,
// 				activeTabIndex: hierarchyLevel?.length - 2,
// 				breadCrumbs: breadCrumbs,
// 				editHierarchy: true,
// 				node: 2,
// 			});
// 		}
// 	};

// 	const handleNavigateMenu = (index) => {
// 		setShowMenu(false);
// 		if (index == 1) {
// 			navigation.navigate("shareControl");
// 		} else {
// 			if (getFloorData) {
// 				navigation.navigate("hierarchy", {
// 					HierarchyDetails,
// 					tabs: hierarchyLevel,
// 					parentHierarchy: null,
// 					activeTabIndex: 0,
// 					breadCrumbs: [],
// 					editHierarchy: true,
// 					node: 2,
// 				});
// 			} else {
// 				navigation.navigate("hierarchy", {
// 					HierarchyDetails,
// 					tabs: hierarchyLevel,
// 					parentHierarchy: HierarchyData,
// 					activeTabIndex: hierarchyLevel?.length - 2,
// 					breadCrumbs: breadCrumbs,
// 					editHierarchy: true,
// 					node: 2,
// 				});
// 			}
// 			// navigation.navigate("hierarchy", {
// 			//   HierarchyDetails,
// 			//   tabs: hierarchyLevel,
// 			//   parentHierarchy: HierarchyData,
// 			//   activeTabIndex: 2,
// 			//   breadCrumbs: breadCrumbs,
// 			// });
// 		}
// 	};

// 	return (
// 		<SafeAreaView
// 			{...elementProps("Homes_SafeAreaView")}
// 			style={[
// 				styles.container,
// 				{
// 					backgroundColor:
// 						app_theme?.mode == "dark" ? "rgba(8, 16, 12, 1)" : "rgba(242, 242, 242, 1)",
// 				},
// 			]}
// 		>
// 			{showMenu && (
// 				<MenuBarComponent
// 					{...elementProps("Homes_MenuBar")}
// 					onPress={(index) => handleNavigateMenu(index)}
// 					onClose={() => setShowMenu(false)}
// 					MenuObj={MenuObj}
// 				/>
// 			)}
// 			{networkError && (
// 				<NetworkErrorScreen
// 					{...elementProps("Homes_NetworkError")}
// 					Reload={() => handleReload()}
// 				/>
// 			)}
// 			{loader ? (
// 				// <LoaderComponent height={height} />
// 				<SkeletonLoader {...elementProps("Homes_SkeletonLoader")} type={"room"} />
// 			) : (
// 				<>
// 					<RenderHeader
// 						{...elementProps("Homes_Header")}
// 						backgroundImage={require("../../assets/images/room_background.jpg")}
// 						navigation={navigation}
// 						showMenu={showMenu}
// 						toggleMenu={toggleMenu}
// 						title={getFloorData ? hierarchyLevel[0] : hierarchyLevel[hierarchyLevel?.length - 2]}
// 						breadCrumbs={breadCrumbs}
// 					/>
// 					<RenderBody
// 						{...elementProps("Homes_RenderBody")}
// 						HierarchyDetails={HierarchyDetails}
// 						handleRoom={handleRoom}
// 						navigateToHierarchy={navigateToHierarchy}
// 						icon={
// 							<HomeIconSVG
// 								{...elementProps("Homes_HomeIcon")}
// 								width={wpFromPx(60)}
// 								height={hpFromPx(60)}
// 								color={app_theme?.mode == "dark" && "rgba(121, 121, 121, 1)"}
// 							/>
// 						}
// 					/>
// 				</>
// 			)}
// 			<View>
// 				<MainBottomTabBar currentTab="Apartment" />
// 			</View>
// 		</SafeAreaView>
// 	);
// };

// const styles = StyleSheet.create({
// 	container: {
// 		flex: 1,
// 	},
// 	background: { height: height / 2, width: "100%" },
// 	gradient: {
// 		...StyleSheet.absoluteFillObject,
// 	},
// 	header: {
// 		position: "absolute",
// 		top: 30,
// 		width: "100%",
// 		height: "10%",
// 		flexDirection: "row",
// 		justifyContent: "space-between",
// 		alignItems: "center",
// 	},
// 	headerTitle: {
// 		fontSize: 20,
// 		fontWeight: "bold",
// 		color: "#000",
// 	},
// 	list: {
// 		paddingBottom: 40,
// 		backgroundColor: "#fff",
// 	},
// 	card: {
// 		borderRadius: 12,
// 		width: (width - 48) / 2,
// 		height: 170,
// 		marginBottom: 16,
// 		marginTop: 10,
// 		marginHorizontal: 12,
// 		padding: 20,
// 		// justifyContent: "center",
// 		// alignItems: "center",
// 	},
// 	cardText: {
// 		// textTransform: "capitalize",
// 		color: "#333",
// 	},
// 	menuIcon: {
// 		width: width / 6,
// 		height: "100%",
// 		alignItems: "center",
// 		justifyContent: "center",
// 	},
// 	breadcrumbs: {
// 		// textTransform: "capitalize",
// 		fontSize: rfFromPx(16),
// 		flexWrap: "wrap",
// 		fontFamily: FONT_FAMILY_BOLD,
// 		fontWeight: "400",
// 	},
// 	breadcrumbsView: {
// 		width: "95%",
// 		justifyContent: "flex-end",
// 		marginLeft: 10,
// 		height: "65%",
// 		// backgroundColor: "red",
// 	},
// });

// export default Homes_screen;
