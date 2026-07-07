// import { PRODUCT_TYPE } from "../../../constants";
import { APP_CONFIG } from "@packages/shared";
import { PRODUCT_TYPE } from "../../commonConfiguration/commonConstants";
// import { APP_CONFIG } from "../../config";
export const BLE = 1;
export const MDNS = 2;
export const WIFI = 3;
export const SERVER = 4;
export const CONNECTIVITY_MODE = MDNS;
export const CONNECTIVITY_MODES = [BLE];
export let DEVICE_EXTENSION = "";
export const MDNS_Scan_TIMEOUT = 6000;
export const DEVICE_WIFI_PASSWORD = "mypassword";
export const COMMUNICATION_SETUP = {
	PERMISSION: 1,
	TURN_ON_BLE: 2,
	TURN_ON_LISTNER: 3,
	COMPLETED: 4,
};

export const BLE_COMMUNICATION = {
	SCAN: 2,
	CONNECT: 3,
	CONNECTIVITY_ESTABLISHED: 4,
	PERMISSONCHECK_BLE: 0,
	AUTOCONNECT: 1,
};

export const MDNS_COMMUNICATION = {
	initilizeMDNS: 1,
	checkRouterForMdns: 2,
	startMDNSscan: 3,
	getMDNSservice: 4,
	sendMessage_Through_socket: 5,
	PERMISSONCHECK_MDNS: 0,
	AUTOCONNECT: 6,
};

export const getMDNS_SCANconfig = {
	TIMEOUT: 0,
	RETRIES: 2,
	DELAY: 6000, //milliseconds
};

export const WIFI_COMMUNICATION = {
	CURRENT_CONNECTION: 1,
	SCAN: 2,
	CHECK_WIFI_STATUS: 3,
	CONNECT: 4,
	CONNECT_MANUALLY: 5,
	GATEWAY: 6,
	CREATE_SOCKET: 7,
	FAILURE: 8,
	PERMISSONCHECK_WIFI: 0,
};

export const MDNS_SCAN_TIME = 20000;
export const USEBLE = 1;

export const wifiProcessConfig = { leading: false, trailing: true };
export const wifiProcessThrottleTime = 5000; //ms>

// export var SOCKETIOADDRESSFALSE = "wss://ftp.iinvsys.com/false";
// export var SOCKETIOADDRESSTRUE = "wss://ftp.iinvsys.com/true";
// export const getSOCKETIOADDRESSFALSE = () => APP_CONFIG.SOCKET_IO_FALSE;
// export const getSOCKETIOADDRESSTRUE = () => APP_CONFIG.SOCKET_IO_TRUE;

export const WiFi_MTU_SIZE = 1000;
export const BLE_CONNECT_TIMEOUT = 20000;

export const BLE_SCAN_ERROR_600 = 3500;
export const BLE_SCAN_ERROR_DEFAULT = 5000;

export const WIFI_AP_COMMUNICATION = 0;

//For Retry message timer function
export const RETRY_MESSAGE_TIMER = 2000;
export const MAX_MESSAGE_RETRIES = 3;

/**
0 - "SKT-15A" - max 
1 - "SMZ" - smazer
2 - "SWB" - waterBottle
3 - "SKT-5A"- uni
4 - "SKT-5A-USB" - pro
5 - "SmartPanel" - not prepared
6 - "SAC" - AC
 */
switch (PRODUCT_TYPE) {
	case "0":
		DEVICE_EXTENSION = "SAM";
		break;
	case "1":
		DEVICE_EXTENSION = "SMZ";
		break;
	case "2":
		DEVICE_EXTENSION = "SWB";
		break;
	case "3":
		DEVICE_EXTENSION = "SAU";
		break;
	case "4":
		DEVICE_EXTENSION = "SAP";
		break;
	case "5":
		DEVICE_EXTENSION = "SPL";
		//not fixed
		break;
	case "6":
		DEVICE_EXTENSION = "SAC";
		break;
	default:
		break;
}

export const TCP_SOCKET_CREATION_TIME = 30000;
export const SOCKET_PING_TIME0 = 15000;
export const SOCKET_PING_TIME1 = 25000;
export const SOCKET_PING_RESPONSE_TIME = 35000;
