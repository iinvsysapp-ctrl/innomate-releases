import WifiManager from "react-native-wifi-reborn";
// import wifi from "react-native-android-wifi";
import NetInfo from "@react-native-community/netinfo";
import Zeroconf from "react-native-zeroconf";
import Globalstrings from "../../Localisation/Localisation";

//*************Dependent Module change for multi product**************//
import { log, getExitApp, setExitApp } from "@packages/shared";
import {
	WIFI_SCAN_CONFIG,
	WIFI_CONNECT_CONFIG,
	WIFI_GET_IP_CONFIG,
	WIFI_GET_SSID_CONFIG,
} from "../config/pairingConfig";
import { getMDNS_SCANconfig, MDNS_Scan_TIMEOUT } from "../config/communicationConfig";
import { HARDWARE_TYPE } from "../../commonConfiguration/commonConstants";
import DialogService from "../../Component_Layer/DialogBox/popUpClass";
import ExitApp from "../../Component_Layer/exitApp";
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
					log.sys("WIFI IS TURNED ON", err);
					reject(err);
				},
			)
			.catch((error) => {
				log.err("WIFI IS TURNED ON", error);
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
		log.sys("AP DEVICE SCAN LIST", loadWifiList);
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
					log.sys("FETCHING GATEWAY OF IP ADDRESS", err);
					reject(undefined);
				},
			)
			.catch((err) => {
				log.err("FETCHING GATEWAY OF IP ADDRESS", err);
				reject(undefined);
			});
	});
};

export const manualConnectedSSID = (deviceAPSSID) => {
	return new Promise((resolve, reject) => {
		NetInfo.fetch("wifi")
			.then(
				(data) => {
					log.sys("CHECK CURRENT WIFI STATUS", data);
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
				log.sys("WIFI PAIRING ABORT TIMEOUT", wifi_Pairing_Abort);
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
			log.sys("ROUTER STATUS FOR MDNS", { currentwifissid, routername });
			if (routername.includes(currentwifissid)) {
				resolve({ status: true, SSID: currentwifissid });
			} else {
				resolve({ status: false });
			}
		} catch (error) {
			log.err("ROUTER STATUS FOR MDNS", error);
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
			log.sys("SERVICES IN MDNS ZEROCONFIG", services);
			resolve(services);
		} catch (error) {
			log.err("SERVICES IN MDNS ZEROCONFIG", error);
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
					log.sys("CHECK CURRENT WIFI STATUS", state);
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
					log.sys("FETCHING GATEWAY OF IP ADDRESS", ip);
					if (ip != undefined) {
						resolve(ip);
					} else {
						reject(undefined);
					}
				},
				(err) => {
					log.sys("FETCHING GATEWAY OF IP ADDRESS", err);
					reject(undefined);
				},
			)
			.catch((err) => {
				log.err("FETCHING GATEWAY OF IP ADDRESS", err);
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
					log.sys("FETCHING GATEWAY OF IP ADDRESS", state);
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
			log.sys("Location permission not granted");
			return false;
		}
		const ssid = await NetworkInfo.getSSID(); // Wi-Fi SSID
		const bssid = await NetworkInfo.getBSSID(); // Wi-Fi BSSID
		const frequency = await NetworkInfo.getFrequency();
		log.sys("Fetched Wi-Fi details", { ssid, bssid, frequency });

		if (!ssid || !bssid) return false;

		const details = {
			ssid,
			bssid,
			frequency: frequency || 0,
		};

		return { details };
	} catch (e) {
		log.err("Failed to get Wi-Fi details", e);
		return false;
	}
};
