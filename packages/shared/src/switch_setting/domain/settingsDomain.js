import { thermostatSettingsUpdate } from "../services/settingsService";

// ADD NODE
export const updateThermoSettings = async (data) => {
	try {
		const response = await thermostatSettingsUpdate(data);
		if (response?.status >= 200 && response?.status <= 299) {
			return {
				success: true,
				// node: response.data?.node,
				message: response.data?.message,
			};
		}

		return { success: false, message: response?.data?.message };
	} catch {
		return { success: false, message: "Network error" };
	}
};
