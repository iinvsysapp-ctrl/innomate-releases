import { getSceneSerialNumbers } from "./API_handler";
import {
	saveConsole,
	instantOnOFF_Scene,
	DEFAULT_LIGHT_DIMMER,
	LIGHT_DIMMER,
	socketioEmit_Events,
	getSceneSerialNumbers,
	toastSuccess,
	toastError,
	updateDimmerData,
} from "@packages/shared";

const sceneTriggering = async (sceneArray) => {
	try {
		const { frame, trancact } = await instantOnOFF_Scene(sceneArray);
		return { frame, trancact };
	} catch (error) {
		throw new Error("Scene triggering failed");
	}
};

const sceneListCreation = async (sceneId, userDetails) => {
	try {
		const response = await getSceneSerialNumbers(sceneId);
		await updateDimmerData(sceneId);
		if (!(response?.status >= 200 && response?.status <= 299)) {
			throw new Error(`Invalid response status: ${response?.status}`);
		}

		const data = response?.data;
		if (!data) throw new Error("Scene data not found");

		const objectPreparation = {
			scene_name: data.scene_name,
			user_id: userDetails?._id,
			device_info: [],
		};

		if (!Array.isArray(data.devices) || data.devices.length === 0) {
			toastError("No devices found for this scene");
			return;
		}

		// Loop through devices
		for (const device of data.devices) {
			if (!device?.switches?.length) continue;
			const switchesFrame = device.switches.map((sw) => ({
				setorquery: 1,
				message: "instantOnOff",
				onoff: sw.desired_state ? 1 : 0,
				duration: 0,
				relay_id: sw.switch_id ?? 0,
				app_id: device.app_id ?? 0,
				current_level: sw?.current_level ?? DEFAULT_LIGHT_DIMMER,
				percent_type: sw?.switch_type == LIGHT_DIMMER ? 0 : 1,
			}));
			const triggered = await sceneTriggering(switchesFrame);

			objectPreparation.device_info.push({
				serial_no: device.serial_no,
				frame: triggered.frame,
			});
		}

		// Emit to socket if devices exist
		if (objectPreparation.device_info.length > 0) {
			saveConsole("Emitting to socket with data:", JSON.stringify(objectPreparation));
			socketioEmit_Events(objectPreparation, "3");
			toastSuccess("Scene triggered successfully");
		}

		return true;
	} catch (error) {
		toastError(error?.message || "Failed to trigger scene");
		return null;
	}
};

const groupDataByUsername = (data) => {
	const grouped = {};
	data.forEach((item) => {
		const username = item.username;
		if (!grouped[username]) {
			grouped[username] = [];
		}
		grouped[username].push(item);
	});

	return Object.entries(grouped).map(([username, items]) => ({
		username,
		items,
	}));
};

export { sceneTriggering, sceneListCreation, groupDataByUsername };
