import { useState, useEffect, useRef, useCallback, useMemo, useLayoutEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import CryptoJS from "crypto-js";
import {
	useTheme,
	appEventEmitter,
	getDeviceTimeZone,
	refreshAnalytics,
	displayValue,
	getCurrentEpoch,
	getDayStartEpoch,
	getSwitchDurationAPI,
	getUserBasedPayload,
	setAnalyticsCard,
	updatePanelInfo,
	apiService,
	setDimmerLevel,
	setONPanel,
	toastError,
	getDeviceDataAPI,
	setPanelInfo,
	setSwitchesDetails_Temp,
	isSpecificScheduleRunning,
	BASEURL,
	get_existing_all_index,
	get_new_index,
	setAlram,
	calculateEndTimeFromDuration,
	convertToTimezone,
	getDateInTimezone,
	storage,
	saveConsole,
	setlastSchedule_Synced,
	getlastSchedule_Synced,
	createNotify,
	toastSuccess,
	setAllDevicesList,
	ENERGY,
	updateDeviceSettings,
	updateMultipleDeviceSettings,
	hasEmoji,
	toastShow,
	RemoteControlSvg,
	ArrowIcon,
	ir_command_control,
	IR_CMD,
	DESCRIPTION_MAP,
	removePendingSetting,
	toastWarning,
	queryTemperature,
	elementProps,
	getMenuConfig,
	DialogService,
	socketio_room_Join,
	queryMetricsData,
	setDimmerUpdateFromMe,
	SET_TEMP_RANGE,
	thermoStatSettings,
	setSettingsInfo,
	SETTINGS_KEY,
	updateThermoSettings,
	auto_OnOff_Temperature,
	isScheduleRunningNow,
	disableCurrentRunningSchedule,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import {
	CONSOLE_MODE,
	DEFAULT_LIGHT_DIMMER,
	FAN_CONTROL,
	INSTANT_DIMMER_FLAG,
	LIGHT_DIMMER,
	LOG_TYPE,
	MODULE_NUMBER,
	THERMOSTAT,
} from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import Switchmenu from "../../components/common/switch_settings/Switchmenu";
import { motion } from "framer-motion";

// ── Settings screens ──────────────────────────────────────────────────────────
import SwitchEdit from "./settings/SwitchEdit";
import TimerSettings from "./settings/TimerSettings";
import SwitchLock from "./settings/SwitchLock";
import SimManagement from "./settings/Simmanagement";
import TemperatureSettings from "./settings/Temperaturesettings";
import EnergyMonitoring from "./settings/Energymonitoring";
import {
	DEVICEID_SECRET_KEY,
	energy_id_Param,
	threePhase_energy_id_Param,
} from "../../constant";
import { AnimatePresence } from "framer-motion";
import {
	ChevronDown,
	ChevronLeft,
	ChevronRight,
	ChevronUp,
	EllipsisVertical,
	Home,
	Pause,
	Play,
	Power,
	Undo2,
	Volume2,
	VolumeX,
	X,
} from "lucide-react";
import SchedulePopUpComponent from "../../components/switchInfo/SchedulePopupComponent";
import MetricsDisplay from "../../components/switchInfo/MetricsDisplay";
import DeviceDetailCard from "./DeviceDetailCard";
import ScheduleRow from "./ScheduleRow";
import SmartScheduleSection from "./ScheduleList";
import { FONT } from "../../config/fontConfig";
import DimmerSlider from "./DimmerSlider";
import ScreenHeader from "../../components/common/ScreenHeader";
import { ROUTE_PATHS } from "../../routes/routePaths";
import SwitchInfoSkeleton from "../../components/skeleton/switchInfoModule/SwitchInfoSkeleton";
import ThermostatModes from "./ThermostatModes";
import CoolingValve from "./settings/CoolingValve";
import TemperatureSetting from "./settings/TemperatureSetting";
import LowTemperature from "./settings/LowTempLimit";
import EcoMode from "./settings/EcoMode";
import SleepMode from "./settings/SleepMode";
import MotionSensorCard from "../../components/switchInfo/motionSensorCard";
import MultiSensorCard from "../../components/switchInfo/multiSensorCard";
import SetTemperatureModal from "../../components/switchInfo/SetTemperatureModal";
import FloatInfoComp from "../../components/switchInfo/FloatInfoComp";
import DisplayTemp from "./settings/DisplayTemp";
import ButtonLock from "./settings/ButtonLock";

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = "ScheduleConfig";

function getScheduleConfig() {
	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
	} catch {
		return {};
	}
}
function setScheduleConfig(config) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
	} catch {}
}

export function decryptRouteId(id) {
	try {
		const bytes = CryptoJS.AES.decrypt(decodeURIComponent(id), DEVICEID_SECRET_KEY);
		return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
	} catch {
		return {};
	}
}

const SETTINGS_SCREEN_MAP = {
	Edit: SwitchEdit,
	Timer: TimerSettings,
	"Lock Mode": SwitchLock,
	"Sim Management": SimManagement,
	"Temperature Settings": TemperatureSettings,
	"Energy Monitoring": EnergyMonitoring,
	"Cooling Valve": CoolingValve,
	"Low Temperature Setting": LowTemperature,
	"Eco Mode": EcoMode,
	"Sleep Mode": SleepMode,
	"Display Temperature": DisplayTemp,
	"Button Lock": ButtonLock,
};

function getSwitchVariant(sw) {
	const t = sw?.switch_type;
	if (t === FAN_CONTROL) return "fan";
	if (t === LIGHT_DIMMER) return "dimmer";
	return "switch";
}

const SidebarHeader = ({ title, theme, onBack, backIcon: BackIcon }) => {
	const headerTitle = title === "Edit" ? "Edit Switch" : title;
	const Icon = DESCRIPTION_MAP[title]?.Icon;
	const iconColorMap = {
		"Low Temperature Setting": theme.colors.darkBlueShade,
		"Sleep Mode": theme.colors.purple,
		"Cooling Valve": theme.colors.darkBlue,
		"Eco Mode": theme.colors.green,
		"Button Lock": theme.colors.red,
		"Display Temperature": theme.colors.darkBlueShade,
	};

	const IconColor = iconColorMap[title] ?? theme.colors.primaryBrand;
	return (
		<div
			style={{ borderBottomWidth: 0.5, borderColor: theme.colors.divider1 }}
			className="flex items-start justify-between mb-1 border-b py-4"
		>
			<div className="flex flex-row gap-1.5 items-start justify-center">
				{Icon && <Icon height={22} width={22} size={22} color={IconColor} />}
				<div className="p-0 m-0">
					<h1
						className="font-bold m-0 mb-2 leading-none"
						style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
					>
						{headerTitle}
					</h1>
					<p
						style={{ color: theme.colors.textSecondary }}
						className="text-sm text-muted-foreground"
					>
						{DESCRIPTION_MAP[title]?.title || "Manage your switch settings"}
					</p>
				</div>
				<div className=""></div>
			</div>
			<button
				{...elementProps("SwitchesInfo_Back_Button")}
				className="p-1 rounded-md hover:bg-stone-200 transition-colors cursor-pointer"
				onClick={onBack}
			>
				{BackIcon ? <BackIcon size={18} color={theme.colors.textPrimary} /> : null}
			</button>
		</div>
	);
};

export default function SwitchInfoScreen() {
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const colors = theme.colors;

	const location = useLocation();
	const queryParams = new URLSearchParams(location.search);
	const encryptedData = queryParams.get("id");

	const routeParams = useMemo(
		() => (encryptedData ? decryptRouteId(encryptedData) : {}),
		[encryptedData],
	);
	const isFirstMount = useRef(true);

	const { serial_no, switchId: switch_id, deviceItem, deviceInstallation } = routeParams;

	const panelInfo = useSelector((s) => s.deviceDetails_state?.panel_info?.[serial_no]);
	const loading_status = useSelector(
		(s) => s.deviceStatus_state?.deviceLoader?.[serial_no]?.[switch_id],
	);
	const onOffStatus = useSelector(
		(s) => s.deviceStatus_state?.onOffState?.[serial_no]?.[switch_id],
	);
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data?.[serial_no]);
	const switchSetting = settingsDetails?.[switch_id || 1] || {};
	const connectivity = useSelector(
		(s) => s.deviceStatus_state?.connection?.[serial_no]?.connection || false,
	);
	const devRole = useSelector((s) => s.deviceDetails_state?.deviceRole?.[serial_no]);
	const appid = useSelector((s) => s.auth_state?.appid);

	const energySavingMode = settingsDetails?.energy_config_mode ?? false;
	const autoOnoffEnable = settingsDetails?.auto_onoff_enable ?? false;
	const currentSwitch = panelInfo?.switches?.find((sw) => sw.switch_id === String(switch_id));

	// ── Local state ───────────────────────────────────────────────────────────
	const [selectedSwitch, setSelectedSwitch] = useState(null);
	const [deviceData, setDeviceData] = useState();
	const productId = deviceData?.product_id;

	const [pageLoading, setPageLoading] = useState(true);
	const [localLevel, setLocalLevel] = useState(
		productId == "9"
			? (switchSetting?.fan_post_run_sts ?? 0)
			: (switchSetting?.current_level ?? DEFAULT_LIGHT_DIMMER),
	);
	const device_Id = deviceItem?.device_id || deviceInstallation?.device_id || 0;
	const [appLockOn, setAppLockOn] = useState(false);
	const [energyConsumed, setEnergyConsumed] = useState("");
	const [isProcessing, setIsProcessing] = useState(true);
	const [setTempModalVisible, setSetTempModalVisible] = useState(false);

	// ── Schedule state ────────────────────────────────────────────────────────
	const [scheduledata, setScheduledata] = useState([]);
	const [schedulePopUp, setSchedulePopUp] = useState(false);
	const [scheduleEditData, setScheduleEditData] = useState({});
	const [editIndex, setEditIndex] = useState(null);
	const [onCreate, setOnCreate] = useState(false);
	const [scheduleType, setScheduleType] = useState("");
	const [tab, setTab] = useState("yours");
	const [syncDevice, setSyncDevice] = useState(false);

	const [ScrollAutoHours, setScrollAutoHours] = useState();
	const [ScrollAutoMinutes, setScrollAutoMinutes] = useState();
	const [ScrollAutoAMPM, setScrollAutoAMPM] = useState();
	const [endHours, setEndhours] = useState("");
	const [endMinutes, setEndMinutes] = useState("");
	const [endAMPM, setEndAMPM] = useState("");
	const [activeMode, setActiveMode] = useState("cool");

	const [showMenu, setShowMenu] = useState(false);
	const [filterList, setFilterList] = useState([]);
	const [activeSettings, setActiveSettings] = useState(null);
	const [isRemoteOpen, setIsRemoteOpen] = useState(false);
	const [isMuted, setIsMuted] = useState(false);
	const [isPlaying, setIsPlaying] = useState(false);
	const pendingSettings = useSelector((state) => state.ui_state.pendingSetting);

	const isThermostat = deviceData?.product_id == "9" || deviceItem?.product_id == "9";
	const refreshTimerRef = useRef(null);
	const max_alaram =
		deviceData?.max_alaram_supported > 0 ? deviceData.max_alaram_supported : 16;
	const userid = appid || deviceData?.app_id || 0;

	const isValidSwitchType = [LIGHT_DIMMER, FAN_CONTROL, THERMOSTAT].includes(
		currentSwitch?.switch_type,
	);
	const isValidRole =
		[1, 2].includes(Number(deviceItem?.dev_role)) || deviceItem?.dev_role == null;
	// Thermostat keeps its own 5-step slider active regardless of on/off state;
	// other products follow their actual on/off status.
	const controlsActive = isThermostat || onOffStatus;
	const isLoading = loading_status || false;

	const sliderConnectivity =
		connectivity && !isLoading && controlsActive && isValidSwitchType && isValidRole;
	const switch_index = panelInfo?.switches?.findIndex(
		(i) => i.switch_id === selectedSwitch?.switch_id,
	);
	const energy_id = panelInfo?.switches?.[switch_index]?.enrg_id;
	const autoOnoffEnableLive = settingsDetails?.auto_onoff_enable;

	const hasValidEnergyId =
		energy_id != null &&
		energy_id != undefined &&
		energy_id != 0 &&
		energy_id != "0" &&
		energy_id != "" &&
		energy_id != "undefined";
	// ── Derived flags ─────────────────────────────────────────────────────────
	const variant = getSwitchVariant(selectedSwitch);
	const isFan = variant === "fan";
	const isDimmer = variant === "dimmer";
	const canControl = devRole == null || devRole === 1 || devRole === 2;
	const isIRSwitch = selectedSwitch?.sense_type?.[0] == 3;

	// ── Sync localLevel from redux ────────────────────────────────────────────
	useEffect(() => {
		const newValue =
			productId == "9" ? (switchSetting?.fan_post_run_sts ?? 0) : selectedSwitch?.current_level;
		setLocalLevel((prev) => (prev !== newValue ? newValue : prev));
	}, [settingsDetails, switch_id]);

	// ── Lock body scroll when a settings drawer is open ───────────────────────
	useEffect(() => {
		if (!activeSettings) return undefined;
		const { body, documentElement } = document;
		const prevBodyOverflow = body.style.overflow;
		const prevBodyPaddingRight = body.style.paddingRight;
		const prevHtmlOverflow = documentElement.style.overflow;
		const scrollBarWidth = window.innerWidth - documentElement.clientWidth;
		body.style.overflow = "hidden";
		documentElement.style.overflow = "hidden";
		if (scrollBarWidth > 0) body.style.paddingRight = `${scrollBarWidth}px`;
		return () => {
			body.style.overflow = prevBodyOverflow;
			body.style.paddingRight = prevBodyPaddingRight;
			documentElement.style.overflow = prevHtmlOverflow;
		};
	}, [activeSettings]);

	// ── IR Remote ─────────────────────────────────────────────────────────────
	const sendIrCommand = useCallback(
		async (command) => {
			if (!serial_no) return;
			try {
				const { frame, trancact, data } = await ir_command_control({ ir_command: command });
				await sendSocketIOMessage(frame, serial_no, undefined, "", "", 48, trancact, data);
			} catch (error) {
				toastError("Failed to send IR command");
			}
		},
		[serial_no],
	);

	// ── Init ──────────────────────────────────────────────────────────────────
	useEffect(() => {
		if (!serial_no || !switch_id) return;
		const init = async () => {
			setPageLoading(true);
			const data = await getDeviceDataAPI(serial_no);
			if (data) {
				setDeviceData(data);
				let settingsList = {},
					panelInfoList = {},
					dataArray = {};

				[data].forEach((item) => {
					if (item?.switches?.length) {
						dataArray[item.serial_no] = {
							switches: item.switches,
							node_type: item.node_type,
							periodic_on_off: item?.periodic_on_off || false,
							timezone: item?.timezone || "",
							region: item?.region || "",
						};
						let settings_Switches = {
							periodic_on_off: item?.periodic_on_off || false,
							timezone: item?.timezone || "",
							region: item?.region || "",
						};
						item.switches.forEach((ele) => {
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
						settingsList[item.serial_no] = settings_Switches;
						panelInfoList[item.serial_no] = {
							switches: item.switches,
							node_type: item.node_type,
							periodic_on_off: item?.periodic_on_off || false,
						};
					}
				});
				dispatch(updateMultipleDeviceSettings(settingsList));
				setSwitchesDetails_Temp(dataArray);
				dispatch(setPanelInfo(panelInfoList));
				const sw = data.switches?.find((s) => String(s.switch_id) === String(switch_id));
				if (sw) {
					setSelectedSwitch(sw);
					setLocalLevel(
						productId == "9"
							? (sw?.fan_post_run_sts ?? 0)
							: (sw?.current_level ?? DEFAULT_LIGHT_DIMMER),
					);
				}
				setAllDevicesList([data]);
			}
			setPageLoading(false);
			await socketio_room_Join([serial_no]);
		};
		init();
	}, [serial_no, switch_id]);

	useEffect(() => {
		if (!connectivity) return;

		queryMetricsData(energy_id, serial_no, deviceData?.node_type, deviceData?.product_id);
	}, [connectivity, deviceData?.serial_no]);

	useEffect(() => {
		if (currentSwitch) {
			setSelectedSwitch(currentSwitch);
			if (currentSwitch.current_level !== undefined) setLocalLevel(currentSwitch.current_level);
			if (currentSwitch.fan_post_run_sts !== undefined)
				setLocalLevel(currentSwitch.fan_post_run_sts);
		}
	}, [currentSwitch]);

	useEffect(() => {
		if (switchSetting?.app_switch_lock !== undefined)
			setAppLockOn(switchSetting.app_switch_lock);
	}, [switchSetting?.app_switch_lock]);

	// ─────────────────────────────────────────────────────────────────────────
	//  SCHEDULE FUNCTIONS
	// ─────────────────────────────────────────────────────────────────────────

	const fetchData = useCallback(async () => {
		const scheduleconfig = getScheduleConfig();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "4",
			`LOCAL STORAGE SCHEDULE DATA ${JSON.stringify(scheduleconfig)}`,
		);
		if (scheduleconfig && scheduleconfig[serial_no]) {
			let scheduleTemp = scheduleconfig[serial_no];
			let date = new Date();
			const timeZone = getDeviceTimeZone();
			const ZoneDate = getDateInTimezone(date, timeZone?.timezone);
			date = ZoneDate.originalDate;
			scheduleTemp.forEach((element, index) => {
				const time = element.selectedtime;
				let t1 = new Date(time);
				// t1.setSeconds(10);
				t1 = Math.floor(t1.getTime() / 1000 + element.heatingduration * 60);
				if (
					element.repeat === false &&
					t1 < Math.round(date.getTime() / 1000) &&
					element.appid === userid
				) {
					scheduleTemp[index].toggle = false;
					scheduleTemp[index].enable_disable = 0;
					scheduleTemp[index].synced = true;
				}
				if (
					element.repeat === false &&
					t1 < Math.round(date.getTime() / 1000) &&
					element.appid != userid
				) {
					scheduleTemp[index].toggle = false;
					scheduleTemp[index].enable_disable = 0;
				}
			});
			setScheduledata(scheduleTemp);
		}
	}, [serial_no, userid]);

	const Storetime = useCallback(async () => {
		if (scheduledata.length) {
			try {
				let scheduleconfig = getScheduleConfig();
				scheduleconfig = scheduleconfig ? scheduleconfig : {};
				scheduleconfig[serial_no] = scheduledata;
				setScheduleConfig(scheduleconfig);
			} catch (e) {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[6],
					MODULE_NUMBER[12] + "5",
					`ERROR IN SETTING SCHEDULE IN LOCAL STORAGE: ${JSON.stringify(e)}`,
				);
			}
		}
	}, [scheduledata, serial_no]);

	const acksetup = useCallback(
		async (data) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "2",
				`SCHEDULE DEVICE RESPONSE: ${JSON.stringify(data)} ${data?.schedule[0]?.set_response}`,
			);
			if (data.setorquery === 1) {
				if (data?.schedule[0]?.set_response == 1) {
					let scheduleTemp = await storage.getItem("ScheduleConfig");
					scheduleTemp = scheduleTemp[deviceData?.serial_no];
					if (scheduleTemp) {
						scheduleTemp.map((el) => {
							el.synced = true;
						});
						scheduleTemp.forEach((el, i) => {
							if (el.enable_disable == 0 && el.toggle == true) scheduleTemp.splice(i, 1);
						});
						setScheduledata(scheduleTemp);
					}
					setSyncDevice(false);
				} else if (data?.schedule[0]?.set_response == 2) {
					setSyncDevice(false);
					saveConsole(
						LOG_TYPE[1],
						CONSOLE_MODE[6],
						MODULE_NUMBER[12] + "3",
						"ACKNOWLEDGEMENT FOR SCHEDULE SET RESPONSE DUE TO POWER FAILURE",
					);
				} else {
					setSyncDevice(false);
					toastError("Maximum schedule Exists for your Device. If need modify existing schedule.");
				}
			} else if (data.setorquery === 0) {
				let lastSynced = getlastSchedule_Synced();
				if (lastSynced) {
					await storage.setItem("Scheduler_last_synced", lastSynced);
					setlastSchedule_Synced({});
				}
				data.schedule = data.schedule.filter(
					(el) => (el.hh > 0 || el.mm > 0) && el.enable_disable == 1,
				);
				let scheduleTemps = await storage.getItem("ScheduleConfig");
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE[6],
					MODULE_NUMBER[12] + "91",
					`RETRIEVING SCHEDULE DATA FROM THE APPLICATION LOCAL STORAGE ${JSON.stringify(
						scheduleTemps,
					)}`,
				);
				scheduleTemps = scheduleTemps ? scheduleTemps : {};
				let sd =
					scheduleTemps[data.serial_no]?.length > 0 ? scheduleTemps[data.serial_no] : data.schedule;
				sd = sd.filter((el) => el.appid === deviceData?.app_id);
				data.schedule.forEach((el) => {
					if (el?.appid !== deviceData?.app_id) sd.push(el);
				});
				scheduleTemps[data.serial_no] = sd;
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE[6],
					MODULE_NUMBER[12] + "92",
					`BEFORE SAVING THE SCHEDULE DATA TO LOCAL STORAGE ${JSON.stringify(scheduleTemps)}`,
				);
				await storage.setItem("ScheduleConfig", scheduleTemps);
				await fetchData();
			}
		},
		[deviceData, fetchData],
	);

	const setSchedule_device = useCallback(async () => {
		setSyncDevice(true);
		const scheduleTemp = scheduledata ? [...scheduledata] : [];
		const schedules = scheduleTemp.filter((el) => el.appid == userid && el.synced == false);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "8",
			`SCHEDULES TO SEND TO DEVICE ${JSON.stringify(schedules)}`,
		);

		const { frame, data: msgData, trancact } = await setAlram(schedules);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "9",
			`MSG_ID 19 SET_MSG FRAME ${JSON.stringify(frame)} DATA: ${JSON.stringify(
				msgData,
			)} TRANCACT: ${JSON.stringify(trancact)}`,
		);

		sendSocketIOMessage(
			frame,
			serial_no,
			undefined,
			undefined,
			undefined,
			19,
			trancact,
			msgData,
		);
	}, [scheduledata, userid, serial_no]);

	const onDataChange = useCallback(async () => {
		const scheduleTemp = scheduledata ? [...scheduledata] : [];
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "6",
			`SCHEDULE DATA: ${JSON.stringify(scheduleTemp)}`,
		);

		const synced = scheduleTemp.filter((el) => el.synced == false);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "7",
			`UN_SYNCED LENGTH: ${synced.length}`,
		);

		if (synced.length > 0 && connectivity) {
			setSchedule_device();
		} else {
			saveConsole(
				LOG_TYPE[1],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "10",
				`CONNECTIVITY ${connectivity}`,
			);
		}
	}, [scheduledata, connectivity, setSchedule_device]);

	useEffect(() => {
		if (isFirstMount.current) {
			isFirstMount.current = false;
			return;
		}
		Storetime();
		onDataChange();
	}, [scheduledata]);

	useEffect(() => {
		const run = async () => {
			if (!productId || !connectivity) return;
			fetchData();
			if (productId == "6" || productId == "1") {
				const { frame, trancact } = await queryTemperature();
				sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 47, trancact);
			}
		};
		run();
	}, [deviceData?.product_id, serial_no, connectivity]);

	useEffect(() => {
		let is_mount = true;
		if (syncDevice) {
			setTimeout(() => {
				if (is_mount) setSyncDevice(false);
			}, 5000);
		}
		return () => {
			is_mount = false;
		};
	}, [syncDevice]);

	useEffect(() => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "1",
			"ENTERING SWITCHINFO SCREEN...",
		);
		appEventEmitter.on("Schedule_data_setup", acksetup);
		appEventEmitter.on("device_schedule_updated", fetchData);
		appEventEmitter.on("currentDeviceStatus", createNotify);
		return () => {
			appEventEmitter.off("Schedule_data_setup", acksetup);
			appEventEmitter.off("device_schedule_updated", fetchData);
			appEventEmitter.off("currentDeviceStatus", createNotify);
		};
	}, [acksetup, fetchData]);

	useEffect(() => {
		if (serial_no && userid) fetchData();
	}, [serial_no, userid, fetchData]);

	// ── Analytics ─────────────────────────────────────────────────────────────
	const getSwitchDuration = useCallback(
		async (device_id, sw_id) => {
			if (!sw_id || !serial_no) return;
			const now = getCurrentEpoch();
			const dayStart = getDayStartEpoch(now, deviceInstallation?.timezone);
			const payload = {
				device_id,
				switchId: Number(sw_id),
				node_type: "1",
				end_epoch: Math.floor(now / 1000),
				start_epoch:
					deviceInstallation?.installationEpoch > dayStart
						? Math.floor(deviceInstallation.installationEpoch / 1000)
						: Math.floor(dayStart / 1000),
				timezone: deviceInstallation?.timezone,
			};
			const res = await getSwitchDurationAPI(payload, deviceData);
			if (res) setEnergyConsumed(displayValue(res?.duration));
			setIsProcessing(false);
		},
		[switch_id, serial_no, deviceData, deviceInstallation],
	);

	const scheduleRefresh = useCallback(() => {
		clearTimeout(refreshTimerRef.current);
		refreshTimerRef.current = setTimeout(() => {
			if (deviceItem?.device_Id) getSwitchDuration(deviceItem?.device_Id, switch_id);
		}, 5000);
	}, [getSwitchDuration, deviceData, switch_id]);

	const dimmerControlUpdate = useCallback(
		async (data) => {
			await apiService({
				url: "users/dimmer_controller_update",
				data: {
					device_id: deviceData?.device_Id,
					switch_id: data?.rly_id,
					is_dimmer_supported: selectedSwitch?.is_dimmer_supported,
					current_level: data?.current_level,
				},
			});
		},
		[deviceData, selectedSwitch],
	);

	useLayoutEffect(() => {
		setIsProcessing(true);
		refreshAnalytics(getUserBasedPayload());
		appEventEmitter.on("refresh_analytics_update_status", scheduleRefresh);
		// appEventEmitter.on("dimmer_control_update", dimmerControlUpdate);
		return () => {
			appEventEmitter.off("refresh_analytics_update_status", scheduleRefresh);
			// appEventEmitter.off("dimmer_control_update", dimmerControlUpdate);
			clearTimeout(refreshTimerRef.current);
		};
	}, []);

	// ── ON/OFF ────────────────────────────────────────────────────────────────
	const handleOnOff = useCallback(async () => {
		if (appLockOn) {
			toastError("App switch is locked.");
			return;
		}
		if (!connectivity) {
			toastError("Device not connected, please try again.");
			return;
		}
		if (isLoading) return;
		if (devRole === 3) {
			toastError("You don't have permission.");
			return;
		}
		// setONPanel(switch_id, !onOffStatus, deviceData);

		const toggleValue = !onOffStatus;
		const turningOff = toggleValue === false;

		const doToggle = (val) => setONPanel(switch_id, val, deviceData);
		if (autoOnoffEnable) {
			DialogService.show({
				model: 3,
				title: "Temperature Based ON/OFF",
				desc:
					"Temperature-based Auto ON/OFF is currently enabled. Turning the switch manually will disable it. Do you want to continue?",
				but1Text: "No",
				but2Text: "Yes",
				but1Func: () => {},
				but2Func: async () => {
					const data = {
						high_temp_thrs: Number(settingsDetails?.high_temp_thrs),
						auto_onoff_enable: false,
						sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff,
						low_temp_thrs: Number(settingsDetails?.low_temp_thrs),
						setorquery: 1,
					};
					const { frame } = await auto_OnOff_Temperature(data);
					sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, "48");
					doToggle(toggleValue);
				},
			});
			return;
		}

		// Schedule: check live at press time, popup only when turning OFF
		if (turningOff) {
			const isRunning = await isScheduleRunningNow(serial_no);
			if (isRunning) {
				DialogService.show({
					model: 3,
					title: "Schedule In Progress",
					desc: "A schedule is currently active. Turning off the device will disable it.",
					but1Text: "Cancel",
					but2Text: "Turn Off",
					but1Func: () => {},
					but2Func: async () => {
						const frame = await disableCurrentRunningSchedule(serial_no);
						if (frame) sendSocketIOMessage(frame, serial_no);
						doToggle(false);
					},
				});
				return;
			}
		}

		doToggle(toggleValue);
	}, [
		appLockOn,
		connectivity,
		isLoading,
		devRole,
		onOffStatus,
		switch_id,
		deviceData,
		autoOnoffEnable,
		settingsDetails,
		serial_no,
	]);

	// ── Slider ────────────────────────────────────────────────────────────────
	const onSliderChange = useCallback(
		async (value) => {
			setLocalLevel(value);
			if (!INSTANT_DIMMER_FLAG) return;
			const data = {
				rly_id: currentSwitch?.switch_id,
				current_level: value,
				app_id: appid,
				percent_type: selectedSwitch?.switch_type === LIGHT_DIMMER ? 0 : 1,
			};
			if (productId != "9") {
				setDimmerUpdateFromMe(true);
				setDimmerLevel(data).then(({ frame, trancact }) => {
					sendSocketIOMessage(
						frame,
						serial_no,
						undefined,
						undefined,
						undefined,
						80,
						trancact,
						data,
					);
				});
			} else {
				const frameData = {
					fan_speed: value,
					paramId: 1,
					setorquery: 1,
				};
				const { frame, trancact } = await thermoStatSettings(frameData);
				sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
			}
		},
		[currentSwitch, appid, selectedSwitch, serial_no],
	);

	const onSliderCommit = useCallback(
		async (value) => {
			try {
				const relayId = selectedSwitch?.switch_id;

				if (INSTANT_DIMMER_FLAG) {
					if (productId != "9") {
						const data = {
							rly_id: relayId,
							current_level: value,
							app_id: appid,
							percent_type: selectedSwitch?.switch_type === LIGHT_DIMMER ? 0 : 1,
						};
						setDimmerUpdateFromMe(true);
						const { frame, trancact } = await setDimmerLevel(data);
						sendSocketIOMessage(
							frame,
							serial_no,
							undefined,
							undefined,
							undefined,
							80,
							trancact,
							data,
						);
					} else {
						const frameData = {
							fan_speed: value,
							paramId: 1,
							setorquery: 1,
						};
						const { frame, trancact } = await thermoStatSettings(frameData);
						sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 84, trancact);
					}

					if (productId != "9") {
						dispatch(
							updateDeviceSettings({
								serial_no: serial_no,
								relayId: relayId,
								settings: { current_level: value },
							}),
						);

						dimmerControlUpdate({ rly_id: selectedSwitch?.switch_id, current_level: value });
					} else {
						setSettingsInfo({
							deviceId: deviceItem?.device_Id,
							paramId: 1,
							key: SETTINGS_KEY.FAN_SPEED,
							value: value,
						});

						const payload = {
							device_id: deviceItem?.device_Id,
							setting_key: SETTINGS_KEY.FAN_SPEED,
							switch_id: 1,
							setting_value: value,
						};
						await updateThermoSettings(payload);

						dispatch(
							updateDeviceSettings({
								serial_no: serial_no,
								relayId: relayId,
								settings: { fan_post_run_sts: value },
							}),
						);
					}
				}
			} catch (e) {
				console.error("Error in dimmer value update", {
					message: e?.message,
					stack: e?.stack,
					name: e?.name,
				});
			}
		},
		[selectedSwitch, appid, serial_no, dimmerControlUpdate, productId, deviceItem],
	);
	// ── Schedule helpers ──────────────────────────────────────────────────────
	const applyTimeToUI = useCallback((hour24, minute, duration) => {
		let hour12, meridiem;
		if (hour24 === 0) {
			hour12 = 12;
			meridiem = "AM";
		} else if (hour24 === 12) {
			hour12 = 12;
			meridiem = "PM";
		} else if (hour24 > 12) {
			hour12 = hour24 - 12;
			meridiem = "PM";
		} else {
			hour12 = hour24;
			meridiem = "AM";
		}
		setScrollAutoHours(hour12);
		setScrollAutoMinutes(minute);
		setScrollAutoAMPM(meridiem);
		const endtime = calculateEndTimeFromDuration(
			hour12,
			minute,
			meridiem,
			Math.floor(duration / 60),
			duration % 60,
		);
		setEndhours(endtime.endHour);
		setEndMinutes(endtime.endMinute);
		setEndAMPM(endtime.endMeridiem);
	}, []);

	const scheduleEdit = useCallback(
		(scheduleTemp, useTimezone = false) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "13",
				`SCHEDULE DATA IN scheduleEdit ${JSON.stringify(scheduleTemp)}`,
			);
			let hour, minute;
			if (useTimezone) {
				const timeZone = getDeviceTimeZone();
				const date = convertToTimezone(scheduleTemp.selectedtime, timeZone.timezone);
				hour = date.hour;
				minute = date.minute;
			} else {
				const date = new Date(scheduleTemp.selectedtime);
				hour = date.getHours();
				minute = date.getMinutes();
			}
			applyTimeToUI(hour, minute, scheduleTemp.heatingduration);
			if (scheduleTemp.appid === userid) {
				setScheduleEditData(scheduleTemp);
				setEditIndex(scheduleTemp.index);
				setSchedulePopUp(true);
			}
			return scheduleTemp;
		},
		[userid, applyTimeToUI],
	);

	const handleMenuAction = (idx) => {
		setShowMenu(false);
		const menuItems = getMenuConfig(deviceData?.product_id ?? deviceItem?.product_id);
		const label = menuItems[idx]?.label;
		if (!label) return;
		setActiveSettings(label);
	};

	const onsaving = useCallback(
		(data, index) => {
			setSchedulePopUp(false);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "43",
				`SCHEDULE TO BE SAVED: ${JSON.stringify(data)} INDEX: ${index} ONCREATE: ${
					index?.id + " " + onCreate
				}`,
			);

			let scheduleTemp = scheduledata ? [...scheduledata] : [];
			if (onCreate) {
				scheduleTemp.push(data);
			} else {
				scheduleTemp.find((ele, indexx) => {
					if (ele.appid == userid && index == ele.index) scheduleTemp[indexx] = data;
				});
			}
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "44",
				`SCHEDULES AFTER SAVED: ${JSON.stringify(scheduleTemp)}`,
			);
			setScheduledata(scheduleTemp);
			if (onCreate) toastSuccess("Schedule Added successfully");
			else toastSuccess("Schedule saved successfully");
		},
		[onCreate, userid, scheduledata],
	);

	const handledelete = useCallback(
		async (ind, id) => {
			setSchedulePopUp(false);
			let scheduleTemp = scheduledata ? [...scheduledata] : [];
			const position = scheduleTemp?.findIndex(
				(ele) => ele.appid == userid && ele.index == ind && ele.id == id,
			);

			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "42",
				`SCHEDULE INDEX: ${ind} SCHEDULE POSITION INDEX: ${position} DATA: ${JSON.stringify(
					scheduleTemp[position],
				)}`,
			);

			if (scheduleTemp[position].enable_disable == 0 && scheduleTemp[position].synced == true) {
				scheduleTemp.splice(position, 1);
			} else {
				scheduleTemp[position].enable_disable = 0;
				scheduleTemp[position].synced = false;
			}
			toastError("This schedule has been deleted");
			setScheduledata(scheduleTemp);
		},
		[userid, scheduledata],
	);

	const toggleSwitch = useCallback(
		(item) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "45",
				`TOGGLE SWITCH SCHEDULE ${item.hh + "" + item.mm}`,
			);

			let scheduleTemp = scheduledata ? [...scheduledata] : [];
			const i = scheduleTemp.findIndex(
				(s) => s.relay_id === item.relay_id && s.index === item.index,
			);
			if (i === -1) return;
			if (scheduleTemp[i].toggle == true) {
				const isRunning = isSpecificScheduleRunning(item);
				if (isRunning && onOffStatus) {
					DialogService.show({
						model: 3,
						title: "Schedule In Progress",
						desc: "A schedule is currently active. Disabling it will turn off the device.",
						but1Text: "Cancel",
						but2Text: "Turn Off",
						but1Func: () => {},
						but2Func: () => {
							handleOnOff();
						},
					});
					return;
				}
				scheduleTemp[i].toggle = false;
				scheduleTemp[i].enable_disable = 0;
				scheduleTemp[i].synced = false;
				setScheduledata([...scheduleTemp]);
				toastError("Switch Disabled");
			} else if (scheduleTemp[i].toggle == false) {
				setOnCreate(false);
				scheduleEdit(scheduleTemp[i], true);
			}
		},
		[scheduledata, onOffStatus, handleOnOff, scheduleEdit],
	);

	const checkAuto_tempONOFF = () => {
		return new Promise((resolve) => {
			if (autoOnoffEnableLive) {
				DialogService.show({
					model: 3,
					title: "Scheduler",
					desc: "Creating a schedule will disable temperature mode. Do you want to continue?",
					but1Text: "No",
					but2Text: "Yes",
					but1Func: () => resolve(false),
					// but2Func: () => resolve(true),
					but2Func: async () => {
						if (connectivity) {
							const data = {
								high_temp_thrs: Number(settingsDetails?.high_temp_thrs),
								// auto_onoff_enable: !allDevices?.auto_onoff_enable,
								auto_onoff_enable: !autoOnoffEnableLive,
								sch_ovr_auto_onoff: settingsDetails?.sch_ovr_auto_onoff || 0,
								low_temp_thrs: Number(settingsDetails?.low_temp_thrs),
								setorquery: 1,
							};

							const { frame } = await auto_OnOff_Temperature(data);
							sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, "48");

							resolve(true);
						} else {
							resolve(false);
						}
					},
				});
			} else {
				resolve(true);
			}
		});
	};

	const SchedulerCreation = useCallback(
		async (typeofSchedule) => {
			const currentDate = new Date();
			const hour = currentDate.getHours();
			const minutes = currentDate.getMinutes();
			const currentday = currentDate.getDay();
			let scheduleTemp = scheduledata ? [...scheduledata] : [];
			let max = scheduleTemp.filter((el) => el.enable_disable == 1);
			let allInd = await get_existing_all_index(scheduleTemp);

			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "11",
				`APP_ID: ${userid} MAX_ALARM: ${max_alaram} ENABLED SCHEDULES LENGTH: ${max.length} ALL_INDEX: ${allInd} ONCREATE: ${onCreate}`,
			);

			if (max.length < max_alaram && userid > 0) {
				const new_index = get_new_index(allInd, max_alaram);
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[6],
					MODULE_NUMBER[12] + "12",
					`NEW INDEX: ${new_index}`,
				);
				console.warn("Current Date:", currentDate);

				const createdSchedule = {
					id: max.length,
					hh: hour,
					mm: minutes,
					index: new_index,
					enable_disable: 1,
					selectedtime: currentDate,
					heatingduration: 0,
					repeat: false,
					weekdays: [currentday],
					appid: userid,
					toggle: true,
					synced: false,
					scheduleType: typeofSchedule,
					endAction: typeofSchedule,
					relay_id: switch_id,
				};
				scheduleEdit(createdSchedule, true);
			} else {
				if (!userid > 0)
					toastError("App ID is not found. Please disconnect and reconnect to your device again.");
				if (max.length >= max_alaram) {
					DialogService.show({
						model: 3,
						title: "Maximum schedule exceeded",
						desc: "Maximum schedule limit reached. Please delete an existing schedule.",
						but2Text: "OK",
					});
				}
			}
		},
		[scheduledata, max_alaram, userid, switch_id, scheduleEdit, onCreate],
	);

	// const normal_Schedule = useCallback(async () => {
	// 	if (productId == "9") {
	// 		return toastWarning("This feature is currently not supported");
	// 	}
	// 	const isProceed = await checkAuto_tempONOFF();
	// 	if (!isProceed) return false;
	// 	if (scheduledata.length >= max_alaram) {
	// 		DialogService.show({
	// 			model: 3,
	// 			title: "Maximum schedule exceeded",
	// 			desc: "Maximum schedule limit reached. Please delete an existing schedule.",
	// 			but2Text: "OK",
	// 		});
	// 		return true;
	// 	}
	// 	setScheduleType("ON");
	// 	setOnCreate(true);
	// 	await SchedulerCreation(0);
	// 	return false;
	// }, [scheduledata, max_alaram, SchedulerCreation, checkAuto_tempONOFF]);

	const normal_Schedule = async () => {
		if (productId == "9") {
			return toastWarning("This feature is currently not supported");
		}
		const isProceed = await checkAuto_tempONOFF();
		if (!isProceed) return true;
		if (scheduledata.length >= max_alaram) {
			DialogService.show({
				model: 3,
				title: "Maximum schedule exceeded",
				desc: "Maximum schedule limit reached. Please delete an existing schedule.",
				but2Text: "OK",
			});
			return true;
		}
		setScheduleType("ON");
		setOnCreate(true);
		await SchedulerCreation(0);
		return false;
	};

	const Otherschedulesclick = useCallback(async () => {
		setTab("others");
	}, [serial_no]);

	const filteredSchedule = useMemo(
		() =>
			scheduledata.filter((item) =>
				tab === "yours"
					? item?.relay_id == switch_id && item?.appid == userid
					: item?.relay_id == switch_id && item?.appid != userid,
			),
		[scheduledata, tab, switch_id, userid],
	);

	const popupDefaults = {
		CurrentHours: ScrollAutoHours,
		currentMinutes: ScrollAutoMinutes,
		currentAMPM: ScrollAutoAMPM,
		endHours,
		endMinutes,
		endAMPM,
	};

	// ── Menu actions ──────────────────────────────────────────────────────────
	const switchInfoSave = async (val) => {
		if (hasEmoji(val.switch_name)) {
			toastShow("Panel name cannot accept emoji", "warning");
			return;
		}
		const res = await apiService({
			url: "v3/devices/update-switch-name",
			method: "patch",
			data: {
				device_id: deviceData?.device_Id || deviceItem?.device_Id,
				switch_id: val.switch_id,
				name: val.switch_name,
				switch_type: val.switch_type,
				switch_image: val.switch_image,
				is_dimmer_supported: val.is_dimmer_supported,
				...(val.is_dimmer_supported ? { current_level: DEFAULT_LIGHT_DIMMER } : {}),
			},
		});
		if (res?.status >= 200 && res?.status <= 299) {
			dispatch(
				updatePanelInfo({
					serial_no,
					data: {
						switches: panelInfo?.switches.map((sw) => (sw.switch_id === val.switch_id ? val : sw)),
					},
				}),
			);
			setSelectedSwitch({ ...val });
			setActiveSettings(null);
		}
	};

	const handleNavigateAnalytics = () => {
		dispatch(
			setAnalyticsCard({
				cardData: ENERGY,
				refreshTimer: 0,
				device_id: deviceData?.device_Id,
				switchId: switch_id,
				device_name: panelInfo?.name,
				switch_name: selectedSwitch?.switch_name,
			}),
		);
		const encrypted = CryptoJS.AES.encrypt(
			JSON.stringify({
				deviceInstallation: deviceInstallation,
			}),
			DEVICEID_SECRET_KEY,
		).toString();
		navigate(`${ROUTE_PATHS.ACTIVE_DURATION}?id=${encodeURIComponent(encrypted)}`);
	};

	const handleRemoteAction = async (action) => {
		const map = {
			POWER_ON: IR_CMD.POWER_ON,
			POWER_OFF: IR_CMD.POWER_OFF,
			UP: IR_CMD.UP,
			DOWN: IR_CMD.DOWN,
			LEFT: IR_CMD.LEFT,
			RIGHT: IR_CMD.RIGHT,
			OK: IR_CMD.OK,
			HOME: IR_CMD.HOME,
			BACK: IR_CMD.BACK,
		};
		if (map[action]) return sendIrCommand(map[action]);
		if (action === "MUTE") {
			setIsMuted(true);
			return sendIrCommand(IR_CMD.MUTE);
		}
		if (action === "UNMUTE") {
			setIsMuted(false);
			return sendIrCommand(IR_CMD.UNMUTE);
		}
		if (action === "PLAY") {
			setIsPlaying(true);
			return sendIrCommand(IR_CMD.PLAY);
		}
		if (action === "PAUSE") {
			setIsPlaying(false);
			return sendIrCommand(IR_CMD.PAUSE);
		}
	};

	if (pageLoading) return <SwitchInfoSkeleton />;

	const switchImageUrl = selectedSwitch?.switch_image
		? `${BASEURL}devices/download-switch-image?file_name=${selectedSwitch.switch_image}`
		: null;

	const scheduleProps = {
		tab,
		setTab,
		Otherschedulesclick,
		syncDevice,
		BRAND: theme.colors.primaryBrand,
		filteredSchedule,
		userid,
		setOnCreate,
		scheduleEdit,
		setScheduleType,
		toggleSwitch,
		toastError,
		canControl,
		normal_Schedule,
		ScheduleRow,
		theme,
	};

	// ── SliderComponent ───────────────────────────────────────────────────────
	// title auto-derived from switch type; theme + primaryColor passed so the
	// card surface matches every other card on the page.
	const sliderTitle = isDimmer ? "Brightness" : isThermostat ? "Fan Speed" : "Fan Speed";

	const SliderComponent =
		selectedSwitch?.is_dimmer_supported == "1" ||
		selectedSwitch?.is_dimmer_supported == true ||
		isThermostat ? (
			<DimmerSlider
				// ── card ────────────────────────────────────────────────────
				title={sliderTitle}
				theme={theme}
				primaryColor={theme.colors.primaryBrand}
				// ── slider ──────────────────────────────────────────────────
				initialValue={localLevel}
				onValueChange={onSliderChange}
				onValueChangeComplete={onSliderCommit}
				label={isDimmer ? "Brightness" : "Speed"}
				connectivity={sliderConnectivity}
				dimmerData={selectedSwitch?.fan_speed_options}
				conrtolType={selectedSwitch?.switch_type}
			/>
		) : null;

	// ─────────────────────────────────────────────────────────────────────────
	//  RENDER
	// ─────────────────────────────────────────────────────────────────────────
	return (
		<div
			{...elementProps("SwitchesInfo_Container")}
			className="h-full w-full overflow-hidden flex flex-col"
		>
			{/* ── IR Remote overlay ─────────────────────────────────────────── */}
			<AnimatePresence>
				{isRemoteOpen && isIRSwitch && (
					<>
						<motion.div
							key="remote-backdrop"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							transition={{ duration: 0.2 }}
							className="fixed inset-0 z-40"
							style={{ background: "rgba(17,18,20,0.6)" }}
							onClick={() => setIsRemoteOpen(false)}
						/>
						<motion.aside
							key="remote-panel"
							initial={{ x: "100%" }}
							animate={{ x: 0 }}
							exit={{ x: "100%" }}
							transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
							className="fixed right-0 bottom-0 flex justify-center flex-col z-40 h-full w-[92vw] max-w-88 px-8"
							style={{ background: theme.colors.card1 }}
						>
							<div className="flex pb-2 items-end justify-between h-[15%]">
								<div />
								<button
									{...elementProps("SwitchesInfo_Button2")}
									onClick={() => setIsRemoteOpen(false)}
									className="h-8 w-8 rounded-full border flex items-center justify-center"
									style={{ borderColor: theme.colors.divider1, color: theme.colors.textPrimary }}
								>
									<X size={14} />
								</button>
							</div>
							<div className="px-6 h-[80%]">
								<div
									className="rounded-3xl flex flex-col gap-3 p-4 overflow-y-auto"
									style={{ background: theme.colors.card2 }}
								>
									<div className="flex items-center gap-3">
										<button
											{...elementProps("SwitchesInfo_Button3")}
											onClick={() => handleRemoteAction("POWER_ON")}
											className="h-10 w-10 rounded-full border-2 flex items-center justify-center transition-all active:scale-95"
											style={{
												borderColor: "#22C55E",
												color: "#22C55E",
												background: "rgba(34,197,94,0.08)",
											}}
										>
											<Power size={16} />
										</button>
										<button
											{...elementProps("SwitchesInfo_Button4")}
											onClick={() => handleRemoteAction("POWER_OFF")}
											className="h-10 w-10 rounded-full border-2 flex items-center justify-center transition-all active:scale-95"
											style={{
												borderColor: "#EF4444",
												color: "#EF4444",
												background: "rgba(239,68,68,0.08)",
											}}
										>
											<Power size={16} />
										</button>
									</div>
									{/* D-Pad */}
									<div
										className="relative rounded-full self-center shrink-0"
										style={{ width: 200, height: 200, background: theme.colors.card1 }}
									>
										<button
											{...elementProps("SwitchesInfo_Button5")}
											onClick={() => handleRemoteAction("UP")}
											className="h-10 w-10 rounded-full flex items-center justify-center absolute left-1/2 -translate-x-1/2 top-3 transition-all active:scale-90"
											style={{ color: theme.colors.textPrimary }}
										>
											<ChevronUp size={18} />
										</button>
										<button
											{...elementProps("SwitchesInfo_Button6")}
											onClick={() => handleRemoteAction("LEFT")}
											className="h-10 w-10 rounded-full flex items-center justify-center absolute top-1/2 -translate-y-1/2 left-3 transition-all active:scale-90"
											style={{ color: theme.colors.textPrimary }}
										>
											<ChevronLeft size={18} />
										</button>
										<button
											{...elementProps("SwitchesInfo_Button7")}
											onClick={() => handleRemoteAction("OK")}
											className="h-16 w-16 rounded-full absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-bold text-sm tracking-wide transition-all active:scale-90 shadow-lg"
											style={{ background: theme.colors.primaryBrand, color: "#1c1b18" }}
										>
											OK
										</button>
										<button
											{...elementProps("SwitchesInfo_Button8")}
											onClick={() => handleRemoteAction("RIGHT")}
											className="h-10 w-10 rounded-full flex items-center justify-center absolute top-1/2 -translate-y-1/2 right-3 transition-all active:scale-90"
											style={{ color: theme.colors.textPrimary }}
										>
											<ChevronRight size={18} />
										</button>
										<button
											{...elementProps("SwitchesInfo_Button9")}
											onClick={() => handleRemoteAction("DOWN")}
											className="h-10 w-10 rounded-full flex items-center justify-center absolute left-1/2 -translate-x-1/2 bottom-3 transition-all active:scale-90"
											style={{ color: theme.colors.textPrimary }}
										>
											<ChevronDown size={18} />
										</button>
									</div>
									{/* Back / Home */}
									<div className="flex items-center justify-center gap-8">
										{["BACK", "HOME"].map((action) => (
											<button
												{...elementProps("SwitchesInfo_Button10")}
												key={action}
												onClick={() => handleRemoteAction(action)}
												className="flex flex-col items-center gap-1 transition-all active:scale-90"
												style={{ color: theme.colors.textPrimary }}
											>
												<div
													className="h-10 w-10 rounded-full border flex items-center justify-center"
													style={{ borderColor: theme.colors.divider1, background: theme.colors.card1 }}
												>
													{action === "BACK" ? <Undo2 size={16} /> : <Home size={16} />}
												</div>
											</button>
										))}
									</div>
									{/* Volume + Play */}
									<div className="flex gap-3 mt-auto justify-between">
										{[
											{
												top: "UNMUTE",
												bot: "MUTE",
												topIcon: <Volume2 size={14} />,
												botIcon: <VolumeX size={14} />,
											},
											{
												top: "PLAY",
												bot: "PAUSE",
												topIcon: <Play size={14} />,
												botIcon: <Pause size={14} />,
											},
										].map(({ top, bot, topIcon, botIcon }) => (
											<div
												key={top}
												className="rounded-full border flex flex-col items-center p-3 gap-2"
												style={{ borderColor: theme.colors.divider1, background: theme.colors.card1 }}
											>
												<button
													{...elementProps("SwitchesInfo_Button11")}
													onClick={() => handleRemoteAction(top)}
													className="h-8 w-8 rounded-full border flex items-center justify-center transition-all active:scale-90"
													style={{ borderColor: theme.colors.divider1, color: theme.colors.textPrimary }}
												>
													{topIcon}
												</button>
												<div
													className="flex-1 w-0.75 rounded-full"
													style={{ background: theme.colors.divider1, minHeight: 32 }}
												/>
												<button
													{...elementProps("SwitchesInfo_Button12")}
													onClick={() => handleRemoteAction(bot)}
													className="h-8 w-8 rounded-full border flex items-center justify-center transition-all active:scale-90"
													style={{ borderColor: theme.colors.divider1, color: theme.colors.textPrimary }}
												>
													{botIcon}
												</button>
											</div>
										))}
									</div>
								</div>
							</div>
						</motion.aside>
					</>
				)}
			</AnimatePresence>

			{/* ── Screen header ─────────────────────────────────────────────── */}
			<ScreenHeader
				title={selectedSwitch?.switch_name || "Device"}
				subtitle="Monitor, control, and automate your building systems"
				onBack={() => navigate(-1)}
				rightSlot={
					<div className="flex items-center gap-2.5">
						{canControl && (
							<button
								{...elementProps("SwitchesInfo_MenuButton")}
								title="Switch Settings"
								onClick={() => setShowMenu((p) => !p)}
								className="w-9 h-9 rounded-xl cursor-pointer flex items-center justify-center text-xl transition-opacity hover:opacity-70"
								style={{ color: colors.textPrimary }}
							>
								<EllipsisVertical />
							</button>
						)}
					</div>
				}
			/>

			{/* ── Settings drawer ───────────────────────────────────────────── */}
			<AnimatePresence>
				{activeSettings &&
					(() => {
						const ActiveScreen = SETTINGS_SCREEN_MAP[activeSettings];
						if (!ActiveScreen) return null;
						return (
							<>
								<motion.div
									key="drawer-backdrop"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									transition={{ duration: 0.25 }}
									className="fixed inset-0 z-20"
									style={{ background: "rgba(0,0,0,0.35)" }}
									onClick={() => setActiveSettings(null)}
								/>
								<motion.div
									key="drawer-panel"
									initial={{ x: "100%" }}
									animate={{ x: 0 }}
									exit={{ x: "100%" }}
									transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
									className="fixed top-[8%] right-0 bottom-0 z-30 w-full max-w-sm p-3 flex flex-col shadow-2xl overflow-hidden"
									style={{ background: colors.card1, willChange: "transform" }}
								>
									<SidebarHeader
										title={activeSettings}
										theme={theme}
										onBack={() => setActiveSettings(null)}
										backIcon={X}
									/>
									<div className="flex-1 min-h-0 flex flex-col">
										<ActiveScreen
											switchData={switch_id}
											serial_no={serial_no}
											colors={colors}
											filterList={filterList}
											device_Id={deviceItem?.device_Id}
											onSave={switchInfoSave}
											onBack={() => setActiveSettings(null)}
											deviceData={deviceItem}
										/>
									</div>
								</motion.div>
							</>
						);
					})()}
			</AnimatePresence>

			{showMenu && (
				<Switchmenu
					onSelect={handleMenuAction}
					onClose={() => setShowMenu(false)}
					colors={colors}
					deviceName={deviceData?.product_id ?? deviceItem?.product_id}
					theme={theme}
				/>
			)}

			{schedulePopUp && (
				<SchedulePopUpComponent
					onClose={() => setSchedulePopUp(false)}
					data={
						scheduleEditData || {
							relay_id: switch_id,
							weekdays: [],
							heatingduration: 0,
							repeat: false,
							toggle: true,
							enable_disable: 1,
						}
					}
					scheduledata={scheduledata ? [...scheduledata] : []}
					createSchedule={onCreate}
					brandColor={theme.colors.primaryBrand}
					{...popupDefaults}
					save={onsaving}
					todelete={handledelete}
					max_alaram={max_alaram}
					ScheduleTypeStatus={scheduleType}
					checkAuto_tempONOFF={checkAuto_tempONOFF}
				/>
			)}

			{/* ── DESKTOP ≥ md — 2-column grid ─────────────────────────────── */}
			<div
				className="hidden md:grid flex-1 min-h-0 overflow-hidden mt-3"
				style={{
					gridTemplateColumns: "minmax(0,1fr) clamp(280px,32%,400px)",
					gap: "20px",
					alignItems: "stretch",
				}}
			>
				{/* Left column */}
				<div className="flex flex-col gap-4 overflow-y-auto min-h-0 py-2">
					<DeviceDetailCard
						theme={theme}
						BRAND={theme.colors.primaryBrand}
						connectivity={connectivity}
						isLoading={isLoading}
						switchImageUrl={switchImageUrl}
						selectedSwitch={selectedSwitch}
						panelInfo={panelInfo}
						deviceData={deviceData}
						energySavingMode={energySavingMode}
						autoOnoffEnable={autoOnoffEnable}
						onOffStatus={onOffStatus}
						handleOnOff={handleOnOff}
						appLockOn={appLockOn}
						canControl={canControl}
						isFan={isFan}
						isDimmer={isDimmer}
						localLevel={localLevel}
						isProcessing={isProcessing}
						energyConsumed={energyConsumed}
						handleNavigateAnalytics={handleNavigateAnalytics}
						serial_no={serial_no}
						relayId={switch_id}
						product_id={deviceItem?.product_id}
						currentSwitch={currentSwitch}
						activeMode={activeMode}
						showMetrics={settingsDetails?.periodic_on_off}
						settingsDetails={settingsDetails}
						onTempBadgePress={() => {
							if (sliderConnectivity) {
								setSetTempModalVisible(true);
							}
						}}
					/>

					{SliderComponent}

					{isThermostat && (
						<ThermostatModes
							theme={theme}
							activeMode={activeMode}
							setActiveMode={setActiveMode}
							serial_no={serial_no}
							settingsDetails={settingsDetails}
							switchData={panelInfo?.switches?.[switch_index]}
							connectivity={sliderConnectivity}
							deviceId={deviceData?.device_Id || deviceItem?.device_Id}
						/>
					)}

					{selectedSwitch?.sense_type?.[0] == 3 && (
						<button
							{...elementProps("SwitchesInfo_Button13")}
							onClick={() => setIsRemoteOpen(true)}
							style={{ backgroundColor: theme.colors.card1 }}
							className="flex w-full p-5 justify-between items-center rounded-full cursor-pointer border-0"
						>
							<div
								className="text-lg font-bold flex justify-center items-center gap-2"
								style={{ color: theme.colors.textPrimary }}
							>
								<RemoteControlSvg color={theme.colors.primaryBrand} />
								<div className="text-sm" style={{ color: theme.colors.textSecondary }}>
									Control your devices remotely
								</div>
							</div>
							<ArrowIcon width={18} height={13} color={theme.colors.textPrimary} direction="right" />
						</button>
					)}

					{currentSwitch?.sense_type?.includes(2) && currentSwitch?.is_sense_sup && (
						<MotionSensorCard theme={theme} />
					)}
					{currentSwitch?.sense_type?.includes(1) && currentSwitch?.is_sense_sup && (
						<FloatInfoComp />
					)}
					{settingsDetails?.periodic_on_off ? (
						<MetricsDisplay
							associativeDevice={[deviceData]}
							panelInfo={panelInfo}
							serial_no={serial_no}
							switchData={selectedSwitch}
							theme={theme}
							productId={productId}
							hasValidEnergyId={hasValidEnergyId}
						/>
					) : null}

					{currentSwitch?.sense_type?.includes(4) && currentSwitch?.is_sense_sup && (
						<MultiSensorCard theme={theme} serial_no={serial_no} switchData={currentSwitch} />
					)}
				</div>

				{/* Right column — schedule */}
				<div
					className="flex flex-col min-h-0 min-w-0 rounded-[56px] overflow-hidden"
					style={{ background: theme.colors.card1, boxShadow: "0px 0px 25px 0px #0000000F" }}
				>
					<SmartScheduleSection {...scheduleProps} />
				</div>
			</div>

			{/* ── MOBILE < md — single column ───────────────────────────────── */}
			<div className="md:hidden flex-1 overflow-y-auto min-h-0 pb-8">
				<div className="flex flex-col gap-4">
					<DeviceDetailCard
						theme={theme}
						BRAND={theme.colors.primaryBrand}
						connectivity={connectivity}
						isLoading={isLoading}
						switchImageUrl={switchImageUrl}
						selectedSwitch={selectedSwitch}
						panelInfo={panelInfo}
						deviceData={deviceData}
						energySavingMode={energySavingMode}
						autoOnoffEnable={autoOnoffEnable}
						onOffStatus={onOffStatus}
						handleOnOff={handleOnOff}
						appLockOn={appLockOn}
						canControl={canControl}
						isFan={isFan}
						isDimmer={isDimmer}
						localLevel={localLevel}
						isProcessing={isProcessing}
						energyConsumed={energyConsumed}
						handleNavigateAnalytics={handleNavigateAnalytics}
						serial_no={serial_no}
						relayId={switch_id}
						product_id={deviceItem?.product_id}
						currentSwitch={currentSwitch}
						settingsDetails={settingsDetails}
						onTempBadgePress={() => setSetTempModalVisible(true)}
					/>

					{SliderComponent}

					{/* Active Today */}
					<div
						className="rounded-3xl p-4 flex items-center justify-between"
						style={{ background: theme.colors.card1 }}
					>
						<div>
							<p className="text-[16px] font-bold" style={{ color: theme.colors.textPrimary }}>
								Active Today
							</p>
							<p className="text-[20px] font-extrabold" style={{ color: theme.colors.green }}>
								{isProcessing ? "Fetching…" : energyConsumed || "—"}
							</p>
						</div>
						<button
							{...elementProps("SwitchesInfo_NavigateAnalytics_Button")}
							onClick={handleNavigateAnalytics}
							className="flex items-center gap-1 font-semibold hover:opacity-70 cursor-pointer border-0 outline-none"
							style={{
								background: "none",
								color: theme.colors.primaryBrand,
								fontFamily: "inherit",
								fontSize: FONT?.BASE || 14,
							}}
						>
							View Analytics
							<svg
								width="13"
								height="13"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2.5"
							>
								<path d="M5 12h14M12 5l7 7-7 7" />
							</svg>
						</button>
					</div>

					{isThermostat && (
						<ThermostatModes
							theme={theme}
							activeMode={activeMode}
							setActiveMode={setActiveMode}
							serial_no={serial_no}
							settingsDetails={settingsDetails}
							switchData={panelInfo?.switches?.[switch_index]}
						/>
					)}

					{isIRSwitch && (
						<button
							{...elementProps("SwitchesInfo_Button15")}
							onClick={() => setIsRemoteOpen(true)}
							style={{ backgroundColor: theme.colors.card1 }}
							className="flex w-full p-3 justify-between items-center rounded-3xl cursor-pointer border-0"
						>
							<div
								className="text-[16px] font-bold flex items-center gap-2"
								style={{ color: theme.colors.textPrimary }}
							>
								<RemoteControlSvg color={theme.colors.primaryBrand} />
								<div className="text-[13px]" style={{ color: theme.colors.textSecondary }}>
									Control your devices remotely
								</div>
							</div>
							<ArrowIcon direction="right" />
						</button>
					)}

					{currentSwitch?.sense_type?.includes(2) && currentSwitch?.is_sense_sup && (
						<MotionSensorCard theme={theme} />
					)}
					{currentSwitch?.sense_type?.includes(1) && currentSwitch?.is_sense_sup && (
						<FloatInfoComp />
					)}
					{settingsDetails?.periodic_on_off ? (
						<MetricsDisplay
							associativeDevice={[deviceData]}
							panelInfo={panelInfo}
							serial_no={serial_no}
							switchData={selectedSwitch}
							theme={theme}
							productId={productId}
							hasValidEnergyId={hasValidEnergyId}
						/>
					) : null}

					{currentSwitch?.sense_type?.includes(4) && currentSwitch?.is_sense_sup && (
						<MultiSensorCard theme={theme} serial_no={serial_no} switchData={currentSwitch} />
					)}

					<div
						className="rounded-[40px] overflow-hidden"
						style={{ background: theme.colors.card1 }}
					>
						<SmartScheduleSection {...scheduleProps} />
					</div>
				</div>
			</div>
			<SetTemperatureModal
				visible={setTempModalVisible}
				onClose={() => setSetTempModalVisible(false)}
				currentTemp={
					switchSetting?.setpoint_sts ? switchSetting?.setpoint_sts : SET_TEMP_RANGE?.MIN
				}
				theme={theme}
				serial_no={serial_no}
				deviceId={deviceItem?.device_Id}
			/>
		</div>
	);
}
