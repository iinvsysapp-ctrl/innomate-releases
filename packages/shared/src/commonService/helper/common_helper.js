import { last_schedule_updated_check } from "../../scheduler_module";
import { last_sync_timeStamp_cal } from "../../statistics_module";
import { buildThermPayload } from "../../switch_setting";
import { apiService } from "../apiService";
import appEventEmitter from "../appEventEmitter";
import { log } from "../applicationLog";
import {
	DEFAULT_LIGHT_DIMMER,
	DEVICE_TYPE,
	ENERGY_ID_PARAM,
	LIGHT_DIMMER,
	SWITCH_TYPE,
	THREEPHASE_ENRGY_ID_PARAM,
} from "../commonConfiguration/commonConstants";
import { DialogService } from "../commonDialogService";
import {
	getAllDeviceList,
	getDimmerUpdateFromMe,
	getFactoryDefault,
	getScreenInitalize,
	getSettingsInfo,
	getSwitchesDetails_Temp,
	getThermFeature,
	setAllDevicesList,
	setDimmerUpdateFromMe,
	setSettingsInfo,
	setSwitchesDetails_Temp,
	setTempPanel_Info,
	setThermFeature,
	setThermoSettingsPayload,
} from "../commonPojo";
import { socketioEmit_Events } from "../communicationModule";
import { sendSocketIOMessage } from "../messageTransfer/sendSocketIOMessage";
import {
	setDeviceLoader,
	setOnOffState,
	setPanelInfo,
	store,
	updateDeviceSettings,
	updateMultipleDeviceSettings,
	updatePanelInfo,
	updatePendingSetting,
} from "../redux";
import { storage } from "../storage";
import { toastShow } from "../toast";
import { switchDetailsApiFunc } from "./common_api";
import {
	time_sync_request,
	frimware_Update_Info,
	instantOnOFF_VA,
	PeriodicSetMsg,
	set_current_device_status,
	volPowCurSetMsg,
	queryThermoSettings,
	offline_msg_info_json,
	panelSetMsg,
	queryPeriodic,
} from "./functionJson";

var LoaderSettimeoutObject = {};

class Notification_ReAckowledge {
	constructor() {}

	notification_Decider(notify_Id, allDevices, serial_no, data) {
		let index = allDevices?.findIndex(function (el) {
			return el.serial_no == serial_no;
		});

		switch (notify_Id) {
			case 12:
				// singleAlert(Globalstrings.alert, Globalstrings.flowsensor_error);
				this.notification_reAck(
					{
						parameterID: 2,
						app_id: allDevices[index]?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			case 13:
				let notify_list = data.no_load_detected;
				let switch_details = store.getState().deviceDetails_state?.panel_info[serial_no];
				let device_name = allDevices[index].name;
				for (let i = 0; i < notify_list.length; i++) {
					let switch_name = switch_details?.switches[notify_list[i] - 1]?.switch_name;
					// DialogService.show({
					// 	model: 7,
					// 	ispopup: false,
					// 	component: No_Load_Component,
					// 	title: `Your ${device_name} - ${switch_name} is not plugged with any equipment. Please ensure a device is plugged in before turning it on.`,
					// });
				}
				this.notification_reAck(
					{
						parameterID: 7,
						app_id: allDevices[index]?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			case 18:
				this.notification_reAck(
					{
						parameterID: 11,
						app_id: allDevices[index]?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			case 100:
				// singleAlert(Globalstrings.alert, Globalstrings.hw_onoff_dsisable_autotemp);
				this.notification_reAck(
					{
						parameterID: 1,
						app_id: allDevices[index]?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			case 101:
				this.notification_reAck(
					{
						parameterID: 6,
						app_id: allDevices[index]?.app_id,
						notify_reset: 0,
					},
					serial_no,
				);
				break;
			// case 102:
			// 	this.notification_reAck(
			// 		{
			// 			parameterID: 8,
			// 			app_id: allDevices[index]?.app_id,
			// 			notify_reset: 0,
			// 		},
			// 		serial_no,
			// 	);
			// 	break;

			default:
				break;
		}
	}

	async notification_reAck(params, serial_no) {
		const { frame, data, trancact } = await set_current_device_status(params);
		const isReactNative =
			typeof navigator !== "undefined" && navigator.product === "ReactNative";
		if (isReactNative) {
			appEventEmitter.emit(
				"SendBLEMessage",
				frame,
				serial_no,
				undefined,
				undefined,
				undefined,
				46,
				trancact,
				data,
			);
		} else {
			sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 46, trancact, data);
		}
	}
}

export const Notification_ReAckowledgement = new Notification_ReAckowledge();

const findIndexConfig = (All_Devices, serial_no) => {
	return All_Devices?.findIndex((ele) => ele.serial_no === serial_no);
};

const deviceLoadingControl_Panel = async (
	serial_no,
	status,
	timeout,
	checkfunctionname,
	switchId,
) => {
	try {
		log.sys("LOADER FUNCTION CALLED", checkfunctionname);
		let associative_devices = await getAllDeviceList();

		if (associative_devices && associative_devices?.length) {
			if (switchId) {
				// store.dispatch(await Loading_Structure_Form(serial_no, status, switchId));
				let dispatchData = {
					serial_no: serial_no,
					data: status,
					relayId: switchId,
				};
				store.dispatch(setDeviceLoader(dispatchData));

				if (status && timeout) {
					var LoaderSettimeout = setTimeout(async () => {
						// store.dispatch(await Loading_Structure_Form(serial_no, false, switchId));
						let dispatchData = {
							serial_no: serial_no,
							data: false,
							relayId: switchId,
						};
						store.dispatch(setDeviceLoader(dispatchData));
						log.sys("MSG ID 18 TIMEOUT", { serial_no, switchId });
					}, timeout);
					if (!LoaderSettimeoutObject[serial_no]) LoaderSettimeoutObject[serial_no] = {};
					LoaderSettimeoutObject[serial_no][switchId] = LoaderSettimeout;
				}
			} else {
				let index = associative_devices?.findIndex(
					(asso_devices) => asso_devices.serial_no == serial_no,
				);
				for (let i = 0; i < associative_devices[index]?.switches?.length; i++) {
					let switch_id = associative_devices[index].switches[i]?.switch_id;
					let dispatchData = {
						serial_no: serial_no,
						data: status,
						relayId: switch_id,
					};
					store.dispatch(setDeviceLoader(dispatchData));
					// store.dispatch(await Loading_Structure_Form(serial_no, status, switch_id));
					if (status && timeout) {
						var LoaderSettimeout = setTimeout(async () => {
							let dispatchData = {
								serial_no: serial_no,
								data: status,
								relayId: switch_id,
							};
							store.dispatch(setDeviceLoader(dispatchData));
							// store.dispatch(await Loading_Structure_Form(serial_no, status, switch_id));
							log.sys("MSG ID 46 TIMEOUT", { serial_no, switch_id });
						}, timeout);

						if (!LoaderSettimeoutObject[serial_no]) LoaderSettimeoutObject[serial_no] = {};
						LoaderSettimeoutObject[serial_no][switch_id] = LoaderSettimeout;
					}
				}
			}
		}
	} catch (error) {
		log.err("deviceLoadingControl_Panel", error);
	}
};

const Periodic_SetMsg = async (panel_info, serial_no, productId) => {
	try {
		const relay_rating = panel_info?.relay_current_rating_relay_1;
		if (productId == "9") {
			let { frame, data, trancact } = await volPowCurSetMsg(relay_rating);
			sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 49, trancact, data);
		} else {
			log.sys("SKIPPING SEND MSG MISSING THRESHOLD VALUES", { relay_rating });
		}
	} catch (e) {
		log.err("IN SENDING MSG 49", e);
	}
};

const dimerControlUpdateFromDevice = (data) => {
	log.sys("dimmer control update from device", data);
	let associative_devices = getAllDeviceList() || [];

	let index = associative_devices?.findIndex(
		(asso_device) => asso_device?.serial_no == data?.serial_no,
	);
	if (index == -1) return;
	const serialNo = data?.serial_no;
	const relayId = String(data?.rly_id);
	const deviceDetails_editedData = {
		current_level: data?.current_level,
	};

	let updateData = {
		serial_no: serialNo,
		relayId: relayId,
		settings: { ...deviceDetails_editedData },
	};
	let dimmerUpdateFromMe = getDimmerUpdateFromMe();
	if (!dimmerUpdateFromMe) {
		store.dispatch(updateDeviceSettings(updateData));
	}
	if (data?.qry_not == 0) {
		apiService({
			url: "users/dimmer_controller_update",
			data: {
				device_id: associative_devices[index]?.device_Id,
				switch_id: relayId,
				is_dimmer_supported: true,
				current_level: data?.current_level,
			},
		});
	}
	setDimmerUpdateFromMe(false);
};

/**
 *
 * @param {*} panelInfo
 * @param {*} item
 * @param {*} index
 * @returns 0 | 1 | 2 | 3
 */
const getEnrgId = (panelInfo, item, index) => {
	const { no_pwr_src_support, no_inv_pwr_src_support, src_rly } = panelInfo;

	if (panelInfo?.node_type === 0) {
		const support = src_rly.includes(Number(item.switch_id))
			? no_pwr_src_support
			: no_inv_pwr_src_support;
		return (support?.[0] ?? 0) + "";
	}

	const len = no_pwr_src_support?.length ?? 0;
	if (len === 0) return "0";
	return (no_pwr_src_support[len === 1 ? 0 : index] ?? 0) + "";
};

const addThermoFeature = async (serial_no, switch_id, supported_feature) => {
	const payload = Object.values(getThermFeature()).length
		? getThermFeature()
		: buildThermPayload(serial_no, switch_id, supported_feature);
	console.warn("payloooooooooo", JSON.stringify(payload));
	const response = await apiService({
		url: "v3/devices/register-features",
		data: payload,
	});
	console.error("reposnssssssssss", JSON.stringify(response));
	if (response?.status >= 200 && response?.status <= 299) {
		console.warn("reposne fromm feature", JSON.stringify(response.data));
	}
};

const PanelInfoUpdate = async (panelDetails) => {
	log.sys("PANEL INFO UPDATE", panelDetails);
	let pairedSerialNo = getFactoryDefault();
	if (pairedSerialNo?.serial_no == panelDetails?.serialNo) {
		appEventEmitter.emit("panel_info", panelDetails);
		setTempPanel_Info(panelDetails);

		await Periodic_SetMsg(panelDetails, panelDetails?.serialNo, pairedSerialNo?.hardware_type);
		if (pairedSerialNo?.hardware_type == "9") {
			const payload = buildThermPayload(panelDetails?.serialNo, 1, panelDetails?.therm_feature);

			setThermFeature(payload);
		}
	}

	if (!getScreenInitalize()) {
		let associative_devices = getAllDeviceList() || [];

		let index = associative_devices?.findIndex(
			(asso_device) => asso_device.serial_no == panelDetails.serialNo,
		);
		if (index != -1) {
			let switchesState =
				getSwitchesDetails_Temp(panelDetails?.serialNo) || associative_devices[0];

			let panelInfo = panelDetails;
			let sourceLength = [...(panelInfo?.src1 ?? []), ...(panelInfo?.src2 ?? [])].sort(
				(a, b) => a - b,
			);
			if (associative_devices[index]?.product_id == "9") {
				// if (!associative_devices[index]?.switches[0]?.therm_feature_registered) {
				addThermoFeature(panelDetails?.serialNo, 1, panelDetails?.therm_feature);
				// }
			}
			if (sourceLength?.length > 0) {
				if (sourceLength?.length != switchesState?.switches?.length) {
					let Switchdata = [];

					Switchdata = sourceLength?.map((id, index) => ({
						switch_id: id.toString(),
						src_name: panelInfo?.src1?.includes(id) ? true : false,
						is_dimmer_supported: panelInfo?.rly_dmr_fan_spt?.includes(id) ? 1 : 0,
						sense_type: panelInfo?.sens_connected || [],
						is_sense_sup:
							panelInfo?.sens_support_rly.length > 0
								? panelInfo?.sens_support_rly?.includes(id)
									? true
									: false
								: true,
						// is_dimmer_supported: index,
						...(switchesState.switches
							? switchesState.switches[index]
								? switchesState.switches[index]
								: {}
							: {}),
					}));

					const enrichedDevices = Switchdata?.map((item, index) => ({
						...item,
						timer_dur: item?.timer_dur ? item?.timer_dur : 0,
						set_timer: item?.set_timer ? item?.set_timer : false,

						switch_name: item?.switch_name?.trim()
							? switchesState.switches[index].switch_name
							: `Switch ${index + 1}`,

						switch_type: item?.switch_type?.trim()
							? switchesState.switches[index].switch_type
							: "others",

						switch_image: item?.switch_image?.trim()
							? switchesState.switches[index].switch_image
							: "others.webp",

						enrg_id: getEnrgId(panelInfo, item, index),
					}));

					let switchesInfo = {
						switches: enrichedDevices,
						node_type: String(panelInfo?.node_type ?? ""), //single node or double
					};

					// let previousAllData = store.getState().deviceDetails_state?.panel_info;

					// store.dispatch(
					// 	await PanelInformation_Update(panelDetails?.serialNo, switchesInfo, previousAllData),
					// );
					let panelInfoUpdate = {
						serial_no: panelDetails?.serialNo,
						data: switchesInfo,
					};

					//console.error("panel info update", panelInfoUpdate);
					store.dispatch(updatePanelInfo(panelInfoUpdate));
					switchDetailsApiFunc({
						...switchesInfo,
						device_id: associative_devices[index].device_Id,
					});
				}
			} else {
				log.sys("IN SWITCHES LENGTH", sourceLength);
			}
		}
	}
};

export const SimStatusHandler = (simStatus) => {
	// EventEmitter.off("SIM_Status_Update", SimStatusHandler);
	safeResolve(true); // Clear timeout before showing dialog

	DialogService.hide(); // Hide the loading spinner

	if (simStatus?.sim_exists) {
		// SIM present and authenticated
		DialogService.show({
			model: 3,
			title: "SIM Authentication Successful",
			desc: "Your device SIM has been verified. Proceeding with configuration.",
			but2Text: "OK",
			but2Func: () => {
				DialogService.hide();
				navigateToDeviceConfiguration(receiveddata);
			},
		});
	} else {
		// No SIM detected — user can add later
		DialogService.show({
			model: 3,
			title: "SIM Not Detected",
			desc: "No SIM was found in your device. You can configure it later from device settings.",
			but2Text: "Continue",
			but2Func: () => {
				DialogService.hide();
				navigateToDeviceConfiguration(receiveddata);
			},
		});
	}
};

/**
 * @description Handles the instant on/off status update for devices, manages associated device state changes, and displays toast messages based on device and app status.
 *
 * @param {Object} data - Data object containing device information.
 * @param {string} data.serial_no - The serial number of the device.
 * @param {number} data.relay_status - Status of the relay, where 1 indicates "on" and 0 indicates "off".
 * @param {number} data.state - Represents the state for various operations:
 *   - 1: App on/off
 *   - 2: Device on/off
 *   - 3: Schedule on/off
 * @param {number} data.app_id - Application ID associated with the device.
 * @param {boolean} [data.response_sts] - Optional status to indicate response for device loading control.
 * @copyright Last modified 06/11/2024.
 * @returns {void} - Updates device state, displays status messages, and controls loader state.
 */
const instantonoffstatusFunc = async (data) => {
	try {
		log.sys("INSTANT ON OFF STATUS FUNC", data);
		let associative_devices = getAllDeviceList();

		if (associative_devices && associative_devices?.length) {
			let index = findIndexConfig(associative_devices, data.serial_no);
			let serial_no = associative_devices[index]?.serial_no;
			let switchData = store.getState().deviceDetails_state.panel_info?.[serial_no];

			const relayStatusArray = Array.isArray(data.relay_status)
				? data.relay_status
				: [data.relay_status];
			if (data?.msg_id == 18) {
				const relayStatus = data.relay_status;
				const relayId = data?.rly_id || 1;

				let onOffDetails = {
					serial_no: data.serial_no,
					data: relayStatus,
					relayId: relayId,
				};

				const oldStatus =
					store.getState().deviceStatus_state.onOffState[data.serial_no]?.[relayId];
				if (oldStatus !== relayStatus) {
					store.dispatch(setOnOffState(onOffDetails));
				}
			} else {
				for (let i = 0; i < switchData?.switches?.length; i++) {
					let relayId = i + 1;
					let relay_status = relayStatusArray?.includes(relayId);

					let onOffDetails = {
						serial_no: data.serial_no,
						data: relay_status,
						relayId: relayId,
					};
					const oldStatus =
						store.getState().deviceStatus_state.onOffState[data.serial_no]?.[relayId];

					if (oldStatus != relay_status) {
						store.dispatch(setOnOffState(onOffDetails));

						deviceLoadingControl_Panel(
							data.serial_no,
							false,
							undefined,
							"instantonoffstatusFunc",
							relayId,
						);
						if (LoaderSettimeoutObject[data.serial_no]?.[relayId]) {
							clearTimeout(LoaderSettimeoutObject[data.serial_no][relayId]);
							delete LoaderSettimeoutObject[data.serial_no][relayId]; // To avoid memory leak
						}
					} else {
						//if we enter the switch screen and navigate back to device and again enter , then the data will be same in redux, but we need to hide the loader
						deviceLoadingControl_Panel(
							data.serial_no,
							false,
							undefined,
							"instantonoffstatusFunc",
							relayId,
						);
						if (LoaderSettimeoutObject[data.serial_no]?.[relayId]) {
							clearTimeout(LoaderSettimeoutObject[data.serial_no][relayId]);
							delete LoaderSettimeoutObject[data.serial_no][relayId]; // To avoid memory leak
						}
					}
				}
			}

			// await getUrlAsync();
			//query_notify 0 - means query, 1 - means notify
			if (data?.query_notify) {
				const connectivity =
					store.getState().deviceStatus_state.connection[associative_devices[index]?.serial_no]
						?.connection;
				if (associative_devices[index]?.product_id == "5") {
					Object.keys(data.state).forEach((key) => {
						const stateValue = data.state[key];
						let relay_name = switchData?.switches?.find(
							(item) => String(item.switch_id) === String(key),
						);
						relay_name = relay_name ? relay_name.switch_name : "Switch";

						if (stateValue === 1 && data?.app_id !== associative_devices[index].app_id) {
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.AppButtonON}`,
										"success",
									)
								: toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.AppButtonOFF}`,
										"success",
									);
						} else if (stateValue === 2) {
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.DeviceButtonON}`,
										"success",
									)
								: toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.DeviceButtonOFF}`,
										"success",
									);

							// isAutoTemp_Check_Disabled(associative_devices, index, deviceStateUpdate);
						} else if (stateValue === 3 && connectivity) {
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.ScheduleON}`,
										"success",
									)
								: toastShow(
										`${associative_devices[index].name}-${relay_name} ${Globalstrings.ScheduleOFF}`,
										"success",
									);
						} else if (stateValue === 18 && connectivity) {
							const floatSettings = {
								serial_no: serial_no,
								relayId: key,
								settings: { float_status: data?.relay_status.includes(Number(key)) },
							};
							// appEventEmitter.emit("float_sensor_status", {
							// 	relay_id: key,
							// 	relay_status: data?.relay_status.includes(Number(key)),
							// });
							store.dispatch(updateDeviceSettings(floatSettings));
							data?.relay_status.includes(Number(key))
								? toastShow(
										`${associative_devices[index].name}-${relay_name} Motor started: low water level detected.`,
										"success",
									)
								: toastShow(
										`${associative_devices[index].name}-${relay_name} Tank is full. Motor turned off.`,
										"success",
									);
						} else {
							// log.sys("relay_status state ==> ", data.state);
						}
					});
					return Notification_ReAckowledgement.notification_Decider(
						101,
						associative_devices,
						serial_no,
					);
				} else {
					let relay_name = switchData?.switches[0]?.switch_name;
					relay_name = relay_name ?? "Switch";
					if (data?.state === 1 && data?.app_id !== associative_devices[index].app_id) {
						data?.relay_status === 1
							? toastShow(
									`${associative_devices[index].name}-${relay_name} ${Globalstrings.AppButtonON}`,
									"success",
								)
							: toastShow(
									`${associative_devices[index].name}-${relay_name} turned OFF via App button`,
									"success",
								);
					} else if (data?.state == 2) {
						data?.relay_status === 1
							? toastShow(
									`${associative_devices[index].name}-${relay_name} turned ON via physical button`,
									"success",
								)
							: toastShow(
									`${associative_devices[index].name}-${relay_name} turned OFF via physical button`,
									"success",
								);
						// isAutoTemp_Check_Disabled(associative_devices, index, deviceStateUpdate);
					} else if (data?.state == 3) {
						data?.relay_status === 1
							? toastShow(
									`${associative_devices[index].name}-${relay_name} turned ON as per schedule`,
									"success",
								)
							: toastShow(
									`${associative_devices[index].name}-${relay_name} turned OFF as per schedule`,
									"success",
								);
					} else {
						log.sys("RELAY STATUS STATE", data?.state);
					}
				}
			}
		}
	} catch (e) {
		log.err("INSTANT ON OFF STATUS FUNC", e);
	}
};

const onOff_Function1 = async (
	heating_duration,
	assosciate_devices,
	switchId,
	onoffValue,
	current_level,
	percent_type,
) => {
	log.sys("INSTANT ON OFF SERIAL_NO: SWITCH_ID: VALUE", {
		serial_no: assosciate_devices?.serial_no,
		switchId,
		onoffValue,
	});
	const connectivity =
		store.getState().deviceStatus_state.connection[assosciate_devices?.serial_no]?.connection ||
		false;

	if (connectivity) {
		var { frame, data, trancact } = await instantOnOFF_VA(
			onoffValue ? 1 : 0,
			heating_duration,
			assosciate_devices,
			Number(switchId),
			current_level,
			percent_type,
		);

		sendSocketIOMessage(
			frame,
			assosciate_devices?.serial_no,
			undefined,
			undefined,
			undefined,
			18,
			trancact,
			data,
		);
	}
};

const setONPanel = async (switchId, onoffValue, assosciate_devices) => {
	log.sys("SET ON PANEL SERIAL_NO: SWITCH_ID: VALUE", {
		serial_no: assosciate_devices?.serial_no,
		switchId,
		onoffValue,
	});
	await deviceLoadingControl_Panel(
		assosciate_devices?.serial_no,
		true,
		8000,
		"Switch ON assosciate_devices",
		switchId,
	);
	let relaySettings =
		store.getState().settings_state?.settings_data[assosciate_devices?.serial_no]?.[switchId];
	let current_level = relaySettings ? relaySettings?.current_level : DEFAULT_LIGHT_DIMMER;

	let percent_type = relaySettings ? (relaySettings?.switch_type == LIGHT_DIMMER ? 0 : 1) : 0;

	if (onoffValue == true) {
		// var t = await onoff_recommend(assosciate_devices?.serial_no);

		// if (t.show == false) {
		let infinityOn_Toggle = false;
		let heating_dur_usg_limit = 0;

		infinityOn_Toggle = relaySettings ? relaySettings?.set_timer || false : false;
		heating_dur_usg_limit = relaySettings ? relaySettings?.timer_dur || 0 : 0;

		onOff_Function1(
			infinityOn_Toggle == true ? heating_dur_usg_limit : 0,
			assosciate_devices,
			switchId,
			onoffValue,
			current_level,
			percent_type,
		); // i passed extra two parameter assosciate devices and selecteddevice
		// }
	} else if (onoffValue == false) {
		onOff_Function1(0, assosciate_devices, switchId, onoffValue, current_level, percent_type); //// i passed extra two parameter assosciate devices and selecteddevice
	}
};

const createNotify = async (data) => {
	if (data?.float_sensor) {
		const floatSettings = {
			serial_no: data.serial_no,
			relayId: data?.relay_id == 0 ? "1" : String(data?.relay_id),
			settings: { float_status: data.sens_err_status == 3 ? true : false },
		};
		store.dispatch(updateDeviceSettings(floatSettings));
		log.sys("CREATE NOTIFY FLOAT SETTINGS", floatSettings);
	}
	const [
		allDevices,
		// notification,
		// notification, maintenance
	] = await Promise.all([
		getAllDeviceList(),
		// notify_events(data),
		//  manitenance_evnt(data)
	]);

	var name = data.serial_no;
	allDevices?.findIndex(function (el) {
		if (el.serial_no == data.serial_no) {
			name = el.name;
		}
	});
	await last_schedule_updated_check(data);

	// scheduler last update
	// if (notification?.length) {
	// 	var final = [];
	// 	notification.forEach(function (element) {
	// 		var event = {};
	// 		event.id = element.id;
	// 		event.title = element.message;
	// 		event.time = new Date();
	// 		event.name = name;
	// 		event.serial_no = data.serial_no;
	// 		if (Object.keys(event).length == 5) {
	// 			final.push(event);
	// 			if (event.id == 12 || event.id == 13) {
	// 				Notification_ReAckowledgement.notification_Decider(
	// 					event.id,
	// 					allDevices,
	// 					data.serial_no,
	// 					data,
	// 				);
	// 			}
	// 		}
	// 	});
	// 	Notification_storage(final);
	// }
	if (
		// event.id == 12 || event.id == 13
		data?.float_sensor
	) {
		Notification_ReAckowledgement.notification_Decider(18, allDevices, data.serial_no, data);
	}
	// 		}
	// 	});
	// Notification_storage(final);
	// }
};

const panelSettingsUpdate = async (data) => {
	if (data?.serial_no) {
		let prevSettingInfo = store.getState().settings_state.settings_data[data?.serial_no];
		let settings_Switches = JSON.parse(JSON.stringify(prevSettingInfo || {}));
		let listOfSwitches = getSwitchesDetails_Temp(data?.serial_no);
		let voltage_settings = {
			low_volt_thrs:
				data?.low_volt_thrs !== undefined
					? data?.low_volt_thrs
					: (prevSettingInfo?.low_volt_thrs ?? "160"),
			high_volt_thrsh:
				data?.high_volt_thrsh !== undefined
					? data.high_volt_thrsh
					: (prevSettingInfo?.high_volt_thrsh ?? "275"),
			enable_low_volt:
				data?.enable_low_volt !== undefined
					? data.enable_low_volt
					: (prevSettingInfo?.enable_low_volt ?? 0),
			enable_high_volt:
				data?.enable_high_volt !== undefined
					? data.enable_high_volt
					: (prevSettingInfo?.enable_high_volt ?? 0),
			periodic_on_off: listOfSwitches?.periodic_on_off || false,
		};

		if (listOfSwitches && listOfSwitches?.switches?.length) {
			settings_Switches = { ...voltage_settings };
			const manualLockSwitchNumbers = Array.isArray(data?.manual_lock)
				? data.manual_lock.map((value) => Number(value)).filter((value) => Number.isFinite(value))
				: [];

			listOfSwitches?.switches.forEach((ele, index) => {
				const {
					switch_name,
					switch_type,
					switch_image,
					src_name,
					enrg_id,
					is_dimmer_supported,
					switch_id,
					...rest
				} = ele;
				const prevRelaySettings = prevSettingInfo?.[switch_id] ?? {};

				settings_Switches[ele?.switch_id] = {
					...rest,
					timer_dur: ele?.timer_dur || 0,
					set_timer: ele?.set_timer || false,
					lock_on: manualLockSwitchNumbers.includes(index + 1),
					app_switch_lock:
						ele?.app_switch_lock !== undefined
							? ele.app_switch_lock
							: (prevRelaySettings.app_switch_lock ?? false),
				};
				//node type == 2 means force the energy id config same for all
			});

			let updateData = {
				serial_no: data?.serial_no,
				settings: settings_Switches,
			};

			store.dispatch(updateDeviceSettings(updateData));
		}
	}
};

export const Notification_storage = async (data) => {
	var temp = await storage.getItem("Notifications");
	temp = temp ? temp : [];
	if (data.length) {
		data.forEach(async (el) => {
			if (temp.length >= 30) {
				temp.shift();
				temp.push(el);
				await storage.setItem("Notifications", temp);
			} else {
				temp.push(el);
				await storage.setItem("Notifications", temp);
			}
		});
		await storage.setItem("Notifications", temp);
		var is_notify = await storage.getItem("is_unread");
		is_notify = is_notify ? is_notify : { notification: false, maintenance: false };
		is_notify.notification = true;
		await storage.setItem("is_unread", is_notify);
		appEventEmitter.emit("Trigger", { notification: true });
	}
};

export const sendFirmwareScheduledTimeToDevice = async (
	serial_no,
	app_id,
	LatestBuildNumber,
	updateNowFlag,
	url,
	url_length,
	bin_file_size,
) => {
	let data = {
		setorquery: 1,
		message: "frimwareUpdateInfo",
		total_bin_size: bin_file_size, // UPDATE BIN SIZE
		url: url, // UPDATE URL
		url_length: url_length,
		updateMode: 0,
		modeOfdata: 0, // CHANGED FROM 2 TO 0
		app_id: app_id,
		build_number: LatestBuildNumber,
		updateNowFlag: updateNowFlag,
	};
	let { frame, trancact } = await frimware_Update_Info(data);
	// await RetryMsg_Timer.retries_Message_Function(
	// 	frame,
	// 	serial_no,
	// 	trancact,
	// 	33,
	// 	undefined,
	// 	true
	// );

	socketioEmit_Events(
		{ frame, data: { ...data, msg_id: 33 }, serial_no, readOnly: false },
		"8",
	);
};

const Device_power_on1 = async (data) => {
	log.sys("DEVICE POWER ON MESSAGE RECEIVED FROM DEVICE", data);

	if (data.time_resync_req) {
		var { frame } = await time_sync_request(0, data, 0);
		const isReactNative =
			typeof navigator !== "undefined" && navigator.product === "ReactNative";
		if (isReactNative) {
			appEventEmitter.emit("SendBLEMessage", frame, data.serial_no, data?.interFace, "", "", 17);
		} else {
			sendSocketIOMessage(frame, data.serial_no, data?.interFace, "", "", 17);
		}
	}
};

const PARAM_ID_MAP = {
	hvac_mode_sts: 0,
	fan_speed_sts: 1,
	setpoint_sts: 2,
	low_temp_protect_setpoint_sts: 3,
	cooling_valve_sts: 4,
	eco_mode_sts: 5,
	sleep_mode_sts: 6,
	low_temp_protect_sts: 7,
	display_temp_sel_sts: 8,
	button_lock_sts: 9,
};

const deviceSettingsUpdate = async (incommingData, set_query = 1) => {
	log.sys("DEVICE SETTINGS RESPONSE RECEIVED FROM DEVICE", incommingData);
	if (set_query) {
		const activeKeys = Object.keys(incommingData).filter(
			(key) => incommingData[key] == "1" || incommingData[key] === true,
		);

		try {
			if (activeKeys.length > 0) {
				const settingsInfo = getSettingsInfo();
				const hasValue = settingsInfo.value !== undefined;
				const hasToggle = settingsInfo?.toggle !== undefined;
				const setting_value =
					hasValue && hasToggle
						? { value: settingsInfo.value, status: settingsInfo.toggle }
						: hasValue
							? settingsInfo.value
							: settingsInfo.toggle;

				let settingValue;

				if (settingsInfo.paramId == 8) {
					settingValue = setting_value ? 1 : 0;
				} else if (settingsInfo.paramId == 7) {
					settingValue = {
						value: settingsInfo.value,
						status: settingsInfo?.toggle,
					};
				} else {
					settingValue = setting_value;
				}

				let payload = {
					device_id: settingsInfo?.deviceId,
					setting_key: settingsInfo.key,
					switch_id: 1,
					setting_value: settingValue,
				};
				const response = await apiService({
					url: "devices/update-thermo-info",
					data: payload,
				});
				if (response?.status >= 200 && response?.status <= 299) {
					let updateData = {
						serial_no: incommingData?.serial_no,
						relayId: 1,
						settings: {
							[settingsInfo.key]: setting_value,
						},
					};
					if (
						settingsInfo.paramId == 5 ||
						settingsInfo.paramId == 6 ||
						settingsInfo.paramId == 9 ||
						settingsInfo.paramId == 8 ||
						settingsInfo.paramId == 4 ||
						settingsInfo.paramId == 7
					) {
						appEventEmitter.emit("LOADER_STATUS", false);
					}

					store.dispatch(updateDeviceSettings(updateData));
					if (settingsInfo.paramId == 2) {
						toastShow("Temperature updated successfully", "success");
					} else if (settingsInfo.paramId == 5) {
						toastShow("Eco Mode updated successfully", "success");
					} else if (settingsInfo.paramId == 9) {
						toastShow("Auto Fan feature updated successfully", "success");
					} else if (settingsInfo.paramId == 8) {
						toastShow("Updated Succesfully", "success");
					} else if (settingsInfo.paramId == 4) {
						toastShow("Cooling Valve updated Succesfully", "success");
					} else if (settingsInfo.paramId == 6) {
						toastShow("Sleep Mode updated Succesfully", "success");
					} else if (settingsInfo.paramId == 7) {
						toastShow(
							`Low Temperature Protection settings ${settingsInfo?.toggle ? "saved successfully" : "disabled successfully"}`,
							"success",
						);
					}
				}
				setSettingsInfo({});
			}
		} catch (err) {
			console.error("Update failed:", JSON.stringify(err));
		}
	} else {
		try {
			let apiPayload = {
				serial_no: incommingData?.serial_no,
				switch_id: 1,
				setting_key: [],
				setting_value: [],
			};
			let data = incommingData;

			if (
				data?.low_temp_protect_sts !== undefined &&
				data?.low_temp_protect_setpoint_sts !== undefined
			) {
				apiPayload.setting_key.push("low_temp_protect_sts");
				apiPayload.setting_value.push({
					status: data.low_temp_protect_sts,
					value: data.low_temp_protect_setpoint_sts,
				});
			}

			const normalMappings = {
				hvac_mode_sts: "hvac_mode_sts",
				fan_speed_sts: "fan_speed_sts",
				button_lock_sts: "button_lock_sts",
				setpoint_sts: "setpoint_sts",
				cooling_valve_sts: "cooling_valve_sts",
				eco_mode_sts: "eco_mode_sts",
				sleep_mode_sts: "sleep_mode_sts",
				display_temp_sel_sts: "display_temp_sel_sts",
			};

			Object.keys(normalMappings).forEach((key) => {
				if (data[key] !== undefined) {
					apiPayload.setting_key.push(normalMappings[key]);
					apiPayload.setting_value.push(data[key]);
				}
			});

			const cleanSettings = Object.keys(normalMappings).reduce((acc, key) => {
				if (data?.[key] !== undefined) {
					acc[key] = data[key];
				}
				return acc;
			}, {});
			let updateData = {
				serial_no: incommingData?.serial_no,
				relayId: 1,
				settings: cleanSettings,
			};

			store.dispatch(updateDeviceSettings(updateData));

			let payload = {
				url: "devices/update-batch-thermo-info",
				data: apiPayload,
			};
			if (getScreenInitalize()) {
				setThermoSettingsPayload(payload);
			} else {
				apiService(payload);
			}
		} catch (e) {
			log.err("QUERY 84", e);
		}
	}
};

const settingsUpdateFromDevice = (deviceData, dispatch) => {
	if (deviceData) {
		const deviceDataArray = [deviceData];
		setAllDevicesList(deviceDataArray);

		if (deviceDataArray.length) {
			let settingsList = {};
			let panelInfoList = {};
			let dataArray = {};

			deviceDataArray.forEach((item) => {
				if (item?.switches?.length) {
					dataArray[item.serial_no] = {
						switches: item.switches,
						node_type: item.node_type,
						periodic_on_off: item?.periodic_on_off || false,
						timezone: item?.timezone || "",
						region: item?.region || "",
					};
					let settings_Switches = {
						periodic_on_off: item?.periodic_on_off || false,
						timezone: item?.timezone || "",
						region: item?.region || "",
					};
					item.switches.forEach((ele, index) => {
						settings_Switches[ele.switch_id] = {
							timer_dur: ele?.timer_dur ?? 0,
							set_timer: ele?.set_timer ?? false,
							lock_on: false,
							...(ele?.is_dimmer_supported ? { current_level: ele?.current_level } : {}),
							...(ele?.hvac_mode_sts !== undefined ? { hvac_mode_sts: ele?.hvac_mode_sts } : {}),
							...(ele?.fan_speed_sts !== undefined ? { fan_speed_sts: ele?.fan_speed_sts } : {}),
							...(ele?.button_lock_sts !== undefined ? { lock_on: ele?.button_lock_sts } : {}),
							...(ele?.setpoint_sts !== undefined ? { setpoint_sts: ele?.setpoint_sts } : {}),
							...(ele?.cooling_valve_sts !== undefined
								? { cooling_valve_sts: ele?.cooling_valve_sts }
								: {}),
							...(ele?.eco_mode_sts !== undefined ? { eco_mode_sts: ele?.eco_mode_sts } : {}),
							...(ele?.sleep_mode_sts !== undefined ? { sleep_mode_sts: ele?.sleep_mode_sts } : {}),
							...(ele?.fan_post_run_sts !== undefined
								? { fan_post_run_sts: ele?.fan_post_run_sts }
								: {}),
							...(ele?.auto_fan_sts !== undefined ? { auto_fan_sts: ele?.auto_fan_sts } : {}),
							...(ele?.display_temp_sel_sts !== undefined
								? { display_temp_sel_sts: ele?.display_temp_sel_sts }
								: {}),
						};
					});
					settingsList[item.serial_no] = settings_Switches;

					panelInfoList[item.serial_no] = {
						switches: item.switches,
						node_type: item.node_type,
						periodic_on_off: item?.periodic_on_off || false,
					};
				}
			});
			// let timeZoneData = getDeviceTimeZone();
			// setDeviceTimeZone({
			// 	...timeZoneData,
			// 	timezone: data?.timezone || timeZoneData?.timezone,
			// });
			dispatch(updateMultipleDeviceSettings(settingsList));
			setSwitchesDetails_Temp(dataArray);
			dispatch(setPanelInfo(panelInfoList));
		}
	}
};

const panelSettingsUpdate1 = async (data) => {
	if (data?.serial_no) {
		let prevSettingInfo = store.getState().settings_state.settings_data[data?.serial_no];
		let settings_Switches = JSON.parse(JSON.stringify(prevSettingInfo || {}));
		let listOfSwitches = getSwitchesDetails_Temp(data?.serial_no);
		let voltage_settings = {
			low_volt_thrs:
				data?.low_volt_thrs !== undefined
					? data?.low_volt_thrs
					: (prevSettingInfo?.low_volt_thrs ?? "160"),
			high_volt_thrsh:
				data?.high_volt_thrsh !== undefined
					? data.high_volt_thrsh
					: (prevSettingInfo?.high_volt_thrsh ?? "275"),
			enable_low_volt:
				data?.enable_low_volt !== undefined
					? data.enable_low_volt
					: (prevSettingInfo?.enable_low_volt ?? 0),
			enable_high_volt:
				data?.enable_high_volt !== undefined
					? data.enable_high_volt
					: (prevSettingInfo?.enable_high_volt ?? 0),
			periodic_on_off: listOfSwitches?.periodic_on_off || false,
		};

		if (listOfSwitches && listOfSwitches?.switches?.length) {
			settings_Switches = { ...voltage_settings };
			const manualLockSwitchNumbers = Array.isArray(data?.manual_lock)
				? data.manual_lock.map((value) => Number(value)).filter((value) => Number.isFinite(value))
				: [];

			listOfSwitches?.switches.forEach((ele, index) => {
				const {
					switch_name,
					switch_type,
					switch_image,
					src_name,
					enrg_id,
					is_dimmer_supported,
					switch_id,
					...rest
				} = ele;
				const prevRelaySettings = prevSettingInfo?.[switch_id] ?? {};

				settings_Switches[ele?.switch_id] = {
					...rest,
					timer_dur: ele?.timer_dur || 0,
					set_timer: ele?.set_timer || false,
					lock_on: manualLockSwitchNumbers.includes(index + 1),
					app_switch_lock:
						ele?.app_switch_lock !== undefined
							? ele.app_switch_lock
							: (prevRelaySettings.app_switch_lock ?? false),
				};
				//node type == 2 means force the energy id config same for all
			});

			let updateData = {
				serial_no: data?.serial_no,
				settings: settings_Switches,
			};

			store.dispatch(updateDeviceSettings(updateData));
		}
	}
};

const offline_index_sync_wait1 = async (data1) => {
	try {
		// remove unwanted loginState usage
		const allDevices = await getAllDeviceList();
		var index = allDevices?.findIndex(function (element) {
			return element.serial_no === data1.serialNo;
		});
		if (index != -1) {
			var final_last_synced_time_stamp = await last_sync_timeStamp_cal(data1.serialNo);
			log.sys("final_last_synced_time_stamp", final_last_synced_time_stamp);
			var { data, frame, trancact } = await offline_msg_info_json(
				final_last_synced_time_stamp,
				data1?.instantUpdate ? 1 : 0,
			);

			const isReactNative =
				typeof navigator !== "undefined" && navigator.product === "ReactNative";
			if (isReactNative) {
				appEventEmitter.emit(
					"SendBLEMessage",
					frame,
					allDevices[index].serial_no,
					undefined,
					undefined,
					undefined,
					26,
					trancact,
					data,
				);
			} else {
				sendSocketIOMessage(
					frame,
					allDevices[index].serial_no,
					undefined,
					undefined,
					undefined,
					26,
					trancact,
					data,
				);
			}
		}
	} catch (e) {
		log.err(`Error sending the last session time stamp :  ${JSON.stringify(e)}`);
	}
};

/**
 * Filters switch types based on required switch type(s)
 * @param {Array} allSwitches - All available switch type objects
 * @param {string|string[]|null|undefined} requiredSwitchType - Single or multiple switch types to filter by
 * @returns {Array} - Filtered array with matched switches or all switches if no match
 */
const getFilteredSwitchType = (allSwitches = [], requiredTypes) => {
	if (!Array.isArray(allSwitches) || !allSwitches.length) return [];
	if (!requiredTypes?.length) return allSwitches;

	const typeSet = new Set(requiredTypes);
	const matched = allSwitches.filter(({ switch_type }) => typeSet.has(switch_type));

	return matched.length ? matched : allSwitches;
};

const SWITCH_TYPE_MAP = {
	[DEVICE_TYPE.DIMMER]: [SWITCH_TYPE.LIGHT_DIMMER, SWITCH_TYPE.FAN_CONTROL],
	[DEVICE_TYPE.SMAMP_MAX]: [SWITCH_TYPE.SMAMPMAX],
	[DEVICE_TYPE.SMAZER]: [SWITCH_TYPE.SMAZER],
	[DEVICE_TYPE.SZEPHYR]: [SWITCH_TYPE.SZEPHYR],
	[DEVICE_TYPE.IR_SENSOR]: [SWITCH_TYPE.IR_TELEVISION, SWITCH_TYPE.IR_AIR_CONDITIONER],
	[DEVICE_TYPE.MOTION_SENSOR]: [SWITCH_TYPE.MOTION_SENSOR],
	[DEVICE_TYPE.MULTI_SENSOR]: [SWITCH_TYPE.MULTI_SENSOR],
	[DEVICE_TYPE.WATER_SENSOR]: [SWITCH_TYPE.WATER_LEVEL],
};

const getRequiredSwitchTypes = (type) => SWITCH_TYPE_MAP[type] ?? null;

const queryMetricsData = async (enrg_id, serial_no, node_type = 1, productId) => {
	try {
		let enrg_desired_ID =
			productId == "6" || productId == "1"
				? 1
				: node_type == 4
					? THREEPHASE_ENRGY_ID_PARAM[enrg_id] || THREEPHASE_ENRGY_ID_PARAM[1]
					: ENERGY_ID_PARAM[enrg_id] || ENERGY_ID_PARAM[0];
		const { frame, trancact, data } = await queryPeriodic(enrg_desired_ID, productId);

		sendSocketIOMessage(frame, serial_no, undefined, undefined, undefined, 47, trancact, data);
	} catch (error) {
		log.err("queryMetricsData Error", { enrg_id, serial_no, node_type, error: error });
	}
};
export {
	addThermoFeature,
	PanelInfoUpdate,
	deviceLoadingControl_Panel,
	findIndexConfig,
	settingsUpdateFromDevice,
	instantonoffstatusFunc,
	createNotify,
	setONPanel,
	Device_power_on1,
	dimerControlUpdateFromDevice,
	deviceSettingsUpdate,
	getEnrgId,
	panelSettingsUpdate,
	panelSettingsUpdate1,
	offline_index_sync_wait1,
	getFilteredSwitchType,
	getRequiredSwitchTypes,
	queryMetricsData,
};
