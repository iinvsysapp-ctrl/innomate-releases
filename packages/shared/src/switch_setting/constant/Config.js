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
	switchLock: { icon: Lock, label: "Switch Lock" },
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
		default: {
			menu: [MENU_ITEMS.edit, MENU_ITEMS.timer, MENU_ITEMS.switchLock],
		},
		11: {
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
};

const API_URL = {
	GET_SWITCH_TYPES: "/admin/get-switch-types",
};

export { deviceConfigure, API_URL };
