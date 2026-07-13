import { apiService } from "../../commonService";
import { SETTINGS_SUB_URL } from "../constant";

export const thermostatSettingsUpdate = (data) =>
	apiService({
		method: "post",
		url: SETTINGS_SUB_URL.THERMO_SETTINGS,
		data,
		skipToast: true,
	});
