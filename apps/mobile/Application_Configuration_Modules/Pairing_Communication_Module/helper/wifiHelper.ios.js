import { Linking } from "react-native";
import { openSettings } from "react-native-permissions";
import NetInfo from "@react-native-community/netinfo";
import WifiManager from "react-native-wifi-reborn";
import { log } from "@packages/shared";

export const goToWifiSettings = () => {
	Linking.canOpenURL("app-settings:").then((supported) => {
		if (!supported) {
		} else {
			return Linking.openURL("app-settings:");
		}
	});
};

export const wifiEnabledCheck = async () => {
	return new Promise(async (resolve, reject) => {
		var networkState = await NetInfo.fetch();
		let wifiInfo = {};
		if (networkState.type === "wifi") {
			connectionstatus = networkState.isConnected;
			if (connectionstatus) {
				let frequency = 2000;
				try {
					var ssid = await WifiManager.getCurrentWifiSSID();
					wifiInfo.ssid = ssid;
					wifiInfo.wifiFrequency = (frequency / 1000).toFixed(0);
					wifiInfo.bssid = networkState.details?.bssid;
					log.sys("WIFI STATUS", wifiInfo);
					resolve(wifiInfo);
				} catch (err) {
					reject("turnOnPrecise");
				}
			}
		}
		reject(false);
	});
};

export const goToSettings = () => {
	openSettings();
};
