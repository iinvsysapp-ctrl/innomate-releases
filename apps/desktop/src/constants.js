// import { Platform } from "react-native";
// import RNFS from "react-native-fs";
import { APP_NAME } from "./config/theme.js";
// import Globalstrings from "./Application_Configuration_Modules/Localisation/Localisation.js";
// export var BLESECURITY = Platform.OS === "android" ? true : true;
export const APPLOG_NAME = APP_NAME + "LOG";
// export const storageURL = RNFS.CachesDirectoryPath + "/deviceBin.txt";
// export const firmwareStorageURL = RNFS.CachesDirectoryPath + "/deviceBin";
// export const certStorageURL = RNFS.CachesDirectoryPath + "/certFile";
export const TextExtention = ".txt";
export const PRODUCT_TYPE = "6";
export const Low_Temperature = { leading: 16, trailing: 27 };
export const High_Temperature = { leading: 23, trailing: 35 };
export const Duration = { leading: 0, trailing: 61 };
export const Default_LowTemperature = 24;
export const ios_AppLink = "itms-apps://apps.apple.com/us/app/szephyr/id6447295364";
export const Default_HighTemperature = 28;
export const Default_Duration_ON = 0;
export const Default_Duration_OFF = 20;
export const Default_Infinity_Toggle = true;
export const APP_IDENTIFIER = "com.iinvsys.szephyr";
export const age_Range = { min_age: 1, max_age: 120 };
export const Capacity_Range = { min_capacity: 0, max_capacity: 3 };
// export const Room_Size = [Globalstrings.small, Globalstrings.medium, Globalstrings.large];
//In Minutes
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
// export const ConsoleStorageSize = 12 * 1024 * 1024; // 5MB in bytes
// export const consoleCropSize = 10 * 1024 * 1024;
// export const IssueReportDescription = "description_file";
// export const analytic_api_loop_hit_count = 10;
export const Cron_AI_ML_Diff_Date = 1;
// export const HomeAnalyticsPrecision = false;
// export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB in bytes
// const Obesity_Class_III=40
let APP_CONFIG = {};
// let ENV_Value = process.env.ENV_MODE || ENV_MODE;
//PRODUCTION CONFIGURATION
const PROD_CORE_API_URL = "https://ftp.iinvsys.com:8443/core1/sac/";
const PROD_ANALYTICS_API_URL = "https://ftp.iinvsys.com:8443/analytical1/sac/";
const PROD_SERVER_PROVISIONING = "wss://ftp.iinvsys.com:55529";
const PROD_SOCKET_IO_ADDRESS_FALSE = "https://ftp.iinvsys.com:8443/false";
const PROD_SOCKET_IO_ADDRESS_TRUE = "https://ftp.iinvsys.com:8443/true";
const PROD_CORE_API_URL_COMMON = "https://ftp.iinvsys.com:8443/core1/";
const PROD_CORE_LOG_URL = "http://ftp.iinvsys.com:55528/applogs/upload";
//DEVELOPMENT CONFIGURATIONS
const DEV_CORE_API_URL = "http://ftp.iinvsys.com:55536/sac/";
const DEV_ANALYTICS_API_URL = "http://ftp.iinvsys.com:55537/sac/";
const DEV_SERVER_PROVISIONING = "wss://ftp.iinvsys.com:55541";
const DEV_SOCKET_IO_ADDRESS_FALSE = "http://ftp.iinvsys.com:55540/false";
const DEV_SOCKET_IO_ADDRESS_TRUE = "http://ftp.iinvsys.com:55540/true";
const DEV_CORE_API_URL_COMMON = "http://ftp.iinvsys.com:55536/";
const DEV_CORE_LOG_URL = "http://ftp.iinvsys.com:55545/applogs/upload";
//STAGING CONFIGURATIONS
const STAGE_CORE_API_URL = "https://ftp.iinvsys.com:55576/core1/sac/";
const STAGE_ANALYTICS_API_URL = "https://ftp.iinvsys.com:55576/analytical1/sac/";
const STAGE_SERVER_PROVISIONING = "wss://ftp.iinvsys.com:55568";
const STAGE_SOCKET_IO_ADDRESS_FALSE = "https://ftp.iinvsys.com:55576/false";
const STAGE_SOCKET_IO_ADDRESS_TRUE = "https://ftp.iinvsys.com:55576/true";
const STAGE_CORE_API_URL_COMMON = "https://ftp.iinvsys.com:55576/core1/";
const STAGE_CORE_LOG_URL = "http://ftp.iinvsys.com:55571/applogs/upload";
const MULTI_SMART_PANEL = "yes";
const REACT_APP_multi_smart_panel = true;
let ENV_Value = process.env.REACT_APP_ENV_MODE;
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
			srv_typ: 1,
			MULTI_SMART_PANEL: REACT_APP_multi_smart_panel,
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
			srv_typ: 0,
			MULTI_SMART_PANEL: REACT_APP_multi_smart_panel,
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
			srv_typ: 2,
			MULTI_SMART_PANEL: REACT_APP_multi_smart_panel,
		};
		break;
	case "ONPERMISE":
		APP_CONFIG = {
			DOMAIN: process.env.REACT_APP_ON_PERM_DOMAIN,
			PORT: process.env.REACT_APP_ON_PERM_PORT,
			CORE_API_URL: process.env.REACT_APP_ON_PERM_CORE_API_URL,
			ANALYTICS_API_URL: process.env.REACT_APP_ON_PERM_ANALYTICS_API_URL,
			SOCKET_IO_ADDRESS_FALSE: process.env.REACT_APP_ON_PERM_SOCKET_IO_ADDRESS_FALSE,
			MULTI_SMART_PANEL: REACT_APP_multi_smart_panel,
		};
		break;
	case "PRODUCTION_HOUSE":
		APP_CONFIG = {
			DOMAIN: process.env.REACT_APP_PROD_HOUSE_DOMAIN,
			PORT: process.env.REACT_APP_PROD_HOUSE_PORT,
			CORE_API_URL: process.env.REACT_APP_PROD_HOUSE_CORE,
			ANALYTICS_API_URL: process.env.REACT_APP_PROD_HOUSE_ANALYTICAL,
			SOCKET_IO_ADDRESS_FALSE: process.env.REACT_APP_PROD_SOCKET_IO_ADDRESS_FALSE,
			MULTI_SMART_PANEL: REACT_APP_multi_smart_panel,
		};
		break;
	default:
		APP_CONFIG = {
			DOMAIN: process.env.REACT_APP_PROD_HOUSE_DOMAIN,
			PORT: process.env.REACT_APP_PROD_HOUSE_PORT,
			CORE_API_URL: process.env.REACT_APP_PROD_HOUSE_CORE,
			ANALYTICS_API_URL: process.env.REACT_APP_PROD_HOUSE_ANALYTICAL,
			SOCKET_IO_ADDRESS_FALSE: process.env.REACT_APP_PROD_SOCKET_IO_ADDRESS_FALSE,
			MULTI_SMART_PANEL: REACT_APP_multi_smart_panel,
		};
		break;
}
const DAYS = [
	{ label: "Mo", value: 1 },
	{ label: "Tu", value: 2 },
	{ label: "We", value: 3 },
	{ label: "Th", value: 4 },
	{ label: "Fr", value: 5 },
	{ label: "Sa", value: 6 },
	{ label: "Su", value: 0 },
];
const SCHEDULE_DURATION_HOURS = [
	{ label: "0 hrs", value: 0 },
	{ label: "1 hrs", value: 1 },
	{ label: "2 hrs", value: 2 },
	{ label: "3 hrs", value: 3 },
	{ label: "4 hrs", value: 4 },
	{ label: "5 hrs", value: 5 },
	{ label: "6 hrs", value: 6 },
	{ label: "7 hrs", value: 7 },
	{ label: "8 hrs", value: 8 },
	{ label: "9 hrs", value: 9 },
	{ label: "10 hrs", value: 10 },
	{ label: "11 hrs", value: 11 },
	//  { label: "12 hrs", value: 12 },
];
var SCHEDULE_CONFIG = false;
const SCHEDULE_DURATION_MINUTES = [
	{ label: "00 min", value: 0 },
	SCHEDULE_CONFIG ? { label: "01 min", value: 1 } : null,
	{ label: "05 min", value: 5 },
	{ label: "10 min", value: 10 },
	{ label: "15 min", value: 15 },
	{ label: "20 min", value: 20 },
	{ label: "25 min", value: 25 },
	{ label: "30 min", value: 30 },
	{ label: "35 min", value: 35 },
	{ label: "40 min", value: 40 },
	{ label: "45 min", value: 45 },
	{ label: "50 min", value: 50 },
	{ label: "55 min", value: 55 },
].filter(Boolean);
const MAX_ALARM = 16;
const HIGH_TEMP = 50;
export {
	DAYS,
	SCHEDULE_DURATION_HOURS,
	SCHEDULE_DURATION_MINUTES,
	MAX_ALARM,
	HIGH_TEMP,
	APP_CONFIG,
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
//  * @param 6 APP_ID_TOKEN (addAppidAPI)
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
