// import { panel_cofiguration } from "../../commonfunction/functionjson.js";
import { mergeBit, splitBit } from "../../helper.js";
import {
	about_geezer_encode,
	ACK_exit_pairing_mode,
	app_id_status,
	BLE_provisioning,
	connectivity_priority,
	current_devicestatus,
	device_AP_provisioning,
	device_info_encode,
	device_STA_provisioning,
	energy_status_parameter_encode,
	factory_defaults_encode,
	geezer_malfunction_recovery_encode,
	geezer_session_status_encode,
	geezer_status_parameter_encode,
	geyser_malfunc_recovery,
	instant_on_off_encode,
	Mdns,
	periodic_status_parameter_encode,
	router_connection_status,
	scheduleconfig,
	server_provisioning,
	socket_periodic_status_parameter_encode,
	time_config_encode,
	usage_session_status_encode,
	user_config_encode,
	relay_on_off_status,
	Device_Power_On,
	unpair_device,
	offline_message,
	connection_authentication,
	//  frimwareUpdateInfo,
	serverCertFile,
	binaryDownloadDataMsg,
	updatedFirmwareStatus,
	pukPINverification,
	admin_provisioning,
	security_Information,
	security_Cipher,
	gysr_analytics_data,
	wifiOTA_Check,
	wifiOTA_Init,
	auto_OnOff_Temperature_Function,
	Energy_driver_Config_parameter_function,
	encodeTestMessage,
	Communication_Notify_Encode,
	periodic_status_parameter_func,
	user_control_parameter_func,
	Periodic_notify_set_msg_func,
	get_device_IP,
	energy_saving_feature,
	smokeDetectorEncode,
	panel_encode,
	frimwareUpdateInfo,
	lock_mode_encode,
} from "./encodeMessageFunction.js";

export const encodeMessageSwitch = async (data) => {
	var length_in_word = 4;
	var payload = [];
	var metadata = [];
	switch (data.message) {
		case "instantOnOff":
			var payload = await instant_on_off_encode(data);
			var msg_id = 18;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		//  case "CommunicationNotify":
		//   var payload = await Communication_Notify_Encode(data);
		//   var msg_id = 8;
		//   msg_id = await mergeBit(data.setorquery, msg_id, 7);
		//   var msg_len_in_word = payload.length / length_in_word;
		//   metadata.push(msg_id);
		//   metadata.push(msg_len_in_word);
		//   break;
		case "factorydefault":
			// console.log("data", data);
			// saveConsole(infoLog, "data", data);
			var payload = await factory_defaults_encode(data);
			var msg_id = 11;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "timeconfig":
			var payload = await time_config_encode(data);
			var msg_id = 17;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			// console.log("msg_id 7", msg_id);
			// saveConsole(infoLog, "msg_id 7", msg_id);
			// console.log("msg_len_in_word 7", msg_len_in_word);
			// saveConsole(infoLog, "msg_len_in_word 7", msg_len_in_word);
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		// case "aboutgeezer":
		// 	var payload = await about_geezer_encode(data);
		// 	var msg_id = 27;
		// 	msg_id = await mergeBit(data.setorquery, msg_id, 7);
		// 	var msg_len_in_word = payload.length / length_in_word;
		// 	metadata.push(msg_id);
		// 	metadata.push(msg_len_in_word);
		// 	break;
		// case "SmartAnalytics":
		// 	var payload = await panal_Anlaytics_encode(data);
		// 	var msg_id = 27;
		// 	msg_id = await mergeBit(data.setorquery, msg_id, 7);
		// 	var msg_len_in_word = payload.length / length_in_word;
		// 	metadata.push(msg_id);
		// 	metadata.push(msg_len_in_word);
		// 	break;
		case "panel_details":
			var payload = await panel_encode(data);
			var msg_id = 72;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		// case "relay_on_off_status":
		//   var data = [];
		//   data = data.concat(await relay_on_off_status(data));
		//   var msg_id = 22;
		//   msg_id = await mergeBit(data.setorquery, msg_id, 7);
		//   var msg_len_in_word = data.length / length_in_word;
		//   metadata.push(msg_id);
		//   metadata.push(msg_len_in_word);
		//   payload = payload.concat(data);
		//   break;
		//   case "Wificonfig":
		//    var payload = await wifi_config_encode(data);
		//    var msg_id = 14;
		//    msg_id = await mergeBit(data.setorquery, msg_id, 7);
		//    var msg_len_in_word = payload.length / length_in_word;
		//    metadata.push(msg_id);
		//    metadata.push(msg_len_in_word);
		//    break;
		// case "Userconfig":
		//   var payload = await user_config_encode(data);
		//   var msg_id = 28;
		//   msg_id = await mergeBit(data.setorquery, msg_id, 7);
		//   var msg_len_in_word = payload.length / length_in_word;
		//   metadata.push(msg_id);
		//   metadata.push(msg_len_in_word);
		//   break;
		case "Deviceinfo":
			var payload = await device_info_encode(data);
			var msg_id = 12;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "Geezersessionstatus":
			var payload = await geezer_session_status_encode(data);
			var msg_id = 24;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "Usagesessionstatus":
			var payload = await usage_session_status_encode(data);
			var msg_id = 31;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "GeyserMalfunctionRecovery":
			var payload = await geezer_malfunction_recovery_encode(data);
			var msg_id = 25;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		// case "Periodicstatusparameter":
		//   var payload = await periodic_status_parameter_encode(data);
		//   var msg_id = 30;
		//   msg_id = await mergeBit(data.setorquery, msg_id, 7);
		//   var msg_len_in_word = payload.length / length_in_word;
		//   metadata.push(msg_id);
		//   metadata.push(msg_len_in_word);
		//   // console.log("paylo ad");
		//   // saveConsole(infoLog, "payload", "payload");
		//   break;
		case "Geezerstatusparameter":
			var payload = await geezer_status_parameter_encode(data);
			var msg_id = 29;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "Energystatusparameter":
			var payload = await energy_status_parameter_encode(data);
			var msg_id = 20;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "connectivityPriority":
			var payload = await connectivity_priority(data);
			var msg_id = 5;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "serverProvisioning":
			var payload = await server_provisioning(data);
			var msg_id = 3;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "routerConnectionStatus":
			var payload = await router_connection_status(data);
			var msg_id = 6;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "deviceApProvisioning":
			var payload = await device_AP_provisioning(data);
			var msg_id = 1;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "deviceSTAProvisioning":
			var payload = await device_STA_provisioning(data);
			var msg_id = 0;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "BLEProvisioning":
			var payload = await BLE_provisioning(data);
			var msg_id = 2;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "ACKExitPairingMode":
			var payload = await ACK_exit_pairing_mode(data);
			var msg_id = 9;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "Mdns":
			var payload = await Mdns(data);
			var msg_id = 4;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		case "scheduleconfig":
			var payload = await scheduleconfig(data);
			var msg_id = 19;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			// saveConsole(infoLog, "payload", "payload");
			break;
		// case "socketPeriodicStatusParameter":
		//   var payload = await socket_periodic_status_parameter_encode(data);
		//   var msg_id = 21;
		//   msg_id = await mergeBit(data.setorquery, msg_id, 7);
		//   var msg_len_in_word = payload.length / length_in_word;
		//   metadata.push(msg_id);
		//   metadata.push(msg_len_in_word);
		//   // console.log("payload");
		//   // saveConsole(infoLog, "payload", "payload");
		//   break;
		case "DevicePowerOn":
			var payload = await Device_Power_On(data);
			var msg_id = 16;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			break;
		case "lock_mode":
			var payload = await lock_mode_encode(data);
			var msg_id = 22;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "appID_status":
			var payload = await app_id_status(data);
			var msg_id = 13;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "unpair_device":
			var payload = await unpair_device(data);
			var msg_id = 10;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "offline_msg_info":
			var payload = await offline_message(data);
			var msg_id = 26;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "connectionAuthentication":
			var payload = await connection_authentication(data);
			var msg_id = 35;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "frimwareUpdateInfo":
			var payload = await frimwareUpdateInfo(data);
			var msg_id = 33;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "serverCertFile":
			var payload = await serverCertFile(data);
			var msg_id = 34;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			if (msg_len_in_word >= 255) {
				metadata.push(255);
				msg_len_in_word = await splitBit(msg_len_in_word, 8);
				metadata.push(msg_len_in_word[1]);
				metadata.push(msg_len_in_word[0]);
			} else {
				metadata.push(msg_len_in_word);
			}
			break;
		case "binaryDownloadDataMsg":
			var payload = await binaryDownloadDataMsg(data);
			var msg_id = 37;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			// console.log("Msg Len In Word", msg_len_in_word)
			metadata.push(msg_id);
			if (msg_len_in_word >= 255) {
				metadata.push(255);
				msg_len_in_word = await splitBit(msg_len_in_word, 8);
				metadata.push(msg_len_in_word[1]);
				metadata.push(msg_len_in_word[0]);
			} else {
				metadata.push(msg_len_in_word);
			}
			break;
		case "updatedFirmwareStatus":
			var payload = await updatedFirmwareStatus(data);
			var msg_id = 38;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "pukPINverification":
			var payload = await pukPINverification(data);
			var msg_id = 7;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "admin_provisioning":
			var payload = await admin_provisioning(data);
			var msg_id = 36;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "security_Information":
			var payload = await security_Information(data);
			var msg_id = 39;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		// case "Ble_security":
		//   var payload = await security_Cipher(data);
		//   var msg_id = 40;
		//   msg_id = await mergeBit(data.setorquery, msg_id, 7);
		//   var msg_len_in_word = payload.length / length_in_word;
		//   metadata.push(msg_id);
		//   metadata.push(msg_len_in_word);
		//   break;
		case "geyzeranalyticdata":
			var payload = await gysr_analytics_data(data);
			var msg_id = 32;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "wifiOTA_Check":
			var payload = await wifiOTA_Check(data);
			var msg_id = 43;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "wifiOTA_Init":
			var payload = await wifiOTA_Init(data);
			var msg_id = 44;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "auto_OnOff_Temperature":
			var payload = await auto_OnOff_Temperature_Function(data);
			var msg_id = 45;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "periodic_status_parameter":
			var payload = await periodic_status_parameter_func(data);
			var msg_id = 47;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "user_control_parameter":
			var payload = await user_control_parameter_func(data);
			var msg_id = 48;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "Periodic_notify_set_msg":
			var payload = await Periodic_notify_set_msg_func(data);
			var msg_id = 49;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "Test_msg_Encode":
			var payload = await encodeTestMessage(data);
			var msg_id = 42;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "current_devicestatus":
			var payload = await current_devicestatus(data);
			var msg_id = 46;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			// console.log("payload");
			break;
		case "Energy_driver_Config_parameters":
			var payload = await Energy_driver_Config_parameter_function(data);
			var msg_id = 61;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "decode_ip_address":
			var payload = await get_device_IP(data);
			var msg_id = 68;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "energy_saving_feature":
			var payload = await energy_saving_feature(data);
			var msg_id = 69;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
		case "smoke_detector":
			var payload = await smokeDetectorEncode(data);
			var msg_id = 50;
			msg_id = await mergeBit(data.setorquery, msg_id, 7);
			var msg_len_in_word = payload.length / length_in_word;
			metadata.push(msg_id);
			metadata.push(msg_len_in_word);
			break;
	}
	return { payload, metadata };
};
