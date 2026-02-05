import {
	queryAlaram,
	set_current_device_status,
	time_sync_request,
} from "../helper/commonfunction/functionjson.js";
import { sendMessage } from "../helper/messageSender/messageSender.js";
import {
	getAllDeviceList,
	getlastSchedule_Synced,
	setlastSchedule_Synced,
} from "../helper/pojoFile/common_pojo.js";
import { store } from "@packages/shared";
import { FAILED, GENERAL, INFO, SCHEDULER } from "./Constant.js";
import { saveConsoles } from "./logManager.js";

export const Device_power_on = async (data) => {
	saveConsoles(`${INFO} ${GENERAL} ${data.serial_no} Device_power_on ${JSON.stringify(data)}`);
	// for time sync request message
	if (data.time_resync_req) {
		var { frame } = await time_sync_request(0, data, 0);

		sendMessage(frame, data.serial_no, data?.interFace);
	}
};

export const createNotify = async (data) => {
	last_schedule_updated_check(data);
};

const last_schedule_updated_check = async (data) => {
	saveConsoles(
		`${INFO} ${SCHEDULER} ${
			data.serial_no
		} last_schedule_updated_check function called ${JSON.stringify(data)}`,
	);

	if (data?.last_sched_updt_time) {
		let get_last_synced = localStorage.getItem("Scheduler_last_synced");
		get_last_synced = get_last_synced ? JSON.parse(get_last_synced) : {};
		saveConsoles(
			`${INFO} ${SCHEDULER} ${
				data.serial_no
			} last_schedule_updated_check Retrieved the last received schedule timestamp from local storage: ${JSON.stringify(
				get_last_synced,
			)}`,
		);

		if (get_last_synced && get_last_synced[data.serial_no]) {
			if (get_last_synced[data.serial_no] != data?.last_sched_updt_time) {
				get_last_synced[data.serial_no] = data?.last_sched_updt_time;
				setlastSchedule_Synced(get_last_synced);
				localStorage.setItem("Scheduler_last_synced", JSON.stringify(get_last_synced));
				await queryschedule(data);
			} else {
				saveConsoles(
					`${INFO} ${SCHEDULER} ${data.serial_no} last_schedule_updated_check - The last received schedule timestamp is up-to-date.`,
				);
			}
		} else {
			saveConsoles(
				`${INFO} ${SCHEDULER} ${data.serial_no} last_schedule_updated_check - No previous record found for this serial number, Querying schedule!`,
			);
			get_last_synced[data.serial_no] = data?.last_sched_updt_time;
			setlastSchedule_Synced(get_last_synced);
			localStorage.setItem("Scheduler_last_synced", JSON.stringify(get_last_synced));
			await queryschedule(data);
		}
	}
};

/**
 * Notification_ReAckowledge message sends to device with alert
 */
class Notification_ReAckowledge {
	constructor() {}

	notification_Decider(notify_Id, allDevices, serial_no, data) {
		// let index = allDevices.findIndex(function (el) {
		//  return el.serial_no == serial_no;
		// });

		switch (notify_Id) {
			//  case 12:
			//   singleAlert(Globalstrings.alert, Globalstrings.flowsensor_error);
			//   this.notification_reAck(
			//    {
			//     parameterID: 2,
			//     app_id: allDevices[index]?.app_id,
			//     notify_reset: 0,
			//    },
			//    serial_no
			//   );
			//   break;
			//  case 13:
			//   console.warn("data received", data);
			//   let notify_list = data.no_load_detected;
			//   let switch_details = store.getState().PanelInformation.panelInfo[serial_no];
			//   let device_name = allDevices[index].name;
			//   for (let i = 0; i < notify_list.length; i++) {
			//    let name = switch_details?.switches[notify_list[i] - 1]?.name;
			//    DialogService.show({
			//     model: 7,
			//     ispopup: false,
			//     component: No_Load_Component,
			//     title: `Your ${device_name} - ${name} is not plugged with any equipment. Please ensure a device is plugged in before turning it on.`,
			//    });
			//   }
			//   this.notification_reAck(
			//    {
			//     parameterID: 7,
			//     app_id: allDevices[index]?.app_id,
			//     notify_reset: 0,
			//    },
			//    serial_no
			//   );
			//   break;
			//  case 100:
			//   singleAlert(Globalstrings.alert, Globalstrings.hw_onoff_disable_autotemp);
			//   this.notification_reAck(
			//    {
			//     parameterID: 1,
			//     app_id: allDevices[index]?.app_id,
			//     notify_reset: 0,
			//    },
			//    serial_no
			//   );
			//   break;
			case 101:
				this.notification_reAck(
					{
						parameterID: 6,
						app_id: allDevices?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			default:
				break;
		}
	}

	async notification_reAck(params, serial_no) {
		const { frame, data, trancact } = await set_current_device_status(params);
		sendMessage(frame, serial_no, undefined, undefined, undefined, 46, trancact, data);
	}
}

export const Notification_ReAckowledgement = new Notification_ReAckowledge();

const queryschedule = async (datas) => {
	const encode_info = await queryAlaram();
	sendMessage(encode_info.frame, datas.serial_no);
};

const getTimezoneOffsetHours = (timeZone) => {
	if (!timeZone) return null;

	const safeTimeZone = timeZone.trim().replace(/\s+/g, "_");
	const now = new Date();
	const options = { timeZone: safeTimeZone, timeZoneName: "shortOffset" };
	const formatter = new Intl.DateTimeFormat("en-US", options);
	const parts = formatter.formatToParts(now);
	const offsetPart = parts.find((p) => p.type === "timeZoneName")?.value;

	if (!offsetPart) return null;

	const match = offsetPart.match(/GMT([+-]\d{1,2})(?::(\d{2}))?/);
	if (!match) return null;

	const hours = parseInt(match[1], 10);
	const minutes = match[2] ? parseInt(match[2], 10) : 0;

	return hours * 3600 + minutes * 60;
};

export const TimeSyncStatus = async (data, forceSet = 0) => {
	saveConsoles(`TimeSyncStatus message recieved to app from device ${JSON.stringify(data)}`);

	if (data) {
		if (!forceSet) {
			const allDevice = store.getState()?.settings_state.associativeDevice;

			const timezone = allDevice.find((el) => el.serial_no == data.serial_no)?.timezone;
			if (timezone != null) {
				data = { ...data, offset: getTimezoneOffsetHours(timezone) };
			}
		}

		var { frame } = await time_sync_request(1, data, data.time_zone == 0 ? 0 : 1);
		sendMessage(frame, data.serial_no, undefined, undefined, undefined, 17);
	}
};
