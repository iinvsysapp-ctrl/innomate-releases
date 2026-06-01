import { body, log, socketioEmit_Events, store } from "../../commonService";

const pingInternet = async () => {
	try {
		const response = await fetch("https://www.google.com", { method: "HEAD" });
		return response.ok;
	} catch (e) {
		return false;
	}
};

const hasEmoji = (text = "") => {
	return /\p{Extended_Pictographic}/u.test(text);
};

const hasSpecialChar = (text = "") => {
	return /[^a-zA-Z0-9 ]/.test(text);
};

const handleProceedModify = async (objectPreparation) => {
	log.sys("OBJECT PREPARATION", objectPreparation);
	try {
		if (objectPreparation.device_info.length > 0) {
			socketioEmit_Events(objectPreparation, "6");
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
				}))
			);
		}

		const deviceInfoArray = await Promise.all(deviceInfoPromises);

		return deviceInfoArray;
	} catch (err) {
		log.err("processDevices", err);
	}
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

const processAndSendDeviceData = (selectedRouterList, device_status, router_ssid) => {
	// Build a quick lookup of serial_no -> { name, location_details } across ALL routers
	const devMap = new Map();
	if (Array.isArray(selectedRouterList)) {
		for (let ri = 0; ri < selectedRouterList.length; ri++) {
			const r = selectedRouterList[ri] || {};
			const devList = Array.isArray(r.dev_list) ? r.dev_list : [];
			for (let di = 0; di < devList.length; di++) {
				const d = devList[di] || {};
				if (d.serial_no) {
					// Only set if not already present (first occurrence wins)
					if (!devMap.has(d.serial_no)) {
						devMap.set(d.serial_no, { name: d?.name, location_details: d.location_details });
					}
				}
			}
		}
	}

	// Find the target router (by ssid), fallback to first router if not found
	const list = Array.isArray(selectedRouterList) ? selectedRouterList : [];
	let targetRouter = null;
	if (router_ssid) {
		const ssidTrim = String(router_ssid).trim();
		for (let i = 0; i < list.length; i++) {
			if (String(list[i]?.router_ssid ?? "").trim() === ssidTrim) {
				targetRouter = list[i];
				break;
			}
		}
	}
	if (!targetRouter) targetRouter = list.length > 0 ? list[0] : null;

	if (!targetRouter) {
		return {
			details: [
				{
					router_ssid: router_ssid ?? "",
					success_count: 0,
					failed_count: 0,
					success_devices: [],
					failed_devices: [],
				},
			],
		};
	}

	// Iterate device_status (source of truth for success/failure)
	const success_devices = [];
	const failed_devices = [];

	if (Array.isArray(device_status)) {
		for (let i = 0; i < device_status.length; i++) {
			const s = device_status[i] || {};
			const serial = s.serial_no;
			const isSuccess = s?.status === true;

			// Try to enrich the status entry using devMap built from ALL routers
			const meta = devMap.get(serial);
			const deviceInfo = meta
				? {
						serial_no: serial,
						name: meta?.name,
						location_details: meta.location_details,
						immediate: s.immediate ?? false,
				  }
				: { serial_no: serial }; // metadata not found

			if (isSuccess) {
				success_devices.push(deviceInfo);
			} else {
				failed_devices.push(deviceInfo);
			}
		}
	}

	return {
		details: [
			{
				router_ssid: targetRouter.router_ssid ?? router_ssid ?? "",
				success_count: success_devices.length,
				failed_count: failed_devices.length,
				success_devices,
				failed_devices,
			},
		],
	};
};

export {
	pingInternet,
	handleProceedModify,
	processDevices,
	getUserBasedPayload,
	hasEmoji,
	hasSpecialChar,
	processAndSendDeviceData,
};
