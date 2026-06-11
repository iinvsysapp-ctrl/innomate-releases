// import {
// 	about_geezer_decode,
// 	ACK_Exit_pairing_mode,
// 	BLE_provisioning,
// 	connectivity_priority,
// 	device_AP_provisioning,
// 	device_info_decode,
// 	device_STA_provisioning,
// 	energy_status_decode,
// 	factory_defaults_decode,
// 	geezer_malfunction_recovery_decode,
// 	geezer_session_decode,
// 	geezer_status_decode,
// 	instant_on_off_decode,
// 	Mdns,
// 	periodic_status_decode,
// 	phase2_calibratrion_setting_decode,
// 	router_connection_status,
// 	schedule_config_decode,
// 	server_provisioning,
// 	smart_plug_calibration_setting_decode,
// 	socket_periodic_status_decode,
// 	usage_session_decode,
// 	user_config_decode,
// 	wifi_config_decode,
// 	geyser_anlytics_data,
// 	current_device_status,
// 	app_id,
// 	device_Power_On,
// 	relay_on_off_status,
// 	offline_msg_info,
// 	connection_authentication,
// 	admin_provisioning,
// 	frimwareUpdateInfo,
// 	binaryDownloadDataMsg,
// 	updatedFirmwareStatus,
// 	pukPinVerificationFunc,
// 	security_Info,
// 	timeConfig,
// 	connectivityLimitationNotify,
// 	wifi_ota_checkResp,
// 	wifi_ota_initResp,
// 	auto_OnOff_Temperature_DecodeFunction,
// 	Energy_driver_Config_parameter_res,
// 	testMessage,
// 	server_cert_file_resp,
// 	Communication_notify,
// 	user_control_parameter,
// 	deviceIPDecode,
// 	Energy_Saving_Decode,
// 	Panel_Compatibility_Info,
// 	smart_Panel_session_decode,
// 	lock_mode_decode,
// 	dimmer_fan_control_feature_decode,
// 	three_phase_user_number_config_decode,
// 	three_phase_device_sim_config_decode,
// 	thermostat_settings_decode,
// } from "./decodeMessageFunction";

// export const decodeMessageSwitch = async (msg, isPairing) => {
// 	switch (msg.id) {
// 		case 0:
// 			var data = await device_STA_provisioning(msg.data);
// 			break;
// 		case 1:
// 			var data = await device_AP_provisioning(msg.data);
// 			break;
// 		case 2:
// 			var data = await BLE_provisioning(msg.data);
// 			break;
// 		case 3:
// 			var data = await server_provisioning(msg.data);
// 			break;
// 		case 4:
// 			var data = await Mdns(msg.data);
// 			break;
// 		case 5:
// 			var data = await connectivity_priority(msg.data);
// 			break;
// 		case 6:
// 			var data = await router_connection_status(msg.data);
// 			break;
// 		case 7:
// 			var data = await pukPinVerificationFunc(msg.data, msg.set_query);
// 			break;
// 		case 8:
// 			var data = await Communication_notify(msg.data);
// 			break;
// 		case 9:
// 			var data = await ACK_Exit_pairing_mode(msg.data);
// 			break;
// 		// case 10:
// 		//  var data = await phase2_calibratrion_setting_decode(msg.data);
// 		//  break;
// 		case 11:
// 			var data = await factory_defaults_decode(msg.data, isPairing);
// 			break;
// 		case 12:
// 			var data = await device_info_decode(msg.data, msg.set_query);
// 			break;
// 		case 13:
// 			var data = await app_id(msg.data, msg.set_query);
// 			break;
// 		case 14:
// 			var data = await wifi_config_decode(msg.data, msg.set_query);
// 			break;
// 		case 15:
// 			var data = await device_log_msg(msg.data, msg.set_query);
// 			break;
// 		case 16:
// 			var data = await device_Power_On(msg.data);
// 			break;
// 		case 17:
// 			var data = await timeConfig(msg.data, msg.set_query, msg.serialNo);
// 			break;
// 		case 18:
// 			var data = await instant_on_off_decode(msg.data, msg.set_query);
// 			break;
// 		case 19:
// 			var data = await schedule_config_decode(msg.data, msg.set_query);
// 			break;
// 		case 20:
// 			var data = await energy_status_decode(msg.data);
// 			break;
// 		// case 21:
// 		//   var data = await socket_periodic_status_decode(msg.data);
// 		//   break;
// 		case 22:
// 			var data = await lock_mode_decode(msg.data);
// 			break;
// 		// case 23:
// 		//   var data = await current_device_status(msg.data, msg.serialNo);
// 		//   break;
// 		case 24:
// 			var data = await geezer_session_decode(msg.data);
// 			break;
// 		case 25:
// 			var data = await geezer_malfunction_recovery_decode(msg.data, msg.set_query, msg.serialNo);
// 			break;
// 		case 26:
// 			var data = await offline_msg_info(msg.data, msg.serialNo);
// 			break;
// 		case 27:
// 			var data = await smart_Panel_session_decode(msg.data);
// 			break;
// 			// case 28:
// 			//   var data = await user_config_decode(msg.data);
// 			//   break;
// 			// case 29:
// 			//   var data = await geezer_status_decode(msg.data);
// 			break;
// 		// case 30:
// 		//   var data = await periodic_status_decode(msg.data);
// 		//   break;
// 		case 31:
// 			var data = await usage_session_decode(msg.data);
// 			break;
// 		case 32:
// 			var data = await geyser_anlytics_data(msg.data);
// 			break;
// 		case 33:
// 			data = await frimwareUpdateInfo(msg.data, msg.set_query);
// 			break;
// 		case 34:
// 			data = await server_cert_file_resp(msg.data, msg.set_query);
// 			break;
// 		case 35:
// 			var data = await connection_authentication(msg.data);
// 			break;
// 		case 36:
// 			var data = await admin_provisioning(msg.data, msg.set_query);
// 			break;
// 		case 37:
// 			data = await binaryDownloadDataMsg(msg.data, msg.set_query);
// 			break;
// 		case 38:
// 			data = await updatedFirmwareStatus(msg.data);
// 			break;
// 		case 39:
// 			var data = await security_Info(msg.data, msg.set_query);
// 			break;
// 		case 40:
// 			var data = await connectivityLimitationNotify(msg.data);
// 			break;
// 		case 42:
// 			var data = await testMessage(msg.data);
// 			break;
// 		case 43:
// 			var data = await wifi_ota_checkResp(msg.data);
// 			break;
// 		case 44:
// 			var data = await wifi_ota_initResp(msg.data);
// 			break;
// 		case 45:
// 			var data = await auto_OnOff_Temperature_DecodeFunction(msg.data);
// 			break;
// 		case 46:
// 			var data = await current_device_status(msg.data, msg.serialNo);
// 			break;
// 		case 47:
// 			var data = await periodic_status_decode(msg.data);
// 			break;
// 		case 48:
// 			var data = await user_control_parameter(msg.data);
// 			break;
// 		case 68:
// 			var data = await deviceIPDecode(msg.data);
// 			break;
// 		case 69:
// 			var data = await Energy_Saving_Decode(msg.data);
// 			break;
// 		// case 61:
// 		//   var data = await Energy_driver_Config_parameter_res(msg.data);
// 		//   break;
// 		case 61:
// 			var data = await Energy_driver_Config_parameter_res(msg.data);
// 			break;
// 		case 72:
// 			var data = await Panel_Compatibility_Info(msg.data);
// 			break;
// 		case 80:
// 			var data = await dimmer_fan_control_feature_decode(msg.data, msg.set_query);
// 			break;

// 		case 81:
// 			var data = await three_phase_user_number_config_decode(msg.data, msg.set_query);
// 			break;
// 		case 82:
// 			var data = await three_phase_device_sim_config_decode(msg.data, msg.set_query);
// 			break;
// 		case 84:
// 			var data = await thermostat_settings_decode(msg.data, msg.set_query);
// 			break;
// 	}

// 	return data;
// };
