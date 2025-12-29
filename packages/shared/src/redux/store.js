// src/redux/store.js
import { configureStore } from "@reduxjs/toolkit";
import applicationReducer from "./application_slice.js";

const store = configureStore({
	reducer: {
		application_state: applicationReducer,
	},
	middleware: (getDefaultMiddleware) =>
		getDefaultMiddleware({
			serializableCheck: false, // ✅ Important when using async storage
		}),
});

export default store;
