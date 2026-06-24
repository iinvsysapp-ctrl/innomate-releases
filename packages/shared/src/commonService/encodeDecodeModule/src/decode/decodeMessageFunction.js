import {
	bin2String,
	ip_decode,
	mergeBit,
	splitBit,
	splitSingleBit,
	wifi_ble_Decode,
	M2UTC,
	week_day,
	get_byte_nbits,
	bin2String_Version2,
	getSetBitPositions,
	twoByteBitSet,
	getSetBitPositionOrArray,
	M2UTCZone,
	mergeTwoBit,
} from "../helper";
import { saveConsole } from "@packages/shared";
import {
	device_config_availbilty,
	setConnectionSuccess,
	setFactoryDefault,
	setRouterIp,
	setRouterConnectionStatus,
} from "../../../commonPojo";
import { PRODUCT_TYPE } from "../../../commonConfiguration/commonConstants";
import { storage } from "../../../storage";

export const factory_defaults_decode = async (data, isPairing) => {
	var store = {};

	if (data[35] == 1) {
		store["serial_no"] = await bin2String(data.slice(0, 16));
		store["blu_addr"] = await wifi_ble_Decode(data.slice(16, 22));
		store["hw_vrs"] = (data[34] / 10).toString();
		store["cur_firm_vrs"] = (data[33] / 10).toString();
		store["hardware_type"] = data[24];
		store["max_alaram_supported"] = data[25];
		store["build_number"] = await mergeBit(data[27], data[26], 8);
		store["full_status"] = data[28];
		store["srv_typ"] = data[29];
		store["srv_vrs"] = data[30];
		store["cert_vrs"] = await mergeBit(data[32], data[31], 8);
	} else {
		store["serial_no"] = await bin2String(data.slice(0, 16));
		store["blu_addr"] = await wifi_ble_Decode(data.slice(16, 22));
		store["hw_vrs"] = (await splitBit(data[22], 4)).join(".");
		store["cur_firm_vrs"] = (await splitBit(data[23], 4)).join(".");
		store["hardware_type"] = data[24];
		store["max_alaram_supported"] = data[25];
		store["build_number"] = await mergeBit(data[27], data[26], 8);
		store["full_status"] = data[28];
		store["srv_typ"] = data[29];
		store["srv_vrs"] = data[30];
		store["cert_vrs"] = await mergeBit(data[32], data[31], 8);
	}

	isPairing == true ? await setFactoryDefault(store) : null;

	// updateDeviceVersionOnConnectivity( store );
	device_config_availbilty(1, store); //added since msg 11 & 12 is combined and this line is present in msg 12 and used in addDevice.js
	return store;
};

export const device_info_decode = async (data) => {
	var store = {};

	store["cold_power_on_count"] = await mergeBit(
		await mergeBit(data[3], data[2], 8),
		await mergeBit(data[1], data[0], 8),
		16,
	);
	store["recovery_reset_count"] = await mergeBit(
		await mergeBit(data[7], data[6], 8),
		await mergeBit(data[5], data[4], 8),
		16,
	);
	store["total_device_on_duration"] = await mergeBit(
		await mergeBit(data[11], data[10], 8),
		await mergeBit(data[9], data[8], 8),
		16,
	);
	store["connect_count"] = await mergeBit(
		await mergeBit(data[15], data[14], 8),
		await mergeBit(data[13], data[12], 8),
		16,
	);
	store["total_connection_on_duration"] = await mergeBit(
		await mergeBit(data[19], data[18], 8),
		await mergeBit(data[17], data[16], 8),
		16,
	);
	store["skt_session_cnt"] = await mergeBit(
		await mergeBit(data[23], data[22], 8),
		await mergeBit(data[21], data[20], 8),
		16,
	);
	store["usg_session_cnt"] = await mergeBit(
		await mergeBit(data[27], data[26], 8),
		await mergeBit(data[25], data[24], 8),
		16,
	);
	store["total_energy_consume"] = await mergeBit(
		await mergeBit(data[31], data[30], 8),
		await mergeBit(data[29], data[28], 8),
		16,
	);
	store["total_vol_consume"] = await mergeBit(
		await mergeBit(data[35], data[34], 8),
		await mergeBit(data[33], data[32], 8),
		16,
	);
	store["print_metric"] = await mergeBit(
		await mergeBit(data[39], data[38], 8),
		await mergeBit(data[37], data[36], 8),
		16,
	);
	store["active_power_accum_val"] = await mergeBit(
		await mergeBit(data[43], data[42], 8),
		await mergeBit(data[41], data[40], 8),
		16,
	);
	store["idle_power_accum_val"] = await mergeBit(
		await mergeBit(data[47], data[46], 8),
		await mergeBit(data[45], data[44], 8),
		16,
	);
	store["avg_rssi"] = data[48];
	return store;
};
export const device_Power_On = async (data) => {
	var store = {};
	store["device_pwr_on_sts"] = await splitSingleBit(data[0], 0);
	store["time_resync_req"] = await splitSingleBit(data[0], 1);
	store["device_power_on_time"] = await mergeBit(
		await mergeBit(data[4], data[3], 8),
		await mergeBit(data[2], data[1], 8),
		16,
	);
	return store;
};
export const instant_on_off_decode = async (data, msg_stquery) => {
	var store = {};
	if (msg_stquery) {
		store["response_sts"] = await splitSingleBit(data[0], 0);
		store["rls_sts"] = await splitSingleBit(data[0], 1);
		// store["rly_id"] = await mergeBit(data[2], data[1], 8);
		let relay_id = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
		);

		if ((relay_id & (relay_id - 1)) !== 0 || relay_id === 0) {
			store["relay_id"] = 1;
		} else {
			store["relay_id"] = Math.log2(relay_id) + 1;
		}
	} else {
		var a = await mergeBit(data[1], data[0], 8);
		a = await splitBit(a, 15);
		store["mintues"] = a[1];
		store["onOff"] = a[0];
		store["app_id"] = data[2];
	}
	return store;
};
export const about_geezer_decode = async (data) => {
	var store = {};
	store["htr_stg_capty"] = data[0];
	store["htr_manuf"] = data[1];
	store["htr_model_no"] = data[2];
	return store;
};
export const user_config_decode = async (data) => {
	var store = {};
	store["flow_session_dur"] = data[0];
	store["max_volume_usg"] = data[1];
	store["hot_water_after_dur_exd"] = data[2];
	return store;
};

export const phase1_calibration_setting_decode = async (data) => {
	//need clarification
	var store = {};
	store["temp_snr_norm"] = data[0];
	store["flow_snr_norm"] = data[1];
	store["bitmap_ctrl_temp_snr"] = await splitSingleBit(data[2], 0);
	store["bitmap_ctrl_flow_snr"] = await splitSingleBit(data[2], 1);
	return store;
};
export const phase2_calibratrions_setting_decode = async (data) => {
	var store = {};
	store["serv_1_norm"] = data[0];
	store["serv_2_norm"] = data[1];
	store["max_hot_val_pos"] = data[2];
	store["max_cold_val_pos"] = data[3];
	store["cold_val_dly"] = data[4];
	store["hot_val_dly"] = data[5];
	return store;
};
export const energy_status_decode = async (data) => {
	var store = {};
	store["total_energy_consume"] = await mergeBit(
		await mergeBit(data[3], data[2], 8),
		await mergeBit(data[1], data[0], 8),
		16,
	);
	return store;
};
export const geezer_status_decode = async (data) => {
	var store = {};
	store["total_vol_consume"] = await mergeBit(
		await mergeBit(data[3], data[2], 8),
		await mergeBit(data[1], data[0], 8),
		16,
	);
	return store;
};

export const lock_mode_decode = async (data) => {
	var store = {};

	store["manual_lock"] = await getSetBitPositions(await mergeBit(data[1], data[0], 8));

	return store;
};

// export const periodic_status_decode = async (data) => {

//   var store = {};
//   store["flow_rate"] = await mergeBit(data[1], data[0], 8);
//   store["temperature"] = await mergeBit(
//     await mergeBit(data[5], data[4], 8),
//     await mergeBit(data[3], data[2], 8),
//     16
//   );
//   store["tap_sts"] = await splitSingleBit(data[6], 0);
//   store["temp_sens_sts"] = await splitSingleBit(data[6], 1);
//   store["gys_per_data_time"] = await mergeBit(await mergeBit(data[10], data[9], 8), await mergeBit(data[8], data[7], 8), 16);
//   // store["temp_sen_sts"] = await splitSingleBit(data[6], 1);

//   return store;
// };

export const geezer_session_decode = async (data) => {
	var store = {};
	store["relay_start_time"] = await mergeBit(
		await mergeBit(data[3], data[2], 8),
		await mergeBit(data[1], data[0], 8),
		16,
	);
	var a = await mergeBit(data[5], data[4], 8);
	a = await splitBit(a, 15);
	store["duration"] = a[1];
	store["next_session"] = a[0];
	store["total_energy"] = await mergeBit(data[7], data[6], 8);
	store["app_id"] = data[8];
	// store["partial_session_flag"] = await splitSingleBit(data[9], 0);
	// store["complete_session_flag"] = await splitSingleBit(data[9], 1);
	// store["session_id"] = await get_byte_nbits(data[9], 2, 6); //0 - start , 4 - len
	store["ses_strt_temp"] = await mergeBit(data[11], data[10], 8);
	store["ses_stop_temp"] = await mergeBit(data[13], data[12], 8);
	store["active_dur"] = await mergeBit(data[15], data[14], 8);
	return store;
};

export const usage_session_decode = async (data) => {
	var store = {};
	store["relay_start_time"] = await mergeBit(
		await mergeBit(data[3], data[2], 8),
		await mergeBit(data[1], data[0], 8),
		16,
	);
	store["tap_open_time"] = await mergeBit(
		await mergeBit(data[7], data[6], 8),
		await mergeBit(data[5], data[4], 8),
		16,
	);
	store["tot_vol_consum"] = await mergeBit(
		await mergeBit(data[11], data[10], 8),
		await mergeBit(data[9], data[8], 8),
		16,
	);
	store["usg_duration"] = await mergeBit(data[13], data[12], 8);
	store["app_id"] = data[14];
	// store["partial_session_flag"] = await splitSingleBit(data[15], 0);
	// store["complete_session_flag"] = await splitSingleBit(data[15], 1);
	// store["session_id"] = await get_byte_nbits(data[15], 2, 6); //0 - start , 4 - len
	// store["ses_strt_temp"] = await mergeBit(data[17], data[16], 8);
	// store["ses_stop_temp"] = await mergeBit(data[19], data[18], 8);
	store["rly_id"] = data[16];
	return store;
};
export const geezer_malfunction_recovery_decode = async (data, setOrQuery, serial) => {
	var store = {};
	if (setOrQuery) {
		store["device_recover_state"] = data[0];
	} else {
		store["Electrical_malfunc_flg"] = await splitSingleBit(data[0], 0);
		store["Electrical_malfunc_notify_en"] = await splitSingleBit(data[0], 1);
	}
	return store;
};
export const connectivity_priority = async (data) => {
	var store = {};
	store["wifi_ap_mode"] = await splitSingleBit(data[0], 0);
	store["wifi_sta_mode"] = await splitSingleBit(data[0], 1);
	store["wifi_AP_STA_mode"] = await splitSingleBit(data[0], 2);
	store["ble"] = await splitSingleBit(data[0], 3);
	store["providioning_sts_ap"] = await splitSingleBit(data[0], 4);
	store["providioning_sts_sta"] = await splitSingleBit(data[0], 5);
	store["providioning_sts_apsta"] = await splitSingleBit(data[0], 6);
	store["providioning_sts_ble"] = await splitSingleBit(data[0], 7);
	store["discovery_dis_flg"] = await splitSingleBit(data[1], 0);
	store["en_disable_mdns"] = await splitSingleBit(data[1], 1);
	store["ssid_hidden_flagle"] = await splitSingleBit(data[1], 2);
	store["router_info_store"] = await splitSingleBit(data[1], 3);

	return store;
};
export const device_AP_provisioning = async (data) => {
	var store = {};
	if (data[0] < 32) {
		store["ssid_length"] = data[0];
		store["ssid"] = await bin2String(data.slice(1, data[0] + 1));
		return store;
	} else return store;
};
export const device_STA_provisioning = async (data) => {
	var store = {};
	if (data[0] < 32) {
		store["ssid_length"] = data[0];
		store["ssid"] = await bin2String(data.slice(1, data[0] + 1));
		store["device_ip_address"] = await ip_decode(data.slice(data[0] + 1, data[0] + 5));
		return store;
	} else return store;
};
export const BLE_provisioning = async (data) => {
	var store = {};
	store["ble_len"] = data[0];
	store["ble_name"] = await bin2String(data.slice(1, data[0] + 1));
	store["mac_address"] = await wifi_ble_Decode(data.slice(data[0] + 1, data[0] + 7));
	return store;
};
export const server_provisioning = async (data) => {
	var store = {};
	// store["server_address"] = await wifi_ble_Decode(data.slice(0, 5));
	// store["server_mode"] = data[5];

	store["server_info_type"] = data[0];
	store["server_address_len"] = data[1];
	// return store;
	if (data[0] == 0) {
		store["address"] = await ip_decode(data.slice(2, 5));
	} else if (data[0] == 1) {
		// store["address"] = await wifi_ble_Decode(data.slice(2, 5));
	} else if (data[0] == 2) {
		// store["address"] = data[5];
		store["addressV4"] = await ip_decode(data.slice(2, 5));
		// store["addressV6"] = await ip_decode(data.slice(2, 5));
	} else if (data[0] == 3) {
		// var a = [119, 115, 115, 58, 47, 47, 102, 116, 112, 46, 105, 105, 110, 118, 115, 121, 115, 46, 99, 111, 109, 47, 97, 112, 112, 95, 115, 101, 114, 118, 101, 114]
		store["address"] = await bin2String(data.slice(2, data[1] + 1));
	}
	return store;
};
export const ACK_Exit_pairing_mode = async (data) => {
	var payload = [];
	if (data.setorquery) {
		var payload = [data.exit_pairing_mode, 0, 0, 0];
	} else {
		var payload = [];
	}

	return payload;
};

export const schedule_config_decode = async (data, msginfo) => {
	var store = [];
	if (msginfo == 1) {
		store.push({ set_response: data[0], index: data[1] });
		return store;
	} else {
		var j = 0;
		var len = data.length / 8;
		for (var i = 0; i < len; i++) {
			var store1 = {};
			var a = await mergeBit(data[1 + j], data[0 + j], 8);
			a = await splitBit(a, 12);
			a = await splitBit(a[1], 11);
			store1["enable_disable"] = a[0];
			a = await splitBit(a[1], 5);
			store1["mm"] = a[0];
			store1["hh"] = a[1];
			var l = await mergeBit(data[3 + j], data[2 + j], 8);
			l = await splitBit(l, 15);
			l = await splitBit(l[1], 14);
			l = await splitBit(l[1], 13);
			store1["scheduleType"] = l[0];
			l = await splitBit(l[1], 10);
			// store1["heatingduration"] = l[1];
			store1["heatingduration"] = await twoByteBitSet(data[3 + j], data[2 + j]);
			store1["toggle"] = true;
			store1["synced"] = true;
			var week = await week_day(data[4 + j]);
			store1["weekdays"] = week.a;
			store1["selectedtime"] =
				PRODUCT_TYPE == "5"
					? await M2UTCZone(store1.hh, store1.mm, week.a[0])
					: await M2UTC(store1.hh, store1.mm, week.a[0]);
			store1["repeat"] = week.repeat;
			store1["appid"] = data[5 + j];
			store1["index"] = data[6 + j];
			let relay_id = await mergeBit(data[10 + j], data[9 + j], 8);

			if ((relay_id & (relay_id - 1)) !== 0 || relay_id === 0) {
				store1["relay_id"] = 1;
			} else {
				store1["relay_id"] = Math.log2(relay_id) + 1;
			}

			store.push(store1);
			j = j + 12; //next schedule starts from 9th byte (8th index)
		}
	}

	return store;
};

export const Mdns = async (data) => {
	var store = {};
	if (data[0] < 16) {
		store["mdns_len"] = data[0];
		store["mdns"] = await bin2String(data.slice(1, data[0] + 1));
		return store;
	} else return store;
};
export const router_connection_status = async (data) => {
	var store = {};
	store["STA_IP_Address"] = await ip_decode(data.slice(0, 4));
	store["router_conn_success"] = await splitSingleBit(data[4], 0);
	store["router_conn_failure"] = await splitSingleBit(data[4], 1);
	store["router_conn_process"] = await splitSingleBit(data[4], 2);
	store["router_error_code"] = await data[5];
	store["router_signal_strength"] = await data[6];
	store["router_index"] = data[7];
	store["mac_addr"] = await wifi_ble_Decode(data.slice(8, 14));
	store["fallback_check"] = true;
	setConnectionSuccess(store.router_conn_success);
	setRouterIp(store.STA_IP_Address);
	setRouterConnectionStatus(store);
	return store;
};
export const socket_periodic_status_decode = async (data) => {
	var store = {};
	store["voltage"] = await mergeBit(
		await mergeBit(data[3], data[2], 8),
		await mergeBit(data[1], data[0], 8),
		16,
	);
	store["current"] = await mergeBit(data[5], data[4], 8);
	store["power"] = await mergeBit(data[7], data[6], 8);
	store["app_id"] = data[8];
	store["relay_id"] = data[9];
	store["rly_sts"] = await splitSingleBit(data[10], 0);
	// 11 index reserved
	store["skt_per_sts_time"] = await mergeBit(
		await mergeBit(data[15], data[14], 8),
		await mergeBit(data[13], data[12], 8),
		16,
	);

	return store;
};

export const geyser_anlytics_data = async (data) => {
	var store = {};
	store["id"] = data[0];
	if (data[0] == 0) {
		store["max_temperature"] = data[1];
		store["temp_incre_rate"] = data[2];
		store["temp_inc_rate_time"] = await mergeBit(
			await mergeBit(data[6], data[5], 8),
			await mergeBit(data[4], data[3], 8),
			16,
		);
	} else if (data[0] == 1) {
		store["min_temperature"] = data[1];
		store["max_temp_in_decrease"] = data[2];
		store["temp_decre_rate"] = data[3];
		store["temp_dec_rate_time"] = await mergeBit(
			await mergeBit(data[7], data[6], 8),
			await mergeBit(data[5], data[4], 8),
			16,
		);
	} else if (data[0] == 2) {
		store["duration_consumption"] = data[1];
		store["max_energy"] = await mergeBit(data[3], data[2], 8);
	} else if (data[0] == 3) {
		store["usage_duration"] = data[4];
		store["session_volume_consum"] = await mergeBit(data[6], data[5]);
	}
	return store;
};

export const gysr_Config_parms = async (data) => {
	var store = {};
	store["flow_session_dur"] = data[0];
	store["max_volume_usg"] = data[1];
	store["hot_water_after_dur_exd"] = data[2];
	return store;
};

export const wifi_config_decode = async (data, msg_stquery) => {
	var store = {};
	if (msg_stquery == 1) {
		store["status"] = data[0];
		store["imm_con_flg"] = await splitSingleBit(data[1], 0);
	} else {
		store["ssid_length"] = data[0];
		store["ssid"] = await bin2String_Version2(data.slice(1, data[0] + 1));
		// store["router_index"] = await get_byte_nbits(data[33], 0, 5);
		store["app_id"] = data[34];
		store["app_id_rtr_prov_sts"] = await splitSingleBit(data[35], 0);
		store["dev_rtr_prov_sts"] = await splitSingleBit(data[35], 1);
		store["force_remove_flag"] = await splitSingleBit(data[35], 2);
		store["router_conn_success"] = data[36];
		store["router_signal_strength"] = data[37];
		store["wifi_config_time"] = await mergeBit(
			await mergeBit(data[41], data[40], 8),
			await mergeBit(data[39], data[38], 8),
			16,
		);
		store["connect_state"] = data[42];
		store["imm_con_flg"] = data[43];
		store["new_ssid_length"] = data[44];
		store["new_ssid"] = await bin2String_Version2(data.slice(45, 77));
		store["router_macid"] = await wifi_ble_Decode(data.slice(77, 83));
		store["new_router_macid"] = await wifi_ble_Decode(data.slice(83, 89));
	}
	saveConsole("MSG_ID: 14 Wifi config decode data", store);

	return store;
};

export const current_device_status = async (data, serialNo) => {
	var store = {};
	var parameter_ID = data[0];
	var malfunction_Value = [...data];

	store["parameter_ID"] = data[0];
	if (parameter_ID == 1) {
		var bithandling = await storage.getItem("bithandling");
		bithandling = bithandling ? bithandling : {};
		var tempCheck;
		if (bithandling && bithandling[serialNo]) {
			bithandling[serialNo] == data[2] ? (tempCheck = 0) : (tempCheck = data[2]);
			bithandling[serialNo] = data[2];
			await storage.setItem("bithandling", bithandling);
		} else {
			tempCheck = data[2];
			bithandling[serialNo] = data[2];
			await storage.setItem("bithandling", bithandling);
		}
		store["relay_sts"] = data[1];
		store["malfunction_error"] = malfunction_Value[2] == 5 ? true : false;
		store["state"] = data[2];

		switch (tempCheck) {
			case 1:
				store["app_instant_on_off"] = true;
				break;
			case 2:
				store["hwd_instant_on_off"] = true;
				break;
			case 3:
				store["alarm_on_off"] = true;
				break;
			case 4:
				store["auto_on"] = true;
				break;
			case 5:
				store["high_current_detected"] = true;
				break;
			case 6:
				store["auto_cut_off_no_load"] = true;
				break;
			case 7:
				store["auto_cut_off_due_to_hot_wtr_ready"] = true;
				break;
			case 8:
				store["auto_cut_off_due_to_high_vol"] = true;
				break;
			case 9:
				store["auto_cut_off_due_to_low_vol"] = true;
				break;
			case 10:
				store["auto_cut_off_due_to_no_vol"] = true;
				break;
			case 11:
				store["max_tmr_exp_off"] = true;
				break;
			default:
				break;
		}
		store["app_id"] = data[3];
		store["rly_sts_chg_time"] = await mergeBit(
			await mergeBit(data[7], data[6], 8),
			await mergeBit(data[5], data[4], 8),
			16,
		);
		store["query_notify"] = data[8];
	} else if (parameter_ID == 2) {
		let flow_status = await get_byte_nbits(data[1], 0, 3);
		switch (flow_status) {
			case 0:
				store["no_flow_detected"] = true;
				break;
			case 1:
				store["leak_detected_err"] = true;
				break;
			case 2:
				store["max_vol_exceed_wrn"] = true;
				break;
			case 3:
				store["max_vol_max_leak"] = true;
				break;
			case 4:
				store["normal_flow"] = true;
				break;
			default:
				break;
		}
		store["query_notify"] = await splitSingleBit(data[1], 3);
		store["flow_sts_chg_time"] = await mergeBit(
			await mergeBit(data[5], data[4], 8),
			await mergeBit(data[3], data[2], 8),
			16,
		);
	} else if (parameter_ID == 3) {
		store["last_sched_updt_time"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["query_notify"] = await splitSingleBit(data[5], 1);
	} else if (parameter_ID == 4) {
		store["relay_sts"] = await mergeBit(data[2], data[1], 8);
		store["relay_state_change"] = await mergeBit(0, data[3], 5);
		store["app_id"] = data[4];
		store["query_notify"] = data[5];
	} else if (parameter_ID == 6) {
		store["relay_sts"] = await getSetBitPositions(await mergeBit(data[2], data[1], 8));
		const mapping = {
			1: { key: "app_instant_on_off" },
			2: { key: "hwd_instant_on_off" },
			3: { key: "alarm_on_off" },
			4: { key: "auto_on" },
			5: { key: "high_current_detected" },
			6: { key: "auto_cut_off_no_load" },
			7: { key: "auto_cut_off_due_to_hot_wtr_ready" },
			8: { key: "auto_cut_off_due_to_high_vol" },
			9: { key: "auto_cut_off_due_to_low_vol" },
			10: { key: "auto_cut_off_due_to_no_vol" },
			11: { key: "max_tmr_exp_off" },
			12: { key: "esm_alrm_on_off" },
			13: { key: "inst_on_dis_auto_on_off" },
			14: { key: "hw_on_dis_auto_on_off" },
			15: { key: "sch_on_dis_auto_on_off" },
			16: { key: "relay_off_but_enrgy_ic_read_data" },
			17: { key: "motion_based_on_off" },
			18: { key: "water_flow_based_on_off" },
		};
		[data[3], data[4], data[5], data[6], data[7], data[8]].forEach((check, index) => {
			if (mapping[check]) {
				store["state"] = {
					...store["state"],
					[index + 1]: check,
				};
			} else {
				store["state"] = {
					...store["state"],
					[index + 1]: 0,
				};
			}
		});

		store["app_id"] = data[9];
		store["query_notify"] = data[10];
	} else if (parameter_ID == 7) {
		store["dim_fan_hw_fail"] = data[1];
		store["rly_id"] = data[2];
	} else if (parameter_ID == 8) {
		store["relay_sts"] = await getSetBitPositions(data[1]);

		const mapping = {
			1: { key: "app_instant_on_off" },
			2: { key: "hwd_instant_on_off" },
			3: { key: "alarm_on_off" },
			4: { key: "auto_on" },
			5: { key: "high_current_detected" },
			6: { key: "auto_cut_off_no_load" },
			7: { key: "auto_cut_off_due_to_hot_wtr_ready" },
			8: { key: "auto_cut_off_due_to_high_vol" },
			9: { key: "auto_cut_off_due_to_low_vol" },
			10: { key: "auto_cut_off_due_to_no_vol" },
			11: { key: "max_tmr_exp_off" },
			12: { key: "esm_alrm_on_off" },
			13: { key: "inst_on_dis_auto_on_off" },
			14: { key: "hw_on_dis_auto_on_off" },
			15: { key: "sch_on_dis_auto_on_off" },
			16: { key: "relay_off_but_enrgy_ic_read_data" },
			17: { key: "dry_run" },
			18: { key: "phase_reverse" },
			19: { key: "phase_out" },
			20: { key: "due_to_sms" },
			21: { key: "due_to_dtmf" },
		};

		for (let i = 0; i < 6; i++) {
			const byteIndex = 2 + i * 2;
			const relay_state_change = await mergeBit(data[byteIndex + 1], data[byteIndex], 8);

			if (mapping[relay_state_change]) {
				store["state"] = {
					...store["state"],
					[i + 1]: relay_state_change,
				};
			} else {
				store["state"] = {
					...store["state"],
					[i + 1]: 0,
				};
			}
		}

		store["app_id"] = data[14];
		store["query_notify"] = data[15];
	} else if (parameter_ID == 10) {
		let status = await mergeBit(
			await mergeBit(data[3], data[2], 8),
			await mergeBit(data[1], data[0], 8),
			16,
		);
		store["cooling_valve"] = await splitSingleBit(status, 0);
		store["fan_speed_high"] = await splitSingleBit(status, 1);
		store["fan_speed_medium"] = await splitSingleBit(status, 2);
		store["fan_speed_low"] = await splitSingleBit(status, 3);
		store["heating_valve"] = await splitSingleBit(status, 4);
		store["temp_sensor_short_circuit"] = await splitSingleBit(status, 5);
		store["temp_sensor_open_circuit"] = await splitSingleBit(status, 6);
		store["occupancy_status"] = await splitSingleBit(status, 7);
		store["keyboard_status"] = await splitSingleBit(status, 8);
		store["communication_fault"] = await splitSingleBit(status, 9);
		store["power_fault"] = await splitSingleBit(status, 10);
		store["system_active_idle"] = await splitSingleBit(status, 11);
		store["fan_running"] = await splitSingleBit(status, 12);
		store["valve_active"] = await splitSingleBit(status, 13);
		store["onOff_status"] = await splitSingleBit(status, 14);
		store["fan_onOff"] = await splitSingleBit(status, 15);

		store["sensor_fault"] = await splitSingleBit(data[4], 0);
		store["over_temp"] = await splitSingleBit(data[4], 1);
		store["low_temp"] = await splitSingleBit(data[4], 2);
		store["comm_fault"] = await splitSingleBit(data[4], 3);
		store["volt_out_of_range"] = await splitSingleBit(data[4], 4);
		store["relay_stuck"] = await splitSingleBit(data[4], 5);
		store["calibration_fault"] = await splitSingleBit(data[4], 6);
		store["memory_fault"] = await splitSingleBit(data[4], 7);
	} else if (parameter_ID == 11) {
		let sens_id = data[1];
		switch (sens_id) {
			case 0:
				store["float_sensor"] = true;
				break;
			case 1:
				store["motion_detection_sensor"] = true;
				break;
			case 2:
				store["ir_sensor"] = true;
				break;
			case 3:
				store["air_quality_sensor"] = true;
				break;
			case 4:
				store["noise_detection_sensor"] = true;
				break;
			case 5:
				store["co_sensor"] = true;
				break;
			case 6:
				store["elcb_sensor"] = true;
				break;
			case 7:
				store["humidity_sensor"] = true;
				break;
			case 8:
				store["smoke_sensor"] = true;
				break;
			default:
				break;
		}
		store["sens_err_status"] = data[2];
		store["relay_id"] = data[3]; // 0 means relayId 1
	}

	return store;
};

export const relay_on_off_status = async (data) => {
	var store = {};
	store["app_id"] = data[0];
	store["relay_sts"] = await splitSingleBit(data[1], 0);
	switch (data[2]) {
		case 1:
			store["app_instant_on_off"] = true;
			break;
		case 2:
			store["hwd_instant_on_off"] = true;
			break;
		case 3:
			store["alarm_on_off"] = true;
			break;
		case 4:
			store["auto_on"] = true;
			break;
		case 5:
			store["auto_cut_off_due_to_high_current"] = true;
			break;
		case 6:
			store["auto_cut_off_no_load"] = true;
			break;
		case 7:
			store["auto_cut_off_due_to_hot_wtr_ready"] = true;
			break;
		case 8:
			store["auto_cut_off_due_to_high_vol"] = true;
			break;
		case 9:
			store["auto_cut_off_due_to_low_vol"] = true;
			break;
		case 10:
			store["auto_cut_off_due_to_no_vol"] = true;
			break;
		case 11:
			store["max_tmr_exp_off"] = true;
			break;
		default:
			break;
	}
	store["relay_id"] = data[3];
	store["relay_on_off_sts_time"] = await mergeBit(
		await mergeBit(data[7], data[6], 8),
		await mergeBit(data[5], data[4], 8),
		16,
	);
	return store;
};

export const app_id = async (data, msg_stquery) => {
	var store = {};
	if (msg_stquery) {
		store["token_key"] = await mergeBit(
			await mergeBit(data[3], data[2], 8),
			await mergeBit(data[1], data[0], 8),
			16,
		);
		store["app_id"] = data[4];
		!(await splitSingleBit(data[5], 1)) && (await splitSingleBit(data[5], 0))
			? (store["add_status"] = true)
			: null;
		(await splitSingleBit(data[5], 1)) && !(await splitSingleBit(data[5], 0))
			? (store["remove_status"] = true)
			: null;
		(await splitSingleBit(data[5], 1)) && (await splitSingleBit(data[5], 0))
			? (store["replace_status"] = true)
			: null;
		store["full_status"] = await splitSingleBit(data[5], 2);
	} else {
		store["max_user_count"] = data[0];
		store["current_filled_user_count"] = data[1];
		store["app_id"] = data[2];
	}
	return store;
};

export const timeConfig = async (data, setorquery) => {
	var store = {};
	if (setorquery == 1) {
		store["time_set_response"] = await splitSingleBit(data[0], 0);
		store["setorQuery"] = 1;
		return store;
	} else {
		store["server_time"] = await mergeBit(
			await mergeBit(data[3], data[2], 8),
			await mergeBit(data[1], data[0], 8),
			16,
		);
		store["time_zone"] = await mergeBit(data[5], data[4], 8);
		store["zone_flag"] = data[6];
		store["timezone_available"] = await splitSingleBit(data[7], 0); // 0- update timezone in device 1- not update
		store["day_light_saving"] = await get_byte_nbits(data[7], 1, 7);
		store["setorQuery"] = 0;
		return store;
	}
};

export const second_User_pin_check = async (data) => {
	var store = {};
	store["puk_pin_success"] = await splitSingleBit(data[0], 0);
	store["wrong_enter_count"] = data[1];
	store["app_id"] = data[2];
	return store;
};

export const Communication_notify = async (data) => {
	var store = {};
	store["router_signal_strength"] = data[0];
	store["wifi_curr_conn_cnt"] = await get_byte_nbits(data[1], 0, 4);
	store["ble_curr_conn_cnt"] = await get_byte_nbits(data[1], 4, 4);
	store["conn_mode_time"] = await mergeBit(
		await mergeBit(data[5], data[4], 8),
		await mergeBit(data[3], data[2], 8),
		16,
	);
	return store;
};

export const offline_msg_info = async (data, serial) => {
	var store = {};
	store["current_index_timestamp"] = await mergeBit(
		await mergeBit(data[3], data[2], 8),
		await mergeBit(data[1], data[0], 8),
		16,
	);
	// store["current_index"] = data[4];
	// store["least_index"] = data[5];
	// store["time_sync_request"] = await splitSingleBit(data[6], 0);
	return store;
};
export const gysr_analytics_data = async (data) => {
	var store = {};
	store["idx_number"] = data[0];
	if (data[0] == 0) {
		store["max_temperature"] = data[1];
		store["temperature_inc_rate"] = data[2];
	}
	if (data[0] == 1) {
		store["min_temperature"] = data[1];
		store["max_temperature"] = data[2];
		store["temperature_dec_rate"] = data[3];
	}
	if (data[0] == 2) {
		store["heating_duration"] = data[1];
		store["max_energy"] = await mergeBit(data[3], data[2], 8);
	}
	return store;
};

export const connection_authentication = async (data) => {
	var store = {};
	store["key_verified_sts"] = await splitSingleBit(data[0], 0);
	store["prime_mode_enable"] = await splitSingleBit(data[0], 1);
	store["sts"] = data[1];
	return store;
};

export const server_cert_file = async (data) => {
	var store = {};
	if (setorquery == 1) {
		store["err_type"] = await get_byte_nbits(data[0], 2, 3);
		store["srv_certi_sts"] = await get_byte_nbits(data[0], 0, 2);
		store["err_code"] = await mergeBit(
			await mergeBit(
				await mergeBit(data[7], data[6], 8),
				await mergeBit(data[5], data[4], 8),
				16,
			),
			await mergeBit(
				await mergeBit(data[3], data[2], 8),
				await mergeBit(data[1], data[0], 8),
				16,
			),
			32,
		);
	} else {
		store["write_sts"] = await get_byte_nbits(data[0], 0, 1);
		store["resp_sts"] = await get_byte_nbits(data[0], 1, 2);
		store["denied_time"] = await get_byte_nbits(data[0], 3, 3);
		store["cert_type"] = await get_byte_nbits(data[0], 6, 2);
		store["app_id"] = data[2];
	}
	// store['prime_mode_enable'] = await splitSingleBit(data[0], 1);
	return store;
};
export const admin_provisioning = async (data, msginfo) => {
	var store = {};
	var l = await splitSingleBit(data[0], 0);
	var m = await splitSingleBit(data[0], 1);
	if (l === false && m === false) {
		store["status_falied"] = true;
	} else if (l === false && m === true) {
		store["remove_success"] = true;
	} else if (l === true && m === false) {
		store["added_success"] = true;
	}
	store["app_id"] = data[1];
	return store;
};

export const frimwareUpdateInfo = async (data, msginfo) => {
	var store = {};
	if (msginfo == 1) {
		// set command response
		store["update_sts"] = data[0];
		store["app_id"] = data[1];
		store["ota_app_id"] = data[2];
		// 0-success 1-dervied key not found 2- key not found , 3- invalid keys, 4- version less ,
		return store;
	} else {
		return 0;
	}
};

export const binaryDownloadDataMsg = async (data, msginfo) => {
	var store = {};
	store["next_seg_num_req"] = await mergeBit(data[1], data[0], 8);
	store["upd_firm_sts"] = data[2];
	store["app_id"] = data[3];
	return store;
};
export const updatedFirmwareStatus = async (data, msginfo) => {
	var store = {};
	store["last_updsync_time"] = await mergeBit(
		await mergeBit(data[3], data[2], 8),
		await mergeBit(data[1], data[0], 8),
		16,
	);
	store["upd_firm_sts"] = data[4]; // 0- success , 1- failure
	var major = await splitBit(data[5], 4);
	var minor = await splitBit(data[6], 4);
	store["cur_firm_vrs"] = [major[1], minor[1]].join(".");
	store["app_id"] = data[7];
	store["protuct_type"] = data[8];
	store["build_number"] = await mergeBit(data[10], data[9], 8);
	return store;
};

export const security_Info = async (data, msginfo) => {
	var store = {};
	if (msginfo == 1) {
		store["app_id"] = data[0];
		store["handshake_status"] = data[1];
	} else {
	}
	return store;
};

export const pukPinVerificationFunc = async (data) => {
	var store = {};
	store["puk_pin_success"] = await splitSingleBit(data[0], 0);
	store["wrong_enter_count;"] = data[1];
	store["app_id"] = data[2];

	return store;
};

export const connectivityLimitationNotify = async (data) => {
	var store = {};
	store["flow_ctrl_ste"] = data[0];
	store["alwd_msg_per_sec"] = data[1];
	store["wait_time"] = data[2];
	store["next_possible_resume_min_time"] = await mergeBit(data[4], data[3], 8);
	store["reason"] = data[5];
	store["con_lim_not_time"] = await mergeBit(
		await mergeBit(data[9], data[8], 8),
		await mergeBit(data[7], data[6], 8),
		16,
	);
	return store;
};

export const wifi_ota_checkResp = async (data) => {
	var store = {};
	store["ota_init_sts"] = data[0];
	store["skt_open_dur"] = await mergeBit(data[2], data[1], 8);
	return store;
};

export const wifi_ota_initResp = async (data) => {
	var store = {};
	store["ota_init_sts"] = data[0];
	return store;
};

export const auto_OnOff_Temperature_DecodeFunction = async (data) => {
	var store = {};
	store["auto_on_enable"] = await splitSingleBit(data[0], 0);
	store["auto_off_enable"] = await splitSingleBit(data[0], 1);
	store["schedule_overide_for_auto_on_off"] = await splitSingleBit(data[0], 2);
	store["high_temp_threshold"] = data[1];
	store["low_temp_threshold"] = data[2];

	return store;
};

export const Energy_driver_Config_parameter_res = async (data) => {
	var store = {};
	store["low_volt_thrs"] = data[0];
	store["high_volt_thrsh"] = await mergeBit(data[2], data[1], 8);
	if (data[3] === 0) {
		store["enable_low_volt"] = 0;
		store["enable_high_volt"] = 0;
	} else if (data[3] === 1) {
		store["enable_low_volt"] = 1;
		store["enable_high_volt"] = 0;
	} else if (data[3] === 2) {
		store["enable_low_volt"] = 0;
		store["enable_high_volt"] = 1;
	} else if (data[3] === 3) {
		store["enable_low_volt"] = 1;
		store["enable_high_volt"] = 1;
	}

	store["enrg_id"] = data[4];
	return store;
};

export const smart_Panel_session_decode = async (data, msginfo) => {
	var store = {};
	store["relay_start_time"] = await mergeBit(
		await mergeBit(data[3], data[2], 8),
		await mergeBit(data[1], data[0], 8),
		16,
	);
	store["total_energy"] = await mergeBit(
		await mergeBit(data[7], data[6], 8),
		await mergeBit(data[5], data[4], 8),
		16,
	);
	store["partial_session_flag"] = await splitSingleBit(data[8], 0);
	store["complete_session_flag"] = await splitSingleBit(data[8], 1);
	// store["session_id"] = await get_byte_nbits(data[8], 2, 6);
	store["rly_id"] = await getSetBitPositionOrArray(await mergeBit(data[10], data[9], 8));
	store["enrg_id"] = data[11];
	store["duration"] = await mergeBit(
		await mergeBit(data[15], data[14], 8),
		await mergeBit(data[13], data[12], 8),
		16,
	);
	store["active_duration"] = await mergeBit(
		await mergeBit(data[19], data[18], 8),
		await mergeBit(data[17], data[16], 8),
		16,
	);

	return store;
};

export const Panel_Compatibility_Info = async (data) => {
	let store = {};
	console.warn("daataaaaaaaaaaa", JSON.stringify(data));
	store["no_pwr_src_support"] = await getSetBitPositions(data[0]); // raw how many
	store["no_inv_pwr_src_support"] = await getSetBitPositions(data[1]); //how many inverter
	store["src_rly"] = await getSetBitPositions(await mergeBit(data[3], data[2], 8)); //number of relays
	store["inv_rly"] = await getSetBitPositions(await mergeBit(data[5], data[4], 8)); //number of inv relays
	store["node_type"] = data[6];
	let tempIndex = 0;
	let Maxrelays = store["src_rly"].length + store["inv_rly"].length;
	for (let i = 1; i <= 6; i++) {
		const dataIndex = 7 + (i - 1) * 2;
		tempIndex = dataIndex + 1;
		store[`relay_current_rating_relay_${i}`] = await mergeBit(
			data[dataIndex + 1],
			data[dataIndex],
			8,
		);
	}
	console.error("temeeeeeeeee", JSON.stringify(tempIndex));
	tempIndex = tempIndex + 1;
	let Energy_Length =
		store["no_pwr_src_support"].length + store["no_inv_pwr_src_support"].length;
	for (let i = 1; i <= 6; i++) {
		const index = tempIndex + i - 1;
		store[`max_curr_capacity_pwr_src_${i}`] = data[index];
	}
	store["rly_dmr_fan_spt"] = await getSetBitPositions(data[25]);
	console.warn(
		"theeeeeeeeeeee",
		// await mergeBit(data[29], data[28], 8),
		JSON.stringify(await mergeBit(data[27], data[26], 8)),
	);
	const therm_feature_value = await mergeBit(data[29], data[28], 8);
	store["therm_feature"] = await getSetBitPositions(65535);
	// store["therm_feature"] = await getSetBitPositions(therm_feature_value);
	store["mode_selection"] = data[30];
	store["sens_connected"] = await getSetBitPositions(await mergeBit(data[32], data[31], 8));
	store["sens_support_rly"] = await getSetBitPositions(data[33]);

	return store;
};

export const thermo_stat_settings = async (data) => {
	let store = {};
	store["hvac_mode"] = data[0];
	store["fan_speed"] = data[1];
	store["set_point"] = await mergeBit(data[3], data[2], 8);
	store["cooling_valve"] = await splitSingleBit(data[4], 0);
	store["eco_mode"] = await splitSingleBit(data[4], 1);
	store["sleep_mode"] = await splitSingleBit(data[4], 2);
	store["low_temp_protect"] = await splitSingleBit(data[4], 3);
	store["fan_post_run"] = await splitSingleBit(data[4], 4);
	store["auto_fan"] = await splitSingleBit(data[4], 5);
	store["display_temp_sel"] = await splitSingleBit(data[4], 6);
	store["button_lock"] = await splitSingleBit(data[4], 7);
	store["hvac_on_off"] = await splitSingleBit(data[4], 8);
};

export const testMessage = async (data) => {
	var store = {};
	store["msg_len"] = await mergeBit(data[1], data[0], 8);
	store["msg_type"] = data[2];
	store["num_pkt_req"] = data[3];
	store["message"] = await bin2String(data.slice(4, 9));
	return store;
};

export const server_cert_file_resp = async (data, set_query) => {
	var store = {};
	if (set_query == 1) {
		store["write_sts"] = await get_byte_nbits(data[0], 0, 1);
		store["resp_sts"] = await get_byte_nbits(data[0], 1, 2);
		store["denied_time"] = await get_byte_nbits(data[0], 3, 3);
		store["cert_type"] = await get_byte_nbits(data[0], 6, 2);
		store["app_id"] = data[1];
		store["is_set_res"] = true;
	} else {
		store["err_type"] = await get_byte_nbits(data[0], 2, 3);
		store["srv_certi_sts"] = await get_byte_nbits(data[0], 0, 2);
		store["err_code"] = await mergeBit(data[2], data[1], 8);
		store["is_set_res"] = false;
	}
	return store;
};

/**
 * @description This function used to update the periodic data update 
  @param {} data
  @param {} ParameterID 1 (voltage, current,power)  
  @param {} ParameterID 2 (temperature) 
  @param {} ParameterID 3 (flow rate) 
 * @returns 
 */
export const periodic_status_decode = async (data) => {
	var store = {};
	var parameterID = data[0];
	store["parameterID"] = data[0];
	if (parameterID == 1) {
		store["voltage"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["current"] = await mergeBit(data[6], data[5], 8);
		store["power"] = await mergeBit(data[8], data[7], 8);
		store["rly_sts"] = await splitSingleBit(data[9], 0);
		store["energyIC_prd_time"] = await mergeBit(
			await mergeBit(data[15], data[14], 8),
			await mergeBit(data[13], data[12], 8),
			16,
		);
	} else if (parameterID == 2) {
		store["temp"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["temp_prd_time"] = await mergeBit(
			await mergeBit(data[11], data[10], 8),
			await mergeBit(data[9], data[8], 8),
			16,
		);
	} else if (parameterID == 3) {
		store["flow_rate"] = await mergeBit(data[2], data[1], 8);
		store["motor_id"] = data[3];
		store["flow_prd_time"] = await mergeBit(
			await mergeBit(data[7], data[6], 8),
			await mergeBit(data[5], data[4], 8),
			16,
		);
	} else if (parameterID == 4) {
		store["relay_start_time"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		var a = await mergeBit(data[6], data[5], 8);
		a = await splitBit(a, 15);
		store["duration"] = a[1];
		store["next_session"] = a[0];
		store["total_energy"] = await mergeBit(data[8], data[7], 8);
		store["app_id"] = data[9];
		store["ses_strt_temp"] = await mergeBit(data[12], data[11], 8);
		store["ses_stop_temp"] = await mergeBit(data[14], data[13], 8);
	} else if (parameterID == 5) {
		store["smoke_detector"] = data[1];
	} else if (parameterID == 6) {
		store["voltage"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["current"] = await mergeBit(data[6], data[5], 8);
		store["power"] = await mergeBit(data[8], data[7], 8);
		store["rly_sts"] = data[9];
		store["src_supp_rly_id"] = data[10];
		store["energyIC_prd_time"] = await mergeBit(
			await mergeBit(data[14], data[13], 8),
			await mergeBit(data[12], data[11], 8),
			16,
		);
		store["enrg_id"] = 1;
	} else if (parameterID == 7) {
		store["voltage"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["current"] = await mergeBit(data[6], data[5], 8);
		store["power"] = await mergeBit(data[8], data[7], 8);
		store["rly_sts"] = data[9];
		store["src_supp_rly_id"] = data[10];
		store["energyIC_prd_time"] = await mergeBit(
			await mergeBit(data[14], data[13], 8),
			await mergeBit(data[12], data[11], 8),
			16,
		);
		store["enrg_id"] = 2;
	} else if (parameterID == 8) {
		store["voltage"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["current"] = await mergeBit(data[6], data[5], 8);
		store["power"] = await mergeBit(data[8], data[7], 8);
		store["rly_sts"] = data[9];
		store["src_supp_rly_id"] = data[10];
		store["energyIC_prd_time"] = await mergeBit(
			await mergeBit(data[14], data[13], 8),
			await mergeBit(data[12], data[11], 8),
			16,
		);
		store["enrg_id"] = 3;
	} else if (parameterID == 9) {
		store["voltage"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["current"] = await mergeBit(data[6], data[5], 8);
		store["power"] = await mergeBit(data[8], data[7], 8);
		store["rly_sts"] = data[9];
		store["src_supp_rly_id"] = data[10];
		store["energyIC_prd_time"] = await mergeBit(
			await mergeBit(data[14], data[13], 8),
			await mergeBit(data[12], data[11], 8),
			16,
		);
		store["enrg_id"] = 4;
	} else if (parameterID == 10) {
		store["voltage"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["current"] = await mergeBit(data[6], data[5], 8);
		store["power"] = await mergeBit(data[8], data[7], 8);
		store["rly_sts"] = data[9];
		store["src_supp_rly_id"] = data[10];
		store["energyIC_prd_time"] = await mergeBit(
			await mergeBit(data[14], data[13], 8),
			await mergeBit(data[12], data[11], 8),
			16,
		);
		store["enrg_id"] = 5;
	} else if (parameterID == 11) {
		store["voltage"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["current"] = await mergeBit(data[6], data[5], 8);
		store["power"] = await mergeBit(data[8], data[7], 8);
		store["rly_sts"] = data[9];
		store["src_supp_rly_id"] = data[10];
		store["energyIC_prd_time"] = await mergeBit(
			await mergeBit(data[14], data[13], 8),
			await mergeBit(data[12], data[11], 8),
			16,
		);
		store["enrg_id"] = 6;
	}

	// else if (parameterID == 12) {
	// 	store["R_phase_voltage"] = await mergeBit(
	// 		await mergeBit(data[4], data[3], 8),
	// 		await mergeBit(data[2], data[1], 8),
	// 		16,
	// 	);
	// 	store["R_phase_current"] = await mergeBit(data[6], data[5], 8);
	// 	store["R_phase_power"] = await mergeBit(data[8], data[7], 8);

	// 	store["Y_phase_voltage"] = await mergeBit(
	// 		await mergeBit(data[12], data[11], 8),
	// 		await mergeBit(data[10], data[9], 8),
	// 		16,
	// 	);
	// 	store["Y_phase_current"] = await mergeBit(data[14], data[13], 8);
	// 	store["Y_phase_power"] = await mergeBit(data[16], data[15], 8);

	// 	store["B_phase_voltage"] = await mergeBit(
	// 		await mergeBit(data[20], data[19], 8),
	// 		await mergeBit(data[18], data[17], 8),
	// 		16,
	// 	);
	// 	store["B_phase_current"] = await mergeBit(data[22], data[21], 8);
	// 	store["B_phase_power"] = await mergeBit(data[24], data[23], 8);

	// 	store["energyIC_prd_time"] = await mergeBit(
	// 		await mergeBit(data[28], data[27], 8),
	// 		await mergeBit(data[26], data[25], 8),
	// 		16,
	// 	);
	// }
	else if (parameterID == 12) {
		// R Phase
		store["R_phase_voltage"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["R_phase_current"] = await mergeBit(data[6], data[5], 8);

		// Y Phase
		store["Y_phase_voltage"] = await mergeBit(
			await mergeBit(data[10], data[9], 8),
			await mergeBit(data[8], data[7], 8),
			16,
		);
		store["Y_phase_current"] = await mergeBit(data[12], data[11], 8);

		// B Phase
		store["B_phase_voltage"] = await mergeBit(
			await mergeBit(data[16], data[15], 8),
			await mergeBit(data[14], data[13], 8),
			16,
		);
		store["B_phase_current"] = await mergeBit(data[18], data[17], 8);

		store["Active_power"] = await mergeBit(
			await mergeBit(data[22], data[21], 8),
			await mergeBit(data[20], data[19], 8),
			16,
		);
		store["Reactive_power"] = await mergeBit(
			await mergeBit(data[26], data[25], 8),
			await mergeBit(data[24], data[23], 8),
			16,
		);

		store["Power_factor"] = await mergeBit(data[28], data[27], 8);
		store["frequency"] = await mergeBit(data[30], data[29], 8);

		store["rly_sts"] = data[31];

		store["energyIC_prd_time"] = await mergeBit(
			await mergeBit(data[35], data[34], 8),
			await mergeBit(data[33], data[32], 8),
			16,
		);

		store["R_phase_Active_power"] = await mergeBit(
			await mergeBit(data[39], data[38], 8),
			await mergeBit(data[37], data[36], 8),
			16,
		);
		store["Y_phase_Active_power"] = await mergeBit(
			await mergeBit(data[43], data[42], 8),
			await mergeBit(data[41], data[40], 8),
			16,
		);
		store["B_phase_Active_power"] = await mergeBit(
			await mergeBit(data[47], data[46], 8),
			await mergeBit(data[45], data[44], 8),
			16,
		);

		store["R_phase_reactive_power"] = await mergeBit(
			await mergeBit(data[51], data[50], 8),
			await mergeBit(data[49], data[48], 8),
			16,
		);
		store["Y_phase_reactive_power"] = await mergeBit(
			await mergeBit(data[55], data[54], 8),
			await mergeBit(data[53], data[52], 8),
			16,
		);
		store["B_phase_reactive_power"] = await mergeBit(
			await mergeBit(data[59], data[58], 8),
			await mergeBit(data[57], data[56], 8),
			16,
		);

		store["R_phase_Power_factor"] = await mergeBit(data[61], data[60], 8);
		store["Y_phase_Power_factor"] = await mergeBit(data[63], data[62], 8);
		store["B_phase_Power_factor"] = await mergeBit(data[65], data[64], 8);
	} else if (parameterID == 13) {
		// store["LTE_WIFI_status"] = data[1];
		// store["sign_indication"] = data[2];
		// store["Signal_strength"] = data[3];
		store["room_temp"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["coil_temp"] = await mergeBit(
			await mergeBit(data[8], data[7], 8),
			await mergeBit(data[6], data[5], 8),
			16,
		);
		store["humidity"] = await mergeBit(data[10], data[9], 8);
	} else if (parameterID == 14) {
		store["co_sensor_value"] = await mergeBit(
			await mergeBit(data[4], data[3], 8),
			await mergeBit(data[2], data[1], 8),
			16,
		);
		store["humidity_sensor_value"] = await mergeBit(
			await mergeBit(data[8], data[7], 8),
			await mergeBit(data[6], data[5], 8),
			16,
		);
		store["air_quality_sensor_value"] = await mergeBit(
			await mergeBit(data[12], data[11], 8),
			await mergeBit(data[10], data[9], 8),
			16,
		);
		store["noise_sensor_value"] = await mergeBit(
			await mergeBit(data[16], data[15], 8),
			await mergeBit(data[14], data[13], 8),
			16,
		);
		let sensor_current_status = await mergeBit(data[18], data[17], 8);
		store["co_sensor_sts"] = await mergeTwoBit(sensor_current_status, 0, 1);
		store["humidity_sensor_sts"] = await mergeTwoBit(sensor_current_status, 2, 3);
		store["air_quality_sensor_sts"] = await mergeTwoBit(sensor_current_status, 4, 5);
		store["noise_sensor_sts"] = await mergeTwoBit(sensor_current_status, 6, 7);
	}

	return store;
};

/**
   * @description This function used to update the user control parameters  
    @param {} data
    @param {} ParameterID 1 Auto ON OFF feature 
    @param {} ParameterID 2 Geyser config 
    @param {} ParameterID 3 Appliance curr config
    @param {} parameterID 4 POWER_LED Quiet mode
   * @returns 
   */
export const user_control_parameter = async (data) => {
	var store = {};
	var parameterID = data[0];
	store["parameterID"] = data[0];
	if (parameterID == 1) {
		store["auto_onoff_enable"] = await splitSingleBit(data[1], 0);
		store["sch_ovr_auto_onoff"] = await splitSingleBit(data[1], 1);
		store["high_temp_thrs"] = data[2];
		store["low_temp_thrs"] = await data[3];
	} else if (parameterID == 2) {
		store["htr_stg_capty"] = data[1];
	} else if (parameterID == 3) {
		store["appl_max_curr"] = data[1];
	} else if (parameterID == 4) {
		store["dev_led_quiet_mode"] = await splitSingleBit(data[1], 0);
	} else {
	}
	return store;
};

export const deviceIPDecode = async (data) => {
	let store = {};
	store["device_ip_address"] = await ip_decode(data.slice(0, 4));
	return store;
};

export const Energy_Saving_Decode = async (data) => {
	let store = {};
	store["energy_config_mode"] = data[0];
	store["initial_dur"] = data[1];
	store["rly_off_dur"] = data[2];
	store["rly_on_dur"] = data[3];
	store["low_tmp"] = data[4];
	store["high_tmp"] = data[5];
	return store;
};

/**
	* 
	* @param {*} data 
	* @param {*} set_query 
	@description 0: Name: SUCCESS; Description: SCS set successfully and applied immediately (relay ON); Device Behavior: Applied instantly; App Action: Show success  
1: Name: ERROR_INVALID_RELAY_ID; Description: Invalid relay ID from app; Device Behavior: Command ignored, response sent; App Action: Show error  
2: Name: SUCCESS_DEFERRED; Description: SCS set when relay OFF; Device Behavior: Stored, applied on next ON; App Action: Show pending  
3: Name: ERROR_INVALID_SCS; Description: Invalid/unsupported SCS value e.g >100; Device Behavior: Command rejected; App Action: Validation error
	* @returns 
	*/
export const dimmer_fan_control_feature_decode = async (data, set_query) => {
	let store = {};
	if (set_query == 1) {
		store["response_sts"] = data[0];
		store["rly_sts"] = data[1];
		store["rly_id"] = data[2];
	} else {
		store["rly_id"] = data[0];
		store["current_level"] = data[1];
		store["app_id"] = data[2];
		store["percent_type"] = data[3];
		store["qry_not"] = data[4];
	}

	return store;
};

export const thermostat_settings_decode = async (data, set_query) => {
	let store = {};
	if (set_query == 1) {
		let settings_status = await mergeBit(data[1], data[0], 8);
		store["hvac_mode_sts"] = await splitSingleBit(settings_status, 0);
		store["fan_speed_sts"] = await splitSingleBit(settings_status, 1);
		store["setpoint_sts"] = await splitSingleBit(settings_status, 2);
		store["cooling_valve_sts"] = await splitSingleBit(settings_status, 3);
		store["eco_mode_sts"] = await splitSingleBit(settings_status, 4);
		store["sleep_mode_sts"] = await splitSingleBit(settings_status, 5);
		store["low_temp_protect_sts"] = await splitSingleBit(settings_status, 6);
		store["display_temp_sel_sts"] = await splitSingleBit(settings_status, 7);
		store["button_lock_sts"] = await splitSingleBit(settings_status, 8);
		store["hvac_on_off_sts"] = await splitSingleBit(settings_status, 9);
	} else {
		store["hvac_mode_sts"] = data[0];
		store["fan_speed_sts"] = data[1];
		store["setpoint_sts"] = await mergeBit(data[3], data[2], 8);
		store["low_temp_protect_sts"] = await mergeBit(data[5], data[4], 8);
		store["cooling_valve_sts"] = await splitSingleBit(data[6], 0);
		store["eco_mode_sts"] = await splitSingleBit(data[6], 1);
		store["sleep_mode_sts"] = await splitSingleBit(data[6], 2);
		store["low_temp_toggle"] = await splitSingleBit(data[6], 3);
		store["display_temp_sel_sts"] = await splitSingleBit(data[6], 4);
		store["button_lock_sts"] = await splitSingleBit(data[6], 5);
		store["param_id"] = await mergeBit(data[8], data[7], 8);
	}

	return store;
};

export const three_phase_user_number_config_decode = async (data, set_query) => {
	let store = {};

	if (set_query == 1) {
		store["user_index"] = data[0];
		store["status"] = data[1];
		store["app_id"] = data[2];
	} else {
		// store["user_index"] = data[0];

		/* -------- USER 1 -------- */
		store["country_code_no1"] = await mergeBit(data[2], data[1], 8);
		store["mobile_no_1"] = await mergeUint64FromBytes(
			data[3],
			data[4],
			data[5],
			data[6],
			data[7],
			data[8],
			data[9],
			data[10],
		);
		store["mobile_no_1_index"] = await splitSingleBit(data[0], 0);

		/* -------- USER 2 -------- */
		store["country_code_no2"] = await mergeBit(data[12], data[11], 8);
		store["mobile_no_2"] = await mergeUint64FromBytes(
			data[13],
			data[14],
			data[15],
			data[16],
			data[17],
			data[18],
			data[19],
			data[20],
		);
		store["mobile_no_2_index"] = await splitSingleBit(data[0], 1);

		/* -------- USER 3 -------- */
		store["country_code_no3"] = await mergeBit(data[22], data[21], 8);
		store["mobile_no_3"] = await mergeUint64FromBytes(
			data[23],
			data[24],
			data[25],
			data[26],
			data[27],
			data[28],
			data[29],
			data[30],
		);
		store["mobile_no_3_index"] = await splitSingleBit(data[0], 2);

		/* -------- USER 4 -------- */
		store["country_code_no4"] = await mergeBit(data[32], data[31], 8);
		store["mobile_no_4"] = await mergeUint64FromBytes(
			data[33],
			data[34],
			data[35],
			data[36],
			data[37],
			data[38],
			data[39],
			data[40],
		);
		store["mobile_no_4_index"] = await splitSingleBit(data[0], 3);

		/* -------- USER 5 -------- */
		store["country_code_no5"] = await mergeBit(data[42], data[41], 8);
		store["mobile_no_5"] = await mergeUint64FromBytes(
			data[43],
			data[44],
			data[45],
			data[46],
			data[47],
			data[48],
			data[49],
			data[50],
		);
		store["mobile_no_5_index"] = await splitSingleBit(data[0], 4);

		store["app_id"] = data[51];
	}

	return store;
};

// export const three_phase_device_sim_config_decode = async (data, set_query) => {
// 	let store = {};
// 	if (set_query == 1) {
// 		store["auth_response"] = data[0];
// 		store["app_id"] = data[1];
// 	} else {
// 	}

// 	return store;
// };

export const three_phase_device_sim_config_decode = async (data, set_query) => {
	let store = {};
	store["sim_status"] = data[0];
	store["reason"] = data[1];
	store["app_id"] = data[2];
	store["call_sms_enable"] = data[3];
	store["qry_not"] = data[4];
	return store;
};

export const periodic_notify_set_msg_decode = async (data, set_query) => {
	let store = {};

	let parameterID = data[0];
	store["parameterID"] = parameterID;

	switch (parameterID) {
		case 1: {
			store["periodic_time_sec"] = await mergeBit(data[2], data[1], 8);
			store["notify_on_change_only"] = await splitSingleBit(data[3], 0);
			store["threshold_vol_value"] = data[4];
			store["threshold_curr_value"] = await mergeBit(data[6], data[5], 8);
			store["threshold_power_value"] = data[7];
			break;
		}
		case 2: {
			store["threshold_temp_value"] = data[1];
			break;
		}
		case 3: {
			store["threshold_flowrate_value"] = await mergeBit(data[2], data[1], 8);
			break;
		}
		case 4: {
			store["flow_session_dur"] = data[1];
			store["max_volume_usg"] = data[2];
			break;
		}
		case 5: {
			store["threshold_set_bit"] = data[1];
			store["low_voltage_value"] = await mergeBit(data[3], data[2], 8);
			store["high_voltage_value"] = await mergeBit(data[5], data[4], 8);
			store["energy_id"] = data[6];
			break;
		}
		case 6: {
			store["threshold_set_bit"] = data[1];

			// FIX: device sends integer × 100 — divide to restore float amps
			const minRaw = await mergeBit(data[3], data[2], 8);
			const maxRaw = await mergeBit(data[5], data[4], 8);
			store["minimum_current_threshold"] = parseFloat((minRaw / 100).toFixed(2));
			store["max_current_threshold"] = parseFloat((maxRaw / 100).toFixed(2));

			store["motor_id"] = data[6];
			break;
		}
		case 7: {
			store["enable_disable_bit"] = data[1]; // 1 = enabled, 0 = disabled
			store["motor_id"] = data[2];
			break;
		}
		case 8: {
			store["enable_disable_bit"] = data[1]; // 1 = enabled, 0 = disabled
			store["motor_id"] = data[2];
			break;
		}
		default:
			break;
	}

	console.log("periodic_notify_set_msg_decode ~ store:", store);
	return store;
};

export const device_log_msg = async (data) => {
	var store = {};
	var len = await mergeBit(data[1], data[0], 8);
	store["msg_log_buf_len"] = len;
	store["msg_log_buf"] = await bin2String(data.slice(1, len + 1));
	return store;
};
