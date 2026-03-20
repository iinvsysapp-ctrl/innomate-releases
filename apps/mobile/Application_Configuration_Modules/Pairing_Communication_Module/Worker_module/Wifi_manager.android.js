import WifiManager from "react-native-wifi-reborn";
// import wifi from "react-native-android-wifi";
import NetInfo from "@react-native-community/netinfo";
import Zeroconf from "react-native-zeroconf";
import Globalstrings from "../../Localisation/Localisation";

//*************Dependent Module change for multi product**************//
import { saveConsole } from "../../applicationLog/console";
import {
	WIFI_SCAN_CONFIG,
	WIFI_CONNECT_CONFIG,
	WIFI_GET_IP_CONFIG,
	WIFI_GET_SSID_CONFIG,
} from "../config/pairingConfig";
import { getMDNS_SCANconfig, MDNS_Scan_TIMEOUT } from "../config/communicationConfig";
import {
	CONSOLE_MODE,
	HARDWARE_TYPE,
	LOG_TYPE,
} from "../../commonConfiguration/commonConstants";
import DialogService from "../../Component_Layer/DialogBox/popUpClass";
import ExitApp from "../../Component_Layer/exitApp";
import { getExitApp, setExitApp } from "@packages/shared";
import { NetworkInfo } from "react-native-network-info";
import { PermissionsAndroid } from "react-native";
export var wifi_Pairing_Abort;

/**
 *
 * @returns Boolean
 */
export const checkWifiTurnON = () => {
	return new Promise((resolve, reject) => {
		WifiManager.isEnabled()
			.then(
				(value) => {
					resolve(value);
				},
				(err) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.WIFI,
						"ERROR WIFI IS TURNED ON " + JSON.stringify(err),
					);
					reject(err);
				},
			)
			.catch((error) => {
				saveConsole(
					LOG_TYPE[1],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.WIFI,
					"ERROR WIFI IS TURNED ON " + JSON.stringify(error),
				);
				reject(false);
			});
	});
};

/**
 *
 * @param {*} wifiSsidextension
 * @returns avaliable SSID for the given extension.
 */
export const scanDeviceAP = async (wifiSsidextension) => {
	return new Promise(async (resolve, reject) => {
		var SSIDList = []; //['swh_testing', 'swh_testing_2']
		var loadWifiList = [];
		loadWifiList = await WifiManager.reScanAndLoadWifiList();
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[7],
			HARDWARE_TYPE.WIFI,
			"AP DEVICE SCAN LIST " + JSON.stringify(loadWifiList),
		);
		try {
			var Wifis = loadWifiList?.filter((d) => d.SSID.startsWith(wifiSsidextension));
		} catch (e) {
			reject(SSIDList);
		}

		Wifis.forEach((element) => {
			SSIDList.push(element.SSID);
		});

		if (SSIDList.length > 0) resolve(SSIDList);
		else reject(SSIDList);
	});
};

/**
 *
 * @param {*} SSID
 * @param {*} Password
 * @returns boolean; true indicate successful connection to network, false indicate unsuccessful connection
 */
export const connectToAP = async (SSID, Password, TIMEOUT) => {
	let id;
	let timeout = new Promise((resolve, reject) => {
		id = setTimeout(() => {
			clearTimeout(id);
			reject("CONNECT AP TIMED OUT IN " + TIMEOUT + "ms.");
		}, TIMEOUT);
	});

	let promise = new Promise(async (resolve, reject) => {
		try {
			const currentwifissid = await WifiManager.getCurrentWifiSSID();
			if (currentwifissid == SSID) {
				resolve(true);
			} else {
				try {
					reject("Wifi Not Connected in hidden network");
				} catch (error) {
					reject("Wifi Not Connected", error);
				}
			}
		} catch (error) {
			reject("Wifi Not Connected", error);
		}
	});
	return Promise.race([promise, timeout]).finally(() => clearTimeout(id));
};

/**
 *
 * @param {*} title
 * @param {*} message
 * @returns promise statement
 */
export const showAlert = (title, message) => {
	return new Promise((resolve, reject) => {
		DialogService.show({
			model: 3,
			title: title,

			desc: message,
			but1Text: Globalstrings.cancel,
			but1Func: () => {
				reject("cancel");
			},
			but2Text: Globalstrings.ok,
			but2Func: () => {
				resolve("ok");
			},
		});
	});
};

/**
 *
 * @returns gateway
 */
export const deviceAccessPointIP = () => {
	return new Promise((resolve, reject) => {
		WifiManager.getIP()
			.then(
				(ip) => {
					var iptest = ip;
					iptest = iptest.split(".");
					if (iptest[0] != "0") {
						var ip = ip.slice(0, -1);
						ip = ip.concat("1");

						resolve(ip);
					} else {
						reject(undefined);
					}
				},
				(err) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.WIFI,
						"ERROR FETCHING GATEWAY OF IP ADDRESS " + JSON.stringify(err),
					);
					reject(undefined);
				},
			)
			.catch((err) => {
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.WIFI,
					"ERROR: FETCHING GATEWAY OF IP ADDRESS " + JSON.stringify(err),
				);
				reject(undefined);
			});
	});
};

export const manualConnectedSSID = (deviceAPSSID) => {
	return new Promise((resolve, reject) => {
		NetInfo.fetch("wifi")
			.then(
				(data) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.WIFI,
						"CHECK CURRENT WIFI STATUS " + JSON.stringify(data),
					);
					if (data.type == "wifi" && data.details.ssid.startsWith(deviceAPSSID)) {
						resolve(true);
					} else {
						reject(`SSID ${data.details.ssid} not matching with device AP ${deviceAPSSID}`);
					}
				},
				(err) => {
					reject("ERROR IN WIFI CHECK STATUS", err);
				},
			)
			.catch((err) => {
				reject("ERROR IN WIFI CHECK STATUS", err);
			});
	});
};

/**
 * Wrap a promise API with a function that will attempt the promise
 * over and over again with exponential backoff until it resolves or
 * reaches the maximum number of retries.
 *   - First retry: 500 ms + <random> ms
 *   - Second retry: 1000 ms + <random> ms
 *   - Third retry: 2000 ms + <random> ms
 * and so forth until maximum retries are met, or the promise resolves.
 */
export const withRetries =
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
			await new Promise((resolve) => {
				wifi_Pairing_Abort = setTimeout(resolve, delay);
				saveConsole(
					LOG_TYPE[0],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.WIFI,
					"WIFI PAIRING ABORT TIMEOUT " + wifi_Pairing_Abort,
				);
			});
			// wifi_Pairing_Abort = setTimeout(()=>{},10000)
		} while (retryCount++ < maxRetries);
	};
const withRetries1 =
	({ attempt, maxRetries, delay }) =>
	async (...args) => {
		let retryCount = 0;
		do {
			try {
				if (getExitApp()) {
					setExitApp(false);

					return Promise.reject("Cancelled Promise");
				} else {
					return await attempt(...args);
				}
			} catch (error) {
				const isLastAttempt = retryCount === maxRetries;
				if (isLastAttempt) {
					// Stack Overflow console doesn't show unhandled
					// promise rejections so lets log the error.

					setExitApp(true); // ---------------------------------------------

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

export const wrapperScanDeviceAP = withRetries({
	attempt: scanDeviceAP,
	maxRetries: WIFI_SCAN_CONFIG.RETRIES,
	delay: WIFI_SCAN_CONFIG.DELAY,
});

export const wrapperConnectToAP = withRetries1({
	attempt: connectToAP,
	maxRetries: WIFI_CONNECT_CONFIG.RETRIES,
	delay: WIFI_CONNECT_CONFIG.DELAY,
});

export const wrapperDeviceAccessPointIP = withRetries({
	attempt: deviceAccessPointIP,
	maxRetries: WIFI_GET_IP_CONFIG.RETRIES,
	delay: WIFI_GET_IP_CONFIG.DELAY,
});

export const wrapperManualConnectedSSID = withRetries({
	attempt: manualConnectedSSID,
	maxRetries: WIFI_GET_SSID_CONFIG.RETRIES,
	delay: WIFI_GET_SSID_CONFIG.DELAY,
});

//MDNS MODULE____________________!!!
/**
 * MDNS connection creation
 * @param {*} routername
 * @param {*} serial_no
 * @returns IP Address
 */

// router block
export const intializeMDNS = async () => {
	const zeroconf = new Zeroconf();

	return zeroconf;
};

export const checkRouterForMdns = async (routername) => {
	return new Promise(async (resolve, reject) => {
		try {
			const currentwifissid = await WifiManager.getCurrentWifiSSID();
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.WIFI,
				"ROUTER STATUS FOR MDNS " + currentwifissid + JSON.stringify(routername),
			);
			if (routername.includes(currentwifissid)) {
				resolve({ status: true, SSID: currentwifissid });
			} else {
				resolve({ status: false });
			}
		} catch (error) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.WIFI,
				"ERROR ROUTER STATUS FOR MDNS " + JSON.stringify(error),
			);
			reject(error);
		}
	});
};

/**
 *
 * @param {*} zeroconfigInstance
 * @returns boolean;
 */
export const startMDNSscan = async (zeroconfinstance) => {
	let id;
	let timeout = new Promise((resolve, reject) => {
		id = setTimeout(() => {
			clearTimeout(id);
			// reject("Timed out in " + TIMEOUT + "ms.");
			resolve();
		}, MDNS_Scan_TIMEOUT);
	});
	let promise = new Promise((resolve, reject) => {
		try {
			zeroconfinstance.scan();
			// zeroconfinstance.stop();
			resolve();
		} catch (error) {
			reject("error in MDNS scan");
		}
	});
	return Promise.race([promise, timeout]).finally(() => {
		clearTimeout(id);
		// , zeroconfinstance.stop();
	});
};

export const getMDNSservice = async (zeroconfinstance) => {
	return new Promise((resolve, reject) => {
		try {
			const services = zeroconfinstance.getServices();
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.WIFI,
				"SERVICES IN MDNS ZEROCONFIG " + JSON.stringify(services),
			);
			resolve(services);
		} catch (error) {
			saveConsole(
				LOG_TYPE[0],
				CONSOLE_MODE[7],
				HARDWARE_TYPE.WIFI,
				"ERROR SERVICES IN MDNS ZEROCONFIG " + JSON.stringify(error),
			);
			reject([]);
		}
	});
};

export const wrapperScanMDNS = withRetries({
	attempt: startMDNSscan,
	maxRetries: getMDNS_SCANconfig.RETRIES,
	delay: getMDNS_SCANconfig.DELAY,
});

export const wrapperScanDeviceAPCommunication = withRetries({
	attempt: scanDeviceAP,
	maxRetries: 0,
	delay: 20000,
});

export const wrapperConnectToAPCommunication = withRetries({
	attempt: connectToAP,
	maxRetries: 0,
	delay: 3000,
});

export const getCurrentSSID = async () => {
	return new Promise(async (resolve, reject) => {
		try {
			let currentwifissid = await WifiManager.getCurrentWifiSSID();
			resolve(currentwifissid);
		} catch (error) {
			reject(undefined);
		}
	});
};

/**
 *
 * @param {} prefix
 * will exclude router with starting prefix in the parameter
 * @returns boolean
 */
export const getWifiConnectionStatus = async (prefix) => {
	return new Promise(async (resolve, reject) => {
		try {
			NetInfo.fetch("wifi")
				.then((state) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.WIFI,
						"CHECK CURRENT WIFI STATUS " + JSON.stringify(state),
					);
					if (state?.details?.bssid || state?.details?.ssid) {
						if (state?.details?.ssid.startsWith(prefix)) {
							resolve(false);
						} else {
							resolve(true);
						}
					} else {
						resolve(false);
					}
				})
				.catch((err) => {
					reject(false);
				});
		} catch (error) {
			reject(error);
		}
	});
};

export const getCurrentIPAddress = () => {
	return new Promise((resolve, reject) => {
		WifiManager.getIP()
			.then(
				(ip) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.WIFI,
						"FETCHING GATEWAY OF IP ADDRESS" + JSON.stringify(ip),
					);
					if (ip != undefined) {
						resolve(ip);
					} else {
						reject(undefined);
					}
				},
				(err) => {
					saveConsole(
						LOG_TYPE[2],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.WIFI,
						"ERROR FETCHING GATEWAY OF IP ADDRESS " + JSON.stringify(err),
					);
					reject(undefined);
				},
			)
			.catch((err) => {
				saveConsole(
					LOG_TYPE[2],
					CONSOLE_MODE[7],
					HARDWARE_TYPE.WIFI,
					"ERROR FETCHING GATEWAY OF IP ADDRESS " + JSON.stringify(err),
				);
				reject(undefined);
			});
	});
};

export const showAlertWithoutCancel = (title, message) => {
	return new Promise((resolve, reject) => {
		DialogService.show({
			model: 3,
			title: title,
			desc: message,
			but2Text: Globalstrings.ok,
			but2Func: () => {
				resolve("ok");
			},
		});
	});
};
export const router_connection_details = async () => {
	return new Promise(async (resolve, reject) => {
		try {
			NetInfo.fetch("wifi")
				.then((state) => {
					saveConsole(
						LOG_TYPE[0],
						CONSOLE_MODE[7],
						HARDWARE_TYPE.WIFI,
						"FETCHING GATEWAY OF IP ADDRESS " + JSON.stringify(state),
					);
					resolve(state);
				})
				.catch((e) => {
					reject(false);
				});
		} catch (e) {
			reject(false);
		}
	});
};

async function requestPermission() {
	const granted = await PermissionsAndroid.request(
		PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
	);

	return granted === PermissionsAndroid.RESULTS.GRANTED;
}

export const router_connection_details_new = async () => {
	try {
		const hasPermission = await requestPermission();

		if (!hasPermission) {
			saveConsole("Location permission not granted");
			return false;
		}
		const ssid = await NetworkInfo.getSSID(); // Wi-Fi SSID
		const bssid = await NetworkInfo.getBSSID(); // Wi-Fi BSSID
		const frequency = await NetworkInfo.getFrequency();
		saveConsole("Fetched Wi-Fi details:", { ssid, bssid, frequency });

		if (!ssid || !bssid) return false;

		const details = {
			ssid,
			bssid,
			frequency: frequency || 0,
		};

		return { details };
	} catch (e) {
		saveConsole("Failed to get Wi-Fi details:", e);
		return false;
	}
};
