// import { apiService } from "@packages/shared";
// import { saveConsole } from "../Application_Configuration_Modules/applicationLog/console";
// import { instantOnOFF_Scene } from "@packages/shared";
// import { toastShow } from "../Application_Configuration_Modules/screenComponents/All_toast";
// import { DEFAULT_LIGHT_DIMMER, LIGHT_DIMMER } from "../constants";
// import { socketEmit_Events } from "../InstantSocket/InstantSocketIntialize";

// /**
//  * Fetches scene serial numbers from the API.
//  * @param {string} sceneId - The ID of the scene.
//  * @returns {Promise<Object>} A promise that resolves to the API response.
//  * @throws {Error} If the API call fails.
//  */
// const getSceneSerialNumbers = async (sceneId) => {
// 	try {
// 		const payload = {
// 			method: "get",
// 			url: `users/scene/serial?scene_id=${sceneId}`,
// 		};
// 		return await apiService(payload);
// 	} catch (error) {
// 		throw new Error("Unable to fetch scene serial numbers");
// 	}
// };

// /**
//  * Triggers a scene.
//  * @param {Array<Object>} sceneArray - An array of scene objects.
//  * @returns {Promise<Object>} A promise that resolves to the frame and transaction details.
//  * @throws {Error} If the scene triggering fails.
//  */
// const sceneTriggering = async (sceneArray) => {
// 	try {
// 		const { frame, trancact } = await instantOnOFF_Scene(sceneArray);
// 		return { frame, trancact };
// 	} catch (error) {
// 		throw new Error("Scene triggering failed");
// 	}
// };

// /**
//  * Creates a scene list and triggers the scene.
//  * @param {string} sceneId - The ID of the scene.
//  * @param {Object} userDetails - The user details object.
//  * @returns {Promise<Object|null>} A promise that resolves to the prepared scene object or null if an error occurs.
//  */
// export const sceneListCreation = async (sceneId, userDetails) => {
// 	console.error("Scene list creation started with sceneId:", sceneId, userDetails);
// 	try {
// 		const response = await getSceneSerialNumbers(sceneId);

// 		if (!(response?.status >= 200 && response?.status <= 299)) {
// 			throw new Error(`Invalid response status: ${response?.status}`);
// 		}

// 		const data = response?.data;
// 		if (!data) throw new Error("Scene data not found");

// 		const objectPreparation = {
// 			scene_name: data.scene_name,
// 			user_id: userDetails?._id,
// 			device_info: [],
// 		};

// 		if (!Array.isArray(data.devices) || data.devices.length === 0) {
// 			toastShow("No devices found for this scene");
// 			return;
// 		}

// 		// Loop through devices
// 		for (const device of data.devices) {
// 			if (!device?.switches?.length) continue;
// 			const switchesFrame = device.switches.map((sw) => ({
// 				setorquery: 1,
// 				message: "instantOnOff",
// 				onoff: sw.desired_state ? 1 : 0,
// 				duration: 0,
// 				relay_id: sw.switch_id ?? 0,
// 				app_id: device.app_id ?? 0,
// 				current_level: sw?.current_level ?? DEFAULT_LIGHT_DIMMER,
// 				percent_type: sw?.switch_type == LIGHT_DIMMER ? 0 : 1,
// 			}));
// 			const triggered = await sceneTriggering(switchesFrame);

// 			objectPreparation.device_info.push({
// 				serial_no: device.serial_no,
// 				frame: triggered.frame,
// 			});
// 		}

// 		// Emit to socket if devices exist
// 		if (objectPreparation.device_info.length > 0) {
// 			saveConsole("Emitting to socket with data:", JSON.stringify(objectPreparation));
// 			socketEmit_Events(objectPreparation, "3");
// 			toastShow("Scene triggered successfully");
// 		}

// 		return true;
// 	} catch (error) {
// 		toastShow(error?.message || "Failed to trigger scene");
// 		return null;
// 	}
// };
