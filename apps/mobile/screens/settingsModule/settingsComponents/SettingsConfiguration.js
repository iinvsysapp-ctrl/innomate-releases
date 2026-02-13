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
	Keyboard,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useDispatch, useSelector } from "react-redux";
import { AuthContext } from "../../../Store/context";
import { sendMessage } from "../../../Application_Configuration_Modules/Pairing_Communication_Module/messageSender/messageSender";
import {
	lock_mode,
	panel_energy_id,
} from "../../../Application_Configuration_Modules/commonFunctions/functionJson";
import ToggleSwitch from "toggle-switch-react-native";
import HeaderComponent from "../../../components/header_component";
import { toastShow } from "../../../Application_Configuration_Modules/screenComponents/All_toast";
import { FONT_FAMILY_BOLD } from "../../../Application_Configuration_Modules/common_constants";
import { findIndexConfig } from "../../../Application_Configuration_Modules/Logic_Layer/logicMethod";
import { apiService } from "../../../Application_Configuration_Modules/api/api_service";
import { useResponsive } from "../../../config/responsiveConvert";
import { FONT_FAMILY_REGULAR, height } from "../../../config/theme";
import ButtonComponent from "../../../components/btn_Component";

import TimeZoneDropdown from "../../../components/TimeZoneDropdown";
import LottieView from "lottie-react-native";
import { elementProps } from "../../../helper/elementid";
import RetryMsg_Timer from "../../../Application_Configuration_Modules/Pairing_Communication_Module/Communication_Module/retry_Message";
import {
	getAllSwitchDetails_Temp,
	setSwitchesDetails_Temp,
	setTransaction_info,
} from "../../../Application_Configuration_Modules/pojoFile/common_pojo";
import { socketEmit_Events } from "../../../InstantSocket/InstantSocketIntialize";
import { PRODUCT_TYPE } from "../../../constants";
import { saveConsole } from "../../../Application_Configuration_Modules/applicationLog/console";
import {
	updateDeviceSettings,
	updateMultipleDeviceSettings,
} from "@packages/shared/src/redux/slice/settings_slice";

const SettingConfiguration = () => {
	const navigation = useNavigation();
	const dispatch = useDispatch();
	const route = useRoute();
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, hpFromPx, rfFromPx } = useResponsive();
	const { loginState } = React.useContext(AuthContext);
	const { associative_devices } = loginState;
	const { voltageType, serial_no, relay_id, access } = route.params;
	const index = findIndexConfig(associative_devices, serial_no);
	const device_Id = associative_devices[index]?.device_Id;

	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection[serial_no]?.connection,
	);
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);
	const panel_details = useSelector((state) => state.deviceDetails_state.panel_info[serial_no]);
	const switchSetting = settingsDetails?.[relay_id];

	// const deviceSetting = settingsDetails?.[serial_no] || {};
	const region = settingsDetails?.region || "";
	const timezone = settingsDetails?.timezone || "";
	const energyId = Object.keys(settingsDetails)
		? Object.keys(settingsDetails)
				.filter((key) => !isNaN(key))
				.map(Number)
		: [];

	// Separate toggles for each config
	const [highVoltageToggle, setHighVoltageToggle] = useState(
		!!settingsDetails?.enable_high_volt,
	);
	const [energyMonitorToggle, setEnergyMonitorToggle] = useState(
		settingsDetails?.periodic_on_off,
	);
	const [lowVoltageToggle, setLowVoltageToggle] = useState(!!settingsDetails?.enable_low_volt);

	useEffect(() => {}, [highVoltageToggle, highVoltageValue]);
	const [durationToggle, setDurationToggle] = useState(switchSetting?.set_timer || false);

	// Separate values for each config
	const [highVoltageValue, setHighVoltageValue] = useState(settingsDetails?.high_volt_thrsh);
	const [lowVoltageValue, setLowVoltageValue] = useState(settingsDetails?.low_volt_thrs);
	const hours = String(Math.floor(switchSetting?.timer_dur / 60));

	const minutes = String(switchSetting?.timer_dur % 60);

	const [durationHours, setDurationHours] = useState(hours ?? "");

	const [durationMinutes, setDurationMinutes] = useState(minutes ?? "");

	// Validation state
	const [highVoltageError, setHighVoltageError] = useState("");
	const [lowVoltageError, setLowVoltageError] = useState("");
	const [durationHoursError, setDurationHoursError] = useState("");
	const [durationMinutesError, setDurationMinutesError] = useState("");
	const [lockOn, setLockOn] = useState(switchSetting?.lock_on || false);

	const [AppLockOn, setAppLockOn] = useState(switchSetting?.app_switch_lock || false);

	// Track original values to detect changes
	const [originalValues] = useState({
		// highVoltageToggle: !!deviceSetting?.enable_high_volt,
		// highVoltageValue: deviceSetting?.high_volt_thrsh,
		// lowVoltageToggle: !!deviceSetting?.enable_low_volt,
		// lowVoltageValue: deviceSetting?.low_volt_thrs,
		// durationToggle: switchSetting?.set_timer || false,
		// durationHours: hours ?? "",
		// durationMinutes: minutes ?? "",
		lockOn: switchSetting?.lock_on || false,
		AppLockOn: switchSetting?.app_switch_lock || false,
		// energyMonitorToggle: deviceSetting?.periodic_on_off,
	});

	// Check if any value has changed from original
	const hasChanges = () => {
		// if (voltageType === "HighVoltage") {
		// 	return (
		// 		highVoltageToggle !== originalValues.highVoltageToggle ||
		// 		(highVoltageToggle && String(highVoltageValue) !== String(originalValues.highVoltageValue))
		// 	);
		// } else if (voltageType === "LowVoltage") {
		// 	return (
		// 		lowVoltageToggle !== originalValues.lowVoltageToggle ||
		// 		(lowVoltageToggle && String(lowVoltageValue) !== String(originalValues.lowVoltageValue))
		// 	);
		// } else if (voltageType === "DurationForOn") {
		// 	return (
		// 		durationToggle !== originalValues.durationToggle ||
		// 		(durationToggle &&
		// 			(String(durationHours) !== String(originalValues.durationHours) ||
		// 				String(durationMinutes) !== String(originalValues.durationMinutes)))
		// 	);
		// }
		if (voltageType === "SwitchLock" && switchLockTab === "physical") {
			return lockOn !== originalValues.lockOn;
		} else if (voltageType === "SwitchLock" && switchLockTab === "app") {
			return AppLockOn !== originalValues.AppLockOn;
		} // else if (voltageType === "Energy Monitor") {
		// 	return energyMonitorToggle !== originalValues.energyMonitorToggle;
		// }
		return true;
	};

	// Sync AppLockOn state when currentSwitch data changes

	const [switchLockTab, setSwitchLockTab] = useState("physical");
	const [loading, setLoading] = useState(false);

	// Validation helpers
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
		if (!val) return "Required";
		if (!isNumeric(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 0 || num > 23) return "Hours must be 0-23";
		return "";
	};
	const validateDurationMinutes = (val) => {
		if (!val) return "Required";
		if (!isNumeric(val)) return "Only numbers allowed";
		const num = parseInt(val, 10);
		if (num < 0 || num > 59) return "Minutes must be 0-59";
		return "";
	};

	// Handlers with validation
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

	const isHighVoltage = voltageType === "HighVoltage";

	// API update function
	const updateDeviceConfig = async (type, toggleState, value) => {
		// type: 'high_volt_thrsh', 'low_volt_thrs', 'heating_dur_usg_limit'
		// toggleState: enable_high_volt, enable_low_volt, infinityOn_Toggle
		// value: high_volt_thrsh, low_volt_thrs, heating_dur_usg_limit
		// TODO: Implement associative state update
		// TODO: Implement actual API call here
	};

	const successAction = () => {
		setLoading(false);
		toastShow("high voltage threshold value saved");
		navigation.goBack();
	};
	const FailureAction = () => {
		const PreviousData = JSON.parse(JSON.stringify(settingsDetails));
		// dispatch(settingInfoUpdate(PreviousData));
		dispatch(updateMultipleDeviceSettings(PreviousData));
		setLoading(false);
		navigation.goBack();
	};
	callback = () => {};
	useEffect(() => {
		if (switchSetting?.app_switch_lock !== undefined) {
			setAppLockOn(switchSetting.app_switch_lock);
		}
	}, [switchSetting?.app_switch_lock]);

	// Save handler (only value, not toggle)
	const handleSave = async () => {
		if (!connectivity && switchLockTab !== "app") {
			return toastShow(
				"Device lost connectivity. Please try again once the device is reconnected.",
			);
		}
		if (access == null || access == "1") {
			if (voltageType == "HighVoltage") {
				if (
					(!highVoltageValue ||
						isNaN(highVoltageValue) ||
						Number(highVoltageValue) < 231 ||
						Number(highVoltageValue) > 275) &&
					highVoltageToggle
				) {
					toastShow("Please enter a valid high voltage threshold.");
					return;
				}
				// await updateDeviceConfig("high_volt_thrsh", highVoltageToggle, highVoltageValue);
				let deviceDetails_editedData = {
					enable_high_volt: Number(highVoltageToggle),
					high_volt_thrsh: Number(highVoltageValue),
				};

				// const updateData = {
				// 	...settingsDetails,
				// 	settings_Switches: {
				// 		...settingsDetails?.settings_Switches,
				// 		[serial_no]: {
				// 			...settingsDetails?.settings_Switches?.[serial_no],
				// 			...deviceDetails_editedData,
				// 		},
				// 	},
				// };

				let updateData = {
					serial_no: serial_no,
					settings: {
						...deviceDetails_editedData,
					},
				};
				dispatch(updateDeviceSettings(updateData));

				// dispatch(settingInfoUpdate(updateData));

				var data = {
					low_volt_thrs: settingsDetails?.low_volt_thrs,
					high_volt_thrsh: Number(highVoltageValue),
					enable_low_volt: Number(settingsDetails?.enable_low_volt),
					enable_high_volt: Number(highVoltageToggle),
				};

				var { frame, trancact, data } = await panel_energy_id(energyId, data);

				setTransaction_info({
					transId: trancact,
					msg_id: 61,
					serial_no: serial_no,
				});
				setLoading(true);
				await RetryMsg_Timer.retries_Message_Function(
					frame,
					serial_no,
					trancact,
					61,
					undefined,
					true,
					callback,
					successAction,
					FailureAction,
				);
				// sendMessage(frame, serial_no, undefined, "", "", 61, trancact, data)
				//  .then((res) => {

				//   toastShow("high voltage threshold value saved");
				//   navigation.goBack();
				//  })
				//  .catch((err) => {

				//  });
			} else if (voltageType == "LowVoltage") {
				if (
					(!lowVoltageValue ||
						isNaN(lowVoltageValue) ||
						Number(lowVoltageValue) < 100 ||
						Number(lowVoltageValue) > 200) &&
					lowVoltageToggle
				) {
					toastShow("Please enter a valid low voltage threshold.");
					return;
				}
				await updateDeviceConfig("low_volt_thrs", lowVoltageToggle, lowVoltageValue);
				let deviceDetails_editedData = {
					enable_low_volt: Number(lowVoltageToggle),
					low_volt_thrs: Number(lowVoltageValue) ?? "160",
				};

				// const updateData = {
				// 	...settingsDetails,
				// 	settings_Switches: {
				// 		...settingsDetails?.settings_Switches,
				// 		[serial_no]: {
				// 			...settingsDetails?.settings_Switches?.[serial_no],
				// 			...deviceDetails_editedData,
				// 		},
				// 	},
				// };
				let updateData = {
					serial_no: serial_no,
					settings: {
						...deviceDetails_editedData,
					},
				};
				dispatch(updateDeviceSettings(updateData));

				// dispatch(settingInfoUpdate(updateData));
				var data = {
					low_volt_thrs: Number(lowVoltageValue),
					high_volt_thrsh: Number(settingsDetails?.high_volt_thrsh),
					enable_low_volt: Number(lowVoltageToggle),
					enable_high_volt: Number(settingsDetails?.enable_high_volt),
				};
				var { frame, trancact, data } = await panel_energy_id(energyId, data);
				let successAction = () => {
					setLoading(false);
					toastShow("Low voltage threshold value saved");
					navigation.goBack();
				};
				setTransaction_info({
					transId: trancact,
					msg_id: 61,
					serial_no: serial_no,
				});
				setLoading(true);
				await RetryMsg_Timer.retries_Message_Function(
					frame,
					serial_no,
					trancact,
					61,
					undefined,
					true,
					callback,
					successAction,
					FailureAction,
				);
				// sendMessage(frame, serial_no, undefined, "", "", 61, trancact, data)
				//  .then((res) => {

				//   toastShow("Low voltage threshold value saved");
				//   navigation.goBack();
				//  })
				//  .catch((err) => {

				//  });
			} else if (voltageType == "DurationForOn") {
				if (durationHours == 0 && durationMinutes == 0) {
					toastShow("Hours and minutes can't be 0");
				} else {
					if (
						(!durationHours ||
							!durationMinutes ||
							isNaN(durationHours) ||
							isNaN(durationMinutes) ||
							Number(durationHours) < 0 ||
							Number(durationHours) > 23 ||
							Number(durationMinutes) < 0 ||
							Number(durationMinutes) > 59) &&
						durationToggle
					) {
						toastShow("Please enter a valid Timer.");
						return;
					}
					// Convert hours and minutes to total minutes
					const totalMinutes =
						(parseInt(durationHours) || 0) * 60 + (parseInt(durationMinutes) || 0);
					await updateDeviceConfig("timer_dur", durationToggle, totalMinutes);

					let deviceDetails_editedData = {
						timer_dur: durationToggle ? totalMinutes : 0,
						set_timer: durationToggle,
					};

					// const updateData = {
					// 	...settingsDetails,
					// 	settings_Switches: {
					// 		...settingsDetails?.settings_Switches,
					// 		[serial_no]: {
					// 			...settingsDetails?.settings_Switches?.[serial_no],
					// 			[relay_id]: {
					// 				...settingsDetails?.settings_Switches?.[serial_no]?.[relay_id],
					// 				...deviceDetails_editedData,
					// 			},
					// 		},
					// 	},
					// };

					let payload = {
						url: "devices/set-timer",
						data: {
							device_id: device_Id,
							switch_id: relay_id,
							set_timer: durationToggle,
							timer_dur: totalMinutes ?? 0,
						},
					};

					const response = await apiService(payload);

					if (response.status === 200) {
						let updateData = {
							serial_no: serial_no,
							relayId: relay_id,
							settings: {
								...deviceDetails_editedData,
							},
						};
						dispatch(updateDeviceSettings(updateData));
						// dispatch(settingInfoUpdate(updateData));
						toastShow("Timer has been enabled successfully!");
					}

					navigation.goBack();
					//  await deviceStateUpdate(associative_devices, deviceDetails_editedData, serial_no);
				}
			} else if (voltageType == "SwitchLock" && switchLockTab === "physical") {
				let deviceDetails_editedData = {
					lock_on: lockOn,
				};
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
					.map(([_, item]) => (item?.lock_on ? 1 : 0));

				let id_array = [...switchLock_relayIds];
				console.log("id arrayaaaaaaaaa", id_array, updateData?.[serial_no]);
				var { frame, trancact, datas } = await lock_mode({ manual_lock: id_array });
				sendMessage(frame, serial_no, undefined, "", "", 22, trancact, datas)
					.then(async (res) => {
						if (lockOn) {
							toastShow("Switch Lock has been enabled successfully!");
						} else {
							toastShow("Switch Lock has been disabled successfully!");
						}
						var payload = {
							url: "users/create-devicelock-notification",
							data: {
								device_Id: device_Id,
								switch_id: relay_id,
								typeOfNotify: lockOn ? 3 : 4,
							},
						};
						await apiService(payload);
						let updateData = {
							serial_no: serial_no,
							relayId: relay_id,
							settings: {
								...deviceDetails_editedData,
							},
						};
						dispatch(updateDeviceSettings(updateData));
						// dispatch(settingInfoUpdate(updateData));
					})
					.catch((err) => {});

				navigation.goBack();
			} else if (voltageType == "SwitchLock" && switchLockTab === "app") {
				if (access !== null) {
					toastShow("You don’t have permission to modify these settings.");
					return;
				}
				const payload = {
					method: "post",
					url: `users/enable-applock`,
					data: {
						device_id: device_Id,
						switch_id: relay_id,
						app_switch_lock: AppLockOn,
					},
				};

				const response = await apiService(payload);

				if (response?.status == 200) {
					const currentSwitches = settingsDetails?.settings_Switches?.[serial_no]?.switches || [];
					const updatedSwitches = currentSwitches.map((sw) => {
						if (String(sw.switch_id) === String(relay_id)) {
							return { ...sw, app_switch_lock: AppLockOn };
						}
						return sw;
					});

					let updateData = {
						serial_no: serial_no,
						relayId: relay_id,
						settings: {
							app_switch_lock: AppLockOn,
						},
					};
					// const updateData = {
					// 	...settingsDetails,
					// 	settings_Switches: {
					// 		...settingsDetails?.settings_Switches,
					// 		[serial_no]: {
					// 			...settingsDetails?.settings_Switches?.[serial_no],
					// 			switches: updatedSwitches,
					// 		},
					// 	},
					// };
					dispatch(updateDeviceSettings(updateData));

					toastShow(
						AppLockOn
							? "App Switch Lock has been enabled successfully!"
							: "App Switch Lock has been disabled successfully!",
					);
					navigation.goBack();
				} else {
					toastShow("Failed to update App Switch Lock. Please try again.");
				}
			} else if (voltageType == "Energy Monitor") {
				let payload = {
					url: "devices/updatePeriodicFlag",
					data: {
						periodic_on_off: energyMonitorToggle,
						serial_no: serial_no,
					},
				};

				const response = await apiService(payload);

				if (response?.status == 200) {
					let deviceDetails_editedData = {
						periodic_on_off: energyMonitorToggle,
					};
					// const updateData = {
					// 	...settingsDetails,
					// 	settings_Switches: {
					// 		...settingsDetails?.settings_Switches,
					// 		[serial_no]: {
					// 			...settingsDetails?.settings_Switches?.[serial_no],
					// 			...deviceDetails_editedData,
					// 		},
					// 	},
					// };

					try {
						let Switchdata = JSON.parse(JSON.stringify(getAllSwitchDetails_Temp()));

						if (!Switchdata[serial_no]) {
							Switchdata[serial_no] = {};
						}
						Switchdata[serial_no].periodic_on_off = energyMonitorToggle;
						setSwitchesDetails_Temp(Switchdata);
						let updateData = {
							serial_no: serial_no,
							settings: {
								...deviceDetails_editedData,
							},
						};
						dispatch(updateDeviceSettings(updateData));
						// dispatch(settingInfoUpdate(updateData));
						toastShow("Energy Monitor setting updated successfully!");
						socketEmit_Events(
							{
								product_type: PRODUCT_TYPE,
								serial_no: serial_no,
								toggle_sts: energyMonitorToggle,
							},
							"4",
						);
						navigation.goBack();
					} catch (err) {
						saveConsole("error", "Energy Monitor Setting Update", err);
					}
				}
			}
		} else {
			return toastShow("You don’t have permission to modify these settings.");
		}
	};

	const styles = StyleSheet.create({
		container: {
			flex: 1,
		},
		mainContainer: {
			flex: 1,
			width: "90%",
			alignSelf: "center",
		},
		scrollView: {
			flex: 1,
		},
		scrollContent: {
			paddingBottom: 20,
		},
		content: {
			// margin: 20,
		},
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
			fontSize: rfFromPx(isTablet ? 22 : 16),
			color: "#323232",
			fontFamily: FONT_FAMILY_BOLD,
			paddingRight: 0.4, // To prevent text overflow under toggle with mobile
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
			color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232",
			fontFamily: FONT_FAMILY_REGULAR,
			lineHeight: 20,
		},

		inputContainer: {
			// backgroundColor: '#fff',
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
		bottomContainer: {
			paddingBottom: 30,
		},
		inputRow: {
			flexDirection: "row",
			alignItems: "center",
			// marginBottom: 8,
		},
		inputWrapperSmall: {
			flexDirection: "row",
			alignItems: "center",
			borderRadius: 12,
			paddingHorizontal: wpFromPx(24),
			// paddingVertical: 5,
			marginBottom: 5,

			flex: 1,
			marginRight: 8,
		},
		errorText: {
			color: "#d32f2f",
			fontSize: rfFromPx(isTablet ? 18 : 14),
			// marginTop: 2,
			marginBottom: hpFromPx(isTablet ? 25 : 15),
			fontFamily: FONT_FAMILY_REGULAR,
		},
	});

	const renderHighVoltageContent = () => (
		<>
			{/* Toggle Section */}
			<View
				style={[
					styles.toggleContainer,
					{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
				]}
			>
				<View style={styles.toggleRow}>
					<Text
						style={[
							styles.toggleLabel,
							{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
						]}
					>
						Enable auto cut off during High voltage
					</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={highVoltageToggle}
						onToggle={async (val) => {
							if (access == null || access == "1") {
								setHighVoltageToggle(val);
							} else {
								return toastShow("You don’t have permission to modify these settings.");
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
				<Text style={[styles.toggleDescription]}>
					Note: Please consult an appropriate technician before modifying this value.
				</Text>
			</View>

			{/* Input Section */}
			{highVoltageToggle ? (
				<View
					style={[
						styles.inputContainer,
						{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
					]}
				>
					<Text
						style={[styles.inputLabel, { color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" }]}
					>
						High Voltage Threshold (V)
					</Text>
					<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
						<TextInput
							{...elementProps("HighVoltage_Input")}
							style={[styles.textInput, { color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" }]}
							value={highVoltageValue ? String(highVoltageValue) : ""}
							autoFocus={true}
							onChangeText={handleHighVoltageChange}
							keyboardType="numeric"
							placeholder={
								highVoltageValue !== undefined && highVoltageValue !== null && highVoltageValue !== ""
									? String(highVoltageValue)
									: "Enter voltage value"
							}
							placeholderTextColor="#797979"
							editable={highVoltageToggle}
							maxLength={3}
						/>
						<Text style={styles.unitText}>V</Text>
					</View>
					{!!highVoltageError && (
						<Text style={[styles.errorText, { paddingLeft: "2%" }]}>{highVoltageError}</Text>
					)}
					<Text style={[styles.descriptionText, { color: "#797979" }]}>
						Note : Input value must be between 231 to 275.
					</Text>
				</View>
			) : null}
		</>
	);

	const renderEnergyMonitorContent = () => (
		<>
			{/* Toggle Section */}
			<View
				style={[
					styles.toggleContainer,
					{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
				]}
			>
				<View style={styles.toggleRow}>
					<Text
						style={[
							styles.toggleLabel,
							{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
						]}
					>
						Enable energy monitoring
					</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={energyMonitorToggle}
						onToggle={async (val) => {
							if (access == null || access == "1") {
								setEnergyMonitorToggle(val);
							} else {
								return toastShow("You don’t have permission to modify these settings.");
							}
						}}
						//{...elementProps("HighVoltage_Toggle")}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When enabled, the device will automatically collect and update voltage, current, and power
					readings at regular intervals. You can view these readings in real-time to monitor your
					electrical system’s performance.
				</Text>
				{panel_details?.[serial_no]?.node_type != 1 && (
					<Text style={[styles.toggleDescription]}>
						Note: The readings provide approximate insights with ~50% accuracy.
					</Text>
				)}
			</View>
		</>
	);

	const renderLowVoltageContent = () => (
		<View style={styles.content}>
			{/* Toggle Section */}
			<View
				style={[
					styles.toggleContainer,
					{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
				]}
			>
				<View style={styles.toggleRow}>
					<Text
						style={[
							styles.toggleLabel,
							{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
						]}
					>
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
						onToggle={async (val) => {
							if (access == null || access == "1") {
								setLowVoltageToggle(val);
							} else {
								return toastShow("You don’t have permission to modify these settings.");
							}
						}}
					/>
				</View>
				<Text style={[styles.toggleDescription, { marginVertical: hpFromPx(isTablet ? 20 : 10) }]}>
					When the voltage decreases below the chosen threshold, the device will automatically cut
					off the supply and turn it back ON when the voltage rises above 20 volts from the chosen
					threshold.
				</Text>
				<Text style={[styles.toggleDescription]}>
					Note : Please consult an appropriate technician before modifying this value.
				</Text>
			</View>

			{/* Input Section */}
			{lowVoltageToggle ? (
				<View
					style={[
						styles.inputContainer,
						{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
					]}
				>
					<Text
						style={[styles.inputLabel, { color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" }]}
					>
						Low Voltage Threshold (V)
					</Text>
					<View style={[styles.inputWrapper, { backgroundColor: app_theme?.background }]}>
						<TextInput
							{...elementProps("LowVoltage_Input")}
							style={[styles.textInput, { color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" }]}
							value={lowVoltageValue ? String(lowVoltageValue) : ""}
							autoFocus={true}
							onChangeText={handleLowVoltageChange}
							keyboardType="numeric"
							placeholder={
								lowVoltageValue !== undefined && lowVoltageValue !== null && lowVoltageValue !== ""
									? String(lowVoltageValue)
									: "Enter voltage value"
							}
							placeholderTextColor="#797979"
							editable={lowVoltageToggle}
							maxLength={3}
						/>
						<Text style={styles.unitText}>V</Text>
					</View>
					{!!lowVoltageError && <Text style={styles.errorText}>{lowVoltageError}</Text>}
					<Text style={[styles.descriptionText]}>
						Note : Input value must be between 100 to 200.
					</Text>
				</View>
			) : null}
		</View>
	);
	const renderSwitchLockContent = () => {
		const TouchableOpacity = require("react-native").TouchableOpacity;

		return (
			<View style={styles.content}>
				{/* Tab Header */}
				<View
					style={{
						flexDirection: "row",
						marginBottom: hpFromPx(20),
						borderBottomWidth: 1,
						borderBottomColor: app_theme?.mode == "dark" ? "#3A3D42" : "#E5E7EB",
					}}
				>
					<TouchableOpacity
						onPress={() => setSwitchLockTab("physical")}
						style={{
							flex: 1,
							paddingVertical: hpFromPx(12),
							borderBottomWidth: switchLockTab === "physical" ? 2 : 0,
							borderBottomColor: "#C5A77D",
						}}
						{...elementProps("SwitchLock_PhysicalTab")}
					>
						<Text
							style={{
								fontSize: rfFromPx(isTablet ? 18 : 14),
								fontFamily: FONT_FAMILY_REGULAR,
								color:
									switchLockTab === "physical"
										? app_theme?.mode == "dark"
											? "#F2F2F2"
											: "#323232"
										: "#797979",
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
							borderBottomColor: "#C5A77D",
						}}
						{...elementProps("SwitchLock_AppTab")}
					>
						<Text
							style={{
								fontSize: rfFromPx(isTablet ? 18 : 14),
								fontFamily: FONT_FAMILY_REGULAR,
								color:
									switchLockTab === "app"
										? app_theme?.mode == "dark"
											? "#F2F2F2"
											: "#323232"
										: "#797979",
								textAlign: "center",
							}}
						>
							App Switch
						</Text>
					</TouchableOpacity>
				</View>

				{/* Physical Switch Tab Content */}
				{switchLockTab === "physical" && (
					<View
						style={[
							styles.toggleContainer,
							{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
						]}
					>
						<View style={styles.toggleRow}>
							<Text
								style={[
									styles.toggleLabel,
									{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
								]}
							>
								Physical Switch lock
							</Text>
							<ToggleSwitch
								{...elementProps("PhysicalSwitchLockON_OFF_Switch")}
								onColor={"#cbaf87"}
								offColor={"#E6EBEC"}
								thumbOnStyle={{ backgroundColor: "white" }}
								thumbOffStyle={{ backgroundColor: "#cbaf87" }}
								size="medium"
								isOn={lockOn}
								onToggle={async (val) => {
									if (access == null || access == "1") {
										setLockOn(val);
									} else {
										return toastShow("You don’t have permission to modify these settings.");
									}
								}}
							/>
						</View>
						<Text style={[styles.Description, { marginBottom: 19 }]}>
							The Physical Switch Lock Mode allows users to disable a smart panel’s physical switches,
							ensuring the device can only be controlled via the mobile app. This prevents accidental
							toggles and enhances security, while still offering an emergency override option.
						</Text>
						<Text style={[styles.toggleDescription, { marginBottom: 10 }]}>
							<Text style={{ fontWeight: "bold" }}>Note:</Text>  In emergencies, users can override
							the lock by tapping the physical switch 5 times consecutively within 10 seconds, which
							disables lock mode for that specific switch. The change will sync to all users once the
							device reconnects.
						</Text>
					</View>
				)}

				{/* App Switch Tab Content */}
				{switchLockTab === "app" && (
					<View
						style={[
							styles.toggleContainer,
							{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
						]}
					>
						<View style={styles.toggleRow}>
							<Text
								style={[
									styles.toggleLabel,
									{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
								]}
							>
								App Switch lock
							</Text>
							<ToggleSwitch
								{...elementProps("AppSwitchLockON_OFF_Switch")}
								onColor={"#cbaf87"}
								offColor={"#E6EBEC"}
								thumbOnStyle={{ backgroundColor: "white" }}
								thumbOffStyle={{ backgroundColor: "#cbaf87" }}
								size="medium"
								isOn={AppLockOn}
								onToggle={async (val) => {
									if (access == null || access == "1") {
										setAppLockOn(val);
									} else {
										return toastShow("You don't have permission to modify these settings.");
									}
								}}
							/>
						</View>
						<Text style={[styles.Description, { marginBottom: 19 }]}>
							App Switch Lock enables monitoring mode. This mode mimics the physical device behavior
							without user intervention from the app. Use this when you want to control devices only
							through physical switches while monitoring status in the app.
						</Text>
						<Text style={[styles.toggleDescription, { marginBottom: 10 }]}>
							<Text style={{ fontWeight: "bold" }}>Note:</Text> The App Switch Lock feature monitors
							devices without interaction. It simulates behavior, allowing control via switches. In
							emergencies, tap the switch five times to disable the lock and sync changes.
						</Text>
					</View>
				)}
			</View>
		);
	};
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
		<View {...elementProps("Duration_Content")} style={styles.content}>
			{/* Toggle Section */}
			<View
				style={[
					styles.toggleContainer,
					{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
				]}
				{...elementProps("Duration_ToggleContainer")}
			>
				<View style={styles.toggleRow} {...elementProps("Duration_ToggleRow")}>
					<Text
						{...elementProps("Duration_ToggleLabel")}
						style={[
							styles.toggleLabel,
							{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
						]}
					>
						Timer ON
					</Text>
					<ToggleSwitch
						onColor={"#cbaf87"}
						offColor={"#E6EBEC"}
						thumbOnStyle={{ backgroundColor: "white" }}
						thumbOffStyle={{ backgroundColor: "#cbaf87" }}
						size="medium"
						isOn={durationToggle}
						onToggle={async (val) => {
							if (access == null || access == "1") {
								setDurationToggle(val);
							} else {
								return toastShow("You don’t have permission to modify these settings.");
							}
						}}
						{...elementProps("Duration_Toggle")}
					/>
				</View>
				<Text
					{...elementProps("Duration_ToggleDescription")}
					style={[styles.toggleDescription, { marginBottom: 10 }]}
				>
					Configuring the Device ON duration will update the device with the entered value as
					default duration for the switch to be ON.
				</Text>
			</View>

			{/* Input Section */}
			{durationToggle ? (
				<View
					{...elementProps("Duration_InputContainer")}
					style={[
						styles.inputContainer,
						{ backgroundColor: app_theme?.mode == "dark" ? "#23262A" : "#ffffff" },
					]}
				>
					<Text
						{...elementProps("Duration_InputLabel")}
						style={[styles.inputLabel, { color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" }]}
					>
						Timer ON
					</Text>
					<View style={styles.inputRow} {...elementProps("Duration_HoursRow")}>
						<View
							style={[
								styles.inputWrapperSmall,
								{
									marginBottom: hpFromPx(isTablet ? 10 : 5),
									backgroundColor: app_theme?.background,
								},
							]}
							{...elementProps("Duration_HoursWrapper")}
						>
							<TextInput
								{...elementProps("Duration_Hours_Input")}
								style={[
									styles.textInput,
									{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
								]}
								value={String(durationHours)}
								defaultValue={durationHours}
								onChangeText={handleDurationHoursChange}
								keyboardType="numeric"
								autoFocus={true}
								placeholder={"0-23"}
								placeholderTextColor="#797979"
								editable={durationToggle}
								maxLength={2}
							/>
							<Text {...elementProps("Duration_HoursUnit")} style={styles.unitText}>
								hr
							</Text>
						</View>
					</View>
					{!!durationHoursError && (
						<Text
							{...elementProps("Duration_HoursError")}
							style={[styles.errorText, { paddingLeft: "2%" }]}
						>
							{durationHoursError}
						</Text>
					)}
					<View style={styles.inputRow} {...elementProps("Duration_MinutesRow")}>
						<View
							style={[styles.inputWrapperSmall, { backgroundColor: app_theme?.background }]}
							{...elementProps("Duration_MinutesWrapper")}
						>
							<TextInput
								{...elementProps("Duration_Minutes_Input")}
								style={[
									styles.textInput,
									{ color: app_theme?.mode == "dark" ? "#F2F2F2" : "#323232" },
								]}
								value={String(durationMinutes) == "NaN" ? "0" : String(durationMinutes)}
								defaultValue={durationMinutes}
								onChangeText={handleDurationMinutesChange}
								keyboardType="numeric"
								// autoFocus={true}
								placeholder={"0-59"}
								placeholderTextColor="#797979"
								editable={durationToggle}
								maxLength={2}
							/>
							<Text {...elementProps("Duration_MinutesUnit")} style={styles.unitText}>
								min
							</Text>
						</View>
					</View>
					{!!durationMinutesError && (
						<Text
							{...elementProps("Duration_MinutesError")}
							style={[styles.errorText, { marginTop: 5, paddingLeft: "2%" }]}
						>
							{durationMinutesError}
						</Text>
					)}
					<Text
						{...elementProps("Duration_Note")}
						style={[styles.descriptionText, { paddingLeft: "2%" }]}
					>
						Note: Hours (0-23), Minutes (0-59).
					</Text>
				</View>
			) : null}
		</View>
	);

	return (
		<SafeAreaView
			{...elementProps("SettingsScreen_Container")}
			style={[styles.container, { backgroundColor: app_theme.background }]}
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
							paddingTop: Platform.OS == "android" ? 0 : "90%",
						}}
					>
						<LottieView
							style={{
								width: Platform.OS == "android" ? 500 : 100,
								height: Platform.OS == "android" ? height : 150,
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
				title={
					isHighVoltage
						? "High Voltage Cutoff"
						: voltageType === "LowVoltage"
						? "Low Voltage Cutoff"
						: voltageType === "SwitchLock"
						? "Switch Lock"
						: voltageType === "Time Zone Configuration"
						? "Time Zone Configuration"
						: voltageType === "Energy Monitor"
						? "Energy Monitor"
						: "Timer Configuration"
				}
				{...elementProps("SettingsScreen_Header")}
			/>
			<KeyboardAvoidingView
				style={{ flex: 1 }}
				behavior={Platform.OS === "ios" ? "padding" : "height"}
				keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20} // adjust if you have headers
				{...elementProps("SettingsScreen_KeyboardAvoidingView")}
			>
				<View style={styles.mainContainer} {...elementProps("SettingsScreen_MainContainer")}>
					<ScrollView
						{...elementProps("SettingsScreen_ScrollView")}
						contentContainerStyle={styles.scrollContent}
						showsVerticalScrollIndicator={false}
						style={styles.scrollView}
					>
						{isHighVoltage
							? renderHighVoltageContent()
							: voltageType === "LowVoltage"
							? renderLowVoltageContent()
							: voltageType === "SwitchLock"
							? renderSwitchLockContent()
							: voltageType === "Time Zone Configuration"
							? renderTimeZoneContent()
							: voltageType === "Energy Monitor"
							? renderEnergyMonitorContent()
							: renderDurationForOnContent()}
					</ScrollView>

					{voltageType != "Time Zone Configuration" ? (
						<View style={styles.bottomContainer} {...elementProps("SettingsScreen_BottomContainer")}>
							<ButtonComponent
								{...elementProps("Setting_configuration_Save_Button")}
								buttonName={"Save"}
								onPress={hasChanges() ? handleSave : null}
								loader={false}
								disabled={!hasChanges()}
							/>
						</View>
					) : (
						<></>
					)}
				</View>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

export default SettingConfiguration;
