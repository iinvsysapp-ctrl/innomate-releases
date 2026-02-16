import { ISUNIFIED, PRODUCT_TYPE } from "../../../constants";

export const MODE = {
	PAIRING: 1,
	CONNECTIVITY: 2,
};

export const SETUP = {
	SHOW_BLINKING_PROMPT: 1,
	PAIRING_MODE_DECIDER: 2,
	ROUTER_EXIST_CHECK: 3,
	PROCEEDTOPAIRING: 4,
};
export const SETUPNEW = {
	SHOW_BLINKING_PROMPT: 1,
	PERMISSIONS: 2,
	TURN_ON_BLE: 3,
	TURN_ON_WIFI: 4,
	ROURT_CHECK: 5,
	PAIRING_DECIDER: 6,
};
export const PAIRING_PERMISSION = {
	AIRPLANE_TURN_OFF: 1,
	LOCATION: 2,
	LOCATION_TURN_ON: 3,
	BLE: 4,
	LOCAL_NETWORK: 5,
	COMPLETE: 6,
};
export const BLE_PAIRING = {
	CHECK_PERMISSIONS: 1,
	TURN_ON_BLE: 2,
	SCAN_BLE: 3,
	CONNECT_BLE: 4,
	SEND_BLE_MESSAGES: 5,
};

export const WIFI_PAIRING = {
	CHECK_PERMISSIONS: 1,
	TURN_ON_WIFI: 2,
	TRY_SMARTCONFIG: 3,
	SEARCH_AP: 4,
	CONNECT_AP: 5,
	CONNECT_MANUAL_AP: 6,
	CHECK_MANUAL_CONNECTION: 7,
	SEND_WIFI_MESSAGES: 8,
};

export const SCAN_RETRY = 3;
export const SCAN_DELAY = 100;

export const BLE_CONNECT_RETRY = 3;
export const BLE_CONNECT_TIMEOUT = 4000;
export const BLE = 1;
export const WIFI = 2;
export const ROUTER = 3;
export const PAIRING_SUCCESS = 100;
export const PAIRING_FAILURE = 99;
export const CLEAN_UP = -1;
export const PAIRING_WIFI_PASSWORD = "mypassword";
export const TOTAL_PAIRING_SECONDS = 180;
export const TIMING_INTERVAL = 1000;
export const SMART_CONFIG_TIMEOUT = 60;
export const SMART_CONFIG_TIMEOUT_WR = 75;

export const MANUAL_ACTIONS = {
	ENABLE_LOCATION_ON: 1,
	ENABLE_WIFI_ON: 2,
	CONNECT_WIFI: 3,
};

export const BLE_SCAN_CONFIG = {
	TIMEOUT: 40000,
	RETRIES: 2,
	DELAY: 2000, //milliseconds
};

export const BLE_CONNECT_CONFIG = {
	TIMEOUT: 10000,
	RETRIES: 4,
	DELAY: 1000, //milliseconds
};

export const ROUTER_AUTO_CONNECT_TIME = 3000;

export let DEVICE_AP_SSID = "iinv_";
export let BLE_DEVICE_NAME = "iinv_";
export const WIFI_SCAN_CONFIG = {
	TIMEOUT: 60000,
	RETRIES: 2,
	DELAY: 10000, //milliseconds
};

export const WIFI_CONNECT_CONFIG = {
	TIMEOUT: 5000,
	RETRIES: 2,
	DELAY: 3000, //milliseconds
};

export const WIFI_GET_IP_CONFIG = {
	TIMEOUT: 0,
	RETRIES: 2,
	DELAY: 3000, //milliseconds
};
export const WIFI_GET_SSID_CONFIG = {
	TIMEOUT: 0,
	RETRIES: 2,
	DELAY: 5000, //milliseconds
};

export const SERVER_PORT = 55557;
export const MESSAGE_RETRY_TIME = 3;
export const MESSAGE_ACK_WAIT_TIME = 4000;

export const PAIRING_MODE = {
	BLE: 1,
	ROUTER: 1,
	WIFI: PRODUCT_TYPE == "5" ? 0 : 1,
};

/**
0 - "SKT-15A" - max 
1 - "SMZ" - smazer
2 - "SWB" - waterBottle
3 - "SKT-5A"- uni
4 - "SKT-5A-USB" - pro
5 - "SmartPanel" - not prepared
6 -"SAC" - AC
 */

// switch (PRODUCT_TYPE) {
// 	case "0":
// 		DEVICE_AP_SSID = "iinv_smampmax";
// 		BLE_DEVICE_NAME = "iinv_smampmax";
// 		break;
// 	case "1":
// 		DEVICE_AP_SSID = "iinv_smazer";
// 		BLE_DEVICE_NAME = "iinv_smazer";
// 		break;
// 	case "2":
// 		DEVICE_AP_SSID = "iinv_swb";
// 		BLE_DEVICE_NAME = "iinv_swb";
// 		break;
// 	case "3":
// 		DEVICE_AP_SSID = "iinv_smampuni";
// 		BLE_DEVICE_NAME = "iinv_smampuni";
// 		break;
// 	case "4":
// 		DEVICE_AP_SSID = "iinv_smamppro";
// 		BLE_DEVICE_NAME = "iinv_smamppro";
// 		break;
// 	case "5":
// 		DEVICE_AP_SSID = "iinv_spnl";
// 		BLE_DEVICE_NAME = "iinv_spnl";
// 		break;
// 	case "6":
// 		DEVICE_AP_SSID = "iinv_smartac";
// 		BLE_DEVICE_NAME = "iinv_smartac";
// 		break;
// 	default:
// 		break;
// }

export const ANDROID_VERSION_AUTOMATIC_TURN_ON_BLE = 33;
