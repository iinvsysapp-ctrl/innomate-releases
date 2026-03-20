import { body, store } from "../../commonService";

const pingInternet = async () => {
	try {
		const response = await fetch("https://www.google.com", { method: "HEAD" });
		return response.ok;
	} catch (e) {
		return false;
	}
};

const handleProceed = async (objectPreparation) => {
	try {
		// saveConsole("objectPreparation", JSON.stringify(objectPreparation));
		if (objectPreparation.device_info.length > 0) {
			socketEmit_Events(objectPreparation, "6");
		}
		return true;
	} catch (err) {
		// saveConsole("Group Router modification error", err);
	}
};

const processDevices = async (final) => {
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
				})),
			);
		}

		const deviceInfoArray = await Promise.all(deviceInfoPromises);

		return deviceInfoArray;
	} catch (err) {}
};

const getUserBasedPayload = () => {
	const userDetails = store.getState()?.user_state;
	let payload = {};
	if (userDetails?.shareScreen?.isSharedScreen) {
		payload = {
			shared: true,
			assignedFrom: userDetails?.shareScreen?.user_id,
			user_id: userDetails?.user_id,
		};
	} else {
		payload = { shared: false, user_id: userDetails?.user_id };
	}
	return payload;
};

export { pingInternet, handleProceed, processDevices, getUserBasedPayload };
