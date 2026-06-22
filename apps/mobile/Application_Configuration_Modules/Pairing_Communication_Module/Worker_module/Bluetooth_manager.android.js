import { NativeModules, NativeEventEmitter, Platform } from "react-native";
const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
import AsyncStorage from "@react-native-async-storage/async-storage";
import EventEmitter from "react-native-eventemitter";
import Ble_Manager from "react-native-ble-manager";
import { bleManagerPLX } from "./BLEInitializer";
import CPromise from "c-promise2";
import AndroidOpenSettings from "react-native-android-open-settings";
//*************Dependent Module change for multi product**************//
import { saveConsole } from "@packages/shared";
import {
	SERVICE_UUID,
	CHAR_UUID_NOTIFY,
	BLE_MTU_SIZE,
	CHAR_UUID_WRITE,
	fetchMtu,
	BLE_MTU_DEVIATION,
	CHAR_UUID_NOTIFY_BLE_LOGGING,
} from "../config/bleConfiguration";
import { BLE_SCAN_CONFIG, BLE_CONNECT_CONFIG, MODE } from "../config/pairingConfig";
import { handleUpdateCharacteristicValue } from "../Pairing_Module/localSocket";
import { getDeviceMTU } from "../config/bleConfiguration";
import { setAsyncStorage } from "../../commonFunctions/common_appStateHandler";
import {
	CONSOLE_MODE,
	HARDWARE_TYPE,
	LOG_TYPE,
} from "../../commonConfiguration/commonConstants";
// import { toastShow } from "../screens/All_toast";
export var scanTimeout;
export var connectTimeout;
export var bluetooth_Pairing_Abort;
var bleUpdateListener;
var bleDisconnectListener;
var bleConnectListener;
var subscription;
var abort_Control_value = 0;
var controller = new CPromise.AbortController();

/**
 *Listener initated for Bluetooth Pairing
 * @param null
 * Modified by
 */

export const Blutooth_intiateListerner = async (mode, func1, func2, func3) => {
	//IF ANY DATA COMES FROM DEVICE THIS LISTENER TRIGGER
	if (mode == MODE.CONNECTIVITY) {
		let bleUpdateListeners = bleManagerEmitter.addListener(
			"BleManagerDidUpdateValueForCharacteristic",
			func1,
		);

		let bleDisconnectListeners = bleManagerEmitter.addListener(
			"BleManagerDisconnectPeripheral",
			func2,
		);
		let subscription = bleManagerPLX.onStateChange(func3, true);
		return [bleUpdateListeners, bleDisconnectListeners, subscription];
	} else {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.BLE,
			"Enabling BLE listner for pairing: " + JSON.stringify(bleUpdateListener),
		);
		if (bleUpdateListener == undefined || null) {
			bleUpdateListener = bleManagerEmitter.addListener(
				"BleManagerDidUpdateValueForCharacteristic",
				handleUpdateCharacteristicValue,
			);
		}
		bleDisconnectListener = bleManagerEmitter.addListener(
			"BleManagerDisconnectPeripheral",
			BleManagerDisconnectPeripheral,
		);
		bleConnectListener = bleManagerEmitter.addListener(
			"BleManagerConnectPeripheral",
			BleManagerConnectPeripheral,
		);
	}
};

/**
 *Removes Bluetooth listener
 * @param null
 * Modified by
 */
export const Bluetooth_removeListener = async (mode, listner) => {
	if (mode == MODE.CONNECTIVITY) {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.BLE,
			"REMOVE BLE LISTNER IN CONNECTIVITY",
		);
		listner.forEach((element) => {
			element?.remove();
		});
	} else {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.BLE,
			"REMOVE BLE LISTNER IN PAIRING",
		);
		// if (bleUpdateListener) {
		await bleUpdateListener?.remove();
		bleUpdateListener = undefined;
		// }
		// if (bleDisconnectListener) {
		bleDisconnectListener?.remove();
		// }
		// if (bleConnectListener) {
		bleConnectListener?.remove();
		// }
		return true;
	}
};

const BleManagerDisconnectPeripheral = (device) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.BLE,
		"DISCONNECTED PERIPHERAL IN PAIRING " + JSON.stringify(device),
	);
	if (device?.status == 0) {
		EventEmitter.emit("pairingFail", true);
	} else {
		//Need to handle
	}
};

const BleManagerConnectPeripheral = (device) => {
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[7],
		HARDWARE_TYPE.BLE,
		"device connected in pairing " + JSON.stringify(device),
	);
};

/**
 *Returns the intiated status of bluetooth manager
 * @param null
 * Modified by
 */
export const Bluetooth_initate = async () => {
	bleManagerPLX;
	var status = await Ble_Manager.start({ showAlert: false })
		.then(() => {
			return true;
		})
		.catch((error) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.BLE,
				"ERROR INTIATING BLE START " + JSON.stringify(error),
			);
			return false;
		});
	return status;
};

/**
 *Returns the index of the connected pheriperal array and gys-dvc pheripheral name
 * @param null
 * Modified by
 */
export const get_connectedBLEPeripheral = async (BLE_DEVICE_NAME) => {
	var peripheralsArrayConnected = await Ble_Manager.getConnectedPeripherals([]);
	var value = peripheralsArrayConnected?.findIndex((element) => {
		return element?.name?.toLowerCase().startsWith(BLE_DEVICE_NAME);
	});

	return { peripheralsArrayConnected, value };
};

/**
 *Returns the scanned devices with gys-dvc pheripheral name
 * @param null
 * Modified by
 * @since 2022
 */
export const get_ScannedDevice = async (BLE_DEVICE_NAME, TIMEOUT, ALL_BLE_MAC = []) => {
	let timeout = new Promise((resolve, reject) => {
		scanTimeout = setTimeout(() => {
			clearTimeout(scanTimeout);
			if (TIMEOUT != 0) reject("TIMED OUT IN SCAN " + TIMEOUT + "ms.");
		}, TIMEOUT);
	});
	let promise = new Promise((resolve, reject) => {
		bleManagerPLX.startDeviceScan(null, { allowDuplicates: false }, (err, device) => {
			if (err) {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.BLE,
					"ERROR WHILE SCANNING IN BLE " + JSON.stringify(err),
				);
				reject("Device Not Found");
			}
			if (
				device != null &&
				device.localName != null &&
				device.localName.toLowerCase().startsWith(BLE_DEVICE_NAME) &&
				!ALL_BLE_MAC.includes(device.id.toLowerCase())
			) {
				bleManagerPLX.stopDeviceScan();
				resolve(device);
			}
		});
	});
	return Promise.race([promise, timeout]).finally(() => {
		clearTimeout(scanTimeout);
		bleManagerPLX.stopDeviceScan();
	});
};

/**
 *Returns the boolean ispheripheral connected or not
 * @param mac_address
 * Modified by #
 * @since 2022
 */
export const isPheriperal_Connected = async (mac_address) => {
	return await Ble_Manager.isPeripheralConnected(mac_address, []);
};

/**
 *Returns the connected status of Blutooth
 * @param mac_address
 * @param service_UUIDS
 * Modified by #
 * @since 2022
 */

export const Bluetooth_connect = async (mac_address, service_UUIDS, TIMEOUT) => {
	let timeout = new Promise((resolve, reject) => {
		connectTimeout = setTimeout(() => {
			clearTimeout(connectTimeout);
			if (TIMEOUT) reject("BLUETOOTH CONNECT TIMED OUT " + TIMEOUT + "ms.");
		}, TIMEOUT);
	});

	let promise = new CPromise((resolve, reject) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.BLE,
			"BLUETOOTH CONNECT INITIATED MAC ADDRESS " + mac_address,
		);
		bleManagerPLX
			.state()
			.then(
				(BLEstate) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.BLE,
						"CHECKING CURRENT BLE STATE " + BLEstate,
					);
					if (BLEstate == "PoweredOn") {
						Ble_Manager.connect(mac_address)
							.then(
								async (connect) => {
									saveConsole(
										LOG_TYPE[0],
										CONSOLE_MODE[7],
										HARDWARE_TYPE.BLE,
										"BLE IS CONNECTED " + mac_address,
									);
									await isPheriperal_Connected(mac_address)
										.then(
											async (isConnected) => {
												saveConsole(
													LOG_TYPE[0],
													CONSOLE_MODE[7],
													HARDWARE_TYPE.BLE,
													"BLE CONNECTED MAC ADDRESS " + mac_address + " STATUS: " + isConnected,
												);
												if (isConnected) {
													await Ble_Manager.retrieveServices(mac_address);
													saveConsole(
														LOG_TYPE[0],
														CONSOLE_MODE[7],
														HARDWARE_TYPE.BLE,
														"BLE REQUESTED MTU " + BLE_MTU_SIZE,
													);
													let deviceMtu = 512;
													if (BLE_MTU_SIZE) {
														deviceMtu = await Ble_Manager.requestMTU(mac_address, BLE_MTU_SIZE);
														saveConsole(
															LOG_TYPE[0],
															CONSOLE_MODE[7],
															HARDWARE_TYPE.BLE,
															"BLE RESOLVED MTU " + deviceMtu,
														);
													} else {
														saveConsole(
															LOG_TYPE[0],
															CONSOLE_MODE[7],
															HARDWARE_TYPE.BLE,
															"BLE MAX SIZE OF MTU " + a[0],
														);
														deviceMtu = await startMTU(mac_address, a[0]);
													}
													await Ble_Manager.startNotification(mac_address, service_UUIDS, CHAR_UUID_NOTIFY)
														.then(
															async () => {
																saveConsole(
																	LOG_TYPE[0],
																	CONSOLE_MODE[7],
																	HARDWARE_TYPE.BLE,
																	"BLE NOTIFICATION LISTENER RESOLVED" + mac_address + " MTU " + deviceMtu,
																);
																// Start second notification channel for BLE device logging (msg ID 15)
																await Ble_Manager.startNotification(
																	mac_address,
																	service_UUIDS,
																	CHAR_UUID_NOTIFY_BLE_LOGGING,
																)
																	.then(
																		() => {
																			saveConsole(
																				LOG_TYPE[0],
																				CONSOLE_MODE[7],
																				HARDWARE_TYPE.BLE,
																				"BLE NOTIFICATION LISTENER RESOLVED FOR BLE LOGGING CHANNEL " + mac_address + " MTU " + deviceMtu,
																			);
																			resolve({
																				listner: "Listener",
																				mtu: deviceMtu,
																			});
																		},
																		(err) => {
																			saveConsole(
																				LOG_TYPE[0],
																				CONSOLE_MODE[7],
																				HARDWARE_TYPE.BLE,
																				"ERROR FAILED TO NOTIFICATION LISTENER FOR BLE LOGGING CHANNEL " + mac_address,
																			);
																			reject("BLE Connect Start Notification Failed for logging channel", err);
																		},
																	)
																	.catch((err) => {
																		saveConsole(
																			LOG_TYPE[2],
																			CONSOLE_MODE[7],
																			HARDWARE_TYPE.BLE,
																			"ERROR FAILED TO CONNECT BLE LOGGING CHANNEL MAC " + mac_address + " ERROR " + JSON.stringify(err),
																		);
																		return err;
																	});
															},
															(err) => {
																saveConsole(
																	LOG_TYPE[0],
																	CONSOLE_MODE[7],
																	HARDWARE_TYPE.BLE,
																	"ERROR FAILED TO NOTIFICATION LISTENER " + mac_address,
																);
																reject("BLE Connect Start Notification Failed ", err);
															},
														)
														.catch((err) => {
															saveConsole(
																LOG_TYPE[2],
																CONSOLE_MODE[7],
																HARDWARE_TYPE.BLE,
																"ERROR FAILED TO CONNECT BLE MAC " +
																	mac_address +
																	"ERROR" +
																	JSON.stringify(err),
															);
															return err;
														});
												} else {
													reject("Peripheral Not Connected");
												}
											},
											(err) => {
												saveConsole(
													LOG_TYPE[2],
													CONSOLE_MODE[7],
													HARDWARE_TYPE.BLE,
													"ERROR FAILED TO CONNECT BLE MAC " +
														mac_address +
														" ERROR " +
														JSON.stringify(err),
												);
												reject(err);
											},
										)
										.catch((err) => {
											saveConsole(
												LOG_TYPE[2],
												CONSOLE_MODE[7],
												HARDWARE_TYPE.BLE,
												"ERROR FAILED TO CONNECT BLE MAC " + mac_address + " ERROR " + JSON.stringify(err),
											);
											reject(err);
										});
								},
								(err) => {
									saveConsole(
										LOG_TYPE[2],
										CONSOLE_MODE[7],
										HARDWARE_TYPE.BLE,
										"ERROR FAILED TO CONNECT BLE MAC " + mac_address + " ERROR " + JSON.stringify(err),
									);
									reject(err);
								},
							)
							.catch((err) => {
								reject(err);
							});
					} else {
						reject("BLE is in different state");
					}
				},
				(err) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.BLE,
						"ERROR BLE STATE CHECK " + mac_address + " ERROR " + JSON.stringify(err),
					);
					reject(err);
				},
			)
			.catch((error) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.BLE,
					"ERROR BLE STATE CHECK " + mac_address + " ERROR " + JSON.stringify(error),
				);
				reject(error);
			});
	}).listen(controller.signal);
	return Promise.race([promise, timeout]).finally(() => {
		clearTimeout(connectTimeout);
	});
};

/**
 *Stops Device scan if in progress.
 * @param null
 * Modified by
 */
export const stopDeviceScan = () => {
	bleManagerPLX.stopDeviceScan();
};

/**
 *Disconnect Bluetooth.
 * @param mac_address
 * Modified by
 */
export const disconnect_Bluetooth = async (mac_address) => {
	await Ble_Manager.disconnect(mac_address, false)
		.then(() => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.BLE,
				"BLE DISCONNECTED " + mac_address,
			);
			return true;
		})
		.catch((error) => {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.BLE,
				"ERROR BLE DISCONNECTED " + mac_address + " ERROR " + JSON.stringify(error),
			);
			return error;
		});
};

/**
 *Enable Bluetooth.This function blocks until BLE is in PoweredOn state.
 * @param null
 * Modified by
 */
export const enable_Bluetooth = async () => {
	var boolean;
	return new Promise(async (resolve, reject) => {
		subscription = bleManagerPLX.onStateChange((state) => {
			if (state === "PoweredOn") {
				subscription.remove();
				resolve(true);
			}
		}, true);
		try {
			await bleManagerPLX.enable();
			// await Ble_Manager.enableBluetooth()
		} catch (error) {
			reject();
			subscription.remove();
		}
		return boolean;
	});
};

export const remove_subscribe = () => {
	if (Platform.OS === "ios" && subscription != "") {
		subscription.remove();
		return true;
	} else {
		return false;
	}
};

/**
 *Clearing all states and Bluetooth manager.
 * @param null
 * Modified by
 */
export const clearBlutooth_manager = async () => {
	if (bleManagerPLX) {
		// Added for iOS
		remove_subscribe();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.BLE,
			"CLEAR BLUETOOTH MANAGER STATUS ",
		);
		stopDeviceScan();
		// await bleManagerPLX.destroy();
		return true;
	} else {
		return false;
	}
};

export const scanBLEManager = (BLE_DEVICE_NAME, TIMEOUT, ALL_BLE_MAC) => {
	return new CPromise(async (resolve, reject) => {
		var index = -1;
		if (Platform.OS === "android") {
			var { peripheralsArrayConnected, value } = await get_connectedBLEPeripheral(
				BLE_DEVICE_NAME,
			);
			index = value;
		} else {
			var peripheralsArrayConnected = [];
		}
		if (index == -1) {
			get_ScannedDevice(BLE_DEVICE_NAME, TIMEOUT, ALL_BLE_MAC)
				.then(
					(device) => {
						resolve({ deviceid: device.id });
					},
					(err) => {
						reject(false);
					},
				)
				.catch((err) => {
					reject(err);
				});
		} else {
			resolve({ deviceid: peripheralsArrayConnected[index]?.id });
		}
	}).listen(controller.signal);
};

export const abortController = () => {
	if (abort_Control_value == 0) {
		// -------------------------------------
		try {
			controller.abort(); // kill all tasks
		} catch (error) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.BLE,
				"ERROR ABORT CONTROLLER " + JSON.stringify(error),
			);
		}
	}
	abort_Control_value = 1;
};

export const initalize_abortValue = (value) => {
	abort_Control_value = value;
};

const withRetries_Pairing =
	({ attempt, maxRetries, delay }) =>
	async (...args) => {
		let retryCount = 0;
		do {
			try {
				if (abort_Control_value) {
					abort_Control_value = 0;

					return Promise.reject("Cancelled Promise");
				} else {
					return await attempt(...args);
				}
			} catch (error) {
				const isLastAttempt = retryCount === maxRetries;
				if (isLastAttempt) {
					// Stack Overflow console doesn't show unhandled
					// promise rejections so lets log the error.

					abort_Control_value = 1; // ---------------------------------------------

					return Promise.reject(error);
				}
			}

			// Wait for the exponentially increasing delay period before
			// retrying again.
			await new Promise((resolve) => {
				bluetooth_Pairing_Abort = setTimeout(resolve, delay);
			});
		} while (retryCount++ < maxRetries);
	};

//CONNECTIVITY...
const withRetries =
	({ attempt, maxRetries, delay }) =>
	async (...args) => {
		let retryCount = 0;
		do {
			try {
				return await attempt(...args);
			} catch (error) {
				const isLastAttempt = retryCount === maxRetries;
				if (isLastAttempt) {
					// Stack Overflow console doesn't show unhandled
					// promise rejections so lets log the error.

					return Promise.reject(error);
				}
			}

			// Wait for the exponentially increasing delay period before
			// retrying again.
			await new Promise((resolve) => setTimeout(resolve, delay));
		} while (retryCount++ < maxRetries);
	};

//PAIRING MODE...
export const wrapperscanBLEManager0 = withRetries_Pairing({
	attempt: scanBLEManager,
	maxRetries: BLE_SCAN_CONFIG.RETRIES,
	delay: BLE_SCAN_CONFIG.DELAY,
});

export const wrapperBluetooth_connect0 = withRetries_Pairing({
	attempt: Bluetooth_connect,
	maxRetries: BLE_CONNECT_CONFIG.RETRIES,
	delay: BLE_CONNECT_CONFIG.DELAY,
});

//CONNECTIVITY MODE......
export const wrapperscanBLEManager = withRetries({
	attempt: scanBLEManager,
	maxRetries: BLE_SCAN_CONFIG.RETRIES,
	delay: BLE_SCAN_CONFIG.DELAY,
});

export const wrapperBluetooth_connect = withRetries({
	attempt: Bluetooth_connect,
	maxRetries: BLE_CONNECT_CONFIG.RETRIES,
	delay: BLE_CONNECT_CONFIG.DELAY,
});

export const wrapperBluetooth_connect_Communication = withRetries({
	attempt: Bluetooth_connect,
	maxRetries: 0,
	delay: 0,
});

var a = [512, 246, 128, 32];
export const startMTU = async (mac_address, value) => {
	// for(var i = 0; i < a.length; i++){
	return new Promise(async (resolve, reject) => {
		let data = [];
		value = a.shift();
		for (var j = 0; j < value - BLE_MTU_DEVIATION; j++) {
			data.push(0);
		}
		try {
			let mtu = await Ble_Manager.requestMTU(mac_address, value);

			await writeBLEMessage(mac_address, data, value - BLE_MTU_DEVIATION);

			await setAsyncStorage(["BLE_MTU_SIZE"], [value], "writeBLEMessage ");
			await fetchMtu();
			resolve(mtu);
			// break;
		} catch (error) {
			reject("mtu set fail");
		}
	});
};

// for mtu negotiation
export const writeBLEMessage = (peripheralID, data, maxByteSize) => {
	return new Promise((resolve, reject) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.BLE,
			"WRITE IN BLE MESSAGES" + JSON.stringify(data),
		);
		Ble_Manager.write(peripheralID, SERVICE_UUID, CHAR_UUID_WRITE, data, maxByteSize)
			.then(
				() => {
					resolve("success");
				},
				(err) => {
					saveConsole(
						LOG_TYPE[3],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.BLE,
						"ERROR WHILE WRITE IN BLE " + JSON.stringify(err),
					);
					reject(err);
				},
			)
			.catch((err) => {
				saveConsole(
					LOG_TYPE[3],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.BLE,
					"ERROR WHILE WRITE IN BLE " + JSON.stringify(err),
				);
				reject(err);
			});
	});
};

export const BLEWriteMessage = async (frame, MacAdd) => {
	try {
		Ble_Manager.writeWithoutResponse(
			MacAdd,
			SERVICE_UUID,
			CHAR_UUID_WRITE,
			frame,
			getDeviceMTU("PAIRING") - 3,
			1,
		);
	} catch (error) {
		saveConsole(
			LOG_TYPE[3],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.BLE,
			"ERROR WHILE WRITE IN BLE " + JSON.stringify(error),
		);
	}
};

export const currentBLEState = async () => {
	return new Promise(async (resolve, reject) => {
		subscription = bleManagerPLX.onStateChange((state) => {
			if (state === "PoweredOn") {
				subscription.remove();
				resolve(true);
			} else {
				resolve(false);
				subscription.remove();
			}
		}, true);
	});
};

export const goToBLESettings = async () => {
	AndroidOpenSettings.bluetoothSettings();
};
