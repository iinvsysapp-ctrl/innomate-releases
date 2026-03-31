import { useState, useMemo, useEffect } from "react";

import SettingsSidebar from "../../components/layout/Settingssidebar";
import DialogService from "../../components/PopUpComponent/popUpClass";

import HighVoltagePanel from "./DeviceSettingScreens/HighVoltagePanel";
import LowVoltagePanel from "./DeviceSettingScreens/LowVoltagePanel";
import TimeZonePanel from "./DeviceSettingScreens/TimeZonePanel";
import TemperaturePanel from "./DeviceSettingScreens/TemperaturePanel";
import EnergySavingPanel from "./DeviceSettingScreens/EnergySavingPanel";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";
import { useTheme } from "@innomate/theme";
import { useSelector, useDispatch } from "react-redux";
import CryptoJS from "crypto-js";
import { DEVICEID_SECRET_KEY } from "../../constant";

import {
	apiService,
	getAllDeviceList,
	getAllSwitchDetails_Temp,
	getDeviceDataAPI,
	lock_mode,
	panel_energy_id,
	saveConsole,
	setAllDevicesList,
	setPanelInfo,
	setSwitchesDetails_Temp,
	setTransaction_info,
	toastShow,
	toastShowONOFF,
	updateDeviceSettings,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import { socketEmit_Events } from "../../InstantSocket/InstantSocketIntialize";
import { PRODUCT_TYPE } from "../../constant";
import { useLocation } from "react-router-dom";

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
	const dispatch = useDispatch();
	const { theme } = useTheme();

	// ── STATE ─────────────────────────────────────────────────────────────────
	// serial_no can come from router state (normal nav) OR be resolved after
	// reconstructing Redux from the URL query-param (on refresh).
	const [serial_no, setSerial_no] = useState(location.state?.serial_no || null);
	const [device_Id, setDevice_Id] = useState(null);
	const [isLoading, setIsLoading] = useState(!location.state?.serial_no);

	const [activeTab, setActiveTab] = useState("highVoltage");
	const [switchLockTab, setSwitchLockTab] = useState("physical");
	const [loading, setLoading] = useState(false);

	// voltage / timer / lock local state — initialised after settingsDetails loads
	const [highVoltageValue, setHighVoltageValue] = useState("");
	const [lowVoltageValue, setLowVoltageValue] = useState("");
	const [durationToggle, setDurationToggle] = useState(false);
	const [lockOn, setLockOn] = useState(false);
	const [AppLockOn, setAppLockOn] = useState(false);
	const [highVoltageToggle, setHighVoltageToggle] = useState(false);
	const [lowVoltageToggle, setLowVoltageToggle] = useState(false);
	const [durationHours, setDurationHours] = useState("");
	const [durationMinutes, setDurationMinutes] = useState("");
	const [energyMonitorToggle, setEnergyMonitorToggle] = useState(false);

	// ── REDUX ─────────────────────────────────────────────────────────────────
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);
	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection?.[serial_no]?.connection,
	);

	// ── RECONSTRUCT REDUX ON REFRESH (same pattern as Switches page) ──────────
	const getDeviceData = async () => {
		// 1. Try URL query-param first (handles page refresh)
		const queryParams = new URLSearchParams(location.search);
		const encryptedData = queryParams.get("id");

		if (encryptedData) {
			try {
				const bytes = CryptoJS.AES.decrypt(decodeURIComponent(encryptedData), DEVICEID_SECRET_KEY);
				const decrypted = bytes.toString(CryptoJS.enc.Utf8);
				const data = JSON.parse(decrypted);

				const deviceData = await getDeviceDataAPI(data);
				console.log(deviceData, "deviceData (DeviceSettings refresh)===>");

				if (deviceData) {
					const deviceDataArray = [deviceData];
					setAllDevicesList(deviceDataArray);

					// Rebuild Redux settings slice
					let settingsList = {};
					let panelInfoList = {};
					deviceDataArray.forEach((item) => {
						if (item?.switches?.length) {
							settingsList[item.serial_no] = {
								switches: item.switches,
								node_type: item.node_type,
								periodic_on_off: item?.periodic_on_off || false,
								region: item?.region,
								timezone: item?.timezone,
							};
							panelInfoList[item.serial_no] = {
								switches: item.switches,
								node_type: item.node_type,
								periodic_on_off: item?.periodic_on_off || false,
							};
						}
					});
					setSwitchesDetails_Temp(settingsList);
					dispatch(setPanelInfo(panelInfoList));

					// Set local identifiers so the rest of the page works
					setSerial_no(deviceData.serial_no);
					setDevice_Id(deviceData.device_Id);
				}
			} catch (err) {
				console.error("DeviceSettings: decryption/fetch failed", err);
			} finally {
				setIsLoading(false);
			}
			return;
		}

		// 2. Fallback: serial_no already in router state — just resolve device_Id
		//    from the in-memory device list (Redux was never cleared in this case).
		if (serial_no) {
			const allDeviceList = getAllDeviceList();
			const selectedDevice = allDeviceList?.find(
				(device) => device.serial_no?.trim() === serial_no?.trim(),
			);
			if (selectedDevice) {
				setDevice_Id(selectedDevice.device_Id);
			}
		}
		setIsLoading(false);
	};

	useEffect(() => {
		getDeviceData();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	// ── SYNC LOCAL STATE once settingsDetails is available ────────────────────
	useEffect(() => {
		if (!settingsDetails) return;
		const switchSetting = settingsDetails?.[0];

		setHighVoltageValue(settingsDetails?.high_volt_thrsh ?? "");
		setLowVoltageValue(settingsDetails?.low_volt_thrs ?? "");
		setHighVoltageToggle(!!settingsDetails?.enable_high_volt);
		setLowVoltageToggle(!!settingsDetails?.enable_low_volt);
		setEnergyMonitorToggle(settingsDetails?.periodic_on_off ?? false);
		setDurationToggle(switchSetting?.set_timer || false);
		setLockOn(switchSetting?.lock_on || false);
		setAppLockOn(switchSetting?.app_switch_lock || false);

		const hours = String(Math.floor((switchSetting?.timer_dur ?? 0) / 60));
		const minutes = String((switchSetting?.timer_dur ?? 0) % 60);
		setDurationHours(hours);
		setDurationMinutes(minutes);
	}, [settingsDetails]);

	// ── GUARD ─────────────────────────────────────────────────────────────────
	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-full py-20">
				<svg
					width="28"
					height="28"
					viewBox="0 0 24 24"
					fill="none"
					stroke="rgba(201,163,95,1)"
					strokeWidth="2.5"
					strokeLinecap="round"
					className="animate-spin"
				>
					<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
				</svg>
			</div>
		);
	}

	if (!serial_no) {
		return <div>No device selected</div>;
	}

	// ── VALIDATION HELPERS ────────────────────────────────────────────────────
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

	// ── INPUT HANDLERS ────────────────────────────────────────────────────────
	const handleHighVoltageChange = (val) => {
		setHighVoltageValue(val.replace(/[^0-9]/g, ""));
	};
	const handleLowVoltageChange = (val) => {
		setLowVoltageValue(val.replace(/[^0-9]/g, ""));
	};
	const handleDurationHoursChange = (val) => {
		setDurationHours(val.replace(/[^0-9]/g, ""));
	};
	const handleDurationMinutesChange = (val) => {
		setDurationMinutes(val.replace(/[^0-9]/g, ""));
	};

	const activeMeta = useMemo(
		() => deviceNavItems.find((item) => item.id === activeTab),
		[activeTab],
	);

	const ActivePanel = devicePanelMap[activeTab] || (() => <div>Coming soon...</div>);

	// ── SAVE ──────────────────────────────────────────────────────────────────
	const handleSave = async (voltageType, relay_id) => {
		if (!connectivity && switchLockTab !== "app") {
			return toastShow(
				"Device lost connectivity. Please try again once the device is reconnected.",
			);
		}

		if (access == null || access == "1") {
			if (voltageType === "HighVoltage") {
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

				let deviceDetails_editedData = {
					enable_high_volt: Number(highVoltageToggle),
					high_volt_thrsh: Number(highVoltageValue),
				};
				let updateData = {
					serial_no: serial_no,
					settings: { ...deviceDetails_editedData },
				};
				dispatch(updateDeviceSettings(updateData));

				var data = {
					low_volt_thrs: settingsDetails?.low_volt_thrs,
					high_volt_thrsh: Number(highVoltageValue),
					enable_low_volt: Number(settingsDetails?.enable_low_volt),
					enable_high_volt: Number(highVoltageToggle),
				};
				var { frame, trancact, data } = await panel_energy_id(energyId, data);
				setTransaction_info({ transId: trancact, msg_id: 61, serial_no });
				setLoading(true);
			} else if (voltageType === "LowVoltage") {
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

				let deviceDetails_editedData = {
					enable_low_volt: Number(lowVoltageToggle),
					low_volt_thrs: Number(lowVoltageValue) ?? "160",
				};
				let updateData = {
					serial_no: serial_no,
					settings: { ...deviceDetails_editedData },
				};
				dispatch(updateDeviceSettings(updateData));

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
				setTransaction_info({ transId: trancact, msg_id: 61, serial_no });
				setLoading(true);
			} else if (voltageType === "DurationForOn") {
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

					const totalMinutes =
						(parseInt(durationHours) || 0) * 60 + (parseInt(durationMinutes) || 0);

					let deviceDetails_editedData = {
						timer_dur: durationToggle ? totalMinutes : 0,
						set_timer: durationToggle,
					};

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
							settings: { ...deviceDetails_editedData },
						};
						dispatch(updateDeviceSettings(updateData));
						toastShow("Timer has been enabled successfully!");
					}
					window.history.back();
				}
			} else if (voltageType === "SwitchLock" && switchLockTab === "physical") {
				let deviceDetails_editedData = { lock_on: lockOn };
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
				var { frame, trancact, datas } = await lock_mode({ manual_lock: id_array });
				sendSocketIOMessage(frame, serial_no, undefined, "", "", 22, trancact, datas)
					.then(async () => {
						toastShow(
							lockOn
								? "Switch Lock has been enabled successfully!"
								: "Switch Lock has been disabled successfully!",
						);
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
							settings: { ...deviceDetails_editedData },
						};
						dispatch(updateDeviceSettings(updateData));
					})
					.catch(() => {});
				window.history.back();
			} else if (voltageType === "SwitchLock" && switchLockTab === "app") {
				if (access !== null) {
					toastShow("You don't have permission to modify these settings.");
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

				if (response?.status === 200) {
					let updateData = {
						serial_no: serial_no,
						relayId: relay_id,
						settings: { app_switch_lock: AppLockOn },
					};
					dispatch(updateDeviceSettings(updateData));
					toastShow(
						AppLockOn
							? "App Switch Lock has been enabled successfully!"
							: "App Switch Lock has been disabled successfully!",
					);
					window.history.back();
				} else {
					toastShow("Failed to update App Switch Lock. Please try again.");
				}
			} else if (voltageType === "Energy Monitor") {
				let payload = {
					url: "devices/updatePeriodicFlag",
					data: { periodic_on_off: energyMonitorToggle, serial_no: serial_no },
				};
				const response = await apiService(payload);

				if (response?.status === 200) {
					let deviceDetails_editedData = { periodic_on_off: energyMonitorToggle };
					try {
						let Switchdata = JSON.parse(JSON.stringify(getAllSwitchDetails_Temp()));
						if (!Switchdata[serial_no]) Switchdata[serial_no] = {};
						Switchdata[serial_no].periodic_on_off = energyMonitorToggle;
						setSwitchesDetails_Temp(Switchdata);

						let updateData = {
							serial_no: serial_no,
							settings: { ...deviceDetails_editedData },
						};
						dispatch(updateDeviceSettings(updateData));
						toastShow("Energy Monitor setting updated successfully!");
						socketEmit_Events(
							{ product_type: PRODUCT_TYPE, serial_no, toggle_sts: energyMonitorToggle },
							"4",
						);
						window.history.back();
					} catch (err) {
						saveConsole("error", "Energy Monitor Setting Update", err);
					}
				}
			}
		} else {
			return toastShow("You don't have permission to modify these settings.");
		}
	};

	// ── RENDER ────────────────────────────────────────────────────────────────
	return (
		<div className="p-4">
			<h1 className="text-lg font-semibold mb-4">Device Settings</h1>

			<div className="grid lg:grid-cols-[250px_1fr] gap-6">
				<SettingsSidebar
					items={deviceNavItems}
					activeItem={activeTab}
					onSelect={(id) => {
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
									console.log("Device Removed:", device_Id);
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
									console.log("Device Factory Reset:", device_Id);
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
