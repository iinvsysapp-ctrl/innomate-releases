// import EventEmitter from "react-native-eventemitter";
// import {
// 	analytics,
// 	analytics_offline_session_sync,
// 	Device_power_on,
// 	offline_index_sync_wait,
// 	TimeSyncStatus,
// } from "../commonFunctions/Listeners";
// import {
// 	authCallBack,
// 	admin_config_update,
// 	appIdResponce,
// 	remove_appId,
// 	appID_full,
// 	communicationStatusUpdate,
// 	sendTestMessage,
// 	updateDeviceIPFromDevice,
// } from "../commonFunctions/CallBack";
// // import { deviceLogStorage } from "../applicationLog/console";
// import { messageFlowControlUpdate } from "../Pairing_Communication_Module/messageSender/messageFlowControl";
// import {
// 	updated_firm_status_handler,
// 	frim_Update_Info_Handler,
// 	Bin_Download_Msg_Handler,
// 	updateDeviceVersionOnConnectivity,
// 	wifi_ota_check_handler,
// 	wifi_ota_init_handler,
// } from "../OTA/binFileDownload";
// import {
// 	deviceSettingsUpdate,
// 	dimerControlUpdateFromDevice,
// 	saveConsole,
// 	appEventEmitter,
// 	createNotify,
// 	Schedule_update_from_device,
// 	setRouterConnectionStatus,
// } from "@packages/shared";
// import { CONSOLE_MODE, LOG_TYPE, MODULE_NUMBER } from "../commonConfiguration/commonConstants";
// import { device_info_update } from "../AI_Analytics/Compute_analytics";
// import {
// 	App_ID_Full_Status_Check1,
// 	device_parameter_update1,
// 	dimmerControlSetResponse,
// 	dynamic_cert_sts_handler1,
// 	energy_drive_config_update1,
// 	instantonoffstatusFunc2,
// 	PanelInfoUpdate,
// } from "../Utility_Layer/home_helper";
// import {
// 	Energy_Saving_Update_Func1,
// 	panelSettingsUpdate,
// 	user_control_params_update2,
// } from "@packages/shared/src/device_settings/src/helper/devicesettingsHelper";

// const infoLog = "[info] ";
// const errorLog = "[err ] ";
// const JSFile = "MessageDistributer.js ";
// // var nextSegment = null;
// // let time_sync_req = {};

// export const messageDistributer = async (payload, serialNO, interFace) => {
// 	if (payload) {
// 		for (var i = 0; i < payload.length; i++) {
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[0],
// 				MODULE_NUMBER[2] + "1",
// 				`RECV Serial_No: ${serialNO} Msg_Id: ${payload[i]?.id} Trans_Id: ${
// 					payload[i]?.transactionbit
// 				} InterFace: ${interFace} SetOrQuery: ${payload[i]?.set_query} Data: ${JSON.stringify(
// 					payload[i]?.data,
// 				)}`,
// 			);
// 			payload[i].interFace = interFace;
// 			switch (payload[i].id) {
// 				case 6:
// 					//need to discuss with BALA
// 					payload[i].serial_no = serialNO;
// 					//  communicationStatusUpdate(payload[i]);
// 					break;
// 				case 8:
// 					payload[i].serial_no = serialNO;
// 					break;
// 				case 11:
// 					// device version update on connectivity
// 					let fctoryDetailsData = {};
// 					fctoryDetailsData.serial_no = serialNO;
// 					// fctoryDetailsData.wifi_addr = payload[i].data.wifi_addr;
// 					fctoryDetailsData.blu_addr = payload[i].data.blu_addr;
// 					fctoryDetailsData.hardware_vrs = payload[i].data.hw_vrs;
// 					fctoryDetailsData.cur_firm_vrs = payload[i].data.cur_firm_vrs;
// 					fctoryDetailsData.hardware_type = payload[i].data.hardware_type;
// 					fctoryDetailsData.srv_typ = payload[i]?.data?.srv_typ;
// 					fctoryDetailsData.srv_vrs = payload[i]?.data?.srv_vrs;
// 					fctoryDetailsData.cert_vrs = payload[i]?.data?.cert_vrs;
// 					fctoryDetailsData.build_number = payload[i]?.data?.build_number;
// 					updateDeviceVersionOnConnectivity(fctoryDetailsData);
// 					break;
// 				case 12:
// 					payload[i].serial_no = serialNO;
// 					// device_info_update(payload[i]);
// 					break;
// 				case 13:
// 					payload[i].data.transactionBit = payload[i].transactionbit;
// 					payload[i].data.serial_no = serialNO;
// 					if (payload[i].set_query) {
// 						"add_status" in payload[i].data || "replace_status" in payload[i].data
// 							? appIdResponce(payload[i].data, serialNO)
// 							: "remove_status" in payload[i].data
// 							? remove_appId(payload[i].data, serialNO)
// 							: "full_status" in payload[i].data
// 							? appID_full(payload[i].data, serialNO)
// 							: null;
// 					} else {
// 						App_ID_Full_Status_Check1(payload[i].data);
// 						// EventEmitter.emit("App_ID_Full_Check", payload[i].data);
// 					}
// 					break;
// 				case 14:
// 					if (payload[i]?.set_query != 1) {
// 						let RouterDetailsData = {};
// 						RouterDetailsData.msg_id = payload[i].id;
// 						RouterDetailsData.serial_no = serialNO;
// 						RouterDetailsData.app_id = payload[i]?.data?.app_id;
// 						RouterDetailsData.ssid = payload[i]?.data?.ssid;
// 						RouterDetailsData.previousSSID = payload[i]?.data?.new_ssid;
// 						RouterDetailsData.router_index = payload[i]?.data?.router_index;
// 						RouterDetailsData.dev_rtr_prov_sts = payload[i]?.data?.dev_rtr_prov_sts;
// 						RouterDetailsData.app_id_rtr_prov_sts = payload[i]?.data?.app_id_rtr_prov_sts;
// 						RouterDetailsData.force_remove_flag = payload[i]?.data?.force_remove_flag;
// 						RouterDetailsData.router_conn_success = payload[i]?.data?.router_conn_success;
// 						RouterDetailsData.router_signal_strength = payload[i]?.data?.router_signal_strength;
// 						RouterDetailsData.wifi_config_time = payload[i]?.data?.wifi_config_time;
// 						RouterDetailsData.connect_state = payload[i]?.data?.connect_state;
// 						RouterDetailsData.msg_stquery = payload[i]?.set_query;
// 						setRouterConnectionStatus(RouterDetailsData);
// 						EventEmitter.emit("Device_Params", RouterDetailsData);
// 						communicationStatusUpdate(RouterDetailsData);
// 						saveConsole(
// 							"Verifying the router connection status received from the device",
// 							RouterDetailsData,
// 							"",
// 							"",
// 						);
// 						if (RouterDetailsData.router_conn_success == 0) {
// 							EventEmitter.emit("routerDetailsUpdate", RouterDetailsData);
// 						}
// 					}

// 					break;
// 				case 15:
// 					// deviceLogStorage(payload[i].data.msg_log_buf);

// 					break;
// 				case 16:
// 					var datas = payload[i].data;
// 					datas.serial_no = serialNO;
// 					// EventEmitter.emit("DevicePowerOn", datas);
// 					Device_power_on(datas);
// 					break;
// 				case 17:
// 					if (payload[i].data.setorQuery == 0) {
// 						var datas = {};
// 						datas.server_time = payload[i].data.server_time;
// 						datas.time_zone = payload[i].data.time_zone;
// 						datas.zone_flag = payload[i].data.zone_flag;
// 						datas.timezone_available = payload[i].data.timezone_available;
// 						datas.day_light_saving = payload[i].data.day_light_saving;
// 						datas.serial_no = serialNO;
// 						TimeSyncStatus(datas);
// 					} else {
// 						saveConsole(
// 							"Timesync set response from the server ",
// 							payload[i].data.time_set_response,
// 							"",
// 							"",
// 						);
// 					}
// 					break;
// 				case 18:
// 					var datas = {};
// 					datas.response_sts = payload[i].data.response_sts; // device ready state
// 					datas.relay_status = payload[i].data.rls_sts; // device relay state
// 					datas.serial_no = serialNO;
// 					datas.rly_id = payload[i].data.relay_id;
// 					datas.msg_id = 18;
// 					instantonoffstatusFunc2(datas);
// 					break;
// 				case 19:
// 					var datas = {};
// 					datas.schedule = payload[i].data;
// 					datas.setorquery = payload[i].set_query;
// 					datas.serial_no = serialNO;
// 					if (datas.setorquery == 1) {
// 						appEventEmitter.emit("Schedule_data_setup", datas);
// 					} else {
// 						await Schedule_update_from_device(datas);
// 					}
// 					// appEventEmitter.emit("Schedule_data_setup", datas);
// 					break;
// 				case 22:
// 					var datas = {};
// 					datas.manual_lock = payload[i].data.manual_lock;
// 					datas.serial_no = serialNO;
// 					energy_drive_config_update1(datas);
// 					// EventEmitter.emit("energy_drive_config", datas);
// 					break;
// 				case 24:
// 					var geyserSession = {};
// 					geyserSession.data = payload[i].data;
// 					geyserSession.msg_id = payload[i].id;
// 					geyserSession.serial_no = serialNO;
// 					// analytics_offline_session_sync(geyserSession);
// 					break;
// 				case 25:
// 					if (payload[i].set_query) {
// 						var data = {};
// 						data.device_recover_state = payload[i].data?.device_recover_state;
// 						data.serial_no = serialNO;
// 						// EventEmitter.emit("Malfunction_recovery_state", data);
// 					} else {
// 						var device_parameter = {};
// 						device_parameter.malfun_notify_recovery = payload[i].data?.Electrical_malfunc_notify_en;
// 						device_parameter.serial_no = serialNO;
// 					}
// 					break;
// 				case 26:
// 					offline_index_sync_wait(payload[i]);
// 					break;

// 				case 31:
// 					var usageSession = {};
// 					usageSession.data = payload[i].data;
// 					usageSession.msg_id = payload[i].id;
// 					usageSession.serial_no = serialNO;
// 					analytics_offline_session_sync(usageSession);
// 					break;
// 				case 32:
// 					analytics(payload[i]);
// 					break;
// 				case 33:
// 					let frimUpdateInfo = {};
// 					frimUpdateInfo.Status = payload[i]?.data?.update_sts;
// 					frimUpdateInfo.msg_id = payload[i].id;
// 					frimUpdateInfo.serial_no = serialNO;
// 					frimUpdateInfo.app_id = payload[i]?.data?.app_id;
// 					frimUpdateInfo.ota_app_id = payload[i]?.data?.ota_app_id;
// 					frimUpdateInfo.transactionId = payload[i].transactionbit;
// 					frim_Update_Info_Handler(frimUpdateInfo);
// 					break;
// 				case 34:
// 					let serverCertResp = {};
// 					serverCertResp.err_type = payload[i]?.data?.err_type;
// 					serverCertResp.srv_certi_sts = payload[i]?.data?.srv_certi_sts;
// 					serverCertResp.err_code = payload[i]?.data?.err_code;
// 					serverCertResp.write_sts = payload[i]?.data?.write_sts;
// 					serverCertResp.resp_sts = payload[i]?.data?.resp_sts;
// 					serverCertResp.denied_time = payload[i]?.data?.denied_time;
// 					serverCertResp.cert_type = payload[i]?.data?.cert_type;
// 					serverCertResp.app_id = payload[i]?.data?.app_id;
// 					serverCertResp.is_set_res = payload[i]?.data?.is_set_res;
// 					serverCertResp.msg_id = payload[i].id;
// 					serverCertResp.serial_no = serialNO;
// 					dynamic_cert_sts_handler1(serverCertResp);
// 					break;
// 				case 35:
// 					payload[i].data.transactionBit = payload[i].transactionbit;
// 					var datas = payload[i].data;
// 					datas.serial_no = serialNO;
// 					datas.interFace = interFace;

// 					authCallBack(datas, serialNO);
// 					payload[i].data.serial_no = serialNO;
// 					payload[i].data.prime_mode_enable ? admin_config_update(payload[i].data, serialNO) : null;
// 					break;
// 				case 36:
// 					payload[i].data.serial_no = serialNO;
// 					admin_config_update(payload[i].data, serialNO);
// 					break;
// 				case 37:
// 					let bin_Data_Download_Info = {};
// 					bin_Data_Download_Info.next_seg_num_req = payload[i].data?.next_seg_num_req;
// 					bin_Data_Download_Info.curr_seg_num = payload[i].data?.curr_seg_num;
// 					bin_Data_Download_Info.upd_firm_sts = payload[i].data?.upd_firm_sts;
// 					bin_Data_Download_Info.app_id = payload[i]?.data?.app_id;
// 					bin_Data_Download_Info.msg_id = payload[i].id;
// 					bin_Data_Download_Info.serial_no = serialNO;
// 					bin_Data_Download_Info.transactionBit = payload[i].transactionbit;
// 					Bin_Download_Msg_Handler(bin_Data_Download_Info);
// 					break;
// 				case 38:
// 					let updateFrimStatus = {};
// 					updateFrimStatus.status = payload[i].data.upd_firm_sts;
// 					updateFrimStatus.app_id = payload[i]?.data?.app_id;
// 					updateFrimStatus.msg_id = payload[i].id;
// 					updateFrimStatus.serial_no = serialNO;
// 					updateFrimStatus.cur_firm_vrs = payload[i]?.data?.cur_firm_vrs;
// 					updateFrimStatus.build_number = payload[i]?.data?.build_number;
// 					updated_firm_status_handler(updateFrimStatus);
// 					break;

// 				case 40:
// 					var datas = {};
// 					datas.flow_ctrl_ste = payload[i].data.flow_ctrl_ste;
// 					datas.alwd_msg_per_sec = payload[i].data.alwd_msg_per_sec;
// 					datas.wait_time = payload[i].data.wait_time;
// 					datas.next_possible_resume_min_time = payload[i].data.next_possible_resume_min_time;
// 					datas.reason = payload[i].data.reason;

// 					messageFlowControlUpdate(datas);
// 					break;
// 				case 42:
// 					sendTestMessage(payload[i].data, serialNO);
// 					break;
// 				case 43:
// 					let wifiOTA_CheckInfo = {};
// 					wifiOTA_CheckInfo.Status = payload[i]?.data?.ota_init_sts;
// 					wifiOTA_CheckInfo.skt_open_dur = payload[i]?.data?.skt_open_dur;
// 					wifiOTA_CheckInfo.msg_id = payload[i].id;
// 					wifiOTA_CheckInfo.serial_no = serialNO;
// 					wifi_ota_check_handler(wifiOTA_CheckInfo);
// 					break;
// 				case 44:
// 					let wifiOTA_InitInfo = {};
// 					wifiOTA_InitInfo.Status = payload[i]?.data?.ota_init_sts;
// 					wifiOTA_InitInfo.msg_id = payload[i].id;
// 					wifiOTA_InitInfo.serial_no = serialNO;
// 					wifiOTA_InitInfo.app_id = payload[i]?.data?.app_id;
// 					wifi_ota_init_handler(wifiOTA_InitInfo);
// 					break;

// 				case 46:
// 					//console.error("FDsafasf", JSON.stringify(payload[i].data?.parameter_ID));
// 					if (
// 						payload[i].data?.parameter_ID == 1 ||
// 						payload[i].data?.parameter_ID == 6 ||
// 						payload[i].data?.parameter_ID == 8
// 					) {
// 						var relay_state = {
// 							serial_no: serialNO,
// 							relay_status: payload[i].data.relay_sts,
// 							state: payload[i].data.state,
// 							app_id: payload[i].data.app_id,
// 							query_notify: payload[i].data.query_notify,
// 							rly_id: payload[i]?.data?.rly_id ?? 0,
// 						};

// 						// EventEmitter.emit("instantonoffstatus", relay_state);
// 						instantonoffstatusFunc2(relay_state);
// 					}

// 					var notification_state = payload[i].data;
// 					notification_state.serial_no = serialNO;
// 					if (!payload[i].data?.relay_sts && payload[i].data?.malfunction_error) {
// 						notification_state.device_malfunc_err = true;
// 					}
// 					createNotify(notification_state);
// 					break;

// 				case 47:
// 					var configJSON = {
// 						serial_no: serialNO,
// 						data: payload[i]?.data,
// 					};
// 					EventEmitter.emit("periodic_data_update", configJSON);

// 					break;
// 				case 48:
// 					var configJSON = {
// 						serial_no: serialNO,
// 						data: payload[i]?.data,
// 					};
// 					// EventEmitter.emit("user_control_params_update", configJSON);
// 					user_control_params_update2(configJSON);
// 					break;
// 				case 68:
// 					updateDeviceIPFromDevice(payload[i], serialNO);
// 					break;
// 				case 69:
// 					payload[i].data.transactionBit = payload[i].transactionbit;
// 					var datas = payload[i].data;
// 					datas.serial_no = serialNO;
// 					// EventEmitter.emit("energy_saving_update", datas);
// 					Energy_Saving_Update_Func1(datas);
// 					break;
// 				case 61:
// 					var energy_drive = {};
// 					energy_drive.low_volt_thrs = payload[i].data?.low_volt_thrs;
// 					energy_drive.high_volt_thrsh = payload[i].data?.high_volt_thrsh;
// 					energy_drive.enable_low_volt = payload[i].data?.enable_low_volt;
// 					energy_drive.enable_high_volt = payload[i].data?.enable_high_volt;
// 					energy_drive.enrg_id = payload[i].data?.enrg_id;
// 					energy_drive.serial_no = serialNO;
// 					energy_drive.transactionBit = payload[i].transactionbit;
// 					// EventEmitter.emit("energy_drive_config", energy_drive);
// 					// energy_drive_config_update1(energy_drive);
// 					panelSettingsUpdate(energy_drive);
// 					break;
// 				case 72:
// 					let panel_info = {
// 						serialNo: payload[i].serialNo,
// 						src1: payload[i].data.src_rly,
// 						src2: payload[i].data.inv_rly,
// 						node_type: payload[i].data.node_type,
// 						no_inv_pwr_src_support: payload[i]?.data?.no_inv_pwr_src_support,
// 						no_pwr_src_support: payload[i]?.data?.no_pwr_src_support,
// 						rly_dmr_fan_spt: payload[i]?.data?.rly_dmr_fan_spt,
// 						...payload[i]?.data,
// 					};

// 					await PanelInfoUpdate(panel_info);
// 					break;
// 				case 80:
// 					var datas = {};
// 					if (payload[i].set_query == 0) {
// 						datas.serial_no = serialNO;
// 						datas.rly_id = payload[i].data.rly_id;
// 						datas.current_level = payload[i].data?.current_level;
// 						datas.app_id = payload[i].data?.app_id;
// 						dimerControlUpdateFromDevice(datas);
// 					} else {
// 						datas.serial_no = serialNO;
// 						datas.rly_id = payload[i].data.rly_id;
// 						datas.setorQuery = payload[i].set_query;
// 						datas.response_sts = payload[i].data.response_sts;
// 					}
// 					break;

// 				case 81:
// 					var datas = {};

// 					if (payload[i].set_query == 0) {
// 						datas.serial_no = serialNO;
// 						datas.user_index = payload[i].data.user_index;
// 						datas.mobile_no_1 = payload[i].data.mobile_no_1;
// 						datas.mobile_no_2 = payload[i].data.mobile_no_2;
// 						datas.mobile_no_3 = payload[i].data.mobile_no_3;
// 						datas.mobile_no_4 = payload[i].data.mobile_no_4;
// 						datas.mobile_no_5 = payload[i].data.mobile_no_5;
// 						datas.app_id = payload[i].data.app_id;
// 					} else {
// 						datas.serial_no = serialNO;
// 						datas.user_index = payload[i].data.user_index;
// 						datas.setorQuery = payload[i].set_query;
// 						datas.status = payload[i].data.status;
// 						datas.app_id = payload[i].data.app_id;
// 					}

// 					break;
// 				case 82:
// 					var datas = {};

// 					if (payload[i].set_query == 0) {
// 					} else {
// 						datas.serial_no = serialNO;
// 						datas.setorQuery = payload[i].set_query;
// 						datas.auth_response = payload[i].data.auth_response;
// 						datas.app_id = payload[i].data.app_id;
// 					}

// 					break;

// 				case 84:
// 					var datas = {};
// 					if (payload[i].set_query == 1) {
// 						datas.serial_no = serialNO;
// 						datas.hvac_mode_sts = payload[i].data.hvac_mode_sts;
// 						datas.fan_speed_sts = payload[i].data.fan_speed_sts;
// 						datas.setpoint_sts = payload[i].data.setpoint_sts;
// 						datas.cooling_valve_sts = payload[i].data.cooling_valve_sts;
// 						datas.eco_mode_sts = payload[i].data.eco_mode_sts;
// 						datas.sleep_mode_sts = payload[i].data.sleep_mode_sts;
// 						datas.low_temp_protect_sts = payload[i].data.low_temp_protect_sts;
// 						datas.fan_post_run_sts = payload[i].data.fan_post_run_sts;
// 						datas.auto_fan_sts = payload[i].data.auto_fan_sts;
// 						datas.display_temp_sel_sts = payload[i].data.display_temp_sel_sts;
// 						datas.button_lock_sts = payload[i].data.button_lock_sts;
// 						datas.hvac_on_off_sts = payload[i].data.hvac_on_off_sts;
// 						console.warn("84 set response msg..........", JSON.stringify(datas));
// 					} else {
// 						datas.serial_no = serialNO;
// 						datas.hvac_mode_sts = payload[i].data.hvac_mode_sts;
// 						datas.fan_speed_sts = payload[i].data.fan_speed_sts;
// 						datas.setpoint_sts = payload[i].data.setpoint_sts;
// 						datas.cooling_valve_sts = payload[i].data.cooling_valve_sts;
// 						datas.eco_mode_sts = payload[i].data.eco_mode_sts;
// 						datas.sleep_mode_sts = payload[i].data.sleep_mode_sts;
// 						datas.low_temp_protect_sts = payload[i].data.low_temp_protect_sts;
// 						datas.low_temp_toggle = payload[i].data.low_temp_toggle;
// 						datas.fan_post_run_sts = payload[i].data.fan_post_run_sts;
// 						datas.auto_fan_sts = payload[i].data.auto_fan_sts;
// 						datas.display_temp_sel_sts = payload[i].data.display_temp_sel_sts;
// 						datas.button_lock_sts = payload[i].data.button_lock_sts;
// 						datas.param_id = payload[i].data.param_id;
// 						console.warn("84 query response msg", JSON.stringify(datas));
// 					}
// 					await deviceSettingsUpdate(datas, payload[i].set_query);

// 					break;

// 				default:
// 					saveConsole(
// 						LOG_TYPE[0],
// 						CONSOLE_MODE[0],
// 						MODULE_NUMBER[2] + "2",
// 						`Error: ERROR Invalid Message ID in message Distributor ${payload[i]?.id}`,
// 					);
// 			}
// 		}
// 	} else {
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[0],
// 			MODULE_NUMBER[2] + "2",
// 			"INVALID PAYLOAD LENGTH: " + payload,
// 		);
// 	}
// };
