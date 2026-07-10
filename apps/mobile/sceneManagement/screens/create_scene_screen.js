import {
	FlatList,
	SafeAreaView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	ActivityIndicator,
	LayoutAnimation,
	Platform,
	UIManager,
	KeyboardAvoidingView,
} from "react-native";
import { useSelector } from "react-redux";
import { useResponsive } from "../../config/responsiveConvert";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, PRIMARY_COLOR } from "../../config/theme";
import TextInputComponent from "../../components/textinput_component";
import ButtonComponent from "../../components/btn_Component";
import { Formik } from "formik";
import { useState, useRef, useCallback } from "react";
import { toPascalCase } from "../../UserControl_Management/helper";
import { DEFAULT_LIGHT_DIMMER, SCENE_LIMIT } from "../../constants";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import { sceneCreationSchema } from "../../config/validator";
import Alert from "../../AccountsManagement/Components/Alert";
import Icon from "react-native-vector-icons/Feather";
import DotIcon from "react-native-vector-icons/Entypo";
import { DimmerControl } from "../components/dimmer_control_component";
import {
	apiService,
	SCENE_APIS,
	useTheme,
	getSceneNameError,
	getColorFromUsername,
	LocationIcon,
	elementProps,
	MARGIN,
	NetworkErrorScreen,
	useNetworkFetch,
} from "@packages/shared";
import HeaderComponent from "../../components/header_component";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";
import { THERMOSTAT } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import ThermostatControls from "../components/ThermostatControls";

// Enable LayoutAnimation on Android
if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
	UIManager.setLayoutAnimationEnabledExperimental(true);
}

const LIMIT = 10;

const CreateOrUpdateScene = ({ navigation, route }) => {
	const { mode, scene_id } = route.params || {};

	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { theme } = useTheme();

	const [allData, setAllData] = useState([]);
	const [selections, setSelections] = useState({});
	const [sceneName, setSceneName] = useState("");
	const [page, setPage] = useState(1);
	const [totalPages, setTotalPages] = useState(1);
	const [loadingMore, setLoadingMore] = useState(false);
	const [showInfo, setShowInfo] = useState(false);
	const [expandedAccordions, setExpandedAccordions] = useState({}); // Track expanded accordions
	// const [filteredData, setFilteredData] = useState([]);
	// const [showFilterModal, setShowFilterModal] = useState(false);
	// const [selectedOwners, setSelectedOwners] = useState(["all"]);
	// const [tempSelectedOwners, setTempSelectedOwners] = useState(["all"]);

	// const filterHandle = () => {
	// 	setTempSelectedOwners([...selectedOwners]);
	// 	setShowFilterModal(true);
	// };

	// const getOwners = () => {
	// 	const ownerMap = {};
	// 	allData.forEach((item) => {
	// 		const username = item.username || "Unassigned";
	// 		if (ownerMap[username]) {
	// 			ownerMap[username]++;
	// 		} else {
	// 			ownerMap[username] = 1;
	// 		}
	// 	});
	// 	return Object.keys(ownerMap).map((name) => ({ name, count: ownerMap[name] }));
	// };

	// /** Apply filter */
	// const applyFilter = () => {
	// 	setSelectedOwners([...tempSelectedOwners]);
	// 	setShowFilterModal(false);

	// 	if (tempSelectedOwners.includes("all")) {
	// 		setFilteredData(allData);
	// 	} else {
	// 		const filtered = allData.filter((item) => {
	// 			const username = item.username;
	// 			return tempSelectedOwners.includes(username);
	// 		});
	// 		setFilteredData(filtered);
	// 	}
	// };

	/** Group data by username */
	const groupDataByUsername = (data) => {
		const grouped = {};
		data.forEach((item) => {
			const username = item?.username;
			if (!grouped[username]) {
				grouped[username] = [];
			}
			grouped[username].push(item);
		});

		return Object.entries(grouped)
			.map(([username, items]) => ({
				username,
				items,
			}))
			.filter((group) => {
				// Only show users who have at least one location with switches
				return group.items.some((location) => location.switches && location.switches.length > 0);
			});
	};

	// /** Cancel filter */
	// const cancelFilter = () => {
	// 	setTempSelectedOwners([...selectedOwners]);
	// 	setShowFilterModal(false);
	// };

	// /** Toggle owner selection */
	// const toggleOwner = (ownerName) => {
	// 	if (ownerName === "all") {
	// 		setTempSelectedOwners(["all"]);
	// 	} else {
	// 		const updated = tempSelectedOwners.filter((item) => item !== "all");
	// 		if (updated.includes(ownerName)) {
	// 			const newList = updated.filter((item) => item !== ownerName);
	// 			setTempSelectedOwners(newList.length === 0 ? ["all"] : newList);
	// 		} else {
	// 			setTempSelectedOwners([...updated, ownerName]);
	// 		}
	// 	}
	// };

	const debounceTimers = useRef({});

	const toggleAccordion = (username) => {
		if (debounceTimers.current[username]) {
			clearTimeout(debounceTimers.current[username]);
		}

		debounceTimers.current[username] = setTimeout(() => {
			LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
			setExpandedAccordions((prev) => ({
				...prev,
				[username]: !prev[username],
			}));
		}, 200);
	};

	const normalizeLocations = (locations = []) =>
		locations.map((loc) => {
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

	/** Initial fetch — hook owns loading/error/retry */
	const fetchInitialData = useCallback(async () => {
		const url =
			mode === "create"
				? `v3/scenes/locations-with-devices/?page=1&limit=${LIMIT}`
				: `v3/scenes/mapping-with-switches?scene_id=${scene_id}&mapped_only=${false}&page=1&limit=10`;

		const payload = { method: "get", url, data: "" };
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			const newData = response.data || {};
			const totalPagesCount = newData?.total_pages || newData?.totalPages || 1;
			const sceneData = normalizeLocations(newData?.data || newData?.sceneMapping || []);
			setTotalPages(totalPagesCount);
			setAllData(sceneData);
			setPage(1);

			const grouped = groupDataByUsername(sceneData);
			const expanded = {};
			grouped.forEach((item) => {
				expanded[item.username] = true;
			});
			setExpandedAccordions(expanded);

			if (mode !== "create") {
				setSceneName(newData?.scene?.scene_name || newData?.scene?.name || "");
				setSelections((prevSelections) => {
					const updatedSelections = { ...prevSelections };
					sceneData.forEach((loc) => {
						(loc.switches || []).forEach((sw) => {
							if (sw.desired_state !== undefined) {
								const key = `${loc.location_id}_${sw.device_id}_${sw.switch_id}`;
								if (!updatedSelections[key]) {
									updatedSelections[key] = {
										desired_state: sw.desired_state,
										scene_map_id: sw.scene_map_id || null,
									};
								}
							} else {
								const key = `${loc.location_id}_${sw.device_id}_${sw.switch_id}`;
								if (!updatedSelections[key]) {
									// Only pre-tick thermostats already mapped to the scene
									if (sw.switch_type === THERMOSTAT && sw.scene_map_id) {
										updatedSelections[key] = {
											hvac_mode_sts: sw.hvac_mode_sts,
											fan_post_run_sts: sw.fan_post_run_sts,
											setpoint_sts: sw.setpoint_sts,
											eco_mode_sts: sw.eco_mode_sts,
											hvac_mode_options: sw.hvac_mode_options,
											fan_speed_options: sw.fan_speed_options,
											scene_map_id: sw.scene_map_id || null,
										};
									}
								}
							}
						});
					});
					return updatedSelections;
				});
			}
		} else {
			throw new Error("Failed to load data");
		}
	}, [mode, scene_id]);

	const { loading, error, retry } = useNetworkFetch(fetchInitialData, []);

	/** Toggle Selection */
	const handleSelectionUpdate = (
		locationId,
		deviceId,
		switchId,
		field,
		value,
		scene_map_id,
		toggle = true,
	) => {
		const key = `${locationId}_${deviceId}_${switchId}`;

		setSelections((prev) => {
			// Toggle selection for button-like fields
			if (toggle && prev[key]?.[field] === value) {
				const updated = { ...prev };
				delete updated[key];
				return updated;
			}

			return {
				...prev,
				[key]: {
					...prev[key],
					[field]: value,
					scene_map_id,
				},
			};
		});
	};

	/** Include-checkbox: ticked → added to the scene with defaults, unticked → removed */
	const handleToggleInclude = (location, sw) => {
		const key = `${location.location_id}_${sw.device_id}_${sw.switch_id}`;
		setSelections((prev) => {
			if (prev[key]) {
				const updated = { ...prev };
				delete updated[key];
				return updated;
			}
			const isTherm = sw.switch_type === THERMOSTAT;
			const base = isTherm
				? {
						hvac_mode_sts: sw.hvac_mode_sts,
						fan_post_run_sts: sw.fan_post_run_sts,
						setpoint_sts: sw.setpoint_sts,
						eco_mode_sts: sw.eco_mode_sts,
						hvac_mode_options: sw.hvac_mode_options,
						fan_speed_options: sw.fan_speed_options,
						scene_map_id: sw.scene_map_id || null,
					}
				: {
						desired_state: sw.desired_state ?? true,
						scene_map_id: sw.scene_map_id || null,
					};
			if (!isTherm && (sw.is_dimmer_supported == 1 || sw.is_dimmer_supported == true)) {
				base.current_level = sw.current_level ?? DEFAULT_LIGHT_DIMMER;
			}
			return { ...prev, [key]: base };
		});
	};

	/** Dimmer / fan slider committed a new level for an included switch */
	const handleSliderUpdate = (locationId, deviceId, switchId, value, scene_map_id) => {
		const key = `${locationId}_${deviceId}_${switchId}`;
		setSelections((prev) => {
			if (!prev[key]) return prev;
			return { ...prev, [key]: { ...prev[key], current_level: value, scene_map_id } };
		});
	};

	/** Build Payload */
	const buildPayload = (values) => {
		const deviceMap = {};

		allData.forEach((location) => {
			location.switches.forEach((sw) => {
				const key = `${location.location_id}_${sw.device_id}_${sw.switch_id}`;
				if (selections[key]) {
					if (!deviceMap[sw.device_id]) {
						deviceMap[sw.device_id] = {
							location_id: location.location_id,
							device_id: sw.device_id,
							product_id: sw.product_id,
							switches: [],
						};
					}
					const swObj = {
						switch_id: sw.switch_id,
						...(sw.product_id == "9"
							? {
									hvac_mode_sts: selections[key].hvac_mode_sts ?? sw?.hvac_mode_sts,
									setpoint_sts: selections[key].setpoint_sts ?? sw?.setpoint_sts,
									fan_post_run_sts: selections[key].fan_post_run_sts ?? sw?.fan_post_run_sts,
									eco_mode_sts: selections[key].eco_mode_sts ?? sw?.eco_mode_sts,
							  }
							: sw?.is_dimmer_supported
							? {
									desired_state: selections[key].desired_state,
									is_dimmer_supported: sw?.is_dimmer_supported,
									current_level: selections[key].current_level,
							  }
							: {
									desired_state: selections[key].desired_state,
							  }),
					};

					deviceMap[sw.device_id].switches.push(swObj);
				}
			});
		});

		const scene_mappings = Object.values(deviceMap);

		if (mode === "create") {
			return {
				url: SCENE_APIS.CREATE_SCENE,
				method: "post",
				data: { scene_name: values.sceneName.trim(), scene_mappings },
			};
		} else {
			return {
				url: `${SCENE_APIS.EDIT_SCENE}?scene_id=${scene_id}`,
				method: "put",
				data: { scene_id, scene_name: values.sceneName.trim(), scene_mappings },
			};
		}
	};

	/** Submit Handler */
	const handleSubmitScene = async (values) => {
		const nameError = getSceneNameError(values.sceneName);
		if (nameError) {
			toastShow(nameError);
			return;
		}

		const payload = buildPayload(values);
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			toastShow(mode === "create" ? "Scene Created Successfully" : "Scene Updated Successfully");
			navigation.navigate("Scene");
		}
	};

	/** Render Item with Accordion */
	const renderRoomItem = ({ item }) => {
		const isExpanded = expandedAccordions[item.username];

		return (
			<View
				style={{
					marginTop: hpFromPx(10),
					borderRadius: 15,
					shadowColor: "#0000003a",
					shadowOffset: { width: 0, height: 1 },
					shadowOpacity: 0.5,
					shadowRadius: 10,
					elevation: 3,
				}}
			>
				{/* Accordion Header */}
				<View
					{...elementProps(`Scene_AccordionHeader_${item.username}`)}
					style={[
						styles.accordionHeader,
						{
							backgroundColor: theme.colors.card1,
							borderTopLeftRadius: 15,
							borderTopRightRadius: 15,
						},
					]}
				>
					<View>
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
								<View
									style={[
										styles.avatarContainer,
										{ backgroundColor: getColorFromUsername(item?.username) },
									]}
								>
									<Text style={[styles.avatarText]}>{item?.username.charAt(0).toUpperCase()}</Text>
								</View>
								<Text
									style={{
										color: theme.colors.textPrimary,
										fontSize: rfFromPx(isTablet ? 18 : 15),
										fontFamily: FONT_FAMILY_REGULAR,
										fontWeight: "600",
									}}
								>
									{item?.username || ""}
								</Text>
							</View>
							<View>
								<Icon
									name={isExpanded ? "chevron-up" : "chevron-down"}
									size={20}
									color={theme.colors.text}
								/>
							</View>
						</TouchableOpacity>

						<View>
							{isExpanded && (
								<View
									style={[styles.accordionContent, { backgroundColor: theme.colors.card1 + "10" }]}
								>
									<FlatList
										data={item.items}
										keyExtractor={(location, locIndex) =>
											`${item?.username}_${location.location_id}_${locIndex}`
										}
										renderItem={({ item: location }) => (
											<View
												{...elementProps(`Scene_RoomContainer_${location.location_id}`)}
												style={{ marginBottom: hpFromPx(15) }}
											>
												<View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
													<LocationIcon color={theme.colors.primaryBrand} size={rfFromPx(isTablet ? 20 : 16)} />
													<Text
														{...elementProps(`Scene_RoomBreadcrumb_${location.location_id}`)}
														style={[styles.breadcrumbs, { color: theme.colors.text, fontWeight: "700" }]}
													>
														{toPascalCase(location.location_path?.join(" > "))}
													</Text>
												</View>
												<View
													style={{
														height: 1,
														width: "100%",
														backgroundColor: theme.colors.divider1,
													}}
												/>

												<FlatList
													data={location.switches}
													keyExtractor={(sw) => `${location.location_id}_${sw.device_id}_${sw.switch_id}`}
													renderItem={({ item: sw, index }) => {
														const key = `${location.location_id}_${sw.device_id}_${sw.switch_id}`;
														const selected = selections[key]?.desired_state;
														const scene_map_id = selections[key]?.scene_map_id;
														const currentLevel =
															selections[key]?.current_level ?? sw?.current_level ?? DEFAULT_LIGHT_DIMMER;
														const isThermostat = sw.switch_type === THERMOSTAT;
														const isIncluded = !!selections[key];

														return (
															<View
																{...elementProps(`Scene_SwitchContainer_${sw.switch_id}`)}
																style={[
																	styles.itemContainer,
																	index === location.switches.length - 1 && { borderBottomWidth: 0 },
																	isIncluded && {
																		backgroundColor: theme.colors.primaryBrand + "14",
																		borderRadius: 10,
																		paddingHorizontal: wpFromPx(10),
																	},
																]}
															>
																<View style={{ flexDirection: "row", alignItems: "center", width: "100%", opacity: 1 }}>
																	<TouchableOpacity
																		{...elementProps(`Scene_Include_${sw.switch_id}`)}
																		onPress={() => handleToggleInclude(location, sw)}
																		style={[
																			isIncluded ? styles.checkbox : styles.uncheckbox,
																			{ marginRight: wpFromPx(10) },
																			!isIncluded && { borderColor: theme.colors.primaryBrand },
																		]}
																	>
																		{isIncluded && <Icon name="check" size={16} color="#FFFFFF" />}
																	</TouchableOpacity>
																	<View
																		{...elementProps(`Scene_SwitchInfo_${sw.switch_id}`)}
																		style={{ flex: 1, opacity: isIncluded ? 1 : 0.55 }}
																	>
																		<Text
																			{...elementProps(`Scene_SwitchName_${sw.switch_id}`)}
																			style={[styles.itemText, { color: theme.colors.text }]}
																		>
																			{toPascalCase(sw.switch_name)}
																		</Text>
																		<Text
																			{...elementProps(`Scene_DeviceName_${sw.device_id}`)}
																			style={[styles.itemText, { fontSize: rfFromPx(isTablet ? 16 : 12) }]}
																		>
																			{toPascalCase(sw.device_name ?? "Device")}
																		</Text>
																	</View>

																	{!isThermostat && (
																		<View
																			{...elementProps(`Scene_SwitchActions_${sw.switch_id}`)}
																			style={{ flexDirection: "row", gap: 10, opacity: isIncluded ? 1 : 0.4 }}
																		>
																			{["On", "Off"].map((label, idx) => {
																				const value = idx === 0;
																				return (
																					<TouchableOpacity
																						key={label}
																						{...elementProps(`Scene_Switch_${sw.switch_id}_${label}`)}
																						style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
																						disabled={!isIncluded}
																						onPress={() =>
																							handleSelectionUpdate(
																								location.location_id,
																								sw.device_id,
																								sw.switch_id,
																								"desired_state",
																								value,
																								scene_map_id,
																								false,
																							)
																						}
																					>
																						<View
																							{...elementProps(`Scene_RadioOuter_${sw.switch_id}_${label}`)}
																							style={[
																								styles.radioOuter,
																								selected === value && styles.radioOuterActive,
																							]}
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
																					</TouchableOpacity>
																				);
																			})}
																		</View>
																	)}
																</View>

																{isThermostat && (
																	<ThermostatControls
																		switch_data={sw}
																		selectionKey={key}
																		selection={selections[key]}
																		locationId={location.location_id}
																		sceneMapId={scene_map_id}
																		theme={theme}
																		styles={styles}
																		rfFromPx={rfFromPx}
																		hpFromPx={hpFromPx}
																		wpFromPx={wpFromPx}
																		isTablet={isTablet}
																		toPascalCase={toPascalCase}
																		disabled={!isIncluded}
																		handleSelectionUpdate={handleSelectionUpdate}
																	/>
																)}

																{(sw?.is_dimmer_supported == 1 || sw?.is_dimmer_supported == true) && (
																	<View>
																		<DimmerControl
																			locationId={location.location_id}
																			deviceId={sw.device_id}
																			switchId={sw.switch_id}
																			selected={selected}
																			scene_map_id={scene_map_id}
																			initialLevel={currentLevel || DEFAULT_LIGHT_DIMMER}
																			handleSliderUpdate={handleSliderUpdate}
																			styles={styles}
																			app_theme={theme}
																			PRIMARY_COLOR={PRIMARY_COLOR}
																			hpFromPx={hpFromPx}
																			conrtolType={sw?.switch_type}
																		/>
																	</View>
																)}
															</View>
														);
													}}
													initialNumToRender={10}
													maxToRenderPerBatch={10}
													windowSize={15}
													nestedScrollEnabled
												/>
											</View>
										)}
										initialNumToRender={5}
										maxToRenderPerBatch={5}
										windowSize={3}
										nestedScrollEnabled
									/>
								</View>
							)}
						</View>
					</View>
				</View>
			</View>
		);
	};

	/** Load More */
	const handleLoadMore = async () => {
		if (page >= totalPages || loadingMore) return;
		const nextPage = page + 1;
		setPage(nextPage);
		setLoadingMore(true);
		try {
			const url =
				mode === "create"
					? `v3/scenes/locations-with-devices/?page=${nextPage}&limit=${LIMIT}`
					: `v3/scenes/mapping-with-switches?scene_id=${scene_id}&mapped_only=${false}&page=${nextPage}&limit=10`;

			const payload = { method: "get", url, data: "" };
			const response = await apiService(payload);

			if (response?.status >= 200 && response?.status <= 299) {
				const newData = response.data || {};
				const sceneData = normalizeLocations(newData?.data || newData?.sceneMapping || []);
				setAllData((prev) => [...prev, ...sceneData]);

				const grouped = groupDataByUsername(sceneData);
				setExpandedAccordions((prev) => {
					const expanded = { ...prev };
					grouped.forEach((item) => {
						expanded[item.username] = true;
					});
					return expanded;
				});
			}
		} finally {
			setLoadingMore(false);
		}
	};

	const inputField = [
		{ name: "sceneName", placeholder: "Enter your Scene Name", icon: "", password: false },
	];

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
			// paddingTop: hpFromPx(10),
			borderBottomEndRadius: 10,
			borderBottomStartRadius: 10,
		},
		breadcrumbs: {
			fontSize: rfFromPx(isTablet ? 19 : 15),
			color: theme.colors.textPrimary,
			paddingVertical: hpFromPx(12),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		itemContainer: {
			flexDirection: "column",
			paddingVertical: 12,
			alignItems: "center",
			justifyContent: "space-between",
			// borderRadius: 10,
			borderBottomColor: theme.colors.divider1,
			borderBottomWidth: 1,
			marginVertical: 2,
		},
		itemText: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: theme.colors.textSecondary,
			fontFamily: FONT_FAMILY_REGULAR,
		},
		radioOuter: {
			width: 20,
			height: 20,
			borderRadius: 10,
			borderWidth: 1,
			borderColor: theme.colors.primaryBrand,
			alignItems: "center",
			justifyContent: "center",
		},
		radioOuterActive: { borderColor: theme.colors.primaryBrand },
		radioInner: {
			width: 12,
			height: 12,
			borderRadius: 6,
			backgroundColor: theme.colors.primaryBrand,
		},
		header: {
			alignItems: "center",
			flexDirection: "row",
			position: "relative",
			height: "10%",
		},
		title: {
			fontFamily: FONT_FAMILY_BOLD,
			fontSize: rfFromPx(isTablet ? 40 : 26),
			width: "100%",
			textAlign: "center",
		},
		description: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: theme.colors.textSecondary,
			textAlign: "center",
			paddingBottom: hpFromPx(isTablet ? 47 : 20),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		messageText: {
			color: theme.colors.textSecondary,
			textAlign: "start",
			fontFamily: FONT_FAMILY_REGULAR,
			fontSize: rfFromPx(isTablet ? 18 : 14),
		},
		bottomPopupContent: {
			height: hpFromPx(500),
			paddingHorizontal: wpFromPx(20),
			paddingVertical: hpFromPx(20),
		},
		modalHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 20,
		},
		modalTitle: {
			fontSize: rfFromPx(isTablet ? 22 : 18),
			fontFamily: FONT_FAMILY_BOLD,
			color: theme.colors.textPrimary,
		},
		ownerItem: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			paddingVertical: 12,
			borderBottomWidth: 0.5,
			borderBottomColor: theme.colors.divider1,
		},
		ownerName: {
			fontSize: rfFromPx(isTablet ? 18 : 16),
			fontFamily: FONT_FAMILY_REGULAR,
			color: theme.colors.textPrimary,
		},
		checkbox: {
			width: 24,
			height: 24,
			borderRadius: 4,
			backgroundColor: theme.colors.primaryBrand,
			justifyContent: "center",
			alignItems: "center",
		},
		uncheckbox: {
			width: 24,
			height: 24,
			borderRadius: 4,
			borderWidth: 1,
			borderColor: theme.colors.divider1,
			backgroundColor: "transparent",
		},
		modalButtons: {
			flexDirection: "row",
			justifyContent: "space-between",
			gap: 10,
			marginTop: 20,
		},
		modalButton: {
			flex: 1,
			paddingVertical: 12,
			borderRadius: 8,
			alignItems: "center",
		},
		cancelButton: {
			backgroundColor: "transparent",
			borderWidth: 1,
			borderColor: theme.colors.primaryBrand,
		},
		applyButton: {
			backgroundColor: theme.colors.primaryBrand,
		},
		buttonText: {
			fontSize: rfFromPx(isTablet ? 18 : 16),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		cancelButtonText: {
			color: theme.colors.primaryBrand,
		},
		applyButtonText: {
			color: "#FFFFFF",
		},
	});

	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
			{/* Header */}

			<HeaderComponent
				navigation={navigation}
				title={mode === "create" ? "Smart Scene Creation" : "Update Scene"}
			/>

			<View
				{...elementProps("create_Scene_Body")}
				style={[
					styles.body,
					{
						width: isTablet ? "" : "100%",
						paddingHorizontal: wpFromPx(isTablet ? TAB_SCREEN_PADDING : MOBILE_SCREEN_PADDING),
						marginTop: MARGIN,
					},
				]}
			>
				<Text {...elementProps("create_Scene_Description")} style={styles.description}>
					Easily control multiple devices at once using a single ON/OFF action.
					<Text
						{...elementProps("create_Scene_InfoText")}
						suppressHighlighting={true}
						onPress={() => setShowInfo(true)}
						style={{ color: theme.colors.textPrimary }}
					>
						Click here for more info
						<Icon
							{...elementProps("create_Scene_InfoIcon")}
							name="info"
							size={wpFromPx(20)}
							color={PRIMARY_COLOR}
						/>
					</Text>
				</Text>
				<NetworkErrorScreen
					loading={loading}
					error={error}
					onRetry={retry}
					theme={theme}
					style={{ flex: 1 }}
				>
					{loading ? (
						<ActivityIndicator
							{...elementProps("create_Scene_LoadingIndicator")}
							size="large"
							color={PRIMARY_COLOR}
							style={{ flex: 1 }}
						/>
					) : allData?.length > 0 ? (
						<Formik
							initialValues={{ sceneName: toPascalCase(sceneName) }}
							enableReinitialize
							validationSchema={sceneCreationSchema}
							onSubmit={handleSubmitScene}
						>
							{({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => {
								const nameError = getSceneNameError(values.sceneName);
								const isDisabled = !!nameError || Object.keys(selections).length === 0;
								return (
									<>
										<TextInputComponent
											{...elementProps("Scene_NameInput")}
											inputField={inputField}
											handleChange={handleChange}
											handleBlur={handleBlur}
											values={values}
											errors={errors}
											touched={touched}
										/>
										{/* <TouchableOpacity
										{...elementProps("CreateSceneScreen_FilterHandle_Button")}
										onPress={filterHandle}
										style={{ justifyContent: "flex-end", alignItems: "flex-end", padding: 5 }}
									>
										<View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
											<FliterIcon {...elementProps("Header_FilterIconSvg")} />
											<Text
												style={{
													textDecorationLine: "underline",
													color: app_theme?.mode == "light" ? "#000" : "#fff",
												}}
											>
												Filter
											</Text>
										</View>
									</TouchableOpacity> */}

										<FlatList
											{...elementProps("create_Scene_RoomList")}
											data={groupDataByUsername(allData)}
											renderItem={renderRoomItem}
											keyExtractor={(item, idx) => `${item.username}_${idx}`}
											showsVerticalScrollIndicator={false}
											contentContainerStyle={{
												paddingBottom: hpFromPx(100),
											}}
											onEndReached={handleLoadMore}
											onEndReachedThreshold={0.2}
											ListFooterComponent={
												loadingMore && <ActivityIndicator size="small" color={PRIMARY_COLOR} />
											}
										/>

										<KeyboardAvoidingView
											{...elementProps("create_Scene_ButtonContainer")}
											behavior={Platform.OS === "ios" ? "padding" : "padding"}
											keyboardVerticalOffset={100}
											style={{
												position: "absolute",
												left: 0,
												right: 0,
												bottom: 15,
												alignItems: "center",
											}}
										>
											<ButtonComponent
												{...elementProps(mode === "create" ? "Scene_CreateButton" : "Scene_UpdateButton")}
												buttonName={mode === "create" ? "Create Scene" : "Update Scene"}
												onPress={handleSubmit}
												loader={false}
												disabled={isDisabled}
											/>
										</KeyboardAvoidingView>
									</>
								);
							}}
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
				{...elementProps("Scene_InfoAlert")}
				visible={showInfo}
				onClose={() => setShowInfo(false)}
				title={"Scene Info"}
				message={
					<View
						{...elementProps("create_Scene_InfoAlertMessage")}
						style={{
							marginBottom: hpFromPx(isTablet ? 46 : 36),
							paddingHorizontal: wpFromPx(isTablet ? 60 : 20),
							alignItems: "flex-start",
						}}
					>
						<View
							{...elementProps("create_Scene_InfoPoint1")}
							style={{
								flexDirection: "row",
								alignItems: "flex-start",
							}}
						>
							<DotIcon
								{...elementProps("create_Scene_InfoIcon1")}
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text {...elementProps("create_Scene_InfoText1")} style={[styles.messageText, {}]}>
								{`Users can create up to ${SCENE_LIMIT} scenes per account.`}
							</Text>
						</View>

						<View
							{...elementProps("create_Scene_InfoPoint2")}
							style={{
								flexDirection: "row",
								alignItems: "flex-start",
								paddingBottom: hpFromPx(5),
							}}
						>
							<DotIcon
								{...elementProps("create_Scene_InfoIcon2")}
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text {...elementProps("create_Scene_InfoText2")} style={[styles.messageText, {}]}>
								Scenes are one-time triggers (not continuous modes) and do not maintain an end state.
							</Text>
						</View>

						<View
							{...elementProps("create_Scene_InfoPoint3")}
							style={{ flexDirection: "row", alignItems: "flex-start", paddingBottom: hpFromPx(5) }}
						>
							<DotIcon
								{...elementProps("create_Scene_InfoIcon3")}
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text {...elementProps("create_Scene_InfoText3")} style={[styles.messageText, {}]}>
								While triggering a scene, if some devices are not connected, offline, or powered off,
								those devices will be skipped for that scene action.
							</Text>
						</View>

						<View
							{...elementProps("create_Scene_InfoPoint4")}
							style={{ flexDirection: "row", alignItems: "flex-start" }}
						>
							<DotIcon
								{...elementProps("create_Scene_InfoIcon4")}
								name="dot-single"
								size={wpFromPx(30)}
								color={"#797979"}
								style={{ marginTop: -5 }}
							/>
							<Text {...elementProps("create_Scene_InfoText4")} style={[styles.messageText, {}]}>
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

			{/* Filter Bottom Popup */}
			{/* {showFilterModal && (
				<BottomPopup
					onClose={cancelFilter}
					Component={({ onClose }) => (
						<View style={styles.bottomPopupContent}>
							<View style={styles.modalHeader}>
								<Text style={styles.modalTitle}>Filter by Owner</Text>
								<TouchableOpacity {...elementProps("CreateSceneScreen_Close_Button")} onPress={onClose}>
									<Icon name="x" size={24} color={app_theme.text} />
								</TouchableOpacity>
							</View>

							<ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
								<TouchableOpacity {...elementProps("CreateSceneScreen_Button3")} style={styles.ownerItem} onPress={() => toggleOwner("all")}>
									<Text style={styles.ownerName}>Show All</Text>
									<View
										style={tempSelectedOwners.includes("all") ? styles.checkbox : styles.uncheckbox}
									>
										{tempSelectedOwners.includes("all") && (
											<Icon name="check" size={16} color="#FFFFFF" />
										)}
									</View>
								</TouchableOpacity>

								{getOwners().map((owner, index) => (
									<TouchableOpacity
										{...elementProps("CreateSceneScreen_Button4")}
										key={index}
										style={styles.ownerItem}
										onPress={() => toggleOwner(owner.name)}
									>
										<Text style={styles.ownerName}>
											{owner.name} ({owner.count})
										</Text>
										<View
											style={
												tempSelectedOwners.includes(owner.name) ? styles.checkbox : styles.uncheckbox
											}
										>
											{tempSelectedOwners.includes(owner.name) && (
												<Icon name="check" size={16} color="#FFFFFF" />
											)}
										</View>
									</TouchableOpacity>
								))}
							</ScrollView>

							<View style={styles.modalButtons}>
								<TouchableOpacity {...elementProps("CreateSceneScreen_Close_Button")} style={[styles.modalButton, styles.cancelButton]} onPress={onClose}>
									<Text style={[styles.buttonText, styles.cancelButtonText]}>Cancel</Text>
								</TouchableOpacity>
								<TouchableOpacity
									{...elementProps("CreateSceneScreen_ApplyFilter_Button")}
									style={[styles.modalButton, styles.applyButton]}
									onPress={applyFilter}
								>
									<Text style={[styles.buttonText, styles.applyButtonText]}>Apply</Text>
								</TouchableOpacity>
							</View>
						</View>
					)}
				/>
			)} */}
		</SafeAreaView>
	);
};
export default CreateOrUpdateScene;
