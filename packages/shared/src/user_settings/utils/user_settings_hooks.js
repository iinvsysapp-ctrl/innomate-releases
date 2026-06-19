import { useCallback } from "react";
import {
	clearProfileInfo,
	clearShareScreen,
	DialogService,
	removeAsyncStorage,
	removeUserToken,
	resetDeviceLoader,
	setGeyserSocketTemp,
	setoffline_buffer_api,
} from "../../commonService";
import { useDispatch } from "react-redux";
import { USERID } from "@repo/auth";

const useUserSetting = () => {
	const reducerDispatch = useDispatch();
	const handleLogoutConfirm = useCallback(async () => {
		DialogService.hide();
		removeAsyncStorage([
			"userToken",
			"userDetails",
			"userinfo",
			"offlinebuffer_api",
			"OTA_Resume_status",
			"LatestBuildNumber",
			"Notifications",
			"maintenance_event",
			"GeyzerSocketData",
			"GeyzerWaterData",
			"ScheduleConfig",
			"Scheduler_last_synced",
			"SCREEN_SHARED",
			"appTheme",
			"session_id",
			USERID,
			"socket_id",
		]);
		reducerDispatch(resetDeviceLoader());
		setoffline_buffer_api(null);
		await setGeyserSocketTemp(null);
		reducerDispatch(removeUserToken());
		reducerDispatch(clearShareScreen());
		reducerDispatch(clearProfileInfo());
	}, []);

	return {
		handleLogoutConfirm,
	};
};

export { useUserSetting };
