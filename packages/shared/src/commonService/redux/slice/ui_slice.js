import { createSlice } from "@reduxjs/toolkit";

const initialState = {
	app_theme: null,
	isTablet: false,
	showUpdateScreen: false,
	onboarding: false,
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
	},
});

export const { setAppTheme, setIsTablet, setShowUpdateScreen, setIsOnboarding } =
	uiSlice.actions;

export default uiSlice.reducer;
