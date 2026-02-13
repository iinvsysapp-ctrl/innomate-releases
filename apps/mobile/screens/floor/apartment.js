import {
	StyleSheet,
	Text,
	View,
	ScrollView,
	TouchableOpacity,
	ActivityIndicator,
} from "react-native";
import React, { useCallback, useState } from "react";
import FloorCardComponent from "../../components/floor_card_component";
import { FONT_FAMILY_REGULAR, height } from "../../config/theme";
import { useSelector } from "react-redux";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import { rfFromPx, useResponsive } from "../../config/responsiveConvert";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { setLocation_Id } from "../../Application_Configuration_Modules/pojoFile/common_pojo";
import { FONT_FAMILY_BOLD } from "../../Application_Configuration_Modules/common_constants";
import { saveConsole } from "../../Application_Configuration_Modules/applicationLog/console";
import { elementProps } from "../../helper/elementid";
import Icon from "react-native-vector-icons/Feather";
import ButtonComponent from "../../components/btn_Component";
import { RenderHeader } from "./flat_home_component";
import EditIconSVG from "../../assets/Svg/edit_svg";
import HeaderComponent from "../../components/header_component";
import MenuBarComponent from "../../Application_Configuration_Modules/Component_Layer/Menu/menu_component";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import NoFloorDataComponent from "../../components/no_floor_data_component";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";

const MenuObj = [
	{
		text_name: "Add and Edit",
		icon_svg: <EditIconSVG />,
	},
];

const Apartmant_screen = () => {
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const navigation = useNavigation();
	const [showNoData, setShowNoData] = useState(false);
	const [hierarchyLevel, setHierarchyLevel] = useState([]);
	const [list, setList] = useState([]);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx } = useResponsive();
	const isSharedScreen = shareScreenInfo.isSharedScreen;
	const [showMenu, setShowMenu] = useState(false);
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const [noHierarchy, setNoHierarchy] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	const apicall = async () => {
		const payload = {
			method: "get",
			url: "users/get-top-hierarchy",
			data: "",
		};
		const response = await apiService(payload);

		setList(response?.data?.topHierarchy);
		if (response?.data?.topHierarchy?.length === 0) {
			setShowNoData(true);
		}
	};

	const getHierarchyLevel = async () => {
		const payload = {
			method: "get",
			url: "users/get-hierarchy-level",
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			setHierarchyLevel(response?.data?.hierarchy_level);
		}
		if (response?.data?.hierarchy_level?.length === 0) {
			setNoHierarchy(true);
		} else {
			setNoHierarchy(false);
		}
	};

	const shareScreenApiCall = async (user_id) => {
		const payload = {
			method: "get",
			url: `control/shrd-hier-to-me?assignedFrom=${user_id}`,
			data: "",
		};
		const response = await apiService(payload);

		if (response?.status === 200) {
			setHierarchyLevel(response.data.owner_hier);
			setList(response.data.shared_hier);
		}
	};

	useFocusEffect(
		useCallback(() => {
			const fetchData = async () => {
				setIsLoading(true);
				if (isSharedScreen) {
					await shareScreenApiCall(shareScreenInfo?.user_id);
				} else {
					await apicall();
					await getHierarchyLevel();
				}
				setIsLoading(false);
			};

			fetchData();

			return () => {};
		}, [isSharedScreen, shareScreenInfo?.user_id]),
	);

	const toggleMenu = () => setShowMenu((prev) => !prev);

	const navigateToHierarchy = () => {
		navigation.navigate("hierarchy", {
			HierarchyDetails: list,
			tabs: hierarchyLevel,
			parentHierarchy: null,
			activeTabIndex: 0,
			breadCrumbs: [],
			editHierarchy: true,
			node: hierarchyLevel.length == 1 ? 1 : 2,
		});
	};

	const handleNavigateMenu = (index) => {
		if (isSharedScreen && hierarchyLevel.length > 0) {
			toastShow(`You don't have permission to edit ${hierarchyLevel[0]} hierarchy.`);
			setShowMenu(false);
			return;
		}
		setShowMenu(false);
		if (index == 1) {
			navigation.navigate("shareControl");
		} else if (isSharedScreen) {
			navigation.navigate("hierarchy", {
				HierarchyDetails: list[0]?.locations || [],
				tabs: hierarchyLevel,
			});
		} else {
			navigation.navigate("hierarchy", {
				HierarchyDetails: list,
				tabs: hierarchyLevel,
				parentHierarchy: null,
				activeTabIndex: 0,
				breadCrumbs: [],
				editHierarchy: true,
				node: hierarchyLevel.length == 1 ? 1 : 2,
			});
		}
	};

	const handleNavigate = async (item, breadcrumbs) => {
		if (!hierarchyLevel || hierarchyLevel?.length === 0) return;
		let levelLength = 0;

		if (isSharedScreen) {
			levelLength = hierarchyLevel?.length - breadcrumbs?.length;
		} else {
			levelLength = hierarchyLevel?.length;
		}

		if (levelLength === 4) {
			navigation.navigate("Floor", {
				item,
				hierarchyLevel,
				breadCrumbs: [item?.name],
				isSharedScreen,
			});
		} else if (levelLength === 3) {
			navigation.navigate("HomeScreen", {
				item,
				hierarchyLevel,
				breadCrumbs: [item.name],
				isSharedScreen,
			});
		} else if (levelLength === 2) {
			navigation.navigate("Rooms", {
				item,
				hierarchyLevel,
				breadCrumbs: [item.name],
				isSharedScreen,
			});
		} else if (levelLength === 1) {
			setLocation_Id(item?._id);
			const payload = {
				method: "post",
				url: `devices/listOfDevice?location_id=${item?._id}`,
				data: "",
			};

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				const listOfDevice = response?.data;
				navigation.navigate("DevicesScreen", {
					listOfDevice: listOfDevice.associative_devices,
					item,
					room_id: item?._id,
					access: item?.dev_role,
				});
			}
		}
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			width: "100%",
			backgroundColor: app_theme.background,
		},
		header: {
			justifyContent: "center",
		},
		title: {
			fontSize: rfFromPx(isTablet ? 22 : 18),
			paddingVertical: hpFromPx(isTablet ? 38 : 27),
			fontFamily: FONT_FAMILY_BOLD,
		},
		noDataContainer: {
			height: hpFromPx(60),
			justifyContent: "center",
			alignItems: "center",
			width: "100%",
		},
		noDataView: {
			width: "100%",
			paddingHorizontal: "5%",
			height: "100%",
			backgroundColor: THEME.alertButtonColor,
			borderRadius: hpFromPx(16),
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
		},
		noDataText: {
			textAlign: "center",
			fontSize: 16,
			color: "gray",
		},
		scrollView: {
			flex: 1,
		},
		scrollContent: {
			flexDirection: "column",
			paddingBottom: hpFromPx(20),
		},
		breadcrumbs: {
			fontSize: rfFromPx(12),
			fontFamily: FONT_FAMILY_REGULAR,
			fontWeight: "400",
			color: "rgba(121, 121, 121, 1)",
			padding: hpFromPx(18),
		},
		addRoomButton: {
			height: "60%",
			aspectRatio: 1,
			alignItems: "center",
			justifyContent: "center",
			backgroundColor: "#F2F2F2",
			borderRadius: 10,
		},
	});

	return (
		<View {...elementProps("AreaList_Container")} style={styles.container}>
			{showMenu && (
				<MenuBarComponent
					onPress={(index) => handleNavigateMenu(index)}
					onClose={() => setShowMenu(false)}
					MenuObj={MenuObj}
				/>
			)}
			{hierarchyLevel.length > 0 && (
				<HeaderComponent
					navigation={navigation}
					showMenu={showMenu}
					toggleMenu={toggleMenu}
					title={hierarchyLevel[0]}
				/>
			)}

			<ScrollView
				{...elementProps("AreaList_ScrollView")}
				style={styles.scrollView}
				contentContainerStyle={
					!list || list?.length === 0
						? {
								flexGrow: 1,
								minHeight: height * 0.465,
								justifyContent: "center",
								alignItems: "center",
						  }
						: styles.scrollContent
				}
				showsVerticalScrollIndicator={false}
			>
				{isLoading ? (
					<SkeletonLoader type={"AprtmantLoader"} itemCount={20} />
				) : isSharedScreen ? (
					list?.length === 0 ? (
						<NoFloorDataComponent
							theme={THEME.mode}
							handleNavigate={navigateToHierarchy}
							NoHierarchyLevel={noHierarchy}
						/>
					) : (
						(() => {
							const allLocations = list.flatMap((group) => {
								const breadCrumbs = group?.bread_crumb || [];
								return (group?.locations || []).map((location) => ({
									...location,
									breadCrumbs,
								}));
							});

							return (
								<View
									style={{
										flexDirection: "row",
										width: "100%",
										gap: isTablet ? 20 : 16,
										padding: hpFromPx(10),
									}}
								>
									{[...Array(isTablet ? 3 : 2)].map((_, columnIndex) => (
										<View key={`col-${columnIndex}`} style={{ flex: 1, gap: isTablet ? 20 : 16 }}>
											{allLocations
												.filter((_, i) => i % (isTablet ? 3 : 2) === columnIndex)
												.map((item, index) => {
													const isOdd = columnIndex === 1 ? index % 2 !== 0 : index % 2 === 0;

													const Cardheight = isOdd
														? hpFromPx(isTablet ? 236 : 196)
														: hpFromPx(isTablet ? 148 : 123);

													const icon_height = isOdd
														? hpFromPx(isTablet ? 72 : 60)
														: hpFromPx(isTablet ? 43 : 32);

													const icon_width = isOdd
														? wpFromPx(isTablet ? 72 : 70)
														: wpFromPx(isTablet ? 43 : 38);

													const top_space = isOdd
														? hpFromPx(isTablet ? 54 : 42)
														: hpFromPx(isTablet ? 5 : 13);

													return (
														<FloorCardComponent
															{...elementProps(`AreaList_FloorCard_${item?.name}`)}
															key={item?._id || `col${columnIndex}-${index}`}
															left={columnIndex !== 1}
															name={item?.name}
															subtitle={item?.type}
															index={index}
															height={Cardheight}
															icon_height={icon_height}
															icon_width={icon_width}
															top_space={top_space}
															onPress={() => handleNavigate(item, item.breadCrumbs)}
															image={item.catagory_image}
															levelLength={
																isSharedScreen
																	? hierarchyLevel?.length - (item?.breadCrumbs?.length || 0)
																	: hierarchyLevel?.length
															}
														/>
													);
												})}
										</View>
									))}
								</View>
							);
						})()
					)
				) : list?.length === 0 ? (
					<View style={styles.noDataContainer}>
						{showNoData && (
							<NoFloorDataComponent
								theme={THEME.mode}
								handleNavigate={navigateToHierarchy}
								NoHierarchyLevel={noHierarchy}
							/>
						)}
					</View>
				) : (
					<View
						style={{
							flexDirection: "row",
							width: "100%",
							gap: isTablet ? 20 : 16,
							padding: hpFromPx(10),
						}}
					>
						{[...Array(isTablet ? 3 : 2)].map((_, columnIndex) => (
							<View key={`col-${columnIndex}`} style={{ flex: 1, gap: isTablet ? 20 : 16 }}>
								{list
									?.filter((_, i) => i % (isTablet ? 3 : 2) === columnIndex)
									.map((item, index) => {
										const isOdd = columnIndex === 1 ? index % 2 !== 0 : index % 2 === 0;

										const Cardheight = isOdd
											? hpFromPx(isTablet ? 236 : 196)
											: hpFromPx(isTablet ? 148 : 123);

										const icon_height = isOdd
											? hpFromPx(isTablet ? 72 : 60)
											: hpFromPx(isTablet ? 53 : 42);

										const icon_width = isOdd
											? wpFromPx(isTablet ? 72 : 70)
											: wpFromPx(isTablet ? 53 : 42);

										const top_space = isOdd ? hpFromPx(isTablet ? 54 : 42) : hpFromPx(isTablet ? 5 : 13);

										return (
											<FloorCardComponent
												key={item?._id || `col${columnIndex}-${index}`}
												left={columnIndex !== 1}
												name={item?.name}
												subtitle={item?.type}
												index={index}
												height={Cardheight}
												icon_height={icon_height}
												icon_width={icon_width}
												top_space={top_space}
												onPress={() => handleNavigate(item)}
												image={item.catagory_image}
												levelLength={
													isSharedScreen
														? hierarchyLevel?.length - (item?.breadCrumbs?.length || 0)
														: hierarchyLevel?.length
												}
											/>
										);
									})}
							</View>
						))}
					</View>
				)}
			</ScrollView>
		</View>
	);
};

export default Apartmant_screen;
