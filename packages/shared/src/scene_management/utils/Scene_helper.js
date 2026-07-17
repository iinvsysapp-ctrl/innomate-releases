import {
	saveConsole,
	instantOnOFF_Scene,
	DEFAULT_LIGHT_DIMMER,
	socketioEmit_Events,
	getSceneSerialNumbers,
	toastShow,
} from "@packages/shared";
import { SWITCH_TYPE } from "../../commonService/commonConfiguration/commonConstants";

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

		if (response == undefined) {
			return;
		}
		// await updateDimmerData(sceneId);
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
			toastShow("No devices found for this scene", "error");
			return;
		}

		// Loop through devices
		for (const device of data.devices) {
			if (!device?.switches?.length) continue;
			const switchesFrame = device.switches.flatMap((sw) => {
				const isThermostat = sw.switch_type === SWITCH_TYPE.THERMOSTAT;

				const frames = [
					...(!isThermostat
						? [
								{
									setorquery: 1,
									message: "instantOnOff",
									onoff: sw.desired_state ? 1 : 0,
									duration: 0,
									relay_id: sw.switch_id ?? 0,
									app_id: device.app_id ?? 0,
									current_level: sw?.current_level ?? DEFAULT_LIGHT_DIMMER,
									percent_type: sw?.switch_type === SWITCH_TYPE.LIGHT_DIMMER ? 0 : 1,
								},
							]
						: [
								// Power on/off — only when the thermostat exposes the on/off feature
								...((sw.on_off_sts ?? sw.onOff) != null
									? [
											{
												setorquery: 1,
												message: "instantOnOff",
												onoff: sw.on_off_sts ? 1 : 0,
												duration: 0,
												relay_id: sw.switch_id ?? 0,
												app_id: device.app_id ?? 0,
												// Thermostats have no dimmer level — send defaults so the
												// encoder doesn't emit null bytes for these two fields.
												current_level: DEFAULT_LIGHT_DIMMER,
												percent_type: 1,
											},
										]
									: []),
								{
									setorquery: 1,
									message: "thermostat_settings",
									// send each value only if that feature is available
									...(sw.fan_post_run_sts != null && { fan_speed: sw.fan_post_run_sts }),
									...(sw.hvac_mode_sts != null && { hvac_mode: sw.hvac_mode_sts }),
									...(sw.setpoint_sts != null && { room_temp_setpoint: sw.setpoint_sts }),
									...(sw.eco_mode_sts != null && { eco_mode: sw.eco_mode_sts }),
									// paramId is a list of bit positions for the available
									// features — the encoder ORs them into a single bitmask so
									// all of them apply in one message. Positions match the app:
									// hvac=0, fan=1, setpoint=2, eco=5.
									paramId: [
										...(sw.hvac_mode_sts != null ? [0] : []),
										...(sw.fan_post_run_sts != null ? [1] : []),
										...(sw.setpoint_sts != null ? [2] : []),
										...(sw.eco_mode_sts != null ? [5] : []),
									],
								},
							]),

					// dimmer/fan control frame
					...(sw.switch_type === SWITCH_TYPE.LIGHT_DIMMER ||
					sw.switch_type === SWITCH_TYPE.FAN_CONTROL
						? [
								{
									setorquery: 1,
									message: "dimmer_fan_control_feature",
									rly_id: sw.switch_id,
									current_level: sw.current_level ?? DEFAULT_LIGHT_DIMMER,
									app_id: device.app_id ?? 0,
									percent_type: sw.switch_type === SWITCH_TYPE.LIGHT_DIMMER ? 0 : 1,
								},
							]
						: []),
				];

				return frames;
			});
			console.log("switchesFrame............", JSON.stringify(switchesFrame));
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
			toastShow("Scene triggered successfully", "success");
		}

		return true;
	} catch (error) {
		saveConsole(error?.message || "Failed to trigger scene", "error");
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
