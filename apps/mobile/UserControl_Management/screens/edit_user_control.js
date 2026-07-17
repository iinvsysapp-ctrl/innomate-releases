import React, { useCallback, useState } from "react";
import {
	FlatList,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	Image,
} from "react-native";
import { useSelector } from "react-redux";
import BackIcon_Component from "../components/back_icon";
import Avatar_Component from "../components/avatar";
import Icon from "react-native-vector-icons/Feather";
import { useResponsive } from "../../config/responsiveConvert";
import Home_SVG from "../svg/home_svg";
import LinearGradient from "react-native-linear-gradient";
import ButtonComponent from "../../components/btn_Component";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, width } from "../../config/theme";
import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";
import { toPascalCase } from "../helper";
import { BASEURL } from "../../Application_Configuration_Modules/api/base_url";
import { useFocusEffect } from "@react-navigation/native";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import DeleteIcon from "../../AccountsManagement/ProfileSvg/DeleteIconSvg";
import Alert from "../../AccountsManagement/Components/Alert";
import {
	buildGroupsFromSharedByMe,
	getSharedUsers,
	getUser,
	normalizeGroups,
	removeSpecificAccess,
	shareLocation,
	useTheme,
	elementProps,
	MARGIN,
	NetworkErrorScreen,
} from "@packages/shared";
import HeaderComponent from "../../components/header_component";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";

// const SCREEN_WIDTH = Dimensions.get("window").width;
// const CARD_MARGIN = wpFromPx(12);
// const device = Platform.isPad;
// const CARD_WIDTH = (SCREEN_WIDTH - wpFromPx(22 * 2) - CARD_MARGIN) / (device ? 3 : 2);

const EditUserControl_Screen = ({ navigation, route }) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { selectedItem } = route.params;
	const { theme } = useTheme();

	const CARD_MARGIN = wpFromPx(12);
	const CARD_WIDTH =
		(width - wpFromPx(isTablet ? 50 * 2 : 22 * 2) - CARD_MARGIN) / (isTablet ? 3 : 2);

	const [selectedAccess, setSelectedAccess] = useState({}); // store all changes
	const [isSaveEnabled, setIsSaveEnabled] = useState(false);
	const [saveLoading, setSaveLoading] = useState(false);
	const [showConflictAlert, setShowConflictAlert] = useState(false);
	const [showRemoveAlert, setShowRemoveAlert] = useState(false);
	const [selectedLocationForRemove, setSelectedLocationForRemove] = useState(null);
	const [error, setError] = useState(null);
	const [loader, setloader] = useState(false);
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
			getHierarchyList(selectedItem.user_id);
		}, []),
	);

	const getHierarchyList = async (userId) => {
		try {
			setError(null);
			setloader(true);
			const result = await getSharedUsers(userId);
			const raw = result?.data ?? result;
			setAllData(normalizeGroups(buildGroupsFromSharedByMe(raw)));
		} catch (error) {
			setError(error);
		} finally {
			setloader(false);
		}
	};

	const removeLocationFromGroups = (groups, locationId) =>
		groups
			.map((section) => ({
				...section,
				locations: (section.locations || []).filter((loc) => loc.location_id !== locationId),
			}))
			.filter((section) => (section.locations || []).length > 0);

	const handleEditAccess = (ele, type, role) => {
		const currentRole = String(ele?.dev_role ?? "");
		const nextRole = String(role?.role_id ?? "");

		if (role?.role_id === "4") {
			setSelectedLocationForRemove({
				location_id: ele?.location_id,
				type,
				name: ele?.name,
			});
			setShowRemoveAlert(true);
			return;
		}

		if (currentRole === nextRole) return;

		setSelectedAccess((prev) => {
			const updated = { ...prev };

			if (currentRole === nextRole) {
				delete updated[ele.location_id];
			} else {
				updated[ele.location_id] = {
					prev: {
						location_id: ele?.location_id,
						type,
						dev_role: ele?.dev_role,
						device_ids: Array.isArray(ele?.device_ids) ? ele.device_ids : [],
						is_device_only_share: Boolean(ele?.is_device_only_share),
					},
					current: {
						dev_role: nextRole,
					},
				};
			}

			setIsSaveEnabled(Object.keys(updated).length > 0);
			return updated;
		});
	};

	const handleConfirmRemoveAccess = async () => {
		if (!selectedLocationForRemove?.location_id) return;

		try {
			const response = await removeSpecificAccess(
				selectedLocationForRemove.location_id,
				selectedItem.user_id,
			);

			setAllData((prev) => removeLocationFromGroups(prev, selectedLocationForRemove.location_id));
			setSelectedAccess((prev) => {
				const updated = { ...prev };
				delete updated[selectedLocationForRemove.location_id];
				setIsSaveEnabled(Object.keys(updated).length > 0);
				return updated;
			});

			toastShow(response?.message || response?.data?.message || "Access removed successfully");

			setSelectedLocationForRemove(null);
		} catch (error) {
			saveConsole("Error removing access:", error);
		} finally {
			setShowRemoveAlert(false);
		}
	};

	const buildSavePayload = () => {
		const accessChanges = Object.values(selectedAccess);
		const locationIdsPayload = accessChanges
			.filter((change) => !change?.prev?.is_device_only_share)
			.map((change) => ({
				location_id: change?.prev?.location_id,
				role: String(change?.current?.dev_role),
			}));

		const deviceIdsPayload = accessChanges
			.filter(
				(change) =>
					change?.prev?.is_device_only_share && (change?.prev?.device_ids?.length ?? 0) > 0,
			)
			.map((change) => ({
				location_id: change?.prev?.location_id,
				devices: (change?.prev?.device_ids || []).map((device_id) => ({
					device_id,
					role: String(change?.current?.dev_role),
				})),
			}))
			.filter((entry) => entry.devices.length > 0);

		return {
			accessChanges,
			locationIdsPayload,
			deviceIdsPayload,
			isRecursivePayload: locationIdsPayload.length > 0,
		};
	};

	const applySavedChanges = () => {
		setAllData((prevGroups) =>
			prevGroups.map((group) => ({
				...group,
				locations: (group.locations || []).map((loc) => {
					const change = selectedAccess[loc.location_id];
					if (!change) return loc;
					return {
						...loc,
						dev_role: String(change?.current?.dev_role),
					};
				}),
			})),
		);

		setSelectedAccess({});
		setIsSaveEnabled(false);
	};

	const submitRoleChanges = async (forceFlag = false) => {
		const { locationIdsPayload, deviceIdsPayload, isRecursivePayload } = buildSavePayload();

		const response = await shareLocation(
			selectedItem.username,
			locationIdsPayload,
			deviceIdsPayload,
			forceFlag,
			isRecursivePayload,
			"smart_panel",
		);

		applySavedChanges();
		toastShow(response?.message || response?.data?.message || "Access updated successfully");
	};

	const handleSave = async () => {
		if (saveLoading) return;

		const { accessChanges } = buildSavePayload();
		if (!accessChanges.length) {
			toastShow("No changes to save");
			return;
		}

		setSaveLoading(true);
		try {
			await submitRoleChanges(false);
		} catch (error) {
			if (Number(error?.status) === 409) {
				setShowConflictAlert(true);
				return;
			}
			// toastShow(error?.message || "Failed to save access changes");
		} finally {
			setSaveLoading(false);
		}
	};

	const handleForceSave = async () => {
		if (saveLoading) return;

		setShowConflictAlert(false);
		setSaveLoading(true);
		try {
			await submitRoleChanges(true);
		} catch (error) {
			toastShow(error?.message || "Failed to force save access changes");
		} finally {
			setSaveLoading(false);
		}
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
			borderRadius: wpFromPx(BORDER_RADIUS.md),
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
			borderRadius: wpFromPx(BORDER_RADIUS.sm),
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
			borderRadius: BORDER_RADIUS.sm,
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
						const deviceCount = Array.isArray(ele?.device_ids)
							? ele.device_ids.length
							: Number(ele?.device_count ?? 0);
						const roleLabels = {
							1: "Full Access",
							2: "Partial Access",
							3: "View Only Access",
							4: "Remove",
						};

						return (
							<View
								key={idx}
								{...elementProps(`Card_${idx}`)}
								style={[
									styles.card,
									{ backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#FFFFFF" },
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
												app_theme?.mode == "dark" ? "rgba(8, 16, 12, 0.06)" : "rgba(8, 16, 12, 0.09)",
												app_theme?.mode == "dark" ? "rgba(8, 16, 12, 0.36)" : "rgba(8, 16, 12, 0.27)",
												app_theme?.mode == "dark" ? "rgba(8, 16, 12, 0.42)" : "rgba(8, 16, 12, 0.3)",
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
										{deviceCount > 0 && (
											<Text
												{...elementProps(`CardDeviceCount_${idx}`)}
												style={[
													styles.cardSub,
													{ color: ele?.room_image ? "#FFFFFF" : "#797979", marginTop: hpFromPx(2) },
												]}
											>
												{deviceCount} Devices
											</Text>
										)}
										<View {...elementProps(`CardRole_${idx}`)} style={{ marginTop: hpFromPx(4) }}>
											<Text
												style={{
													fontSize: rfFromPx(isTablet ? 16 : 12),
													fontFamily: FONT_FAMILY_REGULAR,
													color: ele?.room_image ? "#FFFFFF" : "#797979",
												}}
											>
												{roleLabels[String(displayRole)] || ""}
											</Text>
										</View>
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
															backgroundColor: app_theme?.mode === "dark" ? "#08100C" : "#F2F2F2",
														},
													],
												}}
											>
												{roleAccess.map((text, idx) => {
													const isRemoveOption = text.role_id === "4";
													const isCurrentlySelected = displayRole === text.role_id;
													const isDisabled = isRemoveOption ? false : isCurrentlySelected;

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
																		backgroundColor: theme.colors.card1,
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
		[app_theme, selectedAccess, saveLoading],
	);

	return (
		<SafeAreaView
			{...elementProps("SafeAreaView_EditUserControl")}
			style={{ flex: 1, backgroundColor: theme.colors.background }}
		>
			<HeaderComponent
				{...elementProps("BackIcon_UserControl")}
				navigation={navigation}
				title={"User Control"}
			/>
			<NetworkErrorScreen
				loading={loader}
				error={error}
				onRetry={() => getHierarchyList(selectedItem.user_id)}
				theme={theme}
				style={{ flex: 1 }}
			>
				<View {...elementProps("BodyView_EditUserControl")} style={styles.body}>
					<View
						{...elementProps("TopView_EditUserControl")}
						style={[
							styles.topView,
							{
								backgroundColor: theme.colors.card1,
								borderRadius: wpFromPx(16),
								paddingHorizontal: wpFromPx(14),
								marginBottom: hpFromPx(15),
								marginTop: hpFromPx(MARGIN),
								justifyContent: "space-between",
							},
						]}
					>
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
								style={[styles.username, { color: theme.colors.text }]}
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
							initialNumToRender={10}
							maxToRenderPerBatch={10}
							windowSize={11}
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
								loader={saveLoading}
								disabled={!isSaveEnabled || saveLoading}
							/>
						</View>
					)}

					<Alert
						{...elementProps("RemoveLocationAccessAlert")}
						visible={showRemoveAlert}
						onClose={() => {
							setShowRemoveAlert(false);
							setSelectedLocationForRemove(null);
						}}
						title={"Remove Access"}
						message={"Are you sure you want to remove access for this location?"}
						description={""}
						primaryButtonTitle={"Remove"}
						primaryButtonIcon={null}
						onPrimaryPress={handleConfirmRemoveAccess}
						secondaryButtonTitle={"Cancel"}
						buttonType="active"
					/>

					<Alert
						{...elementProps("AccessConflictAlert")}
						visible={showConflictAlert}
						onClose={() => setShowConflictAlert(false)}
						title={"Access Conflict"}
						message={"Child locations have higher access. Do you want to force save these changes?"}
						description={""}
						primaryButtonTitle={"Force Save"}
						primaryButtonIcon={null}
						onPrimaryPress={handleForceSave}
						secondaryButtonTitle={"Cancel"}
						buttonType="active"
					/>
				</View>
			</NetworkErrorScreen>
		</SafeAreaView>
	);
};

export default EditUserControl_Screen;
