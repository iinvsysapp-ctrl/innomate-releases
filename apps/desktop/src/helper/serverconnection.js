import { SERVER } from "../core/Constant.js";
import eventEmitter from "../store/eventemitter.js";
import { body } from "./encodeDecode/encode/encode.js";
import { sendMessage } from "./messageSender/messageSender.js";

export const intial_Serverconnection_Data = async (serial_no, token_key, app_id) => {
	var { frame, trancact } = await server_Intial_Querydata(serial_no);
	console.error("intial_Serverconnection_Data,", frame);
	sendMessage(
		frame,
		serial_no,
		SERVER,
		undefined,
		undefined,
		[46, 48, 47, 11, 22],
		trancact,
		"",
	);
};

export const server_Intial_Querydata = async (serial_no) => {
	// var data0 = {
	//   setorquery: 1,
	//   message: "Periodicstatusparameter",
	//   periodic_time_sec: 5,
	//   notify_on_change_only: 1,
	//   threshold_temp_value: 1,
	//   threshold_flowrate_value: 100,
	// };

	// var data1 = {
	//   setorquery: 1,
	//   message: "socketPeriodicStatusParameter",
	//   periodic_time_sec: 5,
	//   notify_on_change_only: 1,
	//   server_notify_enable: 0,
	//   threshold_curr_value: 200,
	//   threshold_vol_value: 1,
	//   threshold_power_value: 10,
	// };
	// var data2 = {
	//   setorquery: 0,
	//   message: "relay_on_off_status",
	// };
	// var data3 = {
	//   setorquery: 0,
	//   message: "Deviceinfo",
	//   name: "",
	// }
	var data6 = {
		setorquery: 0,
		message: "auto_OnOff_Temperature",
	};
	//  var data7 = {
	//   setorquery: 0,
	//   message: "Wificonfig",
	// };
	// var data8 = {
	//   setorquery: 0,
	//   message: "GeyserMalfunctionRecovery",
	// };
	// var data9 = {
	//   setorquery: 0,
	//   message: "CommunicationNotify",
	// };
	var data10 = {
		setorquery: 0,
		message: "current_devicestatus",
		relay_status: 1,
		flow_status: 0,
		schedule_status: 3, // schedule status if require need to modify as 3
		compressor_status: 0,
		smoke_status: 0,
		panel_status: 6,
	};
	var data6 = {
		message: "user_control_parameter",
		setorquery: 0,
		auto_ON_OFF: 1,
		geyserConfig: 0,
		appliance_curr_config: 0,
		power_let_quiet_mode: 4,
	};

	let data13 = {
		setorquery: 0,
		message: "energy_saving_feature",
	};
	let data12 = {
		setorquery: 0,
		message: "Energy_driver_Config_parameters",
	};
	let data14 = {
		setorquery: 0,
		message: "factorydefault",
	};
	let data15 = {
		setorquery: 0,
		message: "lock_mode",
	};

	var datas = [data10, data13, data12, data6, data14, data15];
	var { frame, trancact } = await body(datas, 1);
	return { frame, trancact, datas };
};

export const periodic_query = async (serial_no) => {
	var { frame, trancact } = await periodic_query_data();
	sendMessage(frame, serial_no, SERVER, undefined, undefined, [47], trancact, "");
};
export const panel_initial_query = async (serial_no) => {
	var { frame, trancact } = await panel_info_query();
	sendMessage(frame, serial_no, SERVER, undefined, undefined, [72], trancact, "");
};

export const periodic_query_data = async () => {
	var data = {
		setorquery: 0,
		message: "periodic_status_parameter",
		energy_ic: 1,
		Temperature_sensor: 2,
		Flow_sensor: 0,
		smoke_sensor: 5,
	};
	var datas = [data];
	var { frame, trancact } = await body(datas, 1);
	return { frame, trancact, datas };
};
export const panel_info_query = async () => {
	let data = {
		setorquery: 0,
		message: "panel_details",
	};
	var datas = [data];
	var { frame, trancact } = await body(datas, 1);
	return { frame, trancact, datas };
};
