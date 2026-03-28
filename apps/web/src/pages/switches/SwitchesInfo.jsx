import React, {
	useState,
	useEffect,
	useRef,
	useCallback,
	useMemo,
	useLayoutEffect,
} from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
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
	scheduleEndTime_Func,
	BASEURL,
	CircleEnergyIcon,
	TemperatureIcon,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import DialogService from "../../components/PopUpComponent/popUpClass";
import {
	DEFAULT_LIGHT_DIMMER,
	FAN_CONTROL,
	INSTANT_DIMMER_FLAG,
	LIGHT_DIMMER,
} from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import { DEVICEID_SECRET_KEY } from "../../constant";
import SchedulePopUpComponent from "../../components/switchInfo/SchedulePopupComponent";
// import SchedulePopUpComponent from "../../components/switchInfo/SchedulePopupComponent";

// ─── Constants ────────────────────────────────────────────────────────────────
const PRODUCT_TYPE = "5";
const DAYS_SHORT = ["S", "M", "T", "W", "T", "F", "S"];
const DAYS_FULL = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const getSwitchVariant = (sw) => {
	const t = sw?.switch_type;
	if (t === FAN_CONTROL) return "fan";
	if (t === LIGHT_DIMMER) return "dimmer";
	return "switch";
};

function pad2(n) {
	return String(n).padStart(2, "0");
}
function fmtTime(epoch) {
	const d = new Date(epoch);
	let h = d.getHours(),
		m = d.getMinutes();
	const mer = h >= 12 ? "PM" : "AM";
	h = ((h + 11) % 12) + 1;
	return `${h}:${m < 10 ? "0" + m : m} ${mer}`;
}
function durStr(mins) {
	const h = Math.floor(mins / 60),
		m = mins % 60;
	if (h && m) return `${h}h ${m}m`;
	if (h) return `${h}h`;
	return m ? `${m}m` : "—";
}
function decryptRouteId(id) {
	try {
		const bytes = CryptoJS.AES.decrypt(decodeURIComponent(id), DEVICEID_SECRET_KEY);
		return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
	} catch {
		return {};
	}
}

// ─── Toggle ──────────────────────────────────────────────────────────────────
const Toggle = ({ active, onChange, size = "md", disabled = false, brandColor }) => {
	const lg = size === "md";
	return (
		<button
			type="button"
			role="switch"
			aria-checked={active}
			onClick={() => !disabled && onChange?.(!active)}
			className={`relative flex items-center flex-shrink-0 rounded-full transition-colors duration-200 focus:outline-none ${lg ? "w-14 h-[30px]" : "w-[42px] h-6"} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
			style={{ backgroundColor: active ? brandColor : "#DADADA" }}
		>
			{active && (
				<span
					className={`absolute left-2 top-1/2 -translate-y-1/2 font-black text-white pointer-events-none ${lg ? "text-[11px]" : "text-[9px]"}`}
				>
					I
				</span>
			)}
			<span
				className="absolute bg-white rounded-full shadow-md transition-all duration-200"
				style={{
					width: lg ? 24 : 18,
					height: lg ? 24 : 18,
					top: lg ? 3 : 3,
					left: active ? (lg ? "calc(100% - 27px)" : "calc(100% - 21px)") : 3,
				}}
			/>
		</button>
	);
};

// ─── Slider ───────────────────────────────────────────────────────────────────
const DimmerSlider = ({ value, onChange, onChangeComplete, disabled, label, colors }) => {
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
					className="absolute top-0 text-[11px] font-bold text-white px-2 py-0.5 rounded-md pointer-events-none whitespace-nowrap"
					style={{
						left: `clamp(0px,calc(${pct}% - 22px),calc(100% - 44px))`,
						background: colors.primaryBrand,
					}}
				>
					{value}
					{!isSpeed ? "%" : ""}
				</div>
				<div className="relative h-1.5 rounded-full" style={{ background: colors.card3 }}>
					<div
						className="absolute left-0 top-0 h-full rounded-full"
						style={{
							width: `${pct}%`,
							background: `linear-gradient(90deg,${colors.primaryBrand},#E8B84B)`,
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
						className="absolute w-5 h-5 rounded-full bg-white -translate-y-1/2 top-1/2 pointer-events-none shadow-md"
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

// ─── Device Image ─────────────────────────────────────────────────────────────
const DeviceImage = ({ switchImage, switchType, isOn, colors }) => {
	if (switchImage)
		return (
			<img
				src={switchImage}
				alt="device"
				className="w-full h-40 object-contain"
				style={{ opacity: isOn ? 1 : 0.5 }}
			/>
		);
	if (switchType === LIGHT_DIMMER)
		return (
			<svg width="120" height="150" viewBox="0 0 140 165" fill="none">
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
			</svg>
		);
	if (switchType === FAN_CONTROL)
		return (
			<svg width="130" height="130" viewBox="0 0 140 140" fill="none">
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
	return (
		<svg width="110" height="150" viewBox="0 0 120 155" fill="none">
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

// ─── Schedule Row ─────────────────────────────────────────────────────────────
const ScheduleRow = ({ item, isFirst, onPress, onToggle, colors }) => {
	const durH = Math.floor((item.heatingduration || 0) / 60);
	const durM = Math.floor((item.heatingduration || 0) % 60);
	const isOn = item.toggle;
	const isActive = item.enable_disable === 1;
	return (
		<div
			className="rounded-2xl p-4 flex items-start gap-3 border cursor-pointer transition-all duration-150"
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
						{item.synced === false && <span className="text-red-500">⚠ Not synced</span>}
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
					{item.selectedtime ? fmtTime(item.selectedtime) : "--:--"}
				</p>
				<div className="flex gap-2">
					{DAYS_FULL.map((d, i) => {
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

// ─── Edit Switch View ─────────────────────────────────────────────────────────
const EditSwitchView = ({ switchData, filterList, onBack, onSave, colors }) => {
	const [name, setName] = useState(switchData?.switch_name || "");
	const [selectedType, setSelectedType] = useState(switchData?.switch_type || "");
	const [nameErr, setNameErr] = useState("");
	const [saving, setSaving] = useState(false);

	const validate = () => {
		if (!name.trim()) {
			setNameErr("Switch name is required");
			return false;
		}
		if (name.length > 25) {
			setNameErr("Max 25 characters");
			return false;
		}
		setNameErr("");
		return true;
	};

	const handleSubmit = async () => {
		if (!validate()) return;
		setSaving(true);
		await onSave({ ...switchData, switch_name: name.trim(), switch_type: selectedType });
		setSaving(false);
	};

	return (
		<div className="min-h-screen px-4 sm:px-6 pb-10" style={{ background: colors.background }}>
			<div className="flex items-center gap-3 pt-5 pb-6">
				<button
					onClick={onBack}
					className="w-9 h-9 rounded-xl border flex items-center justify-center text-lg flex-shrink-0 transition-opacity hover:opacity-70"
					style={{
						borderColor: colors.border,
						color: colors.textPrimary,
						background: colors.card2,
					}}
				>
					←
				</button>
				<div>
					<h2 className="text-xl font-extrabold" style={{ color: colors.textPrimary }}>
						Edit Switch
					</h2>
					<p className="text-xs mt-0.5" style={{ color: colors.textSecondary }}>
						Select the switch type controlled by this switch
					</p>
				</div>
			</div>
			<div className="max-w-lg">
				<div className="flex flex-col gap-1.5 mb-4">
					<label className="text-xs font-semibold" style={{ color: colors.textSecondary }}>
						Switch Name
					</label>
					<input
						value={name}
						onChange={(e) => setName(e.target.value)}
						placeholder="Enter switch name"
						maxLength={25}
						className="w-full px-3.5 py-2.5 rounded-xl border-[1.5px] text-[13px] outline-none"
						style={{
							borderColor: nameErr ? "#DC2626" : colors.border,
							color: colors.textPrimary,
							background: colors.secondary,
							fontFamily: "inherit",
						}}
					/>
					{nameErr && <span className="text-[11px] text-red-600 mt-0.5">{nameErr}</span>}
				</div>
				<div className="flex flex-col gap-1.5 mb-4">
					<label className="text-xs font-semibold" style={{ color: colors.textSecondary }}>
						Switch Type
					</label>
					<div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-2">
						{filterList.map((t) => (
							<div
								key={t.switch_type}
								onClick={() => setSelectedType(t.switch_type)}
								className="py-2 px-3 rounded-xl border-[1.5px] cursor-pointer text-xs font-semibold text-center transition-all"
								style={{
									borderColor: selectedType === t.switch_type ? colors.primaryBrand : colors.border,
									background: selectedType === t.switch_type ? colors.primaryLight : colors.secondary,
									color: selectedType === t.switch_type ? colors.primaryBrand : colors.textPrimary,
								}}
							>
								{t.type_name || t.switch_type}
							</div>
						))}
					</div>
				</div>
				<button
					onClick={handleSubmit}
					disabled={saving}
					className="w-full py-3.5 rounded-xl text-sm font-bold text-white mt-2 transition-opacity hover:opacity-90 disabled:opacity-60"
					style={{
						background: colors.primaryBrand,
						border: "none",
						fontFamily: "inherit",
						cursor: saving ? "not-allowed" : "pointer",
					}}
				>
					{saving ? "Saving…" : "Save Changes"}
				</button>
			</div>
		</div>
	);
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
export default function SwitchInfoScreen() {
	const { id } = useParams();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const { theme } = useTheme();
	const colors = theme.colors;

	// ── Decrypt route params ────────────────────────────────────────────────
	const routeParams = useMemo(() => (id ? decryptRouteId(id) : {}), [id]);
	const { serial_no, switch_id } = routeParams;
	console.warn("Route params:", routeParams);

	// ── Redux ───────────────────────────────────────────────────────────────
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
	const allConnection = useSelector((s) => s.deviceStatus_state?.connection);
	console.warn("Connectivity info:", connectivity, allConnection);
	const devRole = useSelector((s) => s.deviceDetails_state?.deviceRole?.[serial_no]);
	const appid = useSelector((s) => s.auth_state?.appid);
	const SchedulerData = useSelector((s) => s.schedule_state?.schedules?.[serial_no] || []);

	const energySavingMode = switchSetting?.energy_config_mode;
	const autoOnoffEnable = switchSetting?.auto_onoff_enable;

	const currentSwitch = panelInfo?.switches?.find((sw) => sw.switch_id === String(switch_id));
	const switch_index = panelInfo?.switches?.findIndex(
		(sw) => sw.switch_id === String(switch_id),
	);

	// ── Local state ─────────────────────────────────────────────────────────
	const [selectedSwitch, setSelectedSwitch] = useState(null);
	const [showMenu, setShowMenu] = useState(false);
	const [showEditView, setShowEditView] = useState(false);
	const [filterList, setFilterList] = useState([]);
	const [schedulePopUp, setSchedulePopUp] = useState(false);
	const [isMySchedule, setIsMySchedule] = useState(true);
	const [energyConsumed, setEnergyConsumed] = useState("");
	const [isProcessing, setIsProcessing] = useState(true);
	const [appLockOn, setAppLockOn] = useState(false);
	const [localLevel, setLocalLevel] = useState(DEFAULT_LIGHT_DIMMER);
	const [scheduleEditData, setScheduleEditData] = useState(null);
	const [createSchedule, setCreateSchedule] = useState(true);
	const [scheduleTypeStatus, setScheduleTypeStatus] = useState("ON");
	const [tab, setTab] = useState("yours");
	const [deviceData, setDeviceData] = useState(null);
	const [pageLoading, setPageLoading] = useState(true);

	const refreshTimerRef = useRef(null);

	// ── Variant helpers ─────────────────────────────────────────────────────
	const variant = getSwitchVariant(selectedSwitch);
	const isFan = variant === "fan";
	const isDimmer = variant === "dimmer";
	const isLoading = loading_status || false;
	const canControl = devRole == null || devRole === 1 || devRole === 2;

	const deviceInstallation = useMemo(() => getDeviceTimeZone(), []);

	// ── Init: fetch device data ─────────────────────────────────────────────
	useEffect(() => {
		if (!serial_no || !switch_id) return;
		const init = async () => {
			setPageLoading(true);
			const data = await getDeviceDataAPI(serial_no);
			if (data) {
				setDeviceData(data);
				const arr = [data];
				let settingsList = {},
					panelInfoList = {};
				arr.forEach((item) => {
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
				const sw = data.switches?.find((s) => String(s.switch_id) === String(switch_id));
				if (sw) {
					setSelectedSwitch(sw);
					setLocalLevel(sw.current_level ?? DEFAULT_LIGHT_DIMMER);
				}
			}
			setPageLoading(false);
		};
		init();
	}, [serial_no, switch_id]);

	// ── Sync switch from panelInfo ──────────────────────────────────────────
	useEffect(() => {
		if (currentSwitch) {
			setSelectedSwitch(currentSwitch);
			if (currentSwitch.current_level !== undefined) setLocalLevel(currentSwitch.current_level);
		}
	}, [currentSwitch]);

	// ── App lock sync ───────────────────────────────────────────────────────
	useEffect(() => {
		if (switchSetting?.app_switch_lock !== undefined)
			setAppLockOn(switchSetting.app_switch_lock);
	}, [switchSetting?.app_switch_lock]);

	// ── Active-time fetch ───────────────────────────────────────────────────
	const getSwitchDuration = useCallback(async () => {
		if (!switch_id || !serial_no) return;
		const now = getCurrentEpoch();
		const dayStart =
			PRODUCT_TYPE === "5"
				? getDayStartEpoch(now, deviceInstallation?.timezone)
				: getDayStartEpoch(now);
		const payload = {
			device_id: deviceData?.device_Id || serial_no,
			switchId: Number(switch_id),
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
	}, [switch_id, serial_no, deviceData, deviceInstallation]);

	const scheduleRefresh = useCallback(() => {
		clearTimeout(refreshTimerRef.current);
		refreshTimerRef.current = setTimeout(getSwitchDuration, 5000);
	}, [getSwitchDuration]);

	// ── dimmerControlUpdate ─────────────────────────────────────────────────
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
		appEventEmitter.on("dimmer_control_update", dimmerControlUpdate);
		return () => {
			appEventEmitter.off("refresh_analytics_update_status", scheduleRefresh);
			appEventEmitter.off("dimmer_control_update", dimmerControlUpdate);
			clearTimeout(refreshTimerRef.current);
		};
	}, []);

	// ── ON/OFF ──────────────────────────────────────────────────────────────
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
			toastError("You don't have permission.");
			return;
		}
		setONPanel(switch_id, !onOffStatus, { device_Id: deviceData?.device_Id });
	}, [appLockOn, connectivity, isLoading, devRole, onOffStatus, switch_id, deviceData]);

	// ── Slider handlers ─────────────────────────────────────────────────────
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

	// ── Schedule toggle ─────────────────────────────────────────────────────
	const handleToggleSchedule = useCallback(
		(item) => {
			if (!item.toggle) return;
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
			}
		},
		[onOffStatus, handleOnOff],
	);

	// ── Menu actions ────────────────────────────────────────────────────────
	const handleMenuAction = async (idx) => {
		setShowMenu(false);
		if (idx === 0) {
			const res = await apiService({ method: "get", url: "admin/get-switch-types", data: "" });
			if (res?.status >= 200 && res?.status <= 299) {
				setFilterList(res.data.SwitchTypes || []);
				setShowEditView(true);
			}
		} else if (idx === 1) {
			navigate("/settings/timer", {
				state: { voltageType: "DurationForOn", serial_no, relay_id: switch_id, access: devRole },
			});
		} else if (idx === 2) {
			navigate("/settings/switch-lock", {
				state: { voltageType: "SwitchLock", serial_no, relay_id: switch_id, access: devRole },
			});
		}
	};

	// ── Edit switch save ────────────────────────────────────────────────────
	const switchInfoSave = async (val) => {
		const res = await apiService({
			url: "devices/updateSwitchName",
			method: "patch",
			data: {
				device_id: deviceData?.device_Id,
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
			setShowEditView(false);
		}
	};

	// ── Navigate analytics ──────────────────────────────────────────────────
	const handleNavigateAnalytics = () => {
		dispatch(
			setAnalyticsCard({
				cardData: "duration",
				refreshTimer: 0,
				device_id: deviceData?.device_Id,
				switchId: switch_id,
				device_name: panelInfo?.name,
				switch_name: selectedSwitch?.switch_name,
			}),
		);
		navigate("/active-duration");
	};

	// ── Schedule list filter ────────────────────────────────────────────────
	const filteredSchedule = useMemo(
		() =>
			(SchedulerData || []).filter((item) =>
				tab === "yours"
					? item.relay_id === switch_id && item.appid === appid
					: item.relay_id === switch_id && item.appid !== appid,
			),
		[SchedulerData, tab, switch_id, appid],
	);

	// ── Time helpers for schedule popup ────────────────────────────────────
	const now = new Date();
	const popupDefaults = {
		CurrentHours: now.getHours() % 12 || 12,
		currentMinutes: now.getMinutes(),
		currentAMPM: now.getHours() >= 12 ? "PM" : "AM",
		endHours: (now.getHours() + 1) % 12 || 12,
		endMinutes: now.getMinutes(),
		endAMPM: now.getHours() + 1 >= 12 ? "PM" : "AM",
	};

	const switchImageUrl = selectedSwitch?.switch_image
		? `${BASEURL}devices/download-switch-image?file_name=${selectedSwitch.switch_image}`
		: null;

	// ── EDIT VIEW ────────────────────────────────────────────────────────────
	if (showEditView) {
		return (
			<EditSwitchView
				switchData={selectedSwitch}
				filterList={filterList}
				onBack={() => setShowEditView(false)}
				onSave={switchInfoSave}
				colors={colors}
			/>
		);
	}

	// ── PAGE LOADING ─────────────────────────────────────────────────────────
	if (pageLoading) {
		return (
			<div
				className="min-h-screen flex items-center justify-center"
				style={{ background: colors.background }}
			>
				<div className="flex flex-col items-center gap-4">
					<div
						className="w-10 h-10 rounded-full border-[3px] border-t-transparent animate-spin"
						style={{ borderColor: colors.primaryBrand, borderTopColor: "transparent" }}
					/>
					<p className="text-sm font-medium" style={{ color: colors.textSecondary }}>
						Loading device…
					</p>
				</div>
			</div>
		);
	}

	// ── MAIN VIEW ─────────────────────────────────────────────────────────────
	return (
		<div
			className="min-h-screen"
			style={{ background: colors.background, fontFamily: "'DM Sans',sans-serif" }}
		>
			{/* ── Three-dot Menu overlay ── */}
			{showMenu && (
				<div
					className="fixed inset-0 z-50 bg-black/20 flex justify-end items-start"
					onClick={() => setShowMenu(false)}
				>
					<div
						className="mt-[60px] mr-4 rounded-2xl shadow-xl min-w-[180px] overflow-hidden"
						style={{ background: colors.secondary }}
						onClick={(e) => e.stopPropagation()}
					>
						{[
							{ icon: "✏️", label: "Edit" },
							{ icon: "⏱️", label: "Timer" },
							{ icon: "🔒", label: "Switch Lock" },
						].map((item, i) => (
							<button
								key={i}
								onClick={() => handleMenuAction(i)}
								className="w-full flex items-center gap-2.5 px-4 py-3.5 text-[13px] text-left hover:opacity-80 transition-opacity"
								style={{
									background: "none",
									border: "none",
									color: colors.textPrimary,
									fontFamily: "inherit",
									cursor: "pointer",
								}}
							>
								<span>{item.icon}</span>
								<span>{item.label}</span>
							</button>
						))}
					</div>
				</div>
			)}

			{/* ── Schedule Popup ── */}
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
					createSchedule={createSchedule}
					brandColor={colors.primaryBrand}
					{...popupDefaults}
					save={(u, i, id) => {
						/* dispatch schedule save action here */ setSchedulePopUp(false);
					}}
					todelete={(i, id) => {
						/* dispatch schedule delete action here */ setSchedulePopUp(false);
					}}
				/>
			)}

			{/* ── Page Header ── */}
			<div
				className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 pt-5 pb-0 sticky top-0 z-30"
				style={{ background: colors.background }}
			>
				<div className="flex items-center gap-3">
					<button
						onClick={() => navigate(-1)}
						className="w-9 h-9 rounded-xl border flex items-center justify-center flex-shrink-0 hover:opacity-70 transition-opacity"
						style={{
							borderColor: colors.border,
							color: colors.textPrimary,
							background: colors.card2,
						}}
					>
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="currentColor"
							strokeWidth="2.5"
						>
							<path d="M15 18l-6-6 6-6" />
						</svg>
					</button>
					<div>
						<h1
							className="text-xl sm:text-2xl font-extrabold leading-tight"
							style={{ color: colors.textPrimary }}
						>
							{selectedSwitch?.switch_name || "Device"}
						</h1>
						<p className="text-xs mt-0.5" style={{ color: colors.textSecondary }}>
							{panelInfo?.name || "Monitor, control, and automate your building systems"}
						</p>
					</div>
				</div>
				<div className="flex items-center gap-2.5">
					{canControl && (
						<button
							onClick={handleNavigateAnalytics}
							className="flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold text-white hover:opacity-90 transition-opacity"
							style={{ background: colors.primaryBrand }}
						>
							📈 <span className="hidden sm:inline">View Analytics</span>
							<span className="sm:hidden">Analytics</span>
						</button>
					)}
					{canControl && (
						<button
							onClick={() => setShowMenu((p) => !p)}
							className="w-9 h-9 rounded-xl border flex items-center justify-center hover:opacity-70 transition-opacity"
							style={{
								borderColor: colors.border,
								color: colors.textPrimary,
								background: colors.card2,
							}}
						>
							<svg width="4" height="18" viewBox="0 0 4 20" fill={colors.textPrimary}>
								<circle cx="2" cy="2" r="2" />
								<circle cx="2" cy="10" r="2" />
								<circle cx="2" cy="18" r="2" />
							</svg>
						</button>
					)}
				</div>
			</div>

			{/* ── Two-column grid ── */}
			<div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 sm:gap-5 px-4 sm:px-6 pt-4 pb-12 items-start">
				{/* ── LEFT COLUMN ── */}
				<div className="flex flex-col gap-4">
					{/* HERO CARD */}
					<div
						className="rounded-[32px] overflow-hidden border flex flex-col sm:flex-row"
						style={{ background: colors.secondary, borderColor: colors.border }}
					>
						{/* Device image section */}
						<div
							className="flex-shrink-0 flex items-center justify-center p-6 sm:w-56 relative"
							style={{ background: colors.activeCard }}
						>
							{isLoading && (
								<div className="absolute inset-0 flex items-center justify-center bg-white/50 z-10">
									<div
										className="w-8 h-8 rounded-full border-[3px] border-t-transparent animate-spin"
										style={{ borderColor: colors.primaryBrand, borderTopColor: "transparent" }}
									/>
								</div>
							)}
							<div style={{ opacity: connectivity ? 1 : 0.4 }}>
								<DeviceImage
									switchImage={switchImageUrl}
									switchType={selectedSwitch?.switch_type}
									isOn={onOffStatus || false}
									colors={colors}
								/>
							</div>
							{!connectivity && (
								<div className="absolute bottom-2 left-0 right-0 text-center">
									<span className="text-[11px] font-semibold" style={{ color: colors.red }}>
										⚠ Connection lost
									</span>
								</div>
							)}
						</div>

						{/* Info section */}
						<div className="flex-1 p-5 sm:p-7 flex flex-col gap-4">
							{/* Name + panel + badges */}
							<div className="flex items-start justify-between">
								<div>
									<h2
										className="text-xl font-extrabold leading-tight"
										style={{ color: colors.textPrimary }}
									>
										{selectedSwitch?.switch_name || "Device"}
									</h2>
									<p className="text-[13px] mt-0.5" style={{ color: colors.textSecondary }}>
										{panelInfo?.name}
									</p>
									{/* Badges */}
									{energySavingMode ? (
										<div
											className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-[12px] font-semibold"
											style={{ background: colors.greenLight, color: colors.green }}
										>
											<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
												<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
											</svg>
											Energy Saving
										</div>
									) : autoOnoffEnable ? (
										<div
											className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full text-[12px] font-semibold"
											style={{ background: colors.blueVeryLight, color: colors.blue }}
										>
											🌡️ Temperature Mode
										</div>
									) : null}
								</div>
								{/* ON/OFF toggle top-right */}
								<div className="flex flex-col items-center gap-1">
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
											<span className="text-[10px] font-semibold" style={{ color: colors.red }}>
												Offline
											</span>
										</div>
									)}
									{appLockOn && (
										<span title="App switch locked" className="text-base">
											🔒
										</span>
									)}
								</div>
							</div>

							{/* Level badge (fan / dimmer) */}
							{(isFan || isDimmer) && (
								<div>
									<p
										className="text-5xl font-black leading-none mb-1"
										style={{ color: colors.primaryBrand }}
									>
										{isDimmer ? `${localLevel}%` : localLevel}
									</p>
									<p
										className="text-[11px] font-semibold uppercase tracking-widest"
										style={{ color: colors.primaryBrand }}
									>
										{isDimmer ? "Brightness" : "Speed Level"}
									</p>
								</div>
							)}

							{/* Active time row */}
							<div
								className="flex items-center justify-between p-3 rounded-2xl"
								style={{ background: colors.cardActive }}
							>
								<div className="flex items-center gap-3">
									<div
										className="w-8 h-8 rounded-xl flex items-center justify-center"
										style={{ background: colors.primaryBrand + "22" }}
									>
										<svg
											width="16"
											height="16"
											viewBox="0 0 24 24"
											fill="none"
											stroke={colors.primaryBrand}
											strokeWidth="2"
										>
											<circle cx="12" cy="12" r="10" />
											<path d="M12 6v6l4 2" />
										</svg>
									</div>
									<div>
										<p className="text-[11px] font-medium" style={{ color: colors.textSecondary }}>
											Active Today
										</p>
										<p className="text-lg font-extrabold" style={{ color: colors.green }}>
											{isProcessing ? "Fetching…" : energyConsumed || "—"}
										</p>
									</div>
								</div>
								<button
									onClick={handleNavigateAnalytics}
									className="flex items-center gap-1 text-[13px] font-semibold hover:opacity-70 transition-opacity"
									style={{
										background: "none",
										border: "none",
										color: colors.primaryBrand,
										cursor: "pointer",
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
						</div>
					</div>

					{/* DIMMER / FAN SLIDER */}
					{(isDimmer || isFan) && (
						<DimmerSlider
							value={localLevel}
							onChange={onSliderChange}
							onChangeComplete={onSliderCommit}
							disabled={!connectivity || !onOffStatus || !canControl}
							label={isDimmer ? "Brightness" : "Speed"}
							colors={colors}
						/>
					)}

					{/* METRICS */}
					<div className="grid grid-cols-3 gap-3">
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
										: "0.9kW",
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
								className="rounded-2xl p-4 flex flex-col items-center gap-2 border"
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
								<span className="text-xl font-extrabold" style={{ color: colors.textPrimary }}>
									{s.val}
								</span>
							</div>
						))}
					</div>
				</div>

				{/* ── RIGHT COLUMN: SMART SCHEDULE ── */}
				<div
					className="rounded-2xl p-5 flex flex-col gap-3.5 border lg:sticky lg:top-[80px]"
					style={{
						background: colors.secondary,
						borderColor: colors.border,
						maxHeight: "calc(100vh - 120px)",
						overflowY: "auto",
					}}
				>
					<h2 className="text-lg font-extrabold" style={{ color: colors.textPrimary }}>
						Smart Schedule
					</h2>

					{/* Yours / Others tab */}
					<div className="flex rounded-xl p-1 gap-1" style={{ background: colors.card2 }}>
						{[
							["yours", "Yours"],
							["others", "Others"],
						].map(([k, l]) => {
							const active = tab === k;
							return (
								<button
									key={k}
									onClick={() => setTab(k)}
									className="flex-1 py-2 rounded-[10px] text-[13px] font-semibold transition-all duration-200"
									style={{
										background: active ? colors.primaryBrand : "transparent",
										color: active ? "#fff" : colors.textSecondary,
										border: "none",
										fontFamily: "inherit",
										cursor: "pointer",
									}}
								>
									{l}
								</button>
							);
						})}
					</div>

					{/* Schedule list */}
					<div className="flex flex-col gap-2.5 flex-1">
						{filteredSchedule.length === 0 ? (
							<div className="text-center py-10 flex flex-col items-center">
								<div className="text-3xl mb-2">📅</div>
								<p className="text-[13px]" style={{ color: colors.textSecondary }}>
									No schedules yet
								</p>
							</div>
						) : (
							filteredSchedule.map((item, i) => (
								<ScheduleRow
									key={`${item.id}-${i}`}
									item={item}
									isFirst={i === 0}
									colors={colors}
									onPress={() => {
										if (item.appid === appid) {
											setScheduleEditData(item);
											setCreateSchedule(false);
											setScheduleTypeStatus(item.endAction ? "OFF" : "ON");
											setSchedulePopUp(true);
										} else toastError("Cannot modify another user's schedule");
									}}
									onToggle={() => {
										if (item.appid === appid) handleToggleSchedule(item);
										else toastError("Cannot modify another user's schedule");
									}}
								/>
							))
						)}
					</div>

					{/* Add Schedule button */}
					{canControl && (
						<button
							onClick={() => {
								setScheduleEditData(null);
								setCreateSchedule(true);
								setSchedulePopUp(true);
							}}
							className="w-full py-3.5 rounded-xl text-[14px] font-bold text-white flex items-center justify-center gap-2 mt-1 hover:opacity-90 transition-opacity"
							style={{
								background: colors.primaryBrand,
								border: "none",
								fontFamily: "inherit",
								cursor: "pointer",
							}}
						>
							<svg
								width="14"
								height="14"
								viewBox="0 0 24 24"
								fill="none"
								stroke="#fff"
								strokeWidth="2.5"
							>
								<path d="M12 5v14M5 12h14" />
							</svg>
							Add Schedule
						</button>
					)}
				</div>
			</div>
		</div>
	);
}
