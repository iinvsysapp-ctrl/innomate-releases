import { log } from "@packages/shared";
import Ble_Manager from "react-native-ble-manager";
import {
	CHAR_UUID_WRITE,
	CHAR_UUID_WRITE_OTA,
	SERVICE_UUID,
	getDeviceMTU,
} from "../config/bleConfiguration";
import Globalstrings from "../../Localisation/Localisation";
import { toastShow } from "../../screenComponents/All_toast";
const errorTag = "[error]";
const JSFile = "bleMEssageSender";
export const BLEWriteMessages = async (serialnumber, mac_address, frame, bool) => {
	return new Promise(async (resolve, reject) => {
		try {
			if (Platform.OS === "android") {
				await Ble_Manager.writeWithoutResponse(
					mac_address,
					SERVICE_UUID,
					bool ? CHAR_UUID_WRITE_OTA : CHAR_UUID_WRITE,
					frame,
					getDeviceMTU(serialnumber) - 3,
					1,
				)
					.then(
						() => {
							resolve("BLE Sent Success || if condition || BLEWriteMessages 1");
						},
						(error) => {
							log.err("BleManager.write A", error);
							reject(error);
						},
					)
					.catch((err) => {
						toastShow(Globalstrings.ConnectFailedPleaseRetry);
						log.err("BleManager.write B", err);
						reject(err);
					});
			} else {
				if (bool) {
					await Ble_Manager.writeWithoutResponse(
						mac_address,
						SERVICE_UUID,
						CHAR_UUID_WRITE_OTA,
						frame,
						getDeviceMTU(serialnumber) - 3,
						1,
					)
						.then(
							() => {
								resolve("BLE Sent Success || else condition ");
							},
							(error) => {
								log.err("BleManager.write C", error);
								reject(error);
							},
						)
						.catch((err) => {
							toastShow(Globalstrings.ConnectFailedPleaseRetry);
							log.err("BleManager.write D", err);
							var error = {
								status: 8081,
								peripheral: pher,
							};
							reject(err);
						});
				} else {
					await Ble_Manager.write(
						mac_address,
						SERVICE_UUID,
						CHAR_UUID_WRITE,
						frame,
						getDeviceMTU(serialnumber) - 3,
					)
						.then(
							() => {
								resolve("BLE Sent Success || else condition ");
							},
							(error) => {
								log.err("BleManager.write C", error);
								reject(error);
							},
						)
						.catch((err) => {
							toastShow(Globalstrings.ConnectFailedPleaseRetry);
							log.err("BleManager.write D", err);
							var error = {
								status: 8081,
								peripheral: pher,
							};
							reject(err);
						});
				}
			}
		} catch (err) {
			log.err("BLEWriteMessages BleManager.write E:", err);
		}
	});
};
