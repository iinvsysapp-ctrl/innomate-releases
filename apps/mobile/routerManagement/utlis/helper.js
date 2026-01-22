import { apiService } from "../../Application_Configuration_Modules/api/api_service";
import { saveConsole } from "../../Application_Configuration_Modules/applicationLog/console";
import { body } from "../../Application_Configuration_Modules/encode_decode_Module/encode/encode";
import { socketEmit_Events } from "../../InstantSocket/InstantSocketIntialize";
import { NetworkInfo } from "react-native-network-info";

export const getRouterList = async (payloadData) => {
	try {
		const url = `devices/v2/get-router`;
		const payload = { method: "post", url, data: payloadData };
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			let finalData = [];
			response?.data?.data.forEach((ele) => {
				ele["selected"] = false;
				finalData.push(ele);
			});
			return finalData || [];
		}
	} catch (e) {
		return e;
	}
};

export const getDevicesByRouter = async (payloadData, value) => {
	try {
		const payload = {
			url: "devices/v2/devices-by-router",
			data: { router_details: payloadData, ...value },
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			return response?.data?.data;
		}
	} catch (e) {
		return e;
	}
};

export const updateRouterStatus = async (payloadData) => {
	try {
		const payload = {
			method: "patch",
			url: "devices/router",
			data: payloadData,
		};
		const response = await apiService(payload);

		if (response?.status >= 200 && response?.status <= 299) {
			return true;
		}
	} catch (e) {
		return e;
	}
};

export const handleProceed = async (objectPreparation) => {
	try {
		saveConsole("objectPreparation", JSON.stringify(objectPreparation));
		if (objectPreparation.device_info.length > 0) {
			socketEmit_Events(objectPreparation, "6");
		}
		return true;
	} catch (err) {
		saveConsole("Group Router modification error", err);
	}
};

export const processDevices = async (final) => {
	try {
		const deviceInfoPromises = [];

		for (let i = 0; i < final.length; i++) {
			const device = final[i];

			const frameData = {
				setorquery: 1,
				message: "Wificonfig",
				router_config_cmd: 2,
				imm_con_flag: device.imm_con_flag,
				app_id: device.app_id,
				force_remove_flag: 0,
				router_macid: device.router_mac,
				wifi_ssid: device.router_ssid,
				wifi_password: device.password,
			};

			deviceInfoPromises.push(
				body([frameData]).then((response) => ({
					serial_no: device.serial_no,
					frame: response.frame,
					immediate: device.imm_con_flag,
				}))
			);
		}

		const deviceInfoArray = await Promise.all(deviceInfoPromises);

		return deviceInfoArray;
	} catch (err) {}
};

export const pingInternet = async () => {
	try {
		const response = await fetch("https://www.google.com", { method: "HEAD" });
		return response.ok;
	} catch (e) {
		return false;
	}
};
