import { DEFAULT_LIGHT_DIMMER, SCENE_APIS } from "@packages/shared";
import { SWITCH_TYPE } from "@packages/shared/src/commonService/commonConfiguration/commonConstants";

export const SCENE_PAGE_LIMIT = 10;

/** Same selection key format the mobile app uses */
export const buildSelectionKey = (locationId, deviceId, switchId) =>
	`${locationId}_${deviceId}_${switchId}`;

/** Fallback username resolution — mirrors mobile normalizeLocations */
export const normalizeLocations = (locations = []) =>
	locations.map((loc) => {
		const fallbackUsername =
			loc?.username ||
			loc?.switches?.find((sw) => sw?.username)?.username ||
			loc?.location_path?.[0] ||
			loc?.switches?.[0]?.device_name ||
			"Unknown";
		return {
			...loc,
			username: fallbackUsername,
		};
	});

/** Group locations by username; only keep users with at least one switch */
export const groupDataByUsername = (data = []) => {
	const grouped = {};
	data.forEach((item) => {
		const username = item?.username;
		if (!grouped[username]) {
			grouped[username] = [];
		}
		grouped[username].push(item);
	});

	return Object.entries(grouped)
		.map(([username, items]) => ({ username, items }))
		.filter((group) =>
			group.items.some((location) => location.switches && location.switches.length > 0),
		);
};

/**
 * Build the create/update payload from the selections map.
 * Identical logic to the mobile create_scene_screen buildPayload:
 * only switches present in `selections` (i.e. checked) are included.
 */
export const buildScenePayload = ({ mode, sceneId, sceneName, allData, selections }) => {
	const deviceMap = {};

	allData.forEach((location) => {
		(location.switches || []).forEach((sw) => {
			const key = buildSelectionKey(location.location_id, sw.device_id, sw.switch_id);
			if (selections[key]) {
				if (!deviceMap[sw.device_id]) {
					deviceMap[sw.device_id] = {
						location_id: location.location_id,
						device_id: sw.device_id,
						product_id: sw.product_id,
						switches: [],
					};
				}
				const isTherm = sw.switch_type === SWITCH_TYPE.THERMOSTAT || sw.product_id == "9";
				const swObj = {
					switch_id: sw.switch_id,
					...(isTherm
						? {
								hvac_mode_sts: selections[key].hvac_mode_sts ?? sw?.hvac_mode_sts,
								setpoint_sts: selections[key].setpoint_sts ?? sw?.setpoint_sts,
								fan_post_run_sts: selections[key].fan_post_run_sts ?? sw?.fan_post_run_sts,
								eco_mode_sts: selections[key].eco_mode_sts ?? sw?.eco_mode_sts,
								on_off_sts: selections[key].on_off_sts ?? sw?.on_off_sts,
							}
						: sw?.is_dimmer_supported
							? {
									desired_state: selections[key].desired_state ?? sw?.desired_state ?? true,
									is_dimmer_supported: sw?.is_dimmer_supported,
									current_level:
										selections[key].current_level ?? sw?.current_level ?? DEFAULT_LIGHT_DIMMER,
								}
							: {
									desired_state: selections[key].desired_state ?? sw?.desired_state ?? true,
								}),
				};

				deviceMap[sw.device_id].switches.push(swObj);
			}
		});
	});

	const scene_mappings = Object.values(deviceMap);

	if (mode === "create") {
		return {
			url: SCENE_APIS.CREATE_SCENE,
			method: "post",
			data: { scene_name: sceneName.trim(), scene_mappings },
		};
	}
	return {
		url: `${SCENE_APIS.EDIT_SCENE}?scene_id=${sceneId}`,
		method: "put",
		data: { scene_id: sceneId, scene_name: sceneName.trim(), scene_mappings },
	};
};

/** Default selection entry created when a switch checkbox is ticked */
export const buildDefaultSelection = (sw) => {
	if (sw.switch_type === SWITCH_TYPE.THERMOSTAT) {
		return {
			hvac_mode_sts: sw.hvac_mode_sts,
			fan_post_run_sts: sw.fan_post_run_sts,
			setpoint_sts: sw.setpoint_sts,
			eco_mode_sts: sw.eco_mode_sts,
			on_off_sts: sw.on_off_sts ?? sw.onOff,
			hvac_mode_options: sw.hvac_mode_options,
			fan_speed_options: sw.fan_speed_options,
			scene_map_id: sw.scene_map_id || null,
		};
	}
	const selection = {
		desired_state: sw.desired_state ?? true,
		scene_map_id: sw.scene_map_id || null,
	};
	if (sw.is_dimmer_supported == 1 || sw.is_dimmer_supported == true) {
		selection.current_level = sw.current_level ?? DEFAULT_LIGHT_DIMMER;
	}
	return selection;
};
