import { CardSim, Clock, Lock, Pen, ThermometerSun, HousePlug } from "lucide-react";

const MENU_ITEMS = {
	edit: { icon: Pen, label: "Edit" },
	timer: { icon: Clock, label: "Timer" },
	switchLock: { icon: Lock, label: "Switch Lock" },
	simMgmt: { icon: CardSim, label: "Sim Management" },
	tempSettings: { icon: ThermometerSun, label: "Temperature Settings" },
	energyMon: { icon: HousePlug, label: "Energy Monitoring" },
};

const deviceConfigParams = {
	smartpanel: {
		menu: [MENU_ITEMS.edit, MENU_ITEMS.timer, MENU_ITEMS.switchLock, MENU_ITEMS.simMgmt],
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
export { deviceConfigParams };
