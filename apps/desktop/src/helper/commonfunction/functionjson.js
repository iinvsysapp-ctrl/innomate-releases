import { body } from "../encodeDecode/encode/encode.js";

export const offline_msg_info_json = async (last_sync_time_req, instantUpdate) => {
	var data = {
		setorquery: 1,
		message: "offline_msg_info",
		last_sync_time_req: last_sync_time_req,
		instant_Update: instantUpdate,
	};
	var { frame, trancact } = await body([data]);
	return { data, frame, trancact };
};

export async function instantOnOFF(deviceOnOffStatus, heating_duration, allDevices, relay_id) {
	var data = {
		setorquery: 1,
		message: "instantOnOff",
		onoff: !deviceOnOffStatus,
		duration: heating_duration,
		relay_id: relay_id,
		app_id: allDevices.app_id ? allDevices.app_id : 0,
	};
	var { frame, trancact } = await body([data]);
	return { frame, data, trancact };
}

export async function queryAlaram() {
	var ackReqSts = 0;
	var data = {
		message: "scheduleconfig",
		setorquery: 0,
		schedule: [],
	};
	var { frame, trancact } = await body([data], ackReqSts);
	return { frame, data, trancact };
}

export async function setAlram(schedules) {
	var ackReqSts = 1;
	var data = {
		message: "scheduleconfig",
		setorquery: 1,
		schedule: schedules,
	};
	var { frame, trancact } = await body([data], ackReqSts);
	return { frame, data, trancact };
}
export async function smokeReset(data) {
	var data = {
		message: "smoke_detector",
		setorquery: 1,
		hours: 0,
		mins: 0,
		reset: 1,
		appID: 1,
	};
	var { frame, trancact } = await body([data]);
	return { frame, data, trancact };
}
export async function connectMessage(serial_no) {
	var data11 = {
		setorquery: 0,
		message: "periodic_status_parameter",
		energy_ic: 1,
		Temperature_sensor: 2,
		Flow_sensor: 0,
		smoke_sensor: 5,
	};
	var data12 = {
		setorquery: 0,

		message: "current_devicestatus",
		relay_status: 1,
		flow_status: 0,
		schedule_status: 3,
		compressor_status: 0,
		smoke_status: 0,
		panel_status: 6,
	};

	let data17 = {
		setorquery: 0,
		message: "energy_saving_feature",
	};
	let data16 = {
		setorquery: 0,
		message: "Energy_driver_Config_parameters",
	};
	let data18 = {
		setorquery: 0,
		message: "panel_details",
	};
	var { frame, trancact } = await body([data11, data12, data17, data16, data18]);
	return { frame, trancact };
}

export const app_id_encode = async (req, user, appkey, appid, token) => {
	// * req is 1 means add , 2 means remove , 3 means replace otherwise 0
	// * user is 0 means guest user , 1 means signed user also appkey is 0 means nothing , 1 menas app recommand as retrived from storage/server
	var ackReqSts = 0;
	var data0 = {
		setorquery: 1,
		message: "appID_status",
		token: (req == 1 && appkey == 1) || req == 2 || req == 3 ? token : 0,
		app_id: (req == 1 && appkey == 1) || req == 2 || req == 3 ? appid : 0,
		action_cmd1: req == 1 ? 0 : req == 2 ? 1 : req == 3 ? 1 : 0,
		action_cmd2: req == 1 ? 1 : req == 2 ? 0 : req == 3 ? 1 : 0,
		setapp_key: appkey,
		user_type: user,
	};
	var { frame, trancact } = await body([data0], ackReqSts);
	return { frame, data0, trancact };
};

export const authenticationVerify = async (appid, token, is_admin, serial_no) => {
	var ackReqSts = 0;
	var time_epoch = Math.round(new Date().getTime() / 1000);
	var data = {
		setorquery: 1,
		message: "connectionAuthentication",
		token: token,
		app_id: appid,
		prime_mode: is_admin ? 1 : 0,
		time_epoch: time_epoch,
		serial_number: serial_no,
	};
	var { frame, trancact } = await body([data], ackReqSts);
	return { frame, data, trancact };
};

export const time_sync_request = async (
	setOrQuery = 1,
	timezonedata = {},
	setTimeZone = 0,
) => {
	let offset;
	if (timezonedata.offset) {
		offset = timezonedata.offset;
	} else {
		offset = -new Date().getTimezoneOffset() * 60;
	}

	let secs = Math.abs(offset);
	let sign = Math.sign(offset);
	let zone_flag = 1;

	if (sign == -1 || sign == 0) {
		zone_flag = 1;
	} else {
		zone_flag = 0;
	}

	var time_epoch = Math.round(new Date().getTime() / 1000);
	var zone_in_secs = secs;

	var data = {
		setorquery: setOrQuery,
		message: "timeconfig",
		curr_time: time_epoch,
		time_zone: zone_in_secs,
		zone_flag: zone_flag,
		day_light_saving: setTimeZone,
	};
	console.error("data in timesync", data);
	var { frame } = await body([data]);

	return { data, frame };
};
export const lock_mode = async (msg_Data) => {
	var data = {
		message: "lock_mode",
		setorquery: 1,
		manual_lock: msg_Data.manual_lock,
	};
	var datas = [data];
	var { frame, trancact } = await body([data], 0);
	return { frame, trancact, datas };
};
export const updated_Firmware_Status = async () => {
	var data0 = {
		setorquery: 0,
		message: "updatedFirmwareStatus",
	};
	var { frame } = await body([data0]);

	return frame;
};

export const admin_provisioning = async (info) => {
	var data = {
		setorquery: 1,
		message: "admin_provisioning",
		token: info.token,
		app_id: info.app_id ? info.app_id : 0,
		setinfo_1: info.set1,
		setinfo_2: info.set2,
	};
	var { frame, trancact } = await body([data]);
	return { frame, data, trancact };
};

export const Energy_driver_Config_Data = async (msgData) => {
	var ackReqSts = 0;
	var data = {
		setorquery: 1,
		message: "Energy_driver_Config_parameters",
		low_volt_thrs: msgData.low_volt_thrs,
		high_volt_thrsh: msgData.high_volt_thrsh,
		enable_low_volt: msgData.enable_low_volt, //0- disable 1-enable
		enable_high_volt: msgData.enable_high_volt, //0- disable 1-enable
		enrgy_id: msgData.enrgy_id ?? 0,
	};
	var { frame, trancact } = await body([data], ackReqSts);
	return { frame, trancact, data };
};

// /**
//  *
//  * @param {*} data
//  * 0 - Disable
//  * 1 - Mode 1 Less Cooling 60% Saving
//  * 2 - Mode 2 Moderate Cooling 40% Saving
//  * 3 - Mode 3 Proper Cooling 10% Saving
//  * 4 - Mode 4 Custom
//  * @returns payload
//  */
export const Energy_Configuration_Feature = async (data) => {
	var data = {
		setorquery: 1,
		message: "energy_saving_feature",
		energy_config_mode: data.energy_config_mode,
		initial_dur: data.initial_dur,
		rly_off_dur: data.rly_off_dur,
		rly_on_dur: data.rly_on_dur,
		low_tmp: data.low_tmp,
		high_tmp: data.high_tmp,
	};

	console.error("data in energy driver", data);
	var { frame } = await body([data]);
	return { data, frame };
};

export const auto_OnOff_Temperature = async (msg_Data) => {
	var data = {
		message: "user_control_parameter",
		setorquery: 1,
		parameterID: 1,
		auto_onoff_enable: msg_Data.auto_onoff_enable,
		sch_ovr_auto_onoff: 0, //changes mades for frames
		high_temp_thrs: msg_Data.high_temp_thrs, //changes mades for frames
		low_temp_thrs: msg_Data.low_temp_thrs, //changes mades for frames
	};
	var datas = [data];
	var { frame, trancact } = await body([data], 0);
	return { frame, trancact, datas };
};
export const set_current_device_status = async (data) => {
	let param = {
		setorquery: 1,
		message: "current_devicestatus",
		parameterID: data.parameterID,
		app_id: data.app_id,
		notify_reset: data.notify_reset,
	};
	var { frame, trancact } = await body([param]);
	return { param, frame, trancact };
};

export const panel_energy_id = async (energy_id, msgData) => {
	console.log(msgData, energy_id, "msgData=========================>");
	const dataList = energy_id.map((id) => ({
		setorquery: 1,
		message: "Energy_driver_Config_parameters",
		low_volt_thrs: msgData.low_volt_thrs,
		high_volt_thrsh: msgData.high_volt_thrsh,
		enable_low_volt: msgData.enable_low_volt, //0 - disable, 1 - enable
		enable_high_volt: msgData.enable_high_volt, //0 - disable, 1 - enable
		energy_id: Number(id) ?? 0,
	}));

	console.error(Object.values(dataList), "Object.values(dataList)==============>");

	var { frame, trancact } = await body(Object.values(dataList), 1);
	return { frame, trancact };
};

export const frimware_Update_Info = async (data) => {
	var ackReqSts = 0;
	var { frame, trancact } = await body([data], ackReqSts);

	return { frame, data, trancact };
};
