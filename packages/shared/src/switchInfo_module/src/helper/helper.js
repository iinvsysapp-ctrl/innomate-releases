import {
	AutoFanIcon,
	EcoModeIcon,
	LockIcon,
	SleepIcon,
	TemperatureIcon,
	ValveIcon,
	WarningIcon,
} from "../../../commonAssets";

const getThermostatBadges = ({
	energySavingMode,
	sleepMode,
	autoOnoffEnable,
	valveOpen,
	lockOn,
	lowTemp,
	autoFan,
	ecomode,
	buttonLock,
	theme,
}) => {
	const badges = [];
	if (energySavingMode || ecomode) {
		badges.push({
			key: "eco",
			label: "ECO",
			color: theme.colors.green,
			bg: "#DCFCE766",
			Icon: EcoModeIcon,
		});
	}
	if (sleepMode) {
		badges.push({
			key: "sleep",
			label: "SLEEP",
			color: theme.colors.purple ?? "#7C3AED",
			bg: "#F3E8FF66",
			Icon: SleepIcon,
		});
	}
	if (autoOnoffEnable) {
		badges.push({
			key: "Temp Auto On/Off",
			label: "AUTO ON/OFF",
			color: theme.colors.blue ?? "#7C3AED",
			bg: "#E5EEF8",
			Icon: TemperatureIcon,
		});
	}
	if (valveOpen) {
		badges.push({
			key: "valve",
			label: "VALVE",
			color: theme.colors.darkBlue ?? "#2563EB",
			bg: "#DBEAFE66",
			Icon: ValveIcon,
		});
	}
	if (lockOn || buttonLock) {
		badges.push({
			key: "lock",
			label: "LOCK",
			color: theme.colors.red,
			bg: "#F8858533",
			Icon: LockIcon,
		});
	}
	if (lowTemp) {
		badges.push({
			key: "lowtemp",
			label: "LOW TEMP",
			color: theme.colors.darkRed,
			bg: "#FFEDD566",
			Icon: WarningIcon,
		});
	}
	if (autoFan) {
		badges.push({
			key: "autofan",
			label: "AUTO FAN",
			color: theme.colors.brown,
			bg: "#FFDEA64D",
			Icon: AutoFanIcon,
		});
	}
	return badges;
};

export { getThermostatBadges };
