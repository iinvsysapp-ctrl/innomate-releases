import { analyticsPostApiCall } from "../../auth/Api.js";
import {
	frim_Update_Info_Handler,
	updated_firm_status_handler,
} from "../../core/binFileConfig.js";
import { INFO, MESSAGE_TRANSFER } from "../../core/Constant.js";
import {
	applicationStateUpdateFunc,
	geyserSessionUpdate,
	lockSwitchUpdate,
	offline_index_sync_wait,
	panel_info_Update,
	PanelInfoUpdate,
	scheduleUpdateFromDevice,
} from "../../core/homeFunctionality.js";
import { Device_power_on, TimeSyncStatus } from "../../core/listener.js";
import { saveConsoles } from "../../core/logManager.js";
import eventEmitter from "../../store/eventemitter.js";
import { store } from "@packages/shared";
import {
	appID_full,
	appIdResponce,
	authCallBack,
	remove_appId,
	smokeResetResponse,
} from "../callBack/CallBack.js";
import {
	getFactoryDefault,
	setPanelLatestTimeStamp,
	setTempPanel_Info,
} from "../pojoFile/common_pojo.js";
import { setAssociativeDevice } from "@packages/shared/src/redux/slice/associativeDevice_slice.js";

export const messageDistributer = async (payload, serialNO, interFace) => {
	if (payload) {
		for (var i = 0; i < payload.length; i++) {
			saveConsoles(
				`${INFO} ${MESSAGE_TRANSFER} RECV Serial_No: ${serialNO} Msg_Id: ${
					payload[i]?.id
				} Trans_Id: ${payload[i]?.transactionbit} InterFace: ${interFace} SetOrQuery: ${
					payload[i]?.set_query
				} Data: ${JSON.stringify(payload[i]?.data)}`,
			);
			// saveConsole("Message distributer.js || Message id ==> ",payload[i].id)
			payload[i].interFace = interFace;
			switch (payload[i].id) {
				// case 6:
				//  //need to discuss with BALA
				//  payload[i].serial_no = serialNO;
				//  //  saveConsole("Router connection status message id 6 resp ==> ", payload[i]);
				//  //  communicationStatusUpdate(payload[i]);
				//  break;
				// case 8:
				//  payload[i].serial_no = serialNO;
				//  //  saveConsole("Msg_id 8 decoded data ==>", payload);
				//  break;
				case 11:
					let fctoryDetailsData = {};
					fctoryDetailsData.serial_no = serialNO;
					fctoryDetailsData.blu_addr = payload[i].data?.blu_addr;
					fctoryDetailsData.hw_vrs = payload[i].data?.hw_vrs;
					fctoryDetailsData.cur_firm_vrs = payload[i].data?.cur_firm_vrs;
					fctoryDetailsData.hardware_type = payload[i].data?.hardware_type;
					fctoryDetailsData.srv_typ = payload[i]?.data?.srv_typ;
					fctoryDetailsData.srv_vrs = payload[i]?.data?.srv_vrs;
					fctoryDetailsData.cert_vrs = payload[i]?.data?.cert_vrs;
					fctoryDetailsData.build_number = payload[i]?.data?.build_number;

					const associateDevices = store.getState().deviceDetails_state.associativeDevice;

					const index = associateDevices.findIndex((device) => device.serial_no == serialNO);

					if (index !== -1) {
						const updatedDevices = associateDevices.map((device, i) =>
							i === index
								? {
										...device,
										fctoryDetailsData,
									}
								: device,
						);

						store.dispatch(setAssociativeDevice(updatedDevices));
					}

					// console.warn("fctoryDetailsData...", fctoryDetailsData);
					break;
				// case 12:
				//  payload[i].serial_no = serialNO;
				//  //  saveConsole("After decode data in message distributer 12 ==>", payload[i]);
				//  // Device_Config_Update()
				//  // device_config_storage(payload[i]);
				//  device_info_update(payload[i]);
				//  break;
				case 13:
					saveConsoles(
						`${INFO} ${MESSAGE_TRANSFER} ${JSON.stringify(
							serialNO,
						)} payload[i].data.transactionBit = payload[i].transactionbit 13",
      ${JSON.stringify(payload[i])}`,
					);
					payload[i].data.transactionBit = payload[i].transactionbit;
					payload[i].data.serial_no = serialNO;
					if (payload[i].set_query) {
						// "add_status" in payload[i].data || "replace_status" in payload[i].data
						//  ? appIdResponce(payload[i].data, serialNO)
						//  : "remove_status" in payload[i].data
						//  ? remove_appId(payload[i].data, serialNO)
						//  : "full_status" in payload[i].data
						//  ? appID_full(payload[i].data, serialNO)
						//  : null;
						if ("add_status" in payload[i].data || "replace_status" in payload[i].data) {
							appIdResponce(payload[i].data, serialNO);
						} else {
							if ("remove_status" in payload[i].data) {
								remove_appId(payload[i].data, serialNO);
							} else {
								if ("full_status" in payload[i].data) {
									appID_full(payload[i].data, serialNO);
								} else {
								}
							}
						}
					} else {
						eventEmitter.emit("App_ID_Full_Check", payload[i].data);
					}
					break;
				// case 14:
				//  //  saveConsole("Router details data received ==> ", payload[i].data);
				//  let RouterDetailsData = {};
				//  // if (payload[i]?.data?.msg_stquery)
				//  // {
				//  //   RouterDetailsData.status = payload[i]?.data?.status;
				//  //   RouterDetailsData.msg_id = payload[i].id;
				//  //   RouterDetailsData.serial_no = serialNO;
				//  //   eventEmitter.emit("routerDetails", RouterDetailsData);
				//  // } else
				//  // {
				//  RouterDetailsData.msg_id = payload[i].id;
				//  RouterDetailsData.serial_no = serialNO;
				//  RouterDetailsData.app_id = payload[i]?.data?.app_id;
				//  RouterDetailsData.ssid = payload[i]?.data?.ssid;
				//  RouterDetailsData.router_index = payload[i]?.data?.router_index;
				//  RouterDetailsData.dev_rtr_prov_sts = payload[i]?.data?.dev_rtr_prov_sts;
				//  RouterDetailsData.app_id_rtr_prov_sts = payload[i]?.data?.app_id_rtr_prov_sts;
				//  RouterDetailsData.force_remove_flag = payload[i]?.data?.force_remove_flag;
				//  RouterDetailsData.router_conn_success = payload[i]?.data?.router_conn_success;
				//  RouterDetailsData.router_signal_strength = payload[i]?.data?.router_signal_strength;
				//  RouterDetailsData.wifi_config_time = payload[i]?.data?.wifi_config_time;
				//  RouterDetailsData.msg_stquery = payload[i]?.data?.msg_stquery;
				//  setRouterConnectionStatus(RouterDetailsData);
				//  eventEmitter.emit("Device_Params", RouterDetailsData);
				//  communicationStatusUpdate(RouterDetailsData);
				//  if (RouterDetailsData.router_conn_success == 0) {
				//   eventEmitter.emit("routerDetailsUpdate", RouterDetailsData);
				//  } else {
				// //   saveConsole("router_conn_success ==> ", RouterDetailsData.router_conn_success);
				//  }
				// //  saveConsole("getting router function");
				//  // }
				//  break;
				case 16:
					var datas = payload[i].data;
					datas.serial_no = serialNO;
					saveConsoles(
						`${INFO} ${MESSAGE_TRANSFER} ${JSON.stringify(
							serialNO,
						)} DevicePowerOn data", ${JSON.stringify(datas)}`,
					);
					Device_power_on(datas);
					// eventEmitter.emit("DevicePowerOn", datas);
					break;
				case 17:
					console.error("response from server", payload[i]);
					if (payload[i].set_query == 0) {
						var datas = {};
						datas.server_time = payload[i].data.server_time;
						datas.time_zone = payload[i].data.time_zone;
						datas.zone_flag = payload[i].data.zone_flag;
						datas.timezone_available = payload[i].data.timezone_available;
						datas.day_light_saving = payload[i].data.day_light_saving;
						datas.serial_no = serialNO;
						console.error("TimeSyncStatus..............", datas);
						// eventEmitter.emit("TimeSyncStatus", datas);
						TimeSyncStatus(datas);
					} else {
						saveConsoles("Timesync set response from the server", payload[i]);
					}

					break;

				case 18:
					var datas = {};
					datas.response_sts = payload[i].data.response_sts; // device ready state
					datas.relay_status = payload[i].data.rls_sts; // device relay state
					datas.serial_no = serialNO;
					datas.rly_id = payload[i].data.relay_id;
					datas.msg_id = 18;
					console.error("instantonoffstatus message distributer", datas);
					eventEmitter.emit("instantonoffstatus", datas);

					saveConsoles("Msg_Id: 18", "instantonoffstatus message distributer", datas);
					break;

				case 19:
					var datas = {};
					datas.schedule = payload[i].data;
					datas.setorquery = payload[i].set_query;
					datas.serial_no = serialNO;
					saveConsoles(
						`${INFO} ${MESSAGE_TRANSFER} ${JSON.stringify(
							serialNO,
						)} msg_id 19 recieved, ${JSON.stringify(datas)}`,
					);

					console.error("received schedule data ", datas);
					if (datas.setorquery == 0) {
						await scheduleUpdateFromDevice(datas);
					} else {
						eventEmitter.emit("Schedule_data_setup", datas);
					}
					break;

				case 22:
					var datas = {};
					datas.manual_lock = payload[i].data.manual_lock;
					datas.serial_no = serialNO;
					await lockSwitchUpdate(datas);
					break;

				case 24:
					var geyserSession = {};
					geyserSession.data = payload[i].data;
					geyserSession.msg_id = payload[i].id;
					geyserSession.serial_no = serialNO;

					eventEmitter.emit("geyserSession", geyserSession);
					break;

				case 26:
					console.error("Data received msg_26 ====>", payload[i]);

					const allDevices = store.getState().deviceDetails_state.associativeDevice;
					const device = allDevices.find((element) => element.serial_no === payload[i].serialNo);

					let data_payload = {
						type: "daily",
						device_Id: device._id,
						timeStamp: Math.round(new Date() / 1000),
						limit: 30,
					};
					const response = await analyticsPostApiCall(data_payload, `spl/get_session_data`);
					let res = JSON.parse(response);
					if (res.status === "success") {
						setPanelLatestTimeStamp(res.latestTimeStamp);
					}
					const data = {
						serialNo: serialNO,
						instantUpdate: true,
					};
					await offline_index_sync_wait(data);
					break;
				case 27:
					console.error("session received from msg 27................", payload[i]);
					saveConsoles("Data received msg_27 ====>", payload[i]);
					// eventEmitter.emit("offline_info_json", payload[i]);
					break;
				case 33:
					let frimUpdateInfo = {};
					frimUpdateInfo.Status = payload[i]?.data?.update_sts;
					frimUpdateInfo.msg_id = payload[i].id;
					frimUpdateInfo.serial_no = serialNO;
					frimUpdateInfo.app_id = payload[i]?.data?.app_id;
					frimUpdateInfo.ota_app_id = payload[i]?.data?.ota_app_id;
					frimUpdateInfo.transactionId = payload[i].transactionbit;
					frim_Update_Info_Handler(frimUpdateInfo);
					break;
				case 35:
					payload[i].data.transactionBit = payload[i].transactionbit;
					var datas = payload[i].data;
					datas.serial_no = serialNO;
					datas.interFace = interFace;
					authCallBack(datas, serialNO);
					payload[i].data.serial_no = serialNO;
					//  payload[i].data.prime_mode_enable ? admin_config_update(payload[i].data, serialNO) : null;
					break;
				case 38:
					let updateFrimStatus = {};
					updateFrimStatus.status = payload[i].data.upd_firm_sts;
					updateFrimStatus.app_id = payload[i]?.data?.app_id;
					updateFrimStatus.msg_id = payload[i].id;
					updateFrimStatus.serial_no = serialNO;
					updateFrimStatus.cur_firm_vrs = payload[i]?.data?.cur_firm_vrs;
					updateFrimStatus.build_number = payload[i]?.data?.build_number;
					updated_firm_status_handler(updateFrimStatus);
					break;
				case 46:
					saveConsoles(
						`${INFO} ${MESSAGE_TRANSFER} ${JSON.stringify(
							serialNO,
						)} Message ID 46 current device status data ==>", ${JSON.stringify(payload[i].data)}`,
					);
					if (payload[i].data?.parameter_ID == 1 || payload[i].data?.parameter_ID == 6) {
						var relay_state = {
							serial_no: serialNO,
							relay_status: payload[i].data.relay_sts,
							parameter_ID: payload[i].data?.parameter_ID,
							state: payload[i].data.state,
							app_id: payload[i].data.app_id,
							query_notify: payload[i].data.query_notify,
							rly_id: payload[i]?.data?.rly_id ?? 0,
							msg_id: 46,
						};

						eventEmitter.emit("instantonoffstatus", relay_state);
					}
					var notification_state = payload[i].data;
					notification_state.serial_no = serialNO;
					if (!payload[i].data?.relay_sts && payload[i].data?.malfunction_error) {
						notification_state.device_malfunc_err = true;
					}

					eventEmitter.emit("currentDeviceStatus", notification_state);
					break;
				case 48:
					var configJSON = {
						serial_no: serialNO,
						data: payload[i]?.data,
					};
					//  saveConsole("MESSAGE DISTRIBUTOR || message id 48 ==>", configJSON);
					// console.warn("energy savinggggggg", configJSON);
					eventEmitter.emit("user_control_params_update", configJSON);
					break;
				case 47:
					var configJSON = {
						serial_no: serialNO,
						data: payload[i]?.data,
					};

					// console.error("periodic data emitted", configJSON);

					eventEmitter.emit("periodic_data_update", configJSON);
					break;
				case 50:
					//  console.log("payload[i]?.data ===>", payload[i]);
					var configJSON = {
						serial_no: serialNO,
						data: payload[i]?.data,
					};
					//  console.log("smoke message step 1 ==>", payload[i].data);
					smokeResetResponse(configJSON);
					break;
				case 69:
					payload[i].data.transactionBit = payload[i].transactionbit;
					var datas = payload[i].data;
					datas.serial_no = serialNO;
					//  console.log("energy_saving_update message distributer ==>", datas);
					eventEmitter.emit("energy_saving_update", datas);
					break;
				// case 68:
				//  updateDeviceIPFromDevice(payload[i], serialNO);
				//  break;
				// case 69:
				//  payload[i].data.transactionBit = payload[i].transactionbit;
				//  var datas = payload[i].data;
				//  datas.serial_no = serialNO;
				//  eventEmitter.emit("energy_saving_update", datas);
				//  break;
				// //fuction passing
				case 61:
					//  console.log("infoLog Message distributer message id 61 ==> ", payload[i].data);
					var energy_drive = {};
					energy_drive.low_volt_thrs = payload[i].data?.low_volt_thrs;
					energy_drive.high_volt_thrsh = payload[i].data?.high_volt_thrsh;
					energy_drive.enable_low_volt = payload[i].data?.enable_low_volt;
					energy_drive.enable_high_volt = payload[i].data?.enable_high_volt;
					energy_drive.energy_id = payload[i].data?.energy_id;
					energy_drive.serial_no = serialNO;
					// console.error(energy_drive, "energy_drive========================>");
					eventEmitter.emit("energy_drive_config", energy_drive);
					break;
				case 72:
					let panel_info = {
						serialNo: payload[i].serialNo,
						src1: payload[i].data.src_rly,
						src2: payload[i].data.inv_rly,
						node_type: payload[i].data.node_type,
						no_inv_pwr_src_support: payload[i]?.data?.no_inv_pwr_src_support,
						no_pwr_src_support: payload[i]?.data?.no_pwr_src_support,
						...payload[i]?.data,
					};
					// await panel_info_Update(panel_info);
					console.error("msg 72......", panel_info);
					let pairedSerialNo = getFactoryDefault();
					if (pairedSerialNo?.serial_no == panel_info?.serialNo) {
						setTempPanel_Info(panel_info);
					}

					await PanelInfoUpdate(panel_info);
					break;
				// default:
				//  saveConsole(
				//   LOG_TYPE[0],
				//   CONSOLE_MODE[0],
				//   MODULE_NUMBER[2] + "2",
				//   `Data: ERROR Invalid Message ID in messageDistributor ${payload[i]?.id}`
				//  );
			}
		}
	}
};
