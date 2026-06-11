import {
	ActivityIndicator,
	FlatList,
	Modal,
	Platform,
	RefreshControl,
	SafeAreaView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { useSelector } from "react-redux";
import { hpFromPx, wpFromPx } from "../../config/responsiveConvert";
import { useNavigation } from "@react-navigation/native";
import CheckBox from "@react-native-community/checkbox";
import SearchIcon from "../../assets/Svg/SearchIcon";
import { useEffect, useRef, useState } from "react";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import StartPairDeviceComp from "../../components/StartPairDeviceComp";
import { apiService, useTheme, elementProps, KebabMenuIcon, MARGIN, NetworkErrorScreen } from "@packages/shared";
import CautionSVG from "../../assets/Svg/CautionSVG";
import { DropdownField } from "../../components/dropDownComp/drop_down_comp";
import HeaderComponent from "../../components/header_component";
import AddIcon from "../../assets/Svg/AddIcon";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { MOBILE_SCREEN_PADDING, TAB_SCREEN_PADDING } from "../../utils/Utils";
import ButtonComponent from "../../components/btn_Component";

const Unlinked_Device = (props) => {
	const { theme } = useTheme();
	const searchTimeout = useRef(null);
	const linkedDevices = props?.route?.params?.allDevices || false;
	const navigation = useNavigation();
	const userState = useSelector((state) => state.user_state);
	const [deviceList, setDeviceList] = useState([]);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	// const [selectedDevice, setSelectedDevice] = useState([]);
	// Change selectedDevice from array-of-objects to a Map keyed by device_id
	const [selectedDeviceMap, setSelectedDeviceMap] = useState({}); // { device_id: deviceObject }
	const selectedDevice = Object.values(selectedDeviceMap);
	const [openDropdown, setOpenDropdown] = useState(null);
	const [showModal, setShowModal] = useState(false);
	const [refresh, setRefresh] = useState(false);
	const [page, setPage] = useState(1);
	const [limit] = useState(10);
	const [loading, setLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [pageLoader, setPageLoader] = useState(true);
	const [noDevice, setNoDevice] = useState(false);
	const [networkError, setNetworkError] = useState(null);
	const [unlink, setUnlink] = useState(false);
	const [hierarchyLevel, setHierarchyLevel] = useState([]);
	const [step, setStep] = useState(0);
	const [hierarchy, setHierarchy] = useState({
		firstHierarchy: [],
		secondHierarchy: [],
		thirdHierarchy: [],
		fourthHierarchy: [],
	});
	const [selectedValue, setSelectedValue] = useState({
		firstValue: "",
		secondValue: "",
		thirdValue: "",
		fourthValue: "",
	});

	const styles = StyleSheet.create({
		container: {
			flex: 1,
		},
		headerView: {
			height: hpFromPx(isTablet ? 100 : 100),
			alignSelf: "center",
			justifyContent: "space-around",
			alignItems: "center",
			flexDirection: "row",
		},
		IconView: {
			height: "40%",
			width: "12%",
			justifyContent: "center",
			alignItems: "center",
		},
		TitleView: {
			height: "40%",
			width: "70%",
			justifyContent: "center",
			alignItems: "center",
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
		},
		dataView: {
			flex: 1,
			gap: 10,
		},
		cardView: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			width: "100%",
			// height: 74,
			borderRadius: BORDER_RADIUS.md,
			paddingVertical: hpFromPx(isTablet ? 24 : 19),
			paddingHorizontal: wpFromPx(16),
			alignSelf: "center",
			backgroundColor: theme.colors.secondary,
			marginBottom: 6,
		},
		deviceNameView: {
			marginLeft: 10,
			color: theme.colors.textPrimary,
			fontSize: 16,
		},
		switchCountName: {
			marginLeft: 10,
			marginTop: 4,
			color: theme.colors.textSecondary,
			fontSize: 14,
		},
		buttonView: {
			borderRadius: 10,
			marginBottom: 10,
			alignSelf: "center",
			alignItems: "center",
			justifyContent: "center",
			height: hpFromPx(isTablet ? 70 : 70),
			width: "90%",
			backgroundColor: "rgba(201, 163, 95, 1)",
		},
		ModalTitleView: {
			marginTop: 10,
			height: 40,
			alignSelf: "center",
			width: "90%",
		},
		ModalSubTitleView: {
			height: 30,
			alignSelf: "center",
			width: "90%",
			marginTop: -15,
		},
		footer: {
			borderTopWidth: 1.5,
			borderColor: theme.colors.divider1,
			marginBottom: 15,
			alignItems: "flex-end",
			justifyContent: "space-around",
			alignSelf: "center",
			width: "100%",
			flexDirection: "row",
			height: hpFromPx(isTablet ? 50 : 60),
		},
		outlineBtn: {
			backgroundColor: "transparent",
			borderRadius: 20,
			height: 40,
			width: "40%",
			justifyContent: "center",
			alignItems: "center",
			borderWidth: 1,
			borderColor: theme.colors.border,
		},
		outlineText: {
			color: theme.colors.textSecondary,
			fontWeight: "600",
		},
		primaryBtn: {
			height: 40,
			borderRadius: 20,
			backgroundColor: "#C9A36A",
			width: "40%",
			justifyContent: "center",
			alignItems: "center",
		},
		primaryText: {
			color: "#FFF",
			fontWeight: "600",
		},
	});

	const getListOfDeviceAPI = async (location_id = null) => {
		setNetworkError(null);
		const payload = {
			method: "get",
			url: `v3/devices/list-of-device?location_id=${location_id}&shared_user_id=${
				userState?.shareScreen?.isSharedScreen ? userState?.shareScreen?.user_id : null
			}&is_recursive=${true}`,
			data: "",
		};
		let response;
		try {
			response = await apiService(payload);
		} catch (err) {
			setNetworkError(err instanceof Error ? err : new Error("Network error"));
			setPageLoader(false);
			return;
		}
		if (!response) {
			setNetworkError(new Error("Network error"));
			setPageLoader(false);
			return;
		}
		if (response?.status >= 200 && response?.status <= 299) {
			const deviceList = response.data.data;
			const device = deviceList.flatMap((item) => item.devices);
			setDeviceList(device);
			// setAllDevicesList(device);
			// console.error(deviceList, "deviceList");
			// setlistOfDevices(deviceList);
			// setSkeleton(false);
		} else {
			// setSkeleton(false);
		}
		setPageLoader(false);
	};

	const handleSelectDevice = (device) => {
		const id = linkedDevices ? device.device_Id : device.device_id;
		setSelectedDeviceMap((prev) => {
			const updated = { ...prev };
			if (updated[id]) {
				delete updated[id];
			} else {
				updated[id] = device;
			}
			return updated;
		});
	};

	// const handleSelectDevice = (device) => {
	// 	setSelectedDevice((prev) => {
	// 		if (prev.includes(device)) {
	// 			return prev.filter((d) => d !== device);
	// 		} else {
	// 			return [...prev, device];
	// 		}
	// 	});
	// };

	const handleSelectAll = () => {
		const allSelected = deviceList.every(
			(d) => selectedDeviceMap[linkedDevices ? d.device_Id : d.device_id],
		);
		if (allSelected) {
			// Deselect only current page items
			setSelectedDeviceMap((prev) => {
				const updated = { ...prev };
				deviceList.forEach((d) => {
					delete updated[linkedDevices ? d.device_Id : d.device_id];
				});
				return updated;
			});
		} else {
			setSelectedDeviceMap((prev) => {
				const updated = { ...prev };
				deviceList.forEach((d) => {
					updated[linkedDevices ? d.device_Id : d.device_id] = d;
				});
				return updated;
			});
		}
	};

	// const handleSelectAll = () => {
	// 	if (selectedDevice.length === deviceList.length) {
	// 		setSelectedDevice([]);
	// 	} else {
	// 		setSelectedDevice([...deviceList]);
	// 	}
	// };

	const searchUnlinkedDevices = async (text, pageNumber = 1) => {
		if (loading) return;
		// setSelectedDevice([]);
		setLoading(true);
		const payload = {
			method: "get",
			url: `v3/devices/unlinked-devices/search?name=${text}&page=${pageNumber}&limit=${10}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const newDevices = response?.data?.data?.devices || [];
			if (!newDevices?.length) {
				toastShow("No device found");
			}
			setDeviceList(newDevices);
			setHasMore(false);
		}
		setLoading(false);
	};

	const searchDevice = (text) => {
		setPage(1);
		setHasMore(true);
		clearTimeout(searchTimeout.current);
		searchTimeout.current = setTimeout(() => {
			if (text.trim().length === 0) {
				// setSelectedDevice([]);
				getAllUnlinkedDeviceList(1, true);
			} else {
				searchUnlinkedDevices(text, 1);
			}
		}, 400);
	};

	const getAllUnlinkedDeviceList = async (pageNumber = 1, fetAllList = false) => {
		setRefresh(false);
		if (!fetAllList) {
			if (loading || !hasMore) return;
		}
		setLoading(true);
		if (pageNumber === 1) setNetworkError(null);
		const payload = {
			method: "get",
			url: `v3/devices/unlinked-devices?page=${pageNumber}&limit=${limit}`,
			data: "",
		};
		let response;
		try {
			response = await apiService(payload);
		} catch (err) {
			// Only the initial page surfaces the retry screen; pagination fails silently.
			if (pageNumber === 1) {
				setNetworkError(err instanceof Error ? err : new Error("Network error"));
			}
			setLoading(false);
			setPageLoader(false);
			return;
		}
		if (!response) {
			if (pageNumber === 1) setNetworkError(new Error("Network error"));
			setLoading(false);
			setPageLoader(false);
			return;
		}
		if (response?.status >= 200 && response?.status <= 299) {
			const newDevices = response?.data?.data?.devices || [];
			if (pageNumber === 1) {
				setDeviceList(newDevices);
				newDevices.length == 0 && setNoDevice(true);
			} else {
				setDeviceList((prev) => [...prev, ...newDevices]);
			}
			if (newDevices?.length < limit) {
				setHasMore(false);
			}
			setLoading(false);
		}
		setPageLoader(false);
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
			getChildData();
		} else {
			setPageLoader(false);
		}
	};

	const runInitialFetch = () => {
		setNetworkError(null);
		setNoDevice(false);
		setPageLoader(true);
		if (linkedDevices) {
			getListOfDeviceAPI();
		} else {
			setHasMore(true);
			getAllUnlinkedDeviceList(1);
		}
	};

	useEffect(() => {
		runInitialFetch();
	}, []);

	const loadMore = () => {
		if (!loading && hasMore) {
			const nextPage = page + 1;
			setPage(nextPage);
			getAllUnlinkedDeviceList(nextPage);
		}
	};

	const refreshControl = () => {
		setLoading(false);
		setHasMore(true);
		getAllUnlinkedDeviceList(1);
	};

	const getChildData = async (hierarchyId = null, hierarchyStep = 0) => {
		const payload = {
			method: "get",
			url: `v3/locations/child-locations?parent_location_id=${hierarchyId}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const hierarchyData = response.data.data;
			if (hierarchyData.length > 0) {
				switch (hierarchyStep) {
					case 0:
						setHierarchy({
							firstHierarchy: hierarchyData,
							secondHierarchy: [],
							thirdHierarchy: [],
							fourthHierarchy: [],
						});
						setShowModal(true);
						break;
					case 1:
						setHierarchy({ ...hierarchy, secondHierarchy: hierarchyData });
						break;
					case 2:
						setHierarchy({ ...hierarchy, thirdHierarchy: hierarchyData });
						break;
					case 3:
						setHierarchy({ ...hierarchy, fourthHierarchy: hierarchyData });
						break;
					default:
						break;
				}
			} else {
				toastShow("before assign to specific location please create hierarchy");
			}
		}
		setPageLoader(false);
	};

	// const assignToHierarchy = async () => {
	// 	const locationId = Object.values(selectedValue)
	// 		.reverse()
	// 		.find((value) => value);
	// 	const deviceId = selectedDevice.map((item) =>
	// 		linkedDevices ? item.device_Id : item.device_id,
	// 	);
	// 	const payload = {
	// 		method: "post",
	// 		url: linkedDevices ? "v3/devices/relocate-device" : "v3/devices/link-device",
	// 		data: linkedDevices
	// 			? { new_location_id: locationId, device_ids: deviceId }
	// 			: { location_id: locationId, device_ids: deviceId },
	// 	};
	// 	const response = await apiService(payload);
	// 	if (response?.status >= 200 && response?.status <= 299) {
	// 		if (linkedDevices) {
	// 			toastShow("Device relocated successfully!");
	// 			setUnlink(false);
	// 			navigation.goBack();
	// 		} else {
	// 			setShowModal(false);
	// 			setLoading(false);
	// 			setHasMore(true);
	// 			getAllUnlinkedDeviceList(1, true);
	// 			toastShow("Device linked successfully!");
	// 		}
	// 	}
	// };
	const assignToHierarchy = async () => {
		const locationId = Object.values(selectedValue)
			.reverse()
			.find((value) => value);
		const deviceId = selectedDevice.map((item) =>
			linkedDevices ? item.device_Id : item.device_id,
		);
		const payload = {
			method: "post",
			url: linkedDevices ? "v3/devices/relocate-device" : "v3/devices/link-device",
			data: linkedDevices
				? { new_location_id: locationId, device_ids: deviceId }
				: { location_id: locationId, device_ids: deviceId },
		};

		try {
			const response = await apiService(payload);
			if (response?.status >= 200 && response?.status <= 299) {
				if (linkedDevices) {
					toastShow("Device relocated successfully!");
					setUnlink(false);
					navigation.goBack();
				} else {
					setShowModal(false);
					setLoading(false);
					setHasMore(true);
					setSelectedDeviceMap([]);
					getAllUnlinkedDeviceList(1, true);
					toastShow("Device linked successfully!");
				}
			} else {
				toastShow("Something went wrong. Please try again."); // ← added
			}
		} catch (error) {
			toastShow("Something went wrong. Please try again.");
		} finally {
			setLoading(false);
			setShowModal(false);
		}
	};
	const handleUnlinkedDeviceAPI = async () => {
		const deviceData = selectedDevice.map((item) => ({
			device_id: item?.device_Id,
			location_id: item?.location_id,
		}));
		const filteredDevice = deviceList.filter(
			(item) => !selectedDevice.some((i) => i.device_Id === item.device_Id),
		);
		const payload = {
			method: "post",
			url: "v3/devices/unlink-device",
			data: { devices: deviceData },
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			setDeviceList(filteredDevice);
			setSelectedDeviceMap([]);
			setUnlink(false);
			navigation.goBack();
		}
	};

	if (pageLoader) {
		console.log("text");
	}

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<HeaderComponent
				navigation={navigation}
				title={linkedDevices ? "Manage Devices" : "Unlinked Devices"}
				menuIcon={KebabMenuIcon}
				menuItems={[]}
			/>
			<View
				style={{
					flex: 1,
					paddingHorizontal: isTablet
						? wpFromPx(TAB_SCREEN_PADDING)
						: wpFromPx(MOBILE_SCREEN_PADDING),
				}}
			>
				{networkError ? (
					<NetworkErrorScreen
						loading={false}
						error={networkError}
						onRetry={runInitialFetch}
						theme={theme}
						style={{ flex: 1 }}
					/>
				) : (
					<>
				{!noDevice && !pageLoader && !linkedDevices && (
					<View style={styles.searchOverallView}>
						<SearchIcon />
						<TextInput
							{...elementProps("UnlinkedDevice_SearchDevices_Input")}
							placeholderTextColor={theme.colors.textSecondary}
							style={styles.input}
							onChangeText={searchDevice}
							placeholder="Search devices..."
						/>
					</View>
				)}

				{deviceList?.length > 0 && (
					<View style={{ flex: 1 }}>
						<View style={styles.dataView}>
							<View
								style={{
									flexDirection: "row",
									alignSelf: "center",
									justifyContent: "space-between",
									width: "100%",
									marginTop: 7,
								}}
							>
								<TouchableOpacity onPress={handleSelectAll}>
									<Text style={{ color: "rgba(212, 165, 116, 1)" }}>
										{selectedDevice.length === deviceList.length ? "Unselect All" : "Select All"}
									</Text>
								</TouchableOpacity>
								{selectedDevice.length > 0 && (
									<Text style={{ color: theme.colors.textSecondary }}>
										Selected {selectedDevice.length}
									</Text>
								)}
							</View>
							<FlatList
								data={deviceList}
								keyExtractor={(item, index) => index.toString()}
								renderItem={({ item }) => {
									const isChecked =
										!!selectedDeviceMap[linkedDevices ? item.device_Id : item.device_id];

									// const isChecked = selectedDevice.includes(item);
									return (
										<TouchableOpacity
											{...elementProps("UnlinkedDevice_Button2")}
											onPress={() => handleSelectDevice(item)}
											style={styles.cardView}
										>
											<View>
												<Text style={styles.deviceNameView}>
													{linkedDevices ? item.name : item.nick_name}
												</Text>
												<Text style={styles.switchCountName}>
													{item?.switches?.length} {item?.switches?.length > 1 ? "Switches" : "Switch"}
												</Text>
											</View>
											<View style={{ marginRight: 10 }}>
												<CheckBox
													value={isChecked}
													tintColors={{
														// Android
														true: theme.colors.primaryBrand,
														false: "rgba(203, 206, 212, 1)",
													}}
													onValueChange={
														Platform.OS === "android" ? () => handleSelectDevice(item) : undefined
													}
													onCheckColor="rgba(255, 255, 255, 1)"
													onFillColor={theme.colors.primaryBrand}
													onTintColor={theme.colors.primaryBrand}
													tintColor="rgba(203, 206, 212, 1)"
												/>
											</View>
										</TouchableOpacity>
									);
								}}
								onEndReached={!linkedDevices ? loadMore : null}
								onEndReachedThreshold={!linkedDevices ? 0.5 : null}
								ListFooterComponent={
									!linkedDevices && loading ? (
										<ActivityIndicator
											{...elementProps("DeviceListFooter_Loader")}
											style={{ marginVertical: 16 }}
										/>
									) : null
								}
								refreshControl={
									!linkedDevices ? (
										<RefreshControl onRefresh={refreshControl} refreshing={refresh} />
									) : undefined
								}
							/>
						</View>

						<View style={{ gap: 12, marginBottom: 12 }}>
							<ButtonComponent
								{...elementProps("UnlinkedDevice_Button3")}
								disabled={selectedDevice.length == 0}
								buttonName={linkedDevices ? "Relocate device" : "Assign"}
								onPress={() => {
									setStep(0);
									setSelectedValue({
										firstValue: "",
										secondValue: "",
										thirdValue: "",
										fourthValue: "",
									});
									getHierarchyLevel();
								}}
								loader={false}
							/>

							{linkedDevices ? (
								<ButtonComponent
									{...elementProps("UnlinkedDevice_Button4")}
									disabled={selectedDevice.length == 0}
									buttonName={"Unlink device"}
									onPress={() => setUnlink(true)}
									loader={false}
									backgroundColor={"transparent"}
									color={theme.colors.primaryBrand}
									borderWidth={1}
									borderColor={theme.colors.primaryBrand}
								/>
							) : (
								<ButtonComponent
									{...elementProps("UnlinkedDevice_AddNewDevice_Button")}
									buttonName={"Add Device"}
									onPress={() => navigation.navigate("AddNewDevice")}
									loader={false}
									backgroundColor={"transparent"}
									color={theme.colors.primaryBrand}
									borderWidth={1}
									borderColor={theme.colors.primaryBrand}
									icon={<AddIcon width={16} height={16} color={theme.colors.primaryBrand} />}
								/>
							)}
						</View>
					</View>
				)}

				{noDevice && (
					<View style={{ height: hpFromPx(isTablet ? 800 : 700) }}>
						<StartPairDeviceComp />
					</View>
				)}
					</>
				)}
			</View>

			{/* Assign Device Modal */}
			<Modal
				animationType="fade"
				transparent={true}
				visible={showModal}
				onRequestClose={() => {
					setShowModal(false);
					setOpenDropdown(null);
				}}
			>
				<View
					style={{
						flex: 1,
						justifyContent: "center",
						alignItems: "center",
						backgroundColor: "rgba(0,0,0,0.3)",
					}}
				>
					<View
						style={{
							backgroundColor: theme.colors.secondary,
							borderRadius: 20,
							width: "85%",
							maxHeight: "68%",
							justifyContent: "space-around",
							gap: 10,
						}}
					>
						<View style={styles.ModalTitleView}>
							<Text
								style={{
									color: theme.colors.textPrimary,
									fontSize: 18,
									fontWeight: 600,
								}}
							>
								{linkedDevices ? "Relocate device" : "Assign device"}
							</Text>
						</View>
						<View style={styles.ModalSubTitleView}>
							<Text style={{ color: theme.colors.textSecondary }}>Select a target hierarchy </Text>
						</View>

						{/* First Picker */}
						<DropdownField
							pageName={"UnlinkedDevice"}
							label={hierarchyLevel[0]}
							isOpen={openDropdown === hierarchyLevel[0]}
							onOpen={setOpenDropdown}
							enabled={true}
							selectedValue={selectedValue?.firstValue}
							placeholder={`Select ${hierarchyLevel[0]}`}
							items={hierarchy?.firstHierarchy}
							onValueChange={(value) => {
								setSelectedValue({
									firstValue: value,
									secondValue: "",
									thirdValue: "",
									fourthValue: "",
								});
								if (hierarchyLevel.length > 1 && value !== "") getChildData(value, 1);
								setStep(1);
							}}
						/>

						{/* Second Picker */}
						{hierarchyLevel.length > 1 && (
							<DropdownField
								pageName={"UnlinkedDevice"}
								label={hierarchyLevel[1]}
								isOpen={openDropdown === hierarchyLevel[1]}
								onOpen={setOpenDropdown}
								enabled={step >= 1}
								selectedValue={selectedValue?.secondValue}
								placeholder={`Select ${hierarchyLevel[1]}`}
								items={hierarchy?.secondHierarchy}
								onValueChange={(value) => {
									setSelectedValue({
										...selectedValue,
										secondValue: value,
										thirdValue: "",
										fourthValue: "",
									});
									if (hierarchyLevel.length > 2 && value !== "") getChildData(value, 2);
									setStep(2);
								}}
							/>
						)}

						{/* Third Picker */}
						{hierarchyLevel.length > 2 && (
							<DropdownField
								pageName={"UnlinkedDevice"}
								label={hierarchyLevel[2]}
								isOpen={openDropdown === hierarchyLevel[2]}
								onOpen={setOpenDropdown}
								enabled={step >= 2}
								selectedValue={selectedValue?.thirdValue}
								placeholder={`Select ${hierarchyLevel[2]}`}
								items={hierarchy?.thirdHierarchy}
								onValueChange={(value) => {
									setSelectedValue({ ...selectedValue, thirdValue: value, fourthValue: "" });
									if (hierarchyLevel.length > 3 && value !== "") getChildData(value, 3);
									setStep(3);
								}}
							/>
						)}

						{/* Fourth Picker */}
						{hierarchyLevel.length > 3 && (
							<DropdownField
								pageName={"UnlinkedDevice"}
								label={hierarchyLevel[3]}
								isOpen={openDropdown === hierarchyLevel[3]}
								onOpen={setOpenDropdown}
								enabled={step >= 3}
								selectedValue={selectedValue?.fourthValue}
								placeholder={`Select ${hierarchyLevel[3]}`}
								items={hierarchy?.fourthHierarchy}
								onValueChange={(value) => {
									setSelectedValue({ ...selectedValue, fourthValue: value });
								}}
							/>
						)}

						<View style={styles.footer}>
							<TouchableOpacity
								{...elementProps("UnlinkedDevice_Button6")}
								onPress={() => setShowModal(false)}
								style={styles.outlineBtn}
							>
								<Text style={styles.outlineText}>Cancel</Text>
							</TouchableOpacity>
							<TouchableOpacity
								{...elementProps("UnlinkedDevice_Button7")}
								onPress={() => assignToHierarchy()}
								disabled={!selectedValue?.firstValue}
								style={[styles.primaryBtn, { opacity: selectedValue?.firstValue ? 1 : 0.5 }]}
							>
								<Text style={styles.primaryText}>Confirm</Text>
							</TouchableOpacity>
						</View>
					</View>
				</View>
			</Modal>

			{/* Unlink Device Modal */}
			<Modal
				animationType="fade"
				transparent={true}
				visible={unlink}
				onRequestClose={() => setUnlink(false)}
			>
				<View
					style={{
						flex: 1,
						justifyContent: "center",
						alignItems: "center",
						backgroundColor: "rgba(0,0,0,0.3)",
					}}
				>
					<View
						style={{
							backgroundColor: theme.colors.secondary,
							borderRadius: 20,
							alignItems: "center",
							width: "85%",
							height: "50%",
							justifyContent: "space-around",
						}}
					>
						<CautionSVG />
						<Text style={{ color: theme.colors.textPrimary, fontSize: 20 }}>Unlink Device?</Text>
						<Text
							style={{
								color: theme.colors.textSecondary,
								fontSize: 13,
								textAlign: "center",
								width: "80%",
							}}
						>
							Unlinking this device will remove all configured settings and saved data. Any setup or
							configuration you have done will be lost permanently. Are you sure you want to continue?
						</Text>
						<TouchableOpacity
							{...elementProps("UnlinkedDevice_Button8")}
							onPress={() => handleUnlinkedDeviceAPI()}
							style={{
								width: "85%",
								height: "12%",
								backgroundColor: theme.colors.red,
								borderRadius: BORDER_RADIUS.md,
								justifyContent: "center",
							}}
						>
							<Text style={{ textAlign: "center", color: "rgba(255, 255, 255, 1)", fontSize: 15 }}>
								Confirm
							</Text>
						</TouchableOpacity>
						<TouchableOpacity
							{...elementProps("UnlinkedDevice_Button9")}
							onPress={() => setUnlink(false)}
							style={{
								width: "85%",
								height: "12%",
								backgroundColor: "transparent",
								borderWidth: 1,
								borderRadius: BORDER_RADIUS.md,
								borderColor: theme.colors.textSecondary,
								justifyContent: "center",
								marginTop: -10,
								marginBottom: 10,
							}}
						>
							<Text style={{ textAlign: "center", color: theme.colors.textSecondary, fontSize: 15 }}>
								Cancel
							</Text>
						</TouchableOpacity>
					</View>
				</View>
			</Modal>
		</SafeAreaView>
	);
};

export default Unlinked_Device;
