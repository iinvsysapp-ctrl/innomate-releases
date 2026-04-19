import {
	ActivityIndicator,
	FlatList,
	Modal,
	Platform,
	RefreshControl,
	SafeAreaView,
	ScrollView,
	StyleSheet,
	Text,
	TextInput,
	TouchableOpacity,
	View,
} from "react-native";
import { useSelector } from "react-redux";
import { hpFromPx } from "../../config/responsiveConvert";
import BackIcon from "../../assets/Svg/BackIcon";
import { useNavigation } from "@react-navigation/native";
import CheckBox from "@react-native-community/checkbox";
import SearchIcon from "../../assets/Svg/SearchIcon";
import { useEffect, useState } from "react";
import { Picker } from "@react-native-picker/picker";
import { elementProps } from "../../helper/elementid";
import { toastShow } from "../../Application_Configuration_Modules/screenComponents/All_toast";
import StartPairDeviceComp from "../../components/StartPairDeviceComp";
import { apiService, useTheme } from "@packages/shared";
import CautionSVG from "../../assets/Svg/CautionSVG";

// ─── iOS-safe Dropdown Component ─────────────────────────────────────────────
const DropdownField = ({
	label,
	enabled,
	selectedValue,
	onValueChange,
	items,
	placeholder,
	theme,
	styles,
}) => {
	const [showIOSPicker, setShowIOSPicker] = useState(false);
	const selectedLabel = items?.find((i) => i._id === selectedValue)?.name || placeholder;

	if (Platform.OS === "android") {
		return (
			<View style={styles.ModalDropDownView}>
				<Text style={styles.ModalHierarchyTitle}>{label}</Text>
				<Picker
					enabled={enabled}
					style={styles.DropDownSelectValue}
					mode="dropdown"
					onValueChange={onValueChange}
					selectedValue={selectedValue}
					dropdownIconColor={theme.colors.text}
				>
					<Picker.Item
						label={placeholder}
						value=""
						style={{ fontSize: 13 }}
						enabled={false}
						color="gray"
					/>
					{items?.map((item, index) => (
						<Picker.Item key={index} label={item.name} value={item._id} style={{ fontSize: 13 }} />
					))}
				</Picker>
			</View>
		);
	}

	// iOS
	return (
		<View style={styles.ModalDropDownView}>
			<Text style={styles.ModalHierarchyTitle}>{label}</Text>
			<TouchableOpacity
				disabled={!enabled}
				onPress={() => setShowIOSPicker(true)}
				style={[styles.iosPickerTouchable, { opacity: enabled ? 1 : 0.4 }]}
			>
				<Text
					style={[
						styles.iosPickerTouchableText,
						{ color: selectedValue ? theme.colors.textPrimary : theme.colors.textSecondary },
					]}
				>
					{selectedLabel}
				</Text>
				<Text style={{ color: theme.colors.textSecondary, marginRight: 10 }}>▾</Text>
			</TouchableOpacity>

			<Modal
				visible={showIOSPicker}
				transparent
				animationType="slide"
				onRequestClose={() => setShowIOSPicker(false)}
			>
				<TouchableOpacity
					style={styles.iosPickerOverlay}
					activeOpacity={1}
					onPress={() => setShowIOSPicker(false)}
				/>
				<View style={[styles.iosPickerContainer, { backgroundColor: theme.colors.secondary }]}>
					<View style={[styles.iosPickerHeader, { borderColor: theme.colors.divider1 }]}>
						<Text style={[styles.iosPickerLabel, { color: theme.colors.textPrimary }]}>{label}</Text>
						<TouchableOpacity onPress={() => setShowIOSPicker(false)}>
							<Text style={styles.iosPickerDone}>Done</Text>
						</TouchableOpacity>
					</View>
					<Picker
						selectedValue={selectedValue || ""}
						onValueChange={(value) => {
							if (value !== "") {
								onValueChange(value);
							}
							setShowIOSPicker(false);
						}}
						style={{ backgroundColor: theme.colors.secondary }}
						itemStyle={{ color: theme.colors.textPrimary }}
					>
						<Picker.Item label={placeholder} value="" color="gray" />
						{items?.map((item, index) => (
							<Picker.Item
								key={index}
								label={item.name}
								value={item._id}
								color={theme.colors.textPrimary}
							/>
						))}
					</Picker>
				</View>
			</Modal>
		</View>
	);
};
// ─────────────────────────────────────────────────────────────────────────────

const Unlinked_Device = (props) => {
	const { theme } = useTheme();
	const linkedDevices = props?.route?.params?.allDevices || false;
	const navigation = useNavigation();
	const [deviceList, setDeviceList] = useState([]);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const [selectedDevice, setSelectedDevice] = useState([]);
	const [showModal, setShowModal] = useState(false);
	const [refresh, setRefresh] = useState(false);
	const [page, setPage] = useState(1);
	const [limit] = useState(10);
	const [loading, setLoading] = useState(false);
	const [hasMore, setHasMore] = useState(true);
	const [pageLoader, setPageLoader] = useState(true);
	const [noDevice, setNoDevice] = useState(false);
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
			marginTop: 5,
			height: hpFromPx(isTablet ? 50 : 50),
			width: "90%",
			alignSelf: "center",
			backgroundColor: theme.colors.secondary,
			borderRadius: 10,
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
			elevation: 3,
			shadowColor: "#000",
			shadowOffset: { width: 0, height: 2 },
			shadowOpacity: 0.15,
			shadowRadius: 4,
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			height: 100,
			width: "90%",
			borderRadius: 10,
			alignSelf: "center",
			backgroundColor: theme.colors.secondary,
			marginBottom: 10,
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
		},
		ModalDropDownView: {
			alignSelf: "center",
			width: "90%",
			justifyContent: "space-between",
			minHeight: 70,
			marginBottom: 4,
		},
		ModalHierarchyTitle: {
			color: theme.colors.textPrimary,
			marginBottom: 4,
		},
		DropDownSelectValue: {
			color: theme.colors.textSecondary,
			backgroundColor: theme.colors.card2,
		},
		// iOS picker styles
		iosPickerTouchable: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			height: 44,
			borderRadius: 8,
			borderWidth: 1,
			borderColor: theme.colors.border,
			backgroundColor: theme.colors.card2,
		},
		iosPickerTouchableText: {
			marginLeft: 12,
			fontSize: 13,
			flex: 1,
		},
		iosPickerOverlay: {
			flex: 1,
			backgroundColor: "rgba(0,0,0,0.3)",
		},
		iosPickerContainer: {
			borderTopLeftRadius: 16,
			borderTopRightRadius: 16,
			paddingBottom: 20,
		},
		iosPickerHeader: {
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			padding: 16,
			borderBottomWidth: 1,
		},
		iosPickerLabel: {
			fontSize: 16,
			fontWeight: "600",
		},
		iosPickerDone: {
			fontSize: 16,
			color: "#C9A36A",
			fontWeight: "600",
		},
		footer: {
			borderTopWidth: 1.5,
			borderColor: theme.colors.divider1,
			marginBottom: 10,
			alignItems: "flex-end",
			justifyContent: "space-around",
			alignSelf: "center",
			width: "100%",
			flexDirection: "row",
			height: hpFromPx(isTablet ? 50 : 60),
		},
		outlineBtn: {
			backgroundColor: "transparent",
			borderRadius: 10,
			height: "80%",
			width: "40%",
			justifyContent: "center",
			alignItems: "center",
			borderWidth: 1,
			borderColor: theme.colors.border,
		},
		outlineText: {
			color: theme.colors.textPrimary,
			fontWeight: "600",
		},
		primaryBtn: {
			height: "80%",
			borderRadius: 10,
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

	const handleSelectDevice = (device) => {
		setSelectedDevice((prev) => {
			if (prev.includes(device)) {
				return prev.filter((d) => d !== device);
			} else {
				return [...prev, device];
			}
		});
	};

	const handleSelectAll = () => {
		if (selectedDevice.length === deviceList.length) {
			setSelectedDevice([]);
		} else {
			setSelectedDevice([...deviceList]);
		}
	};

	const searchUnlinkedDevices = async (text, pageNumber = 1) => {
		if (loading) return;
		setLoading(true);
		const payload = {
			method: "get",
			url: `v3/devices/unlinked-devices/search?name=${text}&page=${pageNumber}&limit=${10}`,
			data: "",
		};
		const response = await apiService(payload);
		if (response?.status >= 200 && response?.status <= 299) {
			const newDevices = response?.data?.data?.devices || [];
			setDeviceList(newDevices);
			setHasMore(false);
		}
		setLoading(false);
	};

	const searchDevice = (text) => {
		setPage(1);
		setHasMore(true);
		if (text.trim().length === 0) {
			getAllUnlinkedDeviceList(1, true);
		} else {
			searchUnlinkedDevices(text, 1);
		}
	};

	const getAllUnlinkedDeviceList = async (pageNumber = 1, fetAllList = false) => {
		setRefresh(false);
		if (!fetAllList) {
			if (loading || !hasMore) return;
		}
		setLoading(true);
		const payload = {
			method: "get",
			url: `v3/devices/unlinked-devices?page=${pageNumber}&limit=${limit}`,
			data: "",
		};
		const response = await apiService(payload);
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

	useEffect(() => {
		if (linkedDevices) {
			setDeviceList(linkedDevices);
		} else {
			getAllUnlinkedDeviceList(1);
		}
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
			setSelectedDevice([]);
			setUnlink(false);
			navigation.goBack();
		}
	};

	if (pageLoader) {
		console.log("text");
	}

	return (
		<SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
			<View style={styles.headerView}>
				<TouchableOpacity onPress={() => navigation.pop()} style={styles.IconView}>
					<BackIcon />
				</TouchableOpacity>
				<View style={styles.TitleView}>
					<Text
						style={{
							color: theme.colors.textPrimary,
							width: "100%",
							textAlign: "center",
							fontSize: 23,
						}}
					>
						Manage Devices
					</Text>
				</View>
				<View style={styles.IconView}></View>
			</View>

			{!noDevice && !pageLoader && !linkedDevices && (
				<View style={styles.searchOverallView}>
					<SearchIcon />
					<TextInput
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
								width: "90%",
								marginTop: 7,
							}}
						>
							<Text onPress={handleSelectAll} style={{ color: "rgba(212, 165, 116, 1)" }}>
								{selectedDevice.length === deviceList.length ? "Unselect All" : "Select All"}
							</Text>
							<Text style={{ color: theme.colors.textSecondary }}>
								{selectedDevice.length > 0 ? `Selected ${selectedDevice.length}` : ""}
							</Text>
						</View>
						<FlatList
							data={deviceList}
							keyExtractor={(item, index) => index.toString()}
							renderItem={({ item }) => {
								const isChecked = selectedDevice.includes(item);
								return (
									<TouchableOpacity onPress={() => handleSelectDevice(item)} style={styles.cardView}>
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

					<TouchableOpacity
						disabled={selectedDevice.length == 0}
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
						style={[styles.buttonView, { opacity: selectedDevice.length == 0 ? 0.5 : 1 }]}
					>
						<Text
							style={{
								width: "100%",
								textAlign: "center",
								fontSize: 15,
								color: "rgba(255, 255, 255, 1)",
							}}
						>
							{linkedDevices ? "Relocate device" : "Assign"}
						</Text>
					</TouchableOpacity>

					{linkedDevices && (
						<TouchableOpacity
							disabled={selectedDevice.length == 0}
							onPress={() => setUnlink(true)}
							style={[
								styles.buttonView,
								{
									opacity: selectedDevice.length == 0 ? 0.5 : 1,
									backgroundColor: "transparent",
									borderWidth: 1,
									borderColor: "rgba(201, 163, 95, 1)",
								},
							]}
						>
							<Text
								style={{
									width: "100%",
									textAlign: "center",
									fontSize: 15,
									color: "rgba(201, 163, 95, 1)",
								}}
							>
								{"Unlink device"}
							</Text>
						</TouchableOpacity>
					)}
				</View>
			)}

			{noDevice && (
				<View style={{ height: hpFromPx(isTablet ? 800 : 700) }}>
					<StartPairDeviceComp />
				</View>
			)}

			{/* Assign Device Modal */}
			<Modal
				animationType="fade"
				transparent={true}
				visible={showModal}
				onRequestClose={() => setShowModal(false)}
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
							<Text style={{ color: theme.colors.textPrimary, fontSize: 20 }}>
								{linkedDevices ? "Relocate device" : "Assign device"}
							</Text>
						</View>
						<View style={styles.ModalSubTitleView}>
							<Text style={{ color: theme.colors.textSecondary }}>Select a target hierarchy </Text>
						</View>

						{/* First Picker */}
						<DropdownField
							label={hierarchyLevel[0]}
							enabled={true}
							selectedValue={selectedValue?.firstValue}
							placeholder={`Select ${hierarchyLevel[0]}`}
							items={hierarchy?.firstHierarchy}
							theme={theme}
							styles={styles}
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
								label={hierarchyLevel[1]}
								enabled={step >= 1}
								selectedValue={selectedValue?.secondValue}
								placeholder={`Select ${hierarchyLevel[1]}`}
								items={hierarchy?.secondHierarchy}
								theme={theme}
								styles={styles}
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
								label={hierarchyLevel[2]}
								enabled={step >= 2}
								selectedValue={selectedValue?.thirdValue}
								placeholder={`Select ${hierarchyLevel[2]}`}
								items={hierarchy?.thirdHierarchy}
								theme={theme}
								styles={styles}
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
								label={hierarchyLevel[3]}
								enabled={step >= 3}
								selectedValue={selectedValue?.fourthValue}
								placeholder={`Select ${hierarchyLevel[3]}`}
								items={hierarchy?.fourthHierarchy}
								theme={theme}
								styles={styles}
								onValueChange={(value) => {
									setSelectedValue({ ...selectedValue, fourthValue: value });
								}}
							/>
						)}

						<View style={styles.footer}>
							<TouchableOpacity onPress={() => setShowModal(false)} style={styles.outlineBtn}>
								<Text style={styles.outlineText}>Cancel</Text>
							</TouchableOpacity>
							<TouchableOpacity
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
							onPress={() => handleUnlinkedDeviceAPI()}
							style={{
								width: "85%",
								height: "12%",
								backgroundColor: theme.colors.red,
								borderRadius: 20,
								justifyContent: "center",
							}}
						>
							<Text style={{ textAlign: "center", color: "rgba(255, 255, 255, 1)", fontSize: 15 }}>
								Confirm
							</Text>
						</TouchableOpacity>
						<TouchableOpacity
							onPress={() => setUnlink(false)}
							style={{
								width: "85%",
								height: "12%",
								backgroundColor: "transparent",
								borderWidth: 1,
								borderRadius: 20,
								borderColor: theme.colors.textSecondary,
								justifyContent: "center",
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
