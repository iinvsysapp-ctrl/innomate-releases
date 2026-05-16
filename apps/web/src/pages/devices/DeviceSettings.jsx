import { useState, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import CryptoJS from "crypto-js";

import HighVoltagePanel from "./DeviceSettingScreens/HighVoltagePanel";
import LowVoltagePanel from "./DeviceSettingScreens/LowVoltagePanel";
import TimeZonePanel from "./DeviceSettingScreens/TimeZonePanel";
import SettingsSidebar from "../../components/layout/Settingssidebar";
import { DEVICEID_SECRET_KEY } from "../../constant";

import {
	apiService,
	appEventEmitter,
	elementProps,
	getAllDeviceList,
	getDeviceDataAPI,
	getLocation_Id,
	pingInternet,
	setPanelInfo,
	setSwitchesDetails_Temp,
	toastShow,
	updateMultipleDeviceSettings,
	useTheme,
} from "@packages/shared";

import LedQuietModePanel from "./DeviceSettingScreens/LedQuietModePanel";
import EnergyMonitorPanel from "./DeviceSettingScreens/EnergyMonitorPanel";
import TemperaturePanel from "./DeviceSettingScreens/TemperaturePanel";
import EnergySavingPanel from "./DeviceSettingScreens/EnergySavingPanel";

import RemoveDeviceModal from "./DeviceSettingScreens/RemoveDeviceModal";
import {
	remove_device_func_panel,
	sendFactoryResetData,
} from "@packages/shared/src/device_settings/src/helper/devicesettingsHelper";
import FactoryResetModal from "./DeviceSettingScreens/FactoryResetModal";
import { ROUTE_PATHS } from "../../routes/routePaths";

// ── Nav items ────────────────────────────────────────────────────────────────
const deviceNavItems = [
	{ id: "highVoltage", label: "High Voltage Cutoff" },
	{ id: "lowVoltage", label: "Low Voltage Cutoff" },
	{ id: "ledQuietMode", label: "Led Quiet Mode" },
	{ id: "energyMonitor", label: "Energy Monitor" },
	{ id: "timezoneConfig", label: "Time Zone Configuration" },
	{ id: "temperature", label: "Temperature Based ON/OFF" },
	{ id: "energySaving", label: "Energy Saving" },
	{ id: "remove", label: "Remove Device" },
	{ id: "reset", label: "Reset Device" },
];

// ── Product-based nav map ─────────────────────────────────────────────────
const PRODUCT_NAV_MAP = {
	0: ["highVoltage", "lowVoltage", "energyMonitor", "timezoneConfig", "ledQuietMode"],
	1: [
		"highVoltage",
		"lowVoltage",
		"ledQuietMode",
		"energyMonitor",
		"timezoneConfig",
		// "energySaving",
		// "temperature",
	],
	5: ["highVoltage", "lowVoltage", "energyMonitor", "timezoneConfig"],
	6: [
		"highVoltage",
		"lowVoltage",
		"energyMonitor",
		"timezoneConfig",
		"ledQuietMode",
		"temperature",
		"energySaving",
	],
	9: ["energyMonitor", "timezoneConfig"],
};

// ── Filter nav items based on product_id ─────────────────────────────────

const DeviceSettings = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const dispatch = useDispatch();
	const userState = useSelector((state) => state.user_state);

	// ── Device identity ───────────────────────────────────────────────────────
	const [serial_no, setSerial_no] = useState(location.state?.serial_no || null);
	const [device_Id, setDevice_Id] = useState(null);
	const [deviceIndex, setDeviceIndex] = useState(-1);
	const [isLoading, setIsLoading] = useState(!location.state?.serial_no);
	const [activeTab, setActiveTab] = useState(() => {
		const allowed =
			PRODUCT_NAV_MAP[location.state?.product_id] ??
			deviceNavItems
				.filter((item) => item.id !== "remove" && item.id !== "reset")
				.map((item) => item.id);
		return allowed[0] ?? "highVoltage";
	});
	const [loading, setLoading] = useState(false);
	const [, setTransaction_info] = useState(null);
	const { theme } = useTheme();

	const [showRemoveModal, setShowRemoveModal] = useState(false);
	const [showFactoryResetModal, setShowFactoryResetModal] = useState(false);

	const access = location.state?.access ?? null;
	// After: const access = location.state?.access ?? null;
	const hasFullAccess = access === null || access === "1";

	// ── Redux ────────────────────────────────────────────────────────────────
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection?.[serial_no]?.connection,
	);

	const firmwareVersion = useSelector((state) => {
		const allDevices = state.settings_state?.settings_data;
		// cur_firm_vrs is stored on the device object in associative_devices / device list
		const allDeviceList = getAllDeviceList();
		const device = allDeviceList?.find((d) => d.serial_no?.trim() === serial_no?.trim());
		return device?.cur_firm_vrs || "";
	});
	const energyId = useMemo(() => {
		return settingsDetails
			? Object.keys(settingsDetails)
					.filter((k) => !isNaN(k))
					.map(Number)
			: [];
	}, [settingsDetails]);

	const product_id = location.state?.product_id;
	// const product_id = 6;
	useEffect(() => {
		appEventEmitter.on("removeDevice_redirection", removeDeviceFunction);
		appEventEmitter.on("factoryresetsuccess", factoryresetFunction);
		return () => {
			appEventEmitter.off("removeDevice_redirection", removeDeviceFunction);
			appEventEmitter.off("factoryresetsuccess", factoryresetFunction);
		};
	}, []);

	const allowedIds =
		PRODUCT_NAV_MAP[product_id] ??
		deviceNavItems
			.filter((item) => item.id !== "remove" && item.id !== "reset")
			.map((item) => item.id);

	const filteredNavItems = deviceNavItems.filter(
		(item) => item.id === "remove" || item.id === "reset" || allowedIds.includes(item.id),
	);
	const handleDeleteDevice = async (data1, factoryreset = false) => {
		try {
			const payload = {
				method: "post",
				url: factoryreset ? "v3/devices/factory-reset" : `v3/devices/remove-device`,
				data: data1,
			};
			const response = await apiService(payload);
			// const response = await deleteDevice(data, module_number);

			if (response) {
				if (response?.data.status === "success") {
					navigate(ROUTE_PATHS.DEVICES);
					// DialogService.hide();
				} else if (response.status_code === 1001) {
					// serialNumberUnauthorisedByServer(data?.serial_no);
					// saveConsole(
					// 	infoLog,
					// 	fileName,
					// 	"serialNumberUnauthorisedByServer called by API ",
					// 	data?.serial_no,
					// );
				}
			} else {
				// api_buffer_storage({ data: data, id: 5 });
			}

			!factoryreset && toastShow("Your device removed Successfully!", "success");

			// dialogShown = false;
		} catch (error) {
			console.error("error", error);
			// handleDeleteError(error);
		}
	};

	const removeDeviceFunction = async (data) => {
		console.log("removeDeviceFunction called with data:1111", data);
		// const internetCheck = await pingInternet();
		// if (!internetCheck) {
		// 	toastShow("No internet connection. Please try again later.", "error");
		// 	return;
		// }
		// {
		// 	device_redirected: true,
		// 	serial_no: remove_device_serial_no,
		// 	alertType: 2,
		// }
		// {
		// 			device_redirected: true,
		// 			serial_no: serial_no,
		// 			alertType: 1,
		// 		},
		// dispatch(removeConnection(data.serial_no));
		// dispatch({
		// 			type: "DELETEDEVICE",
		// 			token: data.user_id,
		// 			associative_devices: alldevice,
		// 		});

		// remove_allbuffer(data.serial_no);
		// 	removeall_schedules(1, data.serial_no);
		// 	offline_index_remove(data.serial_no);
		// 	removeNotificationData(data.serial_no);
		const payloadData = {
			serial_no: String(data.serial_no),
			location_id: getLocation_Id(),
		};
		console.log("payload", payloadData);
		handleDeleteDevice(payloadData);
		setLoading(false);
		console.log("removeDevice_redirection event received with data:", data);
		// if(data?.serial_no === serial_no){
		// 	setShowRemoveModal(true);
		// }
	};

	const factoryresetFunction = (data) => {
		console.log(JSON.stringify(data), "factoryresetFunction==============================>");
		const payloadData = {
			serial_no: String(data.serial_no),
		};
		handleDeleteDevice(payloadData, true);
	};

	// ── Reconstruct Redux on refresh ─────────────────────────────────────────
	useEffect(() => {
		const getDeviceData = async () => {
			const queryParams = new URLSearchParams(location.search);
			const encryptedData = queryParams.get("id");

			if (encryptedData) {
				try {
					const bytes = CryptoJS.AES.decrypt(
						decodeURIComponent(encryptedData),
						DEVICEID_SECRET_KEY,
					);

					const decrypted = bytes.toString(CryptoJS.enc.Utf8);
					const data = JSON.parse(decrypted);

					const deviceData = await getDeviceDataAPI(data);

					if (deviceData) {
						let settingsList = {};
						let panelInfoList = {};
						let dataArray = {};

						if (deviceData?.switches?.length) {
							dataArray[deviceData.serial_no] = {
								switches: deviceData.switches,
								node_type: deviceData.node_type,
								periodic_on_off: deviceData?.periodic_on_off || false,
								timezone: deviceData?.timezone || "",
								region: deviceData?.region || "",
							};
							let settings_Switches = {
								periodic_on_off: deviceData?.periodic_on_off || false,
								timezone: deviceData?.timezone || "",
								region: deviceData?.region || "",
							};
							deviceData.switches.forEach((ele, index) => {
								settings_Switches[ele.switch_id] = {
									timer_dur: ele?.timer_dur ?? 0,
									set_timer: ele?.set_timer ?? false,
									lock_on: false,
									...(ele?.is_dimmer_supported ? { current_level: ele?.current_level } : {}),
								};
							});
							settingsList[item.serial_no] = settings_Switches;

							panelInfoList[deviceData.serial_no] = {
								switches: deviceData.switches,
								node_type: deviceData.node_type,
								periodic_on_off: deviceData?.periodic_on_off || false,
							};
						}
						dispatch(updateMultipleDeviceSettings(settingsList));
						setSwitchesDetails_Temp(dataArray);
						dispatch(setPanelInfo(panelInfoList));

						setSerial_no(deviceData.serial_no);
						setDevice_Id(deviceData.device_Id);
					}
				} catch (err) {
					console.error("Decryption failed", err);
				} finally {
					setIsLoading(false);
				}
				return;
			}

			// fallback
			if (serial_no) {
				const allDeviceList = getAllDeviceList();
				const idx = allDeviceList?.findIndex((d) => d.serial_no?.trim() === serial_no?.trim());
				const selected = allDeviceList?.[idx];

				if (selected) {
					setDevice_Id(selected.device_Id);
					setDeviceIndex(idx);
				}
			}

			setIsLoading(false);
		};

		getDeviceData();
	}, []);

	// ── Remove Device Handler ────────────────────────────────────────────────
	const handleRemoveDevice = async () => {
		try {
			setLoading(true);
			remove_device_func_panel(
				{
					device_redirected: false,
					serial_no: serial_no,
					alertType: 0,
					// connectivity: connectivity,
				},
				{},
				userState?.user_id,
			); // 👉 This should call your actual device removal logic (API call, socket message, etc.)
			console.log("Removing device:", serial_no);

			// 👉 CALL YOUR API HERE
			// await removeDeviceAPI(serial_no);

			setShowRemoveModal(false);
		} catch (err) {
			setLoading(false);
			console.error("Remove failed", err);
		}
	};

	const handleFactoryReset = async () => {
		try {
			setLoading(true);
			setShowFactoryResetModal(false);

			// TODO: pass real removeDevice, removeDeviceData, navigation values when available
			console.log(serial_no, connectivity, "handleFactoryReset");
			await sendFactoryResetData(serial_no, connectivity);
		} catch (err) {
			setLoading(false);
			console.error("Factory reset failed", err);
		}
	};

	// ── Guards ───────────────────────────────────────────────────────────────
	if (isLoading) {
		return (
			<div className="flex items-center justify-center h-full py-20">
				<Spinner />
			</div>
		);
	}

	if (!serial_no) return <div>No device selected</div>;

	// ── Shared Props ─────────────────────────────────────────────────────────
	const voltagePanelProps = {
		serial_no,
		energyId,
		connectivity,
		access,
		setTransaction_info,
		setLoading,
	};

	const commonPanelProps = {
		serial_no,
		device_Id,
		deviceIndex,
		energyId,
		connectivity,
		access,
		setTransaction_info,
		setLoading,
		settingsDetails,
	};

	// ── Panel Renderer ───────────────────────────────────────────────────────
	const renderPanel = () => {
		switch (activeTab) {
			case "highVoltage":
				return <HighVoltagePanel {...voltagePanelProps} />;

			case "lowVoltage":
				return <LowVoltagePanel {...voltagePanelProps} />;

			case "ledQuietMode":
				return <LedQuietModePanel {...commonPanelProps} />;

			case "energyMonitor":
				return <EnergyMonitorPanel {...commonPanelProps} />;

			case "timezoneConfig":
				return (
					<TimeZonePanel
						serial_no={serial_no}
						device_Id={device_Id}
						index={deviceIndex}
						access={access}
					/>
				);

			case "temperature":
				return <TemperaturePanel {...commonPanelProps} />;

			case "energySaving":
				return <EnergySavingPanel {...commonPanelProps} />;

			default:
				return <div className="text-gray-400 text-sm py-8 text-center">Coming soon…</div>;
		}
	};

	// ── Render ───────────────────────────────────────────────────────────────
	return (
		<div
			{...elementProps("DeviceSettings_Container")}
			className="flex flex-col "
			style={{ height: "calc(100vh - 64px)" }}
		>
			{loading && (
				<div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center">
					<Spinner size={40} />
				</div>
			)}
			{/* <div className="flex gap-2"> */}
			<div className="flex gap-2 flex-shrink-0">
				<button
					{...elementProps("DeviceSettings_BackButton")}
					onClick={() => {
						window.history.back();
					}}
					className="flex justify-center items-center h-8 w-8 rounded-full border border-[rgba(216,210,202,0.6)] bg-white cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors flex-shrink-0"
				>
					<svg
						width="14"
						height="14"
						viewBox="0 0 24 24"
						fill="none"
						stroke="currentColor"
						strokeWidth="2.5"
						strokeLinecap="round"
					>
						<polyline points="15 18 9 12 15 6" />
					</svg>
				</button>
				<h1 className="text-lg font-semibold mb-4" style={{ color: theme.colors.textPrimary }}>
					Device Settings
				</h1>
			</div>

			{/* <div className="grid lg:grid-cols-[250px_1fr] gap-6 items-stretch"> */}

			<div className="flex flex-1 min-h-0 gap-6">
				{/* Sidebar — self-stretch so it fills the grid row height */}
				{/* <div className="flex flex-col self-stretch"> */}
				<div className="w-[250px] flex-shrink-0 h-full">
					<SettingsSidebar
						items={filteredNavItems}
						activeItem={activeTab}
						firmwareVersion={firmwareVersion}
						textColor={theme.colors.textPrimary}
						onSelect={(id) => {
							if (id === "remove") {
								if (access !== null) {
									toastShow("You don't have permission to modify these settings.", "error");
									return;
								}
								setShowRemoveModal(true);
								return;
							}
							if (id === "reset") {
								if (access !== null) {
									toastShow("You don't have permission to modify these settings.", "error");
									return;
								}
								setShowFactoryResetModal(true);
								return;
							}
							setActiveTab(id);
						}}
					/>
				</div>

				{/* Panel — border-l stretches full height */}
				{/* <div className="border-l border-[#f1e6d5] pl-6 self-stretch"> */}
				{/* Vertical divider */}
				<div style={{ width: "1px", backgroundColor: "#c9a35f", flexShrink: 0 }} />

				{/* Panel */}
				<div className="flex-1  overflow-y-auto">
					<div className=" h-full">
						{!hasFullAccess && (
							<div className="mb-4 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-sm">
								<svg
									width="16"
									height="16"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
								>
									<rect x="3" y="11" width="18" height="11" rx="2" />
									<path d="M7 11V7a5 5 0 0 1 10 0v4" />
								</svg>
								{access === "2"
									? "You have Partial Access — some settings may be restricted."
									: "You have View Only access — settings cannot be modified."}
							</div>
						)}
						{renderPanel()}
					</div>
				</div>
			</div>
			{/* ✅ Remove Device Modal */}
			<RemoveDeviceModal
				open={showRemoveModal}
				onClose={() => setShowRemoveModal(false)}
				onConfirm={handleRemoveDevice}
			/>
			{/* Factory Reset Modal */}
			<FactoryResetModal
				open={showFactoryResetModal}
				onClose={() => setShowFactoryResetModal(false)}
				onConfirm={handleFactoryReset}
			/>
		</div>
	);
};

// ── Spinner ─────────────────────────────────────────────────────────────────
const Spinner = ({ size = 28 }) => (
	<svg
		width={size}
		height={size}
		viewBox="0 0 24 24"
		fill="none"
		stroke="#c9a35f"
		strokeWidth="2.5"
		strokeLinecap="round"
		className="animate-spin"
	>
		<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
	</svg>
);

export default DeviceSettings;
