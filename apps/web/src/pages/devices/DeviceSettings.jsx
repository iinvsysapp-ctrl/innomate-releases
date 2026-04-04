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
	appEventEmitter,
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

import RemoveDeviceModal from "./DeviceSettingScreens/RemoveDeviceModal";
import { remove_device_func_panel } from "@packages/shared/src/device_settings/src/helper/devicesettingsHelper";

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
	const userState = useSelector((state) => state.user_state);

	// ── Device identity ───────────────────────────────────────────────────────
	const [serial_no, setSerial_no] = useState(location.state?.serial_no || null);
	const [device_Id, setDevice_Id] = useState(null);
	const [deviceIndex, setDeviceIndex] = useState(-1);
	const [isLoading, setIsLoading] = useState(!location.state?.serial_no);
	const [activeTab, setActiveTab] = useState("highVoltage");
	const [loading, setLoading] = useState(false);
	const [, setTransaction_info] = useState(null);

	const [showRemoveModal, setShowRemoveModal] = useState(false);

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

	useEffect(() => {
		appEventEmitter.on("removeDevice_redirection", removeDeviceFunction);
		return () => {
			appEventEmitter.off("removeDevice_redirection", removeDeviceFunction);
		};
	}, []);

	const handleDeleteDevice = async () => {
		try {
			const payload = {
				method: "post",
				url: `v3/devices/remove-device`,
				data: data,
			};
			const response = await apiService(payload);
			// const response = await deleteDevice(data, module_number);

			if (response) {
				if (response?.status === "success") {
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
			toastShow("Your device removed Successfully!");

			// dialogShown = false;
		} catch (error) {
			// handleDeleteError(error);
		}
	};

	const removeDeviceFunction = (data, data1) => {
		console.log("removeDeviceFunction called with data:", data, data1);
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
		handleDeleteDevice(data.serial_no);
		setLoading(false);
		console.log("removeDevice_redirection event received with data:", data);
		// if(data?.serial_no === serial_no){
		// 	setShowRemoveModal(true);
		// }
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

	// ── Remove Device Handler ────────────────────────────────────────────────
	const handleRemoveDevice = async () => {
		try {
			setLoading(true);
			remove_device_func_panel(
				{
					device_redirected: false,
					serial_no: serial_no,
					alertType: 0,
					connectivity: connectivity,
				},
				{},
				userState?.user_id,
			); // 👉 This should call your actual device removal logic (API call, socket message, etc.)
			console.log("Removing device:", serial_no);

			// 👉 CALL YOUR API HERE
			// await removeDeviceAPI(serial_no);

			setShowRemoveModal(false);
		} catch (err) {
			console.error("Remove failed", err);
		} finally {
			setLoading(false);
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
						if (id === "remove") {
							setShowRemoveModal(true);
							return;
						}

						if (id === "reset") return;

						setActiveTab(id);
					}}
				/>

				<div className="border-l pl-6">{renderPanel()}</div>
			</div>

			{/* ✅ Remove Device Modal */}
			<RemoveDeviceModal
				open={showRemoveModal}
				onClose={() => setShowRemoveModal(false)}
				onConfirm={handleRemoveDevice}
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
