// Environment variables from Vite (must be prefixed with VITE_)
const ENV_MODE = import.meta.env.VITE_ENV_MODE || "STAGING";
const LONG_RUN = import.meta.env.VITE_LONG_RUN === "true";

// Development Configuration
const DEV_CORE_API_URL = import.meta.env.VITE_DEV_CORE_API_URL;
const DEV_ANALYTICS_API_URL = import.meta.env.VITE_DEV_ANALYTICS_API_URL;
const DEV_SERVER_PROVISIONING = import.meta.env.VITE_DEV_SERVER_PROVISIONING;
const DEV_SOCKET_IO_ADDRESS_FALSE = import.meta.env.VITE_DEV_SOCKET_IO_ADDRESS_FALSE;
const DEV_SOCKET_IO_ADDRESS_TRUE = import.meta.env.VITE_DEV_SOCKET_IO_ADDRESS_TRUE;
const DEV_CORE_API_URL_COMMON = import.meta.env.VITE_DEV_CORE_API_URL_COMMON;
const DEV_CORE_LOG_URL = import.meta.env.VITE_DEV_CORE_LOG_URL;
const DEV_CORE_MANUAL_URL = import.meta.env.VITE_DEV_CORE_MANUAL_URL;
const DEV_FILE_ACCESS_SERVICE_URL = import.meta.env.VITE_DEV_FILE_ACCESS_SERVICE_URL;

// Staging Configuration
const STAGE_CORE_API_URL = import.meta.env.VITE_STAGE_CORE_API_URL;
const STAGE_ANALYTICS_API_URL = import.meta.env.VITE_STAGE_ANALYTICS_API_URL;
const STAGE_SERVER_PROVISIONING = import.meta.env.VITE_STAGE_SERVER_PROVISIONING;
const STAGE_SOCKET_IO_ADDRESS_FALSE = import.meta.env.VITE_STAGE_SOCKET_IO_ADDRESS_FALSE;
const STAGE_SOCKET_IO_ADDRESS_TRUE = import.meta.env.VITE_STAGE_SOCKET_IO_ADDRESS_TRUE;
const STAGE_CORE_API_URL_COMMON = import.meta.env.VITE_STAGE_CORE_API_URL_COMMON;
const STAGE_CORE_LOG_URL = import.meta.env.VITE_STAGE_CORE_LOG_URL;
const STAGE_CORE_MANUAL_URL = import.meta.env.VITE_STAGE_CORE_MANUAL_URL;
const STAGE_FILE_ACCESS_SERVICE_URL = import.meta.env.VITE_STAGE_FILE_ACCESS_SERVICE_URL;

// Production Configuration
const PROD_CORE_API_URL = import.meta.env.VITE_PROD_CORE_API_URL;
const PROD_ANALYTICS_API_URL = import.meta.env.VITE_PROD_ANALYTICS_API_URL;
const PROD_SERVER_PROVISIONING = import.meta.env.VITE_PROD_SERVER_PROVISIONING;
const PROD_SOCKET_IO_ADDRESS_FALSE = import.meta.env.VITE_PROD_SOCKET_IO_ADDRESS_FALSE;
const PROD_SOCKET_IO_ADDRESS_TRUE = import.meta.env.VITE_PROD_SOCKET_IO_ADDRESS_TRUE;
const PROD_CORE_API_URL_COMMON = import.meta.env.VITE_PROD_CORE_API_URL_COMMON;
const PROD_CORE_LOG_URL = import.meta.env.VITE_PROD_CORE_LOG_URL;
const PROD_CORE_MANUAL_URL = import.meta.env.VITE_PROD_CORE_MANUAL_URL;
const PROD_CORE_API_URL_COMMON_CODEPUSH = import.meta.env
	.VITE_PROD_CORE_API_URL_COMMON_CODEPUSH;

// Cloud Configuration
const CLOUD_CORE_API_URL = import.meta.env.VITE_CLOUD_CORE_API_URL;
const CLOUD_ANALYTICS_API_URL = import.meta.env.VITE_CLOUD_ANALYTICS_API_URL;
const CLOUD_SERVER_PROVISIONING = import.meta.env.VITE_CLOUD_SERVER_PROVISIONING;
const CLOUD_SOCKET_IO_ADDRESS_FALSE = import.meta.env.VITE_CLOUD_SOCKET_IO_ADDRESS_FALSE;
const CLOUD_SOCKET_IO_ADDRESS_TRUE = import.meta.env.VITE_CLOUD_SOCKET_IO_ADDRESS_TRUE;
const CLOUD_CORE_API_URL_COMMON = import.meta.env.VITE_CLOUD_CORE_API_URL_COMMON;
const CLOUD_CORE_LOG_URL = import.meta.env.VITE_CLOUD_CORE_LOG_URL;
const CLOUD_CORE_MANUAL_URL = import.meta.env.VITE_CLOUD_CORE_MANUAL_URL;
const CLOUD_FILE_ACCESS_SERVICE_URL = import.meta.env.VITE_CLOUD_FILE_ACCESS_SERVICE_URL;

// console.log(ENV_MODE, "ENV_MODE");

// switch (ENV_MODE) {
// 	case "STAGING":
// 		WEB_CONFIG.BASEURL = import.meta.env.VITE_STAGE_CORE_API_URL;

// 		WEB_CONFIG.CONSOLE = true;
// 		break;

// 	case "PRODUCTION":
// 		WEB_CONFIG.BASEURL = import.meta.env.VITE_PROD_CORE_API_URL;
// 		WEB_CONFIG.CONSOLE = false;
// 		break;

// 	case "DEVELOPMENT":
// 	default:
// 		WEB_CONFIG.BASEURL = import.meta.env.VITE_DEV_CORE_API_URL;
// 		WEB_CONFIG.CONSOLE = true;
// 		break;
// }

// export default CONFIG;
// import { Platform } from "react-native";
// import RNFS from "react-native-fs";
// import { APP_NAME } from "./config/theme";
// import Globalstrings from "./Application_Configuration_Modules/Localisation/Localisation";
import {
	USERNAME_MIN_LENGTH as _USERNAME_MIN_LENGTH,
	USERNAME_MAX_LENGTH as _USERNAME_MAX_LENGTH,
	NAME_MIN_LENGTH as _NAME_MIN_LENGTH,
	NAME_MAX_LENGTH as _NAME_MAX_LENGTH,
	PASSWORD_MIN_LENGTH as _PASSWORD_MIN_LENGTH,
	PASSWORD_MAX_LENGTH as _PASSWORD_MAX_LENGTH,
	USERTOKEN as _USERTOKEN,
	AUTH_SUB_URL,
} from "@repo/auth";

// export var BLESECURITY = Platform.OS === "android" ? true : true;
// export const APPLOG_NAME = APP_NAME + "LOG";
// export const storageURL = RNFS.CachesDirectoryPath + "/deviceBin.txt";
// // export const firmwareStorageURL = RNFS.CachesDirectoryPath + "/deviceBin";
// // export const certStorageURL = RNFS.CachesDirectoryPath + "/certFile";
// export const TextExtention = ".txt";
// export const PRODUCT_TYPE = "5"; //5
// export const Low_Temperature = { leading: 16, trailing: 27 };
// export const High_Temperature = { leading: 23, trailing: 35 };
// export const Duration = { leading: 0, trailing: 61 };
// export const Default_LowTemperature = 24;
// export const ios_AppLink = "";
// export const Default_HighTemperature = 28;
// export const Default_Duration_ON = 0;
// export const Default_Duration_OFF = 20;
// export const Default_Infinity_Toggle = true;
// export const APP_IDENTIFIER = "com.iinvsys.caazasmart";
// export const age_Range = { min_age: 1, max_age: 120 };
// export const Capacity_Range = { min_capacity: 0, max_capacity: 3 };
// export const Room_Size = [Globalstrings.small, Globalstrings.medium, Globalstrings.large];
// export const SCENE_LIMIT = 20;
// export const CONNECTION_TIMEOUT = 5000;
// export const ISUNIFIED = false;

//Production Energy Saving
export const Energy_Saving_Config = {
	E_Default: {
		energy_config_mode: 0,
		initial_dur: 50,
		rly_off_dur: 7,
		rly_on_dur: 15,
		low_tmp: 20,
		high_tmp: 25,
	},
	E_Mode1: {
		energy_config_mode: 1,
		initial_dur: 30,
		rly_off_dur: 30,
		rly_on_dur: 15,
		low_tmp: 24,
		high_tmp: 29,
		percent: 60,
	},
	E_Mode2: {
		energy_config_mode: 2,
		initial_dur: 40,
		rly_off_dur: 15,
		rly_on_dur: 15,
		low_tmp: 22,
		high_tmp: 27,
		percent: 40,
	},
	E_Mode3: {
		energy_config_mode: 3,
		initial_dur: 50,
		rly_off_dur: 7,
		rly_on_dur: 15,
		low_tmp: 20,
		high_tmp: 25,
		percent: 20,
	},
	E_Mode4: {
		energy_config_mode: 4,
		initial_dur: 50,
		rly_off_dur: 7,
		rly_on_dur: 15,
		low_tmp: 20,
		high_tmp: 25,
	},
};
export const Periodic_Config = {
	5: {
		voltage: 5,
		current: 35,
		power: 8,
	},
	16: {
		voltage: 5,
		current: 109,
		power: 25,
	},
	30: {
		voltage: 5,
		current: 217,
		power: 50,
	},
};

export const energy_id_Param = {
	0: 1,
	1: 6,
	2: 7,
	3: 8,
	4: 9,
	5: 10,
	6: 11,
	7: 12,
};

export const threePhase_energy_id_Param = {
	1: 12,
};

//-------------------------------------------------------------------------
// export const ConsoleStorageSize = 12 * 1024 * 1024; // 5MB in bytes
// export const consoleCropSize = 10 * 1024 * 1024;
// export const IssueReportDescription = "description_file";
// export const analytic_api_loop_hit_count = 10;
export const Cron_AI_ML_Diff_Date = 1;

export var APP_CONFIG = {};
const LONG_RUN_STATUS = LONG_RUN;

console.log("ENV_MODE============>", "STAGING");

switch (ENV_MODE) {
	case "STAGING":
		APP_CONFIG = {
			CONSOLE: true,
			BASEURL: STAGE_CORE_API_URL,
			BASEURL1: STAGE_ANALYTICS_API_URL,
			SOCKET_IO_FALSE: STAGE_SOCKET_IO_ADDRESS_FALSE,
			SOCKET_IO_TRUE: STAGE_SOCKET_IO_ADDRESS_TRUE,
			SERVER_PROVISIONING: STAGE_SERVER_PROVISIONING,
			BASEURL_COMMON: STAGE_CORE_API_URL_COMMON,
			APP_LOG_URL: STAGE_CORE_LOG_URL,
			MANUAL_URL: STAGE_CORE_MANUAL_URL,
			srv_typ: 1,
			LONG_RUN: LONG_RUN_STATUS,
			FILE_SERVICE: STAGE_FILE_ACCESS_SERVICE_URL,
		};
		console.log("STAGING CONFIG", APP_CONFIG);
		break;
	case "DEVELOPMENT":
		APP_CONFIG = {
			CONSOLE: true,
			BASEURL: DEV_CORE_API_URL,
			BASEURL1: DEV_ANALYTICS_API_URL,
			SOCKET_IO_FALSE: DEV_SOCKET_IO_ADDRESS_FALSE,
			SOCKET_IO_TRUE: DEV_SOCKET_IO_ADDRESS_TRUE,
			SERVER_PROVISIONING: DEV_SERVER_PROVISIONING,
			BASEURL_COMMON: DEV_CORE_API_URL_COMMON,
			APP_LOG_URL: DEV_CORE_LOG_URL,
			MANUAL_URL: DEV_CORE_MANUAL_URL,
			srv_typ: 0,
			LONG_RUN: LONG_RUN_STATUS,
			FILE_SERVICE: DEV_FILE_ACCESS_SERVICE_URL,
		};
		console.log("DEVELOPMENT CONFIG", APP_CONFIG);
		break;
	case "PRODUCTION":
		APP_CONFIG = {
			CONSOLE: false,
			BASEURL: PROD_CORE_API_URL,
			BASEURL1: PROD_ANALYTICS_API_URL,
			SOCKET_IO_FALSE: PROD_SOCKET_IO_ADDRESS_FALSE,
			SOCKET_IO_TRUE: PROD_SOCKET_IO_ADDRESS_TRUE,
			SERVER_PROVISIONING: PROD_SERVER_PROVISIONING,
			BASEURL_COMMON: PROD_CORE_API_URL_COMMON,
			APP_LOG_URL: PROD_CORE_LOG_URL,
			MANUAL_URL: PROD_CORE_MANUAL_URL,
			srv_typ: 2,
			LONG_RUN: LONG_RUN_STATUS,
			FILE_SERVICE: PROD_CORE_API_URL_COMMON_CODEPUSH,
		};
		break;
	case "CLOUD":
		APP_CONFIG = {
			CONSOLE: false,
			BASEURL: CLOUD_CORE_API_URL,
			BASEURL1: CLOUD_ANALYTICS_API_URL,
			SOCKET_IO_FALSE: CLOUD_SOCKET_IO_ADDRESS_FALSE,
			SOCKET_IO_TRUE: CLOUD_SOCKET_IO_ADDRESS_TRUE,
			SERVER_PROVISIONING: CLOUD_SERVER_PROVISIONING,
			BASEURL_COMMON: CLOUD_CORE_API_URL_COMMON,
			APP_LOG_URL: CLOUD_CORE_LOG_URL,
			MANUAL_URL: CLOUD_CORE_MANUAL_URL,
			srv_typ: 3,
			LONG_RUN: LONG_RUN_STATUS,
			FILE_SERVICE: CLOUD_FILE_ACCESS_SERVICE_URL,
		};
		break;
	default:
		APP_CONFIG = {
			CONSOLE: true,
			BASEURL: STAGE_CORE_API_URL,
			BASEURL1: STAGE_ANALYTICS_API_URL,
			SOCKET_IO_FALSE: STAGE_SOCKET_IO_ADDRESS_FALSE,
			SOCKET_IO_TRUE: STAGE_SOCKET_IO_ADDRESS_TRUE,
			SERVER_PROVISIONING: STAGE_SERVER_PROVISIONING,
			BASEURL_COMMON: STAGE_CORE_API_URL_COMMON,
			APP_LOG_URL: STAGE_CORE_LOG_URL,
			MANUAL_URL: STAGE_CORE_MANUAL_URL,
			srv_typ: 1,
			LONG_RUN: LONG_RUN_STATUS,
			FILE_SERVICE: STAGE_FILE_ACCESS_SERVICE_URL,
		};
		break;
}

// Auth constants - imported from @repo/auth
const USERNAME_MIN_LENGTH = _USERNAME_MIN_LENGTH;
const USERNAME_MAX_LENGTH = _USERNAME_MAX_LENGTH;
const NAME_MIN_LENGTH = _NAME_MIN_LENGTH;
const NAME_MAX_LENGTH = _NAME_MAX_LENGTH;
const PASSWORD_MIN_LENGTH = _PASSWORD_MIN_LENGTH;
const PASSWORD_MAX_LENGTH = _PASSWORD_MAX_LENGTH;
const SECURITY_QUESTION_MIN_LENGTH = 3;
const SECURITY_QUESTION_MAX_LENGTH = 30;
const USERTOKEN = _USERTOKEN;
const ON_BOARDING = "onboarding";
const DEFAULT_LIGHT_DIMMER = 100;
const DEFAULT_FAN_CONTROL = 100;
const LIGHT_DIMMER = "Light dimmer";
const FAN_CONTROL = "Fan Control";
const LIGHT_DIMMER_CONFIG = [];
const FAN_CONTROL_CONFIG = [25, 50, 75, 100];
const INSTANT_DIMMER_FLAG = false;

const SUB_URL = {
	// Auth URLs from shared package
	...AUTH_SUB_URL,
	// App-specific URLs
	ROOM_TYPES: "admin/v2/get-room-types",
	ADD_HIERARCHY: "users/add-hierarchy",
	ADD_HIERARCHY_LEVEL: "users/add-hierarchy-level",
	ANALYTICS_GET_THIS_MONTH: "get_last_month",
	SHARED_USERS: "control/shrd-users",
	REMOVE_SHARED_USERS: "control/rm-shr-usr",
	SHARE_CONTROL: "control/shr-ctrl",
	SHARED_HIERARCHY: "control/shrd-hier",
	REMOVE_SPECIFIC_ACCESS: "control/rm-shr-dvs",
	EDIT_SPECIFIC_ACCESS: "control/edit-shr-dvs",
	TOP_HIERARCHY: "users/get-top-hierarchy",
	GET_HIERARCHY: "users/get-hierarchy-level",
	SUB_HIERARCHY: "users/get-sub-hierarchy",
	REMOVE_ROUTER: "devices/updateDeviceBasedOnId",
	FIRMWARE_AVAILABLITY_LIST: "devices/getUpdateAvl",
	CREATE_SCENE: "users/scene",
	USER_GUIDE_GET: "admin/download-manual?file_name=5_user_manual.pdf",
	ANALYTICS_GET_THIS_MONTH: "get_last_month", // not in use
	// GET_DEV_TIMEZONE: "devices/get-dev-timezone",

	GET_DEV_TIMEZONE: "devices/v2/get-timezone",
	ANALYTICS_GET_CUMMULATION: "v2/get_cummulation",
	ANALYTICS_GET_MONTHlY_SESSION: "v2/get_monthly_session",
	ANALYTICS_GET_HIERARCHY: "users/v1/get-analytics-hierarchy",
	ANALYTICS_SHARE_HIERARCHY_LEVEL: "users/get-shared-hierarchy_list",
	GET_DEV_INSTALLATION: "devices/get-single-timezone",
	SWITCH_ENERGY_DURATION: "v2/get_switch_duration",
	EXPORT_DEVICE_STATISTICS: "export-device-statistics",
};

export {
	USERNAME_MIN_LENGTH,
	USERNAME_MAX_LENGTH,
	NAME_MIN_LENGTH,
	NAME_MAX_LENGTH,
	PASSWORD_MIN_LENGTH,
	PASSWORD_MAX_LENGTH,
	SECURITY_QUESTION_MIN_LENGTH,
	SECURITY_QUESTION_MAX_LENGTH,
	USERTOKEN,
	ON_BOARDING,
	SUB_URL,
	DEFAULT_LIGHT_DIMMER,
	DEFAULT_FAN_CONTROL,
	LIGHT_DIMMER,
	FAN_CONTROL,
	LIGHT_DIMMER_CONFIG,
	FAN_CONTROL_CONFIG,
	INSTANT_DIMMER_FLAG,
};

// Default export for backward compatibility (import CONFIG from "./constant")
export default APP_CONFIG;
