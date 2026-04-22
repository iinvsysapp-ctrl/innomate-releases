import { CardSim, Clock, Lock, Pen, ThermometerSun, HousePlug } from "lucide-react";

const MENU_ITEMS = {
	edit: { icon: Pen, label: "Edit" },
	timer: { icon: Clock, label: "Timer" },
	switchLock: { icon: Lock, label: "Switch Lock" },
	simMgmt: { icon: CardSim, label: "Sim Management" },
	tempSettings: { icon: ThermometerSun, label: "Temperature Settings" },
	energyMon: { icon: HousePlug, label: "Energy Monitoring" },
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
	8: {
		menu: [MENU_ITEMS.edit, MENU_ITEMS.timer, MENU_ITEMS.switchLock],
	},
};

const API_URL = {
	GET_SWITCH_TYPES: "/admin/get-switch-types",
};

export { deviceConfigure, API_URL };
