import { Platform } from "react-native";
import EventEmitter from "react-native-eventemitter";
import Ble_Manager from "react-native-ble-manager";
import { Buffer } from "buffer";
// import TcpSocket from "react-native-tcp-socket";
// import { NativeModules } from "react-native"
import TcpSockets from "../../TCP_Socket_Config/src/index";
import {
	SafeAreaView,
	Image,
	View,
	Text,
	TouchableOpacity,
	ImageBackground,
	KeyboardAvoidingView,
	ScrollView,
	BackHandler,
	Platform,
	Animated,
	Vibration,
	StyleSheet,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import SchedulePopUpComponent from "./schedule_pop_up_component";
import { elementProps } from "../../../helper/elementid";
import Globalstrings from "../../Localisation/Localisation";
import withPreventDoubleClick from "../../commonScreen/withPreventDoubleClick";
import { useDispatch, useSelector } from "react-redux";
import DialogService from "../../Component_Layer/DialogBox/popUpClass";
import EditIconSVG from "../../commonAssets/svg/edit_svg";
import MenuBarComponent from "../../Component_Layer/Menu/menu_component";
import SwitchToggle from "react-native-switch-toggle";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, height } from "../../common_constants";
import ButtonComponent from "../../Component_Layer/Button/button_component";
import {
	DEFAULT_LIGHT_DIMMER,
	FAN_CONTROL,
	INSTANT_DIMMER_FLAG,
	LIGHT_DIMMER,
	PRODUCT_TYPE,
} from "../../../constants";
import { useResponsive } from "./config";
import { BASEURL } from "../../api/base_url";
import { Formik } from "formik";
import * as Yup from "yup";
import BreadcrumbWithFilter from "../Components/BreadcrumbWithFilter";
import SwitchName from "../Components/SwitchName";
import PeriodicComponent from "../Components/PeriodicComponent";
import BACKGROUND_IMAGE from "../Components/addDeviceBg.png";
import { toastShow } from "../../screenComponents/All_toast";
import LottieView from "lottie-react-native";
import Timer from "../../commonAssets/svg/Timer_svg";
import BackIcon_Component from "../Components/backIcon_Component";
import LoaderComponent from "../../Component_Layer/LoaderPage/loader_component";
import Lock_SVG from "../../commonAssets/svg/lock_svg";
import { withPreventDoubleClickFunc } from "../../Service_Layer/NavigationService";
import {
	appEventEmitter,
	CircleEnergyIcon,
	getDeviceTimeZone,
	getMenuConfig,
	isSpecificScheduleRunning,
	KebabMenuIcon,
	NoConnection,
	refreshAnalytics,
	scheduleEndTime_Func,
	setONPanel,
	TemperatureIcon,
	useTheme,
} from "@packages/shared";
import CalendarRepeatSVG from "../../commonAssets/svg/CalendarRepeatSVG.js";
import DimmerSlider from "../Components/dimmerSlider.js";
import { setDimmerLevel } from "@packages/shared";
import { sendMessage } from "../../Pairing_Communication_Module/messageSender/messageSender.js";
import {
	displayValue,
	getCurrentEpoch,
	getDayStartEpoch,
	getSwitchDurationAPI,
	getUserBasedPayload,
	removeDeviceLoader,
	removeOnOff,
	resetConnection,
	setAnalyticsCard,
	settingInfoUpdate,
	updatePanelInfo,
	apiService,
} from "@packages/shared";
import DeviceTopBar from "../../../components/switchInfoScreen/DeviceTopBar.js";
import ActiveTodayCard from "../../../components/switchInfoScreen/ActiveTodayCard.js";
import MetricsCard from "../../../components/switchInfoScreen/MetricsDisplay.js";
import ScheduleCard from "../../../components/switchInfoScreen/ScheduleCard.js";
import ScheduleHeader from "../../../components/switchInfoScreen/SchedulerHeader.js";
import HeaderComponent from "../../../components/header_component.js";

// ─── Variant helper ───────────────────────────────────────────────────────────
const getSwitchVariant = (switchData) => {
	const t = switchData?.switch_type;
	if (t === FAN_CONTROL) return "fan";
	if (t === LIGHT_DIMMER) return "dimmer";
	return "switch";
};

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
const SwitchScheduleComponent = (props) => {
	const { theme } = useTheme();
	const app_theme = useSelector((s) => s.ui_state.app_theme);
	const navigation = useNavigation();
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();
	const isTablet = useSelector((s) => s.ui_state.isTablet);
	const Dispatch = useDispatch();

	// ── State ─────────────────────────────────────────────────────────────────
	const [selectedSwitch, setSelectedSwitch] = useState(props?.switchData);
	const [showMenu, setShowMenu] = useState(false);
	const [loader, setLoader] = useState(false);
	const [schedulePopUp, setSchedulePopUp] = useState(false);
	const [deviceNameEditView, setDeviceNameEditView] = useState(false);
	const [filterList, setFilterList] = useState([]);
	const [isopenclose, setIsOpenClose] = useState(false);
	const [deviceLocationBreadCrumb, setDeviceLocationBreadCrumb] = useState([]);
	const [isMySchedule, setIsMySchedule] = useState(true);
	const [energyConsumed, setEnergyConsumed] = useState("");
	const [isProcessing, setIsProcessing] = useState(false);
	const [AppLockOn, setAppLockOn] = useState(false);

	const toggleFadeAnim = useRef(new Animated.Value(0)).current;
	const refreshTimeoutRef = useRef(null);

	// ── Selectors ─────────────────────────────────────────────────────────────
	const panelInfo = useSelector((s) => s.deviceDetails_state?.panel_info[props?.serial_no]);
	const DeviceName = panelInfo?.name ?? props.deviceName;
	const loading_status = useSelector(
		(s) =>
			s.deviceStatus_state?.deviceLoader?.[props?.serial_no]?.[props?.switchData?.switch_id],
	);
	const onOffStatus = useSelector(
		(s) => s.deviceStatus_state.onOffState?.[props?.serial_no]?.[props?.switchData?.switch_id],
	);
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data[props?.serial_no]);
	const switchSetting = settingsDetails?.[props?.switchData?.switch_id || 1] || false;
	const currentSwitch = panelInfo?.switches?.find(
		(sw) => sw.switch_id === String(props?.switchData?.switch_id),
	);
	const switch_index = panelInfo?.switches?.findIndex(
		(i) => i.switch_id === props?.switchData?.switch_id,
	);
	const productId = props?.associativeDevice?.product_id;

	const menuConfig = getMenuConfig(productId);
	console.error("switchSetting............", menuConfig, productId);
	const connectivity = useSelector((state) => state.deviceStatus_state?.connection);
	console.log("switchSetting............", JSON.stringify(switchSetting));
	const energySavingMode = switchSetting?.energy_config_mode;
	const autoOnoffEnable = switchSetting?.auto_onoff_enable;
	const deviceInstallation =
		props?.deviceInstallation && Object.keys(props.deviceInstallation).length > 0
			? props.deviceInstallation
			: getDeviceTimeZone();

	const variant = getSwitchVariant(selectedSwitch);
	const isFan = variant === "fan";
	const isDimmer = variant === "dimmer";
	const currentLevel = currentSwitch?.current_level ?? DEFAULT_LIGHT_DIMMER;
	const loadingStatus = loading_status || false;

	const RegistrationvalidationSchema = Yup.object().shape({
		switch_name: Yup.string()
			.required("Switch name is required")
			.max(25, "Max 25 characters allowed"),
		switch_type: Yup.string().required("Switch type is required"),
	});

	console.warn("Rendering SwitchScheduleComponent", panelInfo);

	// ── Effects ───────────────────────────────────────────────────────────────
	useEffect(() => {
		if (switchSetting?.app_switch_lock !== undefined)
			setAppLockOn(switchSetting.app_switch_lock);
	}, [switchSetting?.app_switch_lock]);

	useEffect(() => {
		if (connectivity && onOffStatus !== undefined) {
			Animated.timing(toggleFadeAnim, {
				toValue: 1,
				duration: 300,
				useNativeDriver: true,
			}).start();
		} else {
			toggleFadeAnim.setValue(0);
		}
	}, [connectivity, onOffStatus]);

	const backAction = useCallback(async () => {
		if (isopenclose) {
			setIsOpenClose(false);
			navigation.goBack();
			navigation.goBack();
		} else navigation.goBack();
		return true;
	}, [isopenclose]);

	useEffect(() => {
		const h = BackHandler.addEventListener("hardwareBackPress", backAction);
		return () => h.remove();
	}, [isopenclose]);

	const refreshAnalyticsStatus = () => {
		clearTimeout(refreshTimeoutRef.current);
		refreshTimeoutRef.current = setTimeout(() => getSwitchDuration(), 5000);
	};

	useLayoutEffect(() => {
		setIsProcessing(true);
		refreshAnalytics(getUserBasedPayload());
		appEventEmitter.on("refresh_analytics_update_status", refreshAnalyticsStatus);
		appEventEmitter.on("dimmer_control_update", dimmerControlUpdate);
		return () => {
			appEventEmitter.off("refresh_analytics_update_status", refreshAnalyticsStatus);
			appEventEmitter.off("dimmer_control_update", dimmerControlUpdate);
			clearTimeout(refreshTimeoutRef.current);
		};
	}, []);

	// ── Handlers ──────────────────────────────────────────────────────────────
	const getSwitchDuration = async () => {
		const now = getCurrentEpoch();
		const dayStart =
			PRODUCT_TYPE == "5"
				? getDayStartEpoch(now, deviceInstallation?.timezone)
				: getDayStartEpoch(now);
		const payload = {
			device_id: props.associativeDevice?.device_Id,
			switchId: Number(selectedSwitch?.switch_id),
			node_type: "1",
			end_epoch: Math.floor(now / 1000),
			start_epoch:
				deviceInstallation?.installationEpoch > dayStart
					? Math.floor(deviceInstallation.installationEpoch / 1000)
					: Math.floor(dayStart / 1000),
			timezone: deviceInstallation?.timezone || "",
		};
		const response = await getSwitchDurationAPI(payload);
		if (response) setEnergyConsumed(displayValue(response?.duration));
		setIsProcessing(false);
	};

	const dimmerControlUpdate = async (data) => {
		await apiService({
			url: "users/dimmer_controller_update",
			data: {
				device_id: props.associativeDevice?.device_Id,
				switch_id: data?.rly_id,
				is_dimmer_supported: selectedSwitch?.is_dimmer_supported,
				current_level: data?.current_level,
			},
		});
	};

	const handleNewSChedule = async () => {
		const max = await props?.buttonClick();
		if (!max) setSchedulePopUp(true);
	};

	const handleSave = (u, i, id) => {
		props?.save(u, i, id);
		setSchedulePopUp(false);
	};
	const handleDelete = (i, id) => {
		props?.todelete(i, id);
		setSchedulePopUp(false);
	};

	const handleToggleSwitch = async (hh, mm, index, currentToggleState, e) => {
		if (!currentToggleState) return;
		const isRunning = isSpecificScheduleRunning(e);
		if (isRunning && onOffStatus) {
			DialogService.show({
				model: 3,
				title: "Schedule In Progress",
				desc: Globalstrings.disableScheduleWillTurnOffDevice,
				but1Text: Globalstrings.cancel,
				but2Text: Globalstrings.TurnOffs,
				but1Func: () => {},
				but2Func: () => {
					debouncedOnOff(!onOffStatus, connectivity, loadingStatus);
					props.toggleSwitch(hh, mm, index, currentToggleState, e);
				},
			});
		} else {
			props.toggleSwitch(hh, mm, index, currentToggleState, e);
		}
	};

	const OnOffControl = (toggle, isConnected, isLoading) => {
		if (isLoading) return;
		console.error("1111111111");

		if (isConnected) {
			console.error("2222222222222222", props.associativeDevice);
			if (props?.devRole != 3) {
				Vibration.vibrate([0, 70]);
				setONPanel(selectedSwitch.switch_id, toggle, props.associativeDevice);
			} else toastShow("You don't have permission to perform this action");
		} else toastShow("Device not connected please try again");
	};
	const debouncedOnOff = useRef(withPreventDoubleClickFunc(OnOffControl, 300)).current;

	const onSliderValueChange = async (value) => {
		if (!INSTANT_DIMMER_FLAG) return;
		const data = {
			rly_id: currentSwitch?.switch_id,
			current_level: value,
			app_id: props?.appid,
			percent_type: selectedSwitch?.switch_type == LIGHT_DIMMER ? 0 : 1,
		};
		const { frame, trancact } = await setDimmerLevel(data);
		sendMessage(frame, props?.serial_no, undefined, undefined, undefined, 80, trancact, data);
	};

	const onSliderValueChangeComplete = async (value) => {
		if (!INSTANT_DIMMER_FLAG) {
			const data = {
				rly_id: selectedSwitch?.switch_id,
				current_level: value,
				app_id: props?.appid,
				percent_type: selectedSwitch?.switch_type == LIGHT_DIMMER ? 0 : 1,
			};
			const { frame, trancact } = await setDimmerLevel(data);
			sendMessage(frame, props?.serial_no, undefined, undefined, undefined, 80, trancact, data);
		}
		const serialNo = props?.serial_no;
		const relayId = props?.switchData?.switch_id;
		const prevDevice = settingsDetails?.settings_Switches?.[serialNo];
		if (!prevDevice) return;
		const updatedSwitchesArray = prevDevice?.switches?.map((sw) =>
			sw.switch_id == relayId ? { ...sw, current_level: value } : sw,
		);
		Dispatch(
			settingInfoUpdate({
				...settingsDetails,
				settings_Switches: {
					...settingsDetails.settings_Switches,
					[props.serial_no]: {
						...prevDevice,
						[relayId]: { ...prevDevice?.[relayId], current_level: value },
						switches: updatedSwitchesArray,
					},
				},
			}),
		);
		dimmerControlUpdate({ rly_id: selectedSwitch?.switch_id, current_level: value });
	};

	const headerMenuItems = menuConfig
		.map((item) => {
			if (!item?.label) return null;
			if (item.label === "Edit") {
				return {
					label: "Edit",
					icon: EditIconSVG,
					onPress: async () => {
						await getSwitchTypes();
					},
				};
			}
			if (item.label === "Timer") {
				return {
					label: "Timer",
					icon: Timer,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "DurationForOn",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}
			if (item.label === "Switch Lock") {
				return {
					label: "Switch Lock",
					icon: Lock_SVG,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "SwitchLock",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}
			return null;
		})
		.filter(Boolean);

	const getSwitchTypes = async () => {
		setDeviceNameEditView(true);
		setLoader(true);
		const res = await apiService({ method: "get", url: "admin/get-switch-types", data: "" });
		if (res?.status >= 200 && res?.status <= 299) {
			const br = await apiService({
				url: `/users/get-hierarchy-details?hierarchy_id=${props.room_id}&device_id=${props.associativeDevice?.device_Id}`,
				method: "get",
			});
			if (br?.status >= 200 && br?.status <= 299) {
				const bc = br.data?.data;
				bc.push(selectedSwitch?.switch_name);
				setDeviceLocationBreadCrumb(bc);
				setFilterList([...res.data.SwitchTypes]);
				setLoader(false);
				setShowMenu(false);
			}
		}
	};

	const handleNavigate = async () => {
		Dispatch(
			setAnalyticsCard({
				cardData: "duration",
				refreshTimer: 0,
				device_id: props.associativeDevice?.device_Id,
				switchId: selectedSwitch?.switch_id,
				device_name: DeviceName,
				switch_name: selectedSwitch?.switch_name,
			}),
		);
		const br = await apiService({
			url: `/users/get-hierarchy-details?hierarchy_id=${props.room_id}&device_id=${props.associativeDevice?.device_Id}`,
			method: "get",
		});
		const bc = br?.status >= 200 ? br.data?.data || [] : [];
		if (bc.length) bc.push(selectedSwitch?.switch_name);
		navigation.navigate("activeDuration", {
			breadcum: bc.map((item, i) => ({ label: item, _id: i })),
			deviceInstallation,
		});
	};

	const switchInfoSubmitFuc = async (val) => {
		const res = await apiService({
			url: "devices/updateSwitchName",
			method: "patch",
			data: {
				device_id: props.associativeDevice?.device_Id,
				switch_id: val?.switch_id,
				name: val?.switch_name,
				switch_type: val?.switch_type,
				switch_image: val?.switch_image,
				is_dimmer_supported: val?.is_dimmer_supported,
				...(val?.is_dimmer_supported ? { current_level: DEFAULT_LIGHT_DIMMER } : {}),
			},
		});
		if (res?.status >= 200 && res?.status <= 299) {
			Dispatch(
				updatePanelInfo({
					serial_no: props.serial_no,
					data: {
						switches: panelInfo?.switches.map((sw) => (sw.switch_id === val.switch_id ? val : sw)),
					},
				}),
			);
			setSelectedSwitch({ ...val });
			setDeviceNameEditView(false);
		}
	};

	const filteredSchedule =
		props?.SchedulerData?.filter((item) =>
			isMySchedule
				? item?.relay_id == props?.switchData?.switch_id && item?.appid == props.appid
				: item?.relay_id == props?.switchData?.switch_id && item?.appid != props.appid,
		) || [];

	// ─── Edit view ────────────────────────────────────────────────────────────
	if (deviceNameEditView) {
		if (loader) return <LoaderComponent theme={theme} />;
		return (
			<SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
				<KeyboardAvoidingView
					style={{ flex: 1 }}
					behavior={Platform.OS === "ios" ? "padding" : "height"}
				>
					<ImageBackground source={BACKGROUND_IMAGE} style={{ flex: 1 }} resizeMode="cover">
						<BackIcon_Component
							navigation={navigation}
							title="Edit Switch"
							onPress={() => setDeviceNameEditView(false)}
						/>
						<View style={{ flex: 1, width: "90%", alignSelf: "center" }}>
							<ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
								<Formik
									enableReinitialize
									initialValues={{ ...selectedSwitch }}
									validationSchema={RegistrationvalidationSchema}
									onSubmit={switchInfoSubmitFuc}
								>
									{({ errors, touched, handleChange, handleBlur, setFieldValue, handleSubmit }) => (
										<>
											<Text
												style={{
													fontSize: rfFromPx(14),
													color: theme.colors.textSecondary,
													fontFamily: FONT_FAMILY_REGULAR,
													textAlign: "center",
													paddingTop: hpFromPx(14),
													paddingBottom: hpFromPx(24),
												}}
											>
												Select the Switch type controlled by each switch
											</Text>
											<BreadcrumbWithFilter
												breadcrumb={deviceLocationBreadCrumb}
												onFilterReset={() => {}}
												app_theme={app_theme}
											/>
											<SwitchName
												value={selectedSwitch?.switch_name}
												onChangeText={handleChange("switch_name")}
												onBlur={handleBlur("switch_name")}
												error={errors?.switch_name}
												touched={touched?.switch_name}
												placeholder="Enter Switch Name"
												filterList={filterList}
												onSelect={(i) => {
													setFieldValue("switch_type", i.switch_type);
													setFieldValue("switch_image", i.switch_image);
												}}
												typeValue={selectedSwitch?.switch_type}
												access={props?.devRole == null || props?.devRole == "1"}
												itemList={selectedSwitch}
												theme={theme}
											/>
											{(props?.devRole == null || props?.devRole == "1") && (
												<View style={{ position: "absolute", bottom: 30, left: 0, right: 0 }}>
													<ButtonComponent
														buttonName="Save"
														onPress={handleSubmit}
														loader={false}
														theme={theme}
													/>
												</View>
											)}
										</>
									)}
								</Formik>
							</ScrollView>
						</View>
					</ImageBackground>
				</KeyboardAvoidingView>
			</SafeAreaView>
		);
	}

	// ─── Main view ────────────────────────────────────────────────────────────
	return (
		<SafeAreaView style={{ flex: 1, backgroundColor: theme.colors.background }}>
			{/* Overlays */}
			{showMenu && (
				<MenuBarComponent
					onClose={() => setShowMenu(false)}
					MenuObj={headerMenuItems.map((item) => ({
						text_name: item.label,
						icon_svg: <item.icon />,
					}))}
					onPress={async (index) => {
						const action = headerMenuItems[index];
						if (action?.onPress) {
							await action.onPress();
						}
					}}
				/>
			)}
			{schedulePopUp && (
				<SchedulePopUpComponent
					onClose={() => {
						setSchedulePopUp(false);
						setIsOpenClose(true);
					}}
					data={props?.data}
					scheduledata={props?.scheduledata ? [...props.scheduledata] : []}
					index={props?.index}
					appid={props?.appid}
					save={handleSave}
					cancel={props?.cancel}
					todelete={handleDelete}
					max_alaram={props?.max_alaram}
					hideView={props?.hideView}
					CurrentHours={props?.CurrentHours}
					currentMinutes={props?.currentMinutes}
					currentAMPM={props?.currentAMPM}
					endHours={props?.endHours}
					endMinutes={props?.endMinutes}
					endAMPM={props?.endAMPM}
					createSchedule={props?.createSchedule}
					ScheduleTypeStatus={props?.ScheduleTypeStatus}
					checkAuto_tempONOFF={props?.checkAuto_tempONOFF}
					relay_id={props?.data?.relay_id}
				/>
			)}

			<View>
				<View style={styles.heroZoneOuter}>
					<HeaderComponent
						navigation={navigation}
						title=""
						menuIcon={KebabMenuIcon}
						menuItems={headerMenuItems}
					/>
					<View style={[styles.heroContentWrap, { opacity: connectivity ? 1 : 0.45 }]}>
						{/* Device image row */}
						<View
							style={[
								styles.deviceRow,
								{
									paddingHorizontal: wpFromPx(18),
									paddingTop: hpFromPx(10),
									paddingBottom: hpFromPx(25),
								},
							]}
						>
							{/* Left: device image */}
							<View style={{ position: "relative", width: "50%" }}>
								{loadingStatus && (
									<LottieView
										style={{
											position: "absolute",
											zIndex: 10,
											width: Platform.OS === "android" ? 200 : 150,
											height: "100%",
										}}
										source={require("../../commonAssets/lottie/sync1.json")}
										autoPlay
										resizeMode="contain"
									/>
								)}
								<Image
									resizeMode="contain"
									style={{ width: "100%", height: hpFromPx(isTablet ? 200 : 160) }}
									source={{
										uri: `${BASEURL}devices/download-switch-image?file_name=${selectedSwitch?.switch_image}`,
									}}
								/>
							</View>

							{/* Right: name + level + toggle */}
							<View
								style={{
									flex: 1,
									alignItems: "flex-start",

									paddingLeft: wpFromPx(20),
									// backgroundColor: "red",
									justifyContent: "center",
								}}
							>
								<Text
									style={{
										fontSize: rfFromPx(isTablet ? 30 : 24),
										fontFamily: FONT_FAMILY_BOLD,
										color: theme.colors.text,
										fontWeight: "700",
									}}
									numberOfLines={1}
								>
									{selectedSwitch?.switch_name}
								</Text>

								{DeviceName ? (
									<Text
										style={{
											fontSize: rfFromPx(isTablet ? 18 : 16),
											fontFamily: FONT_FAMILY_REGULAR,
											color: theme.colors.textSecondary,
											fontWeight: "600",
											marginTop: 1,
										}}
									>
										{DeviceName}
									</Text>
								) : null}

								{energySavingMode ? (
									<View
										style={{
											marginTop: hpFromPx(15),
											flexDirection: "row",
											alignItems: "center",
											padding: wpFromPx(8),
											backgroundColor: theme.colors.greenLight,
											borderRadius: 16,
											justifyContent: "center",
										}}
									>
										<CircleEnergyIcon />
										<Text
											style={{
												marginLeft: wpFromPx(5),
												color: theme.colors.green,
												fontsize: rfFromPx(isTablet ? 16 : 12),
												fontWeight: "600",
											}}
										>
											Energy Saving
										</Text>
									</View>
								) : autoOnoffEnable ? (
									<View
										style={{
											marginTop: hpFromPx(15),
											flexDirection: "row",
											alignItems: "center",
											padding: wpFromPx(8),
											backgroundColor: theme.colors.blueVeryLight,
											borderRadius: 16,
											justifyContent: "center",
										}}
									>
										<TemperatureIcon />
										<Text
											style={{
												marginLeft: wpFromPx(5),
												color: theme.colors.blue,
												fontsize: rfFromPx(isTablet ? 16 : 12),
												fontWeight: "600",
											}}
										>
											Temperature Mode
										</Text>
									</View>
								) : null}

								{/* Level badge (fan / dimmer) */}
								{(isFan || isDimmer) && (
									<View style={{ marginTop: hpFromPx(15) }}>
										<Text
											style={{
												fontSize: rfFromPx(isTablet ? 36 : 28),
												fontFamily: FONT_FAMILY_BOLD,
												color: theme.colors.primaryBrand,
												lineHeight: rfFromPx(isTablet ? 40 : 32),
											}}
										>
											{isDimmer ? `${currentLevel ?? 60}%` : currentLevel ?? 3}
										</Text>
										<Text
											style={{
												fontSize: rfFromPx(isTablet ? 11 : 9),
												fontFamily: FONT_FAMILY_REGULAR,
												color: theme.colors.primaryBrand,
												letterSpacing: 1.4,
												textTransform: "uppercase",
											}}
										>
											{isDimmer ? "BRIGHTNESS" : "SPEED LEVEL"}
										</Text>
									</View>
								)}

								{/* ON/OFF toggle */}
								<View style={{ marginTop: hpFromPx(15) }}>
									{connectivity ? (
										onOffStatus !== undefined ? (
											<Animated.View style={{ opacity: toggleFadeAnim }}>
												<SwitchToggle
													{...elementProps(`Switch_Toggle_${switch_index}`)}
													switchOn={onOffStatus || false}
													duration={400}
													onPress={() => {
														if (!AppLockOn) debouncedOnOff(!onOffStatus, connectivity, loadingStatus);
														else toastShow("App switch is locked. Please unlock to operate.");
													}}
													containerStyle={{
														width: 64,
														height: 32,
														borderRadius: 16,
														padding: 3,
														opacity: AppLockOn ? 0.5 : 1,
													}}
													circleStyle={{ width: 24, height: 24, borderRadius: 12 }}
													circleColorOff={theme.colors.primaryBrand}
													circleColorOn="white"
													backgroundColorOn={theme.colors.primaryBrand}
													backgroundColorOff="#E6EBEC"
												/>
											</Animated.View>
										) : null
									) : (
										// Even when disconnected the toggle still renders (just faded via parent opacity)
										<SwitchToggle
											switchOn={false}
											duration={0}
											onPress={() => {
												if (!AppLockOn) {
													const isOn = !onOffStatus;
													debouncedOnOff(isOn, connectivity, loadingStatus);
												} else {
													toastShow("App switch is locked. Please unlock to operate.");
												}
											}}
											containerStyle={{ width: 64, height: 32, borderRadius: 16, padding: 3 }}
											circleStyle={{ width: 24, height: 24, borderRadius: 12 }}
											circleColorOff={theme.colors.primaryBrand}
											circleColorOn="white"
											backgroundColorOn={theme.colors.primaryBrand}
											backgroundColorOff="#E6EBEC"
										/>
									)}
								</View>
							</View>
						</View>

						{/* Lock icon */}
						{switchSetting?.lock_on && (
							<View style={{ position: "absolute", top: hpFromPx(12), right: wpFromPx(50) }}>
								<Lock_SVG />
							</View>
						)}

						{/* Dimmer / fan slider */}
						{(selectedSwitch?.is_dimmer_supported == 1 ||
							selectedSwitch?.is_dimmer_supported == true) && (
							<View
								style={{
									marginTop: hpFromPx(20),
									marginBottom: hpFromPx(15),
									paddingHorizontal: wpFromPx(18),
								}}
							>
								<Text style={{ color: theme.colors.textSecondary }}>Brightness Adjustment</Text>
								<DimmerSlider
									connectivity={
										connectivity &&
										onOffStatus &&
										(currentSwitch?.switch_type == LIGHT_DIMMER ||
											currentSwitch?.switch_type == FAN_CONTROL) &&
										(props?.devRole == 1 || props?.devRole == null || props?.devRole == 2)
									}
									conrtolType={selectedSwitch?.switch_type}
									initialValue={currentSwitch?.current_level || DEFAULT_LIGHT_DIMMER}
									onValueChange={onSliderValueChange}
									onValueChangeComplete={onSliderValueChangeComplete}
								/>
							</View>
						)}
					</View>

					{!connectivity && (
						<View style={styles.disconnectOverlay} pointerEvents="none">
							<NoConnection size={52} color={theme.colors.redLight} />
							<Text
								style={[
									styles.disconnectText,
									{ fontFamily: FONT_FAMILY_BOLD, color: theme.colors.redLight },
								]}
							>
								Switchboard connection lost
							</Text>
						</View>
					)}
				</View>

				<View
					style={{
						backgroundColor: theme.colors.background,
						paddingTop: hpFromPx(10),
						minHeight: height * 0.7,
					}}
				>
					{/* Active Today */}
					<ActiveTodayCard
						energyConsumed={energyConsumed}
						isProcessing={isProcessing}
						onViewAnalytics={handleNavigate}
						theme={theme}
						wpFromPx={wpFromPx}
						hpFromPx={hpFromPx}
						rfFromPx={rfFromPx}
						isTablet={isTablet}
					/>

					{/* Metrics */}
					{settingsDetails?.periodic_on_off ? (
						<View
							style={{
								marginHorizontal: wpFromPx(16),
								marginBottom: hpFromPx(10),
								borderRadius: 16,
								overflow: "hidden",
							}}
						>
							<PeriodicComponent
								serial_no={props.serial_no}
								associativeDevice={[props.associativeDevice]}
								switchData={panelInfo?.switches?.[switch_index]}
							/>
						</View>
					) : (
						<MetricsCard
							theme={theme}
							serial_no={props.serial_no}
							switchData={panelInfo?.switches?.[switch_index]}
							panelInfo={panelInfo}
							wpFromPx={wpFromPx}
							hpFromPx={hpFromPx}
							rfFromPx={rfFromPx}
							isTablet={isTablet}
						/>
					)}

					{/* Schedule header */}
					<ScheduleHeader
						isMySchedule={isMySchedule}
						onYours={() => setIsMySchedule(true)}
						onOthers={() => {
							setIsMySchedule(false);
							props.Otherschedulesclick();
						}}
						theme={theme}
						wpFromPx={wpFromPx}
						hpFromPx={hpFromPx}
						rfFromPx={rfFromPx}
						isTablet={isTablet}
					/>
					<View style={{ flex: 1 }}>
						<ScrollView
							showsVerticalScrollIndicator={false}
							contentContainerStyle={{ paddingBottom: hpFromPx(100) }}
						>
							{filteredSchedule.length === 0 ? (
								<View style={{ alignItems: "center", paddingVertical: hpFromPx(40) }}>
									<Text
										style={{
											fontSize: rfFromPx(13),
											color: theme.colors.textSecondary,
											fontFamily: FONT_FAMILY_REGULAR,
										}}
									>
										No Schedule
									</Text>
								</View>
							) : (
								filteredSchedule.map((item, index) => (
									<ScheduleCard
										key={`${item.id}-${index}`}
										item={item}
										theme={theme}
										wpFromPx={wpFromPx}
										hpFromPx={hpFromPx}
										rfFromPx={rfFromPx}
										isTablet={isTablet}
										onPress={async () => {
											if (item.appid == props.appid) {
												await props?.setOnCreate(false);
												await props?.schedule_edit(item, true);
												await props?.setScheduleType(item.endAction ? "OFF" : "ON");
												setSchedulePopUp(true);
											} else toastShow(Globalstrings.CanModifyOtherUserSchedule);
										}}
										onToggle={async () => {
											if (item.appid == props.appid)
												handleToggleSwitch(item.hh, item.mm, index, item.toggle, item);
											else toastShow(Globalstrings.CanModifyOtherUserSchedule);
										}}
									/>
								))
							)}
						</ScrollView>
					</View>

					<View style={{ height: hpFromPx(90) }} />
				</View>
			</View>

			{/* FAB */}
			{(props?.devRole == 1 || props?.devRole == null || props?.devRole == 2) && (
				<View style={{ position: "absolute", bottom: 24, right: 24, zIndex: 99 }}>
					<TouchableOpacity
						onPress={handleNewSChedule}
						style={{
							width: 54,
							height: 54,
							borderRadius: 27,
							backgroundColor: theme.colors.primaryBrand,
							alignItems: "center",
							justifyContent: "center",
							shadowColor: theme.colors.primaryBrand,
							shadowOffset: { width: 0, height: 4 },
							shadowOpacity: 0.35,
							shadowRadius: 8,
							elevation: 6,
						}}
					>
						<Text style={{ fontSize: 28, color: "#fff", lineHeight: 32, marginTop: -2 }}>+</Text>
					</TouchableOpacity>
				</View>
			)}
		</SafeAreaView>
	);
};
export const CreateTcp_WifiConnection = (ipAddress, ssid, password, isRouter) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 125,
		"DEVICE IP: " +
			ipAddress +
			" SSID " +
			ssid +
			" PASSWORD " +
			password +
			" ROUTER AVAILABILITY " +
			isRouter,
	);
	initilizeMessageStore("PAIRING");
	if (isRouter) {
		currentSSID = ssid;
		currentPassword = password;
		withorwithoutrouter = true;
	} else {
		withorwithoutrouter = false;
	}
	wrapperCreateSocket(ipAddress, 30000)
		.then(
			async (client) => {
				if (allowClient) {
					currentDataTransferMode = WIFI;
					clientInstance = client;
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 126,
						"CLIENT SOCKET CREATED SUCCESSFULLY " + ipAddress,
					);
					let frame = await factorydefault();

					messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
					nextMessageIdTosend = 1;
					manageSocket(client);
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 127,
						"CLOSING SOCKET DUE TO USER EXITED THE PAIRING " + allowClient,
					);
					client.destroy();
				}
			},
			(err) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 128,
					"ERROR CREATING CLIENT SOCKET " + ipAddress + " ERROR " + err,
				);
				EventEmitter.emit("pairingFail", true);
			},
		)
		.catch((error) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 129,
				"ERROR CREATING CLIENT SOCKET " + ipAddress + " ERROR " + error,
			);
			EventEmitter.emit("pairingFail", true);
		});
};

const manageSocket = (client) => {
	client.on("data", async (rawData) => {
		var data = toArrayBuffer(rawData);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[3],
			MODULE_NUMBER.pairing + 130,
			"DATA RECIEVED FROM CLIENT SOCKET " + JSON.stringify(data),
		);
		var arrayOfJsonData = await messageStore(data, "PAIRING", "SOCKET", true);
		for (let i = 0; i < arrayOfJsonData.length; i++) {
			pairingActions(arrayOfJsonData[i], WIFI);
		}
	});
	client.on("error", (e) => {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 163,
			"ERROR IN CLIENT SOCKET " + e,
		);
		if (e != "socket is closed") {
			EventEmitter.emit("pairingFail", true);
		}
	});
	client.on("close", (e) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 163,
			"SOCKET CLOSED " + e,
		);
	});
};
function toArrayBuffer(buf) {
	var ab = new ArrayBuffer(buf.length);
	var view = new Uint8Array(ab);
	for (let i = 0; i < buf.length; ++i) {
		view[i] = buf[i];
	}
	return view;
}

const pairingActions = async (jsonData, InterFace) => {
	for (let i = 0; i < jsonData.length; i++) {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[3],
			MODULE_NUMBER.pairing + 131,
			"PAIRING RECV MESSAGES" +
				"TRANS_ID " +
				jsonData[i]?.transactionbit +
				"INTERFACE " +
				InterFace +
				"DATA " +
				jsonData[i]?.data
				? jsonData[i]?.data
				: {},
		);
		switch (jsonData[i].id) {
			case -1:
				let previous_Transaction_number = getTransaction();
				if (previous_Transaction_number == jsonData[i].transactionbit) {
					clearMessageSendLoop();
					if (nextMessageIdTosend === -1) {
						EventEmitter.emit(
							"pairingSuccessful",
							withorwithoutrouter && currentDataTransferMode != ROUTER,
							device_ip,
						);
						await paringSuccessfullevents();
						//refresh all variable
						refresh();
					} else {
						let frameToSend = await messageSendDecider(nextMessageIdTosend);
						if (allowMessageToDevice) {
							messageSendLoop(frameToSend, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
						} else {
							saveConsole(
								LOG_TYPE[0],
								CONSOLE_MODE.PAIRING,
								MODULE_NUMBER.pairing + 133,
								"FRAME PREPARED TO SEND TO DEVICE " +
									frameToSend +
									" MESSAGE ID TO SEND " +
									nextMessageIdTosend +
									" ALLOWED MESSAGE TO SEND" +
									allowMessageToDevice,
							);
						}
					}
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 135,
						"TRANSACTION NUMBER MISMATCH " +
							previous_Transaction_number +
							" RECIEVED TRANSCATION NUMBER " +
							jsonData[i].transactionbit,
					);
				}
				break;
			case 39:
				if (jsonData[i].data?.handshake_status == 0) {
					clearMessageSendLoop();
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 136,
						"SECURITY HANDSHAKE SUCCESS IN BLE",
					);
					let getrandom_Data = getSecurity_context();
					getrandom_Data.default.security_status = true;
					setSecurity_context(getrandom_Data);
					let frame = await factorydefault();
					messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
					nextMessageIdTosend = 1;
				} else {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 137,
						"ERROR HANDSHAKE FAILURE IN BLE",
					);
				}
				break;
			case 11:
				clearMessageSendLoop();
				// if (PRODUCT_TYPE == jsonData[i]?.data?.hardware_type) {
				let deviceAvailability = associative_devices?.findIndex(
					(asso_device) => asso_device.serial_no == jsonData[i].data.serial_no,
				);
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 138,
					" IS DEVICE ALREADY PAIRED " + deviceAvailability,
				);
				if (!jsonData[i]?.data?.full_status) {
					if (deviceAvailability == -1) {
						let frame;

						if (ISUNIFIED) {
							({ frame } = await panel_info_query());
						} else if (withorwithoutrouter) {
							frame = await serverProvisioning();
						} else {
							frame = await exitMode();
						}

						if (ISUNIFIED) {
							nextMessageIdTosend = 72;
						} else {
							if (withorwithoutrouter) {
								if (currentDataTransferMode == ROUTER) {
									nextMessageIdTosend = 9;
								} else {
									nextMessageIdTosend = 0;
								}
							} else {
								EventEmitter.emit("exitAlertCrt", { state: "lock" });
								nextMessageIdTosend = -1;
							}
						}
						console.log("query 72 frame.........", frame);
						messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
					} else {
						saveConsole(
							LOG_TYPE[2],
							CONSOLE_MODE.PAIRING,
							MODULE_NUMBER.pairing + 138,
							"THIS DEVICE ALREADY PAIRED ",
						);
						EventEmitter.emit("pairingFail", true);
						toastShow(Globalstrings.ThisDeviceIsAlreadyPairedWithYourMobile);
					}
				} else {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 139,
						"USER LIMIT REACHED, CANT PAIR ",
					);
					toastShow(Globalstrings.cantPairUserLimitReached);
					EventEmitter.emit("pairingFail", true);
				}
				// } else {
				// 	saveConsole(
				// 		LOG_TYPE[2],
				// 		CONSOLE_MODE.PAIRING,
				// 		MODULE_NUMBER.pairing + 140,
				// 		"INVALID PRODUCT TYPE IN PAIRING " + JSON.stringify(jsonData[i].data),
				// 	);
				// 	EventEmitter.emit("pairingFail", true);
				// 	toastShow(
				// 		LocalStrings.formatString(
				// 			LocalStrings.smConfigPoductTypeMismatch,
				// 			IINVSYS_PRODUCTS[jsonData[i]?.data?.hardware_type],
				// 		),
				// 	);
				// }
				break;
			case 72:
				clearMessageSendLoop();

				let frame = withorwithoutrouter ? await serverProvisioning() : await exitMode();
				if (withorwithoutrouter) {
					if (currentDataTransferMode == ROUTER) {
						nextMessageIdTosend = 9;
					} else {
						nextMessageIdTosend = 0;
					}
				} else {
					EventEmitter.emit("exitAlertCrt", { state: "lock" });
					nextMessageIdTosend = -1;
				}
				messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);

				break;
			default:
				saveConsole(
					LOG_TYPE[3],
					CONSOLE_MODE.PAIRING,
					MODULE_NUMBER.pairing + 141,
					"INVALID MESSAGE ID IN PAIRING " + jsonData[i].id,
				);
				break;
		}
	}
};

const sendMessageToDevice = async (frame, securityContext) => {
	let previous_Transaction_number = getTransaction();
	saveConsole(
		LOG_TYPE[3],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 142,
		"PAIRING MESSAGE TO SEND" +
			"FRAME " +
			JSON.stringify(frame) +
			" TRANS_ID " +
			previous_Transaction_number +
			" INTERFACE " +
			currentDataTransferMode,
	);
	if (currentDataTransferMode == WIFI) {
		let actualDataTosend = Buffer.from(frame);
		try {
			let writeStatus = clientInstance?.write(actualDataTosend, "utf8", (err) => {
				if (err) {
					saveConsole(
						LOG_TYPE[3],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 143,
						"WRITE ERROR IN CLIENT AP" + err + " ACTUALDATATOSEND " + actualDataTosend,
					);
				}
			});
		} catch (error) {
			saveConsole(
				LOG_TYPE[3],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 145,
				"WRITE ERROR IN SOCKET AP " + error,
			);
		}
	}
	if (currentDataTransferMode == BLE) {
		let encryptframe = securityContext ? await encryptFrameData(frame, true) : frame;
		if (securityContext) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 146,
				"ENCRYPTED FRAME IN BLE " + encryptframe,
			);
		}
		BLEWriteMessage(encryptframe, bleDeviceId);
	}
	if (currentDataTransferMode == ROUTER) {
		let actualDataTosend = Buffer.from(frame);
		try {
			let writeStatus = serverSocketInstance?.write(actualDataTosend, "utf8", (err) => {
				if (err) {
					saveConsole(
						LOG_TYPE[3],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 147,
						"WRITE ERROR IN SMART CONFIG SERVER SOCKET " + err + " FRAME " + actualDataTosend,
					);
				}
			});
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 148,
				"SERVER SOCKET WRITE STATUS " + writeStatus,
			);
		} catch (error) {
			saveConsole(
				LOG_TYPE[3],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 149,
				"ERROR IN SMART CONFIG SERVER SOCKET " + error,
			);
		}
	}
};

const messageSendDecider = async (messageId) => {
	let frame;
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 150,
		"SEND MSG_ID " + messageId,
	);
	switch (messageId) {
		// case 2:
		//     frame = await BLEProvisioning()
		//     withorwithoutrouter? nextMessageIdTosend = 3 : nextMessageIdTosend = 5
		//     break;
		case 0:
			frame = await routercredential(currentSSID, currentPassword);
			nextMessageIdTosend = 9;
			break;
		// case 3:
		//     frame = await serverProvisioning();
		//     nextMessageIdTosend = 0
		//     break
		// case 4:
		//     frame = await Mdns()
		//     currentDataTransferMode == ROUTER? nextMessageIdTosend = 5 : nextMessageIdTosend = 6
		//     break
		// case 5:
		//     let wifi_AP_STA_mode
		//     let wifi_ap_mode
		//     frame = withorwithoutrouter? await connectivityPriority((wifi_ap_mode = 0),(wifi_AP_STA_mode = 1)):
		//     await connectivityPriority((wifi_ap_mode = 1),(wifi_AP_STA_mode = 0));
		//     //lock the back button

		//     EventEmitter.emit("exitAlertCrt", {state: "lock"})
		//     nextMessageIdTosend = 9
		//     break
		// case 6:
		//     frame = await routercredential(currentSSID, currentPassword)
		//     nextMessageIdTosend = 5
		//     break
		case 9:
			EventEmitter.emit("exitAlertCrt", { state: "lock" });
			frame = await exitMode();
			nextMessageIdTosend = -1;
			break;

		default:
			saveConsole(
				LOG_TYPE[2],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 150,
				"INVALID MESSAGE ID SEND MSG_ID " + messageId,
			);
			break;
	}
	return frame;
};

const paringSuccessfullevents = async () => {
	try {
		if (currentDataTransferMode == WIFI) {
			clientInstance?.localPort
				? clientInstance?.destroy()
				: saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 164,
						"NO CLIENT IN WIFI PAIRING SUCCESSFUL EVENT ",
				  );
		}
		if (currentDataTransferMode == BLE) {
		}
		if (currentDataTransferMode == ROUTER) {
			serverSocketInstance?.localPort
				? serverSocketInstance?.destroy()
				: saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE.PAIRING,
						MODULE_NUMBER.pairing + 165,
						"NO CLIENT IN SMARTCONFIG PAIRING SUCCESSFUL EVENT ",
				  );
		}
	} catch (error) {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 151,
			"ERROR IN PAIRING SUCCESSFULL EVENT" + error,
		);
	}
};

const refresh = () => {
	nextMessageIdTosend = "";
	currentDataTransferMode = "";
	clientInstance = "";
	serverSocketInstance = "";
	currentSSID = "";
	currentPassword = "";
	bleDeviceId = "";
	associative_devices = [];
	device_ip = "";
};

export const sendBLEPairingMessages = async (deviceId, ssid, password, isRouter) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 122,
		"PRIOR BLE DETAILS" +
			"BLE MAC: " +
			deviceId +
			" SSID " +
			ssid +
			" PASSWORD " +
			password +
			" ISROUTER " +
			isRouter,
	);
	initilizeMessageStore("PAIRING");
	currentDataTransferMode = BLE;
	bleDeviceId = deviceId;
	if (isRouter) {
		currentSSID = ssid;
		currentPassword = password;
		withorwithoutrouter = true;
	} else {
		withorwithoutrouter = false;
	}
	let frame;
	BLESECURITY
		? ((frame = await securityAuthentication(true)), (nextMessageIdTosend = 39))
		: ((frame = await factorydefault()), (nextMessageIdTosend = 1));

	messageSendLoop(frame, false, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
};

export const handleUpdateCharacteristicValue = async (data) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[0],
		MODULE_NUMBER.pairing + 152,
		"RECV MESSAGE IN BLE " + JSON.stringify(data.value),
	);
	var arrayOfJsonData = await messageStore(data.value, "PAIRING", "BLE", true);
	console.log("aprray of jsssssssss", arrayOfJsonData);
	for (let i = 0; i < arrayOfJsonData.length; i++) {
		pairingActions(arrayOfJsonData[i], BLE);
	}
};
//SMART CONFIG SERVER SOCKET STARTING INTIALLY.....
export const serverSocket = async (ipAddress, serverPort) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.PAIRING,
		MODULE_NUMBER.pairing + 153,
		"CREATE SERVER SOCKET ON " + ipAddress + " PORT " + serverPort,
	);
	server = TcpSockets.createServer(async (socket) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 154,
			"SMART CONFIG SERVER SOCKET CREATED SUCCESSFULLY  " + socket,
		);
		device_ip = socket.remoteAddress;
		allsockets.push(socket);
		if (!numberOfClient) {
			numberOfClient = 1;
			EventEmitter.emit("pairingProcess", ROUTER);
			setRouterIp(socket.remoteAddress);
			setConnectionSuccess(true);
			initilizeMessageStore("PAIRING");

			serverSocketInstance = socket;
		}
	});
	server.listen(
		{
			port: serverPort,
			host: ipAddress,
		},
		(listen) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 155,
				"SMART CONFIG SERVER SOCKET LISTENING ON " +
					ipAddress +
					" PORT " +
					serverPort +
					" LISTENING STATUS " +
					listen,
			);
		},
	);
	server.listenerCount((listen) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 156,
			" SMART CONFIG SERVER SOCKET LISTENING STATUS " + listen,
		);
	});
	server.on("close", () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 157,
			"SMART CONFIG SERVER SOCKET CLOSED ",
		);
		// EventEmitter.emit("pairingFail", true);
		numberOfClient = 0;
	});
};
export const closeServerSocket = async () => {
	if (server?.listening) {
		var a = server.getConnections((err, con) => {});
		allsockets.forEach(async (sock) => {
			if (sock?.localPort) {
				sock.destroy();
			}
		});
		try {
			let status = await server.close();
		} catch (e) {}
	} else {
	}
};
export var messageTimeout;
const messageSendLoop = (frame, securityContext, retryTime, delayInMs) => {
	let tries = 0;
	sendMessageToDevice(frame, securityContext);
	messageTimeout = setInterval(() => {
		if (++tries == retryTime) {
			clearMessageSendLoop();
			saveConsole(
				LOG_TYPE[3],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 123,
				"PAIRING FAILED DUE TO DEVICE DIDN'T RESPONSE" + `FRAME ${frame} SEND ${tries} TIMES`,
			);

			EventEmitter.emit("exitAlertCrt", { state: "unlock" });
			EventEmitter.emit("pairingFail", true);
		} else {
			saveConsole(
				LOG_TYPE[3],
				CONSOLE_MODE.PAIRING,
				MODULE_NUMBER.pairing + 124,
				`PAIRING FRAME ${frame} SEND ${tries} TIMES`,
			);
			sendMessageToDevice(frame, securityContext);
		}
	}, delayInMs);
};

const clearMessageSendLoop = () => {
	if (messageTimeout) {
		clearInterval(messageTimeout);
	}
};

export const serverSocketManager = async () => {
	currentDataTransferMode = ROUTER;
	withorwithoutrouter = true;
	let frame = await factorydefault();
	messageSendLoop(frame, BLESECURITY, MESSAGE_RETRY_TIME, MESSAGE_ACK_WAIT_TIME);
	nextMessageIdTosend = 1;
	serverSocketInstance.on("data", async (rawData) => {
		var data = toArrayBuffer(rawData);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[3],
			MODULE_NUMBER.pairing + 158,
			"RECV DATA FROM SMART CONFIG SERVER SOCKET " + JSON.stringify(data),
		);
		var arrayOfJsonData = await messageStore(data, "PAIRING", "SOCKET", true);
		for (let i = 0; i < arrayOfJsonData.length; i++) {
			pairingActions(arrayOfJsonData[i], ROUTER);
		}
	});
	serverSocketInstance.on("close", () => {
		numberOfClient = 0;
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 159,
			"SMART CONFIG SERVER SOCKET CLOSED ",
		);
		var index = allsockets?.findIndex((soc) => {
			return soc.remotePort == serverSocketInstance.remotePort;
		});
		if (index != -1) {
			allsockets.splice(index, 1);
		}
	});
	serverSocketInstance.on("error", (error) => {
		saveConsole(
			LOG_TYPE[3],
			CONSOLE_MODE.PAIRING,
			MODULE_NUMBER.pairing + 160,
			"SMART CONFIG SERVER SOCKET ERROR " + error,
		);
		numberOfClient = 0;
		var index = allsockets?.findIndex((soc) => {
			return soc.remotePort == serverSocketInstance.remotePort;
		});
		if (index != -1) {
			allsockets.splice(index, 1);
		}
	});
};

export const updateAssociateDeviceInPairing = (assoDevice = []) => {
	associative_devices = assoDevice;
};
// ─── StyleSheet ───────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	/**
	 * heroZoneOuter:
	 *   position: "relative" so the absolute overlay can sit on top.
	 *   No overflow: "hidden" — we don't want to clip anything.
	 */
	heroZoneOuter: {
		position: "relative",
	},

	/**
	 * heroContentWrap:
	 *   This is the layer whose opacity we animate.
	 *   opacity prop is set inline: connectivity ? 1 : 0.35
	 */
	heroContentWrap: {
		// intentionally no extra styles — inherits from parent
	},

	/**
	 * disconnectOverlay:
	 *   Fills the entire heroZoneOuter, centred content.
	 *   pointerEvents="none" so taps still pass through to the faded content.
	 *   Does NOT have an opacity value — always fully visible.
	 */
	disconnectOverlay: {
		...StyleSheet.absoluteFillObject, // position absolute, inset 0
		justifyContent: "center",
		alignItems: "center",
		gap: 10,
		// No background tint — the design shows a clean overlay with just icon + text
	},

	disconnectText: {
		fontSize: 15,
		textAlign: "center",
		marginTop: 8,
	},

	deviceRow: {
		flexDirection: "row",
		width: "100%",
	},
});

export default SwitchScheduleComponent;
