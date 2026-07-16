import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
	ActivityIndicator,
	FlatList,
	ImageBackground,
	RefreshControl,
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import HeaderComponent from "../../components/header_component";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import RightArrowSVG from "../../assets/Svg/right_arrow_svg";
import Firmware_Svg from "../../assets/Svg/Firmware_Svg";
import ReLocateSVG from "../../assets/Svg/ReLocateSVG";
import { BASEURL } from "../../Application_Configuration_Modules/api/base_url";
import SkeletonLoader from "../../Application_Configuration_Modules/Component_Layer/LoaderPage/skeletonLoader";
import DeviceSVG from "../../assets/Svg/DeviceSVG";
import StartPairDeviceComp from "../../components/StartPairDeviceComp";
import NoFloorDataComponent from "../../components/no_floor_data_component";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import {
	apiService,
	KebabMenuIcon,
	SearchIcon,
	setPanelInfo,
	updateMultipleDeviceSettings,
	elementProps,
	setAllDevicesList,
	setSwitchesDetails_Temp,
	setShareScreen,
	storage,
	resetPeriodic,
	DialogService,
	getDeviceDataAPI,
	getListOfDeviceCommonAPI,
	NetworkErrorScreen,
	Globalstrings,
	appEventEmitter,
	getHierarchyFilterData,
	setHierarchyFilterData,
	LocationIcon,
	BackArrowIcon,
} from "@packages/shared";
import { MARGIN, useTheme } from "@packages/shared/theme";
import LinearGradient from "react-native-linear-gradient";
import { toPascalCase } from "../../UserControl_Management/helper";
import EditIconSVG from "../../assets/Svg/edit_svg";
import { TAB_BAR_HEIGHT } from "../../Application_Configuration_Modules/common_constants";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { frim_Update_Info_Handler } from "../../Application_Configuration_Modules/OTA/binFileDownload";
import { getImage } from "../../helper/imageStorage";

const DeviceHierarchyScreen = (props) => {
	const dispatch = useDispatch();
	const { theme } = useTheme();

	const navigation = useNavigation();
	const searchTimeout = useRef(null);

	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const panelInfo = useSelector((state) => state.PanelInformation?.panelInfo);
	const profileInfo = useSelector((state) => state.user_state.profileInfo);
	const userState = useSelector((state) => state.user_state);
	const [hierarchyLevel, setHierarchyLevel] = useState([]);
	const [hierarchyStage, setHierarchyStage] = useState(0);
	const [childHierarchyList, setChildHierarchyList] = useState([]);
	const [noData, setNoData] = useState({
		hierarchyData: false,
		deviceData: false,
	});
	const [skeleton, setSkeleton] = useState(true);
	const [networkError, setNetworkError] = useState(null);
	const [isSearching, setIsSearching] = useState(false);
	const [listOfDevices, setlistOfDevices] = useState([]);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [isFetchingMore, setIsFetchingMore] = useState(false);
	const [locationId, setLocationId] = useState(null);
	const [isRefreshing, setIsRefreshing] = useState(false);

	const LIMIT = 10;

	const shareUserRemove = async () => {
		console.error("shareUserRemove");
		let nextUserData = {
			user_name: profileInfo.username,
			image: profileInfo.profile_img,
			user_id: profileInfo._id,
			type: [],
		};
		const ownerPayload = { ...nextUserData, isSharedScreen: false };
		dispatch(setShareScreen(ownerPayload));
		await storage.setItem("SCREEN_SHARED", JSON.stringify(ownerPayload));
	};

	const getHierarchyLevel = async (isSharedScreen = userState?.shareScreen?.isSharedScreen) => {
		try {
			setSkeleton(true);
			setNetworkError(null);
			setChildHierarchyList([]);
			setHierarchyLevel([]);
			setHierarchyStage(0);
			const payload = isSharedScreen
				? {
						method: "get",
						url: `v3/shared/location?assignedFrom=${userState?.shareScreen?.user_id}`,
						data: "",
				  }
				: { method: "get", url: "users/get-hierarchy-level", data: "" };
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				if (response?.data?.hierarchy_level?.length === 0) {
					setNoData({ ...noData, hierarchyData: true });
				} else {
					let hierarchyLevel = [];

					if (isSharedScreen) {
						if (response?.data?.data?.level) {
							hierarchyLevel = response?.data?.data?.level;
						} else {
							await shareUserRemove();
							return getHierarchyLevel(false);
						}
					} else {
						hierarchyLevel = response?.data?.hierarchy_level;
					}
					setHierarchyLevel(hierarchyLevel);
					hierarchyLevel?.length > 0 && refreshDeviceList();
				}
			} else {
			}
		} catch (e) {
			setNetworkError(e);
		} finally {
			setSkeleton(false);
		}
	};

	const handleLoadMore = () => {
		if (!isFetchingMore && hasMore) {
			getListOfDeviceAPI(locationId, page + 1); // 👈 pass your location_id variable here
		}
	};

	// Call this whenever location changes or you need a fresh fetch
	const refreshDeviceList = (location_id = null, page = 1) => {
		setIsRefreshing(true);
		setHasMore(true);
		setPage(page);
		getListOfDeviceAPI(location_id, page);
		setIsRefreshing(false);
	};

	const mergeDeviceGroups = (prevList, newList) => {
		const merged = [...prevList];

		newList.forEach((newGroup) => {
			const newPath = newGroup?.hierarchy_path?.join(">"); // unique key per group

			const existingIndex = merged.findIndex((g) => g.hierarchy_path?.join(">") === newPath);

			if (existingIndex !== -1) {
				// Same hierarchy_path → append devices into existing group
				merged[existingIndex] = {
					...merged[existingIndex],
					devices: [...merged[existingIndex].devices, ...newGroup.devices],
				};
			} else {
				// New hierarchy_path group — just add it
				merged.push(newGroup);
			}
		});

		return merged;
	};

	const getListOfDeviceAPI = async (location_id = null, pageNum = 1) => {
		try {
			if (pageNum === 1) setSkeleton(true);
			else setIsFetchingMore(true);

			const payload = {
				method: "get",
				url: `v3/devices/list-of-device-v2?location_id=${location_id}&shared_user_id=${
					userState?.shareScreen?.isSharedScreen ? userState?.shareScreen?.user_id : null
				}&is_recursive=${true}&page=${pageNum}&limit=${LIMIT}`,
				data: "",
			};

			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				const deviceList = response.data.data; // array of { hierarchy_path, devices }
				const TotalPage = response.data.totalPages;
				const CurrentPage = response.data.page;

				if (pageNum === 1) {
					setlistOfDevices(deviceList);
				} else {
					setlistOfDevices((prev) => mergeDeviceGroups(prev, deviceList));
				}

				setHasMore(CurrentPage < TotalPage);
				setPage(pageNum);
			}
			setLocationId(location_id);
			setSkeleton(false);
			setIsFetchingMore(false);
		} catch (e) {
			setSkeleton(false);
		}
	};

	const switchenablerFunc = async (listOfSwitches) => {
		if (listOfSwitches.length) {
			let settingsList = {};
			let panelInfoList = {};
			let dataArray = {};

			listOfSwitches.forEach((item) => {
				if (item?.switches?.length) {
					dataArray[item.serial_no] = {
						switches: item.switches,
						node_type: item.node_type,
						periodic_on_off: item?.periodic_on_off || false,
						timezone: item?.timezone || "",
						region: item?.region || "",
					};
					let settings_Switches = {
						periodic_on_off: item?.periodic_on_off || false,
						timezone: item?.timezone || "",
						region: item?.region || "",
						// Three-phase (product 8) config is stored server-side under
						// settings_params — hydrate it so the settings pages show saved values.
						...(item?.settings_params && typeof item.settings_params === "object"
							? {
									...item.settings_params,
									load_thrs_enable:
										item.settings_params.min_load_thrs != null &&
										item.settings_params.max_load_thrs != null,
							  }
							: {}),
					};
					item.switches.forEach((ele, index) => {
						settings_Switches[ele.switch_id] = {
							timer_dur: ele?.timer_dur ?? 0,
							set_timer: ele?.set_timer ?? false,
							lock_on: false,
							...(ele?.is_dimmer_supported ? { current_level: ele?.current_level } : {}),
							...(ele?.hvac_mode_sts !== undefined ? { hvac_mode_sts: ele?.hvac_mode_sts } : {}),
							...(ele?.button_lock_sts !== undefined ? { lock_on: ele?.button_lock_sts } : {}),
							...(ele?.setpoint_sts !== undefined ? { setpoint_sts: ele?.setpoint_sts } : {}),
							...(ele?.low_temp_protect_sts !== undefined
								? { low_temp_protect_sts: ele?.low_temp_protect_sts }
								: {}),
							...(ele?.low_temp_protect_setpoint_sts !== undefined
								? { low_temp_protect_setpoint_sts: ele?.low_temp_protect_setpoint_sts }
								: {}),
							...(ele?.cooling_valve_sts !== undefined
								? { cooling_valve_sts: ele?.cooling_valve_sts }
								: {}),
							...(ele?.eco_mode_sts !== undefined ? { eco_mode_sts: ele?.eco_mode_sts } : {}),
							...(ele?.sleep_mode_sts !== undefined ? { sleep_mode_sts: ele?.sleep_mode_sts } : {}),
							...(ele?.fan_post_run_sts !== undefined
								? { fan_post_run_sts: ele?.fan_post_run_sts }
								: {}),
							...(ele?.auto_fan_sts !== undefined ? { auto_fan_sts: ele?.auto_fan_sts } : {}),
							...(ele?.display_temp_sel_sts !== undefined
								? { display_temp_sel_sts: ele?.display_temp_sel_sts }
								: {}),
						};
					});
					settingsList[item.serial_no] = settings_Switches;

					panelInfoList[item.serial_no] = {
						switches: item.switches,
						node_type: item.node_type,
						periodic_on_off: item?.periodic_on_off || false,
					};
				}
			});

			setSwitchesDetails_Temp(dataArray);
			dispatch(updateMultipleDeviceSettings(settingsList));

			dispatch(setPanelInfo(panelInfoList));
		}
	};

	// useEffect(() => {
	// 	if (FetchFreshData) {
	// 		getHierarchyLevel();
	// 		dispatch(resetPeriodic());
	// 	}
	// 	return () => {
	// 		console.log("return called=========>");
	// 	};
	// }, [userState?.shareScreen, FetchFreshData]);
	const init = () => {
		const FetchFreshData = getHierarchyFilterData();
		if (!FetchFreshData) {
			getHierarchyLevel();
			dispatch(resetPeriodic());
		} else {
			setSkeleton(false);
		}
	};

	useFocusEffect(
		useCallback(() => {
			setSkeleton(true);
			init();
		}, [userState?.shareScreen]),
	);

	const dialogServiceAlert = (data) => {
		DialogService.show({
			model: 3,
			title: Globalstrings.alert,
			desc: Globalstrings.YourDeviceResetSuccessfully,

			but2Text: Globalstrings.ok,
			but2Func: async () => {},
		});
	};

	useEffect(() => {
		appEventEmitter.on("dialogServiceAlert", dialogServiceAlert);
		appEventEmitter.on("firmwareInfoHandler", frim_Update_Info_Handler);
		return () => {
			appEventEmitter.off("dialogServiceAlert", dialogServiceAlert);
			appEventEmitter.off("firmwareInfoHandler", frim_Update_Info_Handler);
		};
	}, []);

	// const toggleMenu = () => setShowMenu((prev) => !prev);

	const RenderRoomItem = ({ devicesListLength, item, index, onPress }) => {
		const switches = panelInfo?.[item.serial_no]?.switches?.length;
		const switchLength = switches ? switches : item?.switches?.length;
		return (
			<TouchableOpacity
				{...elementProps(`panel-item-${index}`)}
				activeOpacity={0.7}
				onPress={() => onPress(item)}
				nativeID={`room-item-${index}`}
				style={[
					// index === 0 ? styles.firstItem : index === devicesListLength - 1 ? styles.lastItem : {},
					{
						flexDirection: "row",
						width: "100%",
						height: 74,
						alignItems: "center",
						paddingVertical: hpFromPx(isTablet ? 24 : 19),
						paddingHorizontal: wpFromPx(16),
						backgroundColor: app_theme.profileBoxColor,
						justifyContent: "space-between",
						borderRadius: BORDER_RADIUS.md,
					},
				]}
			>
				<DeviceSVG />
				<View style={styles.CardTextView}>
					<Text style={styles.cardText}>{item?.name}</Text>
					<Text style={styles.cardText1}>
						{switchLength} {switchLength > 1 ? "Switches" : "Switch"}
					</Text>
				</View>
				<View style={{ marginRight: 20 }}>
					<RightArrowSVG color={app_theme.secondaryColor} />
				</View>
			</TouchableOpacity>
		);
	};

	const handleNavigate = async (item) => {
		try {
			setHierarchyFilterData(item?.serial_no);
			const deviceData = await getDeviceDataAPI(item?.serial_no);
			if (deviceData) {
				await switchenablerFunc([deviceData]);
				setAllDevicesList([deviceData]);
				const RoomData = childHierarchyList[hierarchyStage];
				navigation.navigate("Switches", {
					listOfDevice: [deviceData],
					serial_no: item?.serial_no,
					item: RoomData,
					room_id: item?.location_id,
					setlistOfDevices,
					Access: deviceData?.dev_role || null,
				});
			}
		} catch (e) {
			console.error(JSON.stringify(e), "error");
		}
	};

	const RenderDeviceItem = ({ item, index }) => {
		return (
			<View key={index} style={{ marginBottom: index == listOfDevices.length - 1 ? 0 : 10 }}>
				<Text style={{ color: theme.colors.textSecondary, fontWeight: "bold", marginBottom: 10 }}>
					{item?.hierarchyPath?.join("  >  ")}
				</Text>
				{item?.devices?.map((deviceItem, deviceindex) => (
					<View
						key={deviceindex}
						style={{ marginBottom: deviceindex == item.devices.length - 1 ? 0 : 2 }}
					>
						<RenderRoomItem
							devicesListLength={item?.devices?.length}
							item={deviceItem}
							index={deviceindex}
							onPress={(deviceItem) => handleNavigate(deviceItem)}
						/>
					</View>
				))}
			</View>
		);
	};

	const handleRefreshData = () => {
		refreshDeviceList(locationId);
	};

	const handleNavigateMenu = async (index) => {
		try {
			const user_id = userState?.shareScreen?.isSharedScreen
				? userState?.shareScreen?.user_id
				: null;
			const device = await getListOfDeviceCommonAPI(locationId, user_id);
			if (index === 2) {
				device &&
					navigation.navigate("EditDevice", { allDevices: device, refreshData: handleRefreshData });
			} else if (!index) {
				navigation.navigate("UnlinkedDevice", {
					allDevices: device,
					refreshData: handleRefreshData,
				});
			} else {
				device &&
					navigation.navigate("OnTheAir", {
						title: "Firmware Update",
					});
			}
		} catch (e) {
			console.error(JSON.stringify(e), "handleNavigateMenu");
		}
	};

	const handleRemoveChildNode = (index) => {
		const spliceChildData = childHierarchyList.splice(0, index);
		const _id = spliceChildData.length
			? spliceChildData[spliceChildData?.length - 1]?._id
			: null;
		setSkeleton(true);
		refreshDeviceList(_id);
		setHierarchyStage(index);
		setChildHierarchyList(spliceChildData);
	};

	const searchPanel = async (value) => {
		if (value) {
			const payload = {
				method: "get",
				url: `v3/devices/devices-search?query=${value}`,
				data: "",
			};
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				const deviceList = response.data.data;
				if (!deviceList?.length) {
					toastShow("No device found");
				}
				// const device = deviceList.flatMap((item) => item.devices);
				// setAllDevicesList(device);
				setlistOfDevices(deviceList);
				// await switchenablerFunc(device);
			}
		} else {
			refreshDeviceList();
		}
	};

	// const handleChildNode = (item, index, onClose) => {
	// 	if (hierarchyLevel.length - 1 >= hierarchyStage) {
	// 		hierarchyLevel.length - 1 > hierarchyStage && setHierarchyStage(hierarchyStage + 1);
	// 		setHierarchyFilterData(item?._id);
	// 		setChildHierarchyList((prev) => [...prev, item]);
	// 		setSkeleton(true);
	// 		refreshDeviceList(item?._id);
	// 		onClose();
	// 	}
	// };

	const HierarchyItemCard = ({ item, selectedItem, onPress }) => {
		const [localUri, setLocalUri] = useState(null);

		useEffect(() => {
			if (!item?._id) return;
			getImage(item._id).then((res) => {
				if (res.success) setLocalUri(res.uri);
			});
		}, [item?._id]);

		const serverUri = item?.catagory_image
			? `${BASEURL}users/v2/download-room-images?user_id=${
					userState?.shareScreen?.isSharedScreen
						? userState?.shareScreen?.user_id
						: userState?.user_id
			  }&file_name=${encodeURIComponent(item.catagory_image)}`
			: null;

		const imageUri = localUri ?? serverUri;

		return (
			<TouchableOpacity
				{...elementProps("DeviceHierarchyScreen_Button2")}
				onPress={onPress}
				style={[
					styles.hierarchyView,
					imageUri
						? { padding: 10, borderRadius: 20 }
						: { borderRadius: 50, height: hpFromPx(isTablet ? 90 : 70) },
					selectedItem[selectedItem.length - 1] == item && {
						backgroundColor: theme.colors.primaryLight,
						borderWidth: 1,
						borderColor: theme.colors.primaryBrand,
					},
				]}
			>
				{imageUri && (
					<ImageBackground source={{ uri: imageUri }} style={styles.card} resizeMode="cover" />
				)}
				<View style={{ alignSelf: "center" }}>
					<Text
						style={[
							//  styles.popUpTitle,
							{ fontSize: 16, color: theme.colors.textSecondary, padding: 10 },
						]}
					>
						{item?.name}
					</Text>
				</View>
			</TouchableOpacity>
		);
	};

	const fetchChildLocations = async (parentId) => {
		const payload = {
			method: "get",
			url: `v3/locations/child-locations?parent_location_id=${parentId ?? null}${
				userState?.shareScreen?.isSharedScreen
					? `&shared_user_id=${userState?.shareScreen?.user_id}`
					: ""
			}`,
			data: "",
		};
		try {
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				return { success: true, list: response.data.data || [] };
			}
			return { success: false, list: [] };
		} catch (err) {
			return { success: false, list: [] };
		}
	};

	const PopUpComponent = ({ data: initialData, onClose }) => {
		const [data, setData] = useState(initialData);
		const [selectedItem, setSelectedItem] = useState(childHierarchyList);
		const [Stage, setStage] = useState(hierarchyStage);
		const [loading, setLoading] = useState(false);

		const handleConfirmPopUp = (item) => {
			setHierarchyStage(Stage);
			setChildHierarchyList(selectedItem);
			setSkeleton(true);
			refreshDeviceList(item?._id);
			onClose();
		};

		const goToStage = async (targetStage) => {
			if (targetStage < 0 || targetStage === Stage) return;

			const parentId = targetStage === 0 ? null : selectedItem[targetStage - 1]?._id;

			setLoading(true);
			const { success, list } = await fetchChildLocations(parentId);
			setLoading(false);

			if (!success) {
				toastShow("Something went wrong. Please try again.");
				return;
			}

			setData(list);
			setStage(targetStage);
			setSelectedItem((prev) => {
				const updated = [...prev];
				updated.length = targetStage;
				return updated;
			});
		};

		const handleBack = () => goToStage(Stage - 1);
		const handleBreadcrumbPress = (index) => goToStage(index);

		const handleItemPress = async (item) => {
			const isFinalStage = hierarchyLevel.length - 1 === Stage;

			if (isFinalStage) {
				setSelectedItem((prev) => {
					const updated = [...prev];
					updated[Stage] = item;
					updated.length = Stage + 1;
					return updated;
				});
				return;
			}

			setLoading(true);
			const { success, list } = await fetchChildLocations(item?._id);
			setLoading(false);

			if (!success) {
				toastShow("Something went wrong. Please try again.");
				return;
			}

			if (list.length > 0) {
				// only NOW do we commit the selection and advance
				setSelectedItem((prev) => {
					const updated = [...prev];
					updated[Stage] = item;
					updated.length = Stage + 1;
					return updated;
				});
				setStage(Stage + 1);
				setData(list);
			} else {
				setSelectedItem((prev) => {
					const updated = [...prev];
					updated[Stage] = item;
					updated.length = Stage + 1;
					return updated;
				});
				setData([]);
				toastShow("No hierarchy");
			}
		};
		const breadcrumb = selectedItem.filter(Boolean);
		return (
			<View style={styles.popUpView}>
				<View style={styles.popUpTitleView}>
					<TouchableOpacity style={{ width: "20%" }} disabled={Stage === 0} onPress={handleBack}>
						{Stage > 0 && <BackArrowIcon color={theme.colors.textPrimary} />}
					</TouchableOpacity>
					<Text style={[styles.popUpTitle, { fontSize: 24 }]}>Select {hierarchyLevel[Stage]}</Text>
					<View style={{ width: "20%" }}></View>
				</View>
				<Text style={styles.popUpSubTitle}>
					Select a {hierarchyLevel[Stage]} to move selected devices
				</Text>
				<View
					style={{
						flexDirection: "row",
						alignItems: "center",
						alignSelf: "flex-start",
						gap: 10,
						// backgroundColor: theme.colors.primaryLight,
						paddingHorizontal: 10,
						paddingVertical: 6,
						borderRadius: 8,
						marginBottom: 10,
					}}
				>
					<ScrollView
						horizontal
						showsHorizontalScrollIndicator={false}
						contentContainerStyle={{
							flexDirection: "row",
							alignItems: "center",
							gap: 10,
						}}
						style={{ flexGrow: 0 }}
					>
						<LocationIcon color={theme.colors.primaryBrand} size={16} />
						{breadcrumb.map((it, idx) => (
							<View
								key={it?._id ?? idx}
								style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
							>
								<TouchableOpacity onPress={() => handleBreadcrumbPress(idx)}>
									<Text style={{ color: theme.colors.textPrimary }} numberOfLines={1}>
										{it?.name}
									</Text>
								</TouchableOpacity>

								{(idx < breadcrumb.length - 1 || !selectedItem[Stage]) && (
									<Text style={{ color: theme.colors.textPrimary }}>{">"}</Text>
								)}
							</View>
						))}
						{!selectedItem[Stage] && (
							<Text
								style={{ color: theme.colors.primaryBrand, flexShrink: 1 }}
								numberOfLines={1}
							>{`Select ${hierarchyLevel[Stage]}`}</Text>
						)}
					</ScrollView>
				</View>
				<ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
					{data.map((item, index) => (
						<HierarchyItemCard
							key={item?._id ?? index}
							item={item}
							selectedItem={selectedItem}
							onPress={() => handleItemPress(item)}
						/>
					))}
				</ScrollView>

				{data.length > 0 && (
					<View
						style={{
							width: "100%",
							height: "10%",
							alignItems: "center",
							justifyContent: "space-around",
							flexDirection: "column",
						}}
					>
						<TouchableOpacity
							disabled={Stage === 0}
							onPress={() => handleConfirmPopUp(selectedItem[selectedItem.length - 1])}
							style={{
								opacity: Stage === 0 ? 0.5 : 1,
								backgroundColor: theme.colors.primaryBrand,
								width: "100%",
								height: "80%",
								alignItems: "center",
								justifyContent: "center",
								borderRadius: 30,
							}}
						>
							<Text style={{ color: theme.colors.secondary }}>Confirm</Text>
						</TouchableOpacity>
					</View>
				)}
			</View>
		);
	};

	const handleShowPopup = async () => {
		const parentId =
			childHierarchyList.length === 0 ? null : childHierarchyList[hierarchyStage - 1]?._id;

		const { success, list } = await fetchChildLocations(parentId);

		if (!success) {
			toastShow("Something went wrong. Please try again.");
			return;
		}

		if (list.length > 0) {
			DialogService.show({
				model: 7,
				ispopup: false,
				notClosePopup: true,
				but2Func: async () => {
					console.log("button");
				},
				data: list,
				component: PopUpComponent,
			});
		} else {
			toastShow("No hierarchy");
		}
	};

	const searchDevice = (text) => {
		setIsSearching(text.trim().length > 0);
		clearTimeout(searchTimeout.current);
		searchTimeout.current = setTimeout(() => {
			searchPanel(text);
		}, 400);
	};
	const menuList = [
		...(listOfDevices?.length > 0 && !userState?.shareScreen?.role
			? [
					{ label: "Manage device", icon: ReLocateSVG, onPress: () => handleNavigateMenu(0) },
					{ label: "Firmware Update", icon: Firmware_Svg, onPress: () => handleNavigateMenu(1) },
			  ]
			: []),
		{ label: "Edit Device", icon: EditIconSVG, onPress: () => handleNavigateMenu(2) },
	];

	const RenderRoomCard = () => {
		const RoomData = childHierarchyList[hierarchyStage];
		const [localUri, setLocalUri] = useState(null);

		useEffect(() => {
			if (!RoomData?._id) return;
			getImage(RoomData._id).then((res) => {
				if (res.success) setLocalUri(res.uri);
			});
		}, [RoomData?._id]);

		const serverUri = RoomData?.catagory_image
			? `${BASEURL}users/v2/download-room-images?user_id=${
					userState?.shareScreen?.isSharedScreen
						? userState?.shareScreen?.user_id
						: userState?.user_id
			  }&file_name=${encodeURIComponent(RoomData.catagory_image)}`
			: null;

		const imageUri = localUri ?? serverUri;
		if (!imageUri) return null;
		return (
			<ImageBackground
				key={RoomData?._id}
				source={{ uri: imageUri }}
				// source={{
				//  uri: `${BASEURL}users/v2/download-room-images?user_id=${
				//   userState?.shareScreen?.isSharedScreen
				//    ? userState?.shareScreen?.user_id
				//    : userState?.user_id
				//  }&file_name=${encodeURIComponent(RoomData?.catagory_image)}`,
				// }}
				style={styles.card1}
				resizeMode="cover"
				{...elementProps(`RoomCardContainer_${toPascalCase(RoomData?.name)}`)}
			>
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
				<View
					style={{
						flexDirection: "column",
						alignItems: "start",
						position: "absolute",
						bottom: 10,
						left: 20,
						justifyContent: "center",
					}}
				>
					<Text
						style={{
							color: "#FFFFFF",
							fontSize: 16,
							fontWeight: 700,
							// textTransform: "capitalize",
						}}
					>
						{RoomData?.name}
					</Text>
					{/* <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: 600 }}>{getAccess()}</Text> */}
				</View>
			</ImageBackground>
		);
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
			width: "100%",
			backgroundColor: theme.colors.background,
		},
		searchOverallView: {
			alignItems: "center",
			justifyContent: "center",
			flexDirection: "row",
			marginTop: MARGIN,
			height: hpFromPx(isTablet ? 50 : 50),
			width: "100%",
			alignSelf: "center",
			backgroundColor: theme.colors.secondary,
			borderRadius: BORDER_RADIUS.sm,
			marginBottom: 5,
			elevation: 3,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.15,
			shadowRadius: 4,
		},
		input: {
			fontSize: 15,
			color: theme.colors.textPrimary,
			width: "80%",
			marginLeft: 10,
			// backgroundColor: "#FFF",
			// backgroundColor: "red",
			// paddingHorizontal: 16,
			// paddingVertical: 14,
			// fontSize: 14,
		},
		hierarchySelectView: {
			alignItems: "center",
			height: "10%",
			// width: "100%",
			// gap: 10,
			flexDirection: "row",
			// backgroundColor: "yellow",
		},
		selectedHierarchyItemView: {
			backgroundColor: theme.colors.secondary,
			// height: 50,
			minWidth: 116,
			paddingHorizontal: 10,
			paddingVertical: 7,
			justifyContent: "center",
			borderRadius: 20,
		},
		chooseHierarchyView: {
			justifyContent: "center",
			// height: "40%",
			minWidth: 116,
			paddingHorizontal: 10,
			paddingVertical: 7,
			borderRadius: 20,
			backgroundColor: theme.colors.secondary,
		},
		chooseHierarchyText: {
			fontSize: 14,
			color: "rgba(203, 175, 135, 1)",
		},
		hierarchyText: {
			fontSize: 12,
			color: "rgba(113, 113, 130, 1)",
		},
		lastItem: { borderBottomLeftRadius: 10, borderBottomRightRadius: 10 },
		firstItem: { borderTopStartRadius: 10, borderTopEndRadius: 10 },
		CardTextView: {
			gap: 5,
			// backgroundColor: "yellow",
			// color: "red",
			width: "75%",
		},
		cardText: {
			color: theme.colors.textPrimary,
		},
		cardText1: {
			color: theme.colors.textSecondary,
		},
		popUpView: {
			width: "100%",
			alignSelf: "center",
			marginTop: 5,
			height: hpFromPx(isTablet ? 600 : 700),
			paddingHorizontal: 20,
		},
		popUpTitleView: {
			marginTop: 10,
			height: hpFromPx(isTablet ? 50 : 50),
			alignItems: "center",
			justifyContent: "space-around",
			flexDirection: "row",
			// backgroundColor: "red",
		},
		popUpTitle: {
			fontWeight: "bold",
			fontSize: 20,
			color: theme.colors.textPrimary,
		},
		popUpSubTitle: {
			fontSize: 14,
			color: theme.colors.textSecondary,
			marginBottom: 10,
		},
		hierarchyView: {
			flexDirection: "row",
			gap: 0,

			paddingLeft: 15,
			marginBottom: 10,
			backgroundColor: theme.colors.card2,
		},
		card: {
			borderRadius: 10,
			// alignSelf: "center",
			backgroundColor: "rgba(255, 255, 255, 1)",
			// borderRadius: 10,
			overflow: "hidden",
			width: 120,
			height: hpFromPx(isTablet ? 164 : 90),
			// marginBottom: 16,
			// padding: 10,
			// gap: 30,
			// justifyContent: "center",
			// alignItems: "center",
		},
		card1: {
			borderRadius: 10,
			alignSelf: "center",
			backgroundColor: "rgba(255, 255, 255, 1)",
			borderRadius: 10,
			overflow: "hidden",
			width: wpFromPx(isTablet ? 390 : 390),
			height: hpFromPx(isTablet ? 164 : 160),
			marginBottom: 16,
			padding: 10,
			gap: 30,
			justifyContent: "center",
			alignItems: "center",
		},
		fadeGradient: {
			position: "absolute",
			// top: "40%",
			bottom: 0,
			left: 0,
			right: 0,
			height: "60%",
		}, // Gradient covers bottom 30% of image
	});

	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
			{skeleton ? (
				<SkeletonLoader type={"devicelist"} />
			) : (
				<NetworkErrorScreen
					loading={skeleton}
					error={networkError}
					onRetry={() => getHierarchyLevel()}
					theme={theme}
				>
					<View style={styles.container}>
						<HeaderComponent
							navigation={navigation}
							title={"Device List"}
							menuIcon={KebabMenuIcon}
							menuItems={menuList}
						/>

						{hierarchyLevel.length > 0 && (
							<View
								style={{
									flex: 1,
									paddingHorizontal: isTablet ? TAB_SCREEN_PADDING : wpFromPx(MOBILE_SCREEN_PADDING),
								}}
							>
								{!userState?.shareScreen?.role && (
									<View style={styles.searchOverallView}>
										<SearchIcon color={theme.colors.textSecondary} />
										<TextInput
											{...elementProps("DeviceHierarchyScreen_Input")}
											style={styles.input}
											placeholderTextColor={theme.colors.textSecondary}
											// value={values.deviceName}
											onChangeText={searchDevice}
											placeholder="Search by Device name..."
										/>
									</View>
								)}
								<View style={styles.hierarchySelectView}>
									{childHierarchyList.length === 0 ? (
										<TouchableOpacity
											{...elementProps("DeviceHierarchyScreen_ShowPopup_Button")}
											onPress={handleShowPopup}
											style={styles.chooseHierarchyView}
										>
											<Text style={[styles.chooseHierarchyText, { textAlign: "center" }]}>
												Select {hierarchyLevel[hierarchyStage]} +
											</Text>
										</TouchableOpacity>
									) : (
										<ScrollView
											horizontal
											showsHorizontalScrollIndicator={false}
											contentContainerStyle={{ gap: 10 }}
											scrollToOverflowEnabled
											style={{ flexGrow: 0 }} // ✅ shrinks ScrollView to content width
										>
											{childHierarchyList.length <= hierarchyStage && (
												<TouchableOpacity
													{...elementProps("DeviceHierarchyScreen_ShowPopup_Button")}
													onPress={handleShowPopup}
													style={styles.chooseHierarchyView}
												>
													<Text style={[styles.chooseHierarchyText, { textAlign: "center" }]}>
														Select {hierarchyLevel[hierarchyStage]} +
													</Text>
												</TouchableOpacity>
											)}
											{childHierarchyList.map((item, index) => (
												<TouchableOpacity
													{...elementProps("DeviceHierarchyScreen_Button5")}
													style={[styles.selectedHierarchyItemView, { flexDirection: "row", gap: 10 }]}
													onPress={() => handleRemoveChildNode(index)}
													key={index}
												>
													<Text
														numberOfLines={1}
														style={{ textAlign: "center", color: theme.colors.textSecondary }}
													>
														{item?.name}
													</Text>
													<Text style={{ color: theme.colors.textSecondary }}>✕</Text>
												</TouchableOpacity>
											))}
										</ScrollView>
									)}
								</View>
								{childHierarchyList[hierarchyStage]?.catagory_image && <RenderRoomCard />}
								<FlatList
									data={listOfDevices}
									keyExtractor={(item, index) => index.toString()}
									renderItem={({ item, index }) => (
										<RenderDeviceItem key={index} item={item} index={index} />
									)}
									contentContainerStyle={{
										gap: 2,
										paddingBottom: TAB_BAR_HEIGHT,
									}}
									ListEmptyComponent={
										<View style={{ height: hpFromPx(isTablet ? 700 : 600) }}>
											{!userState?.shareScreen?.role && <StartPairDeviceComp isSearching={isSearching} />}
										</View>
									}
									ListFooterComponent={
										isFetchingMore ? (
											<ActivityIndicator size="small" style={{ marginVertical: 12 }} />
										) : null
									}
									refreshControl={
										<RefreshControl
											refreshing={isRefreshing}
											onRefresh={() => refreshDeviceList(locationId)}
										/>
									}
									onEndReached={handleLoadMore}
									onEndReachedThreshold={0.4}
									showsVerticalScrollIndicator={false}
									style={{ flex: 1, width: "100%" }}
								/>
							</View>
						)}
						{/* {childHierarchyList.length != hierarchyStage && <RenderRoomCard />} */}
						{!skeleton && hierarchyLevel?.length == 0 && (
							<View style={{ flex: 1 }}>
								<NoFloorDataComponent
									// theme={app_theme?.mode}
									handleNavigate={() => console.log("no need to call this function here")}
									NoHierarchyLevel={hierarchyLevel?.length > 0 ? false : true}
								/>
							</View>
						)}
					</View>
				</NetworkErrorScreen>
			)}
		</SafeAreaView>
	);
};

export default DeviceHierarchyScreen;
