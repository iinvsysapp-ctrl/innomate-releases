import { StyleSheet, Text, View, ScrollView, TouchableOpacity } from "react-native";
import React, { useCallback, useState } from "react";
import FloorCardComponent from "./floor_card_component";
import { FONT_FAMILY_REGULAR, height } from "../config/theme";
import { useSelector } from "react-redux";
import { rfFromPx, useResponsive } from "../config/responsiveConvert";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { getSharedHierarchy, setLocation_Id } from "@packages/shared";
import { FONT_FAMILY_BOLD } from "../Application_Configuration_Modules/common_constants";
import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
import { elementProps } from "../helper/elementid";
import Icon from "react-native-vector-icons/Feather";
import ButtonComponent from "./btn_Component";
import { apiService, buildSharedGroups } from "@packages/shared";

const AreaListSection = ({ heirarchyName, isSharedScreen }) => {
	const THEME = useSelector((state) => state.ui_state.app_theme);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);
	const navigation = useNavigation();
	const [showNoData, setShowNoData] = useState(false);

	const [hierarchyLevel, setHierarchyLevel] = useState([]);
	const [list, setList] = useState([]);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx } = useResponsive();
	const DEFAULT_SHARED_HIERARCHY = ["Apartment1", "Floor", "Home", "Room"];

	const apicall = async () => {
		const payload = {
			method: "get",
			url: "users/get-top-hierarchy",
			data: "",
		};
		const response = await apiService(payload);

		setList(response?.data?.topHierarchy);
		setShowNoData(true);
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
	};

	const shareScreenApiCall = async (user_id) => {
		const result = await getSharedHierarchy(user_id);
		const sharedPayload = result?.data?.data || result?.data || {};
		const locationsData = Array.isArray(sharedPayload?.locations) ? sharedPayload.locations : [];
		const devicesData = Array.isArray(sharedPayload?.devices) ? sharedPayload.devices : [];

		const computedGroups = buildSharedGroups(locationsData);

		setHierarchyLevel(sharedPayload?.owner_hier || DEFAULT_SHARED_HIERARCHY);
		setList(computedGroups);
		setShowNoData(true);
	};

	useFocusEffect(
		useCallback(() => {
			const fetchData = async () => {
				await apicall();

				await getHierarchyLevel();
			};
			if (isSharedScreen === false) {
				fetchData();
			}
		}, [isSharedScreen]),
	);

	useFocusEffect(
		useCallback(() => {
			const fetchSharedScreen = async () => {
				await shareScreenApiCall(shareScreenInfo?.sharedBy?.user_id);
			};
			if (isSharedScreen) {
				saveConsole("User Shared in enable screen sharing", shareScreenInfo);
				fetchSharedScreen();
			}
		}, [isSharedScreen, shareScreenInfo?.sharedBy?.user_id]),
	);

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

	const handleNavigate = async (item, breadcrumbs) => {
		if (!hierarchyLevel || hierarchyLevel?.length === 0) return;
		let levelLength = 0;
		const selectedBreadCrumbs = breadcrumbs || [];

		if (isSharedScreen) {
			levelLength = hierarchyLevel?.length - selectedBreadCrumbs?.length;
		} else {
			levelLength = hierarchyLevel?.length;
		}

		if (levelLength === 4) {
			navigation.navigate("Floor", {
				item,
				hierarchyLevel,
				breadCrumbs: [item?.name],
				isSharedScreen,
				user_id: shareScreenInfo?.sharedBy?.user_id,
			});
		} else if (levelLength === 3) {
			navigation.navigate("HomeScreen", {
				item,
				hierarchyLevel,
				breadCrumbs: [heirarchyName, item.name],
				isSharedScreen,
				user_id: shareScreenInfo?.sharedBy?.user_id,
			});
		} else if (levelLength === 2) {
			navigation.navigate("Rooms", {
				item,
				hierarchyLevel,
				breadCrumbs: [heirarchyName, item.name],
				isSharedScreen,
				user_id: shareScreenInfo?.sharedBy?.user_id,
			});
		} else if (levelLength === 1) {
			setLocation_Id(item?._id || item?.location_id);
			const payload = {
				method: "post",
				url: `devices/listOfDevice?location_id=${item?._id || item?.location_id}`,
				data: "",
			};

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				const listOfDevice = response?.data;
				navigation.navigate("DevicesScreen", {
					listOfDevice: listOfDevice.associative_devices,
					item,
					room_id: item?._id || item?.location_id,
					access: item?.dev_role,
				});
			}
		} else {
		}
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			width: "100%",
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
			marginTop: hpFromPx(10),
			justifyContent: "start",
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

			// backgroundColor: "green",
		},
		scrollContent: {
			flexDirection: "column",
			paddingBottom: hpFromPx(20),
			// backgroundColor: "red",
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
			// marginBottom: hpFromPx(10),
		},
	});

	const Add_Icon = <Icon name="plus" size={wpFromPx(24)} color={"white"} />;

	return (
		<View {...elementProps("AreaList_Container")} style={styles.container}>
			<View {...elementProps("AreaList_Header")} style={styles.header}>
				<Text
					{...elementProps("AreaList_HeaderText")}
					style={[styles.title, { color: THEME.themeAutoIconSelectedColor }]}
				>
					Premises
				</Text>
			</View>

			<ScrollView
				{...elementProps("AreaList_ScrollView")}
				style={styles.scrollView}
				contentContainerStyle={
					!list || list?.length === 0
						? {
								flexGrow: 1,
								minHeight: height * 0.465,
								justifyContent: "space-between",
								alignItems: "center",
						  }
						: styles.scrollContent
				}
				showsVerticalScrollIndicator={false}
			>
				{isSharedScreen ? (
					list?.length === 0 ? (
						<View {...elementProps("AreaList_NoDataContainer")} style={styles.noDataContainer}>
							<Text {...elementProps("AreaList_NoDataText")} style={styles.noDataText}>
								{showNoData ? "No Data Found" : ""}
							</Text>
						</View>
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
								<View style={{ flexDirection: "row", width: "100%", gap: isTablet ? 20 : 16 }}>
									{[...Array(isTablet ? 3 : 2)].map((_, columnIndex) => (
										<View key={`col-${columnIndex}`} style={{ flex: 1, gap: isTablet ? 20 : 16 }}>
											{allLocations
												.filter((_, i) => i % (isTablet ? 3 : 2) === columnIndex)
												.map((item, index) => {
													const isOdd = columnIndex === 1 ? index % 2 !== 0 : index % 2 === 0;
													console.log("isOdd home", isOdd);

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
															key={`col${columnIndex}-${index}`}
															left={columnIndex !== 1} // center column = false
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
						{showNoData ? (
							<ButtonComponent
								{...elementProps("AddPremises")}
								buttonName={"Add Premises"}
								onPress={() => navigateToHierarchy()}
								loader={false}
								icon={Add_Icon}
							/>
						) : (
							<></>
						)}
					</View>
				) : (
					<View style={{ flexDirection: "row", width: "100%", gap: isTablet ? 20 : 16 }}>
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
												key={`col${columnIndex}-${index}`}
												left={columnIndex !== 1} // center column = false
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

export default AreaListSection;
