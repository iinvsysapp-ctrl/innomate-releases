import { Clock, Lock, Pen } from "lucide-react";

import {
	EcoModeIcon,
	LockIcon,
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
	display_temp: { key: "displayTemp", icon: TemperatureIcon, label: "Display Temperature" },
	button_lock: { key: "buttonLock", icon: LockIcon, label: "Button Lock" },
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
			MENU_ITEMS.ecoMode,
			MENU_ITEMS.sleepMode,
			MENU_ITEMS.coolingValve,
			MENU_ITEMS.lowTempSetting,
			MENU_ITEMS.display_temp,
			MENU_ITEMS.button_lock,
		],
	},
};
const LOW_TEMP_MIN = 16;
const LOW_TEMP_MAX = 32;

const API_URL = {
	GET_SWITCH_TYPES: "/admin/get-switch-types",
};
const THERMO_VALUE_MAP = {
	OFF: 0,
	ON: 1,
	AUTO: 2,
	HIGH: 3,
	MEDIUM: 4,
	LOW: 5,
};

const THERMO_ORDER_MAP = {
	OFF: 0,
	ON: 1,
	AUTO: 2,
	LOW: 3,
	MEDIUM: 4,
	HIGH: 5,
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

const THERMO_LABEL_MAP = {
	LOW: "Low",
	MEDIUM: "Medium",
	HIGH: "High",
	AUTO: "Auto",
	OFF: "Off",
	ON: "On",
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
	FAN_SPEED: "fan_post_run_sts",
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
const THERM_FEATURE_ID = {
	1: "setpoint_sts",
	2: "vent_mode",
	3: "heat_mode",
	4: "cool_mode",
	5: "auto_mode",
	6: "fan_speed_control",
	7: "swing_control",
	8: "eco_mode_sts",
	9: "sleep_mode_sts",
	10: "cooling_valve_sts",
	11: "humidity_sensor",
	12: "display_temp_sel_sts",
	13: "remote_app_ctl",
	14: "BACnet_communication",
	15: "schedule_support",
	16: "fan_mode_control",
	17: "coil_temp_sensor",
	18: "modbus_communication",
	19: "low_temp_protect_setpoint_sts",
	20: "button_lock_sts",
	21: "on_off_sts",
};

const CONSUMED_IDS = new Set([
	2, // vent_mode      -> hvac_mode_options
	3, // heat_mode      -> hvac_mode_options
	4, // cool_mode      -> hvac_mode_options
	5, // auto_mode      -> hvac_mode_options
	6, // fan_speed_control -> fan_post_run_sts
	11, // humidity_sensor   -> metrics
	16, // fan_mode_control  -> fan_post_run_sts
	17, // coil_temp_sensor  -> metrics
]);

function buildThermPayload(serial_no, switch_id, thermFeature = []) {
	// thermFeature = [...thermFeature, 17, 18, 19, 20, 21];
	const has = (id) => thermFeature.includes(id);

	// ---- metrics ----
	const metrics = [];
	if (has(12)) metrics.push("room_temp"); // temperature_sensor
	if (has(11)) metrics.push("humidity"); // humidity_sensor
	if (has(17)) metrics.push("coil_temp"); // coil_temp_sensor

	// ---- hvac_mode_options ----
	const hvac_mode_options = [];
	if (has(2)) hvac_mode_options.push("VENT"); // vent_mode
	if (has(4)) hvac_mode_options.push("COOL"); // cool_mode
	if (has(3)) hvac_mode_options.push("HEAT"); // heat_mode
	if (has(5)) hvac_mode_options.push("AUTO"); // auto_mode
	// no feature id maps to VENT in THERM_FEATURE_ID; add one if/when it exists

	// ---- fan_post_run_sts ----
	const hasSpeedControl = has(6); // fan_speed_control -> LOW/MEDIUM/HIGH/AUTO
	const hasModeControl = has(16); // fan_mode_control  -> ON/OFF/AUTO

	let fan_speed_options = [];
	if (hasSpeedControl && hasModeControl) {
		fan_speed_options = ["LOW", "MEDIUM", "HIGH", "AUTO", "ON", "OFF"];
	} else if (hasSpeedControl) {
		fan_speed_options = ["LOW", "MEDIUM", "HIGH", "AUTO"];
	} else if (hasModeControl) {
		fan_speed_options = ["ON", "OFF", "AUTO"];
	}

	const result = {
		serial_no,
		switch_id: String(switch_id),
		metrics,
		hvac_mode_options,
		fan_speed_options,
	};
	if (hvac_mode_options.length) result.hvac_mode_sts = null;
	if (fan_speed_options.length) result.fan_post_run_sts = null;

	for (const [idStr, key] of Object.entries(THERM_FEATURE_ID)) {
		const id = Number(idStr);
		if (CONSUMED_IDS.has(id)) continue; // already handled above, skip
		if (has(id)) {
			result[key] = null;
		}
		// if not present, key is simply not added to result
	}

	return result;
}
const SET_TEMP_RANGE = {
	MIN: 5,
	MAX: 60,
};

const LOW_TEMP_RANGE = {
	MIN: 5,
	MAX: 15,
};

export {
	deviceConfigure,
	API_URL,
	SETTINGS_KEY,
	THERMO_MODE_STATUS,
	THERMO_FAN_STATUS,
	THERMO_MODE_KEY,
	SET_TEMP_RANGE,
	buildThermPayload,
	THERM_FEATURE_ID,
	LOW_TEMP_MIN,
	LOW_TEMP_MAX,
	LOW_TEMP_RANGE,
	THERMO_VALUE_MAP,
	THERMO_ORDER_MAP,
	THERMO_LABEL_MAP,
};
