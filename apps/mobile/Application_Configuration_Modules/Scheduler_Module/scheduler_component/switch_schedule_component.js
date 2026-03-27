import React, { useCallback, useEffect, useState, useRef, useLayoutEffect } from "react";
import {
	StyleSheet,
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
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import ToggleSwitch from "toggle-switch-react-native";
import SchedulePopUpComponent from "./schedule_pop_up_component";
import { isSpecificScheduleRunning, scheduleEndTime_Func } from "../Schedule_Operation";
import { elementProps } from "../../../helper/elementid";
import Globalstrings from "../../Localisation/Localisation";
import withPreventDoubleClick from "../../commonScreen/withPreventDoubleClick";
import { useDispatch, useSelector } from "react-redux";
import DialogService from "../../Component_Layer/DialogBox/popUpClass";
import Syncoff from "react-native-vector-icons/MaterialCommunityIcons";
import EditIconSVG from "../../commonAssets/svg/edit_svg";
import MenuBarComponent from "../../Component_Layer/Menu/menu_component";
import SwitchToggle from "react-native-switch-toggle";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, height } from "../../common_constants";
import ButtonComponent from "../../Component_Layer/Button/button_component";
import HeaderComponent from "../../Component_Layer/Header/header_component";
import {
	DEFAULT_LIGHT_DIMMER,
	FAN_CONTROL,
	INSTANT_DIMMER_FLAG,
	LIGHT_DIMMER,
	PRODUCT_TYPE,
} from "../../../constants";
import { useResponsive } from "./config";
import { BASEURL } from "../../api/base_url";
import { setONPanel } from "../../Utility_Layer/home_helper";
import ConnectionHandler from "../../Pairing_Communication_Module/Communication_Module/establish_Communication.js";
import { Formik } from "formik";
import * as Yup from "yup";
import BreadcrumbWithFilter from "../Components/BreadcrumbWithFilter";
import SwitchName from "../Components/SwitchName";
import PeriodicComponent from "../Components/PeriodicComponent";
import BACKGROUND_IMAGE from "../Components/addDeviceBg.png";
import { toastShow } from "../../screenComponents/All_toast";
import LottieView from "lottie-react-native";
import Timer from "../../commonAssets/svg/Timer_svg";
import DisconnectedSVG from "../../commonAssets/svg/DisconnectedSVG.js";
import BackIcon_Component from "../Components/backIcon_Component";
import LoaderComponent from "../../Component_Layer/LoaderPage/loader_component";
import Lock_SVG from "../../commonAssets/svg/lock_svg";
import ExpandIcon_SVG from "../../commonAssets/svg/expandIconSvg";
import { withPreventDoubleClickFunc } from "../../Service_Layer/NavigationService";
import {
	appEventEmitter,
	getDeviceTimeZone,
	refreshAnalytics,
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
	updatePanelInfo,
	apiService,
} from "@packages/shared";
import { getHoursInTimezone, getMinutesInTimezone } from "../../../Analytics/Utils.js";
import MetricsCard from "../../../components/switchInfoScreen/MetricsDisplay.js";

const PressableEx = withPreventDoubleClick(TouchableOpacity);
const MenuObj = [
	{ text_name: "Edit", icon_svg: <EditIconSVG /> },
	{ text_name: "Timer", icon_svg: <Timer /> },
	{ text_name: "Switch Lock", icon_svg: <Lock_SVG /> },
];

// ─── Variant helper ──────────────────────────────────────────────────────────
const getSwitchVariant = (switchData) => {
	const t = switchData?.switch_type;
	if (t === FAN_CONTROL) return "fan";
	if (t === LIGHT_DIMMER) return "dimmer";
	return "switch";
};

// ─── Speed / brightness level badge ──────────────────────────────────────────
const LevelBadge = ({ value, label, theme }) => (
	<View style={{ alignItems: "center" }}>
		<Text
			style={{
				fontSize: 34,
				fontFamily: FONT_FAMILY_BOLD,
				color: theme.primaryBrand,
				lineHeight: 38,
			}}
		>
			{value}
		</Text>
		<Text
			style={{
				fontSize: 9,
				fontFamily: FONT_FAMILY_REGULAR,
				color: theme.primaryBrand,
				letterSpacing: 1.4,
			}}
		>
			{label}
		</Text>
	</View>
);

// ─── Slider label row ─────────────────────────────────────────────────────────
const SliderLabel = ({ label, value, theme }) => (
	<View
		style={{
			flexDirection: "row",
			justifyContent: "space-between",
			alignItems: "center",
			marginBottom: 6,
		}}
	>
		<Text style={{ fontSize: 13, fontFamily: FONT_FAMILY_REGULAR, color: theme.primaryBrand }}>
			{label}
		</Text>
		{value != null && (
			<Text style={{ fontSize: 12, fontFamily: FONT_FAMILY_REGULAR, color: theme.textSecondary }}>
				{value}
			</Text>
		)}
	</View>
);

// ─── Metrics card ─────────────────────────────────────────────────────────────
// const MetricsCard = ({ periodic_values, theme, hpFromPx, rfFromPx, isTablet }) => (
// 	<View
// 		style={{
// 			width: "90%",
// 			alignSelf: "center",
// 			flexDirection: "row",
// 			alignItems: "center",
// 			justifyContent: "space-around",
// 			backgroundColor: theme.card1,
// 			paddingVertical: hpFromPx(isTablet ? 16 : 12),
// 			marginBottom: hpFromPx(14),
// 		}}
// 	>
// 		{[
// 			{
// 				icon: "⚡",
// 				label: "Current",
// 				val: periodic_values?.current != null ? `${periodic_values.current}A` : "20A",
// 			},
// 			{
// 				icon: "⏻",
// 				label: "Power",
// 				val: periodic_values?.power != null ? `${periodic_values.power}W` : "0.9kW",
// 			},
// 			{
// 				icon: "〜",
// 				label: "Voltage",
// 				val: periodic_values?.voltage != null ? `${periodic_values.voltage}V` : "120V",
// 			},
// 		].map((m, i, arr) => (
// 			<React.Fragment key={m.label}>
// 				<View style={{ alignItems: "center", flex: 1 }}>
// 					<Text style={{ fontSize: rfFromPx(16), marginBottom: 2 }}>{m.icon}</Text>
// 					<Text
// 						style={{
// 							fontSize: rfFromPx(10),
// 							color: theme.textSecondary,
// 							fontFamily: FONT_FAMILY_REGULAR,
// 						}}
// 					>
// 						{m.label}
// 					</Text>
// 					<Text
// 						style={{
// 							fontSize: rfFromPx(isTablet ? 15 : 13),
// 							color: theme.text,
// 							fontFamily: FONT_FAMILY_BOLD,
// 						}}
// 					>
// 						{m.val}
// 					</Text>
// 				</View>
// 				{i < arr.length - 1 && (
// 					<View style={{ width: 1, height: 30, backgroundColor: theme.divider1 }} />
// 				)}
// 			</React.Fragment>
// 		))}
// 	</View>
// );

// ─── Schedule card ────────────────────────────────────────────────────────────
const ScheduleCard = ({
	item,
	theme,
	app_theme,
	wpFromPx,
	hpFromPx,
	rfFromPx,
	isTablet,
	onPress,
	onToggle,
}) => {
	const date = new Date(item.selectedtime);
	const tz = PRODUCT_TYPE === "5" ? getDeviceTimeZone()?.timezone : null;
	const hour = tz ? getHoursInTimezone(date, tz) : date.getHours();
	const min = tz ? getMinutesInTimezone(date, tz) : date.getMinutes();
	const dh = ((hour + 11) % 12) + 1;
	const meridiem = hour >= 12 ? "PM" : "AM";
	const end = scheduleEndTime_Func(item.selectedtime, item.heatingduration);
	const durH = Math.trunc(item.heatingduration / 60);
	const durM = Math.trunc(item.heatingduration % 60);
	const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
	const isActive = item.enable_disable === 1;
	const on = item.toggle;
	const synced = item.synced !== false;
	const strike = !isActive && !synced ? "line-through" : "none";
	const tc = on ? theme.text : theme.textSecondary;

	return (
		<View
			style={{
				width: "90%",
				alignSelf: "center",
				borderRadius: 14,
				backgroundColor: theme.secondary,
				marginBottom: hpFromPx(10),
				overflow: "hidden",
				shadowColor: "#000",
				shadowOffset: { width: 0, height: 1 },
				shadowOpacity: 0.04,
				shadowRadius: 4,
				elevation: 2,
				opacity: isActive ? 1 : 0.55,
			}}
		>
			<PressableEx
				style={{ paddingHorizontal: wpFromPx(14), paddingVertical: hpFromPx(10) }}
				onPress={onPress}
			>
				{/* Duration row */}
				<View
					style={{
						flexDirection: "row",
						justifyContent: "space-between",
						alignItems: "center",
						marginBottom: 2,
					}}
				>
					<View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
						{item.repeat && <CalendarRepeatSVG />}
						{!synced && <Syncoff name="sync-off" size={13} color="red" />}
					</View>
					<Text
						style={{
							fontFamily: FONT_FAMILY_REGULAR,
							color: theme.textSecondary,
							fontSize: rfFromPx(10),
							textDecorationLine: strike,
						}}
					>
						{durH === 0 && durM === 0 ? Globalstrings.alwayson : ""}
						{durH >= 1 ? `${durH}h ` : ""}
						{durM >= 1 ? `${durM}m` : ""}
					</Text>
				</View>

				{/* Time + toggle */}
				<View
					style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
				>
					<Text
						style={{
							fontSize: rfFromPx(isTablet ? 26 : 20),
							fontFamily: FONT_FAMILY_BOLD,
							color: tc,
							textDecorationLine: strike,
							flex: 1,
							flexWrap: "wrap",
						}}
					>
						{dh}:{min > 9 ? min : `0${min}`} {meridiem}
						{" — "}
						{end.endHour}:{end.endMinute > 9 ? end.endMinute : `0${end.endMinute}`} {end.endMeridiem}
					</Text>
					<ToggleSwitch
						{...elementProps("Scheduler_Switch")}
						onColor={theme.primaryBrand}
						offColor={app_theme?.mode === "dark" ? "#000" : "rgba(242,242,242,1)"}
						animationSpeed={0}
						thumbOnStyle={{ backgroundColor: "#fff", elevation: 4 }}
						thumbOffStyle={{ backgroundColor: theme.primaryBrand, elevation: 4 }}
						isOn={on}
						size="medium"
						onToggle={onToggle}
					/>
				</View>

				{!synced && (
					<Text
						style={{
							color: "red",
							fontSize: rfFromPx(9),
							fontFamily: FONT_FAMILY_REGULAR,
							marginTop: 2,
						}}
					>
						{Globalstrings.YourScheduleIsNotSyncedWithYourDevice}
					</Text>
				)}

				{/* Days */}
				<View style={{ flexDirection: "row", gap: wpFromPx(7), marginTop: hpFromPx(8) }}>
					{DAYS.map((day, i) => {
						const sel = item.weekdays.includes(i);
						return (
							<View key={i} style={{ alignItems: "center" }}>
								{sel && (
									<View
										style={{
											width: 4,
											height: 4,
											borderRadius: 2,
											backgroundColor: on ? theme.primaryBrand : theme.textSecondary,
											marginBottom: 2,
										}}
									/>
								)}
								<Text
									style={{
										fontFamily: FONT_FAMILY_REGULAR,
										fontSize: rfFromPx(isTablet ? 11 : 9),
										color: sel ? (on ? theme.primaryBrand : theme.textSecondary) : theme.card3,
									}}
								>
									{day}
								</Text>
							</View>
						);
					})}
				</View>
			</PressableEx>
		</View>
	);
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const SwitchScheduleComponent = (props) => {
	const { theme } = useTheme();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const navigation = useNavigation();

	const [selectedSwitch, setSelectedSwitch] = useState(props?.switchData);
	const toggleFadeAnim = useRef(new Animated.Value(0)).current;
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

	const panelInfo = useSelector((s) => s.deviceDetails_state?.panel_info[props?.serial_no]);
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
		(item) => item.switch_id === props?.switchData?.switch_id,
	);
	const connectivity = useSelector(
		(s) => s.deviceStatus_state.connection[props.serial_no]?.connection || false,
	);
	const isTablet = useSelector((s) => s.ui_state.isTablet);
	const [AppLockOn, setAppLockOn] = useState(switchSetting?.app_switch_lock || false);

	const Dispatch = useDispatch();
	const dispatch = useDispatch();
	const refreshTimeoutRef = useRef(null);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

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

	// Effects
	useEffect(() => {
		if (switchSetting?.app_switch_lock !== undefined)
			setAppLockOn(switchSetting.app_switch_lock);
	}, [switchSetting?.app_switch_lock]);

	useEffect(() => {
		if (connectivity && onOffStatus !== undefined)
			Animated.timing(toggleFadeAnim, {
				toValue: 1,
				duration: 300,
				useNativeDriver: true,
			}).start();
		else toggleFadeAnim.setValue(0);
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
		if (refreshTimeoutRef.current) {
			clearTimeout(refreshTimeoutRef.current);
			refreshTimeoutRef.current = null;
		}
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

	const getSwitchDuration = async () => {
		let now = getCurrentEpoch();
		let dayStart =
			PRODUCT_TYPE == "5"
				? getDayStartEpoch(now, deviceInstallation?.timezone)
				: getDayStartEpoch(now);
		const payload = {
			device_id: props.associativeDevice[props.selectedDevice].device_Id,
			switchId: Number(selectedSwitch?.switch_id),
			node_type: "1",
			end_epoch: Math.floor(now / 1000),
			start_epoch:
				deviceInstallation?.installationEpoch > dayStart
					? Math.floor(deviceInstallation?.installationEpoch / 1000)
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
				device_id: props.associativeDevice[props.selectedDevice].device_Id,
				switch_id: data?.rly_id,
				is_dimmer_supported: selectedSwitch?.is_dimmer_supported,
				current_level: data?.current_level,
			},
		});
	};

	const toggleMenu = () => {
		if (!schedulePopUp) setShowMenu((p) => !p);
	};
	const handleNewSChedule = async () => {
		if (!(await props?.buttonClick())) setSchedulePopUp(true);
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
		} else props.toggleSwitch(hh, mm, index, currentToggleState, e);
	};

	const OnOffControl = (toggle, isConnected, isLoading) => {
		if (isLoading) return;
		if (isConnected) {
			if (props?.devRole != 3) {
				Vibration.vibrate([0, 70]);
				setONPanel(selectedSwitch.switch_id, toggle, props.selectedDevice);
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
		dimmerControlUpdate({ rly_id: selectedSwitch?.switch_id, current_level: value });
	};

	const handleNavigateMenu = async (idx) => {
		if (idx === 0) {
			await getSwitchTypes();
		} else if (idx === 1) {
			navigation.navigate("SettingConfiguration", {
				voltageType: "DurationForOn",
				serial_no: props.serial_no,
				relay_id: props?.switchData?.switch_id,
				access: props?.devRole,
			});
			setShowMenu(false);
		} else if (idx === 2) {
			navigation.navigate("SettingConfiguration", {
				voltageType: "SwitchLock",
				serial_no: props.serial_no,
				relay_id: props?.switchData?.switch_id,
				access: props?.devRole,
			});
			setShowMenu(false);
		}
	};

	const getSwitchTypes = async () => {
		setDeviceNameEditView(true);
		setLoader(true);
		const res = await apiService({ method: "get", url: "admin/get-switch-types", data: "" });
		if (res?.status >= 200 && res?.status <= 299) {
			const br = await apiService({
				url: `/users/get-hierarchy-details?hierarchy_id=${props.room_id}&device_id=${
					props.associativeDevice[props.selectedDevice].device_Id
				}`,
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
				device_id: props.associativeDevice[props.selectedDevice]?.device_Id,
				switchId: selectedSwitch?.switch_id,
				device_name: props.associativeDevice[props.selectedDevice]?.name,
				switch_name: selectedSwitch?.switch_name,
			}),
		);
		const br = await apiService({
			url: `/users/get-hierarchy-details?hierarchy_id=${props.room_id}&device_id=${
				props.associativeDevice[props.selectedDevice].device_Id
			}`,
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
			data: {
				device_id: props.associativeDevice[props.selectedDevice].device_Id,
				switch_id: val?.switch_id,
				name: val?.switch_name,
				switch_type: val?.switch_type,
				switch_image: val?.switch_image,
				is_dimmer_supported: val?.is_dimmer_supported,
				...(val?.is_dimmer_supported ? { current_level: DEFAULT_LIGHT_DIMMER } : {}),
			},
			method: "patch",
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
		if (loader) return <LoaderComponent />;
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
											/>
											{(props?.devRole == null || props?.devRole == "1") && (
												<View style={{ position: "absolute", bottom: 30, left: 0, right: 0 }}>
													<ButtonComponent buttonName="Save" onPress={handleSubmit} loader={false} />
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
			{showMenu && (
				<MenuBarComponent
					onClose={() => setShowMenu(false)}
					MenuObj={MenuObj}
					onPress={handleNavigateMenu}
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

			{/* Fixed header */}
			<HeaderComponent
				navigation={navigation}
				showMenu={showMenu}
				toggleMenu={toggleMenu}
				title={selectedSwitch?.switch_name}
				popup={{ schedulePopUp, isopenclose }}
			/>

			<ScrollView
				style={{ flex: 1 }}
				contentContainerStyle={{ flexGrow: 1 }}
				showsVerticalScrollIndicator={false}
			>
				{/* ── Zone A: beige hero ───────────────────────────────────── */}
				<View
					style={{
						backgroundColor: theme.colors.background,
						paddingHorizontal: wpFromPx(20),
						paddingTop: hpFromPx(8),
						paddingBottom: hpFromPx(12),
					}}
				>
					<View
						style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
					>
						{/* Device image */}
						<View>
							{loadingStatus && (
								<LottieView
									style={{
										position: "absolute",
										zIndex: 10,
										width: Platform.OS === "android" ? 190 : 140,
										height: "100%",
									}}
									source={require("../../commonAssets/lottie/sync1.json")}
									autoPlay
									resizeMode="contain"
								/>
							)}
							<View
								style={{
									width: wpFromPx(isTablet ? 185 : 140),
									height: hpFromPx(isTablet ? 185 : 145),
									opacity: connectivity ? 1 : 0.4,
								}}
							>
								<Image
									resizeMode="contain"
									style={{ width: "100%", height: "100%" }}
									source={{
										uri: `${BASEURL}devices/download-switch-image?file_name=${selectedSwitch?.switch_image}`,
									}}
								/>
							</View>
							{!connectivity && (
								<View
									style={{ position: "absolute", bottom: 6, left: 0, right: 0, alignItems: "center" }}
								>
									<Text
										style={{
											fontFamily: FONT_FAMILY_BOLD,
											fontSize: rfFromPx(10),
											color: theme.colors.red,
											textAlign: "center",
										}}
									>
										Connection lost
									</Text>
								</View>
							)}
						</View>

						{/* Right info column */}
						<View style={{ alignItems: "center", gap: hpFromPx(6) }}>
							{isFan && <LevelBadge value={currentLevel} label="SPEED LEVEL" theme={theme.colors} />}
							{isDimmer && (
								<LevelBadge value={`${currentLevel}%`} label="BRIGHTNESS" theme={theme.colors} />
							)}

							<View style={{ alignItems: "center" }}>
								<Text
									style={{
										fontFamily: FONT_FAMILY_BOLD,
										fontSize: rfFromPx(13),
										color: theme.colors.text,
									}}
								>
									Active Today
								</Text>
								{isProcessing ? (
									<Text
										style={{
											fontSize: rfFromPx(13),
											color: theme.colors.green,
											fontFamily: FONT_FAMILY_BOLD,
										}}
									>
										Fetching...
									</Text>
								) : (
									<View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
										<Text
											style={{
												fontSize: rfFromPx(isTablet ? 16 : 14),
												color: theme.colors.green,
												fontFamily: FONT_FAMILY_BOLD,
											}}
										>
											{energyConsumed || "3h 20m"}
										</Text>
										<TouchableOpacity onPress={handleNavigate}>
											<ExpandIcon_SVG />
										</TouchableOpacity>
									</View>
								)}
							</View>

							{/* ON/OFF toggle */}
							{connectivity ? (
								onOffStatus !== undefined ? (
									<Animated.View style={{ opacity: toggleFadeAnim }}>
										<SwitchToggle
											{...elementProps(`Switch_Toggle_${switch_index}`)}
											switchOn={onOffStatus || false}
											duration={400}
											onPress={() => {
												if (!AppLockOn) debouncedOnOff(!onOffStatus, connectivity, loadingStatus);
												else toastShow("App switch is locked.");
											}}
											containerStyle={{
												width: 70,
												height: 35,
												borderRadius: 18,
												padding: 3,
												opacity: AppLockOn ? 0.5 : 1,
											}}
											circleStyle={{ width: 27, height: 27, borderRadius: 14 }}
											circleColorOff={theme.colors.primaryBrand}
											circleColorOn="white"
											backgroundColorOn={theme.colors.primaryBrand}
											backgroundColorOff={app_theme?.mode === "dark" ? "#000" : "#E6EBEC"}
										/>
									</Animated.View>
								) : null
							) : (
								<View style={{ alignItems: "center" }}>
									<DisconnectedSVG />
									<Text style={{ fontSize: 10, color: theme.colors.red }}>Disconnected</Text>
								</View>
							)}

							{switchSetting?.lock_on && <Lock_SVG />}
						</View>
					</View>

					{/* Fan slider */}
					{isFan && (
						<View style={{ marginTop: hpFromPx(10) }}>
							<SliderLabel label="Speed adjustment" theme={theme.colors} />
							<DimmerSlider
								connectivity={
									connectivity &&
									onOffStatus &&
									currentSwitch?.switch_type === FAN_CONTROL &&
									(props?.devRole == 1 || props?.devRole == null || props?.devRole == 2)
								}
								conrtolType={selectedSwitch?.switch_type}
								initialValue={currentLevel}
								onValueChange={onSliderValueChange}
								onValueChangeComplete={onSliderValueChangeComplete}
							/>
						</View>
					)}

					{/* Dimmer slider */}
					{isDimmer && (
						<View style={{ marginTop: hpFromPx(10) }}>
							<SliderLabel
								label="Brightness adjustment"
								value={`${currentLevel}%`}
								theme={theme.colors}
							/>
							<DimmerSlider
								connectivity={
									connectivity &&
									onOffStatus &&
									currentSwitch?.switch_type === LIGHT_DIMMER &&
									(props?.devRole == 1 || props?.devRole == null || props?.devRole == 2)
								}
								conrtolType={selectedSwitch?.switch_type}
								initialValue={currentLevel}
								onValueChange={onSliderValueChange}
								onValueChangeComplete={onSliderValueChangeComplete}
							/>
						</View>
					)}
				</View>

				{/* ── Zone B: white sheet ──────────────────────────────────── */}
				<View
					style={{
						backgroundColor: theme.colors.secondary,
						borderTopLeftRadius: 22,
						borderTopRightRadius: 22,
						paddingTop: hpFromPx(16),
						// KEY: minHeight ensures white sheet always fills the screen,
						// preventing the beige/grey background from bleeding through.
						minHeight: height * 0.75,
					}}
				>
					{/* Metrics */}
					{settingsDetails?.periodic_on_off ? (
						<MetricsCard
							theme={theme.colors}
							associativeDevice={props.associativeDevice}
							switchData={panelInfo?.switches?.[switch_index]}
							isTablet={isTablet}
						/>
					) : (
						<></>
					)}

					{/* Schedule header */}
					<View
						style={{
							flexDirection: "row",
							justifyContent: "space-between",
							alignItems: "center",
							paddingHorizontal: wpFromPx(20),
							marginBottom: hpFromPx(12),
						}}
					>
						<Text
							style={{
								fontSize: rfFromPx(isTablet ? 17 : 15),
								fontFamily: FONT_FAMILY_BOLD,
								color: theme.colors.text,
							}}
						>
							Smart Schedule
						</Text>
						<View
							style={{
								flexDirection: "row",
								backgroundColor: theme.colors.card2,
								borderRadius: 18,
								overflow: "hidden",
							}}
						>
							<TouchableOpacity
								style={{
									paddingHorizontal: wpFromPx(14),
									paddingVertical: hpFromPx(6),
									borderRadius: 18,
									backgroundColor: isMySchedule ? theme.colors.primaryBrand : "transparent",
								}}
								onPress={() => setIsMySchedule(true)}
							>
								<Text
									style={{
										fontFamily: FONT_FAMILY_REGULAR,
										fontSize: rfFromPx(11),
										color: isMySchedule ? "#fff" : theme.colors.text,
									}}
								>
									Yours
								</Text>
							</TouchableOpacity>
							<TouchableOpacity
								style={{
									paddingHorizontal: wpFromPx(14),
									paddingVertical: hpFromPx(6),
									borderRadius: 18,
									backgroundColor: !isMySchedule ? theme.colors.primaryBrand : "transparent",
								}}
								onPress={() => {
									setIsMySchedule(false);
									props.Otherschedulesclick();
								}}
							>
								<Text
									style={{
										fontFamily: FONT_FAMILY_REGULAR,
										fontSize: rfFromPx(11),
										color: !isMySchedule ? "#fff" : theme.colors.text,
									}}
								>
									Others
								</Text>
							</TouchableOpacity>
						</View>
					</View>

					{/* Schedule cards / empty state */}
					{filteredSchedule.length === 0 ? (
						<View
							style={{
								alignItems: "center",
								justifyContent: "center",
								paddingVertical: hpFromPx(50),
							}}
						>
							<Text
								style={{
									fontFamily: FONT_FAMILY_REGULAR,
									fontSize: rfFromPx(13),
									color: theme.colors.textSecondary,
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
								theme={theme.colors}
								app_theme={app_theme}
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

					{/* Bottom padding so last card is not hidden behind FAB */}
					<View style={{ height: hpFromPx(90) }} />
				</View>
			</ScrollView>

			{/* FAB */}
			{(props?.devRole == 1 || props?.devRole == null || props?.devRole == 2) && (
				<View
					style={{ position: "absolute", bottom: hpFromPx(24), right: wpFromPx(24), zIndex: 99 }}
				>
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
						<Text style={{ fontSize: 26, color: "#fff", lineHeight: 30, marginTop: -1 }}>+</Text>
					</TouchableOpacity>
				</View>
			)}
		</SafeAreaView>
	);
};

export default SwitchScheduleComponent;
