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
						deviceSettings[key] = {
							...(current[key] || {}),
							...settings[key],
						};
					} else {
						deviceSettings[key] = current[key];
					}
				});
				const incomingGlobalSettings = Object.fromEntries(
					Object.entries(settings).filter(([key]) => isNaN(Number(key))),
				);
				state.settings_data[serial_no] = {
					...deviceSettings, //old
					...incomingGlobalSettings,
					// ...settings, //new
					// ...relays,
				};
			}
		},
		updateAllRelaysSettings(state, action) {
			const { serial_no, settings } = action.payload;

			if (!state.settings_data[serial_no]) {
				state.settings_data[serial_no] = {};
			}

			Object.keys(settings).forEach((relayId) => {
				const key = String(relayId);

				state.settings_data[serial_no][key] = {
					...(state.settings_data[serial_no][key] || {}),
					...settings[relayId],
				};
			});
		},

		removeDeviceSettings(state, action) {
			const serial_no = action.payload;
			delete state.settings_data[serial_no];
		},
		updateMultipleDeviceSettings(state, action) {
			const devices = action.payload;
			// expected format:
			// {
			//   serial1: { region: "IN", timezone: "Asia/Kolkata" },
			//   serial2: { region: "US", timezone: "America/New_York" }
			// }

			Object.keys(devices).forEach((serial_no) => {
				if (!state.settings_data[serial_no]) {
					state.settings_data[serial_no] = {};
				}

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
					...deviceSettings,
					...devices[serial_no],
					...relays,
				};
			});
		},
	},
});

export const {
	setSettingsData,
	updateDeviceSettings,
	updateMultipleDeviceSettings,
	updateAllRelaysSettings,
	removeDeviceSettings,
} = settingsSlice.actions;

export default settingsSlice.reducer;
