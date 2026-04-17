import React, { useState, useEffect } from "react";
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
	Alert,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import NetInfo from "@react-native-community/netinfo";
import { useDispatch, useSelector } from "react-redux";
import { AuthContext } from "../../../Store/context";
import { sendMessage } from "../../../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import {
	auto_OnOff_Temperature,
	lock_mode,
	panel_energy_id,
	useTheme,
	Energy_Configuration_Feature,
	getAllSwitchDetails_Temp,
	setSwitchesDetails_Temp,
	setTransaction_info,
	apiService,
	updateDeviceSettings,
	updateMultipleDeviceSettings,
	let_quiet_mode,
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
import { elementProps } from "../../../helper/elementid";
import RetryMsg_Timer from "../../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/retry_Message";
import { socketEmit_Events } from "../../../InstantSocket/InstantSocketIntialize";
import { Energy_Saving_Config, PRODUCT_TYPE } from "../../../constants";
import { saveConsole } from "../../../Application_Configuration_Modules/applicationLog/console";
import Globalstrings from "../../../Application_Configuration_Modules/Localisation/Localisation";
import {
	Energy_Mode1_svg,
	Energy_Mode2_svg,
	Energy_Mode3_svg,
	Energy_Selected_SVG,
} from "../../../Application_Configuration_Modules/screenComponents/Energy_Saving_Components";
// import { Energy_Saving_Config } from "../../../Application_Configuration_Modules/commonConfiguration/commonConstants";
// import {
// 	Energy_Mode1_svg,
// 	Energy_Mode2_svg,
// 	Energy_Mode3_svg,
// 	Energy_Selected_SVG,
// } from "../../../Application_Configuration_Modules/screenComponents/Energy_Saving_Components";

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

	const { voltageType, serial_no, relay_id, access } = route.params;

	// ─── Safely resolve device index ──────────────────────────────────────────
	// findIndexConfig may return -1 if serial_no is undefined; guard against that.
	const index = React.useMemo(() => {
		if (!serial_no) return -1;
		return findIndexConfig(associative_devices, serial_no);
	}, [associative_devices, serial_no]);

	const device_Id = index >= 0 ? associative_devices[index]?.device_Id : undefined;

	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection[serial_no]?.connection,
	);
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	const panel_details = useSelector((state) => state.deviceDetails_state.panel_info[serial_no]);
	const switchSetting = settingsDetails?.[relay_id];

	const region = settingsDetails?.region || "";
	const timezone = settingsDetails?.timezone || "";
	const energyId = Object.keys(settingsDetails ?? {})
		.filter((key) => !isNaN(key))
		.map(Number);

	// ─── Toggle / value states ─────────────────────────────────────────────────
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

	// ── Temperature ON/OFF ────────────────────────────────────────────────────
	// Read initial values from route.params (passed by SettingsIndex) so the
	// screen always opens with the correct current device values.
	// const [autoTempToggle, setAutoTempToggle] = useState(!!route.params?.currentToggleState);

	// const [onTempValue, setOnTempValue] = useState(
	// 	route.params?.currentValue != null ? String(route.params.currentValue) : "",
	// );
	// const [offTempValue, setOffTempValue] = useState(
	// 	route.params?.currentValue1 != null ? String(route.params.currentValue1) : "",
	// );

	const [autoTempToggle, setAutoTempToggle] = useState(!!settingsDetails?.auto_onoff_enable);
	const [onTempValue, setOnTempValue] = useState(
		settingsDetails?.high_temp_thrs != null ? String(settingsDetails.high_temp_thrs) : "",
	);
	const [offTempValue, setOffTempValue] = useState(
		settingsDetails?.low_temp_thrs != null ? String(settingsDetails.low_temp_thrs) : "",
	);
	const [onTempError, setOnTempError] = useState("");
	const [offTempError, setOffTempError] = useState("");

	// ── Energy Saving (Szephyr) ───────────────────────────────────────────────
	// currentToggleState carries the current energy_config_mode (0 = off, 1/2/3 = mode)
	// const initialEnergySavingMode = route.params?.currentToggleState ?? 0;
	// const [energySavingMode, setEnergySavingMode] = useState(initialEnergySavingMode);

	const [energySavingMode, setEnergySavingMode] = useState(
		settingsDetails?.energy_config_mode ?? 0,
	);

	// ── LED Quiet Mode (Szephyr) ──────────────────────────────────────────────
	// const [ledQuietMode, setLedQuietMode] = useState(!!route.params?.currentToggleState);
	const [ledQuietMode, setLedQuietMode] = useState(!!settingsDetails?.dev_led_quiet_mode);

	const hours = String(Math.floor((switchSetting?.timer_dur ?? 0) / 60));
	const minutes = String((switchSetting?.timer_dur ?? 0) % 60);
	const [durationHours, setDurationHours] = useState(hours);
	const [durationMinutes, setDurationMinutes] = useState(minutes);

	// ─── Validation states ─────────────────────────────────────────────────────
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

	useEffect(() => {
		if (switchSetting?.app_switch_lock !== undefined) {
			setAppLockOn(switchSetting.app_switch_lock);
		}
	}, [switchSetting?.app_switch_lock]);

	// ─── Validation helpers ────────────────────────────────────────────────────
	const isNumeric = (val) => /^\d+$/.test(val);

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
	const validateTempCrossField = (onVal, offVal) => {
		if (!onVal || !offVal) return "";
		if (!/^\d+$/.test(onVal) || !/^\d+$/.test(offVal)) return "";
		const diff = Math.abs(parseInt(onVal, 10) - parseInt(offVal, 10));
		if (diff < 3) return "ON and OFF temperatures must differ by at least 3°C";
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
	const handleOnTempChange = (val) => {
		const clean = val.replace(/[^0-9]/g, "");
		setOnTempValue(clean);
		const err = validateOnTemp(clean);
		const crossErr = offTempValue ? validateTempCrossField(clean, offTempValue) : "";
		setOnTempError(crossErr || err);
	};
	const handleOffTempChange = (val) => {
		const clean = val.replace(/[^0-9]/g, "");
		setOffTempValue(clean);
		const err = validateOffTemp(clean);
		const crossErr = onTempValue ? validateTempCrossField(onTempValue, clean) : "";
		setOffTempError(crossErr || err);
	};

	const isHighVoltage = voltageType === "HighVoltage";

	// ─── hasChanges ────────────────────────────────────────────────────────────
	const hasChanges = () => {
		if (voltageType === "SwitchLock" && switchLockTab === "physical") {
			return lockOn !== originalValues.lockOn;
		} else if (voltageType === "SwitchLock" && switchLockTab === "app") {
			return AppLockOn !== originalValues.AppLockOn;
		}
		// All other config screens allow save freely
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

	// ─── handleSave ────────────────────────────────────────────────────────────
	const handleSave = async () => {
		Keyboard.dismiss();
		// Connectivity check — skip for app-lock and energy saving (API-only)

		const netState = await NetInfo.fetch();
		console.error("Network state:", netState);
		if (!netState.isInternetReachable) {
			if (Platform.OS === "android") {
				toastShow("Please check your internet connection and try again!");
			} else {
				Alert.alert("Network Error", "Please check your internet connection and try again!");
			}
			return;
		}
		if (
			!connectivity &&
			switchLockTab !== "app" &&
			voltageType !== "Energy_Saving" &&
			voltageType !== "LEDQuietMode" &&
			voltageType !== "Energy Monitor"
		) {
			return toastShow(
				"Device lost connectivity. Please try again once the device is reconnected.",
			);
		}

		if (access != null && access != "1") {
			return toastShow("You don't have permission to modify these settings.");
		}

		// ── High Voltage ──────────────────────────────────────────────────────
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
			const { frame, trancact } = await panel_energy_id(energyId, data);
			setTransaction_info({ transId: trancact, msg_id: 61, serial_no });
			setLoading(true);
			await RetryMsg_Timer.retries_Message_Function(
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

			// ── Low Voltage ───────────────────────────────────────────────────────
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
			const { frame, trancact } = await panel_energy_id(energyId, data);

			const successActionLowVolt = () => {
				setLoading(false);
				toastShow("Low voltage threshold value saved");
				navigation.goBack();
			};
			setTransaction_info({ transId: trancact, msg_id: 61, serial_no });
			setLoading(true);
			await RetryMsg_Timer.retries_Message_Function(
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

			// ── Duration For ON ───────────────────────────────────────────────────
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

			// ── Switch Lock ───────────────────────────────────────────────────────
		} else if (voltageType === "SwitchLock" && switchLockTab === "physical") {
			const deviceDetails_editedData = { lock_on: lockOn };
			const updateData = {
				[serial_no]: {
					...settingsDetails,
					[relay_id]: {
						...settingsDetails?.[relay_id],
						...deviceDetails_editedData,
					},
				},
			};
			const switchLock_relayIds = Object.entries(updateData?.[serial_no] || {})
				.filter(([key]) => !isNaN(key))
				.map(([, item]) => (item?.lock_on ? 1 : 0));
			const { frame, trancact, datas } = await lock_mode({ manual_lock: switchLock_relayIds });
			sendMessage(frame, serial_no, undefined, "", "", 22, trancact, datas)
				.then(async () => {
					toastShow(
						lockOn
							? "Switch Lock has been enabled successfully!"
							: "Switch Lock has been disabled successfully!",
					);
					await apiService({
						url: "users/create-devicelock-notification",
						data: {
							device_Id: device_Id,
							switch_id: relay_id,
							typeOfNotify: lockOn ? 3 : 4,
						},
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
		} else if (voltageType === "SwitchLock" && switchLockTab === "app") {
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

			// ── Temperature Based ON/OFF ──────────────────────────────────────────
			// FIX: was silently failing because:
			//   1. Globalstrings was not imported
			//   2. index could be -1 when serial_no was missing
			//   3. redux dispatch was correct but frame build used wrong serial_no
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
			}

			const deviceDetails_editedData = {
				auto_onoff_enable: autoTempToggle,
				high_temp_thrs: autoTempToggle ? Number(onTempValue) : Number(onTempValue || 28),
				low_temp_thrs: autoTempToggle ? Number(offTempValue) : Number(offTempValue || 24),
			};

			// ① Save to Redux FIRST so UI reflects immediately
			dispatch(updateDeviceSettings({ serial_no, settings: deviceDetails_editedData }));
			console.log("[AutoTemp] Redux dispatched:", JSON.stringify(deviceDetails_editedData));
			console.log("[AutoTemp] frame data:", JSON.stringify(frameData));

			// ② Build the BLE frame
			const frameData = {
				high_temp_thrs: deviceDetails_editedData.high_temp_thrs,
				auto_onoff_enable: autoTempToggle,
				// Use settingsDetails for sch_ovr_auto_onoff — falls back to false safely
				sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff ?? false,
				low_temp_thrs: deviceDetails_editedData.low_temp_thrs,
				setorquery: 1,
			};
			const { frame } = await auto_OnOff_Temperature(frameData);

			// ③ Send to device using the CORRECT serial_no (from route.params, not index lookup)
			sendMessage(frame, serial_no);

			// ④ Toast + navigate
			toastShow(
				autoTempToggle
					? Globalstrings.autoOnTemperatureUpdateSuccessfully
					: Globalstrings.autoPowerOnfeatureDisabled,
			);
			navigation.goBack();

			// ── Energy Monitor ────────────────────────────────────────────────────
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
						updateDeviceSettings({
							serial_no,
							settings: { periodic_on_off: energyMonitorToggle },
						}),
					);
					toastShow("Energy Monitor setting updated successfully!");
					socketEmit_Events(
						{ product_type: PRODUCT_TYPE, serial_no, toggle_sts: energyMonitorToggle },
						"4",
					);
					navigation.goBack();
				} catch (err) {
					saveConsole("error", "Energy Monitor Setting Update", err);
				}
			}

			// ── Energy Saving (Szephyr) ───────────────────────────────────────────
		} else if (voltageType === "Energy_Saving") {
			// Map numeric mode to Energy_Saving_Config entry (mirrors RedirectButtonFunc)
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

			// ① Update Redux
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: { energy_config_mode: final_update_Value?.energy_config_mode },
				}),
			);

			// ② Build frame + send to device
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
			sendMessage(frame, serial_no);

			toastShow(Globalstrings.Energysaving_toast);
			navigation.goBack();

			// ── LED Quiet Mode (Szephyr) ──────────────────────────────────────────
		} else if (voltageType === "LEDQuietMode") {
			// This mirrors SwitchButtonFunc for dev_led_quiet_mode
			dispatch(
				updateDeviceSettings({
					serial_no,
					settings: { dev_led_quiet_mode: ledQuietMode },
				}),
			);
			// LED quiet mode is a simple toggle sent via the existing switch command
			// The exact frame builder may differ per codebase; using sendMessage with key
			var { frame, trancact, datas } = await let_quiet_mode({ dev_led_quiet_mode: ledQuietMode });
			sendMessage(frame, serial_no, undefined, "", "", "led_quiet_mode");
			toastShow(
				ledQuietMode
					? "LED Quiet Mode enabled successfully!"
					: "LED Quiet Mode disabled successfully!",
			);
			navigation.goBack();
		}
	};

	// ─── Styles ────────────────────────────────────────────────────────────────
	const styles = StyleSheet.create({
		container: { flex: 1 },
		mainContainer: { flex: 1, width: "100%", alignSelf: "center" },
		scrollView: { flex: 1 },
		scrollContent: { paddingBottom: 20 },
		content: {},
		toggleContainer: {
			backgroundColor: "#fff",
			borderRadius: 10,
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
			borderRadius: 10,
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
			borderRadius: 10,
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
		// Energy Saving specific
		energySavingModeRow: {
			flexDirection: "row",
			justifyContent: "space-around",
			backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#202020",
			borderRadius: 8,
			marginTop: 8,
		},
		energySavingModeItem: {
			flexDirection: "column",
			alignItems: "center",
			marginBottom: hpFromPx(20),
			marginTop: hpFromPx(10),
		},
		energySavingText: {
			color: "#fff",
			fontSize: rfFromPx(isTablet ? 16 : 12),
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});

	// ─── Render helpers ────────────────────────────────────────────────────────

	const cardBg = { backgroundColor: app_theme?.mode === "dark" ? "#23262A" : "#ffffff" };
	const textColor = { color: app_theme?.mode === "dark" ? "#F2F2F2" : "#323232" };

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
							if (access == null || access == "1") {
								setHighVoltageToggle(val);
							} else {
								toastShow("You don't have permission to modify these settings.");
							}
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
							if (access == null || access == "1") {
								setLowVoltageToggle(val);
							} else {
								toastShow("You don't have permission to modify these settings.");
							}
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
							if (access == null || access == "1") {
								setAutoTempToggle(val);
							} else {
								toastShow("You don't have permission to modify these settings.");
							}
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
							Device turns ON when temperature rises above this value.{"\n"}
							Note: Input value must be between 23 to 35.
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
							Device turns OFF when temperature drops below this value.{"\n"}
							Note: Input value must be between 16 to 27.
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
					<Text style={[styles.toggleLabel, textColor]}>Enable energy monitoring</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={energyMonitorToggle}
						onToggle={(val) => {
							if (access == null || access == "1") {
								setEnergyMonitorToggle(val);
							} else {
								toastShow("You don't have permission to modify these settings.");
							}
						}}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When enabled, the device will automatically collect and update voltage, current, and power
					readings at regular intervals.
				</Text>
				{panel_details?.[serial_no]?.node_type != 1 && (
					<Text style={styles.toggleDescription}>
						Note: The readings provide approximate insights with ~50% accuracy.
					</Text>
				)}
			</View>
		</>
	);

	// ── Energy Saving (Szephyr) ────────────────────────────────────────────────
	const renderEnergySavingContent = () => (
		<View style={styles.content}>
			<View style={[styles.toggleContainer, cardBg]}>
				<View style={styles.toggleRow}>
					<Text style={[styles.toggleLabel, textColor]}>Energy Saving</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={energySavingMode !== 0 && energySavingMode !== false}
						onToggle={(val) => {
							if (access == null || access == "1") {
								setEnergySavingMode(val ? 1 : 0);
							} else {
								toastShow("You don't have permission to modify these settings.");
							}
						}}
						{...elementProps("EnergySaving_Toggle")}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					{Globalstrings.Energydescription}
				</Text>
			</View>

			{energySavingMode !== 0 && energySavingMode !== false && (
				<>
					<View style={[styles.inputContainer, cardBg]}>
						<Text style={[styles.inputLabel, textColor]}>Select Energy Saving Mode</Text>
					</View>
					<View style={styles.energySavingModeRow}>
						{[1, 2, 3].map((mode) => {
							const ModeIcon =
								mode === 1 ? Energy_Mode1_svg : mode === 2 ? Energy_Mode2_svg : Energy_Mode3_svg;
							const percent =
								mode === 1
									? Energy_Saving_Config.E_Mode1?.percent
									: mode === 2
									? Energy_Saving_Config.E_Mode2?.percent
									: Energy_Saving_Config.E_Mode3?.percent;
							return (
								<View key={mode} style={styles.energySavingModeItem}>
									<Text style={styles.energySavingText}>Upto {percent}%</Text>
									<Text style={styles.energySavingText}>Saving</Text>
									<TouchableOpacity
										style={{ alignItems: "center", marginTop: hpFromPx(10) }}
										onPress={() => setEnergySavingMode(mode)}
										{...elementProps(`EnergySaving_Mode${mode}`)}
									>
										<ModeIcon elementProps={elementProps} enable={energySavingMode === mode} />
										<View style={{ marginTop: hpFromPx(9) }}>
											<Energy_Selected_SVG enable={energySavingMode === mode} />
										</View>
									</TouchableOpacity>
								</View>
							);
						})}
					</View>

					{energySavingMode === 1 && (
						<View style={[styles.inputContainer, cardBg]}>
							<Text style={[styles.descriptionText, textColor]}>
								{Globalstrings.EnergySaveDescription_mode1}
							</Text>
						</View>
					)}
					{energySavingMode === 2 && (
						<View style={[styles.inputContainer, cardBg]}>
							<Text style={[styles.descriptionText, textColor]}>
								{Globalstrings.EnergySaveDescription_mode2}
							</Text>
						</View>
					)}
					{energySavingMode === 3 && (
						<View style={[styles.inputContainer, cardBg]}>
							<Text style={[styles.descriptionText, textColor]}>
								{Globalstrings.EnergySaveDescription_mode3}
							</Text>
						</View>
					)}
				</>
			)}
		</View>
	);

	// ── LED Quiet Mode (Szephyr) ───────────────────────────────────────────────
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
							if (access == null || access == "1") {
								setLedQuietMode(val);
							} else {
								toastShow("You don't have permission to modify these settings.");
							}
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
							color: switchLockTab === "app" ? theme.colors.primaryBrand : theme.colors.textSecondary,
							textAlign: "center",
						}}
					>
						App Switch
					</Text>
				</TouchableOpacity>
			</View>

			{switchLockTab === "physical" && (
				<View style={[styles.toggleContainer, { backgroundColor: theme.colors.card1 }]}>
					<View style={styles.toggleRow}>
						<Text style={[styles.toggleLabel, { color: theme.colors.textPrimary }]}>
							Physical Switch lock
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
								if (access == null || access == "1") {
									setLockOn(val);
								} else {
									toastShow("You don't have permission to modify these settings.");
								}
							}}
						/>
					</View>
					<Text style={[styles.Description, { marginBottom: 19, color: theme.colors.textPrimary }]}>
						The Physical Switch Lock Mode allows users to disable a smart panel's physical switches,
						ensuring the device can only be controlled via the mobile app.
					</Text>
					<Text style={[styles.toggleDescription, { marginBottom: 10 }]}>
						<Text style={{ fontWeight: "bold" }}>Note:</Text> In emergencies, users can override the
						lock by tapping the physical switch 5 times consecutively within 10 seconds.
					</Text>
				</View>
			)}

			{switchLockTab === "app" && (
				<View style={[styles.toggleContainer, cardBg]}>
					<View style={styles.toggleRow}>
						<Text style={[styles.toggleLabel, textColor]}>App Switch lock</Text>
						<ToggleSwitch
							{...elementProps("AppSwitchLockON_OFF_Switch")}
							onColor={"#cbaf87"}
							offColor={"#E6EBEC"}
							thumbOnStyle={{ backgroundColor: "white" }}
							thumbOffStyle={{ backgroundColor: "#cbaf87" }}
							size="medium"
							isOn={AppLockOn}
							onToggle={(val) => {
								if (access == null || access == "1") {
									setAppLockOn(val);
								} else {
									toastShow("You don't have permission to modify these settings.");
								}
							}}
						/>
					</View>
					<Text style={[styles.Description, { marginBottom: 19, color: theme.colors.textPrimary }]}>
						App Switch Lock enables monitoring mode — control devices only through physical switches
						while monitoring status in the app.
					</Text>
					<Text
						style={[
							styles.toggleDescription,
							{ marginBottom: 10, color: theme.colors.textSecondary },
						]}
					>
						<Text style={{ fontWeight: "bold" }}>Note:</Text> In emergencies, tap the switch five
						times to disable the lock and sync changes.
					</Text>
				</View>
			)}
		</View>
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
						offColor={theme.colors.card1}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: theme.colors.primaryBrand }}
						size="medium"
						isOn={durationToggle}
						onToggle={(val) => {
							if (access == null || access == "1") {
								setDurationToggle(val);
							} else {
								toastShow("You don't have permission to modify these settings.");
							}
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

	// ─── Screen title ──────────────────────────────────────────────────────────
	const getTitle = () => {
		switch (voltageType) {
			case "HighVoltage":
				return "High Voltage Cutoff";
			case "LowVoltage":
				return "Low Voltage Cutoff";
			case "SwitchLock":
				return "Switch Lock";
			case "Time Zone Configuration":
				return "Time Zone Configuration";
			case "Energy Monitor":
				return "Energy Monitor";
			case "AutoONtemperature":
				return "Temperature Based ON/OFF";
			case "Energy_Saving":
				return "Energy Saving";
			case "LEDQuietMode":
				return "LED Quiet Mode";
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
			case "SwitchLock":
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
							source={require("../../../Application_Configuration_Modules/commonAssets/lottie/sync1.json")}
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
							{ backgroundColor: theme.colors.background, paddingHorizontal: 20 },
						]}
					>
						{renderContent()}
					</ScrollView>

					{voltageType !== "Time Zone Configuration" && (
						<View
							style={[
								styles.bottomContainer,
								{
									backgroundColor: theme.colors.background,
									// borderWidth: 1,
									// borderColor: theme.colors.divider1,
								},
							]}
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
