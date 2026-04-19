import { CardSim, Clock, Lock, Pen, ThermometerSun, HousePlug } from "lucide-react";
import {
	AutoFanIcon,
	EcoModeIcon,
	SleepIcon,
	TemperatureIcon,
	ValveIcon,
	WarningIcon,
} from "../../commonAssets";

const MENU_ITEMS = {
	edit: { icon: Pen, label: "Edit" },
	timer: { icon: Clock, label: "Timer" },
	switchLock: { icon: Lock, label: "Lock Mode" },
	simMgmt: { icon: CardSim, label: "Sim Management" },
	tempSettings: { icon: ThermometerSun, label: "Temperature Settings" },
	energyMon: { icon: HousePlug, label: "Energy Monitoring" },
	ecoMode: { icon: EcoModeIcon, label: "Eco Mode" },
	sleepMode: { icon: SleepIcon, label: "Sleep Mode" },
	autoFan: { icon: AutoFanIcon, label: "Auto Fan" },
	coolingValve: { icon: ValveIcon, label: "Cooling Valve" },
	tempSetting: { icon: TemperatureIcon, label: "Temperature Setting" },
	lowTempSetting: { icon: WarningIcon, label: "Low Temperature Setting" },
};
const deviceConfigure = {
	5: {
		menu: [MENU_ITEMS.edit, MENU_ITEMS.timer, MENU_ITEMS.switchLock],
	},
	6: {
		menu: [MENU_ITEMS.edit, MENU_ITEMS.timer],
	},
	1: {
		menu: [MENU_ITEMS.edit, MENU_ITEMS.timer],
	},
	0: {
		menu: [MENU_ITEMS.edit],
	},
	9: {
		menu: [
			MENU_ITEMS.edit,
			MENU_ITEMS.timer,
			MENU_ITEMS.switchLock,
			MENU_ITEMS.ecoMode,
			MENU_ITEMS.sleepMode,
			MENU_ITEMS.autoFan,
			MENU_ITEMS.coolingValve,
			MENU_ITEMS.tempSetting,
			MENU_ITEMS.lowTempSetting,
		],
	},
};

const API_URL = {
	GET_SWITCH_TYPES: "/admin/get-switch-types",
};

const SETTINGS_KEY = {
	AUTO_FAN: "auto_fan_sts",
	HVAC_MODE: "hvac_mode_sts",
	FAN_SPEED: "fan_speed_sts",
	SET_TEMP: "setpoint_sts",
	ECO_MODE: "eco_mode_sts",
	SLEEP_MODE: "sleep_mode_sts",
	LOW_TEMP: "low_temp_protect_sts",
	FAN_ONOFF: "fan_post_run_sts",
	DISPLAY_TEMP: "display_temp_sel_sts",
	BUTTON_LOCK: "button_lock_sts",
	HVAC_ONOFF: "hvac_on_off_sts",
	COOLING_VALVE: "cooling_valve_sts",
};

export { deviceConfigure, API_URL, SETTINGS_KEY };
