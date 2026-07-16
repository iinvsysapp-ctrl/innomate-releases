import React, { useState, useEffect, useRef } from "react";
import {
	View,
	Text,
	StyleSheet,
	ScrollView,
	TextInput,
	KeyboardAvoidingView,
	Platform,
	SafeAreaView,
	TouchableWithoutFeedback,
	TouchableOpacity,
	Keyboard,
	Dimensions,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { AuthContext } from "../../../Store/context";
import { sendMessage } from "../../../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import {
	auto_OnOff_Temperature,
	lock_mode,
	panel_energy_id,
	PeriodicSetMsg,
	useTheme,
	Energy_Configuration_Feature,
	getAllSwitchDetails_Temp,
	setSwitchesDetails_Temp,
	setTransaction_info,
	apiService,
	updateDeviceSettings,
	updateMultipleDeviceSettings,
	let_quiet_mode,
	EcoModeIcon,
	SleepIcon,
	ValveIcon,
	TemperatureIcon,
	thermoStatSettings,
	SETTINGS_KEY,
	elementProps,
	saveConsole,
	MARGIN,
	socketioEmit_Events,
	setSettingsInfo,
	appEventEmitter,
	LockIcon,
	WarningIcon,
	isAnyScheduleEnabled,
	disableAllSchedules,
	DialogService,
	LOW_TEMP_RANGE,
} from "@packages/shared";
import ToggleSwitch from "toggle-switch-react-native";
import HeaderComponent from "../../../components/header_component";
import { toastShow } from "../../../Application_Configuration_Modules/screenComponents/All_toast";
import { FONT_FAMILY_BOLD } from "../../../Application_Configuration_Modules/common_constants";
import { findIndexConfig } from "../../../Application_Configuration_Modules/Logic_Layer/logicMethod";
import { useResponsive } from "../../../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, height } from "../../../config/theme";
import ButtonComponent from "../../../components/btn_Component";
import TimeZoneDropdown from "../../../components/TimeZoneDropdown";
import LottieView from "lottie-react-native";
import { Energy_Saving_Config, PRODUCT_TYPE } from "../../../constants";
import Globalstrings from "../../../Application_Configuration_Modules/Localisation/Localisation";
import {
	Energy_Mode1_svg,
	Energy_Mode2_svg,
	Energy_Mode3_svg,
} from "../../../Application_Configuration_Modules/screenComponents/Energy_Saving_Components";
import { BORDER_RADIUS } from "@packages/shared/theme/base/spacing";
import { MOBILE_SCREEN_PADDING } from "../../../utils/Utils";
import RetrySocketMsg_Timer from "@packages/shared/src/commonService/communicationModule/helper/communicationRetryHelper";
import TemperatureSlider from "./TemperatureSlider";
// ── Extracted component ───────────────────────────────────────────────────────

// ─── Inline icon components for new thermostat settings ──────────────────────
// Using Text-based emoji fallbacks; replace with your SVG icon assets as needed.

const AutoFanIcon = ({ size = 20, color = "#C9A876" }) => (
	<Text style={{ fontSize: size, lineHeight: size + 4 }}>✳️</Text>
);

// ─── ToggleCard ─────────────────────────────────────────────────────
// Reusable card used by all new thermostat settings that follow the same
// icon + title + toggle + description pattern shown in the designs.
const ToggleCard = ({
	icon,
	titleEnabled,
	titleDisabled,
	isOn,
	onToggle,
	description,
	cardBg,
	textColor,
	secondaryTextColor,
	rfFromPx,
	hpFromPx,
	wpFromPx,
	isTablet,
}) => (
	<View
		style={[
			{
				backgroundColor: cardBg,
				borderRadius: BORDER_RADIUS.sm,
				paddingVertical: hpFromPx(isTablet ? 22 : 20),
				paddingHorizontal: wpFromPx(isTablet ? 28 : 20),
				marginBottom: 20,
			},
		]}
	>
		{/* Title row */}
		<View
			style={{
				flexDirection: "row",
				alignItems: "center",
				justifyContent: "space-between",
				marginBottom: hpFromPx(14),
			}}
		>
			<View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
				{icon}
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 20 : 15),
						fontFamily: FONT_FAMILY_BOLD,
						color: textColor,
						marginLeft: 10,
						flex: 1,
					}}
				>
					{isOn ? titleEnabled : titleDisabled}
				</Text>
			</View>
			<ToggleSwitch
				onColor={"#cbaf87"}
				offColor={"#E6EBEC"}
				thumbOnStyle={{ backgroundColor: "white" }}
				thumbOffStyle={{ backgroundColor: "#cbaf87" }}
				size="medium"
				isOn={isOn}
				onToggle={onToggle}
			/>
		</View>
		{/* Description */}
		<Text
			style={{
				fontSize: rfFromPx(isTablet ? 17 : 14),
				fontFamily: FONT_FAMILY_REGULAR,
				color: secondaryTextColor,
				lineHeight: rfFromPx(isTablet ? 26 : 22),
			}}
		>
			{description}
		</Text>
	</View>
);

const SettingConfiguration = () => {
	const navigation = useNavigation();
	const dispatch = useDispatch();
	const route = useRoute();
	const { theme } = useTheme();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);

	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { loginState } = React.useContext(AuthContext);
	const { associative_devices } = loginState;

	const { voltageType, serial_no, relay_id, access, motor_id = 0 } = route.params;

	const index = React.useMemo(() => {
		if (!serial_no) return -1;
		return findIndexConfig(associative_devices, serial_no);
	}, [associative_devices, serial_no]);

	const device_Id = index >= 0 ? associative_devices[index]?.device_Id : undefined;
	const productId = index >= 0 ? associative_devices[index]?.product_id : undefined;

	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection[serial_no]?.connection,
	);
	const settingsDetails = useSelector(
		(state) => state.settings_state?.settings_data?.[serial_no],
	);

	const panel_details = useSelector((state) => state.deviceDetails_state?.panel_info[serial_no]);
	const switchSetting = settingsDetails?.[relay_id];
	const switchData = panel_details?.switches?.find((item) => item.switch_id == relay_id);
	const region = settingsDetails?.region || "";
	const timezone = settingsDetails?.timezone || "";

	// ─── Existing toggle / value states ───────────────────────────────────────
	const [highVoltageToggle, setHighVoltageToggle] = useState(
		!!settingsDetails?.enable_high_volt,
	);
	const [lowVoltageToggle, setLowVoltageToggle] = useState(!!settingsDetails?.enable_low_volt);
	const [energyMonitorToggle, setEnergyMonitorToggle] = useState(
		settingsDetails?.periodic_on_off,
	);
	const [durationToggle, setDurationToggle] = useState(switchSetting?.set_timer || false);

	const [highVoltageValue, setHighVoltageValue] = useState(settingsDetails?.high_volt_thrsh);
	const [lowVoltageValue, setLowVoltageValue] = useState(settingsDetails?.low_volt_thrs);

	const [autoTempToggle, setAutoTempToggle] = useState(!!settingsDetails?.auto_onoff_enable);
	const [onTempValue, setOnTempValue] = useState(
		settingsDetails?.high_temp_thrs != null ? String(settingsDetails.high_temp_thrs) : "",
	);
	const [offTempValue, setOffTempValue] = useState(
		settingsDetails?.low_temp_thrs != null ? String(settingsDetails.low_temp_thrs) : "",
	);
	const [onTempError, setOnTempError] = useState("");
	const [offTempError, setOffTempError] = useState("");

	const [energySavingMode, setEnergySavingMode] = useState(
		settingsDetails?.energy_config_mode ?? 0,
	);
	const [ledQuietMode, setLedQuietMode] = useState(!!settingsDetails?.dev_led_quiet_mode);
	const [displaySetpointToggle, setDisplaySetpointToggle] = useState(
		!!settingsDetails?.display_temp_sel_sts,
	);
	const hours = String(Math.floor((switchSetting?.timer_dur ?? 0) / 60));
	const minutes = String((switchSetting?.timer_dur ?? 0) % 60);
	const [durationHours, setDurationHours] = useState(hours);
	const [durationMinutes, setDurationMinutes] = useState(minutes);

	const [highVoltageError, setHighVoltageError] = useState("");
	const [lowVoltageError, setLowVoltageError] = useState("");
	const [durationHoursError, setDurationHoursError] = useState("");
	const [durationMinutesError, setDurationMinutesError] = useState("");
	const [lockOn, setLockOn] = useState(switchSetting?.lock_on || false);
	const [AppLockOn, setAppLockOn] = useState(switchSetting?.app_switch_lock || false);

	const [originalValues] = useState({
		lockOn: switchSetting?.lock_on || false,
		AppLockOn: switchSetting?.app_switch_lock || false,
	});

	const [switchLockTab, setSwitchLockTab] = useState("physical");
	const [loading, setLoading] = useState(false);

	// ─── NEW: Thermostat-specific states ──────────────────────────────────────
	const [autoFanToggle, setAutoFanToggle] = useState(!!settingsDetails?.auto_fan);
	const [coolingValveToggle, setCoolingValveToggle] = useState(
		!!settingsDetails?.cooling_valve_sts,
	);
	const [buttonLockToggle, setButtonLockToggle] = useState(!!settingsDetails?.button_lock_sts);

	const [lowTempToggle, setLowTempToggle] = useState(!!settingsDetails?.low_temp_protect_sts);
	const [lowTempValue, setLowTempValue] = useState(
		settingsDetails?.low_temp_protect_setpoint_sts ?? 16,
	);
	const [ecoModeToggle, setEcoModeToggle] = useState(!!settingsDetails?.eco_mode_sts);
	const [sleepModeToggle, setSleepModeToggle] = useState(!!settingsDetails?.sleep_mode_sts);

	// ─── NEW: Three-phase device (product type 8) states ──────────────────────
	const [phaseDetectionToggle, setPhaseDetectionToggle] = useState(
		!!(settingsDetails?.noload_and_rev_det ?? settingsDetails?.phase_no_load_det),
	);
	const [dryRunToggle, setDryRunToggle] = useState(!!settingsDetails?.dry_run_prot);
	const [phaseLoadToggle, setPhaseLoadToggle] = useState(
		settingsDetails?.load_thrs_enable != null
			? !!settingsDetails.load_thrs_enable
			: settingsDetails?.min_load_thrs != null && settingsDetails?.max_load_thrs != null,
	);
	const [minLoadCurrent, setMinLoadCurrent] = useState(
		settingsDetails?.min_load_thrs != null ? String(settingsDetails.min_load_thrs) : "",
	);
	const [maxLoadCurrent, setMaxLoadCurrent] = useState(
		settingsDetails?.max_load_thrs != null ? String(settingsDetails.max_load_thrs) : "",
	);
	const [minLoadError, setMinLoadError] = useState("");
	const [maxLoadError, setMaxLoadError] = useState("");
	const MAX_LOAD_CURRENT = 30;

	const loaderStatusUpdate = (data) => {
		setLoading(data);
	};
	useEffect(() => {
		appEventEmitter.on("LOADER_STATUS", loaderStatusUpdate);
		return () => {
			appEventEmitter.off("LOADER_STATUS", loaderStatusUpdate);
		};
	}, []);

	useEffect(() => {
		if (switchSetting?.app_switch_lock !== undefined) {
			setAppLockOn(switchSetting.app_switch_lock);
		}
	}, [switchSetting?.app_switch_lock]);

	// ─── Validation helpers ────────────────────────────────────────────────────
	const isNumeric = (val) => /^\d+$/.test(val);
	const getSwitchLockTabs = (productId, data) => {
		const tabs = [];
		if (productId == "9") {
			return tabs;
		}
		if (true) {
			tabs.push({ key: "physical", label: "Physical Switch" });
		}
		if (data?.app_switch_lock !== undefined) {
			tabs.push({ key: "app", label: "App Switch" });
		}
		return tabs;
	};

	const TABS = getSwitchLockTabs(productId, switchData);
	const validateHighVoltage = (val) => {
		if (!val) return "Required";
		if (!isNumeric(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 231 || num > 275) return "Value must be between 231 and 275";
		return "";
	};
	const validateLowVoltage = (val) => {
		if (!val) return "Required";
		if (!isNumeric(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 100 || num > 200) return "Value must be between 100 and 200";
		return "";
	};
	const validateDurationHours = (val) => {
		if (!val && val !== "0") return "Required";
		if (!isNumeric(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 0 || num > 23) return "Hours must be 0-23";
		return "";
	};
	const validateDurationMinutes = (val) => {
		if (!val && val !== "0") return "Required";
		if (!isNumeric(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 0 || num > 59) return "Minutes must be 0-59";
		return "";
	};
	const validateOnTemp = (val) => {
		if (!val) return "Required";
		if (!/^\d+$/.test(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 23 || num > 35) return "Value must be between 23 and 35";
		return "";
	};
	const validateOffTemp = (val) => {
		if (!val) return "Required";
		if (!/^\d+$/.test(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 16 || num > 27) return "Value must be between 16 and 27";
		return "";
	};
	// const validateTempCrossField = (onVal, offVal) => {
	// 	if (!onVal || !offVal) return "";
	// 	if (!/^\d+$/.test(onVal) || !/^\d+$/.test(offVal)) return "";
	// 	const diff = Math.abs(parseInt(onVal, 10) - parseInt(offVal, 10));
	// 	if (diff < 3) return "ON and OFF temperatures must differ by at least 3°C";
	// 	return "";
	// };
	const validateTempCrossField = (onVal, offVal) => {
		if (!onVal || !offVal) return "";
		if (!/^\d+$/.test(onVal) || !/^\d+$/.test(offVal)) return "";
		const onNum = parseInt(onVal, 10);
		const offNum = parseInt(offVal, 10);
		if (offNum > onNum) return "OFF temperature must be less than ON temperature";
		if (onNum - offNum < 3) return "ON and OFF temperatures must differ by at least 3°C";
		return "";
	};

	// ─── Input handlers ────────────────────────────────────────────────────────
	const handleHighVoltageChange = (val) => {
		setHighVoltageValue(val.replace(/[^0-9]/g, ""));
		setHighVoltageError(validateHighVoltage(val.replace(/[^0-9]/g, "")));
	};
	const handleLowVoltageChange = (val) => {
		setLowVoltageValue(val.replace(/[^0-9]/g, ""));
		setLowVoltageError(validateLowVoltage(val.replace(/[^0-9]/g, "")));
	};
	const handleDurationHoursChange = (val) => {
		setDurationHours(val.replace(/[^0-9]/g, ""));
		setDurationHoursError(validateDurationHours(val.replace(/[^0-9]/g, "")));
	};
	const handleDurationMinutesChange = (val) => {
		setDurationMinutes(val.replace(/[^0-9]/g, ""));
		setDurationMinutesError(validateDurationMinutes(val.replace(/[^0-9]/g, "")));
	};
	// const handleOnTempChange = (val) => {
	// 	const clean = val.replace(/[^0-9]/g, "");
	// 	setOnTempValue(clean);
	// 	const err = validateOnTemp(clean);
	// 	const crossErr = offTempValue ? validateTempCrossField(clean, offTempValue) : "";
	// 	setOnTempError(crossErr || err);
	// };
	// const handleOffTempChange = (val) => {
	// 	const clean = val.replace(/[^0-9]/g, "");
	// 	setOffTempValue(clean);
	// 	const err = validateOffTemp(clean);
	// 	const crossErr = onTempValue ? validateTempCrossField(onTempValue, clean) : "";
	// 	setOffTempError(crossErr || err);
	// };
	const handleOnTempChange = (val) => {
		const clean = val.replace(/[^0-9]/g, "");
		setOnTempValue(clean);
		const err = validateOnTemp(clean);
		const crossErr = offTempValue ? validateTempCrossField(clean, offTempValue) : "";
		setOnTempError(crossErr || err);

		if (offTempValue) {
			const offErr = validateOffTemp(offTempValue);
			const offCrossErr = validateTempCrossField(clean, offTempValue);
			setOffTempError(offCrossErr || offErr);
		}
	};

	const handleOffTempChange = (val) => {
		const clean = val.replace(/[^0-9]/g, "");
		setOffTempValue(clean);
		const err = validateOffTemp(clean);
		const crossErr = onTempValue ? validateTempCrossField(onTempValue, clean) : "";
		setOffTempError(crossErr || err);

		if (onTempValue) {
			const onErr = validateOnTemp(onTempValue);
			const onCrossErr = validateTempCrossField(onTempValue, clean);
			setOnTempError(onCrossErr || onErr);
		}
	};

	// ─── hasChanges ────────────────────────────────────────────────────────────
	const hasChanges = () => {
		if (voltageType === "Lock Mode" && switchLockTab === "physical") {
			return lockOn !== originalValues.lockOn;
		} else if (voltageType === "Lock Mode" && switchLockTab === "app") {
			return AppLockOn !== originalValues.AppLockOn;
		}
		return true;
	};

	// ─── Retry callbacks ───────────────────────────────────────────────────────
	let callback = () => {};

	const successActionHighVolt = () => {
		setLoading(false);
		toastShow("High voltage threshold value saved");
		navigation.goBack();
	};
	const failureAction = () => {
		const PreviousData = JSON.parse(JSON.stringify(settingsDetails));
		dispatch(updateMultipleDeviceSettings(PreviousData));
		setLoading(false);
		navigation.goBack();
	};

	const disableTemperatureModeForEnergySaving = async () => {
		const data = {
			high_temp_thrs: Number(settingsDetails?.high_temp_thrs),
			auto_onoff_enable: false,
			sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff ?? false,
			low_temp_thrs: Number(settingsDetails?.low_temp_thrs),
			setorquery: 1,
		};
		const { frame } = await auto_OnOff_Temperature(data);
		sendMessage(frame, serial_no);
		dispatch(updateDeviceSettings({ serial_no, settings: { auto_onoff_enable: false } }));
	};

	const checkTempMode_forEnergySaving = () => {
		return new Promise((resolve) => {
			if (settingsDetails?.auto_onoff_enable) {
				DialogService.show({
					model: 3,
					title: Globalstrings.autoonoff,
					desc: Globalstrings.disableTemp_to_ESM,
					but1Text: Globalstrings.no,
					but2Text: Globalstrings.yes,
					but1Func: () => resolve(false),
					but2Func: async () => {
						await disableTemperatureModeForEnergySaving();
						resolve(true);
					},
				});
			} else {
				resolve(true);
			}
		});
	};

	const condition_Handler = async () => {
		const isEnabled_Schedule = await isAnyScheduleEnabled(serial_no);

		if (isEnabled_Schedule) {
			return new Promise((resolve) => {
				DialogService.show({
					model: 3,
					title: Globalstrings.autoONOFFConfigurationdailed,
					desc: Globalstrings.disableSchedule_to_Temp,
					but1Text: Globalstrings.no,
					but2Text: Globalstrings.yes,
					but1Func: () => resolve(false),
					but2Func: async () => {
						const frame = await disableAllSchedules(serial_no);

						sendMessage(frame, serial_no, undefined, undefined, undefined, "19");
						resolve(true);
					},
				});
			});
		}

		if (settingsDetails?.energy_config_mode) {
			return new Promise((resolve) => {
				DialogService.show({
					model: 3,
					title: Globalstrings.autoonoff,
					desc: Globalstrings.disableESM_to_Temp,
					but1Text: Globalstrings.no,
					but2Text: Globalstrings.yes,
					but1Func: () => resolve(false),
					but2Func: async () => {
						if (connectivity) {
							const data = {
								serial_no,
								...Energy_Saving_Config.E_Default,
							};
							const { frame } = await Energy_Configuration_Feature(data);
							sendMessage(frame, serial_no, undefined, undefined, undefined, "69");
							dispatch(
								updateDeviceSettings({
									serial_no,
									settings: { energy_config_mode: Energy_Saving_Config.E_Default?.energy_config_mode },
								}),
							);
							resolve(true);
						} else {
							resolve(false);
						}
					},
				});
			});
		}

		return true;
	};

	// ─── Three-phase (product type 8) server persistence ─────────────────────
	const buildThreePhaseSettings = (overrides = {}) => ({
		low_vol_thrs: settingsDetails?.low_vol_thrs ?? 200,
		high_vol_thrs: settingsDetails?.high_vol_thrs ?? 260,
		min_load_thrs: settingsDetails?.min_load_thrs ?? null,
		max_load_thrs: settingsDetails?.max_load_thrs ?? null,
		dry_run_prot: settingsDetails?.dry_run_prot ?? false,
		noload_and_rev_det:
			settingsDetails?.noload_and_rev_det ?? settingsDetails?.phase_no_load_det ?? false,
		adv_energy_pow_mode: settingsDetails?.adv_energy_pow_mode ?? false,
		phase_loss: false,
		...overrides,
	});
	const postThreePhaseSettings = (overrides) =>
		apiService({
			method: "post",
			url: "v3/devices/update-device-info",
			data: { device_id: device_Id, settings: buildThreePhaseSettings(overrides) },
		});

	// ─── handleSave ───────────────────────────────────────────────────────────
	const handleSave = async () => {
		Keyboard.dismiss();

		if (
			!connectivity &&
			switchLockTab !== "app" &&
			voltageType !== "Energy_Saving" &&
			voltageType !== "LEDQuietMode" &&
			voltageType !== "Energy Monitor" &&
			voltageType !== "AutoFan" &&
			voltageType !== "CoolingValve" &&
			voltageType !== "TemperatureSetting" &&
			voltageType !== "LowTemperature" &&
			voltageType !== "EcoMode" &&
			voltageType !== "DisplayTemp" &&
			voltageType !== "SleepMode"
		) {
			toastShow("Device lost connectivity. Please try again once the device is reconnected.");
			return;
		}

		if (access != null && access != "1") {
			return toastShow("You don't have permission to modify these settings.");
		}

		if (voltageType === "HighVoltage") {
			if (
				highVoltageToggle &&
				(!highVoltageValue ||
					isNaN(highVoltageValue) ||
					Number(highVoltageValue) < 231 ||
					Number(highVoltageValue) > 275)
			) {
				toastShow("Please enter a valid high voltage threshold.");
				return;
			}
			const deviceDetails_editedData = {
				enable_high_volt: Number(highVoltageToggle),
				high_volt_thrsh: Number(highVoltageValue),
			};
			dispatch(updateDeviceSettings({ serial_no, settings: deviceDetails_editedData }));
			const data = {
				low_volt_thrs: settingsDetails?.low_volt_thrs,
				high_volt_thrsh: Number(highVoltageValue),
				enable_low_volt: Number(settingsDetails?.enable_low_volt),
				enable_high_volt: Number(highVoltageToggle),
			};
			let energyId = panel_details?.switches?.map((item) => Number(item?.enrg_id));
			const { frame, trancact } = await panel_energy_id(energyId, data);
			setTransaction_info({ transId: trancact, msg_id: 61, serial_no });
			setLoading(true);
			await RetrySocketMsg_Timer.retries_Message_Function(
				frame,
				serial_no,
				trancact,
				61,
				undefined,
				true,
				callback,
				successActionHighVolt,
				failureAction,
			);
		} else if (voltageType === "LowVoltage") {
			if (
				lowVoltageToggle &&
				(!lowVoltageValue ||
					isNaN(lowVoltageValue) ||
					Number(lowVoltageValue) < 100 ||
					Number(lowVoltageValue) > 200)
			) {
				toastShow("Please enter a valid low voltage threshold.");
				return;
			}
			const deviceDetails_editedData = {
				enable_low_volt: Number(lowVoltageToggle),
				low_volt_thrs: Number(lowVoltageValue) || 160,
			};
			dispatch(updateDeviceSettings({ serial_no, settings: deviceDetails_editedData }));
			const data = {
				low_volt_thrs: Number(lowVoltageValue),
				high_volt_thrsh: Number(settingsDetails?.high_volt_thrsh),
				enable_low_volt: Number(lowVoltageToggle),
				enable_high_volt: Number(settingsDetails?.enable_high_volt),
			};
			let energyId = panel_details?.switches?.map((item) => Number(item?.enrg_id));
			const { frame, trancact } = await panel_energy_id(energyId, data);
			const successActionLowVolt = () => {
				setLoading(false);
				toastShow("Low voltage threshold value saved");
				navigation.goBack();
			};
			setTransaction_info({ transId: trancact, msg_id: 61, serial_no });
			setLoading(true);
			await RetrySocketMsg_Timer.retries_Message_Function(
				frame,
				serial_no,
				trancact,
				61,
				undefined,
				true,
				callback,
				successActionLowVolt,
				failureAction,
			);
		} else if (voltageType === "DurationForOn") {
			if (Number(durationHours) === 0 && Number(durationMinutes) === 0) {
				toastShow("Hours and minutes can't be both 0");
				return;
			}
			if (
				durationToggle &&
				(!durationHours ||
					!durationMinutes ||
					isNaN(durationHours) ||
					isNaN(durationMinutes) ||
					Number(durationHours) < 0 ||
					Number(durationHours) > 23 ||
					Number(durationMinutes) < 0 ||
					Number(durationMinutes) > 59)
			) {
				toastShow("Please enter a valid Timer.");
				return;
			}
			const totalMinutes = (parseInt(durationHours) || 0) * 60 + (parseInt(durationMinutes) || 0);
			const deviceDetails_editedData = {
				timer_dur: durationToggle ? totalMinutes : 0,
				set_timer: durationToggle,
			};
			const payload = {
				url: "devices/set-timer",
				data: {
					device_id: device_Id,
					switch_id: relay_id,
					set_timer: durationToggle,
					timer_dur: totalMinutes || 0,
				},
			};
			const response = await apiService(payload);
			if (response?.status === 200) {
				dispatch(
					updateDeviceSettings({
						serial_no,
						relayId: relay_id,
						settings: deviceDetails_editedData,
					}),
				);
				toastShow("Timer has been enabled successfully!");
			}
			navigation.goBack();
		} else if (voltageType === "Lock Mode" && switchLockTab === "physical") {
			if (productId != "9") {
				const deviceDetails_editedData = { lock_on: lockOn };
				const updateData = {
					[serial_no]: {
						...settingsDetails,
						[relay_id]: { ...settingsDetails?.[relay_id], ...deviceDetails_editedData },
					},
				};
				const switchLock_relayIds = Object.entries(updateData?.[serial_no] || {})
					.filter(([key]) => !isNaN(key))
					.map(([, item]) => (item?.lock_on ? 1 : 0));
				const { frame, trancact, datas } = await lock_mode({
					manual_lock: switchLock_relayIds.reverse(),
				});
				sendMessage(frame, serial_no, undefined, "", "", 22, trancact, datas)
					.then(async () => {
						toastShow(
							lockOn
								? "Switch Lock has been enabled successfully!"
								: "Switch Lock has been disabled successfully!",
						);
						await apiService({
							url: "users/create-devicelock-notification",
							data: { device_Id: device_Id, switch_id: relay_id, typeOfNotify: lockOn ? 3 : 4 },
						});
						dispatch(
							updateDeviceSettings({
								serial_no,
								relayId: relay_id,
								settings: deviceDetails_editedData,
							}),
						);
					})
					.catch(() => {});
				navigation.goBack();
			} else {
				setLoading(true);
				dispatch(updateDeviceSettings({ serial_no, settings: { lock_on: lockOn } }));
				try {
					const frameData = {
						button_lock: !!lockOn,
						paramId: 11,
						setorquery: 1,
					};
					const { frame, trancact } = await thermoStatSettings(frameData);
					setSettingsInfo({
						deviceId: device_Id,
						paramId: 11,
						key: SETTINGS_KEY.BUTTON_LOCK,
						toggle: lockOn,
					});
					await sendMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
				} catch (e) {
					saveConsole("error", "Lock Mode Setting Update", e);
				}
			}
		} else if (voltageType === "Lock Mode" && switchLockTab === "app") {
			if (access !== null) {
				toastShow("You don't have permission to modify these settings.");
				return;
			}
			const response = await apiService({
				method: "post",
				url: "users/enable-applock",
				data: { device_id: device_Id, switch_id: relay_id, app_switch_lock: AppLockOn },
			});
			if (response?.status === 200) {
				try {
					const switchDetails = getAllSwitchDetails_Temp();
					const nextSwitchDetails = JSON.parse(JSON.stringify(switchDetails ?? {}));
					const serialSwitchData = nextSwitchDetails?.[serial_no];
					const switchIndex = serialSwitchData?.switches?.findIndex(
						(item) => String(item?.switch_id) === String(relay_id),
					);
					if (serialSwitchData && switchIndex !== -1) {
						serialSwitchData.switches[switchIndex] = {
							...serialSwitchData.switches[switchIndex],
							app_switch_lock: AppLockOn,
						};
						setSwitchesDetails_Temp(nextSwitchDetails);
					} else {
						saveConsole(
							"warn",
							"App Switch Lock cache update",
							`Switch not found for serial_no ${serial_no} and switch_id ${relay_id}`,
						);
					}
				} catch (error) {
					saveConsole("error", "App Switch Lock cache update", error);
				}
				dispatch(
					updateDeviceSettings({
						serial_no,
						relayId: relay_id,
						settings: { app_switch_lock: AppLockOn },
					}),
				);
				toastShow(
					AppLockOn
						? "App Switch Lock has been enabled successfully!"
						: "App Switch Lock has been disabled successfully!",
				);
				navigation.goBack();
			} else {
				toastShow("Failed to update App Switch Lock. Please try again.");
			}
		} else if (voltageType === "AutoONtemperature") {
			if (autoTempToggle) {
				const onErr = validateOnTemp(onTempValue);
				if (onErr) {
					toastShow(onErr);
					return;
				}
				const offErr = validateOffTemp(offTempValue);
				if (offErr) {
					toastShow(offErr);
					return;
				}
				const crossErr = validateTempCrossField(onTempValue, offTempValue);
				if (crossErr) {
					toastShow(crossErr);
					return;
				}

				const isProceed = await condition_Handler();
				if (!isProceed) return;
			}

			const deviceDetails_editedData = {
				auto_onoff_enable: autoTempToggle,
				high_temp_thrs: autoTempToggle ? Number(onTempValue) : Number(onTempValue || 28),
				low_temp_thrs: autoTempToggle ? Number(offTempValue) : Number(offTempValue || 24),
			};

			dispatch(updateDeviceSettings({ serial_no, settings: deviceDetails_editedData }));

			const frameData = {
				high_temp_thrs: deviceDetails_editedData.high_temp_thrs,
				auto_onoff_enable: autoTempToggle,
				sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff ?? false,
				low_temp_thrs: deviceDetails_editedData.low_temp_thrs,
				setorquery: 1,
			};
			const { frame } = await auto_OnOff_Temperature(frameData);
			sendMessage(frame, serial_no, undefined, undefined, undefined, 48);
			toastShow(
				autoTempToggle
					? Globalstrings.autoOnTemperatureUpdateSuccessfully
					: Globalstrings.autoPowerOnfeatureDisabled,
			);
			navigation.goBack();
			// } else if (voltageType === "AutoONtemperature") {
			// 	if (autoTempToggle) {
			// 		const onErr = validateOnTemp(onTempValue);
			// 		if (onErr) {
			// 			toastShow(onErr);
			// 			return;
			// 		}
			// 		const offErr = validateOffTemp(offTempValue);
			// 		if (offErr) {
			// 			toastShow(offErr);
			// 			return;
			// 		}
			// 		const crossErr = validateTempCrossField(onTempValue, offTempValue);
			// 		if (crossErr) {
			// 			toastShow(crossErr);
			// 			return;
			// 		}
			// 	}
			// 	const deviceDetails_editedData = {
			// 		auto_onoff_enable: autoTempToggle,
			// 		high_temp_thrs: autoTempToggle ? Number(onTempValue) : Number(onTempValue || 28),
			// 		low_temp_thrs: autoTempToggle ? Number(offTempValue) : Number(offTempValue || 24),
			// 	};

			// 	// ① Save to Redux FIRST so UI reflects immediately
			// 	// dispatch(updateDeviceSettings({ serial_no, settings: deviceDetails_editedData }));
			// 	// if (connectivity) {
			// 	dispatch(updateDeviceSettings({ serial_no, settings: deviceDetails_editedData }));
			// 	// }

			// 	// ② Build the BLE frame
			// 	const frameData = {
			// 		high_temp_thrs: deviceDetails_editedData.high_temp_thrs,
			// 		auto_onoff_enable: autoTempToggle,
			// 		sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff ?? false,
			// 		low_temp_thrs: deviceDetails_editedData.low_temp_thrs,
			// 		setorquery: 1,
			// 	};
			// 	const { frame } = await auto_OnOff_Temperature(frameData);
			// 	sendMessage(frame, serial_no);
			// 	toastShow(
			// 		autoTempToggle
			// 			? Globalstrings.autoOnTemperatureUpdateSuccessfully
			// 			: Globalstrings.autoPowerOnfeatureDisabled,
			// 	);
			// 	navigation.goBack();

			// ── Energy Monitor (unchanged) ────────────────────────────────────────
		} else if (voltageType === "Energy Monitor") {
			const response = await apiService({
				url: "devices/updatePeriodicFlag",
				data: { periodic_on_off: energyMonitorToggle, serial_no },
			});
			if (response?.status === 200) {
				try {
					let Switchdata = JSON.parse(JSON.stringify(getAllSwitchDetails_Temp()));
					if (!Switchdata[serial_no]) Switchdata[serial_no] = {};
					Switchdata[serial_no].periodic_on_off = energyMonitorToggle;
					setSwitchesDetails_Temp(Switchdata);
					dispatch(
						updateDeviceSettings({ serial_no, settings: { periodic_on_off: energyMonitorToggle } }),
					);
					toastShow("Energy Monitor setting updated successfully!");
					socketioEmit_Events(
						{ product_type: PRODUCT_TYPE, serial_no, toggle_sts: energyMonitorToggle },
						"4",
					);
					navigation.goBack();
				} catch (err) {
					saveConsole("error", "Energy Monitor Setting Update", err);
				}
			}
		} else if (voltageType === "Energy_Saving") {
			// NEW: block if Temperature Mode is currently on, offer to disable it
			const isProceed = await checkTempMode_forEnergySaving();
			if (!isProceed) return;

			let final_update_Value = 0;
			if (energySavingMode === 0 || energySavingMode === false) {
				final_update_Value = Energy_Saving_Config.E_Default;
			} else if (energySavingMode === 1) {
				final_update_Value = Energy_Saving_Config.E_Mode1;
			} else if (energySavingMode === 2) {
				final_update_Value = Energy_Saving_Config.E_Mode2;
			} else if (energySavingMode === 3) {
				final_update_Value = Energy_Saving_Config.E_Mode3;
			}
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: { energy_config_mode: final_update_Value?.energy_config_mode },
				}),
			);
			const framePayload = {
				serial_no,
				energy_config_mode: final_update_Value?.energy_config_mode,
				initial_dur: final_update_Value?.initial_dur,
				rly_off_dur: final_update_Value?.rly_off_dur,
				rly_on_dur: final_update_Value?.rly_on_dur,
				low_tmp: final_update_Value?.low_tmp,
				high_tmp: final_update_Value?.high_tmp,
			};
			const { frame } = await Energy_Configuration_Feature(framePayload);
			sendMessage(frame, serial_no, undefined, undefined, undefined, 69);
			toastShow(Globalstrings.Energysaving_toast);
			navigation.goBack();
			// } else if (voltageType === "Energy_Saving") {
			// 	let final_update_Value = 0;
			// 	if (energySavingMode === 0 || energySavingMode === false) {
			// 		final_update_Value = Energy_Saving_Config.E_Default;
			// 	} else if (energySavingMode === 1) {
			// 		final_update_Value = Energy_Saving_Config.E_Mode1;
			// 	} else if (energySavingMode === 2) {
			// 		final_update_Value = Energy_Saving_Config.E_Mode2;
			// 	} else if (energySavingMode === 3) {
			// 		final_update_Value = Energy_Saving_Config.E_Mode3;
			// 	}
			// 	dispatch(
			// 		updateDeviceSettings({
			// 			serial_no,
			// 			settings: { energy_config_mode: final_update_Value?.energy_config_mode },
			// 		}),
			// 	);
			// 	const framePayload = {
			// 		serial_no,
			// 		energy_config_mode: final_update_Value?.energy_config_mode,
			// 		initial_dur: final_update_Value?.initial_dur,
			// 		rly_off_dur: final_update_Value?.rly_off_dur,
			// 		rly_on_dur: final_update_Value?.rly_on_dur,
			// 		low_tmp: final_update_Value?.low_tmp,
			// 		high_tmp: final_update_Value?.high_tmp,
			// 	};
			// 	const { frame } = await Energy_Configuration_Feature(framePayload);
			// 	sendMessage(frame, serial_no);
			// 	toastShow(Globalstrings.Energysaving_toast);
			// 	navigation.goBack();

			// ── LED Quiet Mode (unchanged) ────────────────────────────────────────
		} else if (voltageType === "LEDQuietMode") {
			dispatch(
				updateDeviceSettings({ serial_no, settings: { dev_led_quiet_mode: ledQuietMode } }),
			);
			var { frame, trancact, datas } = await let_quiet_mode({ dev_led_quiet_mode: ledQuietMode });
			sendMessage(frame, serial_no, undefined, "", "", 48, trancact, datas);
			toastShow(
				ledQuietMode
					? "LED Quiet Mode enabled successfully!"
					: "LED Quiet Mode disabled successfully!",
			);
			navigation.goBack();
		} else if (voltageType === "CoolingValve") {
			setLoading(true);
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: { cooling_valve_sts: coolingValveToggle },
				}),
			);
			try {
				const frameData = {
					cooling_valve: !!coolingValveToggle,
					paramId: 4,
					setorquery: 1,
				};
				const { frame, trancact } = await thermoStatSettings(frameData);
				setSettingsInfo({
					deviceId: device_Id,
					paramId: 4,
					key: SETTINGS_KEY.COOLING_VALVE,
					toggle: coolingValveToggle,
				});
				await sendMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			} catch (e) {
				saveConsole("error", "AutoFan Setting Update", e);
			}
		} else if (voltageType === "ButtonLock") {
			setLoading(true);
			dispatch(
				updateDeviceSettings({ serial_no, settings: { button_lock_sts: buttonLockToggle } }),
			);
			try {
				const frameData = {
					cooling_valve: !!buttonLockToggle,
					paramId: 9,
					setorquery: 1,
				};
				const { frame, trancact } = await thermoStatSettings(frameData);
				setSettingsInfo({
					deviceId: device_Id,
					paramId: 9,
					key: SETTINGS_KEY.BUTTON_LOCK,
					toggle: buttonLockToggle,
				});
				await sendMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			} catch (e) {
				saveConsole("error", "AutoFan Setting Update", e);
			}
		} else if (voltageType === "LowTemperature") {
			setLoading(true);
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: {
						low_temp_protect_sts: lowTempToggle,
						low_temp_protect_setpoint_sts: lowTempValue,
					},
				}),
			);
			try {
				const frameData = {
					low_temp_setpoint: lowTempValue,
					low_temp_protect: !!lowTempToggle,
					paramId: 7,
					setorquery: 1,
				};
				const { frame, trancact } = await thermoStatSettings(frameData);
				setSettingsInfo({
					deviceId: device_Id,
					paramId: 7,
					key: SETTINGS_KEY.LOW_TEMP,
					value: lowTempValue,
					toggle: lowTempToggle,
				});
				await sendMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			} catch (e) {
				saveConsole("error", "AutoFan Setting Update", e);
			}
		} else if (voltageType === "EcoMode") {
			setLoading(true);
			dispatch(updateDeviceSettings({ serial_no, settings: { eco_mode_sts: ecoModeToggle } }));
			try {
				const frameData = {
					eco_mode: !!ecoModeToggle,
					paramId: 5,
					setorquery: 1,
				};
				const { frame, trancact } = await thermoStatSettings(frameData);
				setSettingsInfo({
					deviceId: device_Id,
					paramId: 5,
					key: SETTINGS_KEY.ECO_MODE,
					toggle: ecoModeToggle,
				});
				await sendMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			} catch (e) {
				saveConsole("error", "AutoFan Setting Update", e);
			}
		} else if (voltageType === "SleepMode") {
			setLoading(true);
			dispatch(
				updateDeviceSettings({ serial_no, settings: { sleep_mode_sts: sleepModeToggle } }),
			);
			try {
				const frameData = {
					sleep_mode: !!sleepModeToggle,
					paramId: 6,
					setorquery: 1,
				};
				const { frame, trancact } = await thermoStatSettings(frameData);
				setSettingsInfo({
					deviceId: device_Id,
					paramId: 6,
					key: SETTINGS_KEY.SLEEP_MODE,
					toggle: sleepModeToggle,
				});
				await sendMessage(frame, serial_no, undefined, undefined, undefined, 85, trancact);
			} catch (e) {
				saveConsole("error", "sleepmode Setting Update", e);
			}
		} else if (voltageType === "DisplayTemp") {
			setLoading(true);
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: { display_temp_sel_sts: displaySetpointToggle ? 1 : 0 },
				}),
			);
			try {
				const frameData = {
					display_temp_sel: displaySetpointToggle ? 1 : 0,
					paramId: 8,
					setorquery: 1,
				};
				const { frame, trancact } = await thermoStatSettings(frameData);
				setSettingsInfo({
					deviceId: device_Id,
					paramId: 8,
					key: SETTINGS_KEY.DISPLAY_TEMP,
					value: displaySetpointToggle ? 1 : 0,
				});
				await sendMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			} catch (e) {
				saveConsole("error", "DisplayTemp Setting Update", e);
			}

			// ── Three-phase device (product type 8) ──────────────────────────
		} else if (voltageType === "PhaseNoLoadReverse") {
			const res = await postThreePhaseSettings({
				noload_and_rev_det: phaseDetectionToggle,
			});
			if (res?.status !== 200 && !res?.data?.success) {
				toastShow("Couldn't save settings on the server. Please try again.");
				return;
			}
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: { noload_and_rev_det: phaseDetectionToggle },
				}),
			);
			const { frame, trancact, data } = await PeriodicSetMsg(8, {
				enable_disable_bit: phaseDetectionToggle ? 1 : 0,
				motor_id,
			});
			await sendMessage(frame, serial_no, undefined, undefined, undefined, 49, trancact, data);
			toastShow("Phase no-load / reverse detection updated");
			navigation.goBack();
		} else if (voltageType === "PhaseLoadThreshold") {
			let overrides;
			if (phaseLoadToggle) {
				const minVal = parseFloat(minLoadCurrent);
				const maxVal = parseFloat(maxLoadCurrent);
				let valid = true;
				if (!minLoadCurrent || isNaN(minVal) || minVal <= 0 || minVal > MAX_LOAD_CURRENT) {
					setMinLoadError(`Enter a value between 0 and ${MAX_LOAD_CURRENT} A`);
					valid = false;
				}
				if (!maxLoadCurrent || isNaN(maxVal) || maxVal <= 0 || maxVal > MAX_LOAD_CURRENT) {
					setMaxLoadError(`Enter a value between 0 and ${MAX_LOAD_CURRENT} A`);
					valid = false;
				}
				if (valid && minVal >= maxVal) {
					setMaxLoadError("Full load must be greater than min load");
					valid = false;
				}
				if (!valid) return;

				overrides = {
					min_load_thrs: parseFloat(minVal.toFixed(2)),
					max_load_thrs: parseFloat(maxVal.toFixed(2)),
				};
			} else {
				overrides = { min_load_thrs: null, max_load_thrs: null };
			}

			const res = await postThreePhaseSettings(overrides);
			if (res?.status !== 200 && !res?.data?.success) {
				toastShow("Couldn't save settings on the server. Please try again.");
				return;
			}
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: { ...overrides, load_thrs_enable: phaseLoadToggle },
				}),
			);
			const { frame, trancact, data } = await PeriodicSetMsg(6, {
				threshold_set_bit: phaseLoadToggle ? 1 : 0,
				minimum_current_threshold: phaseLoadToggle
					? overrides.min_load_thrs
					: parseFloat(minLoadCurrent) || 0,
				max_current_threshold: phaseLoadToggle
					? overrides.max_load_thrs
					: parseFloat(maxLoadCurrent) || 0,
				motor_id,
			});
			await sendMessage(frame, serial_no, undefined, undefined, undefined, 49, trancact, data);
			toastShow("Phase load threshold updated");
			navigation.goBack();
		} else if (voltageType === "DryRunProtection") {
			const res = await postThreePhaseSettings({ dry_run_prot: dryRunToggle });
			if (res?.status !== 200 && !res?.data?.success) {
				toastShow("Couldn't save settings on the server. Please try again.");
				return;
			}
			dispatch(
				updateDeviceSettings({ serial_no, settings: { dry_run_prot: dryRunToggle } }),
			);
			const { frame, trancact, data } = await PeriodicSetMsg(7, {
				enable_disable_bit: dryRunToggle ? 1 : 0,
				motor_id,
			});
			await sendMessage(frame, serial_no, undefined, undefined, undefined, 49, trancact, data);
			toastShow("Dry run protection updated");
			navigation.goBack();
		}
	};

	// ─── Styles ────────────────────────────────────────────────────────────────
	const styles = StyleSheet.create({
		container: { flex: 1 },
		mainContainer: { flex: 1, width: "100%", alignSelf: "center", marginTop: MARGIN },
		scrollView: { flex: 1 },
		scrollContent: { paddingBottom: 20 },
		content: {},
		toggleContainer: {
			backgroundColor: "#fff",
			borderRadius: BORDER_RADIUS.md,
			paddingVertical: hpFromPx(isTablet ? 20 : 24),
			paddingHorizontal: wpFromPx(isTablet ? 30 : 24),
			marginBottom: 20,
		},
		toggleRow: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			marginBottom: 12,
		},
		toggleLabel: {
			fontSize: rfFromPx(isTablet ? 21 : 15),
			color: "#323232",
			fontFamily: FONT_FAMILY_BOLD,
			paddingRight: 0.4,
			flex: 1,
		},
		toggleDescription: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#797979",
			fontFamily: FONT_FAMILY_REGULAR,
			lineHeight: 20,
		},
		Description: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: app_theme?.mode === "dark" ? "#F2F2F2" : "#323232",
			fontFamily: FONT_FAMILY_REGULAR,
			lineHeight: 20,
		},
		inputContainer: {
			borderRadius: BORDER_RADIUS.sm,
			paddingVertical: hpFromPx(isTablet ? 20 : 24),
			paddingHorizontal: wpFromPx(isTablet ? 30 : 24),
			marginBottom: 20,
		},
		inputLabel: {
			fontSize: rfFromPx(isTablet ? 22 : 16),
			color: "#323232",
			fontFamily: FONT_FAMILY_BOLD,
			marginBottom: hpFromPx(isTablet ? 25 : 10),
		},
		inputWrapper: {
			flexDirection: "row",
			alignItems: "center",
			backgroundColor: "#f8f8f8",
			borderRadius: BORDER_RADIUS.sm,
			paddingHorizontal: wpFromPx(24),
			marginBottom: 5,
		},
		textInput: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#323232",
			fontFamily: FONT_FAMILY_REGULAR,
			height: hpFromPx(isTablet ? 70 : 56),
		},
		unitText: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#797979",
			fontFamily: FONT_FAMILY_REGULAR,
			marginLeft: 8,
		},
		descriptionText: {
			fontSize: rfFromPx(isTablet ? 18 : 14),
			color: "#797979",
			fontFamily: FONT_FAMILY_REGULAR,
			lineHeight: 20,
		},
		bottomContainer: { paddingBottom: hpFromPx(20) },
		inputRow: { flexDirection: "row", alignItems: "center" },
		inputWrapperSmall: {
			flexDirection: "row",
			alignItems: "center",
			borderRadius: 12,
			paddingHorizontal: wpFromPx(24),
			marginBottom: 5,
			flex: 1,
			marginRight: 8,
		},
		errorText: {
			color: "#d32f2f",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			marginBottom: hpFromPx(isTablet ? 25 : 15),
			fontFamily: FONT_FAMILY_REGULAR,
		},
		esSectionCard: {
			borderRadius: BORDER_RADIUS.sm,
			paddingVertical: hpFromPx(isTablet ? 22 : 20),
			paddingHorizontal: wpFromPx(isTablet ? 28 : 20),
			marginBottom: 16,
		},
		esHeaderRow: {
			flexDirection: "row",
			alignItems: "center",
			justifyContent: "space-between",
			marginBottom: hpFromPx(12),
		},
		esSectionTitle: {
			fontSize: rfFromPx(isTablet ? 20 : 16),
			fontFamily: FONT_FAMILY_BOLD,
			flex: 1,
			marginRight: 12,
		},
		esDescription: {
			fontSize: rfFromPx(isTablet ? 16 : 13),
			fontFamily: FONT_FAMILY_REGULAR,
			lineHeight: rfFromPx(isTablet ? 24 : 20),
		},
		esModeSelectionTitle: {
			fontSize: rfFromPx(isTablet ? 18 : 15),
			fontFamily: FONT_FAMILY_BOLD,
			marginBottom: hpFromPx(16),
		},
		esModeRow: {
			flexDirection: "row",
			justifyContent: "space-between",
			gap: 10,
			marginBottom: hpFromPx(16),
		},
		esModeCard: {
			flex: 1,
			borderRadius: 14,
			alignItems: "center",
			paddingVertical: hpFromPx(14),
			paddingHorizontal: wpFromPx(6),
		},
		esSavingText: {
			fontSize: rfFromPx(isTablet ? 14 : 11),
			textAlign: "center",
			marginBottom: hpFromPx(10),
			lineHeight: rfFromPx(isTablet ? 20 : 16),
		},
		esIconCircle: {
			width: isTablet ? 64 : 56,
			height: isTablet ? 64 : 56,
			borderRadius: isTablet ? 32 : 28,
			alignItems: "center",
			justifyContent: "center",
			marginBottom: hpFromPx(10),
			position: "relative",
		},
		esCheckBadge: {
			position: "absolute",
			bottom: -2,
			right: -2,
			width: 18,
			height: 18,
			borderRadius: 9,
			alignItems: "center",
			justifyContent: "center",
			borderWidth: 1.5,
			borderColor: "#FFFFFF",
		},
		esCheckMark: {
			color: "#FFFFFF",
			fontSize: 10,
			fontFamily: FONT_FAMILY_BOLD,
			lineHeight: 12,
		},
		esModeLabelText: {
			fontSize: rfFromPx(isTablet ? 14 : 12),
			textAlign: "center",
			lineHeight: rfFromPx(isTablet ? 20 : 17),
		},
		esNoteRow: {
			flexDirection: "row",
			alignItems: "flex-start",
			paddingTop: hpFromPx(4),
		},
		esNoteIcon: {
			fontSize: rfFromPx(14),
			marginRight: 6,
			lineHeight: rfFromPx(20),
		},
		esNoteText: {
			flex: 1,
			fontSize: rfFromPx(isTablet ? 14 : 12),
			fontFamily: FONT_FAMILY_REGULAR,
			lineHeight: rfFromPx(isTablet ? 21 : 18),
		},
	});

	const cardBg = { backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#ffffff" };
	const textColor = { color: app_theme?.mode === "dark" ? "#F2F2F2" : "#323232" };
	const cardBgColor = app_theme?.mode === "dark" ? "#23262A" : "#ffffff";
	const textColorValue = app_theme?.mode === "dark" ? "#F2F2F2" : "#323232";
	const secondaryTextColor = app_theme?.mode === "dark" ? "#A0A0A0" : "#797979";

	// ─── Render helpers ────────────────────────────────────────────────────────

	const renderHighVoltageContent = () => (
		<>
			<View style={[styles.toggleContainer, cardBg]}>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, textColor]}>
						Enable auto cut off during High voltage
					</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={highVoltageToggle}
						onToggle={(val) => {
							if (access == null || access == "1") setHighVoltageToggle(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
						{...elementProps("HighVoltage_Toggle")}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When the voltage increases above the chosen threshold, the device will automatically cut
					off the supply and turn it back ON only when the voltage is within the desired operating
					range.
				</Text>
				<Text style={styles.toggleDescription}>
					Note: Please consult an appropriate technician before modifying this value.
				</Text>
			</View>
			{highVoltageToggle && (
				<View style={[styles.inputContainer, cardBg]}>
					<Text style={[styles.inputLabel, textColor]}>High Voltage Threshold (V)</Text>
					<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
						<TextInput
							{...elementProps("HighVoltage_Input")}
							style={[styles.textInput, textColor]}
							value={highVoltageValue ? String(highVoltageValue) : ""}
							autoFocus
							onChangeText={handleHighVoltageChange}
							keyboardType="numeric"
							placeholder="Enter voltage value"
							placeholderTextColor="#797979"
							maxLength={3}
						/>
						<Text style={styles.unitText}>V</Text>
					</View>
					{!!highVoltageError && (
						<Text style={[styles.errorText, { paddingLeft: "2%" }]}>{highVoltageError}</Text>
					)}
					<Text style={[styles.descriptionText, { color: "#797979" }]}>
						Note: Input value must be between 231 to 275.
					</Text>
				</View>
			)}
		</>
	);

	const renderLowVoltageContent = () => (
		<View style={styles.content}>
			<View style={[styles.toggleContainer, cardBg]}>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, textColor]}>
						Enable auto cut off during low voltage
					</Text>
					<ToggleSwitch
						{...elementProps("LowVoltage_Toggle")}
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={lowVoltageToggle}
						onToggle={(val) => {
							if (access == null || access == "1") setLowVoltageToggle(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When the voltage decreases below the chosen threshold, the device will automatically cut
					off the supply and turn it back ON when the voltage rises above 20 volts from the chosen
					threshold.
				</Text>
				<Text style={styles.toggleDescription}>
					Note: Please consult an appropriate technician before modifying this value.
				</Text>
			</View>
			{lowVoltageToggle && (
				<View style={[styles.inputContainer, cardBg]}>
					<Text style={[styles.inputLabel, textColor]}>Low Voltage Threshold (V)</Text>
					<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
						<TextInput
							{...elementProps("LowVoltage_Input")}
							style={[styles.textInput, textColor]}
							value={lowVoltageValue ? String(lowVoltageValue) : ""}
							autoFocus
							onChangeText={handleLowVoltageChange}
							keyboardType="numeric"
							placeholder="Enter voltage value"
							placeholderTextColor="#797979"
							maxLength={3}
						/>
						<Text style={styles.unitText}>V</Text>
					</View>
					{!!lowVoltageError && <Text style={styles.errorText}>{lowVoltageError}</Text>}
					<Text style={styles.descriptionText}>Note: Input value must be between 100 to 200.</Text>
				</View>
			)}
		</View>
	);

	const renderAutoTemperatureContent = () => (
		<View style={styles.content}>
			<View style={[styles.toggleContainer, cardBg]}>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, textColor]}>Enable Auto Power ON/OFF</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={autoTempToggle}
						onToggle={(val) => {
							if (access == null || access == "1") setAutoTempToggle(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
						{...elementProps("AutoTemp_Toggle")}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When enabled, the device will automatically turn ON when the temperature rises above the
					ON threshold and turn OFF when it drops below the OFF threshold.
				</Text>
				<Text style={styles.toggleDescription}>
					Note: ON and OFF temperatures must differ by at least 3°C.
				</Text>
			</View>
			{autoTempToggle && (
				<>
					<View style={[styles.inputContainer, cardBg]}>
						<Text style={[styles.inputLabel, textColor]}>Auto ON Temperature (°C)</Text>
						<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
							<TextInput
								{...elementProps("AutoTemp_ON_Input")}
								style={[styles.textInput, textColor]}
								value={onTempValue}
								autoFocus
								onChangeText={handleOnTempChange}
								keyboardType="numeric"
								placeholder="Enter temperature (23–35)"
								placeholderTextColor="#797979"
								maxLength={2}
							/>
							<Text style={styles.unitText}>°C</Text>
						</View>
						{!!onTempError && (
							<Text style={[styles.errorText, { paddingLeft: "2%" }]}>{onTempError}</Text>
						)}
						<Text style={[styles.descriptionText, { color: "#797979" }]}>
							Device turns ON when temperature rises above this value.{"\n"}Note: Input value must be
							between 23 to 35.
						</Text>
					</View>
					<View style={[styles.inputContainer, cardBg]}>
						<Text style={[styles.inputLabel, textColor]}>Auto OFF Temperature (°C)</Text>
						<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
							<TextInput
								{...elementProps("AutoTemp_OFF_Input")}
								style={[styles.textInput, textColor]}
								value={offTempValue}
								onChangeText={handleOffTempChange}
								keyboardType="numeric"
								placeholder="Enter temperature (16–27)"
								placeholderTextColor="#797979"
								maxLength={2}
							/>
							<Text style={styles.unitText}>°C</Text>
						</View>
						{!!offTempError && (
							<Text style={[styles.errorText, { paddingLeft: "2%" }]}>{offTempError}</Text>
						)}
						<Text style={[styles.descriptionText, { color: "#797979" }]}>
							Device turns OFF when temperature drops below this value.{"\n"}Note: Input value must be
							between 16 to 27.
						</Text>
					</View>
				</>
			)}
		</View>
	);

	const renderEnergyMonitorContent = () => (
		<>
			<View style={[styles.toggleContainer, cardBg]}>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, textColor]}>Real-time monitoring</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={energyMonitorToggle}
						onToggle={(val) => {
							if (access == null || access == "1") setEnergyMonitorToggle(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When enabled, the device will automatically collect and update real-time readings such as
					voltage, current, power, and temperature at regular intervals.
				</Text>
				{panel_details?.[serial_no]?.node_type != 1 && (
					<Text style={styles.toggleDescription}>
						Note: The readings provide approximate insights with ~50% accuracy.
					</Text>
				)}
			</View>
		</>
	);

	const renderEnergySavingContent = () => {
		const modeConfigs = [
			{
				mode: 1,
				saving: Energy_Saving_Config.E_Mode1?.percent,
				label: "Less\nCooling",
				Icon: Energy_Mode1_svg,
			},
			{
				mode: 2,
				saving: Energy_Saving_Config.E_Mode2?.percent,
				label: "Moderate\nCooling",
				Icon: Energy_Mode2_svg,
			},
			{
				mode: 3,
				saving: Energy_Saving_Config.E_Mode3?.percent,
				label: "Proper\nCooling",
				Icon: Energy_Mode3_svg,
			},
		];

		const modeDescriptions = {
			1: Globalstrings.EnergySaveDescription_mode1,
			2: Globalstrings.EnergySaveDescription_mode2,
			3: Globalstrings.EnergySaveDescription_mode3,
		};

		const isEnabled = energySavingMode !== 0 && energySavingMode !== false;

		return (
			<View style={styles.content}>
				<View style={[styles.esSectionCard, { backgroundColor: theme.colors.card1 }]}>
					<View style={styles.esHeaderRow}>
						<Text style={[styles.esSectionTitle, { color: theme.colors.textPrimary }]}>
							Energy Saving Modes
						</Text>
						<ToggleSwitch
							onColor={theme.colors.primaryBrand}
							offColor={theme.colors.card2}
							thumbOnStyle={{ backgroundColor: "#FFFFFF" }}
							thumbOffStyle={{ backgroundColor: theme.colors.primaryBrand }}
							size="medium"
							isOn={isEnabled}
							onToggle={(val) => {
								if (access == null || access == "1") setEnergySavingMode(val ? 1 : 0);
								else toastShow("You don't have permission to modify these settings.");
							}}
							{...elementProps("EnergySaving_Toggle")}
						/>
					</View>
					<Text style={[styles.esDescription, { color: theme.colors.textSecondary }]}>
						{Globalstrings.Energydescription}
					</Text>
				</View>

				{isEnabled && (
					<View style={[styles.esSectionCard, { backgroundColor: theme.colors.card1 }]}>
						<Text style={[styles.esModeSelectionTitle, { color: theme.colors.textPrimary }]}>
							Mode Selection
						</Text>
						<View style={styles.esModeRow}>
							{modeConfigs.map(({ mode, saving, label, Icon }) => {
								const isSelected = energySavingMode === mode;
								return (
									<TouchableOpacity
										key={mode}
										activeOpacity={0.8}
										onPress={() => setEnergySavingMode(mode)}
										style={[
											styles.esModeCard,
											{
												backgroundColor: isSelected ? theme.colors.primaryLight : theme.colors.card2,
												borderColor: isSelected ? theme.colors.primaryBrand : "transparent",
												borderWidth: isSelected ? 1.5 : 0,
											},
										]}
										{...elementProps(`EnergySaving_Mode${mode}`)}
									>
										<Text
											style={[
												styles.esSavingText,
												{
													color: isSelected ? theme.colors.textPrimary : theme.colors.textSecondary,
													fontFamily: isSelected ? FONT_FAMILY_BOLD : FONT_FAMILY_REGULAR,
												},
											]}
										>
											Upto {saving}%{"\n"}Saving
										</Text>
										<View
											style={[
												styles.esIconCircle,
												{
													backgroundColor: isSelected ? theme.colors.primaryBrand : theme.colors.card2,
												},
											]}
										>
											<Text
												style={{
													fontSize: isTablet ? 26 : 22,
													color: isSelected ? "#FFFFFF" : theme.colors.textSecondary,
												}}
											>
												⚡
											</Text>
											{isSelected && (
												<View
													style={[styles.esCheckBadge, { backgroundColor: theme.colors.primaryBrand }]}
												>
													<Text style={styles.esCheckMark}>✓</Text>
												</View>
											)}
										</View>
										<Text
											style={[
												styles.esModeLabelText,
												{
													color: isSelected ? theme.colors.textPrimary : theme.colors.textSecondary,
													fontFamily: isSelected ? FONT_FAMILY_BOLD : FONT_FAMILY_REGULAR,
												},
											]}
										>
											{label}
										</Text>
									</TouchableOpacity>
								);
							})}
						</View>
						{modeDescriptions[energySavingMode] && (
							<View style={styles.esNoteRow}>
								<Text style={[styles.esNoteIcon, { color: theme.colors.textSecondary }]}>ⓘ</Text>
								<Text style={[styles.esNoteText, { color: theme.colors.textSecondary }]}>
									{modeDescriptions[energySavingMode]}
								</Text>
							</View>
						)}
					</View>
				)}
			</View>
		);
	};

	const renderLEDQuietModeContent = () => (
		<View style={styles.content}>
			<View style={[styles.toggleContainer, cardBg]}>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, textColor]}>{Globalstrings.LEDQuietMode}</Text>
					<ToggleSwitch
						{...elementProps("settingDevice_LEDQuietMode_toggle")}
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={ledQuietMode}
						onToggle={(val) => {
							if (access == null || access == "1") setLedQuietMode(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When enabled, the panel LEDs will turn off to avoid light disturbance in dark
					environments. The device will continue to operate normally.
				</Text>
			</View>
		</View>
	);

	const renderSwitchLockContent = () => (
		<View style={styles.content}>
			{TABS.length ? (
				<View
					style={{
						flexDirection: "row",
						marginBottom: hpFromPx(20),
						borderBottomWidth: 1,
						borderBottomColor: theme.colors.divider1,
					}}
				>
					<TouchableOpacity
						onPress={() => setSwitchLockTab("physical")}
						style={{
							flex: 1,
							paddingVertical: hpFromPx(12),
							borderBottomWidth: switchLockTab === "physical" ? 2 : 0,
							borderBottomColor: theme.colors.primaryBrand,
						}}
						{...elementProps("SwitchLock_PhysicalTab")}
					>
						<Text
							style={{
								fontSize: rfFromPx(isTablet ? 18 : 14),
								fontFamily: FONT_FAMILY_REGULAR,
								color:
									switchLockTab === "physical" ? theme.colors.primaryBrand : theme.colors.textSecondary,
								textAlign: "center",
							}}
						>
							Physical Switch
						</Text>
					</TouchableOpacity>
					<TouchableOpacity
						onPress={() => setSwitchLockTab("app")}
						style={{
							flex: 1,
							paddingVertical: hpFromPx(12),
							borderBottomWidth: switchLockTab === "app" ? 2 : 0,
							borderBottomColor: theme.colors.primaryBrand,
						}}
						{...elementProps("SwitchLock_AppTab")}
					>
						<Text
							style={{
								fontSize: rfFromPx(isTablet ? 18 : 14),
								fontFamily: FONT_FAMILY_REGULAR,
								color:
									switchLockTab === "app" ? theme.colors.primaryBrand : theme.colors.textSecondary,
								textAlign: "center",
							}}
						>
							App Switch
						</Text>
					</TouchableOpacity>
				</View>
			) : null}

			{switchLockTab === "physical" && (
				<View style={[styles.toggleContainer, { backgroundColor: theme.colors.card1 }]}>
					<View style={styles.toggleRow}>
						<Text style={[styles.toggleLabel, { color: theme.colors.textPrimary }]}>
							Physical lock
						</Text>
						<ToggleSwitch
							{...elementProps("PhysicalSwitchLockON_OFF_Switch")}
							onColor={"#cbaf87"}
							offColor={"#E6EBEC"}
							thumbOnStyle={{ backgroundColor: "white" }}
							thumbOffStyle={{ backgroundColor: theme.colors.primaryBrand }}
							size="medium"
							isOn={lockOn}
							onToggle={(val) => {
								if (access == null || access == "1") setLockOn(val);
								else toastShow("You don't have permission to modify these settings.");
							}}
						/>
					</View>
					<Text style={[styles.Description, { marginBottom: 19, color: theme.colors.textPrimary }]}>
						{productId == "9"
							? "The Physical Lock Mode allows users to disable physical controls on the thermostat, ensuring temperature and settings can only be adjusted through the mobile app."
							: "The Physical Lock Mode allows users to disable a smart panel's physical switches, ensuring the device can only be controlled via the mobile app."}
					</Text>
					{productId != "9" ? (
						<Text style={[styles.toggleDescription, { marginBottom: 10 }]}>
							<Text style={{ fontWeight: "bold" }}>Note:</Text> In emergencies, users can override the
							lock by tapping the physical switch 5 times consecutively within 10 seconds.
						</Text>
					) : null}
				</View>
			)}
			{switchLockTab === "app" && (
				<View style={[styles.toggleContainer, cardBg]}>
					<View style={styles.toggleRow}>
						<Text style={[styles.toggleLabel, textColor]}>App lock</Text>
						<ToggleSwitch
							{...elementProps("AppSwitchLockON_OFF_Switch")}
							onColor={"#cbaf87"}
							offColor={"#E6EBEC"}
							thumbOnStyle={{ backgroundColor: "white" }}
							thumbOffStyle={{ backgroundColor: "#cbaf87" }}
							size="medium"
							isOn={AppLockOn}
							onToggle={(val) => {
								if (access == null || access == "1") setAppLockOn(val);
								else toastShow("You don't have permission to modify these settings.");
							}}
						/>
					</View>
					<Text style={[styles.Description, { marginBottom: 19, color: theme.colors.textPrimary }]}>
						{productId == "9"
							? "App Lock enables monitoring mode — control the thermostat only through its physical controls while monitoring temperature and settings in the mobile app."
							: "App Lock enables monitoring mode — control devices only through physical switches while monitoring status in the app."}
					</Text>
					{productId != "9" ? (
						<Text
							style={[
								styles.toggleDescription,
								{ marginBottom: 10, color: theme.colors.textSecondary },
							]}
						>
							<Text style={{ fontWeight: "bold" }}>Note:</Text> In emergencies, tap the switch five
							times to disable the lock and sync changes.
						</Text>
					) : null}
				</View>
			)}
		</View>
	);

	const renderDisplayTempContent = () => (
		<ToggleCard
			icon={<TemperatureIcon size={20} color={theme.colors.darkBlueShade} />}
			titleEnabled="Showing Room Temperature"
			titleDisabled="Showing Setpoint Temperature"
			isOn={displaySetpointToggle}
			onToggle={(val) => {
				if (access == null || access == "1") setDisplaySetpointToggle(val);
				else toastShow("You don't have permission to modify these settings.");
			}}
			description={
				displaySetpointToggle
					? "The thermostat's display is currently showing the live room (ambient) temperature instead of the configured setpoint temperature. Turn this on to display the configured setpoint temperature."
					: "By default, the thermostat's display shows the configured setpoint temperature. Turn this off to have the display show the live room (ambient) temperature instead."
			}
			cardBg={cardBgColor}
			textColor={textColorValue}
			secondaryTextColor={secondaryTextColor}
			rfFromPx={rfFromPx}
			hpFromPx={hpFromPx}
			wpFromPx={wpFromPx}
			isTablet={isTablet}
		/>
	);

	const renderTimeZoneContent = () => (
		<KeyboardAvoidingView
			style={{ flex: 1 }}
			behavior={Platform.OS === "ios" ? "padding" : "height"}
			keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
		>
			<TouchableWithoutFeedback onPress={Keyboard.dismiss}>
				<View style={{ flex: 1 }}>
					<TimeZoneDropdown
						region={region}
						timezone={timezone}
						index={index}
						serial_no={serial_no}
						access={access}
					/>
				</View>
			</TouchableWithoutFeedback>
		</KeyboardAvoidingView>
	);

	const renderDurationForOnContent = () => (
		<View {...elementProps("Duration_Content")}>
			<View
				style={[styles.toggleContainer, { backgroundColor: theme.colors.card1 }]}
				{...elementProps("Duration_ToggleContainer")}
			>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, { color: theme.colors.textPrimary }]}>Timer ON</Text>
					<ToggleSwitch
						onColor={theme.colors.primaryBrand}
						offColor={theme.colors.card2}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: theme.colors.primaryBrand }}
						size="medium"
						isOn={durationToggle}
						onToggle={(val) => {
							if (access == null || access == "1") setDurationToggle(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
						{...elementProps("Duration_Toggle")}
					/>
				</View>
				<Text
					style={[
						styles.toggleDescription,
						{ marginBottom: 10, color: theme.colors.textSecondary },
					]}
				>
					Configuring the Device ON duration will update the device with the entered value as
					default duration for the switch to be ON.
				</Text>
			</View>
			{durationToggle && (
				<View style={[styles.inputContainer, { backgroundColor: theme.colors.card1 }]}>
					<Text style={[styles.inputLabel, { color: theme.colors.textPrimary }]}>Timer ON</Text>
					<View style={styles.inputRow}>
						<View
							style={[
								styles.inputWrapperSmall,
								{ marginBottom: hpFromPx(isTablet ? 10 : 5), backgroundColor: theme.colors.card1 },
							]}
						>
							<TextInput
								{...elementProps("Duration_Hours_Input")}
								style={[styles.textInput, { color: theme.colors.textPrimary }]}
								value={String(durationHours)}
								onChangeText={handleDurationHoursChange}
								keyboardType="numeric"
								autoFocus
								placeholder="0-23"
								placeholderTextColor="#797979"
								maxLength={2}
							/>
							<Text style={styles.unitText}>hr</Text>
						</View>
					</View>
					{!!durationHoursError && (
						<Text style={[styles.errorText, { paddingLeft: "2%" }]}>{durationHoursError}</Text>
					)}
					<View style={styles.inputRow}>
						<View style={[styles.inputWrapperSmall, { backgroundColor: theme.colors.card1 }]}>
							<TextInput
								{...elementProps("Duration_Minutes_Input")}
								style={[styles.textInput, { color: theme.colors.textPrimary }]}
								value={String(durationMinutes) === "NaN" ? "0" : String(durationMinutes)}
								onChangeText={handleDurationMinutesChange}
								keyboardType="numeric"
								placeholder="0-59"
								placeholderTextColor="#797979"
								maxLength={2}
							/>
							<Text style={styles.unitText}>min</Text>
						</View>
					</View>
					{!!durationMinutesError && (
						<Text style={[styles.errorText, { paddingLeft: "2%" }]}>{durationMinutesError}</Text>
					)}
					<Text
						style={[styles.descriptionText, { paddingLeft: "2%", color: theme.colors.textPrimary }]}
					>
						Note: Hours (0-23), Minutes (0-59).
					</Text>
				</View>
			)}
		</View>
	);

	const renderCoolingValveContent = () => (
		<ToggleCard
			icon={<ValveIcon size={25} color={theme.colors.darkBlue} />}
			titleEnabled="Cooling Valve Enable"
			titleDisabled="Cooling Valve Disabled"
			isOn={coolingValveToggle}
			onToggle={(val) => {
				if (access == null || access == "1") setCoolingValveToggle(val);
				else toastShow("You don't have permission to modify these settings.");
			}}
			description={
				coolingValveToggle
					? "Cooling is running — Valve is open. System is actively cooling the space. The cooling valve is currently open and refrigerant is circulating through the coil. Monitor the coil temperature to ensure efficient operation and avoid over-cooling."
					: "When enabled, the cooling valve will open to allow refrigerant flow through the system coil. The thermostat will control valve operation based on the current temperature setpoint and mode. Ensure the cooling system is properly charged before enabling this feature."
			}
			cardBg={cardBgColor}
			textColor={textColorValue}
			secondaryTextColor={secondaryTextColor}
			rfFromPx={rfFromPx}
			hpFromPx={hpFromPx}
			wpFromPx={wpFromPx}
			isTablet={isTablet}
		/>
	);

	const renderLowTemperatureContent = () => {
		const BUTTON_SIZE = wpFromPx(36);
		const ROW_GAP = 12;
		const [sliderRowWidth, setSliderRowWidth] = useState(0);

		// Available width for the slider = full row width minus both buttons and gaps
		const sliderWidth = sliderRowWidth
			? sliderRowWidth - BUTTON_SIZE * 2 - ROW_GAP * 2
			: undefined;

		return (
			<View
				style={{
					backgroundColor: cardBgColor,
					borderRadius: BORDER_RADIUS.sm,
					paddingVertical: hpFromPx(isTablet ? 22 : 20),
					paddingHorizontal: wpFromPx(isTablet ? 28 : 20),
					marginBottom: 20,
				}}
			>
				{/* Title row */}
				<View
					style={{
						flexDirection: "row",
						alignItems: "center",
						justifyContent: "space-between",
						marginBottom: hpFromPx(14),
					}}
				>
					<View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
						<WarningIcon size={20} color={theme.colors.darkBlueShade} />
						<Text
							style={{
								fontSize: rfFromPx(isTablet ? 20 : 15),
								fontFamily: FONT_FAMILY_BOLD,
								color: textColorValue,
								marginLeft: 10,
								flex: 1,
							}}
						>
							Low Temperature Limit
						</Text>
					</View>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={lowTempToggle}
						onToggle={(val) => {
							if (access == null || access == "1") setLowTempToggle(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
						{...elementProps("LowTemperature_Toggle")}
					/>
				</View>

				{/* Description */}
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 17 : 14),
						fontFamily: FONT_FAMILY_REGULAR,
						color: secondaryTextColor,
						lineHeight: rfFromPx(isTablet ? 26 : 22),
						marginBottom: hpFromPx(20),
					}}
				>
					{lowTempToggle
						? "Low Temperature protection is active. The system will trigger a heating response if the room temperature drops below the defined minimum threshold, preventing damage to equipment and ensuring occupant comfort in cold conditions."
						: "When disabled, there is no minimum temperature limit in effect. Temperature may drop freely with no automatic heating trigger. Enable this feature to protect equipment, pipes, and occupants from dangerously low temperatures. Especially recommended in cold climates or unoccupied spaces."}
				</Text>

				{/* Decrement / slider / increment row */}
				<View
					onLayout={(e) => setSliderRowWidth(e.nativeEvent.layout.width)}
					style={{
						flexDirection: "row",
						alignItems: "center",
						gap: ROW_GAP,
					}}
				>
					<TouchableOpacity
						{...elementProps("LowTemperature_Decrease")}
						activeOpacity={0.7}
						disabled={!lowTempToggle || lowTempValue <= LOW_TEMP_RANGE.MIN}
						onPress={() => setLowTempValue((prev) => Math.max(LOW_TEMP_RANGE.MIN, prev - 1))}
						style={{
							flexShrink: 0,
							width: BUTTON_SIZE,
							height: BUTTON_SIZE,
							borderRadius: BUTTON_SIZE / 2,
							alignItems: "center",
							justifyContent: "center",
							backgroundColor: theme.colors.card2,
							opacity: !lowTempToggle || lowTempValue <= LOW_TEMP_RANGE.MIN ? 0.4 : 1,
						}}
					>
						<Text
							style={{
								fontSize: rfFromPx(20),
								fontWeight: "700",
								color: textColorValue,
								lineHeight: rfFromPx(22),
							}}
						>
							−
						</Text>
					</TouchableOpacity>

					{/* Only render once we know the width — avoids a frame where the
				    slider mounts at its default fixed width and briefly overflows */}
					{sliderWidth ? (
						<TemperatureSlider
							initialValue={lowTempValue}
							onValueChange={setLowTempValue}
							theme={theme}
							rfFromPx={rfFromPx}
							hpFromPx={hpFromPx}
							isTablet={isTablet}
							disabled={!lowTempToggle}
							width={sliderWidth}
							range={LOW_TEMP_RANGE}
						/>
					) : (
						<View style={{ flex: 1, height: 40 }} />
					)}

					<TouchableOpacity
						{...elementProps("LowTemperature_Increase")}
						activeOpacity={0.7}
						disabled={!lowTempToggle || lowTempValue >= LOW_TEMP_RANGE.MAX}
						onPress={() => setLowTempValue((prev) => Math.min(LOW_TEMP_RANGE.MAX, prev + 1))}
						style={{
							flexShrink: 0,
							width: BUTTON_SIZE,
							height: BUTTON_SIZE,
							borderRadius: BUTTON_SIZE / 2,
							alignItems: "center",
							justifyContent: "center",
							backgroundColor: theme.colors.card2,
							opacity: !lowTempToggle || lowTempValue >= LOW_TEMP_RANGE.MAX ? 0.4 : 1,
						}}
					>
						<Text
							style={{
								fontSize: rfFromPx(20),
								fontWeight: "700",
								color: textColorValue,
								lineHeight: rfFromPx(22),
							}}
						>
							+
						</Text>
					</TouchableOpacity>
				</View>

				{/* Range hint */}
				<Text
					style={{
						fontSize: rfFromPx(isTablet ? 13 : 11),
						fontFamily: FONT_FAMILY_REGULAR,
						color: secondaryTextColor,
						marginTop: hpFromPx(8),
						textAlign: "center",
					}}
				>
					Range: {LOW_TEMP_RANGE.MIN}°C – {LOW_TEMP_RANGE.MAX}°C
				</Text>
			</View>
		);
	};

	const renderEcoModeContent = () => (
		<ToggleCard
			icon={<EcoModeIcon size={20} color={theme.colors.green} />}
			titleEnabled="Eco Mode Enabled"
			titleDisabled="Eco Mode Disabled"
			isOn={ecoModeToggle}
			onToggle={(val) => {
				if (access == null || access == "1") setEcoModeToggle(val);
				else toastShow("You don't have permission to modify these settings.");
			}}
			description={
				ecoModeToggle
					? "Eco Mode is active. The thermostat is automatically reducing energy consumption by optimizing device performance and running schedules. Temperature setpoints are adjusted slightly to minimize energy use while maintaining acceptable comfort levels."
					: "Eco Mode reduces energy consumption automatically by optimizing device performance and schedules. When enabled, the thermostat intelligently manages temperature cycles to lower your energy footprint without significantly impacting comfort. Ideal for off-peak hours and unoccupied rooms."
			}
			cardBg={cardBgColor}
			textColor={textColorValue}
			secondaryTextColor={secondaryTextColor}
			rfFromPx={rfFromPx}
			hpFromPx={hpFromPx}
			wpFromPx={wpFromPx}
			isTablet={isTablet}
		/>
	);

	const renderSleepModeContent = () => (
		<ToggleCard
			icon={<SleepIcon size={20} color={theme.colors.purple} />}
			titleEnabled="Sleep Mode Enabled"
			titleDisabled="Sleep Mode Disabled"
			isOn={sleepModeToggle}
			onToggle={(val) => {
				if (access == null || access == "1") setSleepModeToggle(val);
				else toastShow("You don't have permission to modify these settings.");
			}}
			description={
				sleepModeToggle
					? "Sleep Mode is currently active. The thermostat is automatically adjusting the temperature gradually during sleep hours to improve comfort and reduce energy consumption. Fan speed and cooling cycles are optimized for quiet, efficient overnight operation."
					: "When enabled, Sleep Mode automatically adjusts the temperature gradually during sleep to improve comfort and reduce energy consumption. The system will slowly raise or lower the setpoint over the course of the night, helping you fall asleep comfortably and wake up refreshed without wasting energy."
			}
			cardBg={cardBgColor}
			textColor={textColorValue}
			secondaryTextColor={secondaryTextColor}
			rfFromPx={rfFromPx}
			hpFromPx={hpFromPx}
			wpFromPx={wpFromPx}
			isTablet={isTablet}
		/>
	);

	const renderButtonLockContent = () => (
		<ToggleCard
			icon={<LockIcon size={20} color={theme.colors.red} />}
			titleEnabled="Button Lock Enabled"
			titleDisabled="Button Lock Disabled"
			isOn={buttonLockToggle}
			onToggle={(val) => {
				if (access == null || access == "1") setButtonLockToggle(val);
				else toastShow("You don't have permission to modify these settings.");
			}}
			description={
				buttonLockToggle
					? "Button Lock is currently active. The physical buttons on the thermostat are disabled to prevent accidental or unauthorized changes. Use the app to adjust settings while the lock is enabled."
					: "When enabled, Button Lock disables the physical buttons on the thermostat, preventing accidental presses or unauthorized changes. You can still control the thermostat remotely through the app while the buttons are locked."
			}
			cardBg={cardBgColor}
			textColor={textColorValue}
			secondaryTextColor={secondaryTextColor}
			rfFromPx={rfFromPx}
			hpFromPx={hpFromPx}
			wpFromPx={wpFromPx}
			isTablet={isTablet}
		/>
	);

	// ─── Three-phase device (product type 8) render helpers ──────────────────
	const validLoadInput = (val) => /^\d{0,3}(\.\d{0,2})?$/.test(val);
	const handleMinLoadChange = (text) => {
		if (text === "" || validLoadInput(text)) {
			setMinLoadCurrent(text);
			setMinLoadError("");
		}
	};
	const handleMaxLoadChange = (text) => {
		if (text === "" || validLoadInput(text)) {
			setMaxLoadCurrent(text);
			setMaxLoadError("");
		}
	};

	const renderPhaseNoLoadReverseContent = () => (
		<View style={styles.content}>
			<View style={[styles.toggleContainer, cardBg]}>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, textColor]}>Enable Detection</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={phaseDetectionToggle}
						onToggle={(val) => {
							if (access == null || access == "1") setPhaseDetectionToggle(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
						{...elementProps("PhaseDetection_Toggle")}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When enabled, the device shuts off on a no-load condition or when the R-Y-B phase sequence
					is reversed, protecting the connected motor.
				</Text>
			</View>
		</View>
	);

	const renderPhaseLoadThresholdContent = () => (
		<View style={styles.content}>
			<View style={[styles.toggleContainer, cardBg]}>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, textColor]}>Enable Load Threshold</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={phaseLoadToggle}
						onToggle={(val) => {
							if (access == null || access == "1") setPhaseLoadToggle(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
						{...elementProps("PhaseLoad_Toggle")}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					Protects the motor when the current drops below the minimum or rises above the full load
					threshold.
				</Text>
			</View>
			{phaseLoadToggle && (
				<>
					<View style={[styles.inputContainer, cardBg]}>
						<Text style={[styles.inputLabel, textColor]}>Minimum Load Current (A)</Text>
						<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
							<TextInput
								{...elementProps("MinLoad_Input")}
								style={[styles.textInput, textColor]}
								value={minLoadCurrent}
								onChangeText={handleMinLoadChange}
								keyboardType="decimal-pad"
								placeholder={`0 - ${MAX_LOAD_CURRENT}`}
								placeholderTextColor="#797979"
								maxLength={6}
							/>
							<Text style={styles.unitText}>A</Text>
						</View>
						{!!minLoadError && (
							<Text style={[styles.errorText, { paddingLeft: "2%" }]}>{minLoadError}</Text>
						)}
					</View>
					<View style={[styles.inputContainer, cardBg]}>
						<Text style={[styles.inputLabel, textColor]}>Full Load Current (A)</Text>
						<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
							<TextInput
								{...elementProps("MaxLoad_Input")}
								style={[styles.textInput, textColor]}
								value={maxLoadCurrent}
								onChangeText={handleMaxLoadChange}
								keyboardType="decimal-pad"
								placeholder={`0 - ${MAX_LOAD_CURRENT}`}
								placeholderTextColor="#797979"
								maxLength={6}
							/>
							<Text style={styles.unitText}>A</Text>
						</View>
						{!!maxLoadError && (
							<Text style={[styles.errorText, { paddingLeft: "2%" }]}>{maxLoadError}</Text>
						)}
					</View>
				</>
			)}
		</View>
	);

	const renderDryRunProtectionContent = () => (
		<View style={styles.content}>
			<View style={[styles.toggleContainer, cardBg]}>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, textColor]}>Enable Dry Run Protection</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={dryRunToggle}
						onToggle={(val) => {
							if (access == null || access == "1") setDryRunToggle(val);
							else toastShow("You don't have permission to modify these settings.");
						}}
						{...elementProps("DryRun_Toggle")}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When enabled, the device detects a dry-run (no water/flow) condition and automatically
					shuts off the motor to prevent damage.
				</Text>
			</View>
		</View>
	);

	// ─── Screen title ──────────────────────────────────────────────────────────
	const getTitle = () => {
		switch (voltageType) {
			case "HighVoltage":
				return "High Voltage Cutoff";
			case "LowVoltage":
				return "Low Voltage Cutoff";
			case "Lock Mode":
				return "Lock Mode";
			case "Time Zone Configuration":
				return "Time Zone Configuration";
			case "Energy Monitor":
				return "Real-time Monitor";
			case "AutoONtemperature":
				return "Temperature Based ON/OFF";
			case "Energy_Saving":
				return "Energy Saving";
			case "LEDQuietMode":
				return "LED Quiet Mode";

			case "CoolingValve":
				return "Cooling Valve";
			case "TemperatureSetting":
				return "Temperature Setting";
			case "LowTemperature":
				return "Low Temperature";
			case "EcoMode":
				return "Eco Mode";
			case "SleepMode":
				return "Sleep Mode";
			case "DisplayTemp":
				return "Display Temperature";
			case "PhaseNoLoadReverse":
				return "Phase No Load & Phase Reverse";
			case "PhaseLoadThreshold":
				return "Phase Load Threshold";
			case "DryRunProtection":
				return "Dry Run Protection";
			default:
				return "Timer Configuration";
		}
	};

	// ─── Content router ────────────────────────────────────────────────────────
	const renderContent = () => {
		switch (voltageType) {
			case "HighVoltage":
				return renderHighVoltageContent();
			case "LowVoltage":
				return renderLowVoltageContent();
			case "Lock Mode":
				return renderSwitchLockContent();
			case "Time Zone Configuration":
				return renderTimeZoneContent();
			case "Energy Monitor":
				return renderEnergyMonitorContent();
			case "AutoONtemperature":
				return renderAutoTemperatureContent();
			case "Energy_Saving":
				return renderEnergySavingContent();
			case "LEDQuietMode":
				return renderLEDQuietModeContent();
			case "AutoFan":
				return renderAutoFanContent();
			case "CoolingValve":
				return renderCoolingValveContent();
			case "LowTemperature":
				return renderLowTemperatureContent();
			case "EcoMode":
				return renderEcoModeContent();
			case "SleepMode":
				return renderSleepModeContent();
			case "DisplayTemp":
				return renderDisplayTempContent();
			case "ButtonLock":
				return renderButtonLockContent();
			case "PhaseNoLoadReverse":
				return renderPhaseNoLoadReverseContent();
			case "PhaseLoadThreshold":
				return renderPhaseLoadThresholdContent();
			case "DryRunProtection":
				return renderDryRunProtectionContent();
			default:
				return renderDurationForOnContent();
		}
	};

	return (
		<SafeAreaView
			{...elementProps("SettingsScreen_Container")}
			style={[styles.container, { backgroundColor: theme.colors.background }]}
		>
			{loading && (
				<>
					<View
						style={{
							position: "absolute",
							top: 0,
							left: 0,
							right: 0,
							bottom: 0,
							backgroundColor: "rgba(0,0,0,0.3)",
							zIndex: 9998,
						}}
					/>
					<View
						style={{
							flex: 1,
							position: "absolute",
							justifyContent: "center",
							alignItems: "center",
							alignSelf: "center",
							zIndex: 9999,
							paddingTop: Platform.OS === "android" ? 0 : "90%",
						}}
					>
						<LottieView
							style={{
								width: Platform.OS === "android" ? 500 : 100,
								height: Platform.OS === "android" ? height : 150,
							}}
							source={require("lottieAssets/sync1.json")}
							autoPlay
							resizeMode="contain"
						/>
					</View>
				</>
			)}

			<HeaderComponent
				navigation={navigation}
				showMenu={true}
				theme={theme}
				title={getTitle()}
				{...elementProps("SettingsScreen_Header")}
			/>

			<KeyboardAvoidingView
				style={{ flex: 1 }}
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
				{...elementProps("SettingsScreen_KeyboardAvoidingView")}
			>
				<View style={styles.mainContainer} {...elementProps("SettingsScreen_MainContainer")}>
					<ScrollView
						{...elementProps("SettingsScreen_ScrollView")}
						contentContainerStyle={styles.scrollContent}
						showsVerticalScrollIndicator={false}
						style={[
							styles.scrollView,
							{ backgroundColor: theme.colors.background, paddingHorizontal: MOBILE_SCREEN_PADDING },
						]}
					>
						{renderContent()}
					</ScrollView>

					{voltageType !== "Time Zone Configuration" && (
						<View
							style={[styles.bottomContainer, { backgroundColor: theme.colors.background }]}
							{...elementProps("SettingsScreen_BottomContainer")}
						>
							<ButtonComponent
								{...elementProps("Setting_configuration_Save_Button")}
								buttonName={"Save"}
								onPress={hasChanges() ? handleSave : null}
								loader={false}
								disabled={!hasChanges()}
							/>
						</View>
					)}
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

export default SettingConfiguration;
