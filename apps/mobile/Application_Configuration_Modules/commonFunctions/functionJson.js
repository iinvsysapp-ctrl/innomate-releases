// import { getFactoryDefault, saveConsole, APP_CONFIG, store, body } from "@packages/shared";
// import {
// 	DEFAULT_LIGHT_DIMMER,
// 	energy_id_Param,
// 	FAN_CONTROL_CONFIG,
// 	Periodic_Config,
// } from "../../constants";
// import { last_sync_timeStamp_cal } from "../commonFunctions/Listeners";
// var infoLog = "[info] ";

// export async function factorydefault(data) {
// 	// let ackReqSts = 1;
// 	let data0 = {
// 		setorquery: 0,
// 		message: "factorydefault",
// 	};
// 	let { frame } = await body([data0]);
// 	//  saveConsole(infoLog, "factory default ", frame, "");
// 	return frame;
// }

// export async function serverProvisioning() {
// 	var ackReqSts = 1;
// 	var data0 = {
// 		setorquery: 1,
// 		message: "serverProvisioning",
// 		server_mode: 1,
// 		server_addr: APP_CONFIG.SERVER_PROVISIONING,
// 		server_info_type: 4,
// 		prime_mode: 1,
// 	};
// 	var { frame } = await body([data0], ackReqSts);
// 	return frame;
// }

// export async function Mdns() {
// 	var ackReqSts = 1;
// 	var serial = await getFactoryDefault();
// 	//  saveConsole(infoLog, "Mdns  serial", serial.serial_no, "");
// 	var data0 = {
// 		setorquery: 1,
// 		message: "Mdns",
// 		mdns: serial.serial_no,
// 	};
// 	var { frame } = await body([data0], ackReqSts);
// 	//  saveConsole(infoLog, "Mdns ", frame, "");
// 	return frame;
// }

// export async function connectivityPriority(wifi_ap_mode, wifi_AP_STA_mode) {
// 	var ackReqSts = 1;
// 	var data0 = {
// 		setorquery: 1,
// 		message: "connectivityPriority",
// 		wifi_ap_mode: wifi_ap_mode,
// 		wifi_sta_mode: 0,
// 		wifi_AP_STA_mode: wifi_AP_STA_mode,
// 		ble: 1,
// 	};
// 	var { frame } = await body([data0], ackReqSts);
// 	//  saveConsole(infoLog, "connectivityPriority ", frame, "");
// 	return frame;
// }

// export async function ApProvisioning() {
// 	var ackReqSts = 1;
// 	var serial = await getFactoryDefault();
// 	saveConsole(infoLog, "serial.number", serial, "");
// 	serial = serial.serial_no;
// 	// saveConsole(infoLog, serial, "serial", "");
// 	// var ssid = "SWH-";
// 	// serial = serial.slice(10);
// 	// ssid = ssid.concat(serial);
// 	saveConsole(infoLog, serial, "", "");
// 	var data0 = {
// 		setorquery: 1,
// 		message: "deviceApProvisioning",
// 		ssid: serial,
// 		password: "mypassword",
// 		ssid_hidden: 0,
// 	};
// 	var { frame } = await body([data0], ackReqSts);
// 	saveConsole(infoLog, "deviceApProvisioning ", frame, "");
// 	return frame;
// }

// export async function BLEProvisioning() {
// 	var ackReqSts = 1;
// 	var serial = getFactoryDefault();
// 	saveConsole(infoLog, "serial.number", serial, "");
// 	serial = serial.serial_no;
// 	// saveConsole(infoLog, serial, "serial", "");
// 	// var Ble = "SWH-";
// 	// serial = serial.slice(10);
// 	// Ble = Ble.concat(serial);
// 	saveConsole(infoLog, serial, "", "");
// 	var data0 = {
// 		setorquery: 1,
// 		message: "BLEProvisioning",
// 		Ble: serial,
// 		ble_passkey: "0000",
// 	};
// 	var { frame } = await body([data0], ackReqSts);
// 	saveConsole(infoLog, "BLEProvisioning", frame, "");
// 	return frame;
// }

// export async function routercredential(ssid, password) {
// 	let ackReqSts = 1;
// 	let data0 = {
// 		setorquery: 1,
// 		message: "deviceSTAProvisioning",
// 		ssid: ssid,
// 		password: password?.length ? password : "",
// 	};
// 	let { frame } = await body([data0], ackReqSts);
// 	//  saveConsole(infoLog, "router credential", frame, "");
// 	return frame;
// }

// export async function ipquery() {
// 	var data0 = {
// 		setorquery: 0,
// 		message: "routerConnectionStatus",
// 	};
// 	var { frame } = await body([data0]);
// 	//  saveConsole(infoLog, "ip query", frame, "");
// 	return frame;
// }

// export async function exitMode() {
// 	var ackReqSts = 1;
// 	var data0 = {
// 		setorquery: 1,
// 		message: "ACKExitPairingMode",
// 		exit_pairing_mode: 1,
// 	};
// 	var { frame } = await body([data0], ackReqSts);
// 	//  saveConsole(infoLog, "frame of exit mode", frame, "");
// 	return frame;
// }

// export async function exitModeWithRouterCredential(ssid, password) {
// 	let ackReqSts = 1;
// 	let data0 = {
// 		setorquery: 1,
// 		message: "ACKExitPairingMode",
// 		exit_pairing_mode: 1,
// 	};
// 	let data1 = {
// 		setorquery: 1,
// 		message: "deviceSTAProvisioning",
// 		ssid: ssid,
// 		password: password?.length ? password : "",
// 	};
// 	var { frame } = await body([data0, data1], ackReqSts);
// 	//  saveConsole(infoLog, "frame of exit mode", frame, "");
// 	return frame;
// }
// const productTypeDataMap = {
// 	0: [
// 		{
// 			setorquery: 0,
// 			message: "current_devicestatus",
// 			relay_status: 1,
// 			flow_status: 0,
// 			schedule_status: 3,
// 			compressor_status: 0,
// 			smoke_status: 0,
// 			panel_status: 0,
// 			no_load_status: 0,
// 			three_phase_panel_status: 0,
// 			thermo_stat_status: 0,
// 			multisensor_status: 0,
// 		},
// 		{
// 			message: "user_control_parameter",
// 			setorquery: 0,
// 			auto_ON_OFF: 1,
// 			geyserConfig: 0,
// 			appliance_curr_config: 0,
// 			power_let_quiet_mode: 4,
// 		},
// 		{
// 			setorquery: 0,
// 			message: "decode_ip_address",
// 		},
// 		{
// 			setorquery: 0,
// 			message: "periodic_status_parameter",
// 			energy_ic: 1,
// 			Temperature_sensor: 0,
// 			Flow_sensor: 0,
// 			thermo_stat_sensor: 0,
// 			multi_sensor_status: 0,
// 		},
// 		{
// 			setorquery: 1,
// 			message: "Periodic_notify_set_msg",
// 			parameterID: 1,
// 			periodic_time_sec: 5,
// 			notify_on_change_only: 1,
// 			threshold_vol_value: 5,
// 			threshold_curr_value: 200,
// 			threshold_power_value: 50,
// 		},
// 		{
// 			setorquery: 0,
// 			message: "Wificonfig",
// 		},
// 	],
// 	1: [
// 		{
// 			setorquery: 0,
// 			message: "current_devicestatus",
// 			relay_status: 1,
// 			flow_status: 2,
// 			schedule_status: 3,
// 			compressor_status: 0,
// 			smoke_status: 0,
// 			panel_status: 0,
// 			no_load_status: 0,
// 			three_phase_panel_status: 0,
// 			thermo_stat_status: 0,
// 			multisensor_status: 0,
// 		},
// 		{
// 			message: "user_control_parameter",
// 			setorquery: 0,
// 			auto_ON_OFF: 1,
// 			geyserConfig: 0,
// 			appliance_curr_config: 0,
// 			power_let_quiet_mode: 4,
// 		},
// 		{
// 			setorquery: 0,
// 			message: "decode_ip_address",
// 		},
// 		{
// 			setorquery: 0,
// 			message: "periodic_status_parameter",
// 			energy_ic: 1,
// 			Temperature_sensor: 2,
// 			Flow_sensor: 3,
// 			thermo_stat_sensor: 0,
// 			multi_sensor_status: 0,
// 		},
// 		{
// 			setorquery: 1,
// 			message: "Periodic_notify_set_msg",
// 			parameterID: 1,
// 			periodic_time_sec: 5,
// 			notify_on_change_only: 1,
// 			threshold_vol_value: 5,
// 			threshold_curr_value: 200,
// 			threshold_power_value: 50,
// 		},
// 		{
// 			setorquery: 0,
// 			message: "Wificonfig",
// 		},
// 	],
// 	5: [
// 		{
// 			setorquery: 0,
// 			message: "current_devicestatus",
// 			relay_status: 0,
// 			flow_status: 0,
// 			schedule_status: 3,
// 			compressor_status: 0,
// 			smoke_status: 0,
// 			panel_status: 6,
// 			no_load_status: 7,
// 			three_phase_panel_status: 0,
// 			thermo_stat_status: 0,
// 			multisensor_status: 11,
// 		},
// 		{
// 			setorquery: 0,
// 			message: "periodic_status_parameter",
// 			energy_ic: 0,
// 			Temperature_sensor: 0,
// 			Flow_sensor: 0,
// 			thermo_stat_sensor: 0,
// 			multi_sensor_status: 14,
// 		},
// 		{
// 			setorquery: 1,
// 			message: "Periodic_notify_set_msg",
// 			parameterID: 10,
// 			co_sensor: 3,
// 			air_quality: 3,
// 			humidity: 3,
// 			noise_sensor: 3,
// 		},
// 		{
// 			setorquery: 0,
// 			message: "lock_mode",
// 		},
// 	],
// 	6: [
// 		{
// 			setorquery: 0,
// 			message: "current_devicestatus",
// 			relay_status: 1,
// 			flow_status: 0,
// 			schedule_status: 3,
// 			compressor_status: 0,
// 			smoke_status: 0,
// 			panel_status: 0,
// 			no_load_status: 0,
// 			three_phase_panel_status: 0,
// 			thermo_stat_status: 0,
// 			multisensor_status: 0,
// 		},
// 		{
// 			message: "user_control_parameter",
// 			setorquery: 0,
// 			auto_ON_OFF: 1,
// 			geyserConfig: 0,
// 			appliance_curr_config: 0,
// 			power_let_quiet_mode: 4,
// 		},
// 		{
// 			setorquery: 0,
// 			message: "decode_ip_address",
// 		},
// 		{
// 			setorquery: 0,
// 			message: "energy_saving_feature",
// 		},
// 		{
// 			setorquery: 0,
// 			message: "periodic_status_parameter",
// 			energy_ic: 1,
// 			Temperature_sensor: 2,
// 			Flow_sensor: 0,
// 			thermo_stat_sensor: 0,
// 			multi_sensor_status: 0,
// 		},
// 		{
// 			setorquery: 1,
// 			message: "Periodic_notify_set_msg",
// 			parameterID: 1,
// 			periodic_time_sec: 5,
// 			notify_on_change_only: 1,
// 			threshold_vol_value: 5,
// 			threshold_curr_value: 200,
// 			threshold_power_value: 50,
// 		},
// 		{
// 			setorquery: 0,
// 			message: "Wificonfig",
// 		},
// 	],
// 	8: [
// 		{
// 			setorquery: 0,
// 			message: "current_devicestatus",
// 			relay_status: 0,
// 			flow_status: 0,
// 			schedule_status: 3,
// 			compressor_status: 0,
// 			smoke_status: 0,
// 			panel_status: 6,
// 			no_load_status: 7,
// 			three_phase_panel_status: 8,
// 			thermo_stat_status: 0,
// 			multisensor_status: 0,
// 		},

// 		{
// 			setorquery: 0,
// 			message: "lock_mode",
// 		},
// 	],
// 	9: [
// 		{
// 			setorquery: 0,
// 			message: "current_devicestatus",
// 			relay_status: 0,
// 			flow_status: 0,
// 			schedule_status: 3,
// 			compressor_status: 0,
// 			smoke_status: 0,
// 			panel_status: 6,
// 			no_load_status: 7,
// 			three_phase_panel_status: 8,
// 			thermo_stat_status: 9,
// 			multisensor_status: 0,
// 		},
// 		{
// 			setorquery: 0,
// 			message: "periodic_status_parameter",
// 			energy_ic: 13,
// 			Temperature_sensor: 0,
// 			Flow_sensor: 0,
// 			thermo_stat_sensor: 0,
// 			multi_sensor_status: 0,
// 		},

// 		{
// 			setorquery: 0,
// 			message: "lock_mode",
// 		},
// 	],

// 	default: [],
// };
// // msg 49
// export async function PeriodicSetMsg(relay_rating) {
// 	let data = {
// 		setorquery: 1,
// 		message: "Periodic_notify_set_msg",
// 		parameterID: 1,
// 		periodic_time_sec: 5,
// 		notify_on_change_only: 1,
// 		threshold_vol_value: Periodic_Config[relay_rating].voltage,
// 		threshold_curr_value: Periodic_Config[relay_rating].current,
// 		threshold_power_value: Periodic_Config[relay_rating].power,
// 	};
// 	let { frame, trancact } = await body([data]);
// 	return { frame, data, trancact };
// }
// // msg 18
// export async function instantOnOFF(deviceOnOffStatus, heating_duration, allDevices, relay_id) {
// 	var data = {
// 		setorquery: 1,
// 		message: "instantOnOff",
// 		onoff: !deviceOnOffStatus,
// 		duration: heating_duration,
// 		relay_id: relay_id ? relay_id : 0, //need to pass it
// 		app_id: allDevices.app_id ? allDevices.app_id : 0,
// 		current_level: DEFAULT_LIGHT_DIMMER,
// 		percent_type: 0,
// 	};
// 	var { frame, trancact } = await body([data]);
// 	return { frame, data, trancact };
// }
// // msg 18
// export async function instantOnOFF_VA(
// 	deviceOnOffStatus,
// 	heating_duration,
// 	allDevices,
// 	relay_value,
// 	current_level = DEFAULT_LIGHT_DIMMER,
// 	percent_type = 0
// ) {
// 	var data = {
// 		setorquery: 1,
// 		message: "instantOnOff",
// 		onoff: deviceOnOffStatus,
// 		duration: heating_duration,
// 		relay_id: relay_value ? relay_value : 0, //need to pass it
// 		app_id: allDevices.app_id ? allDevices.app_id : 0,
// 		current_level: current_level,
// 		percent_type: percent_type,
// 	};
// 	var { frame, trancact } = await body([data]);
// 	return { frame, data, trancact };
// }

// // msg 18 multipacking for scene creation
// export async function instantOnOFF_Scene(sceneArray) {
// 	var { frame, trancact } = await body(sceneArray);
// 	return { frame, trancact };
// }

// export async function userSkipDeviceConfig(data) {
// 	// var data9 = {
// 	//   setorquery: 1,
// 	//   message: "About_Geyser",
// 	//   heaterCapacity: data?.heaterCapacity,
// 	// };//
// 	// var datas = [data9];
// 	// var { frame, trancact } = await body(datas, 1);
// 	// return { frame, trancact, datas };
// }
// export async function deviceConfig(msg_Data, dev_name) {
// 	// var data0 = {
// 	//   setorquery: 1,
// 	//   message: "Periodicstatusparameter",
// 	//   periodic_time_sec: 5,
// 	//   notify_on_change_only: 1,
// 	//   threshold_temp_value: 1,
// 	//   threshold_flowrate_value: 100,
// 	// };
// 	// var data1 = {
// 	//   setorquery: 1,
// 	//   message: "Geezersessionstatus",
// 	//   notify_enable: 1,
// 	// };
// 	// var data2 = {
// 	//   setorquery: 1,
// 	//   message: "Usagesessionstatus",
// 	//   notify_enable: 1,
// 	// };
// 	// var data3 = {
// 	//   setorquery: 1,
// 	//   message: "Userconfig",
// 	//   flow_session_dur: 20,
// 	//   max_volume_usg: 20,
// 	//   hot_water_after_dur_exd: false,
// 	//   on_error_relay_sts: 0,
// 	//   temp_value: 27,
// 	//   flow_rate: 25,
// 	// };

// 	// var data4 = {
// 	//   setorquery: 1,
// 	//   message: "socketPeriodicStatusParameter",
// 	//   periodic_time_sec: 5,
// 	//   notify_on_change_only: 1,
// 	//   server_notify_enable: 0,
// 	//   threshold_curr_value: 200,
// 	//   threshold_vol_value: 1,
// 	//   threshold_power_value: 10,
// 	// };
// 	// var data6 = {
// 	//   setorquery: 1,
// 	//   message: "GeyserMalfunctionRecovery",
// 	//   en_type: 0,
// 	//   recovery: 0,
// 	// };
// 	// var data7 = {
// 	//   setorquery: 1,
// 	//   message: "pukPINverification",
// 	//   set_or_check: 1,
// 	//   puk_pin: 1234,
// 	// };
// 	// var data8 = {
// 	//   setorquery: 1,
// 	//   message: "Deviceinfo",
// 	//   name: dev_name ? dev_name : "",
// 	// };
// 	var data0 = {
// 		message: "user_control_parameter",
// 		setorquery: 1,
// 		parameterID: 4,
// 		dev_led_quiet_mode: msg_Data.dev_led_quiet_mode,
// 	};
// 	//  var data1 = {
// 	//   message: "user_control_parameter",
// 	//   parameterID: 1,
// 	//   setorquery: 1,
// 	//   auto_onoff_enable: msg_Data.auto_onoff_enable,
// 	//   sch_ovr_auto_onoff: 0, //changes made for frames
// 	//   high_temp_thrs: 0, //changes made for frames
// 	//   low_temp_thrs: 0 //changes made for frames
// 	//  };

// 	var datas = [data0];
// 	var { frame, trancact } = await body(datas, 1);

// 	return { frame, trancact, datas };
// }

// // msg 19
// export async function queryAlaram() {
// 	var ackReqSts = 0;
// 	var data = {
// 		message: "scheduleconfig",
// 		setorquery: 0,
// 		schedule: [],
// 	};
// 	var { frame, trancact } = await body([data], ackReqSts);
// 	return { frame, data, trancact };
// }

// // msg 19
// export async function setAlram(schedules) {
// 	var ackReqSts = 1;
// 	var data = {
// 		message: "scheduleconfig",
// 		setorquery: 1,
// 		schedule: schedules,
// 	};
// 	var { frame, trancact } = await body([data], ackReqSts);
// 	return { frame, data, trancact };
// }

// // msg 47
// export async function queryPeriodic(energy_id, product_id) {
// 	var ackReqSts = 1;
// 	var data = {
// 		setorquery: 0,
// 		message: "periodic_status_parameter",
// 		energy_ic: product_id == "9" ? 13 : energy_id,
// 		Temperature_sensor: 2,
// 		Flow_sensor: 0,
// 		thermo_stat_sensor: product_id == "9" ? 0 : 0,
// 		multi_sensor_status: product_id == 5 ? 14 : 0,
// 	};

// 	var { frame, trancact } = await body([data], ackReqSts);
// 	return { frame, data, trancact };
// }

// // msg 84
// export async function queryThermoSettings() {
// 	var ackReqSts = 1;
// 	var data = {
// 		setorquery: 0,
// 		message: "thermostat_settings",
// 	};

// 	var { frame, trancact } = await body([data], ackReqSts);
// 	return { frame, data, trancact };
// }

// export async function connectMessage(serial_no, product_id) {
// 	var data3 = {
// 		setorquery: 1,
// 		message: "offline_msg_info",
// 		last_sync_time_req: Math.max(0, await last_sync_timeStamp_cal(serial_no)),
// 		instant_Update: 0,
// 	};
// 	var data13 = {
// 		setorquery: 0,
// 		message: "factorydefault",
// 	};
// 	var data14 = {
// 		setorquery: 0,
// 		message: "Wificonfig",
// 	};
// 	let data16 = {
// 		setorquery: 0,
// 		message: "Energy_driver_Config_parameters",
// 	};
// 	const productSpecificData = productTypeDataMap[product_id] || productTypeDataMap["default"];
// 	var { frame, trancact } = await body([data3, data13, data16, data14, ...productSpecificData]);
// 	return { frame, trancact };
// }

// export async function malfunction_recovery(info) {
// 	var data = {
// 		setorquery: 1,
// 		message: "GeyserMalfunctionRecovery",
// 		en_type: info.type, // malfunction clear
// 		recovery: info.value, // noitfy enable
// 	};
// 	var { frame } = await body([data]);
// 	return { frame, data };
// }

// // export const current_devicestatus = async (value) => {
// //   var ackReqSts = 0;
// //   var data = { setorquery: 1, message: "current_devicestatus", status: value };
// //   var { frame } = await body([data], ackReqSts);
// //   return { frame, data };
// // };

// export const app_id_encode = async (req, user, appkey, appid, token, force_remove = 0) => {
// 	// * req is 1 means add , 2 means remove , 3 means replace otherwise 0
// 	// * force_remove means remove device and clear all the appid associated with the ddevice so that it enter paring mode
// 	// * user is 0 means guest user , 1 means signed user also appkey is 0 means nothing , 1 menas app recommand as retrived from storage/server
// 	var ackReqSts = 0;
// 	var data0 = {
// 		setorquery: 1,
// 		message: "appID_status",
// 		token: (req == 1 && appkey == 1) || req == 2 || req == 3 ? token : 0,
// 		app_id: (req == 1 && appkey == 1) || req == 2 || req == 3 ? appid : 0,
// 		action_cmd1: req == 1 ? 0 : req == 2 ? 1 : req == 3 ? 1 : 0,
// 		action_cmd2: req == 1 ? 1 : req == 2 ? 0 : req == 3 ? 1 : 0,
// 		setapp_key: appkey,
// 		user_type: user,
// 		force_remove: force_remove,
// 	};
// 	var { frame, trancact } = await body([data0], ackReqSts);
// 	return { frame, data0, trancact };
// };

// export const appid_status_query = async (app_id) => {
// 	var ackReqSts = 0;
// 	var data = {
// 		setorquery: 0,
// 		message: "appID_status",
// 		app_id: app_id,
// 	};
// 	var { frame, trancact } = await body([data], ackReqSts);
// 	return { frame, data, trancact };
// };

// export const authenticationVerify = async (appid, token, is_admin, serial_no) => {
// 	var ackReqSts = 0;
// 	var time_epoch = Math.round(new Date().getTime() / 1000);
// 	var data = {
// 		setorquery: 1,
// 		message: "connectionAuthentication",
// 		token: token,
// 		app_id: appid,
// 		prime_mode: is_admin ? 1 : 0,
// 		time_epoch: time_epoch,
// 		serial_number: serial_no,
// 	};
// 	var { frame, trancact } = await body([data], ackReqSts);
// 	return { frame, data, trancact };
// };

// // export const setUserConfig = async (data) => {
// //   var ackReqSts = 0;
// //   var data = {
// //     setorquery: 1,
// //     message: "Userconfig",
// //     flow_session_dur: data.flow_session_dur,
// //     max_volume_usg: data.max_volume_usg,
// //     hot_water_after_dur_exd: data.hot_water_after_dur_exd,
// //     on_error_relay_sts: 0,
// //     temp_value: 27,
// //     flow_rate: 25,
// //   };
// //   var { frame } = await body([data], ackReqSts);
// //   return { frame };
// // };

// // export const unPairDevice = async (data, app_id, token) => {
// //   var ackReqSts = 1;
// //   var data = {
// //     setorquery: 1,
// //     message: "unpair_device",
// //     ble: 1,
// //     wifi_sta: data,
// //     wifi: 1,
// //     remove_app_info: 1,
// //     app_id: app_id ? app_id : 0,
// //     token: token,
// //   };
// //   var { frame } = await body([data], ackReqSts);
// //   return { frame, data };
// // };

// //0 means time zone needs to device
// export const time_sync_request = async (
// 	setOrQuery = 1,
// 	timezonedata = {},
// 	setTimeZone = 0
// ) => {
// 	let offset;
// 	if (timezonedata.offset) {
// 		offset = timezonedata.offset;
// 	} else {
// 		offset = -new Date().getTimezoneOffset() * 60;
// 	}

// 	let secs = Math.abs(offset);
// 	let sign = Math.sign(offset);
// 	let zone_flag = 1;

// 	if (sign == -1 || sign == 0) {
// 		zone_flag = 1;
// 	} else {
// 		zone_flag = 0;
// 	}

// 	var time_epoch = Math.round(new Date().getTime() / 1000);
// 	var zone_in_secs = secs;

// 	var data = {
// 		setorquery: setOrQuery,
// 		message: "timeconfig",
// 		curr_time: time_epoch,
// 		time_zone: zone_in_secs,
// 		zone_flag: zone_flag,
// 		day_light_saving: setTimeZone,
// 	};

// 	var { frame } = await body([data]);

// 	return { data, frame };
// };
// export const offline_msg_info_json = async (last_sync_time_req, instantUpdate) => {
// 	var data = {
// 		setorquery: 1,
// 		message: "offline_msg_info",
// 		// read_req_index: 0,
// 		last_sync_time_req: last_sync_time_req,
// 		// mode_select: 1,
// 		instant_Update: instantUpdate,
// 	};
// 	var { frame, trancact } = await body([data]);
// 	return { data, frame, trancact };
// };
// // export const offline_msg_info_json = async index => {
// //   var data = {
// //     setorquery: 1,
// //     message: 'offline_msg_info',
// //     read_req_index: index,
// //   };
// //   var { frame } = await body([data]);
// //   return { data, frame };
// // };

// export const device_info_query = async () => {
// 	var data = {
// 		setorquery: 0,
// 		message: "Deviceinfo",
// 	};
// 	var { frame, trancact } = await body([data], 0);
// 	return { frame, data, trancact };
// };

// export const frimware_Update_Info = async (data) => {
// 	var ackReqSts = 0;
// 	var { frame, trancact } = await body([data], ackReqSts);

// 	return { frame, data, trancact };
// };

// export const binary_Download_Data_Msg = async (data, ack) => {
// 	var ackReqSts = ack;
// 	// var seg_size = bin_data.length;
// 	var data = {
// 		setorquery: 1,
// 		message: "binaryDownloadDataMsg",
// 		segment_num: data.segmentNum,
// 		bin_data: data.binData,
// 		app_id: data.app_id ? data.app_id : 0,
// 		segment_response_request: data.segment_response_request,
// 	};
// 	var { frame, trancact } = await body([data], ackReqSts);
// 	return { frame, data, trancact };
// };

// export const updated_Firmware_Status = async () => {
// 	var data0 = {
// 		setorquery: 0,
// 		message: "updatedFirmwareStatus",
// 	};
// 	var { frame } = await body([data0]);
// 	//  saveConsole(infoLog, "updatedFirmwareStatus", frame, "");
// 	//  saveConsole(infoLog, frame, "farme", "");
// 	return frame;
// };

// export const puk_pin_verification = async (e) => {
// 	// var ackReqSts = 1
// 	var data = {
// 		setorquery: 1,
// 		message: "pukPINverification",
// 		set_or_check: 0,
// 		puk_pin: e,
// 	};
// 	var { frame } = await body([data]);
// 	return { data, frame };
// };
// export const binary_download_data_msg_query = async () => {
// 	var queryData = {
// 		setorquery: 0,
// 		message: "binaryDownloadDataMsg",
// 	};
// 	var { frame } = await body([queryData]);
// 	return { frame, queryData };
// };

// export const connectivity_query = async () => {
// 	var data = {
// 		setorquery: 0,
// 		message: "connectivityPriority",
// 	};
// 	var { frame } = await body([data]);
// 	return { data, frame };
// };

// export const router_query = async () => {
// 	var data = {
// 		setorquery: 0,
// 		message: "deviceSTAProvisioning",
// 	};
// 	var { frame } = await body([data]);
// 	return { data, frame };
// };
// export const admin_provisioning = async (info) => {
// 	var data = {
// 		setorquery: 1,
// 		message: "admin_provisioning",
// 		token: info.token,
// 		app_id: info.app_id ? info.app_id : 0,
// 		setinfo_1: info.set1,
// 		setinfo_2: info.set2,
// 	};
// 	var { frame, trancact } = await body([data]);
// 	return { frame, data, trancact };
// };

// export const setting_puk_pin = async (e) => {
// 	// var ackReqSts = 1
// 	var data = {
// 		setorquery: 1,
// 		message: "pukPINverification",
// 		set_or_check: 1,
// 		puk_pin: e,
// 	};
// 	var { frame } = await body([data]);
// 	return { data, frame };
// };
// export const security_Config = async (data) => {
// 	// var ackReqSts = 1;
// 	var data = {
// 		setorquery: 1,
// 		message: "security_Information",
// 		security_mode: data.security_mode, //1
// 		app_id: data?.app_id ? data?.app_id : 0,
// 		Random_number: data.Random_number,
// 		secret_key: 0,
// 	};
// 	var { frame, trancact } = await body([data]);
// 	return { frame, trancact };
// };

// export const geyzer_analytics_encode = async () => {
// 	var data = {
// 		setorquery: 0,
// 		message: "geyzeranalyticdata",
// 	};
// 	var frame = await body([data]);
// 	return { frame, data };
// };

// export const deviceFactoryReset = async () => {
// 	var ackReqSts = 1;
// 	var data0 = {
// 		setorquery: 1,
// 		message: "factorydefault",
// 		factory_reset_en: 1,
// 	};
// 	var { frame } = await body([data0], ackReqSts);
// 	//  saveConsole(infoLog, "factory default ", frame, "");
// 	//  saveConsole(infoLog, frame, "farme", "");
// 	return { frame };
// };

// export const wifi_config_encode = async (
// 	macadd,
// 	ssid,
// 	password,
// 	change_cmd,
// 	app_id,
// 	imm_flag = 1
// ) => {
// 	/* if change_cmd is 0 means add new router,1 means delete router,2 means change ssid/password*/
// 	var force_Remove_Flag = change_cmd == 1 ? 1 : 0;
// 	var ackReqSts = 0;
// 	var data = {
// 		setorquery: 1,
// 		message: "Wificonfig",
// 		router_config_cmd: change_cmd,
// 		imm_con_flag: imm_flag,
// 		// router_index: 0,
// 		app_id: app_id,
// 		force_remove_flag: force_Remove_Flag,
// 		router_macid: macadd,
// 		wifi_ssid: ssid,
// 		wifi_password: password,
// 	};
// 	var { frame } = await body([data], ackReqSts);
// 	return { frame };
// };

// export const APSTA_WIFI_CONFIG_ENCODE = async (
// 	macadd,
// 	ssid,
// 	password,
// 	change_cmd,
// 	app_id,
// 	imm_flag = 1
// ) => {
// 	/* if change_cmd is 0 means add new router,1 means delete router,2 means change ssid/password*/
// 	var force_Remove_Flag = change_cmd == 1 ? 1 : 0;
// 	var ackReqSts = 0;
// 	var data1 = {
// 		setorquery: 1,
// 		message: "Wificonfig",
// 		router_config_cmd: change_cmd,
// 		imm_con_flag: imm_flag,
// 		// router_index: 0,
// 		app_id: app_id,
// 		force_remove_flag: force_Remove_Flag,
// 		router_macid: macadd,
// 		wifi_ssid: ssid,
// 		wifi_password: password,
// 	};
// 	var data2 = {
// 		setorquery: 1,
// 		message: "serverProvisioning",
// 		server_mode: 1,
// 		server_addr: APP_CONFIG.SERVER_PROVISIONING,
// 		server_info_type: 4,
// 		prime_mode: 1,
// 	};
// 	var { frame } = await body([data1, data2], ackReqSts);
// 	return { frame };
// };

// export const APSTA_mdns_provisioning = async (
// 	action_cmd,
// 	serial_no,
// 	wifi_ap_mode,
// 	wifi_AP_STA_mode
// ) => {
// 	saveConsole("add reomve APSTA_mdns_provisioning msg id 3", action_cmd);
// 	/* in data2 other parameters are not in use including device itself,
//   so we ignore that it will enocded as zero in the config */
// 	/ if action_cmd is true add router otherwise remove router /;
// 	var data0 = {
// 		setorquery: 1,
// 		message: "serverProvisioning",
// 		server_mode: 1,
// 		server_addr: APP_CONFIG.SERVER_PROVISIONING,
// 		server_info_type: 4,
// 		prime_mode: 1,
// 	};
// 	// var data1 = {
// 	//   setorquery: 1,
// 	//   message: "Mdns",
// 	//   mdns: serial_no,
// 	// };
// 	// var data2 = {
// 	//   setorquery: 1,
// 	//   message: "connectivityPriority",
// 	//   wifi_ap_mode: wifi_ap_mode,
// 	//   wifi_sta_mode: 0,
// 	//   wifi_AP_STA_mode: wifi_AP_STA_mode,
// 	//   ble: 1,
// 	// };
// 	var datas = [data0];
// 	var { frame } = await body(datas);
// 	return { frame };
// };

// export const wifi_ota_check = async (wifi_ota_check_data) => {
// 	var ackReqSts = 0;
// 	var data = {
// 		setorquery: 1,
// 		message: "wifiOTA_Check",
// 		ota_init: wifi_ota_check_data.ota_init,
// 		rcv_app_id: wifi_ota_check_data.app_id,
// 	};
// 	var { frame } = await body([data], ackReqSts);
// 	return { frame };
// };

// export const wifi_ota_init = async (msgData) => {
// 	var ackReqSts = 0;
// 	var data = {
// 		setorquery: 1,
// 		message: "wifiOTA_Init",
// 		app_id: msgData.app_id,
// 		ota_init: msgData.ota_init,
// 	};
// 	var { frame } = await body([data], ackReqSts);
// 	return { frame };
// };

// // export const periodic_voltage_current_power = async () => {
// //   var data0 = {
// //     setorquery: 1,
// //     message: "Periodicstatusparameter",
// //     periodic_time_sec: 5,
// //     notify_on_change_only: 1,
// //     threshold_temp_value: 1,
// //     threshold_flowrate_value: 100,
// //   };

// //   var data1 = {
// //     setorquery: 1,
// //     message: "socketPeriodicStatusParameter",
// //     periodic_time_sec: 5,
// //     notify_on_change_only: 1,
// //     server_notify_enable: 0,
// //     threshold_curr_value: 200,
// //     threshold_vol_value: 1,
// //     threshold_power_value: 10,
// //   };

// //   var datas = [data0, data1];
// //   var { frame, trancact } = await body(datas, 1);

// //   return { frame, trancact, datas };
// // };

// export const auto_OnOff_Temperature = async (msg_Data) => {
// 	var data = {
// 		message: "user_control_parameter",
// 		setorquery: 1,
// 		parameterID: 1,
// 		auto_onoff_enable: msg_Data.auto_onoff_enable,
// 		sch_ovr_auto_onoff: 0, //changes mades for frames
// 		high_temp_thrs: msg_Data.high_temp_thrs, //changes mades for frames
// 		low_temp_thrs: msg_Data.low_temp_thrs, //changes mades for frames
// 	};
// 	var datas = [data];
// 	var { frame, trancact } = await body([data], 0);
// 	return { frame, trancact, datas };
// };

// export const ir_command_control = async (msg_Data) => {
// 	var data = {
// 		message: "user_control_parameter",
// 		setorquery: 1,
// 		parameterID: 6,
// 		ir_command: msg_Data.ir_command,
// 	};
// 	var datas = [data];
// 	var { frame, trancact } = await body([data], 0);
// 	return { frame, trancact, datas };
// };

// export const let_quiet_mode = async (msg_Data) => {
// 	var data = {
// 		message: "user_control_parameter",
// 		setorquery: 1,
// 		parameterID: 4,
// 		dev_led_quiet_mode: msg_Data.dev_led_quiet_mode,
// 	};
// 	var datas = [data];
// 	var { frame, trancact } = await body([data], 0);
// 	return { frame, trancact, datas };
// };

// export const lock_mode = async (msg_Data) => {
// 	var data = {
// 		message: "lock_mode",
// 		setorquery: 1,
// 		manual_lock: msg_Data.manual_lock,
// 	};
// 	var datas = [data];
// 	var { frame, trancact } = await body([data], 0);
// 	return { frame, trancact, datas };
// };

// export const server_Intial_Querydata = async (serial_no, product_id) => {
// 	// const panelInfo = store.getState().deviceDetails_state?.panel_info?.[serial_no];
// 	// const node_type = panelInfo?.node_type ?? 0;

// 	// const energy_ic = node_type === 4 || node_type === "4" ? 12 : 1;

// 	let data0 = {
// 		setorquery: 0,
// 		message: "factorydefault",
// 	};

// 	// var data6 = {
// 	// 	message: "user_control_parameter",
// 	// 	setorquery: 0,
// 	// 	auto_ON_OFF: 1,
// 	// 	geyserConfig: 0,
// 	// 	appliance_curr_config: 0,
// 	// 	power_let_quiet_mode: 4,
// 	// };

// 	// var data11 = {
// 	// 	setorquery: 0,
// 	// 	message: "periodic_status_parameter",
// 	// 	energy_ic: energy_ic,
// 	// 	Temperature_sensor: 2,
// 	// 	Flow_sensor: 0,
// 	// };

// 	let data13 = {
// 		setorquery: 0,
// 		message: "energy_saving_feature",
// 	};
// 	let data12 = {
// 		setorquery: 0,
// 		message: "Energy_driver_Config_parameters",
// 	};
// 	var data3 = {
// 		setorquery: 1,
// 		message: "offline_msg_info",
// 		last_sync_time_req: await last_sync_timeStamp_cal(serial_no),
// 		instant_Update: 0,
// 	};
// 	let data15 = {
// 		setorquery: 0,
// 		message: "decode_ip_address",
// 	};
// 	let data16 = {
// 		setorquery: 0,
// 		message: "panel_details",
// 	};
// 	// need to discuss for functionJson file
// 	const productSpecificData = productTypeDataMap[product_id] || productTypeDataMap["default"];
// 	var datas = [data0, data12, data13, data3, data15, data16, ...productSpecificData];

// 	var { frame, trancact } = await body(datas, 1);

// 	return { frame, trancact, datas };
// };

// // export const server_Intial_Querydata = async (serial_no) => {
// // 	let data0 = {
// // 		setorquery: 0,
// // 		message: "factorydefault",
// // 	};

// // 	var data6 = {
// // 		message: "user_control_parameter",
// // 		setorquery: 0,
// // 		auto_ON_OFF: 1,
// // 		geyserConfig: 0,
// // 		appliance_curr_config: 0,
// // 		power_let_quiet_mode: 4,
// // 	};
// // 	var data11 = {
// // 		setorquery: 0,
// // 		message: "periodic_status_parameter",
// // 		energy_ic: 1,
// // 		Temperature_sensor: 2,
// // 		Flow_sensor: 0,
// // 	};
// // 	let data13 = {
// // 		setorquery: 0,
// // 		message: "energy_saving_feature",
// // 	};
// // 	let data12 = {
// // 		setorquery: 0,
// // 		message: "Energy_driver_Config_parameters",
// // 	};
// // 	var data3 = {
// // 		setorquery: 1,
// // 		message: "offline_msg_info",
// // 		last_sync_time_req: await last_sync_timeStamp_cal(serial_no),
// // 		instant_Update: 0,
// // 	};
// // 	let data15 = {
// // 		setorquery: 0,
// // 		message: "decode_ip_address",
// // 	};

// // 	const productSpecificData = productTypeDataMap[PRODUCT_TYPE] || productTypeDataMap["default"];
// // 	var datas = [data0, data6, data11, data12, data13, data3, data15, ...productSpecificData];
// // 	var { frame, trancact } = await body(datas, 1);

// // 	return { frame, trancact, datas };
// // };

// export const panel_energy_id = async (energy_id, msgData) => {
// 	var ackReqSts = 0;
// 	const dataList = energy_id.map((id) => ({
// 		setorquery: 1,
// 		message: "Energy_driver_Config_parameters",
// 		low_volt_thrs: msgData.low_volt_thrs,
// 		high_volt_thrsh: msgData.high_volt_thrsh,
// 		enable_low_volt: msgData.enable_low_volt, //0 - disable, 1 - enable
// 		enable_high_volt: msgData.enable_high_volt, //0 - disable, 1 - enable
// 		energy_id: id ?? 0,
// 	}));

// 	var { frame, trancact } = await body(Object.values(dataList), 1);
// 	//  var { frame, trancact } = await body([data], ackReqSts);
// 	return { frame, trancact };
// };

// export async function thermoStatSettings(data) {
// 	// let ackReqSts = 1;
// 	let data0 = {
// 		setorquery: 1,
// 		fan_speed: data.fan_speed,
// 		hvac_mode: data.hvac_mode,
// 		room_temp_setpoint: data.room_temp_setpoint,
// 		low_temp_setpoint: data.low_temp_setpoint,
// 		cooling_valve: data.cooling_valve,
// 		eco_mode: data.eco_mode,
// 		sleep_mode: data.sleep_mode,
// 		low_temp_protect: data.low_temp_protect,
// 		fan_onoff_control: data.fan_onoff_control,
// 		auto_fan: data.auto_fan,
// 		display_temp_sel: data.display_temp_sel,
// 		button_lock: data.button_lock,
// 		paramId: data.paramId,

// 		message: "thermostat_settings",
// 	};
// 	let { frame } = await body([data0]);
// 	//  saveConsole(infoLog, "factory default ", frame, "");
// 	return frame;
// }
// export async function panelSetMsg(data) {
// 	// let ackReqSts = 1;
// 	let data0 = {
// 		setorquery: 1,
// 		mode_selection: data,
// 		message: "panel_details",
// 	};
// 	let { frame } = await body([data0]);
// 	//  saveConsole(infoLog, "factory default ", frame, "");
// 	return frame;
// }
// export const panel_info_query = async () => {
// 	let data = {
// 		setorquery: 0,
// 		message: "panel_details",
// 	};
// 	var datas = [data];
// 	var { frame, trancact } = await body(datas, 1);
// 	return { frame, trancact, datas };
// };
// export const Energy_driver_Config_Data = async (msgData) => {
// 	var ackReqSts = 0;
// 	var data = {
// 		setorquery: 1,
// 		message: "Energy_driver_Config_parameters",
// 		low_volt_thrs: msgData.low_volt_thrs,
// 		high_volt_thrsh: msgData.high_volt_thrsh,
// 		enable_low_volt: msgData.enable_low_volt, //0- disable 1-enable
// 		enable_high_volt: msgData.enable_high_volt, //0- disable 1-enable
// 		energy_id: msgData.energy_id ?? 0,
// 	};
// 	var { frame, trancact } = await body([data], ackReqSts);
// 	return { frame, trancact, data };
// };

// // export const device_name_set = async (dev_name, heater_capacity) => {
// //   var data = {
// //     setorquery: 1,
// //     message: "Deviceinfo",
// //     name: dev_name ? dev_name : "",
// //   };
// //   var { frame } = await body([data]);
// //   return { data, frame };
// // };

// export const test_Message = async (pak_num) => {
// 	var data = {
// 		setorquery: 1,
// 		message: "Test_msg_Encode",
// 		msg_len: 0,
// 		msg_type: 5,
// 		num_pkt_req: pak_num,
// 	};
// 	var { frame } = await body([data]);
// 	return { data, frame };
// };

// export const server_cert_file_encode = async (msgData, ackReqSts) => {
// 	var { frame } = await body([msgData], ackReqSts);
// 	return { frame };
// };

// export const socketPingMessage = async () => {
// 	var data = {
// 		setorquery: 1,
// 		message: "Test_msg_Encode",
// 		msg_len: 0,
// 		msg_type: 0,
// 		num_pkt_req: 0,
// 	};
// 	var { frame } = await body([data]);
// 	return { data, frame };
// };

// export async function samzerDeviceConfig(msg_Data, dev_name) {
// 	var data0 = {
// 		setorquery: 1,
// 		parameterID: 2,
// 		message: "user_control_parameter",
// 		htr_strge_cap: msg_Data?.heaterCapacity,
// 	};
// 	//  var data1 = {
// 	//   parameterID: 1,
// 	//   setorquery: 1,
// 	//   message: "user_control_parameter",
// 	//   auto_onoff_enable: msg_Data?.toggle,
// 	//   sch_ovr_auto_onoff: 0,
// 	//   high_temp_thrs: 0,
// 	//   low_temp_thrs: 0,
// 	//  };

// 	var data2 = {
// 		message: "user_control_parameter",
// 		setorquery: 1,
// 		parameterID: 4,
// 		dev_led_quiet_mode: msg_Data.dev_led_quiet_mode,
// 	};
// 	var datas = [data0, data2];
// 	var { frame, trancact } = await body(datas, 1);

// 	return { frame, trancact, datas };
// }
// export const heaterCapacityUpdate = async (capacity) => {
// 	var data = {
// 		setorquery: 1,
// 		parameterID: 2,
// 		message: "user_control_parameter",
// 		htr_strge_cap: capacity,
// 	};
// 	var { frame } = await body([data]);
// 	return { data, frame };
// };
// export const hot_water_beyond_limitation_func = async (msg_Data) => {
// 	var data = {
// 		message: "user_control_parameter",
// 		parameterID: 1,
// 		setorquery: msg_Data.setorquery,
// 		auto_onoff_enable: msg_Data.hot_water_beyond_limitation,
// 		sch_ovr_auto_onoff: 0,
// 		high_temp_thrs: 0,
// 		low_temp_thrs: 0,
// 	};
// 	var datas = [data];
// 	var { frame, trancact } = await body([data], data.ackReqSts);
// 	return { frame, trancact, datas };
// };

// export const smampmax_device_config = async (msg_Data) => {
// 	var data0 = {
// 		message: "user_control_parameter",
// 		setorquery: 1,
// 		parameterID: 4,
// 		dev_led_quiet_mode: msg_Data.dev_led_quiet_mode,
// 	};
// 	var datas = [data0];
// 	var { frame, trancact } = await body(datas, 1);

// 	return { frame, trancact, datas };
// };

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
// export const Energy_Configuration_Feature = async (data) => {
// 	var data = {
// 		setorquery: 1,
// 		message: "energy_saving_feature",
// 		energy_config_mode: data.energy_config_mode,
// 		initial_dur: data.initial_dur,
// 		rly_off_dur: data.rly_off_dur,
// 		rly_on_dur: data.rly_on_dur,
// 		low_tmp: data.low_tmp,
// 		high_tmp: data.high_tmp,
// 	};
// 	var { frame } = await body([data]);
// 	return { data, frame };
// };

// /**
//  * set_current_device_status
//  * @param {*} data
//  * @returns
//  */
// export const set_current_device_status = async (data) => {
// 	let param = {
// 		setorquery: 1,
// 		message: "current_devicestatus",
// 		parameterID: data.parameterID,
// 		app_id: data.app_id,
// 		notify_reset: data.notify_reset,
// 	};
// 	var { frame, trancact } = await body([param]);
// 	return { param, frame, trancact };
// };

// export const setDimmerLevel = async (data) => {
// 	let param = {
// 		setorquery: 1,
// 		message: "dimmer_fan_control_feature",
// 		rly_id: data?.rly_id,
// 		current_level: data?.current_level,
// 		app_id: data?.app_id,
// 		percent_type: data?.percent_type,
// 	};
// 	var { frame, trancact } = await body([param]);
// 	return { frame, trancact };
// };

// export const setUserMobileNumber = async (data) => {
// 	let param = {
// 		setorquery: 1,
// 		message: "three_phase_user_number_config",
// 		user_index: data?.user_index,
// 		country_code: data?.country_code,
// 		mobile_no: data.mobile_no,
// 		permission: data?.permission,
// 		app_id: data?.app_id,
// 	};
// 	var { frame, trancact } = await body([param]);
// 	return { frame, trancact };
// };

// export const deviceSimNoVerify = async (data) => {
// 	let param = {
// 		setorquery: 1,
// 		message: "three_phase_device_sim_config",
// 		country_code: data?.country_code,
// 		mobile_number: data?.mobile_number,
// 		app_id: data?.app_id,
// 	};

// 	var { frame, trancact } = await body([param]);
// 	console.log("deviceSimNoVerify", param, frame);
// 	return { frame, trancact };
// };
