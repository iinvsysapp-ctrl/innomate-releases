import { createSlice } from "@reduxjs/toolkit";

const initialState = {
	app_theme: null,
	isTablet: false,
	showUpdateScreen: false,
	onboarding: false,
	pendingSetting: [],
};

const uiSlice = createSlice({
	name: "ui",
	initialState: initialState,
	reducers: {
		setAppTheme(state, action) {
			state.app_theme = action.payload;
		},
		setIsTablet(state, action) {
			state.isTablet = action.payload;
		},
		setShowUpdateScreen(state, action) {
			state.showUpdateScreen = action.payload;
		},
		setIsOnboarding(state, action) {
			console.warn("Setting onboarding state to:", action.payload);
			state.onboarding = action.payload;
		},
		addPendingSetting(state, action) {
			const { paramId, key, toggle, value } = action.payload;

			// remove existing same paramId (avoid duplicates)
			state.pendingSetting = state.pendingSetting.filter((item) => item.paramId !== paramId);

			state.pendingSetting.push({
				paramId,
				key,
				toggle,
				...(value ? { value: value } : {}),
				status: "pending",
			});
		},

		// ✅ Update status (success / failed)
		updatePendingSetting(state, action) {
			const { paramId, status } = action.payload;

			const item = state.pendingSetting.find((i) => i.paramId === paramId);

			if (item) {
				item.status = status;
			}
		},

		// ✅ Remove after API success
		removePendingSetting(state, action) {
			const { paramId } = action.payload;

			state.pendingSetting = state.pendingSetting.filter((item) => item.paramId !== paramId);
		},

		// ✅ Optional: clear all
		clearPendingSettings(state) {
			state.pendingSetting = [];
		},
	},
});

export const {
	setAppTheme,
	setIsTablet,
	setShowUpdateScreen,
	setIsOnboarding,
	addPendingSetting,
	updatePendingSetting,
	removePendingSetting,
	clearPendingSettings,
} = uiSlice.actions;

export default uiSlice.reducer;
