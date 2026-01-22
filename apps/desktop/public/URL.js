let APP_CONFIG = {};
// let ENV_Value = ENV_MODE || ENV_MODE;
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
const REACT_APP_STAGE_DOMAIN = "user.iinvsys.com";
const REACT_APP_STAGE_PORT = 5576;
const REACT_APP_STAGE_ANLY = 5576;
const REACT_APP_STAGE_CORE = "/core1";
const REACT_APP_STAGE_ANALYTICAL = "/analytical1";
const REACT_APP_STAGE_SOCKET_IO_ADDRESS_FALSE = "https://user.iinvsys.com:5576/false";
const STAGE_CORE_API_URL = "https://ftp.iinvsys.com:55576/core1/sac/";
const STAGE_ANALYTICS_API_URL = "https://ftp.iinvsys.com:55576/analytical1/sac/";
const STAGE_SERVER_PROVISIONING = "wss://ftp.iinvsys.com:55568";
const STAGE_SOCKET_IO_ADDRESS_FALSE = "https://ftp.iinvsys.com:55576/false";
const STAGE_SOCKET_IO_ADDRESS_TRUE = "https://ftp.iinvsys.com:55576/true";
const STAGE_CORE_API_URL_COMMON = "https://ftp.iinvsys.com:55576/core1/";
const STAGE_CORE_LOG_URL = "http://ftp.iinvsys.com:55571/applogs/upload";
const REACT_APP_PROD_HOUSE_DOMAIN = "acprodhouse.iinvsys.com";
const REACT_APP_PROD_HOUSE_PORT = "8443";
const REACT_APP_PROD_HOUSE_CORE = "/core1";
const REACT_APP_PROD_HOUSE_ANALYTICAL = "/analytical1";
const REACT_APP_PROD_SOCKET_IO_ADDRESS_FALSE = "https://acprodhouse.iinvsys.com:8443/false";
// #DYNAMIC URL ONPERMISE
const CustomIP = "192.168.0.169";
const ENV_Value = "PRODUCTION_HOUSE";
const SECURE_API_URL = "yes";
const SECURE_APP_SERVER_URL = "yes";
const MULTI_SMART_PANEL = "yes";
const REACT_APP_ON_PERM_DOMAIN = CustomIP;
const REACT_APP_ON_PERM_PORT = 55536;
const REACT_APP_ON_PERM_ANLY = 55537;
const REACT_APP_PROD_HOUSE_ANLY = 8443;
const REACT_APP_ON_PERM_CORE_API_URL = "";
const REACT_APP_ON_PERM_ANALYTICS_API_URL = "";
const REACT_APP_ON_PERM_SOCKET_IO_ADDRESS_FALSE = `${
	SECURE_APP_SERVER_URL == "yes" ? "https" : "http"
}://${CustomIP}:55540/false`;
const REACT_APP_SECURE_API_URL = SECURE_API_URL == "yes" ? true : false;
const REACT_APP_SECURE_APP_SERVER_URL = SECURE_APP_SERVER_URL == "yes" ? true : false;
const REACT_APP_multi_smart_panel = MULTI_SMART_PANEL == "yes" ? true : false;
// const REACT_APP_ON_PERM_SOCKET_IO_ADDRESS_TRUE = "https://ftp.iinvsys.com:55540/true";
// const REACT_APP_ON_PERM_CORE_API_URL_COMMON = "https://ftp.iinvsys.com:55536/";
// const REACT_APP_ON_PERM_CORE_LOG_URL = "https://ftp.iinvsys.com:55545/applogs/upload";
// const REACT_APP_ON_PERM_SERVER_PROVISIONING = "wss://ftp.iinvsys.com:55541";
switch (ENV_Value) {
	case "STAGING":
		APP_CONFIG = {
			https: true,
			DOMAIN: REACT_APP_STAGE_DOMAIN,
			PORT: REACT_APP_STAGE_PORT,
			ANLY_PORT: REACT_APP_STAGE_ANLY,
			CORE_API_URL: REACT_APP_STAGE_CORE,
			ANALYTICS_API_URL: REACT_APP_STAGE_ANALYTICAL,
			SOCKET_IO_ADDRESS_FALSE: REACT_APP_STAGE_SOCKET_IO_ADDRESS_FALSE,
		};
		break;
	case "DEVELOPEMENT":
		APP_CONFIG = {
			https: true,
			CONSOLE: true,
			BASEURL: DEV_CORE_API_URL,
			BASEURL1: DEV_ANALYTICS_API_URL,
			ANLY_PORT: REACT_APP_ON_PERM_ANLY,
			SOCKET_IO_FALSE: DEV_SOCKET_IO_ADDRESS_FALSE,
			SOCKET_IO_TRUE: DEV_SOCKET_IO_ADDRESS_TRUE,
			SERVER_PROVISIONING: DEV_SERVER_PROVISIONING,
			BASEURL_COMMON: DEV_CORE_API_URL_COMMON,
			APP_LOG_URL: DEV_CORE_LOG_URL,
			srv_typ: 0,
		};
		break;
	case "PRODUCTION":
		APP_CONFIG = {
			https: true,
			CONSOLE: false,
			BASEURL: PROD_CORE_API_URL,
			BASEURL1: PROD_ANALYTICS_API_URL,
			ANLY_PORT: REACT_APP_ON_PERM_ANLY,
			SOCKET_IO_FALSE: PROD_SOCKET_IO_ADDRESS_FALSE,
			SOCKET_IO_TRUE: PROD_SOCKET_IO_ADDRESS_TRUE,
			SERVER_PROVISIONING: PROD_SERVER_PROVISIONING,
			BASEURL_COMMON: PROD_CORE_API_URL_COMMON,
			APP_LOG_URL: PROD_CORE_LOG_URL,
			srv_typ: 2,
		};
		break;
	case "ONPERMISE":
		APP_CONFIG = {
			https: false,
			DOMAIN: REACT_APP_ON_PERM_DOMAIN,
			PORT: REACT_APP_ON_PERM_PORT,
			ANLY_PORT: REACT_APP_ON_PERM_ANLY,
			CORE_API_URL: REACT_APP_ON_PERM_CORE_API_URL,
			ANALYTICS_API_URL: REACT_APP_ON_PERM_ANALYTICS_API_URL,
			SOCKET_IO_ADDRESS_FALSE: REACT_APP_ON_PERM_SOCKET_IO_ADDRESS_FALSE,
		};
		break;
	case "PRODUCTION_HOUSE":
		APP_CONFIG = {
			https: true,
			DOMAIN: REACT_APP_PROD_HOUSE_DOMAIN,
			PORT: REACT_APP_PROD_HOUSE_PORT,
			ANLY_PORT: REACT_APP_PROD_HOUSE_ANLY,
			CORE_API_URL: REACT_APP_PROD_HOUSE_CORE,
			ANALYTICS_API_URL: REACT_APP_PROD_HOUSE_ANALYTICAL,
			SOCKET_IO_ADDRESS_FALSE: REACT_APP_PROD_SOCKET_IO_ADDRESS_FALSE,
		};
		break;
	default:
		APP_CONFIG = {
			DOMAIN: REACT_APP_PROD_HOUSE_DOMAIN,
			PORT: REACT_APP_PROD_HOUSE_PORT,
			ANLY_PORT: REACT_APP_ON_PERM_ANLY,
			CORE_API_URL: REACT_APP_PROD_HOUSE_CORE,
			ANALYTICS_API_URL: REACT_APP_PROD_HOUSE_ANALYTICAL,
			SOCKET_IO_ADDRESS_FALSE: REACT_APP_PROD_SOCKET_IO_ADDRESS_FALSE,
		};
		break;
}
console.log("APP_CONFIG", APP_CONFIG);
export { APP_CONFIG, ENV_Value };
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
