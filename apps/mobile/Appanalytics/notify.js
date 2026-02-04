import { device_notification, geyser_maintenance_event } from "./notification_MessagesList";
import EventEmitter from "react-native-eventemitter";
import { getAsyncStorage } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
import { MODULE_NUMBER } from "../Application_Configuration_Modules/commonConfiguration/commonConstants";
import { PRODUCT_TYPE } from "../constants";

const checkDeviceMsgwithProduct = (product_type) => {
	let list = {};
	switch (product_type) {
		case "1":
			list = {
				high_current_detected: true,
				auto_cut_off_no_load: true,
				auto_cut_off_due_to_high_vol: true,
				auto_cut_off_due_to_low_vol: true,
				leak_detected_err: true,
				max_vol_exceed_wrn: true,
				auto_cut_off_due_to_hot_wtr_ready: true,
				flow_sensor_error: true,
			};
			break;
		case "5":
			list = {
				no_load_detected: true,
			};
			break;
		default:
			list = {
				high_current_detected: true,
				auto_cut_off_no_load: true,
				auto_cut_off_due_to_high_vol: true,
				auto_cut_off_due_to_low_vol: true,
			};
	}
	return list;
};

export const notify_events = async (data) => {
	var msg = [];
	var list = checkDeviceMsgwithProduct(PRODUCT_TYPE);

	if (PRODUCT_TYPE == 5) {
		for (var x in data) {
			if (Array.isArray(data[x]) && data[x]?.length && list[x] !== undefined) {
				const descrip = device_notification(x);
				if (descrip) msg.push(descrip);
			}
		}
	} else {
		for (var x in data) {
			if (data[x] === list[x] && data[x] != undefined && list[x] != undefined) {
				var descrip = device_notification(x);
				descrip ? msg.push(descrip) : "";
			}
		}
	}

	return msg;
};

export const manitenance_evnt = async (data) => {
	var msg = [];
	var list = {
		// geyser_malfunc_err: true,
		// thermostat_malfunc_err: true,
		device_malfunc_err: true,
	};
	var localtemp = await getAsyncStorage("maintenance_event", MODULE_NUMBER[11] + "17");
	var temp = localtemp ? localtemp : [];
	let check = await temp.find((element) => {
		return element?.serial_no == data?.serial_no && element?.recover_state;
	});
	for (var x in data) {
		if (data[x] === list[x] && data[x] != undefined && list[x] != undefined) {
			if (check) {
				EventEmitter.emit("Malfunction_detected");
			} else {
				var descrip = geyser_maintenance_event(x, data);
				descrip ? msg.push(descrip) : "";
				EventEmitter.emit("Malfunction_detected");
			}
		}
	}
	return msg;
};
