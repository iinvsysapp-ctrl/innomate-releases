// shared/src/dashboard/constants/index.js

export const DASHBOARD_SUB_URL = {
	OVERVIEW: "v3/devices/user-device-summary",
	DEVICE_HEALTH: "dashboard/device-health",
	ENERGY: "/dashboard/energy",
	VOLTAGE: "/dashboard/voltage",
	ALERTS: "v3/alerts",
	ALERTS_UNACK_COUNT: "v3/alerts/unack-count",
	COST_SAVINGS: "v3/session/monthly-energy-cost",
	ENERGY_COST: "v3/session/energy-cost-config",
	ENERGY_COST_BACKFILL: "v3/session/energy-cost-config/backfill",
	MONTHLY_ENERGY_COST: "v3/session/monthly-energy-cost",
	DEVICE_MONITORING: "v3/session/device-monitoring",
	ENERGY_CHART: "v3/session/monthly",
	POWER_CHART: "v3/devices/electrical-monitoring",
	ENERGY_COMPARISON: "v3/session/top-locations-energy",
};

export const DASHBOARD_POLL_INTERVAL_MS = 300_000; // 5 minutes

export const DASHBOARD_SECTIONS = Object.freeze({
	OVERVIEW: "overview",
	DEVICE_HEALTH: "deviceHealth",
	ENERGY: "energy",
	VOLTAGE: "voltage",
	ALERTS: "alerts",
	COST_SAVINGS: "costSavings",
	ENERGY_COST: "energyCost",
	DEVICE_MONITORING: "deviceMonitoring",
	POWER_CHART: "powerChart",
	ENERGY_COMPARISON: "energyComparison",
});
export const POWER_CHART_FILTERS = Object.freeze({
	BOTH: "both",
	HIGH_VOLTAGE: "high_voltage",
	LOW_VOLTAGE: "low_voltage",
	HIGH_CURRENT: "high_current",
	LOW_CURRENT: "low_current",
});

export const getUserTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
export const getCurrentMonthEpoch = () => {
	const now = new Date();
	const start = new Date(now.getFullYear(), now.getMonth(), 1);
	const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
	return {
		startEpoch: Math.floor(start.getTime() / 1000),
		endEpoch: Math.floor(end.getTime() / 1000),
	};
};

export const ALL_DASHBOARD_SECTIONS = Object.values(DASHBOARD_SECTIONS);
