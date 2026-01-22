import NetInfo from "@react-native-community/netinfo";
import { openSettings } from "react-native-permissions";
import WifiManager from "react-native-wifi-reborn";
import AndroidOpenSettings from "react-native-android-open-settings";
import { getWifiConnectionStatus } from "../Worker_module/Wifi_manager.android";
//**************DEPENDENT MODULE************ */
import { saveConsole } from "../../applicationLog/console";
import {
	CONSOLE_MODE,
	HARDWARE_TYPE,
	LOG_TYPE,
} from "../../commonConfiguration/commonConstants";

export const wifiEnabledCheck = async () => {
	return new Promise(async (resolve, reject) => {
		let wifiInfo = {};
		try {
			await WifiManager.isEnabled().then(
				async (enStatus) => {
					// saveConsole("enstatus", enStatus);
					if (enStatus) {
						getWifiConnectionStatus(null).then(
							(connStatus) => {
								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE[7],
									HARDWARE_TYPE.WIFI,
									"WIFI ROUTER CONNECTION DETAILS " + JSON.stringify(connStatus)
								);
								if (connStatus) {
									WifiManager.getFrequency().then(
										(wifiFrequency) => {
											wifiInfo.wifiFrequency = (wifiFrequency / 1000).toFixed(0);
											WifiManager.getCurrentWifiSSID().then(
												(ssid) => {
													wifiInfo.ssid = ssid;
													WifiManager.getBSSID().then(
														(bssid) => {
															wifiInfo.bssid = bssid;
															resolve(wifiInfo);
														},
														(err) => resolve(false)
													);
												},
												(err) => resolve(false)
											);
										},
										(err) => resolve(false)
									);
								} else {
									resolve(false);
								}
							},
							(err) => resolve(false)
						);
					} else {
						resolve(false);
					}
				},
				(err) => resolve(false)
			);
		} catch (err) {
			reject(err);
		}
	});
};

export const goToWifiSettings = () => {
	AndroidOpenSettings.wifiSettings();
};

export const goToSettings = () => {
	openSettings();
};
