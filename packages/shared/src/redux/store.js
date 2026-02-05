// src/redux/store.js
import { configureStore } from "@reduxjs/toolkit";
import deviceReducer from "./slice/associativeDevice_slice.js";
import deviceStatusReducer from "./slice/deviceStatus_slice.js";
import settingsReducer from "./slice/settings_slice.js";
import uiReducer from "./slice/ui_slice.js";
import userReducer from "./slice/user_slice.js";
import firmwareReducer from "./slice/firmware_slice.js";

const store = configureStore({
	reducer: {
		deviceDetails_state: deviceReducer, // Device/Panel Information
		deviceStatus_state: deviceStatusReducer, //Temp devices status state
		settings_state: settingsReducer, //Device Settings Info
		firmware_state: firmwareReducer, //Device Firmware Specific
		ui_state: uiReducer, //UI & View & Themes
		user_state: userReducer, //User Info
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: false,
		}),
});

export default store;
