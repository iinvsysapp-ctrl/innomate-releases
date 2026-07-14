import { useState, useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import CryptoJS from "crypto-js";

import HighVoltagePanel from "./DeviceSettingScreens/HighVoltagePanel";
import LowVoltagePanel from "./DeviceSettingScreens/LowVoltagePanel";
import TimeZonePanel from "./DeviceSettingScreens/TimeZonePanel";
import SettingsSidebar from "../../components/layout/Settingssidebar";
import { DEVICEID_SECRET_KEY } from "../../constant";
import useBreakpoint from "../../hooks/useBreakpoint";

import {
	apiService,
	appEventEmitter,
	ArrowIcon,
	elementProps,
	getAllDeviceList,
	getDeviceDataAPI,
	getLocation_Id,
	pingInternet,
	setAllDevicesList,
	setFactoryParams,
	setPanelInfo,
	setSwitchesDetails_Temp,
	socketio_room_Join,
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
import ScreenHeader from "../../components/common/ScreenHeader";
import ContextMenu from "../../components/common/ContextMenu";

// ── Full catalogue of all possible nav items (order = display order) ──────────
const ALL_NAV_ITEMS = [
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

// ── Energy-gated item ids — mirrors React Native voltageSettings / energyMonitoringSettings ──
// product_id == 8 → only Real-time Monitor (energyMonitoringSettings)
// all others      → High Voltage + Low Voltage + Real-time Monitor (voltageSettings)
const ENERGY_IDS_FULL = ["highVoltage", "lowVoltage", "energyMonitor"]; // products 5, 6, 9, default
const ENERGY_IDS_MONITOR = ["energyMonitor"]; // product 8 only

/**
 * Returns the ordered list of nav-item ids to display, given a product_id
 * and whether the device has an energy switch (enrg_id present on any switch).
 *
 * Logic mirrors React Native getSettingsList():
 *   - Start with the product's base list from PRODUCT_NAV_MAP
 *   - For products NOT in PRODUCT_NAV_MAP (e.g. product_id == 8 / unknown):
 *       build from scratch using energy + base ids
 *   - Remove energy-gated ids (highVoltage, lowVoltage, energyMonitor) from
 *     the base list when hasEnergySwitch is false, so PRODUCT_NAV_MAP entries
 *     are also correctly filtered.
 *   - Always append "remove" and "reset" at the end.
 */
const getFilteredNavIds = (product_id, hasEnergySwitch) => {
	const pid = Number(product_id); // keep as-is; comparisons below use == (loose)

	// For product 8 (three-phase), base is timezoneConfig only (THREE_PHASE_SETTINGS)
	// and energy is energyMonitor only (energyMonitoringSettings).
	// It is not in PRODUCT_NAV_MAP intentionally — build it here.
	if (pid == 8) {
		const energyIds = hasEnergySwitch ? ENERGY_IDS_MONITOR : [];
		return [...energyIds, "timezoneConfig", "remove", "reset"];
	}

	// For all other products, start from PRODUCT_NAV_MAP (or a sensible default).
	// The fallback (no product_id match) mirrors RN default: voltageSettings + BASE_SETTINGS.
	const baseAllowedIds =
		PRODUCT_NAV_MAP[pid] ?? deviceNavItemsWithoutRemoveReset().map((item) => item.id);

	// If hasEnergySwitch is false, strip out all energy-gated ids from whatever
	// the product map says — exactly as RN does by conditionally spreading voltageSettings.
	const ENERGY_GATED = new Set(["highVoltage", "lowVoltage", "energyMonitor"]);
	const filtered = hasEnergySwitch
		? baseAllowedIds
		: baseAllowedIds.filter((id) => !ENERGY_GATED.has(id));

	return [...filtered, "remove", "reset"];
};

// Helper — all nav items except remove/reset (used for unknown product fallback)
const deviceNavItemsWithoutRemoveReset = () =>
	ALL_NAV_ITEMS.filter((item) => item.id !== "remove" && item.id !== "reset");

// ── Component ─────────────────────────────────────────────────────────────────
const DeviceSettings = () => {
	const navigate = useNavigate();
	const location = useLocation();
	const dispatch = useDispatch();
	const userState = useSelector((state) => state.user_state);
	const breakPoint = useBreakpoint();
	const isDesktop = breakPoint >= 1024;
	const isMobile = breakPoint < 768;

	const [showSettingsList, setShowSettingsList] = useState(true);

	// ── Device identity ───────────────────────────────────────────────────────
	const [serial_no, setSerial_no] = useState(location.state?.serial_no || null);
	const [device_Id, setDevice_Id] = useState(null);
	const [deviceIndex, setDeviceIndex] = useState(-1);
	const [isLoading, setIsLoading] = useState(!location.state?.serial_no);
	const [activeTab, setActiveTab] = useState(() => {
		// Initial tab = first allowed id that is not remove/reset.
		// Uses the original PRODUCT_NAV_MAP so first render matches pre-change behaviour.
		const pid = location.state?.product_id;
		const allowed =
			PRODUCT_NAV_MAP[pid] ?? deviceNavItemsWithoutRemoveReset().map((item) => item.id);
		return allowed[0] ?? "highVoltage";
	});
	const [loading, setLoading] = useState(false);
	const [, setTransaction_info] = useState(null);
	const { theme } = useTheme();

	const [showRemoveModal, setShowRemoveModal] = useState(false);
	const [showFactoryResetModal, setShowFactoryResetModal] = useState(false);

	const access = location.state?.access ?? null;
	const hasFullAccess = access === null || access === "1";

	// ── Redux ─────────────────────────────────────────────────────────────────
	const settingsDetails = useSelector((state) => state.settings_state.settings_data[serial_no]);

	const connectivity = useSelector(
		(state) => state.deviceStatus_state?.connection?.[serial_no]?.connection,
	);
	// let energyId = 0;
	const firmwareVersion = useSelector((state) => {
		const allDevices = state.settings_state?.settings_data;
		const allDeviceList = getAllDeviceList();
		const device = allDeviceList?.find((d) => d.serial_no?.trim() === serial_no?.trim());
		return device?.cur_firm_vrs || "";
	});

	const panelInfo = useSelector((s) => s.deviceDetails_state?.panel_info?.[serial_no]);

	const energyId = panelInfo?.switches?.map((item) => Number(item?.enrg_id));

	const product_id = location.state?.product_id;
	// const product_id = 5;

	const hasEnergySwitch =
		Array.isArray(panelInfo?.switches) &&
		panelInfo.switches.some((sw) => {
			const id = sw?.enrg_id;
			return (
				id != null && id != undefined && id != 0 && id != "0" && id != "" && id != "undefined"
			);
		});

	// ── Derived nav list (recomputed whenever product or energy state changes) ─
	const filteredNavIds = useMemo(
		() => getFilteredNavIds(product_id, hasEnergySwitch),
		[product_id, hasEnergySwitch],
	);

	const filteredNavItems = useMemo(
		() => ALL_NAV_ITEMS.filter((item) => filteredNavIds.includes(item.id)),
		[filteredNavIds],
	);

	// If the currently active tab gets hidden (e.g. energy switch disappears),
	// fall back to the first visible non-action tab.
	useEffect(() => {
		if (!filteredNavIds.includes(activeTab)) {
			const firstId = filteredNavIds.find((id) => id !== "remove" && id !== "reset");
			if (firstId) setActiveTab(firstId);
		}
	}, [filteredNavIds, activeTab]);

	useEffect(() => {
		appEventEmitter.on("removeDevice_redirection", removeDeviceFunction);
		appEventEmitter.on("factoryresetsuccess", factoryresetFunction);
		return () => {
			appEventEmitter.off("removeDevice_redirection", removeDeviceFunction);
			appEventEmitter.off("factoryresetsuccess", factoryresetFunction);
		};
	}, []);

	const handleDeleteDevice = async (data1, factoryreset = false) => {
		try {
			const payload = {
				method: "post",
				url: factoryreset ? "v3/devices/factory-reset" : `v3/devices/remove-device`,
				data: data1,
			};
			const response = await apiService(payload);

			if (response) {
				if (response?.data.status === "success") {
					navigate(ROUTE_PATHS.DEVICES);
				} else if (response.status_code === 1001) {
					// serialNumberUnauthorisedByServer
				}
			} else {
				// api_buffer_storage
			}

			!factoryreset && toastShow("Your device removed Successfully!", "success");
		} catch (error) {
			console.error("error", error);
		}
	};

	const removeDeviceFunction = async (data) => {
		console.log("removeDeviceFunction called with data:1111", data);
		const payloadData = {
			serial_no: String(data.serial_no),
			location_id: getLocation_Id(),
		};
		console.log("payload", payloadData);
		handleDeleteDevice(payloadData);
		setLoading(false);
		console.log("removeDevice_redirection event received with data:", data);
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
			let allData = {};
			if (encryptedData) {
				try {
					const bytes = CryptoJS.AES.decrypt(
						decodeURIComponent(encryptedData),
						DEVICEID_SECRET_KEY,
					);

					const decrypted = bytes.toString(CryptoJS.enc.Utf8);
					const data = JSON.parse(decrypted);
					const deviceData = await getDeviceDataAPI(data?.serial_no);
					if (deviceData) {
						allData = deviceData;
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
									...(ele?.hvac_mode_sts !== undefined ? { hvac_mode_sts: ele?.hvac_mode_sts } : {}),
									...(ele?.button_lock_sts !== undefined ? { lock_on: ele?.button_lock_sts } : {}),
									...(ele?.setpoint_sts !== undefined ? { setpoint_sts: ele?.setpoint_sts } : {}),
									...(ele?.low_temp_protect_sts !== undefined
										? { low_temp_protect_sts: ele?.low_temp_protect_sts }
										: {}),
									...(ele?.low_temp_protect_setpoint_sts !== undefined
										? { low_temp_protect_setpoint_sts: ele?.low_temp_protect_setpoint_sts }
										: {}),
									...(ele?.cooling_valve_sts !== undefined
										? { cooling_valve_sts: ele?.cooling_valve_sts }
										: {}),
									...(ele?.eco_mode_sts !== undefined ? { eco_mode_sts: ele?.eco_mode_sts } : {}),
									...(ele?.sleep_mode_sts !== undefined ? { sleep_mode_sts: ele?.sleep_mode_sts } : {}),
									...(ele?.fan_post_run_sts !== undefined
										? { fan_post_run_sts: ele?.fan_post_run_sts }
										: {}),
									...(ele?.auto_fan_sts !== undefined ? { auto_fan_sts: ele?.auto_fan_sts } : {}),
									...(ele?.display_temp_sel_sts !== undefined
										? { display_temp_sel_sts: ele?.display_temp_sel_sts }
										: {}),
								};
							});
							settingsList[deviceData.serial_no] = settings_Switches; // preserved as-is from original

							panelInfoList[deviceData.serial_no] = {
								name: deviceData?.name,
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
			}

			// fallback
			if (serial_no) {
				const allDeviceList = getAllDeviceList();
				const idx = allDeviceList?.findIndex((d) => d.serial_no?.trim() === serial_no?.trim());
				if (idx === -1 || allDeviceList == null) {
					setAllDevicesList([allData]);
				}
				const selected = allDeviceList?.[idx];

				if (selected) {
					setDevice_Id(selected.device_Id);
					setDeviceIndex(idx);
				}
			}
			await socketio_room_Join([serial_no]);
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
				},
				{},
				userState?.user_id,
			);
			console.log("Removing device:", serial_no);
			setShowRemoveModal(false);
		} catch (err) {
			setLoading(false);
			console.error("Remove failed", err);
		}
	};

	const callback = () => {
		console.log("Factory reset callback executed");
		setShowFactoryResetModal(false);
		setFactoryParams({});
		// setTransaction_info({});
	};
	const handleFactoryReset = async () => {
		try {
			setLoading(true);

			console.log(serial_no, connectivity, "handleFactoryReset");
			await sendFactoryResetData(serial_no, connectivity, callback);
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
		<div {...elementProps("DeviceSettings_Container")} className="flex flex-col h-full">
			{loading && (
				<div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center">
					<Spinner size={40} />
				</div>
			)}
			{(!isMobile || showSettingsList) && (
				<div className="flex items-center gap-3">
					<button
						onClick={() => navigate(-1)}
						className="flex rounded-full border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors justify-center items-center h-8 w-8 shrink-0 hover:opacity-70"
						style={{
							backgroundColor: theme.colors.card1,
						}}
					>
						<ArrowIcon color={theme.colors.textPrimary} height={12} />
					</button>

					<h1
						style={{
							fontSize: "20px",
							fontWeight: 600,
							color: theme.colors.textPrimary,
						}}
					>
						Device Settings
					</h1>
				</div>
			)}

			<div className="flex flex-col md:flex-row flex-1 min-h-0 overflow-hidden">
				{isMobile ? (
					showSettingsList ? (
						<SettingsSidebar
							items={filteredNavItems}
							activeItem={activeTab}
							onSelect={(id) => {
								if (id === "remove") {
									setShowRemoveModal(true);
									return;
								}

								if (id === "reset") {
									setShowFactoryResetModal(true);
									return;
								}

								setActiveTab(id);
								setShowSettingsList(false);
							}}
						/>
					) : (
						<div className="flex-1 overflow-y-auto ">
							<div className="flex items-center gap-3 mb-4">
								<button
									{...elementProps("DeviceSettings_Button")}
									onClick={() => setShowSettingsList(true)}
									className="flex justify-center items-center h-8 w-8 rounded-full border border-[rgba(216,210,202,0.6)] cursor-pointer hover:bg-[rgba(201,163,95,0.08)] transition-colors"
									style={{
										backgroundColor: theme.colors.card1,
									}}
								>
									<ArrowIcon height={12} />
								</button>
								<h2
									style={{
										fontSize: "20px",
										fontWeight: 600,
										color: theme.colors.textPrimary,
										margin: 0,
									}}
								>
									{filteredNavItems.find((item) => item.id === activeTab)?.label}
								</h2>
							</div>

							{renderPanel()}
						</div>
					)
				) : (
					<>
						<div className="flex-shrink-0">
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

						{/* Panel */}
						<div className="flex-1 pt-3 md:pt-4 overflow-y-auto px-3 md:pl-6 md:pr-0">
							{!hasFullAccess && (
								<div className="mb-4 flex items-start sm:items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 text-xs sm:text-sm">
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
					</>
				)}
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
