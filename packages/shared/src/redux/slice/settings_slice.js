import { createSlice } from "@reduxjs/toolkit";
const initialState = {
	settings_data: {},
};
const settingsSlice = createSlice({
	name: "settings",
	initialState: initialState,
	reducers: {
		setSettingsData(state, action) {
			state.settings_data = action.payload;
		},
		updateDeviceSettings(state, action) {
			const { serial_no, relayId, settings } = action.payload;

			if (!state.settings_data[serial_no]) {
				state.settings_data[serial_no] = {};
			}

			if (relayId != null) {
				const relayKey = String(relayId);
				state.settings_data[serial_no][relayKey] = {
					...state.settings_data[serial_no][relayKey],
					...settings,
				};
			} else {
				const current = state.settings_data[serial_no];

				const relays = {};
				const deviceSettings = {};

				Object.keys(current).forEach((key) => {
					if (!isNaN(Number(key))) {
						relays[key] = current[key];
					} else {
						deviceSettings[key] = current[key];
					}
				});

				state.settings_data[serial_no] = {
					...deviceSettings, //old
					...settings, //new
					...relays,
				};
			}
		},
	},
});

export const { setSettingsData, updateDeviceSettings } = settingsSlice.actions;

export default settingsSlice.reducer;
