import { configureStore } from "@reduxjs/toolkit";
import {
	appThemeReducer,
	connectionReducer,
	loadingReducer,
	onboardingReducer,
	onOffReducer,
	periDataReducer,
	profileInfoReducer,
	shareScreenReducer,
	userTokenReducer,
	panelInfoReducer,
	connectivityLoader,
	settingInfoReducer,
	systemInfoReducer,
	analyticsUpdateCardState,
} from "./reducers";
// import React from "react";
export const store = configureStore({
	reducer: {
		Periodic_Handling_Data: periDataReducer,
		Connection_type_status: connectionReducer,
		OnOff_status: onOffReducer,
		Loading_status: loadingReducer,
		App_Theme: appThemeReducer,
		User_Token: userTokenReducer,
		OnBoarding: onboardingReducer,
		Profile_Info: profileInfoReducer,
		Share_Screen: shareScreenReducer,
		PanelInformation: panelInfoReducer,
		Loader: connectivityLoader,
		SettingInfo: settingInfoReducer,
		SystemInfo: systemInfoReducer,
		AnalyticsUpdateState: analyticsUpdateCardState,
	},
});
