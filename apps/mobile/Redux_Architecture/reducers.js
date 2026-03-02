// import { createReducer } from "@reduxjs/toolkit";
// import {
// 	CONNECTION_TYPE,
// 	initialState,
// 	PERIODIC_DATA,
// 	ONOFF,
// 	LOADING,
// 	SHOW_UPDATE_SCREEN,
// 	HIDE_UPDATE_SCREEN,
// 	APP_THEME,
// 	USER_TOKEN,
// 	ONBOARDING,
// 	PROFILE_INFO,
// 	SHARESCREEN,
// 	PANELINFO,
// 	LOADER,
// 	SETTINGINFO,
// 	SYSTEM_INFO,
// 	ANALYTICS_CARD_STATE,
// } from "./actions";

// export const appThemeReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(APP_THEME, (state, action) => {
// 		state.ui_state.app_theme = { ...action.app_theme };
// 	});
// });

// export const systemInfoReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(SYSTEM_INFO, (state, action) => {
// 		state.isTablet = action.isTablet;
// 	});
// });

// export const userTokenReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(USER_TOKEN, (state, action) => {
// 		state.user_token = action.user_token;
// 	});
// });

// export const profileInfoReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(PROFILE_INFO, (state, action) => {
// 		state.profileInfo = action.profileInfo;
// 	});
// });

// export const onboardingReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(ONBOARDING, (state, action) => {
// 		state.onboarding = action.onboarding;
// 	});
// });

// export const periDataReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(PERIODIC_DATA, (state, action) => {
// 		state.periodic_data = { ...action.periodic_data };
// 	});
// });
// export const shareScreenReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(SHARESCREEN, (state, action) => {
// 		state.shareScreen = action.shareScreen;
// 	});
// });

// export const onOffReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(ONOFF, (state, action) => {
// 		state.onOff_data = { ...action.onOff_data };
// 	});
// });

// export const loadingReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(LOADING, (state, action) => {
// 		state.loading_data = { ...action.loading_data };
// 	});
// 	builder.addCase(SHOW_UPDATE_SCREEN, (state, action) => {
// 		state.showUpdateScreen = true;
// 	});
// 	builder.addCase(HIDE_UPDATE_SCREEN, (state, action) => {
// 		state.showUpdateScreen = false;
// 	});
// });

// export const connectionReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(CONNECTION_TYPE, (state, action) => {
// 		if (action.connection_type && Object.keys(action.connection_type).length === 0) {
// 			state.connection_type = {};
// 		} else {
// 			state.connection_type = {
// 				...state.connection_type,
// 				...action.connection_type,
// 			};
// 		}
// 	});
// });

// export const removeconnectionReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(CONNECTION_TYPE, (state) => {
// 		state.connection_type = {};
// 	});
// });

// export const panelInfoReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(PANELINFO, (state, action) => {
// 		state.panelInfo = { ...action.switchesInfo };
// 	});
// });

// export const connectivityLoader = createReducer(initialState, (builder) => {
// 	builder.addCase(LOADER, (state, action) => {
// 		state.loaderInfo = action.loaderInfo;
// 	});
// });
// export const settingInfoReducer = createReducer(initialState, (builder) => {
// 	builder.addCase(SETTINGINFO, (state, action) => {
// 		state.settingsDetails = {
// 			...state.settingsDetails,
// 			...action.settingsDetails,
// 			settings_Switches: {
// 				...state.settingsDetails?.settings_Switches,
// 				...Object.entries(action?.settingsDetails?.settings_Switches || {}).reduce(
// 					(acc, [serial, value]) => ({
// 						...acc,
// 						[serial]: {
// 							...state.settingsDetails?.settings_Switches?.[serial],
// 							...value,
// 						},
// 					}),
// 					{}
// 				),
// 			},
// 		};
// 	});
// });

// export const analyticsUpdateCardState = createReducer(initialState, (builder) => {
// 	builder.addCase(ANALYTICS_CARD_STATE, (state, action) => {
// 		const update = action.analytics_card_update;
// 		if (!update || typeof update !== "object") return;

// 		const currentState = state.analytics_card_update || {};

// 		state.analytics_card_update = {
// 			...currentState,
// 			...update,

// 			energyTargetTime:
// 				update.energyTargetTime !== undefined
// 					? update.energyTargetTime
// 					: currentState.energyTargetTime || 0,
// 			durationTargetTime:
// 				update.durationTargetTime !== undefined
// 					? update.durationTargetTime
// 					: currentState.durationTargetTime || 0,
// 		};
// 	});
// });
