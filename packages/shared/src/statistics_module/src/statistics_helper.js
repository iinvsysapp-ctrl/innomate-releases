import {
	EMIT_EVENTS,
	socketEventEmitter,
	socketService,
	toastShow,
} from "../../commonService";
import { getSerialNumbers } from "./statistics_api";

const analyticsReducer = (state, action) => {
	switch (action.type) {
		case "SET_ALL":
			return { ...state, ...action.payload };
		default:
			return state;
	}
};

const filterReducer = (state, action) => {
	switch (action.type) {
		case "SET_ALL":
			return { ...state, ...action.payload };
		default:
			return state;
	}
};

const filterAPIPayload = async (
	selected,
	endEpoch,
	startEpoch,
	deviceRegion,
	installationEpoch,
	user_id,
	shareScreenInfo,
) => {
	if (!selected) return null;
	let deviceTimeZone = { installationEpoch: installationEpoch, timezone: deviceRegion };
	let data = {
		endEpoch: endEpoch,
		startEpoch:
			Math.floor(deviceTimeZone?.installationEpoch / 1000) > startEpoch
				? Math.floor(deviceTimeZone?.installationEpoch / 1000)
				: Math.floor(startEpoch),
		user_id: user_id,
		shared: false,
		timezone: deviceRegion || deviceTimeZone?.timezone,
	};
	if (shareScreenInfo?.isSharedScreen) {
		data = { ...data, shared: true, assignedFrom: shareScreenInfo.user_id };
	}
	if (selected.device_id && selected.switch_id) {
		return {
			...data,
			locationIds: [selected.device_id],
			switchId: selected.switch_id,
			node_type: selected?.node_type || "1",
		};
	} else if (selected.device_id) {
		return { ...data, locationIds: [selected.device_id] };
	} else if (selected.selected) {
		const { _id, type } = selected.selected;
		return { ...data, locationIds: [_id], loc_type: type };
	}
	return data;
};

const nonFilterAPIPayload = async (
	endEpoch,
	shareInfo,
	startEpoch,
	deviceRegion,
	installationEpoch,
	user_id,
) => {
	let deviceTimeZone = { installationEpoch: installationEpoch, timezone: deviceRegion };

	let data = {
		endEpoch: endEpoch,
		startEpoch:
			Math.floor(deviceTimeZone?.installationEpoch / 1000) > startEpoch
				? Math.floor(deviceTimeZone?.installationEpoch / 1000)
				: Math.floor(startEpoch),
		user_id: user_id,
		shared: false,
		timezone: deviceRegion || deviceTimeZone?.timezone,
	};
	if (shareInfo?.isSharedScreen) {
		data = { ...data, shared: true, assignedFrom: shareInfo.user_id };
	}
	return data;
};

const refreshAnalytics = async (last_time_sync_data, setUpdateStatus) => {
	try {
		socketEventEmitter.emit("refresh_analytics_update_status");
		console.log("Emitted");
		const response = await getSerialNumbers(last_time_sync_data);
		if (!(response?.status >= 200 && response?.status <= 299)) {
			return;
		}

		const data = response?.data;
		if (!data) return;

		if (!Array.isArray(data.latest) || data.latest === 0) {
			toastShow("No devices found");
			return;
		}

		const socketFrame = {
			user_id: last_time_sync_data?.user_id,
			device_info: [],
		};

		for (const value of data.latest) {
			var { frame } = await offline_msg_info_json(
				value?.latest_swt_on_time + value?.latest_swt_on_off_dur || 0,
				1,
			);
			socketFrame.device_info.push({
				serial_no: value.serial_no,
				frame: frame,
			});
		}

		if (socketFrame.device_info.length > 0) {
			socketService.emitByEventId(socketFrame, EMIT_EVENTS.REFRESH_ANALYTICS);
		}
	} catch (err) {
		setUpdateStatus && setUpdateStatus(false);
	}
};

export {
	analyticsReducer,
	filterReducer,
	filterAPIPayload,
	nonFilterAPIPayload,
	refreshAnalytics,
};
