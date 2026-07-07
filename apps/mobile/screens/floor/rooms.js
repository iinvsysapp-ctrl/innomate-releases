// import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
// import {
// 	View,
// 	Text,
// 	ImageBackground,
// 	StyleSheet,
// 	TouchableOpacity,
// 	SafeAreaView,
// 	ScrollView,
// } from "react-native";
// import LinearGradient from "react-native-linear-gradient";
// import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, height } from "../../config/theme";
// import EditIconSVG from "../../assets/Svg/edit_svg";
// import { useFocusEffect, useNavigation } from "@react-navigation/native";
// import RightArrowSVG from "../../assets/Svg/right_arrow_svg";
// import HeaderComponent from "../../components/header_component";
// import { BASEURL } from "../../Application_Configuration_Modules/api/base_url";
// import NoFloorDataComponent from "../../components/no_floor_data_component";
// import { useSelector } from "react-redux";
// import NetworkErrorScreen from "../../Application_Configuration_Modules/Component_Layer/NoInternet/no_internet_component";
// import { getHierarchyDetails, getlistofdevices, getSharedHierarchy, getUser, setLocation_Id, elementProps, apiService } from "@packages/shared";
// import MenuBarComponent from "../../Application_Configuration_Modules/Component_Layer/Menu/menu_component";
// import { useResponsive } from "../../config/responsiveConvert";
// import { toPascalCase } from "../../UserControl_Management/helper";
// import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
// import MainBottomTabBar from "../../components/MainBottomTabBar";
// const MenuObj = [
// 	{
// 		text_name: "Add and Edit",
// 		icon_svg: <EditIconSVG />,
// 	},
// ];

// const Rooms_screen = (props) => {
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
// 	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
// 	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

// 	const toggleMenu = () => setShowMenu((prev) => !prev);

// 	const listOfDeviceAPI = async (id, item) => {
// 		// const associative_devices = await getlistofdevices(id, isSharedScreen ? user_id : null);
// 		await setLocation_Id(id);
// 		const payload = {
// 			method: "post",
// 			url: `devices/listOfDevice?location_id=${id}`,
// 			data: "",
// 		};

// 		const response = await apiService(payload);
// 		if (response?.status >= 200 && response?.status <= 299) {
// 			const listOfDevice = response?.data;

// 			navigation.navigate("DevicesScreen", {
// 				listOfDevice: listOfDevice.associative_devices,
// 				item,
// 				room_id: id,
// 				access: item?.dev_role || null,
// 				isSharedScreen,
// 			});
// 		} else {
// 			if (!(response?.status >= 400 && response?.status <= 499)) {
// 			}
// 		}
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
// 	const getSharedHierarchyAPI = async (user_id, location_id) => {
// 		const sharedPayload = await getSharedHierarchy(user_id, location_id);
// 		setHierarchyDetails(sharedPayload?.data?.locations);
// 		setLoader(false);
// 	};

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
// 		// 	url: `users/get-sub-hierarchy?hierarchy_id=${id}`,
// 		// 	data: "",
// 		// };

// 		// const response = await apiService(payload);
// 		// if (response?.status >= 200 && response?.status <= 299) {
// 		// 	let leafHierarchyData = response?.data?.leafHierarchy;
// 		// 	if (isSharedScreen) {
// 		// 		leafHierarchyData = leafHierarchyData.filter((item) => {
// 		// 			return item.dev_role != null;
// 		// 		});
// 		// 	}
// 		// 	setHierarchyDetails(leafHierarchyData);
// 		// 	setLoader(false);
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
// 		if (isSharedScreen) {
// 			getSharedHierarchyAPI(user_id, HierarchyData?.location_id);
// 		} else {
// 			getHierarchyDetailsAPI(HierarchyData?._id);
// 		}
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
// 				node: 1,
// 			});
// 		} else {
// 			navigation.navigate("hierarchy", {
// 				HierarchyDetails,
// 				tabs: hierarchyLevel,
// 				parentHierarchy: HierarchyData,
// 				activeTabIndex: hierarchyLevel?.length - 1,
// 				breadCrumbs: breadCrumbs,
// 				editHierarchy: true,
// 				node: 1,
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
// 					node: 1,
// 				});
// 			} else {
// 				navigation.navigate("hierarchy", {
// 					HierarchyDetails,
// 					tabs: hierarchyLevel,
// 					parentHierarchy: HierarchyData,
// 					activeTabIndex: hierarchyLevel?.length - 1,
// 					breadCrumbs: breadCrumbs,
// 					editHierarchy: true,
// 					node: 1,
// 				});
// 			}
// 		}
// 	};

// 	const styles = StyleSheet.create({
// 		container: { flex: 1 },
// 		gradient: {
// 			...StyleSheet.absoluteFillObject,
// 		},

// 		card: {
// 			alignSelf: "center",
// 			backgroundColor: "rgba(255, 255, 255, 1)",
// 			borderRadius: 10,
// 			overflow: "hidden",
// 			// width: isTablet ? width / 2 : width / 1.05,
// 			height: hpFromPx(isTablet ? 164 : 135),
// 			// marginBottom: 16,
// 			// padding: 10,
// 			gap: 30,
// 			justifyContent: "center",
// 			alignItems: "center",
// 		},
// 		cardText: {
// 			// textTransform: "capitalize",
// 		},
// 		fadeGradient: {
// 			position: "absolute",
// 			// top: "40%",
// 			bottom: 0,
// 			left: 0,
// 			right: 0,
// 			height: "70%",
// 		}, // Gradient covers bottom 30% of image
// 	});

// 	const renderHeader = () => (
// 		<HeaderComponent
// 			navigation={navigation}
// 			showMenu={showMenu}
// 			toggleMenu={toggleMenu}
// 			title={getFloorData ? hierarchyLevel[0] : hierarchyLevel[hierarchyLevel?.length - 1]}
// 		/>
// 	);

// 	return (
// 		<SafeAreaView
// 			{...elementProps("Rooms_SafeAreaView")}
// 			style={[
// 				styles.container,
// 				{
// 					backgroundColor: app_theme.background,
// 				},
// 			]}
// 		>
// 			{showMenu && (
// 				<MenuBarComponent
// 					{...elementProps("Room_MenuBar")}
// 					onPress={(index) => handleNavigateMenu(index)}
// 					onClose={() => setShowMenu(false)}
// 					MenuObj={MenuObj}
// 				/>
// 			)}
// 			{networkError && (
// 				<NetworkErrorScreen Reload={() => handleReload()} {...elementProps("Room_NetworkError")} />
// 			)}
// 			{loader ? (
// 				<SkeletonLoader type={"roomlist"} {...elementProps("Room_Loader")} />
// 			) : (
// 				<>
// 					{renderHeader()}

// 					{HierarchyDetails.length > 0 ? (
// 						<ScrollView
// 							contentContainerStyle={{
// 								flexGrow: 1,
// 								flexDirection: "row",
// 								paddingHorizontal: isTablet ? wpFromPx(20) : wpFromPx(20),
// 								paddingBottom: hpFromPx(120),
// 								paddingTop: hpFromPx(10),
// 							}}
// 							showsVerticalScrollIndicator={false}
// 							{...elementProps("Room_ScrollView")}
// 						>
// 							<View
// 								style={{
// 									flexDirection: "row",
// 									width: "100%",
// 									gap: isTablet ? 20 : 16,
// 								}}
// 								{...elementProps("Room_ColumnsContainer")}
// 							>
// 								{[...Array(isTablet ? 2 : 1)].map((_, columnIndex) => (
// 									<View
// 										key={`col-${columnIndex}`}
// 										style={{
// 											flex: 1,
// 											flexDirection: "column",
// 											gap: isTablet ? 20 : 16,
// 										}}
// 										{...elementProps(`Room_Column_${columnIndex}`)}
// 									>
// 										{HierarchyDetails.filter((_, i) => i % (isTablet ? 2 : 1) === columnIndex).map(
// 											(item, index) => (
// 												<ImageBackground
// 													key={index}
// 													source={{
// 														uri: `${BASEURL}users/v2/download-room-images?user_id=${
// 															shareScreenInfo?.isSharedScreen ? shareScreenInfo?.user_id : getUser()
// 														}&file_name=${encodeURIComponent(item.catagory_image)}`,
// 													}}
// 													style={styles.card}
// 													resizeMode="cover"
// 													{...elementProps(`RoomCardContainer_${toPascalCase(item?.name)}_${index}`)}
// 												>
// 													<LinearGradient
// 														colors={[
// 															"transparent",
// 															app_theme?.mode == "dark" ? "rgba(8, 16, 12, 0.06)" : "rgba(8, 16, 12, 0.09)",
// 															app_theme?.mode == "dark" ? "rgba(8, 16, 12, 0.36)" : "rgba(8, 16, 12, 0.27)",
// 															app_theme?.mode == "dark" ? "rgba(8, 16, 12, 0.42)" : "rgba(8, 16, 12, 0.3)",
// 														]}
// 														start={{ x: 0, y: 0 }}
// 														end={{ x: 0, y: 1 }}
// 														style={styles.fadeGradient}
// 														locations={[0, 0.4, 0.9, 1]}
// 														pointerEvents="none"
// 													/>
// 													<TouchableOpacity
// 														{...elementProps(`RoomCard_${toPascalCase(item?.name)}_${index}`)}
// 														onPress={() => listOfDeviceAPI((id = item.location_id || item._id), item)}
// 														style={{
// 															flexDirection: "row",
// 															justifyContent: "space-between",
// 															alignItems: "flex-end",
// 															// backgroundColor: "red",
// 															height: "100%",
// 															marginTop: 30,
// 															width: "100%",
// 														}}
// 													>
// 														<View
// 															{...elementProps(`RoomInfoContainer_${toPascalCase(item?.name)}_${index}`)}
// 															style={{
// 																paddingLeft: wpFromPx(isTablet ? 20 : 14),
// 																paddingBottom: hpFromPx(isTablet ? 20 : 14),
// 															}}
// 														>
// 															<Text
// 																{...elementProps(`RoomName_${toPascalCase(item?.name)}_${index}`)}
// 																style={[
// 																	styles.cardText,
// 																	{
// 																		color: "#fff",

// 																		fontFamily: FONT_FAMILY_BOLD,
// 																		fontSize: rfFromPx(isTablet ? 22 : 16),
// 																		fontWeight: "600",
// 																	},
// 																]}
// 															>
// 																{toPascalCase(item?.name)}
// 															</Text>
// 															{item?.dev_role && (
// 																<Text
// 																	{...elementProps(`RoomAccess_${toPascalCase(item?.name)}_${index}`)}
// 																	style={[
// 																		styles.cardText,
// 																		{
// 																			color: "#fff",

// 																			fontSize: rfFromPx(isTablet ? 16 : 12),
// 																			fontFamily: FONT_FAMILY_REGULAR,
// 																		},
// 																	]}
// 																>
// 																	{item?.dev_role == 1
// 																		? "Full access"
// 																		: item?.dev_role == 2
// 																		? "Partial access"
// 																		: item?.dev_role == 3
// 																		? "View only"
// 																		: ""}
// 																</Text>
// 															)}
// 														</View>
// 														<TouchableOpacity
// 															{...elementProps(`RoomArrow_${toPascalCase(item?.name)}_${index}`)}
// 															onPress={() => listOfDeviceAPI(item._id, item)}
// 															style={{
// 																height: hpFromPx(50),
// 																width: wpFromPx(50),
// 																alignItems: "center",
// 																justifyContent: "center",
// 																backgroundColor:
// 																	app_theme?.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
// 																borderTopLeftRadius: 10,
// 																// borderBottomLeftRadius: 10,
// 															}}
// 														>
// 															<RightArrowSVG
// 																color={app_theme?.mode == "dark" ? "rgba(242, 242, 242, 1)" : "#323232"}
// 															/>
// 														</TouchableOpacity>
// 													</TouchableOpacity>
// 												</ImageBackground>
// 											),
// 										)}
// 									</View>
// 								))}
// 							</View>
// 						</ScrollView>
// 					) : (
// 						<View style={{ height: height / 2 }} {...elementProps("Room_NoFloorData")}>
// 							<NoFloorDataComponent theme={app_theme?.mode} handleNavigate={navigateToHierarchy} />
// 						</View>
// 					)}
// 				</>
// 			)}
// 			<View style={{ position: "absolute", bottom: 0, width: "100%" }}>
// 				<MainBottomTabBar currentTab="Apartment" />
// 			</View>
// 		</SafeAreaView>
// 	);
// };

// export default Rooms_screen;
