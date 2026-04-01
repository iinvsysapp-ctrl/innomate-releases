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
	szypher: {
		menu: [MENU_ITEMS.edit, MENU_ITEMS.tempSettings, MENU_ITEMS.energyMon],
	},
	smazzer: {
		menu: [MENU_ITEMS.edit, MENU_ITEMS.energyMon],
	},
	smapmax: {
		menu: [MENU_ITEMS.edit],
	},
};
export { deviceConfigParams };
