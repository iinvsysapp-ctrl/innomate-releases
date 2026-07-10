import { Formik } from "formik";
import {
	ActivityIndicator,
	FlatList,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	LayoutAnimation,
	Platform,
	UIManager,
} from "react-native";
import TextInputComponent from "../../components/textinput_component";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";
import BackIconSvg from "../../Analytics/SvgIcon/BackIcon";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import { toPascalCase } from "../../UserControl_Management/helper";
import {
	mapSceneData,
	removeScene,
	useTheme,
	elementProps,
	sceneListCreation,
	groupDataByUsername,
	getColorFromUsername,
	LocationIcon,
	NetworkErrorScreen,
	saveConsole,
} from "@packages/shared";
import { Menu, MenuOptions, MenuOption, MenuTrigger } from "react-native-popup-menu";
import Icon from "react-native-vector-icons/Feather";
import DotIcon from "react-native-vector-icons/Entypo";
import Alert from "../../AccountsManagement/Components/Alert";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import ButtonComponent from "../../components/btn_Component";
import { DEFAULT_LIGHT_DIMMER, SCENE_LIMIT, THERMOSTAT } from "../../constants";
import { DimmerControl } from "../components/dimmer_control_component";

import ThermostatControls from "../components/ThermostatControls";

// Enable LayoutAnimation on Android
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
	UIManager.setLayoutAnimationEnabledExperimental(true);
}

const Scene_Screen = ({ route, navigation }) => {
	const { scene_id, scene_name } = route?.params || {};
	console.error("Scene_Screen route params:", { scene_id, scene_name });

	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loading, setLoading] = useState(false);
	const [loadingMore, setLoadingMore] = useState(false);
	const [allData, setAllData] = useState([]);
	const [expandedAccordions, setExpandedAccordions] = useState({});
	const [showAlert, setShowAlert] = useState(false);
	const [showInfo, setShowInfo] = useState(false);
	const [error, setError] = useState(null);
	const { theme } = useTheme();

	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const userDetails = useSelector((state) => state.user_state.profileInfo);

	const toggleAccordion = (username) => {
		LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
		setExpandedAccordions((prev) => ({
			...prev,
			[username]: !prev[username],
		}));
	};

	// Fetch Scene Mapping
	const fetchData = async (pageNum = 1, append = false) => {
		if (loading || pageNum > totalPages) return;
		pageNum === 1 ? setLoading(true) : setLoadingMore(true);

		try {
			setError(null);
			const newData = await mapSceneData(true, scene_id, pageNum);
			const sceneDataRaw = newData?.data || newData?.sceneMapping || [];
			const sceneData = sceneDataRaw.map((loc) => {
				const fallbackUsername =
					loc?.username ||
					loc?.switches?.find((sw) => sw?.username)?.username ||
					loc?.location_path?.[0] ||
					loc?.switches?.[0]?.device_name ||
					"Unknown";
				return {
					...loc,
					username: fallbackUsername,
				};
			});
			const totalPagesCount = newData?.total_pages || newData?.totalPages || 1;
			const normalizedScene = newData?.scene
				? {
						...newData.scene,
						scene_name: newData.scene.scene_name || newData.scene.name || scene_name || "",
				  }
				: null;
			setTotalPages(totalPagesCount);
			setAllData((prev) =>
				append
					? {
							...prev,
							sceneMapping: [...(prev.sceneMapping || []), ...sceneData],
							scene: normalizedScene || prev?.scene,
					  }
					: { sceneMapping: sceneData, scene: normalizedScene },
			);

			// Expand all accordions by default
			const grouped = groupDataByUsername(sceneData);
			const expanded = {};
			grouped.forEach((item) => {
				expanded[item.username] = true;
			});
			setExpandedAccordions(expanded);
		} catch (error) {
			setError(error);
		} finally {
			setLoading(false);
			setLoadingMore(false);
		}
	};

	useEffect(() => {
		fetchData(1, false);
	}, []);

	const handleLoadMore = () => {
		if (page < totalPages && !loadingMore) {
			const nextPage = page + 1;
			setPage(nextPage);
			fetchData(nextPage, true);
		}
	};

	const handleRemoveItem = () => {
		setShowAlert(true);
	};

	const handleRemoveScene = async () => {
		try {
			const result = await removeScene(scene_id);
			if (result?.status >= 200 && result?.status <= 299) {
				navigation.goBack();
				toastShow("Scene remove successfully");
			}
		} catch (error) {
			saveConsole("Error removing scene:", error);
		} finally {
			setShowAlert(false);
		}
	};

	const handleSubmit = async () => {
		sceneListCreation(scene_id, userDetails);
		// if (triggerred) {
		// 	navigation.navigate("Scene");
		// }
	};

	const styles = StyleSheet.create({
		body: { alignSelf: "center", flex: 1 },
		accordionHeader: {
			borderRadius: 10,
			marginBottom: hpFromPx(5),
		},
		avatarContainer: {
			width: wpFromPx(40),
			height: wpFromPx(40),
			borderRadius: wpFromPx(20),
			backgroundColor: PRIMARY_COLOR,
			justifyContent: "center",
			alignItems: "center",
		},
		avatarText: {
			color: "#fff",
			fontSize: rfFromPx(isTablet ? 20 : 16),
			fontFamily: FONT_FAMILY_BOLD,
		},
		accordionContent: {
			width: "100%",
			paddingHorizontal: wpFromPx(20),
			paddingTop: hpFromPx(10),
			borderBottomEndRadius: 10,
			borderBottomStartRadius: 10,
		},
		breadcrumbs: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#797979",
			marginBottom: 8,
			fontFamily: FONT_FAMILY_REGULAR,
		},
		itemContainer: {
			flexDirection: "row",
			paddingVertical: 12,
			alignItems: "center",
			justifyContent: "space-between",
			borderBottomColor: "#E5E7EB",
			borderBottomWidth: 1,
			marginVertical: 2,
		},
		itemText: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#797979",
			fontFamily: FONT_FAMILY_REGULAR,
		},
		radioOuter: {
			width: 20,
			height: 20,
			borderRadius: 10,
			borderWidth: 1,
			borderColor: PRIMARY_COLOR,
			alignItems: "center",
			justifyContent: "center",
		},
		radioOuterActive: { borderColor: "#c29b6b" },
		radioInner: {
			width: 12,
			height: 12,
			borderRadius: 6,
			backgroundColor: PRIMARY_COLOR,
		},
		header: {
			alignItems: "center",
			flexDirection: "row",
		},
		title: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 40 : 26),
			width: "100%",
			textAlign: "center",
		},
		description: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#797979",
			textAlign: "center",
			paddingBottom: hpFromPx(isTablet ? 47 : 20),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		popupMenu: {
			backgroundColor: "#F2F2F2",
			borderRadius: 10,
			paddingLeft: wpFromPx(16),
		},
		iconBox: {
			padding: wpFromPx(10),
		},
		optionText: {
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 16 : 14),
			fontWeight: "500",
			color: "#797979",
			paddingTop: hpFromPx(9),
			paddingBottom: hpFromPx(9),
		},
		messageText: {
			color: "#797979",
			textAlign: "start",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
	});

	// Render Each Location with Switches using Accordion
	const renderRoomItem = ({ item }) => {
		const isExpanded = expandedAccordions[item.username];

		return (
			<View style={{ marginTop: hpFromPx(10) }}>
				{/* Accordion Header */}
				<View
					{...elementProps(`Scene_AccordionHeader_${item.username}`)}
					style={[
						styles.accordionHeader,
						{ backgroundColor: app_theme?.mode === "dark" ? "#2C2F33" : "#F9F9F9" },
					]}
				>
					<View style={{}}>
						<TouchableOpacity
							{...elementProps(`Scene_AccordionHeader_${item.username}`)}
							onPress={() => toggleAccordion(item.username)}
							activeOpacity={0.7}
							style={{
								flexDirection: "row",
								justifyContent: "space-between",
								alignItems: "center",
								padding: wpFromPx(16),
							}}
						>
							<View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
								<View style={[styles.avatarContainer, { backgroundColor: getColorFromUsername(item.username) }]}>
									<Text style={styles.avatarText}>{item.username.charAt(0).toUpperCase()}</Text>
								</View>
								<Text
									style={{
										color: app_theme.text,
										fontSize: rfFromPx(isTablet ? 18 : 15),
										fontFamily: FONT_FAMILY_REGULAR,
									}}
								>
									{item.username}
								</Text>
							</View>
							<View>
								<Icon
									name={isExpanded ? "chevron-up" : "chevron-down"}
									size={20}
									color={app_theme.text}
								/>
							</View>
						</TouchableOpacity>

						<View>
							{isExpanded && (
								<View
									style={[styles.accordionContent, { backgroundColor: app_theme.profileBoxColor }]}
								>
									{item.items.map((location, locIndex) => (
										<View
											key={`${item.username}_${location.location_id}_${locIndex}`}
											{...elementProps(`Scene_RoomContainer_${location.location_id}`)}
											style={{ marginBottom: hpFromPx(15) }}
										>
											<View
												style={{
													flexDirection: "row",
													alignItems: "center",
													gap: 6,
													marginBottom: 8,
												}}
											>
												<LocationIcon color={PRIMARY_COLOR} size={rfFromPx(isTablet ? 20 : 16)} />
												<Text
													{...elementProps(`Scene_RoomBreadcrumb_${location.location_id}`)}
													style={[styles.breadcrumbs, { fontWeight: "700", marginBottom: 0 }]}
												>
													{toPascalCase(location.location_path?.join(" > "))}
												</Text>
											</View>
											<View
												style={{
													height: 1,
													width: "100%",
													backgroundColor: "#C1C4CA",
												}}
											/>

											{location.switches.map((sw, index) => {
												const key = `${location.location_id}_${sw.device_id}_${sw.switch_id}`;
												const selected = sw?.desired_state;
												const isThermostat = sw?.switch_type == THERMOSTAT;
												return (
													<>
														<View
															key={key}
															{...elementProps(`Scene_SwitchContainer_${sw.switch_id}`)}
															style={[
																styles.itemContainer,
																index === location.switches.length - 1 && { borderBottomWidth: 0 },
															]}
														>
															<View
																{...elementProps(`Scene_SwitchInfo_${sw.switch_id}`)}
																style={{ width: "60%" }}
															>
																<Text
																	{...elementProps(`Scene_SwitchName_${sw.switch_id}`)}
																	style={[styles.itemText, { color: app_theme.text }]}
																>
																	{toPascalCase(sw.switch_name)}
																</Text>
																<Text
																	{...elementProps(`Scene_DeviceName_${sw.device_id}`)}
																	style={[styles.itemText, { fontSize: rfFromPx(isTablet ? 16 : 12) }]}
																>
																	{toPascalCase(sw.device_name)}
																</Text>
															</View>
															{!isThermostat ? (
																<View
																	{...elementProps(`Scene_SwitchActions_${sw.switch_id}`)}
																	style={{ flexDirection: "row", gap: 10, opacity: 0.5 }}
																>
																	{["On", "Off"].map((label, idx) => {
																		const value = idx === 0;
																		return (
																			<View
																				key={label}
																				{...elementProps(`Scene_Switch_${sw.switch_id}_${label}`)}
																				style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
																			>
																				<View
																					{...elementProps(`Scene_RadioOuter_${sw.switch_id}_${label}`)}
																					style={[styles.radioOuter, selected === value && styles.radioOuterActive]}
																				>
																					{selected === value && (
																						<View
																							{...elementProps(`Scene_RadioInner_${sw.switch_id}_${label}`)}
																							style={styles.radioInner}
																						/>
																					)}
																				</View>
																				<Text
																					{...elementProps(`Scene_RadioLabel_${sw.switch_id}_${label}`)}
																					style={styles.itemText}
																				>
																					{label}
																				</Text>
																			</View>
																		);
																	})}
																</View>
															) : (
																<></>
															)}
														</View>
														{isThermostat ? (
															<ThermostatControls
																switch_data={sw}
																selectionKey={key}
																selection={sw}
																locationId={location.location_id}
																sceneMapId={sw.scene_map_id}
																theme={theme}
																styles={styles}
																rfFromPx={rfFromPx}
																hpFromPx={hpFromPx}
																wpFromPx={wpFromPx}
																isTablet={isTablet}
																toPascalCase={toPascalCase}
																disabled={true}
																handleSelectionUpdate={() => {}}
															/>
														) : (
															<></>
														)}
														{(sw?.is_dimmer_supported == 1 || sw?.is_dimmer_supported == true) && (
															<View style={{}}>
																<DimmerControl
																	locationId={location.location_id}
																	deviceId={sw.device_id}
																	switchId={sw.switch_id}
																	selected={false}
																	scene_map_id={sw.scene_map_id}
																	initialLevel={sw?.current_level || DEFAULT_LIGHT_DIMMER}
																	handleSliderUpdate={() => {}}
																	styles={styles}
																	app_theme={theme}
																	PRIMARY_COLOR={PRIMARY_COLOR}
																	hpFromPx={hpFromPx}
																	conrtolType={sw?.switch_type}
																/>
															</View>
														)}
													</>
												);
											})}
										</View>
									))}
								</View>
							)}
						</View>
					</View>
				</View>
			</View>
		);
	};

	const inputField = [
		{ name: "scene_name", placeholder: "Enter your Scene Name", icon: "", password: false },
	];

	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
			{/* Header */}
			<View
				{...elementProps("Scene_HeaderContainer")}
				style={{
					flexDirection: "row",
					alignItems: "center",
					height: "10%",
				}}
			>
				<View {...elementProps("Scene_Header")} style={styles.header}>
					<TouchableOpacity
						{...elementProps("Scene_BackButton")}
						style={{ padding: wpFromPx(22), position: "absolute", zIndex: 10 }}
						onPress={() => navigation.goBack()}
					>
						<BackIconSvg
							color={theme.colors.textPrimary}
							{...elementProps("viewScene_BackInconsvg")}
						/>
					</TouchableOpacity>
					<Text
						{...elementProps("Scene_HeaderTitle")}
						style={[styles.title, { color: app_theme.text }]}
					>
						{"Smart Scene"}
					</Text>
				</View>
				<View {...elementProps("Scene_MenuContainer")} style={{ position: "absolute", right: 10 }}>
					{error == null && (
						<Menu>
							<MenuTrigger {...elementProps("Scene_Menu_Trigger")}>
								<View style={styles.iconBox}>
									<Icon
										{...elementProps("Scene_Menu_Icon")}
										name="more-vertical"
										size={wpFromPx(22)}
										color={app_theme.text}
									/>
								</View>
							</MenuTrigger>
							<MenuOptions
								{...elementProps("Scene_MenuOptions")}
								customStyles={{
									optionsContainer: [
										styles.popupMenu,
										{ backgroundColor: app_theme?.mode == "dark" ? "#08100C" : "#F2F2F2" },
									],
								}}
							>
								<MenuOption
									{...elementProps("Scene_EditOption")}
									onSelect={() =>
										navigation.navigate("createScene", {
											mode: "update",
											scene_id: allData?.scene?._id,
										})
									}
								>
									<Text {...elementProps("Scene_EditText")} style={styles.optionText}>
										Edit
									</Text>
								</MenuOption>
								<MenuOption
									{...elementProps("Scene_RemoveOption")}
									onSelect={() => handleRemoveItem()}
								>
									<Text {...elementProps("Scene_RemoveText")} style={styles.optionText}>
										Remove
									</Text>
								</MenuOption>
							</MenuOptions>
						</Menu>
					)}
				</View>
			</View>

			<View
				{...elementProps("Scene_Body")}
				style={[
					styles.body,
					{ width: isTablet ? "" : "90%", paddingHorizontal: wpFromPx(isTablet ? 20 : 0) },
				]}
			>
				<NetworkErrorScreen
					loading={loading}
					error={error}
					onRetry={() => fetchData(1, false)}
					theme={theme}
				>
					<Text {...elementProps("Scene_Description")} style={styles.description}>
						The Scene Creation feature lets users group multiple switches and control them with a
						single ON/OFF action, while clearly indicating offline status or schedule overrides.
						<Text
							{...elementProps("Scene_InfoLink")}
							suppressHighlighting={true}
							onPress={() => setShowInfo(true)}
							style={{ color: PRIMARY_COLOR }}
						>
							Click here for more info
							<Icon
								{...elementProps("Scene_InfoIcon")}
								name="info"
								size={wpFromPx(20)}
								color={PRIMARY_COLOR}
							/>
						</Text>
					</Text>

					{loading ? (
						<ActivityIndicator
							{...elementProps("Scene_Loader")}
							size="large"
							color={PRIMARY_COLOR}
							style={{ flex: 1 }}
						/>
					) : allData?.sceneMapping?.length > 0 ? (
						<Formik
							initialValues={{
								scene_name: toPascalCase(allData?.scene?.scene_name || scene_name),
							}}
							enableReinitialize
						>
							{({ handleChange, handleBlur, values, errors, touched }) => (
								<>
									<TextInputComponent
										{...elementProps("Scene_NameInput")}
										inputField={inputField}
										handleChange={handleChange}
										handleBlur={handleBlur}
										values={values}
										errors={errors}
										touched={touched}
										isEditable={false}
									/>

									<FlatList
										{...elementProps("Scene_SwitchList")}
										data={groupDataByUsername(allData.sceneMapping || [])}
										renderItem={renderRoomItem}
										keyExtractor={(item, idx) => `${item.username}_${idx}`}
										showsVerticalScrollIndicator={false}
										contentContainerStyle={{
											paddingBottom: hpFromPx(100),
										}}
										onEndReached={handleLoadMore}
										onEndReachedThreshold={0.2}
										ListFooterComponent={
											loadingMore && (
												<ActivityIndicator
													{...elementProps("Scene_ListLoader")}
													size="small"
													color={PRIMARY_COLOR}
												/>
											)
										}
									/>

									<View
										{...elementProps("Scene_ButtonContainer")}
										style={{
											position: "absolute",
											left: 0,
											right: 0,
											bottom: 15,
											alignItems: "center",
										}}
									>
										<ButtonComponent
											{...elementProps("Scene_StartButton")}
											buttonName={"Let's Start"}
											onPress={handleSubmit}
											loader={false}
										/>
									</View>
								</>
							)}
						</Formik>
					) : (
						<View style={{ alignItems: "center", justifyContent: "center", flex: 1 }}>
							<Text
								style={{
									color: "#797979",
									fontFamily: FONT_FAMILY_REGULAR,
									fontSize: rfFromPx(isTablet ? 18 : 14),
								}}
							>
								No devices found
							</Text>
						</View>
					)}
				</NetworkErrorScreen>
			</View>
			<Alert
				{...elementProps("Scene_RemoveAlert")}
				visible={showAlert}
				onClose={() => setShowAlert(false)}
				title={"Remove Scene"}
				message={"Are you sure you want to remove this Scene?"}
				description={""}
				primaryButtonTitle={"Remove"}
				primaryButtonIcon={null}
				onPrimaryPress={handleRemoveScene}
				secondaryButtonTitle={"Cancel"}
				buttonType="active"
			/>
			<Alert
				{...elementProps("Scene_InfoAlert")}
				visible={showInfo}
				onClose={() => setShowInfo(false)}
				title={"Scene Info"}
				message={
					<View
						{...elementProps("Scene_InfoMessageContainer")}
						style={{
							marginBottom: hpFromPx(isTablet ? 46 : 36),
							paddingHorizontal: wpFromPx(isTablet ? 100 : 20),
						}}
					>
						<View
							{...elementProps("Scene_InfoPoint1")}
							style={{
								flexDirection: "row",
								alignItems: "flex-start",
								// backgroundColor: "red",
							}}
						>
							<DotIcon
								{...elementProps("Scene_InfoIcon1")}
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text {...elementProps("Scene_InfoText1")} style={[styles.messageText, {}]}>
								{`Users can create up to ${SCENE_LIMIT} scenes per account.`}
							</Text>
						</View>

						<View
							{...elementProps("Scene_InfoPoint2")}
							style={{
								flexDirection: "row",
								alignItems: "flex-start",
								// backgroundColor: "red",
							}}
						>
							<DotIcon
								{...elementProps("Scene_InfoIcon2")}
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text {...elementProps("Scene_InfoText2")} style={[styles.messageText, {}]}>
								Scenes are one-time triggers (not continuous modes) and do not maintain an end state.
							</Text>
						</View>

						<View
							{...elementProps("Scene_InfoPoint3")}
							style={{ flexDirection: "row", alignItems: "flex-start" }}
						>
							<DotIcon
								{...elementProps("Scene_InfoIcon3")}
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text {...elementProps("Scene_InfoText3")} style={[styles.messageText, {}]}>
								While triggering a scene, if some devices are not connected, offline, or powered off,
								those devices will be skipped for that scene action.
							</Text>
						</View>

						<View
							{...elementProps("Scene_InfoPoint4")}
							style={{ flexDirection: "row", alignItems: "flex-start" }}
						>
							<DotIcon
								{...elementProps("Scene_InfoIcon4")}
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text {...elementProps("Scene_InfoText4")} style={[styles.messageText, {}]}>
								While triggering a scene, it will override the running schedule and existing ON/OFF
								state.
							</Text>
						</View>
					</View>
				}
				description={""}
				primaryButtonTitle={"Ok"}
				primaryButtonIcon={null}
				onPrimaryPress={() => setShowInfo(false)}
				secondaryButtonTitle={""}
				buttonType="active"
			/>
		</SafeAreaView>
	);
};

export default Scene_Screen;
