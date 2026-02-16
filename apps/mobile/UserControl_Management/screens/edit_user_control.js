import React, { useCallback, useEffect, useLayoutEffect, useState } from "react";
import {
	FlatList,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	Dimensions,
	Platform,
	Image,
} from "react-native";
import { useSelector } from "react-redux";
import BackIcon_Component from "../components/back_icon";
import Avatar_Component from "../components/avatar";
import Icon from "react-native-vector-icons/Feather";
import { wpFromPx, rfFromPx, hpFromPx, useResponsive } from "../../config/responsiveConvert";
import Home_SVG from "../svg/home_svg";
import LinearGradient from "react-native-linear-gradient";
import ButtonComponent from "../../components/btn_Component";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, width } from "../../config/theme";
import FastImage from "react-native-fast-image";
import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";
import { SUB_URL } from "../../constants";
import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import { toPascalCase } from "../helper";
import { BASEURL } from "../../Application_Configuration_Modules/api/base_url";
import { useFocusEffect } from "@react-navigation/native";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import DeleteIcon from "../../AccountsManagement/ProfileSvg/DeleteIconSvg";
import { elementProps } from "../../helper/elementid";
import { getUser } from "../../Application_Configuration_Modules/pojoFile/common_pojo";

// const SCREEN_WIDTH = Dimensions.get("window").width;
// const CARD_MARGIN = wpFromPx(12);
// const device = Platform.isPad;
// const CARD_WIDTH = (SCREEN_WIDTH - wpFromPx(22 * 2) - CARD_MARGIN) / (device ? 3 : 2);

const EditUserControl_Screen = ({ navigation, route }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { selectedItem } = route.params;

	const CARD_MARGIN = wpFromPx(12);
	const CARD_WIDTH =
		(width - wpFromPx(isTablet ? 50 * 2 : 22 * 2) - CARD_MARGIN) / (isTablet ? 3 : 2);

	const [selectedAccess, setSelectedAccess] = useState({}); // store all changes
	const [isSaveEnabled, setIsSaveEnabled] = useState(false);
	const [roleAccess] = useState([
		{ role_id: "1", role_name: "Full Access" },
		{ role_id: "2", role_name: "Partial Access" },
		{ role_id: "3", role_name: "View Only Access" },
		{ role_id: "4", role_name: "Remove" },
	]);
	const [allData, setAllData] = useState([]);
	const shareScreenInfo = useSelector((state) => state.user_state.shareScreen);

	useFocusEffect(
		useCallback(() => {
			getHierarchyList();
		}, []),
	);

	const getHierarchyList = async () => {
		const payload = {
			method: "get",
			url: `${SUB_URL.SHARED_HIERARCHY}/${selectedItem.user_id}`,
			data: "",
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			setAllData(response?.data);
		}
	};

	const handleEditAccess = (ele, type, role) => {
		if (ele.dev_role === role.role_id) return;

		setSelectedAccess((prev) => {
			const updated = {
				...prev,
				[ele.location_id]: {
					prev: {
						location_id: ele?.location_id,
						type: type,
						dev_role: ele?.dev_role,
					},
					current: {
						dev_role: role?.role_id,
					},
				},
			};
			setIsSaveEnabled(true);
			return updated;
		});
	};

	const handleSave = async () => {
		const accessChanges = Object.values(selectedAccess);

		const updatedAllData = [...allData];

		for (const change of accessChanges) {
			const { prev, current } = change;

			const payloadData =
				current?.dev_role === "4"
					? {
							assignedTo: selectedItem.user_id,
							location_id: prev.location_id,
							type: prev.type,
					  }
					: {
							assignedTo: selectedItem.user_id,
							location_id: prev.location_id,
							type: prev.type,
							dev_role: current?.dev_role,
					  };

			const payload = {
				url:
					current?.dev_role === "4" ? SUB_URL.REMOVE_SPECIFIC_ACCESS : SUB_URL.EDIT_SPECIFIC_ACCESS,
				data: payloadData,
			};

			try {
				const response = await apiService(payload);
				if (response?.status >= 200 && response?.status <= 299) {
					toastShow(response?.data?.message);
					const sectionIndex = updatedAllData?.findIndex((section) => section.type === prev.type);
					if (sectionIndex !== -1) {
						const locationIndex = updatedAllData[sectionIndex].locations?.findIndex(
							(loc) => loc.location_id === prev.location_id,
						);
						if (locationIndex !== -1) {
							if (current.dev_role === "4") {
								// Remove access
								updatedAllData[sectionIndex].locations.splice(locationIndex, 1);

								// If no locations remain under this breadcrumb group, remove the whole section
								if (updatedAllData[sectionIndex].locations.length === 0) {
									updatedAllData.splice(sectionIndex, 1);
								}
							} else {
								// Edit access
								updatedAllData[sectionIndex].locations[locationIndex].dev_role = current.dev_role;
							}
						}
					}
				}
			} catch (error) {}
		}

		setAllData(updatedAllData);
		setSelectedAccess({});
		setIsSaveEnabled(false);
	};

	const styles = StyleSheet.create({
		body: {
			width: "90%",
			alignSelf: "center",
			flex: 1,
		},
		topView: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			height: "10%",
		},
		username: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			fontWeight: "500",
			color: "#1A1A1A",
			fontFamily: FONT_FAMILY_REGULAR,
			paddingLeft: wpFromPx(14),
		},
		addButton: {
			backgroundColor: "#C9AC84",
			borderRadius: 10,
			width: wpFromPx(isTablet ? 164 : 104),
			height: hpFromPx(isTablet ? 62 : 56),
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "center",
		},
		addText: {
			color: "#ffffff",
			marginLeft: wpFromPx(6),
			fontSize: rfFromPx(isTablet ? 22 : 16),
			fontFamily: FONT_FAMILY_BOLD,
		},
		sectionContainer: {
			marginBottom: hpFromPx(isTablet ? 29 : 14),
		},

		breadcrumbTextRow: {
			flexDirection: "row",
			flexWrap: "wrap",
			alignItems: "center",
			marginBottom: hpFromPx(12),
		},

		breadcrumbItem: {
			flexDirection: "row",
			alignItems: "center",
		},
		breadcrumbText: {
			fontSize: rfFromPx(isTablet ? 16 : 12),
			color: "#797979",
			fontWeight: "400",
			fontFamily: FONT_FAMILY_REGULAR,
			// marginBottom: hpFromPx(12),
		},
		popupMenu: {
			borderRadius: wpFromPx(14),
			width: wpFromPx(270),
			// padding: wpFromPx(16),
			paddingTop: hpFromPx(10),
			paddingBottom: hpFromPx(10),
			paddingRight: wpFromPx(10),
			paddingLeft: wpFromPx(10),
			shadowColor: "#000000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.08,
			shadowRadius: 8,
			elevation: 3,
		},
		cardContainer: {
			flexDirection: "row",
			flexWrap: "wrap",
			// justifyContent: "space-between",
			position: "relative",
			gap: wpFromPx(10),
		},
		card: {
			// width: wpFromPx(isTablet ? 225 : 186),
			// height: hpFromPx(isTablet ? 225 : 186),
			width: CARD_WIDTH,
			height: CARD_WIDTH,
			backgroundColor: "#FFFFFF",
			borderRadius: wpFromPx(10),
			overflow: "hidden",
			marginBottom: hpFromPx(16),
			// marginRight: wpFromPx(6),
			// shadowColor: "#FFF",
			// shadowOffset: { width: 0, height: 2 },
			// shadowOpacity: 0.08,
			// shadowRadius: 8,
			// elevation: 3,
			position: "relative",
		},
		cardImage: {
			width: "100%",
			height: "100%",
			position: "absolute",
			top: 0,
			left: 0,
		},
		cardImageCenter: {
			alignItems: "start",
			justifyContent: "start",
			paddingTop: hpFromPx(isTablet ? 44 : 30),
			paddingLeft: wpFromPx(isTablet ? 20 : 14),
		},
		overlay: {
			position: "absolute",
			bottom: 0,
			left: 0,
			height: "100%",
			// right: 0,
			paddingLeft: wpFromPx(isTablet ? 20 : 14),
			paddingBottom: hpFromPx(isTablet ? 20 : 14),
			paddingRight: wpFromPx(isTablet ? 5 : 6),
			display: "flex",
			flexDirection: "row",
			justifyContent: "space-between",
			width: "100%",
			alignItems: "flex-end",
		},
		cardTitle: {
			fontSize: rfFromPx(isTablet ? 22 : 16),
			fontFamily: FONT_FAMILY_BOLD,
			color: "#1A1A1A",
		},
		cardSub: {
			fontSize: rfFromPx(isTablet ? 16 : 12),
			color: "#797979",
			fontFamily: FONT_FAMILY_REGULAR,
			fontWeight: "400",
			marginTop: hpFromPx(4),
		},
		moreIcon: {
			position: "absolute",
			right: 0,
			bottom: -3,
			zIndex: 20,
		},
		listView: {
			flex: 1,
			paddingBottom: hpFromPx(30),
		},
		saveBtnWrapper: {
			position: "absolute",
			bottom: hpFromPx(20),
			left: wpFromPx(10),
			right: wpFromPx(10),
			zIndex: 10,
		},
		optionRow: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			paddingTop: hpFromPx(12),
			paddingBottom: hpFromPx(12),
			paddingLeft: hpFromPx(12),
			paddingRight: hpFromPx(12),
			borderRadius: 10,
			// backgroundColor: "red",
		},

		radioOuter: {
			width: wpFromPx(26),
			height: wpFromPx(26),
			borderRadius: wpFromPx(13),
			borderWidth: 1,
			alignItems: "center",
			justifyContent: "center",
		},

		radioInner: {
			width: wpFromPx(16),
			height: wpFromPx(16),
			borderRadius: wpFromPx(8),
			backgroundColor: "#C9AC84",
		},
		fadeGradient: {
			position: "absolute",
			// top: "40%",
			bottom: 0,
			left: 0,
			right: 0,
			height: "60%",
		},
	});

	const renderRoomItem = useCallback(
		({ item }) => (
			<View style={styles.sectionContainer}>
				<View style={styles.breadcrumbTextRow}>
					{item.bread_crumb.map((crumb, index) => (
						<View key={index} style={styles.breadcrumbItem}>
							<Text style={styles.breadcrumbText}>{toPascalCase(crumb)}</Text>
							{index !== item.bread_crumb.length - 1 && (
								<Icon
									name="chevron-right"
									size={wpFromPx(16)}
									color="#797979"
									style={{ marginHorizontal: wpFromPx(4) }}
								/>
							)}
						</View>
					))}
				</View>

				<View style={styles.cardContainer}>
					{item.locations.map((ele, idx) => {
						const updatedRole = selectedAccess[ele.location_id]?.current?.dev_role;
						const displayRole = updatedRole || ele.dev_role;

						return (
							<View
								key={idx}
								{...elementProps(`Card_${idx}`)}
								style={[
									styles.card,
									{ backgroundColor: app_theme.mode === "dark" ? "#23262A" : "#FFFFFF" },
								]}
							>
								{ele?.room_image ? (
									// <FastImage
									//   style={styles.cardImage}
									//   source={{
									//     uri: `${BASEURL}users/download-room-images?file_name=${ele?.room_image}`,
									//     priority: FastImage.priority.normal,
									//   }}
									//   resizeMode={FastImage.resizeMode.cover}
									// />
									<Image
										{...elementProps(`CardImage_${idx}`)}
										source={{
											uri: `${BASEURL}users/v2/download-room-images?user_id=${
												shareScreenInfo?.isSharedScreen ? shareScreenInfo?.user_id : getUser()
											}&file_name=${encodeURIComponent(ele?.room_image)}`,
										}}
										style={styles.cardImage}
									/>
								) : (
									<View
										{...elementProps(`CardPlaceholder_${idx}`)}
										style={[styles.cardImage, styles.cardImageCenter]}
									>
										<Home_SVG />
									</View>
								)}

								<View style={styles.overlay}>
									{ele?.room_image && (
										<LinearGradient
											colors={[
												"transparent",
												app_theme.mode == "dark" ? "rgba(8, 16, 12, 0.06)" : "rgba(8, 16, 12, 0.09)",
												app_theme.mode == "dark" ? "rgba(8, 16, 12, 0.36)" : "rgba(8, 16, 12, 0.27)",
												app_theme.mode == "dark" ? "rgba(8, 16, 12, 0.42)" : "rgba(8, 16, 12, 0.3)",
											]}
											start={{ x: 0, y: 0 }}
											end={{ x: 0, y: 1 }}
											style={styles.fadeGradient}
											locations={[0, 0.4, 0.9, 1]}
											pointerEvents="none"
										/>
									)}
									<View>
										<Text
											{...elementProps(`CardTitle_${idx}`)}
											style={[styles.cardTitle, { color: ele?.room_image ? "#FFFFFF" : app_theme.text }]}
										>
											{toPascalCase(ele.name)}
										</Text>
										<Text
											{...elementProps(`CardRole_${idx}`)}
											style={[styles.cardSub, { color: ele?.room_image ? "#FFFFFF" : "#797979" }]}
										>
											{{
												1: "Full Access",
												2: "Partial Access",
												3: "View Only Access",
												4: "Remove",
											}[displayRole] || ""}
										</Text>
									</View>
									<View>
										<Menu>
											<MenuTrigger {...elementProps(`MenuTrigger_${idx}`)}>
												<View {...elementProps(`MenuTrigger_Icon_${idx}`)} style={styles.moreIcon}>
													<Icon
														name="more-vertical"
														size={hpFromPx(22)}
														color={ele?.room_image ? "#FFFFFF" : "#797979"}
													/>
												</View>
											</MenuTrigger>
											<MenuOptions
												{...elementProps(`MenuOptions_${idx}`)}
												customStyles={{
													optionsContainer: [
														styles.popupMenu,
														{
															backgroundColor: app_theme.mode === "dark" ? "#08100C" : "#F2F2F2",
														},
													],
												}}
											>
												{roleAccess.map((text, idx) => {
													const isPreviouslySelected = ele.dev_role === text.role_id;
													const isCurrentlySelected = displayRole === text.role_id;
													const isDisabled = isPreviouslySelected;

													return (
														<MenuOption
															key={idx}
															{...elementProps(`RoomMenuOption_${idx}_${text.role_id}`)}
															onSelect={() => {
																if (!isDisabled) handleEditAccess(ele, item?.type, text);
															}}
															disabled={isDisabled}
															customStyles={{
																optionWrapper: {
																	opacity: isDisabled ? 0.4 : 1,
																},
															}}
														>
															<View
																{...elementProps(`RoomMenuOption_Row_${idx}_${text.role_id}`)}
																style={[
																	styles.optionRow,
																	{
																		backgroundColor: app_theme.mode == "dark" ? "#23262A" : "#FFFFFF",
																	},
																]}
															>
																<Text
																	{...elementProps(`RoomMenuOption_Text_${idx}_${text.role_id}`)}
																	style={{
																		// paddingVertical: hpFromPx(10),
																		fontSize: rfFromPx(isTablet ? 16 : 12),
																		fontFamily: FONT_FAMILY_REGULAR,
																		color: app_theme.text,
																		flex: 1,
																	}}
																>
																	{text.role_name}
																</Text>
																{text?.role_id != 4 ? (
																	<View
																		{...elementProps(`RoomMenuOption_RadioOuter_${idx}_${text.role_id}`)}
																		style={[
																			styles.radioOuter,
																			{
																				borderColor: isCurrentlySelected ? "#C9AC84" : "#999",
																			},
																		]}
																	>
																		{isCurrentlySelected && (
																			<View
																				{...elementProps(`RoomMenuOption_RadioInner_${idx}_${text.role_id}`)}
																				style={styles.radioInner}
																			/>
																		)}
																	</View>
																) : (
																	<View
																		{...elementProps(`RoomMenuOption_Delete_${idx}_${text.role_id}`)}
																		style={[styles.radioOuter, { borderWidth: 0 }]}
																	>
																		<DeleteIcon color={"#FF0000"} />
																	</View>
																)}
															</View>
														</MenuOption>
													);
												})}
											</MenuOptions>
										</Menu>
									</View>
								</View>
							</View>
						);
					})}
				</View>
			</View>
		),
		[app_theme, selectedAccess],
	);

	return (
		<SafeAreaView
			{...elementProps("SafeAreaView_EditUserControl")}
			style={{ flex: 1, backgroundColor: app_theme.background }}
		>
			<BackIcon_Component
				{...elementProps("BackIcon_UserControl")}
				navigation={navigation}
				title={"User Control"}
			/>
			<View {...elementProps("BodyView_EditUserControl")} style={styles.body}>
				<View {...elementProps("TopView_EditUserControl")} style={styles.topView}>
					<View
						{...elementProps("UserRow_EditUserControl")}
						style={{ flexDirection: "row", alignItems: "center" }}
					>
						<Avatar_Component
							{...elementProps(`Avatar_${toPascalCase(selectedItem.username)}`)}
							item={selectedItem}
						/>
						<Text
							{...elementProps(`UsernameText_${toPascalCase(selectedItem.username)}`)}
							style={[styles.username, { color: app_theme.text }]}
						>
							{toPascalCase(selectedItem.username)}
						</Text>
					</View>
					<TouchableOpacity
						{...elementProps("AddUserControl")}
						style={styles.addButton}
						onPress={() =>
							navigation.navigate("shareControl", { assignedTo: selectedItem.username })
						}
					>
						<Icon
							{...elementProps("AddUserControl_Icon")}
							name="plus"
							size={wpFromPx(18)}
							color="#fff"
						/>
						<Text {...elementProps("AddUserControl_Text")} style={styles.addText}>
							Add
						</Text>
					</TouchableOpacity>
				</View>

				<View {...elementProps("ListView_EditUserControl")} style={styles.listView}>
					<FlatList
						{...elementProps("FlatList_Rooms")}
						data={allData}
						renderItem={renderRoomItem}
						keyExtractor={(_, idx) => idx.toString()}
						showsVerticalScrollIndicator={false}
						contentContainerStyle={{ paddingBottom: hpFromPx(50) }}
						// numColumns={isTablet ? 3 : 2}
					/>
				</View>

				{allData.length > 0 && (
					<View
						{...elementProps("SaveButtonWrapper_EditUserControl")}
						style={styles.saveBtnWrapper}
					>
						<ButtonComponent
							{...elementProps("SaveUserControl")}
							buttonName={"Save"}
							onPress={handleSave}
							loader={false}
							disabled={!isSaveEnabled}
						/>
					</View>
				)}
			</View>
		</SafeAreaView>
	);
};

export default EditUserControl_Screen;
