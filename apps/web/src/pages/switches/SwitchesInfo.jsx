import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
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
} from "@packages/shared";

import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import DialogService from "../../components/PopUpComponent/popUpClass";
import {
	DEFAULT_LIGHT_DIMMER,
	FAN_CONTROL,
	INSTANT_DIMMER_FLAG,
	LIGHT_DIMMER,
} from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
// import SchedulePopUpComponent from "../../components/switchInfo/SchedulePopupComponent";
import Switchmenu from "../../components/common/switch_settings/Switchmenu";
import ScreenHeader from "../../components/common/ScreenHeader";
import { motion } from "framer-motion";

// ── 1. Import the settings screens ──────────────────────────────────────────
import SwitchEdit from "./settings/SwitchEdit";
import TimerSettings from "./settings/TimerSettings";
import SwitchLock from "./settings/SwitchLock";
import SimManagement from "./settings/Simmanagement";
import TemperatureSettings from "./settings/Temperaturesettings";
import EnergyMonitoring from "./settings/Energymonitoring";
import { getMenuConfig } from "@packages/shared";
import CryptoJS from "crypto-js";
import { DEVICEID_SECRET_KEY } from "../../constant";
import { AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { FONT } from "../../config/fontConfig";

const SETTINGS_SCREEN_MAP = {
	Edit: SwitchEdit,
	Timer: TimerSettings,
	"Switch Lock": SwitchLock,
	"Sim Management": SimManagement,
	"Temperature Settings": TemperatureSettings,
	"Energy Monitoring": EnergyMonitoring,
};

const DESCRIPTION_MAP = {
	Edit: "Select the switch type controlled by each switch.",
	Timer: "Configure the time zone to keep device operations and data timestamps accurate.",
	"Switch Lock": "Automatically turn the device on or off based on your configured settings.",
	"Sim Management": "Manage SIM settings and control connectivity for your device.",
	// "Temperature Settings": "Configure temperature thresholds and alerts for your switch.",
	// "Energy Monitoring": "Track energy consumption and view usage analytics.",
};

const DAYS_LABEL = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PRODUCT_TYPE = "5";

const getSwitchVariant = (sw) => {
	const t = sw?.switch_type;
	if (t === FAN_CONTROL) return "fan";
	if (t === LIGHT_DIMMER) return "dimmer";
	return "switch";
};

function fmtTime(epoch) {
	const d = new Date(epoch);
	let h = d.getHours(),
		m = d.getMinutes();
	const mer = h >= 12 ? "PM" : "AM";
	h = ((h + 11) % 12) + 1;
	return `${h}:${m < 10 ? "0" + m : m} ${mer}`;
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
const Toggle = ({ active, onChange, size = "md", disabled = false, brandColor }) => {
	const isLg = size === "md";
	return (
		<button
			type="button"
			role="switch"
			aria-checked={active}
			onClick={() => !disabled && onChange?.(!active)}
			className={`
        relative flex items-center flex-shrink-0 rounded-full transition-colors duration-200
        focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1
        ${isLg ? "w-14 h-[30px]" : "w-[42px] h-6"}
        ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
      `}
			style={{ backgroundColor: active ? brandColor : "#DADADA" }}
		>
			{active && (
				<span
					className={`absolute left-2 top-1/2 -translate-y-1/2 font-black text-white leading-none pointer-events-none ${isLg ? "text-[11px]" : "text-[9px]"}`}
				>
					I
				</span>
			)}
			<span
				className="absolute bg-white rounded-full shadow-md transition-all duration-200"
				style={{
					width: isLg ? 24 : 18,
					height: isLg ? 24 : 18,
					top: isLg ? 3 : 3,
					left: active ? (isLg ? "calc(100% - 27px)" : "calc(100% - 21px)") : 3,
				}}
			/>
		</button>
	);
};

// ─── Dimmer / Fan Slider ──────────────────────────────────────────────────────
const DimmerSliderWeb = ({ value, onChange, onChangeComplete, disabled, label, colors }) => {
	const isSpeed = label === "Speed";
	const max = isSpeed ? 5 : 100;
	const pct = isSpeed ? (value / 5) * 100 : value;

	return (
		<div
			className="rounded-2xl p-5 border"
			style={{ background: colors.secondary, borderColor: colors.border }}
		>
			<div className="flex items-center justify-between mb-5">
				<span className="text-[15px] font-bold" style={{ color: colors.textPrimary }}>
					{label} —{" "}
					<span style={{ color: colors.primaryBrand }}>
						{value}
						{!isSpeed ? "%" : ""}
					</span>
				</span>
				<span className="text-xl">{isSpeed ? "🌀" : "☀️"}</span>
			</div>
			<div className="relative pt-7">
				<div
					className="absolute top-0 text-[11px] font-bold text-white px-2 py-0.5 rounded-md pointer-events-none transition-[left] duration-75 whitespace-nowrap"
					style={{
						left: `clamp(0px, calc(${pct}% - 22px), calc(100% - 44px))`,
						background: colors.primaryBrand,
					}}
				>
					{value}
					{!isSpeed ? "%" : ""}
				</div>
				<div className="relative h-1.5 rounded-full" style={{ background: colors.card3 }}>
					<div
						className="absolute left-0 top-0 h-full rounded-full transition-[width] duration-75"
						style={{
							width: `${pct}%`,
							background: `linear-gradient(90deg, ${colors.primaryBrand}, #E8B84B)`,
							opacity: disabled ? 0.4 : 1,
						}}
					/>
					<input
						type="range"
						min={0}
						max={max}
						step={1}
						value={value}
						disabled={disabled}
						onChange={(e) => onChange(Number(e.target.value))}
						onMouseUp={(e) => onChangeComplete?.(Number(e.target.value))}
						onTouchEnd={(e) => onChangeComplete?.(Number(e.target.value))}
						className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
					/>
					<div
						className="absolute w-5 h-5 rounded-full bg-white -translate-y-1/2 top-1/2 pointer-events-none shadow-md transition-[left] duration-75"
						style={{
							left: `calc(${pct}% - 10px)`,
							border: `3px solid ${colors.primaryBrand}`,
							opacity: disabled ? 0.4 : 1,
						}}
					/>
				</div>
			</div>
		</div>
	);
};

// ─── Device SVG ───────────────────────────────────────────────────────────────
const DeviceImage = ({ switchImage, switchType, isOn }) => {
	if (switchImage) {
		return (
			<img
				src={switchImage}
				alt="device"
				className="w-[140px] h-[145px] object-contain"
				style={{ opacity: isOn ? 1 : 0.5 }}
			/>
		);
	}
	if (switchType === LIGHT_DIMMER) {
		return (
			<svg width="130" height="155" viewBox="0 0 140 165" fill="none">
				<line
					x1="70"
					y1="0"
					x2="70"
					y2="40"
					stroke="#C8A96E"
					strokeWidth="2.5"
					strokeLinecap="round"
				/>
				<ellipse cx="70" cy="42" rx="32" ry="8" fill="#D4B896" />
				<path d="M38 42 Q30 90 50 112 Q70 128 90 112 Q110 90 102 42 Z" fill="url(#sg1)" />
				<defs>
					<linearGradient id="sg1" x1="38" y1="42" x2="102" y2="112" gradientUnits="userSpaceOnUse">
						<stop offset="0%" stopColor="#C8A96E" />
						<stop offset="100%" stopColor="#A07848" />
					</linearGradient>
				</defs>
				<ellipse
					cx="70"
					cy="114"
					rx="10"
					ry="13"
					fill={isOn ? "#FFD580" : "#E5C97A"}
					opacity={isOn ? 1 : 0.5}
				/>
				{isOn && <ellipse cx="70" cy="114" rx="24" ry="24" fill="#FFD580" opacity="0.13" />}
				{isOn && <ellipse cx="70" cy="122" rx="36" ry="20" fill="#FFB800" opacity="0.07" />}
			</svg>
		);
	}
	if (switchType === FAN_CONTROL) {
		return (
			<svg width="140" height="140" viewBox="0 0 140 140" fill="none">
				<circle cx="70" cy="70" r="12" fill="#C8A96E" />
				{[0, 90, 180, 270].map((rot, i) => (
					<ellipse
						key={i}
						cx="70"
						cy="38"
						rx="14"
						ry="28"
						fill="#D4B896"
						opacity="0.85"
						transform={`rotate(${rot} 70 70)`}
					/>
				))}
				<circle cx="70" cy="70" r="8" fill="#A07848" />
			</svg>
		);
	}
	return (
		<svg width="120" height="155" viewBox="0 0 120 155" fill="none">
			<rect x="30" y="10" width="60" height="100" rx="30" fill="url(#sg2)" />
			<rect x="38" y="18" width="18" height="55" rx="9" fill="rgba(255,255,255,.18)" />
			<ellipse cx="60" cy="110" rx="30" ry="8" fill="#B8964A" />
			<circle cx="60" cy="120" r="6" fill={isOn ? "#22C55E" : "#9CA3AF"} />
			<defs>
				<linearGradient id="sg2" x1="30" y1="10" x2="90" y2="110" gradientUnits="userSpaceOnUse">
					<stop offset="0%" stopColor="#E8C880" />
					<stop offset="50%" stopColor="#C8A96E" />
					<stop offset="100%" stopColor="#A07848" />
				</linearGradient>
			</defs>
		</svg>
	);
};

// ─── Metrics row ──────────────────────────────────────────────────────────────
const MetricsRow = ({ periodicValues, colors }) => {
	const metrics = [
		{
			icon: "⚡",
			label: "Current",
			val: periodicValues?.current != null ? `${periodicValues.current}A` : "20A",
		},
		{
			icon: "⏻",
			label: "Power",
			val: periodicValues?.power != null ? `${periodicValues.power}W` : "0.9kW",
		},
		{
			icon: "〜",
			label: "Voltage",
			val: periodicValues?.voltage != null ? `${periodicValues.voltage}V` : "120V",
		},
	];
	return (
		<div
			className="flex items-center justify-around rounded-2xl px-5 py-4 border"
			style={{ background: colors.secondary, borderColor: colors.border }}
		>
			{metrics.map((m, i) => (
				<React.Fragment key={m.label}>
					<div className="flex flex-col items-center gap-1 flex-1">
						<span className="text-[22px]">{m.icon}</span>
						<span className="text-[11px] font-medium" style={{ color: colors.textSecondary }}>
							{m.label}
						</span>
						<span className="text-base font-extrabold" style={{ color: colors.textPrimary }}>
							{m.val}
						</span>
					</div>
					{i < metrics.length - 1 && (
						<div className="w-px h-8" style={{ background: colors.divider1 }} />
					)}
				</React.Fragment>
			))}
		</div>
	);
};

// ─── Schedule Card ────────────────────────────────────────────────────────────
const ScheduleCard = ({ item, isFirst, onPress, onToggle, colors }) => {
	const end = "";
	const durH = Math.floor(item.heatingduration / 60);
	const durM = Math.floor(item.heatingduration % 60);
	const isActive = item.enable_disable === 1;
	const isOn = item.toggle;
	const synced = item.synced !== false;

	return (
		<div
			className="rounded-2xl p-4 flex items-start gap-3 border cursor-pointer transition-colors duration-200"
			style={{
				background: isFirst ? colors.primaryLight : colors.secondary,
				borderColor: isFirst ? colors.primaryBrand + "40" : colors.border,
				opacity: isActive ? 1 : 0.55,
			}}
		>
			<div
				className="w-[34px] h-[34px] rounded-xl flex-shrink-0 mt-0.5 flex items-center justify-center text-base"
				style={{ background: isFirst ? colors.primaryBrand + "22" : colors.card2 }}
			>
				📅
			</div>
			<div className="flex-1 min-w-0" onClick={onPress}>
				<div className="flex justify-between mb-1">
					<span className="flex items-center gap-1 text-[11px]">
						{item.repeat && <span>🔁</span>}
						{!synced && <span className="text-red-500">⚠ Not synced</span>}
					</span>
					<span className="text-[11px]" style={{ color: colors.textSecondary }}>
						{durH === 0 && durM === 0
							? "Always ON"
							: `${durH > 0 ? durH + "h " : ""}${durM > 0 ? durM + "m" : ""}`.trim()}
					</span>
				</div>
				<p
					className="text-base font-bold leading-snug mb-1.5"
					style={{ color: isOn ? colors.textPrimary : colors.textSecondary }}
				>
					{fmtTime(item.selectedtime)} — {end.endHour}:
					{end.endMinute < 10 ? "0" + end.endMinute : end.endMinute} {end.endMeridiem}
				</p>
				<div className="flex gap-2">
					{DAYS_LABEL.map((d, i) => {
						const sel = item.weekdays?.includes(i);
						return (
							<div key={d} className="flex flex-col items-center gap-0.5">
								{sel && (
									<div
										className="w-1 h-1 rounded-sm"
										style={{ background: isOn ? colors.primaryBrand : colors.textSecondary }}
									/>
								)}
								<span
									className="text-[10px]"
									style={{
										color: sel ? (isOn ? colors.primaryBrand : colors.textSecondary) : colors.card3,
										fontWeight: sel ? 700 : 400,
									}}
								>
									{d}
								</span>
							</div>
						);
					})}
				</div>
			</div>
			<Toggle active={isOn} onChange={onToggle} size="sm" brandColor={colors.primaryBrand} />
		</div>
	);
};

const SidebarHeader = ({ title, theme, onBack, Icon }) => {
	const headerTitle = title === "Edit" ? "Edit Switch" : title;
	return (
		<div
			style={{ borderBottomWidthWidth: 0.5, borderColor: theme.colors.divider1 }}
			className="flex items-start justify-between mb-1 border-b py-6 "
		>
			<div className="">
				<h1
					className=" font-bold "
					style={{ color: theme.colors.textPrimary, fontSize: FONT.LARGE }}
				>
					{headerTitle}
				</h1>
				<p style={{ color: theme.colors.textSecondary }} className="text-sm text-muted-foreground">
					{DESCRIPTION_MAP[title] || "Manage your switch settings."}
				</p>
			</div>

			<button className="p-1 rounded-md hover:bg-stone-200 transition-colors" onClick={onBack}>
				<Icon size={18} color={theme.colors.textPrimary} />
			</button>
		</div>
	);
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const SwitchInfoScreen = (props) => {
	const {
		switchData,
		// serial_no,
		SchedulerData,
		appid,
		devRole,
		associativeDevice,
		selectedDevice,
		room_id,
		deviceInstallation: devInstProp,
		toggleSwitch,
		buttonClick,
		save,
		todelete,
		cancel,
		scheduledata,
		max_alaram,
		hideView,
		CurrentHours,
		currentMinutes,
		currentAMPM,
		endHours,
		endMinutes,
		endAMPM,
		createSchedule,
		ScheduleTypeStatus,
		checkAuto_tempONOFF,
		Otherschedulesclick,
		setOnCreate,
		schedule_edit,
		setScheduleType,
	} = props;

	const { theme } = useTheme();
	const colors = theme.colors;
	const dispatch = useDispatch();
	const navigate = useNavigate();
	const location = useLocation();
	const [serial_no, setSerialNo] = useState("");

	const panelInfo = useSelector((s) => s.deviceDetails_state?.panel_info?.[serial_no]);

	console.warn("Panel info from Redux", serial_no, panelInfo);
	const loading_status = useSelector(
		(s) => s.deviceStatus_state?.deviceLoader?.[serial_no]?.[switchData?.switch_id],
	);
	const onOffStatus = useSelector(
		(s) => s.deviceStatus_state?.onOffState?.[serial_no]?.[switchData?.switch_id],
	);
	const settingsDetails = useSelector((s) => s.settings_state?.settings_data?.[serial_no]);
	const switchSetting = settingsDetails?.[switchData?.switch_id || 1] || false;
	const connectivity = useSelector(
		(s) => s.deviceStatus_state?.connection?.[serial_no]?.connection || false,
	);
	const currentSwitch = panelInfo?.switches?.find(
		(sw) => sw.switch_id === String(switchData?.switch_id),
	);

	const [selectedSwitch, setSelectedSwitch] = useState(switchData);
	const [showMenu, setShowMenu] = useState(false);
	const [filterList, setFilterList] = useState([]);
	const [schedulePopUp, setSchedulePopUp] = useState(false);
	const [isMySchedule, setIsMySchedule] = useState(true);
	const [energyConsumed, setEnergyConsumed] = useState("");
	const [isProcessing, setIsProcessing] = useState(true);
	const [appLockOn, setAppLockOn] = useState(switchSetting?.app_switch_lock || false);
	const [switchId, setSwitchid] = useState();
	const [localLevel, setLocalLevel] = useState(
		currentSwitch?.current_level ?? DEFAULT_LIGHT_DIMMER,
	);
	const [deviceData, setDeviceData] = useState(null);

	const [activeSettings, setActiveSettings] = useState(null);

	const refreshTimerRef = useRef(null);

	const variant = getSwitchVariant(selectedSwitch);
	const isFan = variant === "fan";
	const isDimmer = variant === "dimmer";
	const isLoading = loading_status || false;
	const canControl = devRole == null || devRole === 1 || devRole === 2;

	// resolve the device name key (lowercase) for Config lookup
	const deviceName = associativeDevice?.[selectedDevice]?.product_id;
	console.warn("product type", associativeDevice, "device name", deviceName);

	const deviceInstallation =
		devInstProp && Object.keys(devInstProp).length > 0 ? devInstProp : getDeviceTimeZone();

	useEffect(() => {
		if (currentSwitch?.current_level !== undefined) setLocalLevel(currentSwitch.current_level);
	}, [currentSwitch?.current_level]);

	useEffect(() => {
		if (switchSetting?.app_switch_lock !== undefined)
			setAppLockOn(switchSetting.app_switch_lock);
	}, [switchSetting?.app_switch_lock]);

	const setdevicedata = useCallback(() => {
		const queryParams = new URLSearchParams(location.search);
		const encryptedData = queryParams.get("id");
		if (encryptedData) {
			const bytes = CryptoJS.AES.decrypt(decodeURIComponent(encryptedData), DEVICEID_SECRET_KEY);
			const decrypted = bytes.toString(CryptoJS.enc.Utf8);
			const data = JSON.parse(decrypted);
			console.error("decrypted data", data);
			const { switchId, deviceItem, serial_no } = data;
			console.warn("decrypted switchId", switchId, "deviceItem", deviceItem, serial_no);
			setSwitchid(switchId);
			setSerialNo(serial_no);
			const sw = panelInfo?.switches?.find((s) => s.switch_id === String(switchId));
			if (sw) setSelectedSwitch(sw);

			setDeviceData(deviceItem);
		}
	});

	useEffect(() => {
		setdevicedata();
	}, []);

	const getSwitchDuration = useCallback(async () => {
		const now = getCurrentEpoch();
		const dayStart =
			PRODUCT_TYPE === "5"
				? getDayStartEpoch(now, deviceInstallation?.timezone)
				: getDayStartEpoch(now);
		const payload = {
			device_id: associativeDevice?.[selectedDevice]?.device_Id,
			switchId: Number(selectedSwitch?.switch_id),
			node_type: "1",
			end_epoch: Math.floor(now / 1000),
			start_epoch:
				deviceInstallation?.installationEpoch > dayStart
					? Math.floor(deviceInstallation.installationEpoch / 1000)
					: Math.floor(dayStart / 1000),
			timezone: deviceInstallation?.timezone || "",
		};
		const res = await getSwitchDurationAPI(payload);
		if (res) setEnergyConsumed(displayValue(res?.duration));
		setIsProcessing(false);
	}, [selectedSwitch?.switch_id, selectedDevice, associativeDevice, deviceInstallation]);

	const scheduleRefresh = useCallback(() => {
		clearTimeout(refreshTimerRef.current);
		refreshTimerRef.current = setTimeout(getSwitchDuration, 5000);
	}, [getSwitchDuration]);

	const dimmerControlUpdate = useCallback(
		async (data) => {
			await apiService({
				url: "users/dimmer_controller_update",
				data: {
					device_id: associativeDevice?.[selectedDevice]?.device_Id,
					switch_id: data?.rly_id,
					is_dimmer_supported: selectedSwitch?.is_dimmer_supported,
					current_level: data?.current_level,
				},
			});
		},
		[associativeDevice, selectedDevice, selectedSwitch],
	);

	useEffect(() => {
		setIsProcessing(true);
		refreshAnalytics(getUserBasedPayload());
		appEventEmitter.on("refresh_analytics_update_status", scheduleRefresh);
		appEventEmitter.on("dimmer_control_update", dimmerControlUpdate);
		return () => {
			appEventEmitter.off("refresh_analytics_update_status", scheduleRefresh);
			appEventEmitter.off("dimmer_control_update", dimmerControlUpdate);
			clearTimeout(refreshTimerRef.current);
		};
	}, []);

	const onSliderChange = useCallback(
		(value) => {
			setLocalLevel(value);
			if (!INSTANT_DIMMER_FLAG) return;
			const data = {
				rly_id: currentSwitch?.switch_id,
				current_level: value,
				app_id: appid,
				percent_type: selectedSwitch?.switch_type === LIGHT_DIMMER ? 0 : 1,
			};
			setDimmerLevel(data).then(({ frame, trancact }) => {
				sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 80, trancact, data);
			});
		},
		[currentSwitch, appid, selectedSwitch, serial_no],
	);

	const onSliderCommit = useCallback(
		async (value) => {
			if (!INSTANT_DIMMER_FLAG) {
				const data = {
					rly_id: selectedSwitch?.switch_id,
					current_level: value,
					app_id: appid,
					percent_type: selectedSwitch?.switch_type === LIGHT_DIMMER ? 0 : 1,
				};
				const { frame, trancact } = await setDimmerLevel(data);
				sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 80, trancact, data);
			}
			dimmerControlUpdate({ rly_id: selectedSwitch?.switch_id, current_level: value });
		},
		[selectedSwitch, appid, serial_no, dimmerControlUpdate],
	);

	const handleOnOff = useCallback(() => {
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
			toastError("You don't have permission to perform this action.");
			return;
		}
		setONPanel(selectedSwitch.switch_id, !onOffStatus, selectedDevice);
	}, [
		appLockOn,
		connectivity,
		isLoading,
		devRole,
		onOffStatus,
		selectedSwitch,
		selectedDevice,
	]);

	const handleToggleSwitch = useCallback(
		async (item) => {
			// reserved for schedule running logic
		},
		[onOffStatus, handleOnOff, toggleSwitch],
	);

	// ── 4. handleMenuAction — map index → label → set activeSettings ──────────
	const handleMenuAction = (idx) => {
		setShowMenu(false);

		const menuItems = getMenuConfig(deviceData?.product_id);
		const label = menuItems[idx]?.label;
		if (!label) return;
		setActiveSettings(label); // triggers the guard below
	};

	const switchInfoSave = async (val) => {
		console.warn("Saving switch info", val);
		const res = await apiService({
			url: "devices/updateSwitchName",
			method: "patch",
			data: {
				device_id: associativeDevice?.[selectedDevice]?.device_Id || val.device_Id,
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

	const handleNavigateAnalytics = async () => {
		dispatch(
			setAnalyticsCard({
				cardData: "duration",
				refreshTimer: 0,
				device_id: associativeDevice?.[selectedDevice]?.device_Id,
				switchId: selectedSwitch?.switch_id,
				device_name: associativeDevice?.[selectedDevice]?.name,
				switch_name: selectedSwitch?.switch_name,
			}),
		);
		navigate("/active-duration");
	};

	const filteredSchedule = useMemo(
		() =>
			(SchedulerData || []).filter((item) =>
				isMySchedule
					? item.relay_id === switchData?.switch_id && item.appid === appid
					: item.relay_id === switchData?.switch_id && item.appid !== appid,
			),
		[SchedulerData, isMySchedule, switchData?.switch_id, appid],
	);

	const switchImageUrl = selectedSwitch?.switch_image
		? `${process.env.REACT_APP_BASEURL || ""}devices/download-switch-image?file_name=${selectedSwitch.switch_image}`
		: null;

	return (
		<div
			className="h-full flex flex-col overflow-hidden"
			style={{ background: colors.background }}
		>
			{/* ── Menu overlay ── */}

			<AnimatePresence>
				{activeSettings &&
					(() => {
						const ActiveScreen = SETTINGS_SCREEN_MAP[activeSettings];
						if (!ActiveScreen) return null;
						return (
							<>
								{/* Backdrop */}
								<motion.div
									key="drawer-backdrop"
									initial={{ opacity: 0 }}
									animate={{ opacity: 1 }}
									exit={{ opacity: 0 }}
									transition={{ duration: 0.25 }}
									className="absolute inset-0 z-20"
									style={{ background: "rgba(0,0,0,0.35)" }}
									onClick={() => setActiveSettings(null)}
								/>

								{/* Drawer panel */}
								<motion.div
									key="drawer-panel"
									initial={{ x: "100%" }}
									animate={{ x: 0 }}
									exit={{ x: "100%" }}
									transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
									className="absolute top-[8%] p-3  right-0 bottom-0 z-30 w-full max-w-sm flex flex-col shadow-2xl overflow-hidden"
									style={{ background: colors.background }}
								>
									<SidebarHeader
										title={activeSettings}
										theme={theme}
										onBack={() => setActiveSettings(null)}
										Icon={X}
									/>

									<ActiveScreen
										switchData={switchId}
										serial_no={serial_no}
										colors={colors}
										filterList={filterList}
										onSave={switchInfoSave}
										onBack={() => setActiveSettings(null)}
										deviceData={deviceData}
									/>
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
					deviceName={deviceData?.product_id}
					theme={theme}
				/>
			)}

			{/* ── Page Header ── */}
			<div className="flex bg-amber-500 h-[13%] flex-wrap items-start justify-between gap-3 px-4 sm:px-6 pt-5 pb-0">
				<ScreenHeader
					title={selectedSwitch?.switch_name || "Device"}
					subtitle="Monitor, control, and automate your building systems"
					onBack={() => navigate(-1)}
					rightSlot={
						<div className="flex items-center gap-2.5">
							{canControl && (
								<button
									onClick={() => setShowMenu((p) => !p)}
									className="w-[34px] h-[34px] rounded-xl border flex items-center justify-center text-xl transition-opacity hover:opacity-70"
									style={{
										borderColor: colors.border,
										color: colors.textPrimary,
										background: colors.card2,
									}}
								>
									⋯
								</button>
							)}
						</div>
					}
				/>
			</div>

			{/* ── Two-column grid ── */}
			<div className="flex-1 min-h-0 bg-amber-950 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 sm:gap-5 px-4 sm:px-6 pt-4 overflow-hidden">
				{/* ── LEFT COLUMN ── */}
				<div className="flex flex-col gap-4 min-h-0 overflow-y-auto">
					{/* HERO CARD */}
					<div
						className="rounded-2xl p-5 sm:p-6 flex flex-wrap gap-5 items-center border"
						style={{ background: colors.secondary, borderColor: colors.border }}
					>
						<div className="flex-shrink-0 flex items-center justify-center min-w-[120px] relative">
							{isLoading && (
								<div className="absolute inset-0 flex items-center justify-center bg-white/50 rounded-xl z-10">
									<div
										className="w-7 h-7 rounded-full border-[3px] border-t-transparent animate-spin"
										style={{ borderColor: colors.primaryBrand, borderTopColor: "transparent" }}
									/>
								</div>
							)}
							<div style={{ opacity: connectivity ? 1 : 0.4 }}>
								<DeviceImage
									switchImage={switchImageUrl}
									switchType={selectedSwitch?.switch_type}
									isOn={onOffStatus || false}
								/>
							</div>
							{!connectivity && (
								<div className="absolute -bottom-1 left-0 right-0 text-center">
									<span className="text-[11px] font-semibold" style={{ color: colors.red }}>
										⚠ Connection lost
									</span>
								</div>
							)}
						</div>

						<div className="flex-1 min-w-[180px] flex flex-col gap-4">
							{(isFan || isDimmer) && (
								<div>
									<p
										className="text-5xl font-black leading-none mb-1"
										style={{ color: isDimmer ? colors.textPrimary : colors.primaryBrand }}
									>
										{isDimmer ? `${localLevel}%` : localLevel}
									</p>
									<p className="text-xs font-medium" style={{ color: colors.textSecondary }}>
										{isDimmer ? "Intensity Level" : "Speed Level"}
									</p>
								</div>
							)}
							<div className="flex items-center gap-3">
								{connectivity ? (
									onOffStatus !== undefined && (
										<Toggle
											active={onOffStatus}
											onChange={handleOnOff}
											size="md"
											disabled={appLockOn || !canControl}
											brandColor={colors.primaryBrand}
										/>
									)
								) : (
									<div className="text-center">
										<div className="text-2xl">🔌</div>
										<span className="text-[11px] font-semibold" style={{ color: colors.red }}>
											Disconnected
										</span>
									</div>
								)}
								{appLockOn && (
									<span title="Switch locked" className="text-lg">
										🔒
									</span>
								)}
							</div>
							<div>
								<p className="text-xs font-medium mb-1.5" style={{ color: colors.textSecondary }}>
									Active Time
								</p>
								<div className="flex items-center gap-2 flex-wrap">
									<span className="text-lg" style={{ color: colors.green }}>
										🕐
									</span>
									<span className="text-lg font-extrabold" style={{ color: colors.green }}>
										{isProcessing ? "Fetching…" : energyConsumed || "—"}
									</span>
									{isDimmer && (
										<span
											className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
											style={{ color: colors.primaryBrand, background: colors.primaryLight }}
										>
											Yours
										</span>
									)}
									<button
										onClick={handleNavigateAnalytics}
										className="text-base bg-transparent border-0 cursor-pointer p-0"
										style={{ color: colors.primaryBrand }}
										title="View full analytics"
									>
										↗
									</button>
								</div>
							</div>
						</div>
					</div>

					{isDimmer && (
						<DimmerSliderWeb
							value={localLevel}
							onChange={onSliderChange}
							onChangeComplete={onSliderCommit}
							disabled={!connectivity || !onOffStatus || !canControl}
							label="Brightness"
							colors={colors}
						/>
					)}
					{isFan && (
						<DimmerSliderWeb
							value={localLevel}
							onChange={onSliderChange}
							onChangeComplete={onSliderCommit}
							disabled={!connectivity || !onOffStatus || !canControl}
							label="Speed"
							colors={colors}
						/>
					)}

					{settingsDetails?.periodic_on_off && (
						<MetricsRow periodicValues={currentSwitch?.periodic_values} colors={colors} />
					)}

					<div className="flex gap-3 flex-wrap">
						{[
							{
								icon: "⚡",
								iconBg: "#FEF9C3",
								label: "Current",
								val:
									currentSwitch?.periodic_values?.current != null
										? `${currentSwitch.periodic_values.current}A`
										: "20A",
							},
							{
								icon: "⏻",
								iconBg: "#DCFCE7",
								label: "Power",
								val:
									currentSwitch?.periodic_values?.power != null
										? `${currentSwitch.periodic_values.power}W`
										: "20W",
							},
							{
								icon: "〜",
								iconBg: "#DBEAFE",
								label: "Voltage",
								val:
									currentSwitch?.periodic_values?.voltage != null
										? `${currentSwitch.periodic_values.voltage}V`
										: "120V",
							},
						].map((s, i) => (
							<div
								key={i}
								className="flex-1 min-w-[100px] rounded-2xl p-5 flex flex-col items-center gap-2 border"
								style={{ background: colors.secondary, borderColor: colors.border }}
							>
								<div
									className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
									style={{ background: s.iconBg }}
								>
									{s.icon}
								</div>
								<span className="text-[11px] font-medium" style={{ color: colors.textSecondary }}>
									{s.label}
								</span>
								<span className="text-[22px] font-extrabold" style={{ color: colors.textPrimary }}>
									{s.val}
								</span>
							</div>
						))}
					</div>
				</div>

				{/* ── RIGHT COLUMN: SCHEDULE ── */}
				<div
					className="rounded-2xl p-5 sm:p-6 flex flex-col gap-3.5 border lg:sticky lg:top-5 overflow-y-auto min-h-0 max-h-full"
					style={{ background: colors.secondary, borderColor: colors.border }}
				>
					<h2 className="text-lg font-extrabold" style={{ color: colors.textPrimary }}>
						Smart Schedule
					</h2>

					<div className="flex rounded-xl p-1 gap-1" style={{ background: colors.card2 }}>
						{["Yours", "Others"].map((tab) => {
							const active = (tab === "Yours") === isMySchedule;
							return (
								<button
									key={tab}
									onClick={() => {
										setIsMySchedule(tab === "Yours");
										if (tab === "Others") Otherschedulesclick?.();
									}}
									className="flex-1 py-2 rounded-[10px] text-[13px] font-semibold transition-all duration-200"
									style={{
										background: active ? colors.primaryBrand : "transparent",
										color: active ? "#fff" : colors.textSecondary,
										border: "none",
										fontFamily: "inherit",
										cursor: "pointer",
									}}
								>
									{tab}
								</button>
							);
						})}
					</div>

					<div className="flex flex-col gap-2.5 h-full">
						{filteredSchedule.length === 0 ? (
							<div className="text-center py-8 h-full flex flex-col items-center justify-center">
								<div className="text-3xl mb-2">📅</div>
								<p className="text-[13px]" style={{ color: colors.textSecondary }}>
									No schedules yet
								</p>
							</div>
						) : (
							filteredSchedule.map((item, i) => (
								<ScheduleCard
									key={`${item.id}-${i}`}
									item={item}
									isFirst={i === 0}
									colors={colors}
									onPress={async () => {
										if (item.appid === appid) {
											await setOnCreate?.(false);
											await schedule_edit?.(item, true);
											await setScheduleType?.(item.endAction ? "OFF" : "ON");
											setSchedulePopUp(true);
										} else toastError("Can't Modify Other user's Schedule");
									}}
									onToggle={() => {
										if (item.appid === appid) handleToggleSwitch(item);
										else toastError("Can't Modify Other user's Schedule");
									}}
								/>
							))
						)}
					</div>

					{canControl && (
						<button
							className="w-full py-3.5 rounded-xl text-[14px] font-bold text-white flex items-center justify-center gap-2 mt-1 transition-opacity hover:opacity-90"
							style={{
								background: colors.primaryBrand,
								border: "none",
								fontFamily: "inherit",
								cursor: "pointer",
							}}
							onClick={async () => {
								const blocked = await buttonClick?.();
								if (!blocked) setSchedulePopUp(true);
							}}
						>
							+ Add Schedule
						</button>
					)}
				</div>
			</div>
		</div>
	);
};

export default SwitchInfoScreen;
