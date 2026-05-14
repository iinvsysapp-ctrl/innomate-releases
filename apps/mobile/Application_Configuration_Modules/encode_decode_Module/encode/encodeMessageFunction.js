// import { bitArrayToNumber, build16BitArray, numberToTwoBytes } from "@packages/shared";
// import { DEFAULT_LIGHT_DIMMER } from "../../../constants";

// import {
// 	convertEpochTimeToEpochDays,
// 	mergeBit,
// 	mergeBit8,
// 	splitBit,
// 	splitUint64,
// } from "../helper";

// export const instant_on_off_encode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var a;

// 		if (data.onoff) {
// 			a = data.duration | (1 << 15);
// 		} else {
// 			a = data.duration | (0 << 15);
// 		}
// 		var a = await splitBit(a, 8);
// 		var b = data?.relay_id == 0 ? 0 : 1 << (data.relay_id - 1);
// 		var b_split = await splitBit(b, 8);
// 		payload = [
// 			a[1],
// 			a[0],
// 			data.app_id,
// 			b_split[1],
// 			b_split[0],
// 			data?.current_level,
// 			data?.percent_type,
// 			0,
// 		];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const panel_encode = async (data) => {
// 	let payload = [];
// 	if (data.setorquery) {
// 		payload = [data?.mode_selection, 0, 0, 0];
// 	}
// 	return payload;
// };

// export const panelsession = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		payload = [data.notify_enable, 0, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const factory_defaults_encode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var factory_reset_en = await mergeBit8(data.factory_reset_en, 0, 0, 0, 0, 0, 0, 0, 0);
// 		payload = [factory_reset_en, 0, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };
// export const wifi_config_encode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var router_config = await mergeBit(0, data.router_config_cmd, 2);
// 		// var router_index = await mergeBit(data.router_index, router_config, 3);
// 		var force_remove_flag = await mergeBit(0, data.force_remove_flag, 1);
// 		payload = [router_config, data.app_id, force_remove_flag];
// 		data.router_macid
// 			? data.router_macid.split(":").map((hex) => payload.push(parseInt(hex, 16)))
// 			: null;
// 		payload.push(data.wifi_ssid.length);
// 		for (var i = 0; i < data.wifi_ssid.length; i++) {
// 			payload.push(data.wifi_ssid.charCodeAt(i));
// 		}
// 		payload.push(data.wifi_password.length);
// 		for (i = 0; i < data.wifi_password.length; i++) {
// 			payload.push(data.wifi_password.charCodeAt(i));
// 		}
// 		payload.push(data?.imm_con_flag);
// 		var len = (4 - ((12 + data.wifi_ssid.length + data.wifi_password.length) % 4)) % 4;
// 		for (i = 0; i < len; i++) {
// 			payload.push(0);
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const time_config_encode = async (data) => {
// 	var time = Math.round(new Date().getTime() / 1000);
// 	var payload = [];
// 	if (data.setorquery) {
// 		var l = await splitBit(time, 16);
// 		var m = await splitBit(l[1], 8);
// 		var n = await splitBit(l[0], 8);
// 		var o = await splitBit(data.time_zone, 8);
// 		var payload = [m[1], m[0], n[1], n[0], o[1], o[0], data.zone_flag, data.day_light_saving];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const user_config_encode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var extended_duration = await mergeBit8(
// 			data.hot_water_after_dur_exd,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0
// 		);
// 		var payload = [data.flow_session_dur, data.max_volume_usg, extended_duration, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const lock_mode_encode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		let decimalValue = parseInt(data.manual_lock.join(""), 2);
// 		let lock_mode = await splitBit(decimalValue, 8);
// 		payload = [lock_mode[1], lock_mode[0], 0, 0];
// 	} else {
// 		payload = [0, 0, 0, 0];
// 	}
// 	return payload;
// };

// export const geezer_session_status_encode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		payload = [data.notify_enable, 0, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };
// export const usage_session_status_encode = async (data) => {
// 	if (data.setorquery) {
// 		var payload = [data.notify_enable, 0, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };
// export const geezer_malfunction_recovery_encode = async (data) => {
// 	if (data.setorquery) {
// 		var en_type = await mergeBit8(data.en_type, data.recovery, 0, 0, 0, 0, 0, 0);
// 		var payload = [en_type, 0, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const periodic_status_parameter_encode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var l = await splitBit(data.periodic_time_sec, 8);
// 		var m = await splitBit(data.threshold_flowrate_value, 8);
// 		var payload = [
// 			l[1],
// 			l[0],
// 			data.notify_on_change_only,
// 			data.threshold_temp_value,
// 			m[1],
// 			m[0],
// 			0,
// 			0,
// 		];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const socket_periodic_status_parameter_encode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var l = await splitBit(data.periodic_time_sec, 8);
// 		var m = await splitBit(data.threshold_curr_value, 8);
// 		var notify = await mergeBit8(
// 			data.notify_on_change_only,
// 			data.server_notify_enable,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0
// 		);
// 		var payload = [
// 			l[1],
// 			l[0],
// 			notify,
// 			data.threshold_vol_value,
// 			m[1],
// 			m[0],
// 			data.threshold_power_value,
// 			0,
// 		];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const geezer_status_parameter_encode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const energy_status_parameter_encode = async (data) => {
// 	if (data.setorquery) {
// 		var payload = [];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };
// export const connectivity_priority = async (data) => {
// 	var payload = [];
// 	var l, m, n, o;
// 	if (data.setorquery) {
// 		l = await mergeBit(data.wifi_sta_mode, data.wifi_ap_mode, 1);
// 		m = await mergeBit(data.ble, data.wifi_AP_STA_mode, 1);
// 		l = await mergeBit(m, l, 2);
// 		n = await mergeBit(data.en_disable_mdns, data.discovery_dis_flg, 1);
// 		o = await mergeBit(data.router_info_store, data.ssid_hidden_flag, 1);
// 		n = await mergeBit(o, n, 2);
// 		var payload = [l, n, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const server_provisioning = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		if (data.server_info_type == 1) {
// 			payload.push(data.server_info_type);
// 			payload.push(4);
// 			var arr = data.server_addr.split(".").map(function (item) {
// 				return parseInt(item, 10);
// 			});
// 			payload = payload.concat(arr);
// 			payload.push(data.prime_mode);
// 			payload.push(0);
// 		} else if (data.server_info_type == 2) {
// 			payload.push(data.server_info_type);
// 			payload.push(16);
// 			var arr = data.server_addr.split(":").map(function (item) {
// 				var a = item.match(/.{1,2}/g).map(function (i) {
// 					payload.push(parseInt(i, 16));
// 				});
// 			});
// 			payload.push(data.prime_mode);
// 			payload.push(0);
// 		} else if (data.server_info_type == 3) {
// 			payload.push(data.server_info_type);
// 			payload.push(20);
// 			var arr = data.server_addrv4.split(".").map(function (item) {
// 				return parseInt(item, 10);
// 			});
// 			payload = payload.concat(arr);
// 			var arr = data.server_addrv6.split(":").map(function (item) {
// 				var a = item.match(/.{1,2}/g).map(function (i) {
// 					payload.push(parseInt(i, 16));
// 				});
// 			});
// 			payload.push(data.prime_mode);
// 			payload.push(0);
// 		} else if (data.server_info_type == 4) {
// 			payload.push(data.server_info_type);
// 			payload.push(data.server_addr.length);
// 			var arr = data.server_addr.split("").map(function (item) {
// 				return item.charCodeAt(0);
// 			});
// 			payload = payload.concat(arr);
// 			payload.push(data.prime_mode);
// 			var len = (4 - (payload.length % 4)) % 4;
// 			for (var j = 0; j < len; j++) {
// 				payload.push(0);
// 			}
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const router_connection_status = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const device_AP_provisioning = async (data) => {
// 	var payload = [];
// 	if (data.setorquery && data.ssid.length < 32 && data.password.length < 64) {
// 		payload.push(data.ssid.length);
// 		for (var j = 0; j < data.ssid.length; j++) {
// 			var a = data.ssid[j].charCodeAt(0);
// 			payload.push(a);
// 		}
// 		payload.push(data.password.length);
// 		for (j = 0; j < data.password.length; j++) {
// 			var a = data.password[j].charCodeAt(0);
// 			payload.push(a);
// 		}
// 		var len = (4 - ((data.ssid.length + data.password.length + 2) % 4)) % 4;
// 		for (j = 0; j < len; j++) {
// 			payload.push(0);
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const device_STA_provisioning = async (data) => {
// 	var payload = [];
// 	if (data.setorquery && data?.ssid?.length <= 32 && data?.password?.length <= 64) {
// 		payload.push(data.ssid.length);
// 		for (var j = 0; j < data.ssid.length; j++) {
// 			var a = data.ssid[j].charCodeAt(0);
// 			payload.push(a);
// 		}
// 		payload.push(data?.password?.length);
// 		for (j = 0; j < data?.password?.length; j++) {
// 			var a = data.password[j].charCodeAt(0);
// 			payload.push(a);
// 		}
// 		var len = (4 - ((data?.ssid?.length + data?.password?.length + 2) % 4)) % 4;
// 		for (j = 0; j < len; j++) {
// 			payload.push(0);
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const BLE_provisioning = async (data) => {
// 	var payload = [];
// 	if (data.setorquery && data.ble_passkey < 32) {
// 		var arr = data.ble_passkey.split("").map(function (item) {
// 			return parseInt(item, 10);
// 		});
// 		payload = payload.concat(arr);
// 		payload.push(data.Ble.length);
// 		for (var j = 0; j < data.Ble.length; j++) {
// 			var a = data.Ble[j].charCodeAt(0);
// 			payload.push(a);
// 		}
// 		var b = data.Ble.length;
// 		var len = (4 - ((data.Ble.length + 1) % 4)) % 4;
// 		for (j = 0; j < len; j++) {
// 			payload.push(0);
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const ACK_exit_pairing_mode = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var exitmode = await mergeBit8(data.exit_pairing_mode, 0, 0, 0, 0, 0, 0, 0, 0);
// 		var payload = [exitmode, 0, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const Mdns = async (data) => {
// 	var payload = [];
// 	if (data.setorquery && data.mdns.length < 17) {
// 		payload.push(data.mdns.length);
// 		for (var j = 0; j < data.mdns.length; j++) {
// 			var a = data.mdns[j].charCodeAt(0);
// 			payload.push(a);
// 		}
// 		var len = (4 - ((data.mdns.length + 1) % 4)) % 4;
// 		for (j = 0; j < len; j++) {
// 			payload.push(0);
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const scheduleconfig = async (data) => {
// 	if (data.setorquery) {
// 		var payload = [];
// 		var scheduledata = data.schedule;
// 		for (var i = 0; i < scheduledata.length; i++) {
// 			var l = await mergeBit(scheduledata[i].mm, scheduledata[i].hh, 5);
// 			var n = await mergeBit(scheduledata[i].enable_disable, l, 11);
// 			l = await mergeBit(0, n, 12);
// 			l = await splitBit(l, 8);
// 			var m = await mergeBit(0, scheduledata[i].heatingduration, 10);
// 			m = await mergeBit(0, m, 12);
// 			//for inverse schedule bit
// 			m = await mergeBit(scheduledata[i].scheduleType, m, 13);
// 			m = await mergeBit(0, m, 14);
// 			m = await mergeBit(scheduledata[i].endAction, m, 15);
// 			m = await splitBit(m, 8);
// 			var week_day = scheduledata[i].weekdays;
// 			var week_day_len = scheduledata[i].weekdays.length;
// 			var week_data = 0;
// 			for (var j = 0; j < week_day_len; j++) {
// 				week_data = week_data | (1 << week_day[j]);
// 			}
// 			if (scheduledata[i].repeat == true) {
// 				week_data = week_data | (1 << 7);
// 			}
// 			let epoch_day = convertEpochTimeToEpochDays(scheduledata[i].selectedtime);

// 			let epoch_time = await mergeBit(0, epoch_day, 15);
// 			epoch_time = await splitBit(epoch_time, 8);
// 			let relay_id = scheduledata[i].relay_id === 0 ? 0 : 1 << (scheduledata[i].relay_id - 1);
// 			let relay_id_split = await splitBit(relay_id, 8);

// 			// let relay_id = await mergeBit(0, 0, 15); //need to change based on relay id
// 			// relay_id = await splitBit(relay_id, 8);
// 			payload.push(
// 				l[1],
// 				l[0],
// 				m[1],
// 				m[0],
// 				week_data,
// 				scheduledata[i].appid,
// 				scheduledata[i].index,
// 				epoch_time[1],
// 				epoch_time[0],
// 				// relay_id[1],
// 				// relay_id[0],
// 				relay_id_split[1],
// 				relay_id_split[0],
// 				0
// 			);
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const Device_Power_On = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const current_devicestatus = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		payload = [data.parameterID, data.app_id, data.notify_reset, 0];
// 	} else {
// 		payload = [
// 			data.relay_status,
// 			data.flow_status,
// 			data.schedule_status,
// 			data.compressor_status,
// 			data.smoke_status,
// 			data.panel_status,
// 			data.no_load_status,
// 			data.three_phase_panel_status,
// 			0,
// 			data.thermostat_status,
// 			data.multisensor_status,
// 			0,
// 		];
// 		console.error(payload, "payload=============>");
// 	}
// 	return payload;
// };

// export const app_id_status = async (data) => {
// 	var payload = [];
// 	var datamerge = await mergeBit8(
// 		data.action_cmd2,
// 		data.action_cmd1,
// 		data.setapp_key,
// 		data.user_type,
// 		data.force_remove,
// 		0,
// 		0,
// 		0
// 	);
// 	var l = await splitBit(data.token, 16);
// 	var m = await splitBit(l[1], 8);
// 	var n = await splitBit(l[0], 8);
// 	if (data.setorquery) {
// 		var payload = [m[1], m[0], n[1], n[0], data.app_id, datamerge, 0, 0];
// 	} else {
// 		var payload = [data.app_id, 0, 0, 0];
// 	}
// 	return payload;
// };

// export const second_User_pin_check = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var a = data.puk_pin | (data.set_or_check << 15);
// 		a = await splitBit(a, 8);
// 		payload = [a[1], a[0], 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const Communication_notify = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var payload = [-data.threshold_range, data.notify_flag, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const offline_msg_info = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var r = await splitBit(data.read_req_index, 8);
// 		var payload = [r[1], r[0], data.app_id, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const gysr_analytics_data = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const unpair_device = async (data) => {
// 	var message = await mergeBit8(
// 		data.ble,
// 		data.wifi_sta,
// 		data.wifi,
// 		data.remove_app_info,
// 		0,
// 		0,
// 		0,
// 		0
// 	);
// 	var l = await splitBit(data.token, 16);
// 	var m = await splitBit(l[1], 8);
// 	var n = await splitBit(l[0], 8);
// 	var payload = [m[1], m[0], n[1], n[0], message, data.app_id, 0, 0];
// 	return payload;
// };

// export const offline_message = async (data) => {
// 	if (data.setorquery) {
// 		// var read_÷mode = await mergeBit8(data.mode_select, 0, 0, 0, 0, 0, 0, 0);
// 		var a = await splitBit(data.last_sync_time_req, 16);
// 		var b = await splitBit(a[1], 8);
// 		var c = await splitBit(a[0], 8);
// 		var payload = [b[1], b[0], c[1], c[0], data.instant_Update, 0, 0, 0];
// 		// var payload = [data.read_req_index, 0, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };
// // export const offline_message = async data => {
// //   if (data.setorquery) {
// //     var payload = [data.read_req_index, 0, 0, 0];
// //   } else {
// //     var payload = [];
// //   }
// //   return payload;
// // };

// export const connection_authentication = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var l = await splitBit(data.token, 16);
// 		var m = await splitBit(l[1], 8);
// 		var n = await splitBit(l[0], 8);
// 		var o = await splitBit(data.time_epoch, 16);
// 		var p = await splitBit(o[1], 8);
// 		var q = await splitBit(o[0], 8);
// 		var payload = [m[1], m[0], n[1], n[0], p[1], p[0], q[1], q[0], data.app_id, data.prime_mode];
// 		// payload.push(data.serial_number.length);
// 		for (let j = 0; j < data.serial_number.length; j++) {
// 			let a = data.serial_number[j].charCodeAt(0);
// 			payload.push(a);
// 		}
// 		let len = (4 - (payload.length % 4)) % 4;
// 		for (j = 0; j < len; j++) {
// 			payload.push(0);
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// // New version of frimwareUpdateInfo
// export const frimwareUpdateInfo = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		//total bin size
// 		var bs = await splitBit(data.total_bin_size, 16);
// 		var bs1 = await splitBit(bs[1], 8);
// 		var bs2 = await splitBit(bs[0], 8);
// 		let build_num_split = await splitBit(data.build_number, 8);
// 		var bit0, bit1;
// 		if (data.modeOfdata == 0) {
// 			(bit0 = 0), (bit1 = 0);
// 		} else if (data.modeOfdata == 1) {
// 			(bit0 = 1), (bit1 = 0);
// 		} else if (data.modeOfdata == 2) {
// 			(bit0 = 0), (bit1 = 1);
// 		} else if (data.modeOfdata == 3) {
// 			(bit0 = 1), (bit1 = 1);
// 		} else {
// 			//error case
// 			(bit0 = 0), (bit1 = 0);
// 		}
// 		var internet_mode = await mergeBit8(
// 			bit0,
// 			bit1,
// 			data.updateMode, // 0 - normal update , 1 - force update
// 			0,
// 			0,
// 			0,
// 			0,
// 			0
// 		);

// 		payload = [
// 			bs1[1],
// 			bs1[0],
// 			bs2[1],
// 			bs2[0],
// 			internet_mode,
// 			data.app_id,
// 			build_num_split[1],
// 			build_num_split[0],
// 		];
// 		payload.push(data?.updateNowFlag ?? 0);
// 		payload.push(data?.url_length ?? 0);
// 		for (var j = 0; j < data?.url_length; j++) {
// 			var a = data.url[j].charCodeAt(0);
// 			payload.push(a);
// 		}
// 		var len1 = (4 - (((data?.url_length ?? 0) + 10) % 4)) % 4;
// 		for (j = 0; j < len1; j++) {
// 			payload.push(0);
// 		}

// 		// dummy for frame word align
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };
// export const pukPINverification = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var a = data.puk_pin | (data.set_or_check << 15);
// 		a = await splitBit(a, 8);
// 		payload = [a[1], a[0], 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };
// export const admin_provisioning = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var l = await splitBit(data.token, 16);
// 		var m = await splitBit(l[1], 8);
// 		var n = await splitBit(l[0], 8);
// 		var set_remove_admin = await mergeBit8(data.setinfo_2, data.setinfo_1, 0, 0, 0, 0, 0, 0);
// 		var payload = [m[1], m[0], n[1], n[0], data.app_id, set_remove_admin, 0, 0];
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const security_Information = async (data) => {
// 	//currently secret key not changable
// 	var payload = [];
// 	if (data.setorquery) {
// 		var security_mode;
// 		if (data.security_mode == 0) {
// 			security_mode = await mergeBit8(0, 0, 0, 0, 0, 0, 0, 0);
// 		} else if (data.security_mode == 1) {
// 			security_mode = await mergeBit8(1, 0, 0, 0, 0, 0, 0, 0);
// 		} else if (data.security_mode == 2) {
// 			security_mode = await mergeBit8(0, 1, 0, 0, 0, 0, 0, 0);
// 		}
// 		payload = [security_mode, data.app_id];
// 		//for random number
// 		payload.push(16);
// 		payload.push(data.secret_key);

// 		// random number 16bit calculation  Hexadecimal to decimal....
// 		var temp_random_num = data.Random_number;
// 		var length = data.Random_number.length;
// 		for (var i = 0; i < length / 2; i++) {
// 			var t = temp_random_num.slice(0, 2);
// 			temp_random_num = temp_random_num.slice(2);
// 			var decimal = parseInt(t, 16);
// 			payload.push(decimal);
// 		}

// 		// for (var j = 0; j < data.Random_number.length; j++) {
// 		//   var a = data.Random_number[j].charCodeAt(0);
// 		//   payload.push(a);
// 		// }
// 		for (var k = 0; k < data.secret_key; k++) {
// 			var b = data.secret_key[k].charCodeAt(0);
// 			payload.push(b);
// 		}
// 		var len1 = (4 - ((data.Random_number.length + data.secret_key + 4) % 4)) % 4;
// 		//
// 		for (j = 0; j < len1; j++) {
// 			//
// 			payload.push(0);
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	//
// 	return payload;
// };

// export const serverCertFile = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var m1 = await splitBit(data.file_len, 8);
// 		var m2 = await splitBit(data.cert_vrs, 8);
// 		// var m1 = await eH.splitBit(data.file_len, 8);

// 		var l = await mergeBit(data?.wrt_opt, data?.cert_type, 2);

// 		var wrt_opt = await mergeBit(data.wrt_time, l, 4);

// 		var payload = [m1[1], m1[0], wrt_opt, data.app_id, data.srv_typ, data.srv_vrs, m2[1], m2[0]];

// 		for (var j = 0; j < data.cert_file.length; j++) {
// 			// var a = data.cert_file[j].charCodeAt(0);

// 			var a = data.cert_file[j];

// 			payload.push(a);
// 		}
// 		var len1 = (4 - ((data.file_len + 4) % 4)) % 4;
// 		for (j = 0; j < len1; j++) {
// 			payload.push(0);
// 		}
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// // export const security_Cipher = async (data) => {
// //   var payload = [];
// //   if (data.setorquery) {
// //     payload = [data.app_id, data.cipher_data.length, data.randomKey.length];
// //     for (var j = 0; j < data.cipher_data.length; j++) {
// //       var a = data.cipher_data[j].charCodeAt(0);
// //       payload.push(a);
// //     }
// //     for (var k = 0; k < data.randomKey.length; k++) {
// //       var b = data.randomKey[k].charCodeAt(0);
// //       payload.push(b);
// //     }
// //     var len1 =
// //       (4 - ((data.cipher_data.length + data.randomKey.length + 3) % 4)) % 4;
// //
// //     for (j = 0; j < len1; j++) {
// //
// //       payload.push(0);
// //     }
// //   } else {
// //     var payload = [];
// //   }
// //   return payload;
// // };
// export const binaryDownloadDataMsg = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var m = await splitBit(data.segment_num, 8);
// 		var segment_size = data.bin_data.length;
// 		var n = await splitBit(segment_size, 8);
// 		payload = [m[1], m[0], n[1], n[0], data.app_id, data.segment_response_request, 0, 0];

// 		for (var j = 0; j < data.bin_data.length; j++) {
// 			var a = data.bin_data[j];
// 			payload.push(a);
// 		}
// 		var len1 = (4 - ((segment_size + 8) % 4)) % 4;
// 		for (j = 0; j < len1; j++) {
// 			payload.push(0);
// 		}
// 	} else {
// 		var payload = [];
// 	}

// 	return payload;
// };

// export const updatedFirmwareStatus = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 	} else {
// 		var payload = [];
// 	}
// 	return payload;
// };

// export const wifiOTA_Check = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var payload = [data.ota_init, data.rcv_app_id, 0, 0];
// 	}
// 	return payload;
// };

// export const wifiOTA_Init = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var payload = [data.app_id, data.ota_start_sts, 0, 0];
// 	}
// 	return payload;
// };

// export const auto_OnOff_Temperature_Function = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		let auto_onoff_byte = await mergeBit8(
// 			data.auto_on_enable,
// 			data.auto_off_enable,
// 			data.schedule_overide_for_auto_on_off,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0
// 		);
// 		payload = [auto_onoff_byte, data.high_temp_threshold, data.low_temp_threshold, 0];
// 	}
// 	return payload;
// };

// export const Energy_driver_Config_parameter_function = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		var l = await splitBit(data.high_volt_thrsh, 8);
// 		let low_high_enable_disable = await mergeBit8(
// 			data.enable_low_volt,
// 			data.enable_high_volt,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0
// 		);
// 		payload = [data.low_volt_thrs, l[1], l[0], low_high_enable_disable, data.energy_id, 0, 0, 0];
// 	}
// 	return payload;
// };

// export const encodeTestMessage = async (data) => {
// 	let payload = [];
// 	if (data.setorquery) {
// 		let msgLen = await splitBit(data.msg_len, 8);
// 		payload = [msgLen[1], msgLen[0], data.msg_type, data.num_pkt_req];
// 		// pushing data based on length
// 		for (let i = 0; i < data.msg_len; i++) {
// 			payload.push(0);
// 		}
// 		// for padding
// 		var len = (4 - (payload.length % 4)) % 4;
// 		for (var j = 0; j < len; j++) {
// 			payload.push(0);
// 		}
// 	} else {
// 		payload = [];
// 	}
// 	return payload;
// };

// export const periodic_status_parameter_func = async (data) => {
// 	console.log("periodic_status_parameter_func data:", JSON.stringify(data));
// 	var payload = [];
// 	if (data.setorquery) {
// 		// Add here any set is needed regarding this message
// 	} else {
// 		payload = [
// 			data.energy_ic,
// 			data.Temperature_sensor,
// 			data.Flow_sensor,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			0,
// 			data.thermo_stat_sensor,
// 			data.multi_sensor_status,
// 			0,
// 			0,
// 		];
// 	}
// 	return payload;
// };

// // export const periodic_status_parameter_func = async (data) => {
// // 	var payload = [];

// // 	if (data.setorquery) {

// // 	} else {

// // 		payload = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

// // 		if (data.energy_ic) {
// // 			const slotIndex = data.energy_ic - 1;
// // 			payload[slotIndex] = data.energy_ic;
// // 		}

// // 		if (data.Temperature_sensor) {
// // 			const slotIndex = data.Temperature_sensor - 1;
// // 			payload[slotIndex] = data.Temperature_sensor;
// // 		}

// // 		if (data.Flow_sensor) {
// // 			const slotIndex = data.Flow_sensor - 1;
// // 			payload[slotIndex] = data.Flow_sensor;
// // 		}

// // 		// Remaining bytes stay as 0 (not querying those parameters)
// // 		// Last byte (payload[12]) is dummy (already 0)
// // 	}

// // 	return payload;
// // };

// // // For 3-phase device (node_type = 4):
// // data = { energy_ic: 12, Temperature_sensor: 2, Flow_sensor: 0 }
// // payload = [0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 12, 0]
// // //         ^  ^                             ^   ^
// // //      slot1 slot2                      slot12 dummy

// export const user_control_parameter_func = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		switch (data.parameterID) {
// 			case 1:
// 				let auto_onoff_byte = await mergeBit8(
// 					data.auto_onoff_enable,
// 					data.sch_ovr_auto_onoff,
// 					0,
// 					0,
// 					0,
// 					0,
// 					0,
// 					0
// 				);
// 				payload = [data.parameterID, auto_onoff_byte, data.high_temp_thrs, data.low_temp_thrs];
// 				break;
// 			case 2:
// 				payload = [data.parameterID, data.htr_strge_cap, 0, 0];
// 				break;
// 			case 3:
// 				payload = [data.parameterID, data.appl_max_curr, 0, 0];
// 				break;
// 			case 4:
// 				var pow_led_en_dis = await mergeBit8(data.dev_led_quiet_mode, 0, 0, 0, 0, 0, 0, 0);
// 				payload = [data.parameterID, pow_led_en_dis, 0, 0];
// 				break;
// 			case 6:
// 				payload = [data.parameterID, data.ir_command, 0, 0];
// 				break;
// 			default:
// 				break;
// 		}
// 	} else {
// 		payload = [
// 			data.auto_ON_OFF,
// 			data.geyserConfig,
// 			data.appliance_curr_config,
// 			data.power_let_quiet_mode,
// 		];
// 	}
// 	return payload;
// };

// export const Periodic_notify_set_msg_func = async (data) => {
// 	var payload = [];

// 	if (data.setorquery) {
// 		switch (data.parameterID) {
// 			case 1:
// 				let l = await splitBit(data.periodic_time_sec, 8);
// 				let n = await mergeBit8(data.notify_on_change_only, 0, 0, 0, 0, 0, 0, 0);
// 				let t = await splitBit(data.threshold_curr_value, 8);
// 				payload = [
// 					data.parameterID,
// 					l[1],
// 					l[0],
// 					n,
// 					data.threshold_vol_value,
// 					t[1],
// 					t[0],
// 					data.threshold_power_value,
// 				];
// 				break;
// 			case 2:
// 				payload = [data.parameterID, data.threshold_temp_value, 0, 0];
// 				break;
// 			case 3:
// 				let m = await splitBit(data.threshold_flowrate_value, 8);
// 				payload = [data.parameterID, m[1], m[0], 0];
// 				break;
// 			case 4:
// 				payload = [data.parameterID, data.flow_session_dur, data.max_volume_usg, 0];
// 				break;
// 			case 9:
// 				let room_temp = await splitBit(data.room_temp, 8);
// 				let coil_temp = await splitBit(data.coil_temp, 8);

// 				payload = [
// 					data.parameterID,
// 					room_temp[1],
// 					room_temp[0],
// 					coil_temp[1],
// 					coil_temp[0],
// 					data.humidity,
// 					0,
// 					0,
// 				];
// 				break;
// 			case 10:
// 				payload = [
// 					data.parameterID,
// 					data.co_sensor,
// 					data.air_quality,
// 					data.humidity,
// 					data.noise_sensor,
// 					0,
// 					0,
// 					0,
// 				];
// 				break;
// 			default:
// 				break;
// 		}
// 	} else {
// 		payload = [];
// 	}
// 	return payload;
// };

// export const get_device_IP = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 	} else {
// 		payload = [];
// 	}
// 	return payload;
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
// export const energy_saving_feature = async (data) => {
// 	var payload = [];
// 	if (data.setorquery) {
// 		payload = [
// 			data.energy_config_mode,
// 			data.initial_dur,
// 			data.rly_off_dur,
// 			data.rly_on_dur,
// 			data.low_tmp,
// 			data.high_tmp,
// 			0,
// 			0,
// 		];
// 	}
// 	return payload;
// };

// export const dimmer_fan_control_feature_encode = async (data) => {
// 	let payload = [];
// 	if (data.setorquery) {
// 		payload = [data.rly_id, data.current_level, data.app_id, data?.percent_type];
// 	}
// 	return payload;
// };

// export const three_phase_user_number_config_encode = async (data) => {
// 	let payload = [];

// 	if (data.setorquery) {
// 		let cc = await splitBit(data.country_code, 8);

// 		let mobile = await splitUint64(data.mobile_no);

// 		payload = [
// 			data.user_index,
// 			cc[1],
// 			cc[0],
// 			mobile[0],
// 			mobile[1],
// 			mobile[2],
// 			mobile[3],
// 			mobile[4],
// 			mobile[5],
// 			mobile[6],
// 			mobile[7],
// 			data.permission,
// 			data.app_id,
// 			0,
// 			0,
// 			0,
// 		];
// 	}

// 	return payload;
// };

// export const three_phase_device_sim_config_encode = async (data) => {
// 	let payload = [];

// 	if (data.setorquery) {
// 		let cc = await splitBit(data.country_code, 8);

// 		let mobile = await splitUint64(data.mobile_number);

// 		payload = [
// 			cc[1],
// 			cc[0],
// 			mobile[0],
// 			mobile[1],
// 			mobile[2],
// 			mobile[3],
// 			mobile[4],
// 			mobile[5],
// 			mobile[6],
// 			mobile[7],
// 			data.app_id,
// 			0,
// 		];
// 	}

// 	return payload;
// };

// export const thermostat_settings_encode = async (data) => {
// 	let payload = [];
// 	if (data.setorquery) {
// 		let settings_mode = await mergeBit8(
// 			data.cooling_valve,
// 			data.eco_mode,
// 			data.sleep_mode,
// 			data.low_temp_protect,
// 			data.fan_onoff_control,
// 			data.auto_fan,
// 			data.display_temp_sel,
// 			data.button_lock
// 		);
// 		let room_temp_setpoint = await splitBit(data.room_temp_setpoint, 8);
// 		let low_temp_setpoint = await splitBit(data.low_temp_setpoint, 8);
// 		let bitArray = build16BitArray(data.paramId);
// 		let paramValue = bitArrayToNumber(bitArray);
// 		let paramBytes = numberToTwoBytes(paramValue);

// 		payload = [
// 			data.hvac_mode,
// 			data.fan_speed,
// 			room_temp_setpoint[1],
// 			room_temp_setpoint[0],
// 			low_temp_setpoint[1],
// 			low_temp_setpoint[0],
// 			settings_mode,
// 			paramBytes[0],
// 			paramBytes[1],
// 			0,
// 			0,
// 			0,
// 		];
// 	}
// 	return payload;
// };
