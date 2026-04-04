const API_SUB_URL = {
	GET_DEV_TIMEZONE: "v3/devices/get-timezone-info",
	GET_IS_WATER: "v2/get-is-water",
	ANALYTICS_GET_CUMMULATION: "v3/session/get-cumulative-session",
	ANALYTICS_GET_MONTHlY_SESSION: "v3/session/monthly",
	ANALYTICS_GET_HIERARCHY: "users/v1/get-analytics-hierarchy",
	ANALYTICS_SHARE_HIERARCHY_LEVEL: "users/get-shared-hierarchy_list",
	GET_DEV_INSTALLATION: "devices/get-single-timezone",
	SWITCH_ENERGY_DURATION: "v3/session/switch-duration",
	EXPORT_DEVICE_STATISTICS: "v3/session/export-device-statistics",
	LATEST_TIMESTAMP: "latest_timestamp",
};
const TIMER_DURATION = 150;
const ENERGY = "energy";
const WATER = "water";
const DURATION = "duration";
export { API_SUB_URL, TIMER_DURATION, ENERGY, WATER, DURATION };
