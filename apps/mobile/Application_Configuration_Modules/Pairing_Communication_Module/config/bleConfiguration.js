import { Platform } from "react-native";
import { getAsyncStorage } from "../../commonFunctions/common_appStateHandler";
export const BLE_DEVICE_NAME = "iinv_smartac";
export const SERVICE_UUID =
	Platform.OS === "android" ? "000000ff-0000-1000-8000-00805f9b34fb" : "00FF";
export const CHAR_UUID_NOTIFY =
	Platform.OS === "android" ? "0000ff03-0000-1000-8000-00805f9b34fb" : "FF03";
export const CHAR_UUID_WRITE =
	Platform.OS === "android" ? "0000ff01-0000-1000-8000-00805f9b34fb" : "FF01";
export const CHAR_UUID_READ = "0000ff02-0000-1000-8000-00805f9b34fb";
export const BLE_BOND_PASSWORD = "123456";
export const SERVICE_UUIDs =
	Platform.OS === "android"
		? ["000000ff-0000-1000-8000-00805f9b34fb", "000000ff-0000-1000-8000-00805f9b34fb"]
		: ["00FF"];

export var BLE_MTU_SIZE;
export var BLE_MTU_DEVIATION = 12;
/**
 * for android mtu size will be changing based on mobile
 * for ios it will be constant 178
 */
export const fetchMtu = async () => {
	if (Platform.OS === "android") {
		BLE_MTU_SIZE = await getAsyncStorage("BLE_MTU_SIZE");
		// BLE_MTU_SIZE = 246
		if (BLE_MTU_SIZE) BLE_MTU_SIZE = parseInt(BLE_MTU_SIZE, 10);
	} else {
		BLE_MTU_SIZE = 178;
	}
};

const DEVICE_MTU_SIZE = {};
/**
 * Set the MTU for device serial number to use for local purpose
 * @param {String} serial serial number of the device
 * @param {Number} data BLE Mtu of the device
 */
export const setDeviceMTU = (serial, data) => {
	DEVICE_MTU_SIZE[serial] = data;
};

/**
 * Get the MTU of the given serial number to use locally
 * @param {String} serial serial number of the device
 * @returns Device BLE MTU
 */
export const getDeviceMTU = (serial) => {
	return DEVICE_MTU_SIZE[serial];
};

export const CHAR_UUID_WRITE_OTA =
	Platform.OS === "android" ? "0000ff02-0000-1000-8000-00805f9b34fb" : "FF02";
export const BLEScanTime = 15000;
export const CHAR_UUID_NOTIFY_BLE_LOGGING =
	Platform.OS === "android" ? "0000ff04-0000-1000-8000-00805f9b34fb" : "FF04";
