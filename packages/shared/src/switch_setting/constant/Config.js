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
	edit: { key: "edit", icon: Pen, label: "Edit" },
	timer: { key: "timer", icon: Clock, label: "Timer" },
	switchLock: { key: "switchLock", icon: Lock, label: "Lock Mode" },
	ecoMode: { key: "ecoMode", icon: EcoModeIcon, label: "Eco Mode" },
	sleepMode: { key: "sleepMode", icon: SleepIcon, label: "Sleep Mode" },
	autoFan: { key: "autoFan", icon: AutoFanIcon, label: "Auto Fan" },
	coolingValve: {
		key: "coolingValve",
		icon: ValveIcon,
		label: "Cooling Valve",
	},
	lowTempSetting: {
		key: "lowTempSetting",
		icon: WarningIcon,
		label: "Low Temperature Setting",
	},
};

const deviceConfigure = {
	0: {
		menu: [MENU_ITEMS.edit],
	},
	1: {
		menu: [MENU_ITEMS.edit, MENU_ITEMS.timer],
	},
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
	8: {
		menu: [MENU_ITEMS.edit, MENU_ITEMS.timer, MENU_ITEMS.switchLock],
	},
	9: {
		menu: [
			MENU_ITEMS.edit,
			// MENU_ITEMS.timer,
			// MENU_ITEMS.switchLock,
			// MENU_ITEMS.ecoMode,
			// MENU_ITEMS.sleepMode,
			// MENU_ITEMS.autoFan,
			// MENU_ITEMS.coolingValve,
			// MENU_ITEMS.lowTempSetting,
		],
	},
};

const API_URL = {
	GET_SWITCH_TYPES: "/admin/get-switch-types",
};

const THERMO_FAN_STATUS = {
	0: "Off",
	1: "On",
	2: "Auto",
	3: "Low",
	4: "Medium",
	5: "High",
};

const THERMO_MODE_STATUS = {
	0: "auto",
	1: "heat",
	2: "cool",
	3: "vent",
};

const THERMO_MODE_KEY = {
	auto: 0,
	heat: 1,
	cool: 2,
	vent: 3,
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

const SET_TEMP_RANGE = {
	MIN: 5,
	MAX: 60,
};

export {
	deviceConfigure,
	API_URL,
	SETTINGS_KEY,
	THERMO_MODE_STATUS,
	THERMO_FAN_STATUS,
	THERMO_MODE_KEY,
	SET_TEMP_RANGE,
};
