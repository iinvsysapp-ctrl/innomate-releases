import { Platform } from "react-native";
import RNFS from "react-native-fs";
import { APP_NAME } from "./config/theme";
import Globalstrings from "./Application_Configuration_Modules/Localisation/Localisation";
import {
	DEV_CORE_API_URL,
	DEV_ANALYTICS_API_URL,
	PROD_CORE_API_URL,
	PROD_ANALYTICS_API_URL,
	ENV_MODE,
	DEV_SOCKET_IO_ADDRESS_FALSE,
	DEV_SOCKET_IO_ADDRESS_TRUE,
	DEV_SERVER_PROVISIONING,
	PROD_SOCKET_IO_ADDRESS_FALSE,
	PROD_SOCKET_IO_ADDRESS_TRUE,
	PROD_SERVER_PROVISIONING,
	STAGE_CORE_API_URL,
	STAGE_ANALYTICS_API_URL,
	STAGE_SOCKET_IO_ADDRESS_FALSE,
	STAGE_SOCKET_IO_ADDRESS_TRUE,
	STAGE_SERVER_PROVISIONING,
	PROD_CORE_API_URL_COMMON,
	DEV_CORE_API_URL_COMMON,
	STAGE_CORE_API_URL_COMMON,
	PROD_CORE_LOG_URL,
	PROD_CORE_MANUAL_URL,
	DEV_CORE_LOG_URL,
	DEV_CORE_MANUAL_URL,
	STAGE_CORE_LOG_URL,
	STAGE_CORE_MANUAL_URL,
	LONG_RUN,
	DEV_FILE_ACCESS_SERVICE_URL,
	STAGE_FILE_ACCESS_SERVICE_URL,
	PROD_CORE_API_URL_COMMON_CODEPUSH,
} from "@env";
export var BLESECURITY = Platform.OS === "android" ? true : true;
export const APPLOG_NAME = APP_NAME + "LOG";
export const storageURL = RNFS.CachesDirectoryPath + "/deviceBin.txt";
export const firmwareStorageURL = RNFS.CachesDirectoryPath + "/deviceBin";
export const certStorageURL = RNFS.CachesDirectoryPath + "/certFile";
export const TextExtention = ".txt";
export const PRODUCT_TYPE = "5"; //5
export const Low_Temperature = { leading: 16, trailing: 27 };
export const High_Temperature = { leading: 23, trailing: 35 };
export const Duration = { leading: 0, trailing: 61 };
export const Default_LowTemperature = 24;
export const ios_AppLink = "";
export const Default_HighTemperature = 28;
export const Default_Duration_ON = 0;
export const Default_Duration_OFF = 20;
export const Default_Infinity_Toggle = true;
export const APP_IDENTIFIER = "com.iinvsys.caazasmart";
export const age_Range = { min_age: 1, max_age: 120 };
export const Capacity_Range = { min_capacity: 0, max_capacity: 3 };
export const Room_Size = [Globalstrings.small, Globalstrings.medium, Globalstrings.large];
export const SCENE_LIMIT = 20;
export const CONNECTION_TIMEOUT = 5000;
export const ISUNIFIED = false;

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
// export const HomeAnalyticsPrecision = false;
// export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes

// const Obesity_Class_III=40
export var APP_CONFIG = {};
let LONG_RUN_STATUS = process.env.LONG_RUN === "true";
let ENV_Value = "STAGING";

console.log("ENV_STAGING============>", ENV_Value);

switch (ENV_Value) {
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
		break;
	case "DEVELOPEMENT":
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

const USERNAME_MIN_LENGTH = 3;
const USERNAME_MAX_LENGTH = 15;
const NAME_MIN_LENGTH = 3;
const NAME_MAX_LENGTH = 30;
const PASSWORD_MIN_LENGTH = 3;
const PASSWORD_MAX_LENGTH = 30;
const SECURITY_QUESTION_MIN_LENGTH = 3;
const SECURITY_QUESTION_MAX_LENGTH = 30;
const USERTOKEN = "userToken";
const ON_BOARDING = "onboarding";
const DEFAULT_LIGHT_DIMMER = 100;
const DEFAULT_FAN_CONTROL = 100;
const LIGHT_DIMMER = "Light dimmer";
const FAN_CONTROL = "Fan Control";
const LIGHT_DIMMER_CONFIG = [];
const FAN_CONTROL_CONFIG = [25, 50, 75, 100];
const INSTANT_DIMMER_FLAG = false;

const SUB_URL = {
	LOGIN: "users/login",
	FORGOT_PASSWORD: "users/match-security",
	RESET_PASSWORD: "users/change-password",
	REGISTER: "users/user_registeration",
	ROOM_TYPES: "admin/v2/get-room-types",
	ADD_HIERARCHY: "users/add-hierarchy",
	PROFILE: "users/userDetails",
	CHANGE_PASSWORD: "users/profile/change-password",
	LOGOUT: "users/logout",
	ACCOUNT_DELETE: "users/delete-account",
	USER_INFO_UPDATE: "users/update-user",
	ADD_HIERARCHY_LEVEL: "users/add-hierarchy-level",
	ANALYTICS_GET_THIS_MONTH: "get_last_month",
	LOGIN: "users/login",
	RESET_PASSWORD: "users/change-password",
	REGISTER: "users/user_registeration",
	ROOM_TYPES: "admin/v2/get-room-types",
	ADD_HIERARCHY: "users/add-hierarchy",
	PROFILE: "users/userDetails",
	CHANGE_PASSWORD: "users/profile/change-password",
	LOGOUT: "users/logout",
	ACCOUNT_DELETE: "users/delete-account",
	USER_INFO_UPDATE: "users/update-user",
	ADD_HIERARCHY_LEVEL: "users/add-hierarchy-level",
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
	LOGIN: "users/login",
	FORGOT_PASSWORD: "users/match-security",
	RESET_PASSWORD: "users/change-password",
	REGISTER: "users/user_registeration",
	ROOM_TYPES: "admin/v2/get-room-types",
	ADD_HIERARCHY: "users/add-hierarchy",
	PROFILE: "users/userDetails",
	CHANGE_PASSWORD: "users/profile/change-password",
	LOGOUT: "users/logout",
	ACCOUNT_DELETE: "users/delete-account",
	USER_INFO_UPDATE: "users/update-user",
	ADD_HIERARCHY_LEVEL: "users/add-hierarchy-level",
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
	ADD_SECURITY: "users/add-security-questions",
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

// /**
//  * @param 0 - Message_Transfer
//  * @param 1 - App_State
//  * @param 2 - Local_Storage
//  * @param 3 - API
//  * @param 4 - Counts
//  * @param 5 - State_Update
//  * @param 6 - General_Info
//  */
// export const CONSOLE_MODE = {
//  0: "MESSAGE_TRANSFER",
//  1: "APP_STATE",
//  2: "LOCAL_STORAGE",
//  3: "API",
//  4: "COUNTS",
//  5: "STATE_UPDATE",
//  6: "GENERAL_INFO",
// };

// /**
//  * @description MODULE DESCRIPTION
//  * @param 0 - PAIRING
//  * @param 1 - CONNECTIVITY
//  * @param 2 - MESSAGE_TRANSFER_ARCHITECTURE
//  * @param 3 - OTA
//  * @param 4 - DYNAMIC_CERTIFICATE
//  * @param 5 - ROUTER
//  * @param 6 - ANALYTICS
//  * @param 7 - OFFLINE_SYNC
//  * @param 8 - SETTINGS
//  * @param 9 - ACCOUNTS
//  * @param 10- DEVICE_INFO
//  * @param 11- LOCAL_NOTIFICATION_MAINTENANCE
//  * @param 12- SCHEDULER
//  * @param 13- APP_ID_AUTHENTICATION_REMOVE_DEVICE_ADMIN
//  * @param 14- SECURITY_BLE_WIFI
//  * @param 15- APP_VERSION_UPDATE
//  * @param 16- PUSH_NOTIFICATION
//  * @param 17- USER_AUTHENTICATION
//  * @param 18- INSTANT_ONOFF
//  * @param 19- DEVICE_MESSAGE_TRANSFER
//  * @param 20- RECOMMENDATION
//  * @param 21- SERVER_TRANSFER
//  * @param 22- AI_ML_Module
//  * @param 23- All_Modules_Update
//  * @param 24- Retry_Message_Handler
//  * @param 25- Report
//  */
// export const MODULE_NUMBER = {
//  0: "10",
//  1: "11",
//  2: "12",
//  3: "13",
//  4: "14",
//  5: "15",
//  6: "16",
//  7: "17",
//  8: "18",
//  9: "19",
//  10: "20",
//  11: "21",
//  12: "22",
//  13: "23",
//  14: "24",
//  15: "25",
//  16: "26",
//  17: "27",
//  18: "28",
//  19: "29",
//  20: "30",
//  21: "31",
//  22: "32",
//  23: "33",
//  24: "34",
//  25: "35",
// };
// /**
//  * @param 0 - INFO
//  * @param 1 - WARN
//  * @param 2 - ERROR
//  * @param 3 - DEV_NOTIFY
//  */
// export const LOG_TYPE = {
//  0: "INFO",
//  1: "WARN",
//  2: "ERROR",
//  3: "DEV_NOTIFY",
// };

// /**
//  * @description API ids as per route name along with their API func name
//  * @param 0 LIST_OF_DEVICE (getAssociativeDevices)
//  * @param 1 DELETE_DEVICE (deleteDevice)
//  * @param 2 ADD_DEVICE (addDevice)
//  * @param 3 KEY (secondUserToken)
//  * @param 4 TOKEN (secondUserPinGeneration)
//  * @param 5 ADMIN_CONFIG_UPDATE (edit_admin)
//  * @param 6 APP_ID_TOKEN (e)
//  * @param 7 ROUTER_INFO (edit_router_credentials)
//  * @param 8 UPDATE_OTA_FLAG (UpdateServerOTA_API)
//  * @param 9 UPDATE_SETTING (device_details_overall_editAPI & SettingsUpdate)
//  * @param 10 DEVICE_DETAILS (device_details_update_api)
//  * @param 11 UPDATE_BUILD_NUMBER (deviceVersionUpdate)
//  * @param 12 SPECIFIC_DEVICE_DETAILS (device_Specific_details)
//  * @param 13 RETRIEIVE_DEVICE_ID (DeviceID_Getting)
//  * @param 14 DEVICE_STATUS_UPDATE (DeviceInfoApi)
//  * @param 15 DEVICE_TMP_STATES_UPDATE (Temperature_connect_status_Api)
//  * @param 16 UPDATE_DEVICE_BASED_ON_ID (updateDeviceBasedOnIdAPI)
//  * @param 17 lOGIN (login)
//  * @param 18 OTP_VERIFY (otpVerify)
//  * @param 19 RESEND_OTP (resendOTP)
//  * @param 20 USER_REGISTERATION (register)
//  * @param 21 ALL_USER (user_details)
//  * @param 22 EDIT (user details update & sendUserDetails)
//  * @param 23 ACCOUNT_DELETE (accountDelete)
//  * @param 24 UPDATE_USER_INFO (age_gender_new_aiml_api)
//  * @param 25 DEVICE_CONNECTION_UPDATE (setDeviceConDisAPI)
//  * @param 26 ANALYTICS (usage_session_Update)
//  * @param 27 APP_VERSION (appUpdate)
//  * @param 28 ANALYTICS(retrieve_Monthly_Analytics)
//  * @param 29 DEVICE_ID_RETRIEVE (retrieve_device_Id)
//  * @param 30 PERIODIC_DATA_Update (setPeriodicData_API)
//  * @param 31 CERT_DOWNLOAD (fetchServerCert)
//  * @param 32 DEVICE_VERSION_CHECK (deviceVersionCheck)
//  * @param 33 PERIODIC (fetchBinFile)
//  * @param 34 APPLOG_UPLOAD (issueReport)
//  * @param 35 CERT_COMPARE (certVersCompare)
//  */
// export const API_IDS = {
//  0: "3",
//  1: "2",
//  2: "1",
//  3: "10",
//  4: "9",
//  5: "4",
//  6: "5",
//  7: "13",
//  8: "15",
//  9: "8",
//  10: "7",
//  11: "31",
//  12: "12",
//  13: "18",
//  14: "22",
//  15: "21",
//  16: "32",
//  17: "202",
//  18: "203",
//  19: "204",
//  20: "201",
//  21: "205",
//  22: "208",
//  23: "210",
//  24: "212",
//  25: "301",
//  26: "401",
//  27: "451",
//  28: "404",
//  29: "18",
//  30: "351",
//  31: "556",
//  32: "461",
//  33: "462",
//  34: "2001",
//  35: "553",
// };
