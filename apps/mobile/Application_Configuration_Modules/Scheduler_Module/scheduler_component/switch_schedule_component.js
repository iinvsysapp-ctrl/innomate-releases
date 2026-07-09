import {
	SafeAreaView,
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
import Globalstrings from "../../Localisation/Localisation";
import { useDispatch, useSelector } from "react-redux";
import EditIconSVG from "../../commonAssets/svg/edit_svg";
import MenuBarComponent from "../../Component_Layer/Menu/menu_component";
import { FONT_FAMILY_BOLD, FONT_FAMILY_REGULAR, height } from "../../common_constants";
import ButtonComponent from "../../Component_Layer/Button/button_component";
import {
	DEFAULT_LIGHT_DIMMER,
	energy_id_Param,
	FAN_CONTROL,
	INSTANT_DIMMER_FLAG,
	LIGHT_DIMMER,
	THERMOSTAT,
	threePhase_energy_id_Param,
} from "../../../constants";
import { useResponsive } from "./config";
import { Formik } from "formik";
import * as Yup from "yup";
import BreadcrumbWithFilter from "../Components/BreadcrumbWithFilter";
import SwitchName from "../Components/SwitchName";
// import BACKGROUND_IMAGE from "../Components/addDeviceBg.png";
import { toastShow } from "../../screenComponents/All_toast";
import Timer from "../../commonAssets/svg/Timer_svg";
import BackIcon_Component from "../Components/backIcon_Component";
import LoaderComponent from "../../Component_Layer/LoaderPage/loader_component";
import Lock_SVG from "../../commonAssets/svg/lock_svg";
import { withPreventDoubleClickFunc } from "../../Service_Layer/NavigationService";
import {
	appEventEmitter,
	DURATION,
	filterMenuByDeviceData,
	getDeviceTimeZone,
	getMenuConfig,
	hasEmoji,
	ir_command_control,
	isSpecificScheduleRunning,
	KebabMenuIcon,
	NoConnection,
	queryTemperature,
	refreshAnalytics,
	removePendingSetting,
	setONPanel,
	thermoStatSettings,
	updateDeviceSettings,
	useTheme,
	elementProps,
	setDimmerLevel,
	displayValue,
	getCurrentEpoch,
	getDayStartEpoch,
	getSwitchDurationAPI,
	getUserBasedPayload,
	setAnalyticsCard,
	updatePanelInfo,
	apiService,
	hasSpecialChar,
	setSettingsInfo,
	SETTINGS_KEY,
	DialogService,
	getFilteredSwitchType,
	getRequiredSwitchTypes,
	NetworkErrorScreen,
	log,
	setDimmerUpdateFromMe,
	queryPeriodic,
	saveConsole,
} from "@packages/shared";
import { sendMessage } from "../../Pairing_Communication_Module/messageSender/messageSender.js";
import ActiveTodayCard from "../../../components/switchInfoScreen/ActiveTodayCard.js";
import MetricsCard from "../../../components/switchInfoScreen/MetricsDisplay.js";
import ScheduleCard from "../../../components/switchInfoScreen/ScheduleCard.js";
import ScheduleHeader from "../../../components/switchInfoScreen/SchedulerHeader.js";
import HeaderComponent from "../../../components/header_component.js";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

// ─── Variant helper ───────────────────────────────────────────────────────────
const getSwitchVariant = (switchData) => {
	const t = switchData?.switch_type;
	if (t === FAN_CONTROL) return "fan";
	if (t === LIGHT_DIMMER) return "dimmer";
	return "switch";
};

import ThermostatModes from "../../../components/switchInfoScreen/ThermostatModes.js";
import DeviceDetailCard from "../../../components/switchInfoScreen/DeviceDetailCard.js";
import SetTemperatureModal from "../../../components/switchInfoScreen/SetTemperatureModal.js";
import FloatInfoComp from "../../../components/FloatComp/float_info_comp.js";
import MotionSensorCard from "../../../components/switchInfoScreen/motionSensorCard.js";
import MultiSensorCard from "../../../components/switchInfoScreen/multiSensorCard.js";
import { MOBILE_SCREEN_PADDING } from "../../../utils/Utils.js";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing.js";
import { DEVICE_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants.js";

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
	const [selectedSwitch, setSelectedSwitch] = useState(props?.switchData || {});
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
	const [setTempModalVisible, setSetTempModalVisible] = useState(false);
	const [error, setError] = useState(null);
	// const setTemperature = switchSetting?.setpoint_sts ?? periodicStatus?.setpoint_sts;
	const [dimmerValue, setDimmerValue] = useState(
		selectedSwitch?.current_level ?? DEFAULT_LIGHT_DIMMER,
	);

	console.log("selectedSwitch?.current_level", JSON.stringify(selectedSwitch));

	// ── NEW STATE: IR modal visibility ────────────────────────────────────────
	const [irModalVisible, setIrModalVisible] = useState(false);
	// ─────────────────────────────────────────────────────────────────────────

	const sense_type = selectedSwitch?.sense_type?.[0] ?? 0;
	// const sense_type = 3;

	// const irsupport = 1;

	const toggleFadeAnim = useRef(new Animated.Value(0)).current;
	const refreshTimeoutRef = useRef(null);
	const relayId = props?.switchData?.switch_id;

	// ── Selectors ─────────────────────────────────────────────────────────────
	const panelInfo = useSelector((s) => s.deviceDetails_state?.panel_info[props?.serial_no]);

	const currentSwitch = panelInfo?.switches?.find(
		(sw) => sw.switch_id === String(props?.switchData?.switch_id),
	);
	const DeviceName = panelInfo?.name ?? props.deviceName;
	const switchType = currentSwitch?.switch_type ?? props?.switchData?.switch_type;
	const loading_status = useSelector(
		(s) =>
			s.deviceStatus_state?.deviceLoader?.[props?.serial_no]?.[props?.switchData?.switch_id],
	);
	const periodicStatus = useSelector(
		(state) =>
			state.deviceStatus_state?.periodic_data?.[props?.serial_no]?.[props?.switchData?.switch_id],
	);
	const tempStatus = periodicStatus?.temperQueryStatus ? periodicStatus?.temp : null;
	const tempAvailable = tempStatus !== null && tempStatus != 255;

	const onOffStatus = useSelector(
		(s) => s.deviceStatus_state.onOffState?.[props?.serial_no]?.[props?.switchData?.switch_id],
	);
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data[props?.serial_no]);
	const switchSetting = settingsDetails?.[props?.switchData?.switch_id || 1] || false;
	const switch_index = panelInfo?.switches?.findIndex(
		(i) => i.switch_id === props?.switchData?.switch_id,
	);
	const nodeType = panelInfo?.node_type ?? props?.nodeType;
	const productId = props?.associativeDevice?.product_id;
	const energy_id = panelInfo?.switches?.[switch_index]?.enrg_id;
	const hasValidEnergyId =
		energy_id != null &&
		energy_id != undefined &&
		energy_id != 0 &&
		energy_id != "0" &&
		energy_id != "" &&
		energy_id != "undefined";

	const baseMenu = getMenuConfig(productId);

	const menuConfig =
		productId == "9" ? filterMenuByDeviceData(baseMenu, props?.switchData) : baseMenu;

	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection[props?.serial_no]?.connection || false,
	);

	const deviceInstallation =
		props?.deviceInstallation && Object.keys(props.deviceInstallation).length > 0
			? props.deviceInstallation
			: getDeviceTimeZone();

	const variant = getSwitchVariant(selectedSwitch);
	const isFan = variant === "fan";
	const isDimmer = variant === "dimmer";
	const currentLevel = currentSwitch?.current_level ?? DEFAULT_LIGHT_DIMMER;
	const loadingStatus = loading_status || false;

	// Node type (thermostat check)
	const isThermostat = productId == "9";

	// Slider connectivity — thermostat has its own 5-step slider; keep same logic otherwise
	const isValidSwitchType = [LIGHT_DIMMER, FAN_CONTROL, THERMOSTAT].includes(
		currentSwitch?.switch_type,
	);

	const isValidRole = [1, 2].includes(Number(props?.devRole)) || props?.devRole == null;
	let showOnoff = !isThermostat ? onOffStatus : true;
	const sliderConnectivity =
		connectivity && !loadingStatus && showOnoff && isValidSwitchType && isValidRole;

	const RegistrationvalidationSchema = Yup.object().shape({
		switch_name: Yup.string()
			.required("Switch name is required")
			.max(25, "Max 25 characters allowed")
			.test("no-special-char", "Special characters are not allowed", (value) => {
				if (!value) return true;
				return !hasSpecialChar(value);
			})
			.test("no-emoji", "Emojis are not allowed", (value) => {
				if (!value) return true;
				return !/[\p{Extended_Pictographic}]/u.test(value);
			}),
		switch_type: Yup.string().required("Switch type is required"),
	});
	const fetchMetrics = async (enrg_id, serial_no, node_type = 1) => {
		try {
			let enrg_desired_ID =
				productId == "6" || productId == "1"
					? 1
					: node_type == 4
					? threePhase_energy_id_Param[enrg_id] || threePhase_energy_id_Param[1]
					: energy_id_Param[enrg_id] || energy_id_Param[0];
			const { frame, trancact, data } = await queryPeriodic(
				enrg_desired_ID,
				productId,
				node_type,
			);
			sendMessage(frame, serial_no, undefined, undefined, undefined, 47, trancact, data);
		} catch (error) {
			saveConsole(
				"fetchMetrics Error",
				{ enrg_id, serial_no, node_type, error: error.message },
				"",
				"",
			);
		}
	};
	useEffect(() => {
		const fetchTemperature = async () => {
			if (productId == "6" || productId == "1") {
				const { frame } = await queryTemperature();
				sendMessage(frame, props?.serial_no, undefined, undefined, undefined, 47);
			}
		};
		fetchMetrics(energy_id, props?.serial_no, nodeType);
		fetchTemperature();
	}, []);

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
		// appEventEmitter.on("dimmer_control_update", dimmerControlUpdate);
		return () => {
			appEventEmitter.off("refresh_analytics_update_status", refreshAnalyticsStatus);
			// appEventEmitter.off("dimmer_control_update", dimmerControlUpdate);
			clearTimeout(refreshTimeoutRef.current);
		};
	}, []);

	useEffect(() => {
		const newValue = settingsDetails?.[relayId]?.current_level;
		setDimmerValue((prev) => (prev !== newValue ? newValue : prev));
	}, [settingsDetails, relayId]);

	// ── Handlers ──────────────────────────────────────────────────────────────
	const getSwitchDuration = async () => {
		const now = getCurrentEpoch();
		const dayStart = getDayStartEpoch(now, deviceInstallation?.timezone);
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
		try {
			await apiService({
				url: "users/dimmer_controller_update",
				data: {
					device_id: props.associativeDevice?.device_Id,
					switch_id: data?.rly_id,
					is_dimmer_supported: selectedSwitch?.is_dimmer_supported,
					current_level: data?.current_level,
				},
			});
		} catch (error) {
			log.err("dimmerControlUpdate: failed to update dimmer control", error);
		}
	};

	const handleNewSChedule = async () => {
		if (productId == "9") {
			return toastShow("This feature is currently not supported on your device.");
		}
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
		if (isConnected) {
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
		if (productId != "9") {
			const { frame, trancact } = await setDimmerLevel(data);
			setDimmerUpdateFromMe(true);
			sendMessage(frame, props?.serial_no, undefined, undefined, undefined, 80, trancact, data);
		} else {
			const frameData = {
				fan_speed: value,
				paramId: 1,
				setorquery: 1,
			};
			const { frame, trancact } = await thermoStatSettings(frameData);
			sendMessage(frame, props?.serial_no, undefined, undefined, undefined, 84, trancact);
		}
	};

	const onSliderValueChangeComplete = async (value) => {
		try {
			if (!INSTANT_DIMMER_FLAG) {
				if (productId != "9") {
					const data = {
						rly_id: relayId,
						current_level: value,
						app_id: props?.appid,
						percent_type: selectedSwitch?.switch_type == LIGHT_DIMMER ? 0 : 1,
					};
					const { frame, trancact } = await setDimmerLevel(data);
					setDimmerUpdateFromMe(true);
					sendMessage(frame, props?.serial_no, undefined, undefined, undefined, 80, trancact, data);
				} else {
					const frameData = {
						fan_speed: value,
						paramId: 1,
						setorquery: 1,
					};
					const { frame, trancact } = await thermoStatSettings(frameData);
					sendMessage(frame, props?.serial_no, undefined, undefined, undefined, 84, trancact);
				}
			}
			const relayIdLocal = props?.switchData?.switch_id;

			if (productId != 9) {
				Dispatch(
					updateDeviceSettings({
						serial_no: props?.serial_no,
						relayId: relayIdLocal,
						settings: { current_level: value },
					}),
				);

				dimmerControlUpdate({ rly_id: selectedSwitch?.switch_id, current_level: value });
			} else {
				setSettingsInfo({
					deviceId: props.associativeDevice?.device_Id,
					paramId: 1,
					key: SETTINGS_KEY.FAN_SPEED,
					value: value,
				});
				Dispatch(
					updateDeviceSettings({
						serial_no: props?.serial_no,
						relayId: relayIdLocal,
						settings: { fan_speed_sts: value },
					}),
				);
			}
		} catch (e) {
			log.err("dimmer value update", { message: e?.message, stack: e?.stack, name: e?.name });
		}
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
			if (item.label === "Lock Mode") {
				return {
					label: "Lock Mode",
					icon: Lock_SVG,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "Lock Mode",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}
			if (item.label === "Eco Mode") {
				return {
					label: item.label,
					icon: item.icon,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "EcoMode",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}
			if (item.label === "Sleep Mode") {
				return {
					label: item.label,
					icon: item.icon,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "SleepMode",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}

			if (item.label === "Cooling Valve") {
				return {
					label: item.label,
					icon: item.icon,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "CoolingValve",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}

			if (item.label === "Low Temperature Setting") {
				return {
					label: item.label,
					icon: item.icon,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "LowTemperature",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}
			if (item.label === "Low Temperature Setting") {
				return {
					label: item.label,
					icon: item.icon,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "LowTemperature",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}
			if (item.label === "Display Temperature") {
				return {
					label: item.label,
					icon: item.icon,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "DisplayTemp",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}
			if (item.label === "Display Temperature") {
				return {
					label: item.label,
					icon: item.icon,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "DisplayTemp",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}
			if (item.label === "Button Lock") {
				return {
					label: item.label,
					icon: item.icon,
					onPress: () => {
						navigation.navigate("SettingConfiguration", {
							voltageType: "ButtonLock",
							serial_no: props.serial_no,
							relay_id: props?.switchData?.switch_id,
							access: props?.devRole,
						});
						setShowMenu(false);
					},
				};
			}
		})
		.filter(Boolean);

	const getSwitchTypes = async () => {
		setDeviceNameEditView(true);
		setLoader(true);
		setError(null);
		try {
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
					const requiredTypes =
						productId == "5" && selectedSwitch?.is_dimmer_supported
							? getRequiredSwitchTypes(DEVICE_TYPE.DIMMER)
							: panelInfo?.switches?.[switch_index]?.is_sense_sup &&
							  panelInfo?.switches?.[switch_index]?.sense_type?.includes(3)
							? getRequiredSwitchTypes(DEVICE_TYPE.IR_SENSOR)
							: panelInfo?.switches?.[switch_index]?.is_sense_sup &&
							  panelInfo?.switches?.[switch_index]?.sense_type?.includes(2)
							? getRequiredSwitchTypes(DEVICE_TYPE.MOTION_SENSOR)
							: panelInfo?.switches?.[switch_index]?.is_sense_sup &&
							  panelInfo?.switches?.[switch_index]?.sense_type?.includes(4)
							? getRequiredSwitchTypes(DEVICE_TYPE.MULTI_SENSOR)
							: panelInfo?.switches?.[switch_index]?.is_sense_sup &&
							  panelInfo?.switches?.[switch_index]?.sense_type?.includes(1)
							? getRequiredSwitchTypes(DEVICE_TYPE.WATER_SENSOR)
							: null;

					setFilterList(getFilteredSwitchType(res?.data?.SwitchTypes, requiredTypes));

					setShowMenu(false);
				}
			}
		} catch (err) {
			setError(err);
		} finally {
			setLoader(false);
		}
	};

	const handleNavigate = async () => {
		try {
			Dispatch(
				setAnalyticsCard({
					cardData: DURATION,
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
		} catch (error) {
			log.err("handleNavigate: failed to fetch hierarchy details", error);
		}
	};

	const switchInfoSubmitFuc = async (val) => {
		if (hasEmoji(val.switch_name)) {
			toastShow("Panel name cannot accept emoji");
			return;
		}
		try {
			const res = await apiService({
				url: "v3/devices/update-switch-name",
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
		} catch (error) {
			log.err("switchInfoSubmitFuc: failed to update switch name", error);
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
			<SafeAreaView
				{...elementProps("switch_schedule_component_Container")}
				style={{
					flex: 1,
					backgroundColor: theme.colors.background,
				}}
			>
				<KeyboardAvoidingView
					style={{ flex: 1 }}
					behavior={Platform.OS === "ios" ? "padding" : "height"}
				>
					{/* <ImageBackground source={BACKGROUND_IMAGE} style={{ flex: 1 }} resizeMode="cover">
						<BackIcon_Component
							navigation={navigation}
							title="Edit Switch"
							onPress={() => setDeviceNameEditView(false)}
						/> */}
					<HeaderComponent
						{...elementProps("EditSwitch_Header")}
						navigation={{
							...navigation,
							goBack: () => setDeviceNameEditView(false),
						}}
						title={"Edit Switch"}
					/>
					<View
						style={{
							flex: 1,
							width: "100%",
							alignSelf: "center",
							paddingHorizontal: MOBILE_SCREEN_PADDING,
						}}
					>
						<ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
							<NetworkErrorScreen
								loading={loader}
								error={error}
								onRetry={getSwitchTypes}
								theme={theme}
							>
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
												productId={productId}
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
							</NetworkErrorScreen>
						</ScrollView>
					</View>
					{/* </ImageBackground> */}
				</KeyboardAvoidingView>
			</SafeAreaView>
		);
	}

	// ─── Main view ────────────────────────────────────────────────────────────
	return (
		<SafeAreaView
			style={{
				flex: 1,
				backgroundColor: theme.colors.background,
				// paddingHorizontal: wpFromPx(MOBILE_SCREEN_PADDING),
			}}
		>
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
					<View style={{ paddingHorizontal: wpFromPx(MOBILE_SCREEN_PADDING) }}>
						{/* ── DeviceDetailCard ── */}
						<DeviceDetailCard
							selectedSwitch={selectedSwitch}
							serial_no={props.serial_no}
							switchType={switchType}
							DeviceName={DeviceName}
							onOffStatus={onOffStatus}
							connectivity={connectivity}
							loadingStatus={loadingStatus}
							dimmerValue={dimmerValue}
							currentLevel={currentLevel}
							settingsDetails={settingsDetails}
							relayId={relayId}
							panelInfo={panelInfo}
							tempStatus={tempStatus}
							tempAvailable={tempAvailable}
							AppLockOn={AppLockOn}
							switchSetting={switchSetting}
							productId={productId}
							isFan={isFan}
							isDimmer={isDimmer}
							isTablet={isTablet}
							nodeType={nodeType}
							debouncedOnOff={debouncedOnOff}
							onSliderValueChange={onSliderValueChange}
							onSliderValueChangeComplete={onSliderValueChangeComplete}
							toastShow={toastShow}
							wpFromPx={wpFromPx}
							hpFromPx={hpFromPx}
							rfFromPx={rfFromPx}
							theme={theme}
							toggleFadeAnim={toggleFadeAnim}
							sliderConnectivity={sliderConnectivity}
							onTempBadgePress={() => {
								if (sliderConnectivity) {
									setSetTempModalVisible(true);
								}
							}}
							sensType={sense_type}
							switch_index={switch_index}
						/>

						{!connectivity && (
							<View style={styles.disconnectOverlay} pointerEvents="none">
								<NoConnection size={52} color={theme.colors.redLight} />
								<Text
									style={[
										styles.disconnectText,
										{ fontFamily: FONT_FAMILY_BOLD, color: theme.colors.redLight },
									]}
								>
									Device connection lost
								</Text>
							</View>
						)}

						<View
							style={{
								backgroundColor: theme.colors.background,
								paddingTop: hpFromPx(10),
								minHeight: height * 0.7,
							}}
						>
							{panelInfo?.switches?.[switch_index]?.sense_type?.includes(2) &&
								panelInfo?.switches?.[switch_index]?.is_sense_sup && (
									<MotionSensorCard theme={theme} />
								)}

							{/* Active Today */}
							{productId != "9" ? (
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
							) : null}

							{panelInfo?.switches?.[switch_index]?.sense_type?.includes(1) &&
								panelInfo?.switches?.[switch_index]?.is_sense_sup && <FloatInfoComp />}

							{/* Metrics */}
							{settingsDetails?.periodic_on_off ? (
								<View
									style={{
										marginVertical: hpFromPx(10),
										borderRadius: BORDER_RADIUS.sm,
										overflow: "hidden",
									}}
								>
									<MetricsCard
										theme={theme}
										serial_no={props.serial_no}
										switchData={panelInfo?.switches?.[switch_index]}
										panelInfo={panelInfo}
										wpFromPx={wpFromPx}
										hpFromPx={hpFromPx}
										rfFromPx={rfFromPx}
										isTablet={isTablet}
										// Pass nodeType so MetricsCard can render thermostat content
										productId={productId}
										hasValidEnergyId={hasValidEnergyId}
									/>
								</View>
							) : null}

							{/* Thermostat Modes section */}
							{isThermostat && (
								<ThermostatModes
									theme={theme}
									wpFromPx={wpFromPx}
									hpFromPx={hpFromPx}
									rfFromPx={rfFromPx}
									isTablet={isTablet}
									settingsDetails={settingsDetails}
									serial_no={props.serial_no}
									switchData={panelInfo?.switches?.[switch_index]}
									connectivity={sliderConnectivity}
									deviceId={props.associativeDevice?.device_Id}
								/>
							)}

							<View style={{ flex: 1 }}>
								<ScrollView
									showsVerticalScrollIndicator={false}
									contentContainerStyle={{ paddingBottom: hpFromPx(150) }}
								>
									{panelInfo?.switches?.[switch_index]?.sense_type?.includes(4) &&
										panelInfo?.switches?.[switch_index]?.is_sense_sup && (
											<MultiSensorCard
												theme={theme}
												serial_no={props.serial_no}
												switchData={panelInfo?.switches?.[switch_index]}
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
												onDelete={async () => {
													console.error(
														"Delete schedule item",
														props?.devRole == null && item.appid != null,
														item.appid,
														props.appid,
													);
													if (props?.devRole == null && item.appid != null) {
														DialogService.show({
															model: 3,
															title: "Delete Schedule",
															desc: "Are you sure you want to delete this schedule?",
															but1Text: "Cancel",
															but2Text: "Delete",
															but1Func: () => {},
															but2Func: () => handleDelete(item.index, item.id),
														});
													} else toastShow(Globalstrings.CanModifyOtherUserSchedule);
												}}
												access={props?.devRole}
											/>
										))
									)}
								</ScrollView>
							</View>
						</View>
					</View>
				</View>
			</View>

			{/* ── IR Remote Modal — mounts only when irsupport == 1 ── */}

			{/* ─────────────────────────────────────────────────────── */}

			{/* FAB */}
			{(props?.devRole == 1 || props?.devRole == null || props?.devRole == 2) && (
				<View style={{ position: "absolute", bottom: 24, right: 24, zIndex: 99 }}>
					<TouchableOpacity
						{...elementProps("SwitFchScheduleComponent_NewSChedule_Button")}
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
			<SetTemperatureModal
				visible={setTempModalVisible}
				onClose={() => setSetTempModalVisible(false)}
				currentTemp={switchSetting?.setpoint_sts ?? 24}
				theme={theme}
				rfFromPx={rfFromPx}
				hpFromPx={hpFromPx}
				wpFromPx={wpFromPx}
				serial_no={props.serial_no}
				deviceId={props.associativeDevice?.device_Id}
			/>
		</SafeAreaView>
	);
};

// ─── StyleSheet ───────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
	heroZoneOuter: {
		position: "relative",
	},
	heroContentWrap: {},
	disconnectOverlay: {
		...StyleSheet.absoluteFillObject,
		justifyContent: "center",
		alignItems: "center",
		gap: 10,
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
