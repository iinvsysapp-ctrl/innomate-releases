import { USERID } from "@repo/auth";
import {
	apiService,
	appEventEmitter,
	offline_msg_info_json,
	socketioEmit_Events,
	storage,
	store,
	toastShow,
} from "../../commonService";

import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
	PRODUCT_TYPE,
} from "../../commonService/commonConfiguration/commonConstants";
import {
	getAllDeviceList,
	getGeyserSocketTemp,
	getGeyserWaterTemp,
	setGeyserSocketTemp,
	setGeyserWaterTemp,
} from "../../commonService/commonPojo";
import { getSerialNumbers } from "./statistics_api";
import { saveConsole } from "../../commonService/applicationLog";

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
		end_epoch: endEpoch,
		start_epoch:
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
			deviceIds: [selected.device_id],
			switchId: Number(selected.switch_id),
			// node_type: selected?.node_type || "1",
		};
	} else if (selected.device_id) {
		return { ...data, deviceIds: [selected.device_id] };
	} else if (selected?.location_id) {
		return { ...data, locationIds: [selected?.location_id] };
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
		end_epoch: endEpoch,
		start_epoch:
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

const refreshAnalytics = async (userData, setUpdateStatus) => {
	try {
		const response = await getSerialNumbers(userData);

		if (!response) return;

		if (!Array.isArray(response.latest) || response.latest === 0) {
			toastShow("No devices found");
			return;
		}

		const socketFrame = {
			user_id: userData?.user_id,
			device_info: [],
		};

		for (const value of response.latest) {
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
			socketioEmit_Events(socketFrame, "5");
		}
	} catch (err) {
		setUpdateStatus && setUpdateStatus(false);
	}
};

const last_sync_timeStamp_cal = async (serialNo) => {
	try {
		let last_synced_time_stamp = 0;
		let geyzerSocketTemp = {};
		let geyzerWaterTemp = {};

		if (PRODUCT_TYPE == "1") {
			geyzerSocketTemp = await getGeyserSocketTemp();
			geyzerWaterTemp = await getGeyserWaterTemp();
			if (geyzerSocketTemp == null) {
				geyzerSocketTemp = await Geyser_data_availability(0);
			}
			if (geyzerWaterTemp == null) {
				geyzerWaterTemp = await Geyser_data_availability(1);
			}
		} else if (PRODUCT_TYPE == "5") {
			const associative_devices = await getAllDeviceList();
			const device = associative_devices.find((item) => item.serial_no === serialNo);
			const device_Id = device?.device_Id;
			if (device_Id) {
				// const user_Id = getUserDetails()?.user_id;
				// const user_Id = await storage.getItem(USERID);
				const user_Id = store.getState()?.user_state?.user_id ?? "";

				let shareScreenInfo = store.getState().user_state.shareScreen;
				let isSharedScreen = shareScreenInfo?.isSharedScreen;
				let last_time_sync_data = isSharedScreen
					? {
							shared: true,
							assignedFrom: shareScreenInfo?.user_id,
							user_id: user_Id,
						}
					: {
							shared: false,
							user_id: user_Id,
						};
				// const payload = {
				// 	method: "post",
				// 	baseUrl: APP_CONFIG.BASEURL1,
				// 	url: "latest_timestamp",
				// 	data: last_time_sync_data,
				// };
				let api_response = await getSerialNumbers(last_time_sync_data);

				// if (api_response?.status === 200) {
				let response = api_response?.latest || [];

				const responseDeviceIds = response.map((item) => item._id);

				if (responseDeviceIds.includes(device_Id)) {
					const matched = response.find((r) => r._id === device_Id);

					if (matched) {
						saveConsole("last_synced_time_stamp", matched, "", "", "");
						return matched?.latest_swt_on_time + matched?.latest_swt_on_off_dur;
					}
				}
				// }
			} else {
				return 0;
			}
		} else {
			geyzerSocketTemp = await getGeyserSocketTemp();
			if (geyzerSocketTemp == null) {
				geyzerSocketTemp = await Geyser_data_availability(0);
			}
		}
		if (
			(geyzerSocketTemp[serialNo] && geyzerSocketTemp[serialNo].length) ||
			(geyzerWaterTemp[serialNo] && geyzerWaterTemp[serialNo].length)
		) {
			last_synced_time_stamp = 0;
		} else {
			last_synced_time_stamp = 0;
		}
		saveConsole("last_synced_time_stamp", last_synced_time_stamp);
		return last_synced_time_stamp;
	} catch (e) {
		saveConsole(
			LOG_TYPE[2],
			CONSOLE_MODE[6],
			MODULE_NUMBER[6] + "67",
			`Error : Error in cumulating duration and energy used 4 : ${JSON.stringify(e)}`,
		);
	}
};

const Geyser_data_availability = async (id) => {
	var geyzertemp;
	switch (id) {
		case 0:
			geyzertemp = await storage.getItem("GeyzerSocketData");
			geyzertemp = geyzertemp ? geyzertemp : {};
			setGeyserSocketTemp(geyzertemp);
			break;
		case 1:
			geyzertemp = await storage.getItem("GeyzerWaterData");
			geyzertemp = geyzertemp ? geyzertemp : {};
			setGeyserWaterTemp(geyzertemp);
		case 2:
			// Here write the energy save and wasted feature code

			break;
		default:
	}
	return geyzertemp;
};

export {
	analyticsReducer,
	filterReducer,
	filterAPIPayload,
	nonFilterAPIPayload,
	refreshAnalytics,
	last_sync_timeStamp_cal,
};
