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
//     0: "MESSAGE_TRANSFER",
//     1: "APP_STATE",
//     2: "LOCAL_STORAGE",
//     3: "API",
//     4: "COUNTS",
//     5: "STATE_UPDATE",
//     6: "GENERAL_INFO",
//     7: "HARDWARE_INFO",
//     PAIRING: "PAIRING",
//     COMMUNICATION: "COMMUNICATION",
//     PERMISSION: "PERMISSION"
//    };

import { APP_CONFIG } from "../config";

//    /**
//     * @description MODULE DESCRIPTION
//     * @param 0 - PAIRING
//     * @param 1 - CONNECTIVITY
//     * @param 2 - MESSAGE_TRANSFER_ARCHITECTURE
//     * @param 3 - OTA
//     * @param 4 - DYNAMIC_CERTIFICATE
//     * @param 5 - ROUTER
//     * @param 6 - ANALYTICS
//     * @param 7 - OFFLINE_SYNC
//     * @param 8 - SETTINGS
//     * @param 9 - ACCOUNTS
//     * @param 10- DEVICE_INFO
//     * @param 11- LOCAL_NOTIFICATION
//     * @param 12- SCHEDULER
//     * @param 13- APP_ID_AUTHENTICATION_REMOVE_DEVICE_ADMIN
//     * @param 14- SECURITY_BLE_WIFI
//     * @param 15- APP_VERSION_UPDATE
//     * @param 16- PUSH_NOTIFICATION
//     * @param 17- USER_AUTHENTICATION
//     * @param 18- INSTANT_ONOFF
//     * @param 19- DEVICE_MESSAGE_TRANSFER
//     * @param 20- RECOMMENDATION
//     */
//    export const MODULE_NUMBER = {
//     pairing: "10",
//     communication: "11",
//     2: "12",
//     3: "13",
//     4: "14",
//     5: "15",
//     6: "16",
//     7: "17",
//     8: "18",
//     9: "19",
//     10: "20",
//     11: "21",
//     12: "22",
//     13: "23",
//     14: "24",
//     15: "25",
//     16: "26",
//     17: "27",
//     18: "28",
//     19: "29",
//     20: "30",
//     permission: "32"
//    };
//    /**
//     * @param 0 - INFO
//     * @param 1 - WARN
//     * @param 2 - ERROR
//     * @param 3 - DEV_NOTIFY
//     */
//    export const LOG_TYPE = {
//     0: "INFO",
//     1: "WARN",
//     2: "ERROR",
//     3: "DEV_NOTIFY",
//    };

export const HARDWARE_TYPE = {
	BLE: "BLE",
	WIFI: "WIFI",
	SOCKET: "SOCKET",
	SOCKETIO: "SOCKET.IO",
	CAMERA: "CAMERA",
};

export const ROLE_TYPE = {
	fullAccess: 1,
	partialAccess: 2,
	viewAccess: 3,
	adminAccess: 4,
};

/**
 * @param 0 - Message_Transfer
 * @param 1 - App_State
 * @param 2 - Local_Storage
 * @param 3 - API
 * @param 4 - Counts
 * @param 5 - State_Update
 * @param 6 - General_Info
 */
export const CONSOLE_MODE = {
	0: "MESSAGE_TRANSFER",
	1: "APP_STATE",
	2: "LOCAL_STORAGE",
	3: "API",
	4: "COUNTS",
	5: "STATE_UPDATE",
	6: "GENERAL_INFO",
	7: "HARDWARE_INFO",
	PAIRING: "PAIRING",
	COMMUNICATION: "COMMUNICATION",
	PERMISSION: "PERMISSION",
};

/**
 * @description MODULE DESCRIPTION
 * @param 0 - PAIRING
 * @param 1 - CONNECTIVITY
 * @param 2 - MESSAGE_TRANSFER_ARCHITECTURE
 * @param 3 - OTA
 * @param 4 - DYNAMIC_CERTIFICATE
 * @param 5 - ROUTER
 * @param 6 - ANALYTICS
 * @param 7 - OFFLINE_SYNC
 * @param 8 - SETTINGS
 * @param 9 - ACCOUNTS
 * @param 10- DEVICE_INFO
 * @param 11- LOCAL_NOTIFICATION_MAINTENANCE
 * @param 12- SCHEDULER
 * @param 13- APP_ID_AUTHENTICATION_REMOVE_DEVICE_ADMIN
 * @param 14- SECURITY_BLE_WIFI
 * @param 15- APP_VERSION_UPDATE
 * @param 16- PUSH_NOTIFICATION
 * @param 17- USER_AUTHENTICATION
 * @param 18- INSTANT_ONOFF
 * @param 19- DEVICE_MESSAGE_TRANSFER
 * @param 20- RECOMMENDATION
 * @param 21- SERVER_TRANSFER
 * @param 22- AI_ML_Module
 * @param 23- All_Modules_Update
 * @param 24- Retry_Message_Handler
 * @param 25- Report
 */
export const MODULE_NUMBER = {
	pairing: "10",
	communication: "11",
	2: "12",
	3: "13",
	4: "14",
	5: "15",
	6: "16",
	7: "17",
	8: "18",
	9: "19",
	10: "20",
	11: "21",
	12: "22",
	13: "23",
	14: "24",
	15: "25",
	16: "26",
	17: "27",
	18: "28",
	19: "29",
	20: "30",
	21: "31",
	23: "33",
	24: "34",
	25: "35",
	permission: "32",
};
/**
 * @param 0 - INFO
 * @param 1 - WARN
 * @param 2 - ERROR
 * @param 3 - DEV_NOTIFY
 */
export const LOG_TYPE = {
	0: "INFO",
	1: "WARN",
	2: "ERROR",
	3: "DEV_NOTIFY",
};

/**
 * @description API ids as per route name along with their API func name
 * @param 0 LIST_OF_DEVICE (getAssociativeDevices)
 * @param 1 DELETE_DEVICE (deleteDevice)
 * @param 2 ADD_DEVICE (addDevice)
 * @param 3 KEY (secondUserToken)
 * @param 4 TOKEN (secondUserPinGeneration)
 * @param 5 ADMIN_CONFIG_UPDATE (edit_admin)
 * @param 6 APP_ID_TOKEN (addAppidAPI)
 * @param 7 ROUTER_INFO (edit_router_credentials)
 * @param 8 UPDATE_OTA_FLAG (UpdateServerOTA_API)
 * @param 9 UPDATE_SETTING (device_details_overall_editAPI & SettingsUpdate)
 * @param 10 DEVICE_DETAILS (device_details_update_api)
 * @param 11 UPDATE_BUILD_NUMBER (deviceVersionUpdate)
 * @param 12 SPECIFIC_DEVICE_DETAILS (device_Specific_details)
 * @param 13 RETRIEIVE_DEVICE_ID (DeviceID_Getting)
 * @param 14 DEVICE_STATUS_UPDATE (DeviceInfoApi)
 * @param 15 DEVICE_TMP_STATES_UPDATE (Temperature_connect_status_Api)
 * @param 16 UPDATE_DEVICE_BASED_ON_ID (updateDeviceBasedOnIdAPI)
 * @param 17 lOGIN (login)
 * @param 18 OTP_VERIFY (otpVerify)
 * @param 19 RESEND_OTP (resendOTP)
 * @param 20 USER_REGISTERATION (register)
 * @param 21 ALL_USER (user_details)
 * @param 22 EDIT (user details update & sendUserDetails)
 * @param 23 ACCOUNT_DELETE (accountDelete)
 * @param 24 UPDATE_USER_INFO (age_gender_new_aiml_api)
 * @param 25 DEVICE_CONNECTION_UPDATE (setDeviceConDisAPI)
 * @param 26 ANALYTICS (usage_session_Update)
 * @param 27 APP_VERSION (appUpdate)
 * @param 28 ANALYTICS(retrieve_Monthly_Analytics)
 * @param 29 DEVICE_ID_RETRIEVE (retrieve_device_Id)
 * @param 30 PERIODIC_DATA_Update (setPeriodicData_API)
 * @param 31 CERT_DOWNLOAD (fetchServerCert)
 * @param 32 DEVICE_VERSION_CHECK (deviceVersionCheck)
 * @param 33 PERIODIC (fetchBinFile)
 * @param 34 APPLOG_UPLOAD (issueReport)
 * @param 35 CERT_COMPARE (certVersCompare)
 */
export const API_IDS = {
	0: "3",
	1: "2",
	2: "1",
	3: "10",
	4: "9",
	5: "4",
	6: "5",
	7: "13",
	8: "15",
	9: "8",
	10: "7",
	11: "31",
	12: "12",
	13: "18",
	14: "22",
	15: "21",
	16: "32",
	17: "202",
	18: "203",
	19: "204",
	20: "201",
	21: "205",
	22: "208",
	23: "210",
	24: "212",
	25: "301",
	26: "401",
	27: "451",
	28: "404",
	29: "18",
	30: "351",
	31: "556",
	32: "461",
	33: "462",
	34: "2001",
	35: "553",
};

// export const ConsoleStorageSize = 6 * 1024 * 1024; // 6MB in bytes
export const ConsoleStorageSize = APP_CONFIG && APP_CONFIG.LONG_RUN ? 10000000 : 6000;
// export const consoleCropSize = 4 * 1024 * 1024; // 4MB in bytes
export const consoleCropSize = 4000;
export const IssueReportDescription = "descriptionfile";
export const analytic_api_loop_hit_count = 10;
export const HomeAnalyticsPrecision = false;
export const FirmwareNotUpdated = "NotUpdated";
export const FirmwareUpdateInprogress = "Inprogress";
export const FirmwareUpdated = "Updated";
export const EVENT_DELAY = 300;
export const DEFAULT_DEVICENAME = "device";
export const DEFAULT_SWITCHBOARD = "Panel";
export const APPLOG_NAME = "Innomate";
export const DEVICE_LOG_NAME = "InnomateDeviceLOG";
export const deviceLogCropSize = 2000;
export const DEFAULT_LIGHT_DIMMER = 100;
export const DEFAULT_FAN_CONTROL = 100;
export const LIGHT_DIMMER = "Light Dimmer";
export const FAN_CONTROL = "Fan Control";
export const THERMOSTAT = "Thermostat";

export const LIGHT_DIMMER_CONFIG = [];
export const FAN_CONTROL_CONFIG = [25, 50, 75, 100];
export const INSTANT_DIMMER_FLAG = true;
export const PRODUCT_TYPE = "5";
export var BLESECURITY = true;
export const APP_NAME = "innomate";
export const DEVICE_NAME = "innomate";
export const DEVICE_NAME1 = "AC";

export const THREEPHASE_ENRGY_ID_PARAM = {
	1: 12,
};

export const ENERGY_ID_PARAM = {
	0: 1,
	1: 6,
	2: 7,
	3: 8,
	4: 9,
	5: 10,
	6: 11,
	7: 12,
};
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
const FAN_SPEED_LABELS = {
	25: "1",
	50: "2",
	75: "3",
	100: "4",
};

export const fanControlConfig = (sliderValue) => FAN_SPEED_LABELS[sliderValue] ?? "Maximum";

const DEVICE_TYPE = {
	DIMMER: "light_dimmer",
	SMAMP_MAX: "max",
	SMAZER: "smazer",
	SZEPHYR: "szephyr",
	IR_SENSOR: "ir_sensor",
	MOTION_SENSOR: "motion_sensor",
	MULTI_SENSOR: "multi_sensor",
	WATER_SENSOR: "water_sensor",
};
const PRODUCT_NAME = {
	MAX: "0",
	SMZ: "1",
	SWB: "2",
	UNI: "3",
	PRO: "4",
	SPL: "5",
	SAC: "6",
};

const SWITCH_TYPE = {
	WASHINGMACHINE: "Washingmachine",
	THREE_PHASE_MOTOR: "3-Phase Motor",
	LIGHT_DIMMER: "Light Dimmer",
	FAN_CONTROL: "Fan Control",
	THREE_PIN_SOCKET: "3 pinsocket",
	THREE_PIN_SOCKET_UAE: "3 pinsocketUAE",
	AC: "ac",
	COOKER: "cooker",
	COVE_LIGHT: "covelight",
	BACKWARD_ROOM: "BACKWARDROOM",
	SZEPHYR: "szephyr",
	SMAMPMAX: "smampmax",
	SMAZER: "smazer",
	THERMOSTAT: "Thermostat",
	WATER_LEVEL: "Water Level",
	MULTI_SENSOR: "Multi Sensor",
	MOTION_SENSOR: "Motion Sensor",
	IR_TELEVISION: "IR Television",
	IR_AIR_CONDITIONER: "IR Air Conditioner",
};

export { DEVICE_TYPE, SWITCH_TYPE, PRODUCT_NAME };
