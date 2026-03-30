import { useState, useMemo } from "react";

import SettingsSidebar from "../../components/layout/Settingssidebar";
import DialogService from "../../components/PopUpComponent/popUpClass";

import HighVoltagePanel from "./DeviceSettingScreens/HighVoltagePanel";
import LowVoltagePanel from "./DeviceSettingScreens/LowVoltagePanel";
import TimeZonePanel from "./DeviceSettingScreens/TimeZonePanel";
import TemperaturePanel from "./DeviceSettingScreens/TemperaturePanel";
import EnergySavingPanel from "./DeviceSettingScreens/EnergySavingPanel";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";
import { useTheme } from "@innomate/theme";
import { useSelector } from "react-redux";

import {
	apiService,
	getAllDeviceList,
	getAllSwitchDetails_Temp,
	lock_mode,
	panel_energy_id,
	saveConsole,
	setSwitchesDetails_Temp,
	setTransaction_info,
	toastShow,
	toastShowONOFF,
	updateDeviceSettings,
} from "@packages/shared";
import { useDispatch } from "react-redux";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { socketEmit_Events } from "../../InstantSocket/InstantSocketIntialize";
import { PRODUCT_TYPE } from "../../constant";
import { useLocation, useParams } from "react-router-dom";
// import { useNavigation } from "react-router-dom";

const deviceNavItems = [
	{ id: "highVoltage", label: "High Voltage Cutoff" },
	{ id: "lowVoltage", label: "Low Voltage Cutoff" },
	{ id: "timezone", label: "Time Zone Configuration" },
	{ id: "temperature", label: "Temperature Based ON/OFF" },
	{ id: "energy", label: "Energy Saving" },
	{ id: "remove", label: "Remove Device" },
	{ id: "reset", label: "Reset Device" },
];

const devicePanelMap = {
	highVoltage: HighVoltagePanel,
	lowVoltage: LowVoltagePanel,
	timezone: TimeZonePanel,
	temperature: TemperaturePanel,
	energy: EnergySavingPanel,
};

const DeviceSettings = ({ route }) => {
	const location = useLocation();

	const serial_no = location.state?.serial_no;
	if (!serial_no) {
		return <div>No device selected</div>;
	}
	let alldevicelist = getAllDeviceList();
	console.log(alldevicelist, "alldevcielist=========ppp>");
	const selectedDevice = alldevicelist?.find(
		(device) => device.serial_no?.trim() === serial_no?.trim(),
	);

	const device_Id = selectedDevice?.device_Id;

	console.log("serial_no:-----------", serial_no, device_Id);

	const dispatch = useDispatch();

	// const relay_id = route.params.relay_id;
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);
	// const navigation = useNavigation();

	const { theme } = useTheme();
	const [activeTab, setActiveTab] = useState("highVoltage");
	const [switchLockTab, setSwitchLockTab] = useState("physical");
	// const switchSetting = settingsDetails?.[relay_id];

	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection?.[serial_no]?.connection,
	);
	const switchSetting = settingsDetails?.[0];

	const [highVoltageValue, setHighVoltageValue] = useState(settingsDetails?.high_volt_thrsh);
	const [lowVoltageValue, setLowVoltageValue] = useState(settingsDetails?.low_volt_thrs);
	const [durationToggle, setDurationToggle] = useState(switchSetting?.set_timer || false);
	const [lockOn, setLockOn] = useState(switchSetting?.lock_on || false);
	const [AppLockOn, setAppLockOn] = useState(switchSetting?.app_switch_lock || false);

	const [highVoltageToggle, setHighVoltageToggle] = useState(
		!!settingsDetails?.enable_high_volt,
	);
	const hours = String(Math.floor(switchSetting?.timer_dur / 60));

	const minutes = String(switchSetting?.timer_dur % 60);
	const [durationHours, setDurationHours] = useState(hours ?? "");
	const [durationMinutes, setDurationMinutes] = useState(minutes ?? "");

	const [lowVoltageToggle, setLowVoltageToggle] = useState(!!settingsDetails?.enable_low_volt);

	const [loading, setLoading] = useState(false);
	const [energyMonitorToggle, setEnergyMonitorToggle] = useState(
		settingsDetails?.periodic_on_off,
	);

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
	const activeMeta = useMemo(
		() => deviceNavItems.find((item) => item.id === activeTab),
		[activeTab],
	);

	const ActivePanel = devicePanelMap[activeTab] || (() => <div>Coming soon...</div>);

	const handleSave = async (voltageType, relay_id) => {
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
					toastShowONOFF("Please enter a valid high voltage threshold.");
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
				// await RetryMsg_Time.retries_Message_Function(
				// 	frame,
				// 	serial_no,
				// 	trancact,
				// 	61,
				// 	undefined,
				// 	true,
				// 	callback,
				// 	successAction,
				// 	FailureAction,
				// );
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
					window.history.back();
				};
				setTransaction_info({
					transId: trancact,
					msg_id: 61,
					serial_no: serial_no,
				});
				setLoading(true);
				// await RetryMsg_Timer.retries_Message_Function(
				// 	frame,
				// 	serial_no,
				// 	trancact,
				// 	61,
				// 	undefined,
				// 	true,
				// 	callback,
				// 	successAction,
				// 	FailureAction,
				// );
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
					await ("timer_dur", durationToggle, totalMinutes);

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

					// navigation.goBack();
					window.history.back();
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
				sendSocketIOMessage(frame, serial_no, undefined, "", "", 22, trancact, datas)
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

				// navigation.goBack();
				window.history.back();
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
					// navigation.goBack();
					window.history.back();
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
						// navigation.goBack();
						window.history.back();
					} catch (err) {
						saveConsole("error", "Energy Monitor Setting Update", err);
					}
				}
			}
		} else {
			return toastShow("You don’t have permission to modify these settings.");
		}
	};
	return (
		<div className="p-4">
			<h1 className="text-lg font-semibold mb-4">Device Settings</h1>

			<div className="grid lg:grid-cols-[250px_1fr] gap-6">
				<SettingsSidebar
					items={deviceNavItems}
					activeItem={activeTab}
					onSelect={(id) => {
						//  REMOVE DEVICE DIALOG
						if (id === "remove") {
							DialogService.show({
								model: 3,
								but2Variant: "danger",
								icon: () => <DeleteIcon color={theme.colors.redLight} height={24} width={20} />,

								title: "Remove Device",
								desc: "Are you sure you want to remove this device from your account?",
								but1Text: "Cancel",
								but2Text: "Remove",
								but2Func: () => {
									console.log("Device Removed:", deviceId);
									DialogService.hide();
								},
							});
							return;
						}

						if (id === "reset") {
							DialogService.show({
								model: 3,
								but2Variant: "danger",
								title: "Device Factory Reset",
								desc:
									"Clicking 'Reset' will delete all data for this device. Do you want to reset your device?",
								but1Text: "Cancel",
								but2Text: "Reset",
								but2Func: () => {
									console.log("Device Factory Reset:", deviceId);
									DialogService.hide();
								},
							});
							return;
						}

						setActiveTab(id);
					}}
				/>

				<div className="border-l pl-6">
					<ActivePanel />
				</div>
			</div>
		</div>
	);
};

export default DeviceSettings;
