import {
	apiService,
	APP_CONFIG,
	EcoModeIcon,
	EditIcon,
	LockIcon,
	SleepIcon,
	TemperatureIcon,
	TimerIcon,
	ValveIcon,
	WarningIcon,
} from "@packages/shared";
import { deviceConfigure } from "../constant";
import { API_URL } from "../constant/Config";

const getMenuConfig = (deviceName) => deviceConfigure[deviceName]?.menu ?? [];

const filterMenuByDeviceData = (menu, data) => {
	return menu.filter((item) => {
		if (!item?.key) return false;

		switch (item.key) {
			case "ecoMode":
				return data?.eco_mode_sts !== undefined;

			case "sleepMode":
				return data?.sleep_mode_sts !== undefined;

			case "coolingValve":
				return data?.cooling_valve_sts !== undefined;
			case "displayTemp":
				return data?.display_temp_sel_sts !== undefined;

			case "lowTempSetting":
				return data?.low_temp_protect_setpoint_sts !== undefined;
			case "buttonLock":
				return data?.button_lock_sts !== undefined;

			default:
				return false;
		}
	});
};

const getSwitchImageUrl = (filename) =>
	filename ? `${APP_CONFIG.BASEURL}devices/download-switch-image?file_name=${filename}` : null;

const getswitchTypes = async () => {
	const payload = {
		url: API_URL.GET_SWITCH_TYPES,
		method: "get",
	};
	const response = await apiService(payload);
	if (response?.status >= 200 && response?.status <= 299) {
		return response?.data || [];
	}
	return payload;
};

const DESCRIPTION_MAP = {
	Edit: { title: "Select the switch type controlled by each switch.", Icon: EditIcon },
	Timer: {
		title: "Configure the time zone to keep device operations and timestamps accurate.",
		Icon: TimerIcon,
	},
	"Lock Mode": { title: "", Icon: LockIcon },
	"Sim Management": {
		title: "Manage SIM settings and control connectivity for your device.",
		Icon: EditIcon,
	},

	// "High Voltage Cutoff": "Protect your device from voltage spikes above the safe threshold.",
	// "Low Voltage Cutoff": "Protect your device when supply voltage drops below the safe range.",
	// "Auto Temperature": "Automatically turn the device ON/OFF based on temperature thresholds.",
	// "LED Quiet Mode": "Turn off panel LEDs to avoid light disturbance in dark environments.",
	// "Energy Saving": "Reduce energy consumption using intelligent scheduling and mode control.",

	"Cooling Valve": {
		title: "Control the cooling valve to manage refrigerant flow and room cooling.",
		Icon: ValveIcon,
	},

	"Low Temperature Setting": {
		title: "Define a minimum temperature threshold to protect from cold damage.",
		Icon: WarningIcon,
	},
	"Eco Mode": {
		title: "Reduce energy footprint by intelligently managing temperature cycles.",
		Icon: EcoModeIcon,
	},
	"Sleep Mode": {
		title: "Gradually adjust temperature overnight for quiet, efficient sleep comfort.",
		Icon: SleepIcon,
	},
	"Display Temperature": {
		title: "Choose whether the thermostat display shows the room temperature or the setpoint.",
		Icon: TemperatureIcon,
	},
	"Button Lock": {
		title: "Lock the physical buttons on the thermostat to prevent accidental changes.",
		Icon: LockIcon,
	},
};

export {
	getMenuConfig,
	getswitchTypes,
	getSwitchImageUrl,
	DESCRIPTION_MAP,
	filterMenuByDeviceData,
};
