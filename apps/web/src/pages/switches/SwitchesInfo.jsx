/**
 * SwitchInfoScreen.jsx  (Web — React + Tailwind CSS)
 *
 * ALL schedule functions are exact ports of mobile Scheduler.js.
 * Differences from previous web version that are now fixed:
 *
 *  1. SchedulerCreation  — hh/mm now use getHours()/getMinutes() (local), not UTC
 *                        — selectedtime stores currentDate (Date object) matching mobile
 *                        — PT5: scheduleEdit(createdSchedule, true) ← useTimezone=true
 *
 *  2. toggleSwitch       — Now matches mobile PT5 branch exactly:
 *                          toggle==true → check isRunning dialog, then disable + toast
 *                          toggle==false → setOnCreate(false) + scheduleEdit (no dialog)
 *
 *  3. fetchData          — Always uses getDeviceTimeZone()+getDateInTimezone() for date
 *                          comparison (web is always PT5, matches mobile PT5 branch)
 *
 *  4. onsaving           — Uses scheduleTemp.find() matching mobile exactly
 *                        — Shows success toasts like mobile
 *
 *  5. handledelete       — Shows toast on delete like mobile
 *
 *  6. onDataChange       — Now reads from scheduledata directly (no arg), matching mobile
 *
 *  7. syncDevice timeout — Auto-clears after 5s via useEffect, matching mobile
 *
 *  8. normal_Schedule    — Calls checkAuto_tempONOFF first, then max check, then SchedulerCreation
 *
 *  9. SchedulePopUpComponent — hh/mm stored as LOCAL hours (getHours/getMinutes), not UTC
 *
 * 10. checkAuto_tempONOFF  — Added (was missing in web)
 *
 * 11. scheduleRefresh     — Now actually calls getSwitchDuration after 5s timeout
 */

import { useState, useEffect, useRef, useCallback, useMemo, useLayoutEffect } from "react";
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
	BASEURL,
	get_existing_all_index,
	get_new_index,
	queryAlaram,
	setAlram,
	calculateEndTimeFromDuration,
	convertToTimezone,
	getDateInTimezone,
	storage,
	saveConsole,
	setlastSchedule_Synced,
	getlastSchedule_Synced,
	createNotify,
} from "@packages/shared";
import { sendSocketIOMessage } from "@packages/shared/src/commonService/messageTransfer/sendSocketIOMessage";
import DialogService from "../../components/PopUpComponent/popUpClass";
import {
	CONSOLE_MODE,
	DEFAULT_LIGHT_DIMMER,
	FAN_CONTROL,
	INSTANT_DIMMER_FLAG,
	LIGHT_DIMMER,
	LOG_TYPE,
	MODULE_NUMBER,
} from "@packages/shared/src/commonService/commonConfiguration/commonConstants";
import { DEVICEID_SECRET_KEY } from "../../constant";
import SchedulePopUpComponent from "../../components/switchInfo/SchedulePopupComponent";
import MetricsDisplay from "../../components/switchInfo/MetricsDisplay";
import Toggle from "../../components/common/Toggle";
import DeviceDetailCard from "./DeviceDetailCard";
import ScheduleRow from "./ScheduleRow";
import SmartScheduleSection from "./ScheduleList";
import { FONT } from "../../config/fontConfig";

// ─── Constants ────────────────────────────────────────────────────────────────
const BRAND = "#C9A35F";
const BRAND_LIGHT = "#F5EDD8";
const STORAGE_KEY = "ScheduleConfig";
const PRODUCT_TYPE = "5"; // web is always PT5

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
function decryptRouteId(id) {
	try {
		const bytes = CryptoJS.AES.decrypt(decodeURIComponent(id), DEVICEID_SECRET_KEY);
		return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
	} catch {
		return {};
	}
}
function getSwitchVariant(sw) {
	const t = sw?.switch_type;
	if (t === FAN_CONTROL) return "fan";
	if (t === LIGHT_DIMMER) return "dimmer";
	return "switch";
}

// ─── SVGs ─────────────────────────────────────────────────────────────────────
function LightDimmerSVG({ isOn }) {
	return (
		<svg width="130" height="160" viewBox="0 0 160 200" fill="none">
			<defs>
				<linearGradient
					id="bodyGradSI"
					x1="42"
					y1="50"
					x2="118"
					y2="145"
					gradientUnits="userSpaceOnUse"
				>
					<stop offset="0%" stopColor="#E8D5B0" />
					<stop offset="40%" stopColor="#D4B896" />
					<stop offset="100%" stopColor="#A07848" />
				</linearGradient>
				<radialGradient id="glowGradSI" cx="50%" cy="100%" r="60%">
					<stop offset="0%" stopColor="#FFD580" stopOpacity="0.8" />
					<stop offset="100%" stopColor="#FFD580" stopOpacity="0" />
				</radialGradient>
			</defs>
			<ellipse cx="80" cy="155" rx="38" ry="10" fill="#C8A96E" opacity="0.35" />
			<line
				x1="80"
				y1="10"
				x2="80"
				y2="52"
				stroke="#C8A96E"
				strokeWidth="2.5"
				strokeLinecap="round"
			/>
			<ellipse cx="80" cy="54" rx="36" ry="9" fill="#D4B896" />
			<path d="M44 54 Q36 105 56 130 Q80 148 104 130 Q124 105 116 54 Z" fill="url(#bodyGradSI)" />
			<path
				d="M55 60 Q50 100 62 120"
				stroke="rgba(255,255,255,0.22)"
				strokeWidth="4"
				strokeLinecap="round"
			/>
			<ellipse
				cx="80"
				cy="135"
				rx="11"
				ry="14"
				fill={isOn ? "#FFD580" : "#E5C97A"}
				opacity={isOn ? 1 : 0.5}
			/>
			{isOn && <ellipse cx="80" cy="148" rx="32" ry="20" fill="url(#glowGradSI)" />}
		</svg>
	);
}
function FanSVG() {
	return (
		<svg width="110" height="110" viewBox="0 0 140 140" fill="none">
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
function DeviceImageFallback({ switchType, isOn }) {
	if (switchType === LIGHT_DIMMER) return <LightDimmerSVG isOn={isOn} />;
	if (switchType === FAN_CONTROL) return <FanSVG />;
	return (
		<svg width="90" height="120" viewBox="0 0 120 155" fill="none">
			<defs>
				<linearGradient id="sg2SI" x1="30" y1="10" x2="90" y2="110" gradientUnits="userSpaceOnUse">
					<stop offset="0%" stopColor="#E8C880" />
					<stop offset="50%" stopColor="#C8A96E" />
					<stop offset="100%" stopColor="#A07848" />
				</linearGradient>
			</defs>
			<rect x="30" y="10" width="60" height="100" rx="30" fill="url(#sg2SI)" />
			<rect x="38" y="18" width="18" height="55" rx="9" fill="rgba(255,255,255,.18)" />
			<ellipse cx="60" cy="110" rx="30" ry="8" fill="#B8964A" />
			<circle cx="60" cy="120" r="6" fill={isOn ? "#22C55E" : "#9CA3AF"} />
		</svg>
	);
}

function DimmerSlider({ value, onChange, onChangeComplete, disabled, label }) {
	const isSpeed = label === "Speed";
	const max = isSpeed ? 5 : 100;
	const pct = isSpeed ? (value / 5) * 100 : value;
	return (
		<div className="rounded-3xl p-5 bg-white border border-[#E8E2D8]">
			<p className="text-[13px] font-semibold text-[#8A8A8E] mb-4">{label} adjustment</p>
			<div className="relative h-2 rounded-full bg-[#E8E2D8]">
				<div
					className="absolute left-0 top-0 h-full rounded-full"
					style={{
						width: `${pct}%`,
						background: `linear-gradient(90deg,${BRAND},#E8B84B)`,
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
					className="absolute inset-0 w-full h-full opacity-0"
					style={{ cursor: disabled ? "not-allowed" : "pointer" }}
				/>
				<div
					className="absolute w-6 h-6 rounded-full bg-white -translate-y-1/2 top-1/2 pointer-events-none"
					style={{
						left: `calc(${pct}% - 12px)`,
						border: `3px solid ${BRAND}`,
						boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
						opacity: disabled ? 0.4 : 1,
					}}
				/>
			</div>
		</div>
	);
}

function EditSwitchView({ switchData, filterList, onBack, onSave }) {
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
		<div className="min-h-screen px-6 pb-10" style={{ background: "#F0EDE8" }}>
			<div className="flex items-center gap-3 pt-5 pb-6">
				<button
					onClick={onBack}
					className="w-9 h-9 rounded-xl border border-[#E8E2D8] bg-white flex items-center justify-center hover:opacity-70 cursor-pointer"
				>
					←
				</button>
				<div>
					<h2 className="text-xl font-extrabold text-[#1C1C1E]">Edit Switch</h2>
					<p className="text-xs mt-0.5 text-[#8A8A8E]">
						Select the switch type controlled by this switch
					</p>
				</div>
			</div>
			<div className="max-w-lg">
				<div className="flex flex-col gap-1.5 mb-4">
					<label className="text-xs font-semibold text-[#8A8A8E]">Switch Name</label>
					<input
						value={name}
						onChange={(e) => setName(e.target.value)}
						placeholder="Enter switch name"
						maxLength={25}
						className="w-full px-3.5 py-2.5 rounded-xl text-[13px] outline-none text-[#1C1C1E] bg-white"
						style={{
							border: `1.5px solid ${nameErr ? "#DC2626" : "#E8E2D8"}`,
							fontFamily: "inherit",
						}}
					/>
					{nameErr && <span className="text-[11px] text-red-600">{nameErr}</span>}
				</div>
				<div className="flex flex-col gap-1.5 mb-4">
					<label className="text-xs font-semibold text-[#8A8A8E]">Switch Type</label>
					<div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-2">
						{filterList.map((t) => (
							<div
								key={t.switch_type}
								onClick={() => setSelectedType(t.switch_type)}
								className="py-2 px-3 rounded-xl cursor-pointer text-xs font-semibold text-center transition-all"
								style={{
									border: `1.5px solid ${selectedType === t.switch_type ? BRAND : "#E8E2D8"}`,
									background: selectedType === t.switch_type ? BRAND_LIGHT : "#fff",
									color: selectedType === t.switch_type ? BRAND : "#1C1C1E",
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
					className="w-full py-3.5 rounded-xl text-sm font-bold text-white mt-2 hover:opacity-90 disabled:opacity-60 cursor-pointer border-0 outline-none"
					style={{ background: BRAND, fontFamily: "inherit" }}
				>
					{saving ? "Saving…" : "Save Changes"}
				</button>
			</div>
		</div>
	);
}

// ═════════════════════════════════════════════════════════════════════════════
//  MAIN COMPONENT
// ═════════════════════════════════════════════════════════════════════════════
export default function SwitchInfoScreen() {
	const { id } = useParams();
	const navigate = useNavigate();
	const dispatch = useDispatch();
	const { theme } = useTheme();

	const routeParams = useMemo(() => (id ? decryptRouteId(id) : {}), [id]);
	const { serial_no, switch_id } = routeParams;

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

	const energySavingMode = switchSetting?.energy_config_mode;
	const autoOnoffEnable = switchSetting?.auto_onoff_enable;
	const currentSwitch = panelInfo?.switches?.find((sw) => sw.switch_id === String(switch_id));

	const [selectedSwitch, setSelectedSwitch] = useState(null);
	const [deviceData, setDeviceData] = useState(null);
	const [pageLoading, setPageLoading] = useState(true);
	const [localLevel, setLocalLevel] = useState(DEFAULT_LIGHT_DIMMER);
	const [appLockOn, setAppLockOn] = useState(false);
	const [energyConsumed, setEnergyConsumed] = useState("");
	const [isProcessing, setIsProcessing] = useState(true);

	// ── Schedule state — mirrors Scheduler.js variable names exactly ────────
	const [scheduledata, setScheduledata] = useState([]);
	const [schedulePopUp, setSchedulePopUp] = useState(false);
	const [scheduleEditData, setScheduleEditData] = useState({});
	const [editIndex, setEditIndex] = useState(null);
	const [onCreate, setOnCreate] = useState(false);
	const [scheduleType, setScheduleType] = useState(""); // mirrors mobile initial ""
	const [tab, setTab] = useState("yours"); // 0=yours, 1=others in mobile
	const [syncDevice, setSyncDevice] = useState(false);

	// mirrors mobile: useState() with no initial value (undefined)
	const [ScrollAutoHours, setScrollAutoHours] = useState();
	const [ScrollAutoMinutes, setScrollAutoMinutes] = useState();
	const [ScrollAutoAMPM, setScrollAutoAMPM] = useState();
	const [endHours, setEndhours] = useState("");
	const [endMinutes, setEndMinutes] = useState("");
	const [endAMPM, setEndAMPM] = useState("");

	const [showMenu, setShowMenu] = useState(false);
	const [showEditView, setShowEditView] = useState(false);
	const [filterList, setFilterList] = useState([]);

	const refreshTimerRef = useRef(null);
	const max_alaram =
		deviceData?.max_alaram_supported > 0 ? deviceData.max_alaram_supported : 16;
	// mirrors mobile: userid = allDevices?.app_id ? allDevices.app_id : 0
	const userid = appid || deviceData?.app_id || 0;
	const deviceInstallation = useMemo(() => getDeviceTimeZone(), []);

	const variant = getSwitchVariant(selectedSwitch);
	const isFan = variant === "fan";
	const isDimmer = variant === "dimmer";
	const isLoading = loading_status || false;
	const canControl = devRole == null || devRole === 1 || devRole === 2;

	// ── Init ─────────────────────────────────────────────────────────────────
	useEffect(() => {
		if (!serial_no || !switch_id) return;
		const init = async () => {
			setPageLoading(true);
			const data = await getDeviceDataAPI(serial_no);
			if (data) {
				setDeviceData(data);
				let settingsList = {},
					panelInfoList = {};
				[data].forEach((item) => {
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
			await getSwitchDuration(data?.device_Id, switch_id);
		};
		init();
	}, [serial_no, switch_id]);

	useEffect(() => {
		if (currentSwitch) {
			setSelectedSwitch(currentSwitch);
			if (currentSwitch.current_level !== undefined) setLocalLevel(currentSwitch.current_level);
		}
	}, [currentSwitch]);

	useEffect(() => {
		if (switchSetting?.app_switch_lock !== undefined)
			setAppLockOn(switchSetting.app_switch_lock);
	}, [switchSetting?.app_switch_lock]);

	// ─────────────────────────────────────────────────────────────────────────
	//  SCHEDULE FUNCTIONS — exact port of mobile Scheduler.js
	// ─────────────────────────────────────────────────────────────────────────

	/**
	 * fetchData — mirrors mobile fetchData()
	 * Web is always PT5, so always uses getDeviceTimeZone()+getDateInTimezone()
	 * for the expiry-check date (mobile PT5 branch).
	 */
	const fetchData = useCallback(async () => {
		const scheduleconfig = getScheduleConfig();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "4",
			`LOCAL STORAGE SCHEDULE DATA ${JSON.stringify(scheduleconfig)}`,
		);

		if (scheduleconfig && scheduleconfig[serial_no]) {
			let scheduleTemp = scheduleconfig[serial_no]; // mobile doesn't spread here
			let date = new Date();

			// PT5 branch from mobile
			const timeZone = getDeviceTimeZone();
			const ZoneDate = getDateInTimezone(date, timeZone?.timezone);
			date = ZoneDate.originalDate;

			scheduleTemp.forEach((element, index) => {
				const time = element.selectedtime;
				let t1 = new Date(time);
				t1.setSeconds(10);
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

	/**
	 * Storetime — mirrors mobile Storetime()
	 */
	const Storetime = useCallback(async () => {
		if (scheduledata != null) {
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

	/**
	 * acksetup — mirrors mobile acksetup() exactly
	 */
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
					saveConsole(LOG_TYPE[1], CONSOLE_MODE[6], "MAXIMUM SCHEDULE EXISTS", "");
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
					`RETRIEVING SCHEDULE DATA FROM THE APPLICATION LOCAL STORAGE ${JSON.stringify(scheduleTemps)}`,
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

	/**
	 * setSchedule_device — mirrors mobile setSchedule_device()
	 * Mobile reads from scheduledata state directly (not passed as arg)
	 */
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
			`MSG_ID 19 SET_MSG FRAME ${JSON.stringify(frame)} DATA: ${JSON.stringify(msgData)} TRANCACT: ${JSON.stringify(trancact)}`,
		);

		sendSocketIOMessage(
			frame,
			serial_no,
			undefined,
			undefined,
			undefined,
			"19",
			trancact,
			msgData,
		);
	}, [scheduledata, userid, serial_no]);

	/**
	 * onDataChange — mirrors mobile onDataChange() exactly
	 * Mobile reads scheduledata from state, not from parameter.
	 */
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

	/**
	 * mirrors mobile useEffect([scheduledata]) → Storetime() + onDataChange()
	 */
	useEffect(() => {
		Storetime();
		onDataChange();
	}, [scheduledata]);

	/**
	 * syncDevice auto-clear — mirrors mobile useEffect([syncdevice])
	 */
	useEffect(() => {
		let is_mount = true;
		let timeout = 0;
		if (syncDevice) {
			timeout = 5000;
			setTimeout(() => {
				if (is_mount) setSyncDevice(false);
			}, timeout);
		}
		return () => {
			is_mount = false;
		};
	}, [syncDevice]);

	/**
	 * Event listeners — mirrors mobile useEffect([]) in Scheduler
	 */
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

	// ── Analytics ────────────────────────────────────────────────────────────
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
				timezone: deviceInstallation?.timezone || "",
			};
			const res = await getSwitchDurationAPI(payload, deviceData);
			if (res) setEnergyConsumed(displayValue(res?.duration));
			setIsProcessing(false);
		},
		[switch_id, serial_no, deviceData, deviceInstallation],
	);

	// mirrors mobile: refreshAnalyticsStatus = clearTimeout + setTimeout(getSwitchDuration, 5000)
	const scheduleRefresh = useCallback(() => {
		clearTimeout(refreshTimerRef.current);
		refreshTimerRef.current = setTimeout(
			() => getSwitchDuration(deviceData?.device_Id, switch_id),
			5000,
		);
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
		appEventEmitter.on("dimmer_control_update", dimmerControlUpdate);
		return () => {
			appEventEmitter.off("refresh_analytics_update_status", scheduleRefresh);
			appEventEmitter.off("dimmer_control_update", dimmerControlUpdate);
			clearTimeout(refreshTimerRef.current);
		};
	}, []);

	// ── ON/OFF ───────────────────────────────────────────────────────────────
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
		setONPanel(switch_id, !onOffStatus, deviceData);
	}, [appLockOn, connectivity, isLoading, devRole, onOffStatus, switch_id, deviceData]);

	// ── Slider ───────────────────────────────────────────────────────────────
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

	// ─────────────────────────────────────────────────────────────────────────
	//  SCHEDULE LOGIC — exact port of mobile Scheduler.js
	// ─────────────────────────────────────────────────────────────────────────

	/** applyTimeToUI — mirrors mobile applyTimeToUI() */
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

	/**
	 * scheduleEdit — mirrors mobile scheduleEdit() + getHourMinute()
	 * PT5 (useTimezone=true): uses getDeviceTimeZone + convertToTimezone
	 * non-PT5 (useTimezone=false): uses new Date().getHours()/getMinutes()
	 */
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

	/**
	 * onsaving — mirrors mobile onsaving() exactly
	 * Uses scheduleTemp.find() (not findIndex) matching mobile
	 * Shows toasts matching mobile
	 */
	const onsaving = useCallback(
		(data, index, id) => {
			setSchedulePopUp(false);
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "43",
				`SCHEDULE TO BE SAVED: ${JSON.stringify(data)} INDEX: ${index} ONCREATE: ${id + " " + onCreate}`,
			);

			let scheduleTemp = scheduledata ? [...scheduledata] : [];
			if (onCreate) {
				scheduleTemp.push(data);
			} else {
				// mirrors mobile exactly: .find() with mutation
				scheduleTemp.find((ele, indexx) => {
					if (ele.appid == userid && index == ele.index) {
						scheduleTemp[indexx] = data;
					}
				});
			}
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "44",
				`SCHEDULES AFTER SAVED: ${JSON.stringify(scheduleTemp)}`,
			);
			setScheduledata(scheduleTemp);
			// mirrors mobile toasts
			if (onCreate) toastError("Schedule Added successfully");
			else toastError("Schedule saved successfully");
		},
		[onCreate, userid, scheduledata],
	);

	/**
	 * handledelete — mirrors mobile handledelete() exactly
	 * Shows toast on delete like mobile
	 */
	const handledelete = useCallback(
		async (ind, id) => {
			setSchedulePopUp(false);
			saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[12] + "41", `Data: ${ind}`);

			let scheduleTemp = scheduledata ? [...scheduledata] : [];
			const position = scheduleTemp?.findIndex(
				(ele) => ele.appid == userid && ele.index == ind && ele.id == id,
			);

			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "42",
				`SCHEDULE INDEX: ${ind} SCHEDULE POSITION INDEX: ${position} DATA: ${JSON.stringify(scheduleTemp[position])}`,
			);

			if (scheduleTemp[position].enable_disable == 0 && scheduleTemp[position].synced == true) {
				scheduleTemp.splice(position, 1);
				toastError("This schedule has been deleted");
				setScheduledata(scheduleTemp);
			} else {
				scheduleTemp[position].enable_disable = 0;
				scheduleTemp[position].synced = false;
				toastError("This schedule has been deleted");
				setScheduledata(scheduleTemp);
			}
		},
		[userid, scheduledata],
	);

	/**
	 * toggleSwitch — mirrors mobile toggleSwitch() PT5 branch
	 * toggle==true → check isRunning dialog → disable + toast "Switch Disabled"
	 * toggle==false → setOnCreate(false) + scheduleEdit (re-enable)
	 */
	const toggleSwitch = useCallback(
		(item) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[6],
				MODULE_NUMBER[12] + "45",
				`TOGGLE SWITCH SCHEDULE ${item.hh + "" + item.mm}`,
			);

			let scheduleTemp = scheduledata ? [...scheduledata] : [];
			// PT5 branch: find by relay_id + index
			const i = scheduleTemp.findIndex(
				(s) => s.relay_id === item.relay_id && s.index === item.index,
			);
			if (i === -1) return;

			if (scheduleTemp[i].toggle == true) {
				// Check if schedule is currently running before disabling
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
				toastError("Switch Disabled"); // mirrors mobile Globalstrings.SwitchDisabled
			} else if (scheduleTemp[i].toggle == false) {
				// mirrors mobile: setOnCreate(false) then scheduleEdit
				setOnCreate(false);
				scheduleEdit(scheduleTemp[i], true); // PT5: useTimezone=true
			}
		},
		[scheduledata, onOffStatus, handleOnOff, scheduleEdit],
	);

	/**
	 * checkAuto_tempONOFF — mirrors mobile checkAuto_tempONOFF()
	 * Returns Promise<boolean>: true=proceed, false=blocked
	 */
	const checkAuto_tempONOFF = useCallback(() => {
		return new Promise((resolve) => {
			if (deviceData?.auto_onoff_enable) {
				DialogService.show({
					model: 3,
					title: "Scheduler",
					desc: "Creating a schedule will disable temperature mode. Do you want to continue?",
					but1Text: "No",
					but2Text: "Yes",
					but1Func: () => resolve(false),
					but2Func: () => resolve(true),
				});
			} else {
				resolve(true);
			}
		});
	}, [deviceData]);

	const SchedulerCreation = useCallback(
		async (typeofSchedule) => {
			const currentDate = new Date();
			const hour = currentDate.getHours(); // FIX: local, not UTC
			const minutes = currentDate.getMinutes(); // FIX: local, not UTC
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

				const createdSchedule = {
					id: max.length,
					hh: hour, // local hours
					mm: minutes, // local minutes
					index: new_index,
					enable_disable: 1,
					selectedtime: currentDate, // FIX: Date object matching mobile
					heatingduration: 0,
					repeat: false,
					weekdays: [currentday],
					appid: userid,
					toggle: true,
					synced: false,
					scheduleType: typeofSchedule,
					endAction: typeofSchedule,
					relay_id: switch_id, // PT5: always relay_id
				};

				// PT5 branch: scheduleEdit with useTimezone=true
				scheduleEdit(createdSchedule, true);
			} else {
				if (!userid > 0) {
					toastError("App ID is not found. Please disconnect and reconnect to your device again.");
				}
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

	/**
	 * normal_Schedule — mirrors mobile normal_Schedule() exactly
	 * Order: checkAuto_tempONOFF → max check → setScheduleType → setOnCreate → SchedulerCreation
	 */
	const normal_Schedule = useCallback(async () => {
		// mirrors mobile: checkAuto_tempONOFF first
		const isProceed = await checkAuto_tempONOFF();
		if (!isProceed) return false;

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
	}, [scheduledata, max_alaram, SchedulerCreation, checkAuto_tempONOFF]);

	/**
	 * Otherschedulesclick — mirrors mobile Otherschedulesclick()
	 */
	const Otherschedulesclick = useCallback(async () => {
		setTab("others"); // mirrors mobile setSelectedindex(1)
		try {
			const { frame, data, trancact } = await queryAlaram();
			sendSocketIOMessage(
				frame,
				serial_no,
				undefined,
				undefined,
				undefined,
				"19",
				trancact,
				data,
			);
		} catch (e) {
			console.error("queryAlaram error", e);
		}
	}, [serial_no]);

	// filteredSchedule — mirrors mobile filteredSchedule in SwitchScheduleComponent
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

	// ── Menu ─────────────────────────────────────────────────────────────────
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

	const switchImageUrl = selectedSwitch?.switch_image
		? `${BASEURL}devices/download-switch-image?file_name=${selectedSwitch.switch_image}`
		: null;

	if (showEditView)
		return (
			<EditSwitchView
				switchData={selectedSwitch}
				filterList={filterList}
				onBack={() => setShowEditView(false)}
				onSave={switchInfoSave}
			/>
		);

	if (pageLoading)
		return (
			<div
				className="min-h-screen flex items-center justify-center"
				style={{ background: "#F0EDE8" }}
			>
				<div className="flex flex-col items-center gap-4">
					<div
						className="w-10 h-10 rounded-full border-[3px] border-t-transparent animate-spin"
						style={{ borderColor: BRAND, borderTopColor: "transparent" }}
					/>
					<p className="text-sm font-medium text-[#8A8A8E]">Loading device…</p>
				</div>
			</div>
		);

	const scheduleProps = {
		tab,
		setTab,
		Otherschedulesclick,
		syncDevice,
		BRAND,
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

	const sliderEl =
		isDimmer || isFan ? (
			<DimmerSlider
				value={localLevel}
				onChange={onSliderChange}
				onChangeComplete={onSliderCommit}
				disabled={!connectivity || !onOffStatus || !canControl}
				label={isDimmer ? "Brightness" : "Speed"}
			/>
		) : null;

	return (
		<div className="h-full overflow-hidden flex flex-col">
			{/* Kebab Menu */}
			{showMenu && (
				<div className="fixed inset-0 z-50" onClick={() => setShowMenu(false)}>
					<div
						className="absolute right-5 top-[60px] rounded-2xl shadow-xl overflow-hidden min-w-[180px] bg-white"
						onClick={(e) => e.stopPropagation()}
					>
						{[
							{ icon: "✏️", label: "Edit" },
							{ icon: "⏱️", label: "Timer" },
							{ icon: "🔒", label: "Switch Lock" },
						].map((item, i, arr) => (
							<button
								key={i}
								onClick={() => handleMenuAction(i)}
								className="w-full flex items-center gap-2.5 px-4 py-3.5 text-[13px] text-left hover:bg-[#F5F0E8] cursor-pointer"
								style={{
									background: "none",
									border: "none",
									borderBottom: i < arr.length - 1 ? "1px solid #E8E2D8" : "none",
									color: "#1C1C1E",
									fontFamily: "inherit",
								}}
							>
								<span>{item.icon}</span>
								<span>{item.label}</span>
							</button>
						))}
					</div>
				</div>
			)}

			{/* Schedule Popup */}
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
					brandColor={BRAND}
					{...popupDefaults}
					save={onsaving}
					todelete={handledelete}
					max_alaram={max_alaram}
					ScheduleTypeStatus={scheduleType}
					checkAuto_tempONOFF={checkAuto_tempONOFF}
				/>
			)}

			{/* Page Header */}
			<div className="flex items-center justify-between gap-3 pb-3 shrink-0 z-30">
				<div className="flex items-center gap-3 min-w-0">
					<button
						onClick={() => navigate(-1)}
						className="w-9 h-9 rounded-xl border border-[#E8E2D8] flex items-center justify-center hover:opacity-70 cursor-pointer shrink-0"
						style={{ background: "#FAFAF8" }}
					>
						<svg
							width="16"
							height="16"
							viewBox="0 0 24 24"
							fill="none"
							stroke="#1C1C1E"
							strokeWidth="2.5"
						>
							<path d="M15 18l-6-6 6-6" />
						</svg>
					</button>
					<div className="min-w-0">
						<h1 className="text-xl font-extrabold text-[#1C1C1E] leading-tight truncate">
							{selectedSwitch?.switch_name || "Device"}
						</h1>
						<p className="text-xs text-[#8A8A8E] mt-0.5 truncate">
							{panelInfo?.name || "Monitor, control, and automate your building systems"}
						</p>
					</div>
				</div>
				{canControl && (
					<button
						onClick={() => setShowMenu((p) => !p)}
						className="w-9 h-9 rounded-xl border border-[#E8E2D8] flex items-center justify-center hover:opacity-70 cursor-pointer shrink-0"
						style={{ background: "#FAFAF8" }}
					>
						<svg width="4" height="18" viewBox="0 0 4 20" fill="#1C1C1E">
							<circle cx="2" cy="2" r="2" />
							<circle cx="2" cy="10" r="2" />
							<circle cx="2" cy="18" r="2" />
						</svg>
					</button>
				)}
			</div>

			{/* DESKTOP ≥ 768px — 2-column */}
			<div
				className="hidden md:grid flex-1 min-h-0 overflow-hidden"
				style={{
					gridTemplateColumns: "minmax(0,1fr) clamp(280px,32%,400px)",
					gap: "20px",
					alignItems: "stretch",
				}}
			>
				<div className="flex flex-col gap-4 overflow-y-auto min-h-0 pr-1">
					<DeviceDetailCard
						theme={theme}
						BRAND={BRAND}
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
					/>
					{sliderEl}
					<MetricsDisplay
						associativeDevice={[deviceData]}
						panelInfo={panelInfo}
						serial_no={serial_no}
						switchData={selectedSwitch}
						theme={theme}
					/>
				</div>
				<div
					className="flex flex-col min-h-0 min-w-0 rounded-[56px] overflow-hidden"
					style={{ background: theme.colors.card1, boxShadow: "0px 0px 25px 0px #0000000F" }}
				>
					<SmartScheduleSection {...scheduleProps} />
				</div>
			</div>

			{/* MOBILE < 768px — single column */}
			<div className="md:hidden flex-1 overflow-y-auto min-h-0 pb-8">
				<div className="flex flex-col gap-4">
					{/* Hero card */}
					<div className="rounded-3xl overflow-hidden" style={{ background: theme.colors.card2 }}>
						<div className="flex items-stretch">
							<div
								className="relative flex items-center justify-center shrink-0"
								style={{
									width: "45%",
									minHeight: 200,
									background: theme.colors.card2,
									opacity: connectivity ? 1 : 0.5,
									padding: "20px 16px",
								}}
							>
								{isLoading && (
									<div className="absolute inset-0 flex items-center justify-center bg-white/40 z-10 rounded-l-3xl">
										<div
											className="w-7 h-7 rounded-full border-[3px] border-t-transparent animate-spin"
											style={{ borderColor: BRAND, borderTopColor: "transparent" }}
										/>
									</div>
								)}
								{switchImageUrl ? (
									<img
										src={switchImageUrl}
										alt="device"
										style={{
											width: "100%",
											maxWidth: 160,
											height: "auto",
											maxHeight: 180,
											objectFit: "contain",
										}}
									/>
								) : (
									<DeviceImageFallback
										switchType={selectedSwitch?.switch_type}
										isOn={onOffStatus || false}
									/>
								)}
							</div>
							<div
								className="flex-1 flex flex-col justify-center gap-3 p-5 min-w-0"
								style={{ background: theme.colors.card1 }}
							>
								<div>
									<h2
										className="text-[22px] font-extrabold leading-tight"
										style={{ color: theme.colors.textPrimary }}
									>
										{selectedSwitch?.switch_name || "Device"}
									</h2>
									<p className="text-[13px] mt-0.5" style={{ color: theme.colors.textSecondary }}>
										{panelInfo?.name || deviceData?.name}
									</p>
								</div>
								{(isFan || isDimmer) && (
									<div>
										<p className="text-[52px] font-black leading-none" style={{ color: BRAND }}>
											{isDimmer ? `${localLevel}%` : localLevel}
										</p>
										<p
											className="text-[11px] font-bold uppercase tracking-[0.15em] mt-0.5"
											style={{ color: BRAND }}
										>
											{isDimmer ? "BRIGHTNESS" : "SPEED LEVEL"}
										</p>
									</div>
								)}
								{energySavingMode ? (
									<div
										className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold self-start"
										style={{ background: "#DCFCE7", color: "#16A34A" }}
									>
										⚡ Energy Saving
									</div>
								) : autoOnoffEnable ? (
									<div
										className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold self-start"
										style={{ background: "#DBEAFE", color: "#3B82F6" }}
									>
										🌡️ Temperature Mode
									</div>
								) : null}
								<div className="flex items-center gap-2 mt-1">
									{connectivity ? (
										onOffStatus !== undefined && (
											<Toggle
												active={onOffStatus}
												onChange={handleOnOff}
												disabled={appLockOn || !canControl}
											/>
										)
									) : (
										<div className="flex items-center gap-1.5">
											<span className="text-lg">🔌</span>
											<span className="text-[11px] font-semibold text-red-500">Offline</span>
										</div>
									)}
									{appLockOn && (
										<span title="App switch locked" className="text-base">
											🔒
										</span>
									)}
								</div>
								{!connectivity && (
									<p className="text-[11px] font-semibold text-red-500 -mt-1">⚠ Connection lost</p>
								)}
							</div>
						</div>
					</div>

					{sliderEl}

					{/* Active Today */}
					<div
						className="rounded-3xl p-4 flex items-center justify-between"
						style={{ background: theme.colors.card1 }}
					>
						<div>
							<p className="text-[16px] font-bold" style={{ color: theme.colors.textPrimary }}>
								Active Today
							</p>
							<p className="text-[20px] font-extrabold text-green-600">
								{isProcessing ? "Fetching…" : energyConsumed || "—"}
							</p>
						</div>
						<button
							onClick={handleNavigateAnalytics}
							className="flex items-center gap-1 font-semibold hover:opacity-70 cursor-pointer border-0 outline-none"
							style={{
								background: "none",
								color: BRAND,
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

					{/* Metrics */}
					<MetricsDisplay
						associativeDevice={[deviceData]}
						panelInfo={panelInfo}
						serial_no={serial_no}
						switchData={selectedSwitch}
						theme={theme}
					/>

					{/* Smart Schedule */}
					<div
						className="rounded-[40px] overflow-hidden"
						style={{ background: theme.colors.card1 }}
					>
						<SmartScheduleSection {...scheduleProps} />
					</div>
				</div>
			</div>
		</div>
	);
}
