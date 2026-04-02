// import { useState, useEffect, useMemo } from "react";
// import { useSelector, useDispatch } from "react-redux";
// import { useLocation } from "react-router-dom";
// import CryptoJS from "crypto-js";
// import HighVoltagePanel from "./DeviceSettingScreens/HighVoltagePanel";
// import LowVoltagePanel from "./DeviceSettingScreens/LowVoltagePanel";
// import SettingsSidebar from "../../components/layout/Settingssidebar";
// import { DEVICEID_SECRET_KEY } from "../../constant";
// import {
// 	getAllDeviceList,
// 	getDeviceDataAPI,
// 	saveConsole,
// 	setPanelInfo,
// 	setSwitchesDetails_Temp,
// 	useTheme,
// } from "@packages/shared";
// import EnergyMonitorPanel from "./DeviceSettingScreens/EnergyMonitorPanel";
// import LedQuietModePanel from "./DeviceSettingScreens/LedQuietModePanel";
// import TimeZonePanel from "./DeviceSettingScreens/TimeZonePanel";
// import TemperaturePanel from "./DeviceSettingScreens/TemperaturePanel";
// import EnergySavingPanel from "./DeviceSettingScreens/EnergySavingPanel";
// import RemoveDeviceModal from "./DeviceSettingScreens/RemoveDeviceModal";
// import FactoryResetModal from "./DeviceSettingScreens/FactoryResetModal";

// // ── Nav items ──────────────────────────────────────────────────────────────────
// const deviceNavItems = [
// 	{ id: "highVoltage", label: "High Voltage Cutoff" },
// 	{ id: "lowVoltage", label: "Low Voltage Cutoff" },
// 	{ id: "energyMonitor", label: "Energy Monitor" },
// 	{ id: "letQuiet", label: "LED Quiet Mode" },
// 	{ id: "timezone", label: "Time Zone Configuration" },
// 	{ id: "temperature", label: "Temperature Based ON/OFF" },
// 	{ id: "energy", label: "Energy Saving" },
// 	{ id: "remove", label: "Remove Device" },
// 	{ id: "reset", label: "Reset Device" },
// ];

// const DeviceSettings = () => {
// 	const location = useLocation();
// 	const dispatch = useDispatch();
// 	const { theme } = useTheme?.() || { theme: {} };

// 	// ── Device identity ────────────────────────────────────────────────────────
// 	const [serial_no, setSerial_no] = useState(location.state?.serial_no || null);
// 	const [device_Id, setDevice_Id] = useState(null);
// 	const [isLoading, setIsLoading] = useState(!location.state?.serial_no);
// 	const [activeTab, setActiveTab] = useState("highVoltage");
// 	const [loading, setLoading] = useState(false);
// 	const [transactionInfo, setTransaction_info] = useState(null);
// 	const [showRemoveModal, setShowRemoveModal] = useState(false);
// 	const [showResetModal, setShowResetModal] = useState(false);

// 	// access: null = owner/full write, "1" = shared write, anything else = read-only
// 	// Derive from route state or your auth context as needed
// 	const access = location.state?.access ?? null;

// 	// ── Redux ──────────────────────────────────────────────────────────────────
// 	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);
// 	const connectivity = useSelector(
// 		(state) => state.deviceStatus_state?.connection?.[serial_no]?.connection,
// 	);

// 	// energyId: numeric keys from settingsDetails (same as app)
// 	const energyId = useMemo(
// 		() =>
// 			settingsDetails
// 				? Object.keys(settingsDetails)
// 						.filter((key) => !isNaN(key))
// 						.map(Number)
// 				: [],
// 		[settingsDetails],
// 	);

// 	// ── Reconstruct Redux on page refresh (same pattern as original DeviceSettings) ──
// 	useEffect(() => {
// 		const getDeviceData = async () => {
// 			const queryParams = new URLSearchParams(location.search);
// 			const encryptedData = queryParams.get("id");

// 			if (encryptedData) {
// 				try {
// 					const bytes = CryptoJS.AES.decrypt(
// 						decodeURIComponent(encryptedData),
// 						DEVICEID_SECRET_KEY,
// 					);
// 					const decrypted = bytes.toString(CryptoJS.enc.Utf8);
// 					const data = JSON.parse(decrypted);

// 					const deviceData = await getDeviceDataAPI(data);
// 					if (deviceData) {
// 						const deviceDataArray = [deviceData];

// 						let settingsList = {};
// 						let panelInfoList = {};
// 						deviceDataArray.forEach((item) => {
// 							if (item?.switches?.length) {
// 								settingsList[item.serial_no] = {
// 									switches: item.switches,
// 									node_type: item.node_type,
// 									periodic_on_off: item?.periodic_on_off || false,
// 									region: item?.region,
// 									timezone: item?.timezone,
// 								};
// 								panelInfoList[item.serial_no] = {
// 									switches: item.switches,
// 									node_type: item.node_type,
// 									periodic_on_off: item?.periodic_on_off || false,
// 								};
// 							}
// 						});

// 						setSwitchesDetails_Temp(settingsList);
// 						dispatch(setPanelInfo(panelInfoList));
// 						setSerial_no(deviceData.serial_no);
// 						setDevice_Id(deviceData.device_Id);
// 					}
// 				} catch (err) {
// 					console.error("DeviceSettings: decryption/fetch failed", err);
// 				} finally {
// 					setIsLoading(false);
// 				}
// 				return;
// 			}

// 			// Fallback: serial_no from router state
// 			if (serial_no) {
// 				const allDeviceList = getAllDeviceList();
// 				const selectedDevice = allDeviceList?.find(
// 					(d) => d.serial_no?.trim() === serial_no?.trim(),
// 				);
// 				if (selectedDevice) setDevice_Id(selectedDevice.device_Id);
// 			}
// 			setIsLoading(false);
// 		};

// 		getDeviceData();
// 		// eslint-disable-next-line react-hooks/exhaustive-deps
// 	}, []);

// 	// ── Loading / guard states ─────────────────────────────────────────────────
// 	if (isLoading) {
// 		return (
// 			<div className="flex items-center justify-center h-full py-20">
// 				<svg
// 					width="28"
// 					height="28"
// 					viewBox="0 0 24 24"
// 					fill="none"
// 					stroke="rgba(201,163,95,1)"
// 					strokeWidth="2.5"
// 					strokeLinecap="round"
// 					className="animate-spin"
// 				>
// 					<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
// 				</svg>
// 			</div>
// 		);
// 	}

// 	if (!serial_no) return <div>No device selected</div>;

// 	// ── Shared props passed to every panel ────────────────────────────────────
// 	const commonPanelProps = {
// 		serial_no,
// 		energyId,
// 		connectivity,
// 		access,
// 		setTransaction_info,
// 		setLoading,
// 	};

// 	// ── Active panel ──────────────────────────────────────────────────────────
// 	const renderPanel = () => {
// 		switch (activeTab) {
// 			case "highVoltage":
// 				return <HighVoltagePanel {...commonPanelProps} />;
// 			case "lowVoltage":
// 				return <LowVoltagePanel {...commonPanelProps} />;
// 			case "energyMonitor":
// 				return <EnergyMonitorPanel {...commonPanelProps} />;
// 			case "letQuiet":
// 				return <LedQuietModePanel {...commonPanelProps} />;
// 			case "timezone":
// 				return <TimeZonePanel {...commonPanelProps} />;
// 			case "temperature":
// 				return <TemperaturePanel {...commonPanelProps} />;
// 			case "energy":
// 				return <EnergySavingPanel {...commonPanelProps} />;

// 			// add other panels here as you build them
// 			default:
// 				return <div className="text-gray-500">Coming soon…</div>;
// 		}
// 	};

// 	// ── Render ────────────────────────────────────────────────────────────────
// 	return (
// 		<div className="p-4">
// 			{/* Global loading overlay */}
// 			{loading && (
// 				<div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center">
// 					<svg
// 						width="40"
// 						height="40"
// 						viewBox="0 0 24 24"
// 						fill="none"
// 						stroke="rgba(201,163,95,1)"
// 						strokeWidth="2.5"
// 						strokeLinecap="round"
// 						className="animate-spin"
// 					>
// 						<path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
// 					</svg>
// 				</div>
// 			)}

// 			<h1 className="text-lg font-semibold mb-4">Device Settings</h1>

// 			<div className="grid lg:grid-cols-[250px_1fr] gap-6">
// 				<SettingsSidebar
// 					items={deviceNavItems}
// 					activeItem={activeTab}
// 					onSelect={(id) => {
// 						if (id === "remove") {
// 							setShowRemoveModal(true);
// 							return;
// 						}
// 						if (id === "reset") {
// 							setShowResetModal(true);
// 							return;
// 						}
// 						setActiveTab(id);
// 					}}
// 				/>

// 				<div className="border-l pl-6">{renderPanel()}</div>
// 			</div>
// 			{(showRemoveModal || showResetModal) && <div className="fixed inset-0 z-40" />}
// 			<RemoveDeviceModal
// 				open={showRemoveModal}
// 				onClose={() => setShowRemoveModal(false)}
// 				onConfirm={() => {
// 					setShowRemoveModal(false);
// 					saveConsole("Remove device confirmed", serial_no);
// 				}}
// 			/>

// 			<FactoryResetModal
// 				open={showResetModal}
// 				onClose={() => setShowResetModal(false)}
// 				onConfirm={() => {
// 					setShowResetModal(false);
// 					saveConsole("Factory reset confirmed", serial_no);
// 				}}
// 			/>
// 		</div>
// 	);
// };

// export default DeviceSettings;

import { useState, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";
import CryptoJS from "crypto-js";

import HighVoltagePanel from "./DeviceSettingScreens/HighVoltagePanel";
import LowVoltagePanel from "./DeviceSettingScreens/LowVoltagePanel";
import TimeZonePanel from "./DeviceSettingScreens/TimeZonePanel";
import SettingsSidebar from "../../components/layout/Settingssidebar";
import { DEVICEID_SECRET_KEY } from "../../constant";

import {
	getAllDeviceList,
	getDeviceDataAPI,
	setPanelInfo,
	setSwitchesDetails_Temp,
	useTheme,
} from "@packages/shared";

import LedQuietModePanel from "./DeviceSettingScreens/LedQuietModePanel";
import EnergyMonitorPanel from "./DeviceSettingScreens/EnergyMonitorPanel";
import TemperaturePanel from "./DeviceSettingScreens/TemperaturePanel";
import EnergySavingPanel from "./DeviceSettingScreens/EnergySavingPanel";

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

const DeviceSettings = () => {
	const location = useLocation();
	const dispatch = useDispatch();

	// ── Device identity ───────────────────────────────────────────────────────
	const [serial_no, setSerial_no] = useState(location.state?.serial_no || null);
	const [device_Id, setDevice_Id] = useState(null);
	const [deviceIndex, setDeviceIndex] = useState(-1);
	const [isLoading, setIsLoading] = useState(!location.state?.serial_no);
	const [activeTab, setActiveTab] = useState("highVoltage");
	const [loading, setLoading] = useState(false);
	const [, setTransaction_info] = useState(null);

	const access = location.state?.access ?? null;

	// ── Redux ────────────────────────────────────────────────────────────────
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection?.[serial_no]?.connection,
	);

	const energyId = useMemo(() => {
		return settingsDetails
			? Object.keys(settingsDetails)
					.filter((k) => !isNaN(k))
					.map(Number)
			: [];
	}, [settingsDetails]);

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

						if (deviceData?.switches?.length) {
							settingsList[deviceData.serial_no] = {
								switches: deviceData.switches,
								node_type: deviceData.node_type,
								periodic_on_off: deviceData?.periodic_on_off || false,
								region: deviceData?.region,
								timezone: deviceData?.timezone,
							};

							panelInfoList[deviceData.serial_no] = {
								switches: deviceData.switches,
								node_type: deviceData.node_type,
								periodic_on_off: deviceData?.periodic_on_off || false,
							};
						}

						setSwitchesDetails_Temp(settingsList);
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
		<div className="p-4">
			{loading && (
				<div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center">
					<Spinner size={40} />
				</div>
			)}

			<h1 className="text-lg font-semibold mb-4">Device Settings</h1>

			<div className="grid lg:grid-cols-[250px_1fr] gap-6">
				<SettingsSidebar
					items={deviceNavItems}
					activeItem={activeTab}
					onSelect={(id) => {
						if (id === "remove" || id === "reset") return;
						setActiveTab(id);
					}}
				/>

				<div className="border-l pl-6">{renderPanel()}</div>
			</div>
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
