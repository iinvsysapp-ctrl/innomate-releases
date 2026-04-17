// src/redux/store.js
import { configureStore } from "@reduxjs/toolkit";
import deviceReducer from "./slice/associativeDevice_slice.js";
import deviceStatusReducer from "./slice/deviceStatus_slice.js";
import settingsReducer from "./slice/settings_slice.js";
import uiReducer from "./slice/ui_slice.js";
import userReducer from "./slice/user_slice.js";
import firmwareReducer from "./slice/firmware_slice.js";
import analyticsReducer from "./slice/analytics_slice.js";

const store = configureStore({
	reducer: {
		deviceDetails_state: deviceReducer, // Device/Panel Information
		deviceStatus_state: deviceStatusReducer, //Temp devices status state
		settings_state: settingsReducer, //Device Settings Info
		firmware_state: firmwareReducer, //Device Firmware Specific
		ui_state: uiReducer, //UI & View & Themes
		user_state: userReducer, //User Info
		analytics_state: analyticsReducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: {
				// Ignore known non-serializable values (e.g. native module handles, Date objects in analytics)
				ignoredPaths: ["analytics_state.rawData", "deviceStatus_state"],
				ignoredActionPaths: ["payload.timestamp", "payload.nativeEvent"],
			},
		}),
});

export default store;
