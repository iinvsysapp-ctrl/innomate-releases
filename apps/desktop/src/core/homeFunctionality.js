import {
	app_id_encode,
	instantOnOFF,
	offline_msg_info_json,
	smokeReset,
} from "../helper/commonfunction/functionjson.js";
import { sendMessage } from "../helper/messageSender/messageSender.js";
import {
	getDeviceId,
	getLatestTimeStamp,
	getPanelLatestTimeStamp,
	getProductId,
	getSwitchesDetails_Temp,
	set_auth_sync,
} from "../helper/pojoFile/common_pojo.js";
import {
	intial_Serverconnection_Data,
	panel_initial_query,
	periodic_query,
} from "../helper/serverconnection.js";
import { socketConnectionLisnter } from "../Socket/socketio.js";
import eventEmitter from "../store/eventemitter.js";
import { store } from "@packages/shared";
import {
	CONNECTION_STATUS,
	CURRENT_DEVICE_STATUS,
	ERROR,
	FAILED,
	GENERAL,
	HomeAnalyticsPrecision,
	INFO,
	PERIODIC,
	PRODUCTID,
	SCHEDULER,
	SERVER,
	SUCCESS,
} from "./Constant.js";
import { saveConsoles } from "./logManager.js";
import { analyticsPostApiCall, postApiCall } from "../auth/Api.js";
import { PeriodicData_Structure_Form, settingInfoUpdate } from "../store/action.js";
import { Notification_ReAckowledgement } from "./listener.js";
import toast from "react-hot-toast";
import {
	setAssociativeDevice,
	setDeviceState,
	updatePanelInfo,
} from "@packages/shared/src/redux/slice/associativeDevice_slice.js";
import {
	setConnection,
	setDeviceLoader,
	setLoader,
	setOnOffState,
	setPeriodicData,
} from "@packages/shared/src/redux/slice/deviceStatus_slice.js";
import { updateDeviceSettings } from "@packages/shared/src/redux/slice/settings_slice.js";

const applicationStateUpdateFunc = async (data) => {
	store.dispatch({ type: "ASSOCIATIVEDEVICE", payload: data });
};

const associateDeviceUpdate = async (data) => {
	const prevData = store.getState().associativeDevice || [];

	const updatedDevices = prevData.map((dev) => (dev.serial_no == data.serial_no ? data : dev));
	store.dispatch({
		type: "ASSOCIATIVEDEVICE",
		payload: updatedDevices,
	});
};

const deviceStateUpdate = async (newDevices) => {
	const prevDevices = store.getState()?.associativeDevice || [];

	const mergedDevices = newDevices.map((newDev) => {
		const oldDev = prevDevices.find((d) => d.serial_no == newDev.serial_no);

		if (!oldDev) return newDev;

		const oldSwitches = oldDev.device_details?.switches_details || [];
		const newSwitches = newDev.device_details?.switches_details || [];
		console.error("oldSwitches", oldSwitches, "newswitch", newSwitches);
		newDev.device_details.switches_details = newSwitches.map((sw) => {
			const prev = oldSwitches.find((o) => o.switch_id == sw.switch_id) || {};
			return {
				...prev,
				...sw,
			};
		});

		return {
			...oldDev,
			...newDev,
			device_details: {
				...oldDev.device_details,
				...newDev.device_details,
			},
		};
	});

	store.dispatch({ type: "ASSOCIATIVEDEVICE", payload: mergedDevices });
};

const setConnectionUpdate = async (data) => {
	let All_Devices = store.getState()?.deviceDetails_state.associativeDevice;

	saveConsoles(
		`${INFO} ${CONNECTION_STATUS} ${JSON.stringify(
			data.serial_no,
		)} setConnectionUpdate function called ==> ${JSON.stringify(data)} ${JSON.stringify(
			All_Devices,
		)}`,
	);
	try {
		if (All_Devices && All_Devices?.length) {
			let index = All_Devices.findIndex((device) => device.serial_no == data.serial_no);
			if (data && data?.serial_no) {
				let connection_data = store.getState().deviceStatus_state.connection;
				let current_data = connection_data[data.serial_no]
					? connection_data[data.serial_no]
					: {
							localConnection: false,
							serverConnection: false,
							connection: false,
						};
				console.warn("curret data", current_data);
				if ("data" in data) {
					if (current_data?.serverConnection != data.data) {
						// All_Devices[index].serverConnection = data.data;
						// All_Devices[index].connection = All_Devices[index].serverConnection;

						const dispatchPromises = [
							store.dispatch(setLoader(data.data)),
							store.dispatch(
								setConnection({
									serial_no: data.serial_no,
									type: "server",
									data: data.data,
								}),
							),
						];

						await Promise.all(dispatchPromises);
						if (data.data) {
							saveConsoles(
								` ${INFO} ${CONNECTION_STATUS} ${SUCCESS} ${JSON.stringify(
									data.serial_no,
								)} **************Connection comming from server True*************** ${
									All_Devices[index].token_key
								} ${All_Devices[index].app_id} ${data.serial_no}`,
							);

							if (All_Devices[index].token_key && All_Devices[index].app_id) {
								saveConsoles(
									`${INFO} ${CONNECTION_STATUS} ${SUCCESS} ${JSON.stringify(
										data.serial_no,
									)} setConnectionUpdate connectioned established ${current_data?.connection}`,
								);
								if (All_Devices[index].product_Id == 5) {
									await panel_initial_query(data.serial_no);
								}
								await periodic_query(data.serial_no);

								await intial_Serverconnection_Data(
									data.serial_no,
									All_Devices[index].token_key,
									All_Devices[index].app_id,
								);

								store.dispatch(setAssociativeDevice(All_Devices));
							} else {
								saveConsoles(
									`${INFO} ${CONNECTION_STATUS} ${SUCCESS} ${JSON.stringify(
										data.serial_no,
									)} setConnectionUpdate APP ID not found  ${current_data?.connection}`,
								);
								if (All_Devices[index].localConnection != true) {
									set_auth_sync(true, data.serial_no);
									var { frame, trancact } = await app_id_encode(1, 0, 0, 0, 0);
									sendMessage(frame, data.serial_no, SERVER, undefined, undefined, 13, trancact, {
										Current_Device: All_Devices[index],
										Usertoken: 0,
									});
								} else {
									saveConsoles(
										`${INFO} ${CONNECTION_STATUS} ${FAILED} ${JSON.stringify(
											data.serial_no,
										)} setConnectionUpdate APP ID not found Local connection true  ${
											current_data.connection
										}`,
									);
								}

								store.dispatch(setAssociativeDevice(All_Devices));
							}
						} else {
							if (All_Devices[index].product_Id === 5) {
								if (!All_Devices[index].device_details.src1_details) {
									All_Devices[index].device_details.src1_details = {};
								}
								All_Devices[index].device_details.src1_details.eleTempQueryStatus = false;
								if (!All_Devices[index].device_details.src2_details) {
									All_Devices[index].device_details.src2_details = {};
								}
								All_Devices[index].device_details.src2_details.eleTempQueryStatus = false;
							} else {
								All_Devices[index].temperQueryStatus = false;
								All_Devices[index].eleTempQueryStatus = false;
							}

							store.dispatch(setAssociativeDevice(All_Devices));
							saveConsoles(
								`${INFO} ${CONNECTION_STATUS} ${FAILED} ${JSON.stringify(
									data.serial_no,
								)} setConnectionUpdate connection false ${JSON.stringify(data)} ${JSON.stringify(
									All_Devices,
								)}`,
							);
						}
					} else {
						saveConsoles(
							`${INFO} ${CONNECTION_STATUS} ${FAILED} ${JSON.stringify(
								data.serial_no,
							)} setConnectionUpdate trying to update connection twice in server connection  ${JSON.stringify(
								data,
							)}`,
						);
					}
				} else {
					saveConsoles(
						`${INFO} ${CONNECTION_STATUS} ${FAILED} ${JSON.stringify(
							data.serial_no,
						)} setConnectionUpdate data not found false ${data}`,
					);
				}
			}
		} else {
			saveConsoles(
				`${INFO} ${CONNECTION_STATUS} ${FAILED} ${JSON.stringify(
					data.serial_no,
				)} setConnectionUpdate All_Devices serial number not found step 2 ==> ${All_Devices}`,
			);
		}
	} catch (err) {
		saveConsoles(
			`${ERROR} ${CONNECTION_STATUS} ${FAILED} ${JSON.stringify(
				data.serial_no,
			)} setConnectionUpdate ==> ${err}`,
		);
	}
};

const instantOnOffstatusUpdate = async (data) => {
	let associateDevices = store.getState()?.deviceDetails_state.associativeDevice;
	let All_Devices = [...associateDevices];
	saveConsoles(
		`${INFO} ${CURRENT_DEVICE_STATUS} ${JSON.stringify(
			data.serial_no,
		)} instantonoffstatusFunc, data ${JSON.stringify(data)}`,
	);

	if (All_Devices && All_Devices?.length) {
		let index = All_Devices.findIndex((device) => device.serial_no == data.serial_no);

		if (All_Devices[index]) {
			if (All_Devices[index].product_Id == 5) {
				const device = {
					...All_Devices[index].device_details,
					switches_details: [...(All_Devices[index].device_details?.switches_details || [])],
				};

				device.switches_details = device.switches_details || [];
				device.switches_details = device.switches_details.slice(
					0,
					All_Devices[index].device_details?.switches,
				);
				All_Devices[index] = {
					...All_Devices[index],
					device_details: device,
				};
				if (data.msg_id == 46) {
					const relayStatus = Array.isArray(data.relay_status)
						? data.relay_status
						: [data.relay_status];

					for (let i = 0; i < All_Devices[index].device_details?.switches; i++) {
						if (!device.switches_details[i]) {
							device.switches_details[i] = {};
						}
						let relay_status = relayStatus?.includes(i + 1);

						let onOffDetails = {
							serial_no: data.serial_no,
							data: relay_status,
							relayId: i + 1,
						};
						const oldStatus =
							store.getState().deviceStatus_state.onOffState[data.serial_no]?.[i + 1];
						if (oldStatus != relay_status) {
							// store.dispatch(await OnOff_Structure_Form(relay_details, relay_status));
							store.dispatch(setOnOffState(onOffDetails));
						}
						let loaderInfo = {
							serial_no: data.serial_no,
							data: false,
							relayId: i + 1,
						};
						store.dispatch(setDeviceLoader(loaderInfo));
						// store.dispatch(await Loader_Update(relay_details, false));
					}
				} else if (data.msg_id == 18) {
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
						// store.dispatch(await OnOff_Structure_Form(relay_details, relayStatus));
						store.dispatch(setOnOffState(onOffDetails));
					}
					let loaderInfo = {
						serial_no: data.serial_no,
						data: false,
						relayId: relayId,
					};
					store.dispatch(setDeviceLoader(loaderInfo));
				}

				if (data?.query_notify) {
					let deviceStates = store.getState().deviceDetails_state.deviceState;

					let currentDevice = deviceStates[data.serial_no] || {};
					if (currentDevice?.deviceStateType == 8 && !Object.values(data.state).includes(8)) {
						store.dispatch(setDeviceState(0, data.serial_no));
					} else if (
						currentDevice?.deviceStateType == 9 &&
						!Object.values(data.state).includes(9)
					) {
						store.dispatch(setDeviceState(0, data.serial_no));
					}

					Object.keys(data.state).forEach(async (key) => {
						const stateValue = data.state[key];

						let relay_name = All_Devices[index]?.device_details.switches_details.find(
							(item) => String(item.switch_id) === String(key),
						);
						relay_name = relay_name ? relay_name.name : "Switch";

						if (stateValue === 1 && data?.app_id !== All_Devices[index].app_id) {
							store.dispatch(setDeviceState(1, data?.serial_no));
							data?.relay_status.includes(Number(key))
								? toast.success(`${All_Devices[index].name}-${relay_name} turned ON via App button`)
								: toast.success(`${All_Devices[index].name}-${relay_name} turned OFF via App button`);
						} else if (stateValue === 2) {
							store.dispatch(setDeviceState(2, data?.serial_no));
							data?.relay_status.includes(Number(key))
								? toast.success(
										`${All_Devices[index].name}-${relay_name} turned OFF via physical button`,
									)
								: toast.success(
										`${All_Devices[index].name}-${relay_name} turned OFF via physical button`,
									);
						} else if (stateValue == 5) {
							store.dispatch(setDeviceState(5, data?.serial_no));
							toast.error(`${All_Devices[index].name}-${relay_name} High current detected`);
						} else if (stateValue == 8) {
							store.dispatch(setDeviceState(8, data?.serial_no));
							toast.error(
								`${All_Devices[index].name}-${relay_name} auto cut off due to high voltage`,
							);
						} else if (stateValue == 9) {
							store.dispatch(setDeviceState(9, data?.serial_no));
							toast.error(`${All_Devices[index].name}-${relay_name} auto cut off due to low voltage`);
						}
					});
					return Notification_ReAckowledgement.notification_Decider(
						101,
						All_Devices[index],
						data?.serial_no,
					);
				}
			} else {
				let onOffDetails = {
					serial_no: data.serial_no,
					data: !!data.relay_status,
					relayId: 1,
				};
				store.dispatch(setOnOffState(onOffDetails));

				// All_Devices[index].onOffStatus = !!data.relay_status;
			}
		}
		//query_notify 0 - means query, 1 - means notify

		saveConsoles(
			`${INFO} ${CURRENT_DEVICE_STATUS} ${JSON.stringify(
				data.serial_no,
			)} instantonoffstatusFunc after data update ${JSON.stringify(All_Devices[index])}`,
		);
		if (All_Devices[index].product_Id == 5) {
			store.dispatch(setAssociativeDevice(All_Devices));
		}

		eventEmitter.emit("loaderCallFunc", -1);
	}
};

export const analyticsKeyNameFunc = async (array, keyMap) => {
	return array.map((obj) => {
		return Object.keys(obj).reduce((acc, key) => {
			const newKey = keyMap[key] || key; // Use the new key if it exists in the keyMap, otherwise use the original key
			acc[newKey] = obj[key];
			acc["user_id"] = store.getState().user_state.user_id;
			acc["device_Id"] = getDeviceId();
			return acc;
		}, {});
	});
};

export const analyticsAssignOldKeyNameFunc = async () => {
	var data;
	var Szephyr = {
		relay_start_time: "ac_on_time",
		duration: "ac_on_off_dur",
		ses_strt_temp: "start_temp",
		ses_stop_temp: "end_temp",
		total_energy: "energy_used",
	};
	var Samazer = {
		relay_start_time: "htr_on_time",
		duration: "htr_on_off_dur",
		ses_strt_temp: "start_temp",
		ses_stop_temp: "end_temp",
		total_energy: "energy_used",
	};
	var SmampMax = {
		relay_start_time: "rly_on_time",
		duration: "rly_on_off_dur",
		ses_strt_temp: "start_temp",
		ses_stop_temp: "end_temp",
		total_energy: "energy_used",
	};
	switch (getProductId()) {
		case 1:
			data = Samazer;
			break;
		case 6:
			data = Szephyr;
			break;
		case 0:
			data = SmampMax;
	}

	return data;
};

export const geyserSessionUpdate = async (data) => {
	try {
		var keyMap = await analyticsAssignOldKeyNameFunc();
		var geyserSession = await analyticsKeyNameFunc([data.data], keyMap);

		const response = await analyticsPostApiCall(
			geyserSession,
			`${PRODUCTID[getProductId()]}/usage_session_Update`,
		);
		console.log("response geyser session", response);
	} catch (e) {
		console.log("errrrrrr", e);
	}
};
export const offline_index_sync_wait = async (data1) => {
	try {
		const allDevices = store.getState().deviceDetails_state.associativeDevice;
		var index = allDevices.findIndex(function (element) {
			return element.serial_no === data1.serialNo;
		});
		if (index != -1) {
			var final_last_synced_time_stamp =
				(await allDevices[index].product_Id) === 5
					? getPanelLatestTimeStamp()
					: getLatestTimeStamp();

			saveConsoles(
				`final_last_synced_time_stamp======================>${final_last_synced_time_stamp}`,
			);
			var { data, frame, trancact } = await offline_msg_info_json(
				final_last_synced_time_stamp,
				data1?.instantUpdate ? 1 : 0,
			);
			sendMessage(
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
	} catch (e) {
		saveConsoles(
			"66",
			`Error : Error sending the last session time stamp :  ${JSON.stringify(e)}`,
		);
	}
};

export const getLatestTimeStampAnalytics = async (time1, time2) => {
	const ts1 = time1.x + time1.y;
	const ts2 = time2.x + time2.y;

	return ts1 > ts2 ? ts1 : ts2;
};

const periodicDataUpdate = async (data) => {
	//  const { start, stop } = useSound(ALARM_SOUND, { loop: true, volume: 0.8 });
	//  const { start, stop } = createSound(ALARM_SOUND, { loop: true, volume: 0.8 });
	console.warn("data received in periodic", data);
	let All_Devices = store.getState()?.deviceDetails_state.associativeDevice;
	saveConsoles(
		`${INFO} ${PERIODIC} ${JSON.stringify(data.serial_no)} periodic_data_update ${JSON.stringify(
			data,
		)}`,
	);

	let index = All_Devices.findIndex((ele) => ele.serial_no == data?.serial_no);
	let prevData = store.getState().deviceStatus_state.periodic_data || {};

	if (index != -1) {
		const serial_exists = Object.keys(prevData).includes(data.serial_no);
		const prevSerialData = serial_exists ? prevData?.[data.serial_no] : {};
		const prevBucket = prevSerialData[1] || {};
		let PeriodicData = {
			1: { ...prevBucket },
		};

		switch (data.data.parameterID) {
			case 1:
				PeriodicData[1] = {
					...PeriodicData[1],
					current: isFinite(data.data.current)
						? parseFloat(
								(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							)
						: 0,
					voltage: isFinite(data.data.voltage)
						? parseFloat((parseInt(data.data.voltage) / 1000).toFixed(1))
						: 0,
					power: parseInt(data.data.power),
					eleTempQueryStatus: prevBucket.eleTempQueryStatus ?? true,
				};
				break;

			case 2:
				PeriodicData[1] = {
					...PeriodicData[1],
					temp: Math.round((data.data.temp / 1000) * 10) / 10,
					eleTempQueryStatus: prevBucket.eleTempQueryStatus ?? true,
				};
				break;
		}

		const final = {
			...prevData,
			[data.serial_no]: PeriodicData,
		};

		store.dispatch(setPeriodicData(final));
	}
};
let queue1 = false;
const periodic_data_update_ProuctType_five = async (data, getLatestState) => {
	if (queue1) {
		setTimeout(() => periodic_data_update_ProuctType_five(data, getLatestState), 50);
		return;
	}
	queue1 = true;
	try {
		await periodic_data_update2_ProuctType_five(data, getLatestState);
	} finally {
		queue1 = false;
	}
};

const periodic_data_update2_ProuctType_five = async (data) => {
	let prevData = store.getState().periodic_data;

	const serial_exists = Object.keys(prevData).includes(data.serial_no);
	let PeriodicData = serial_exists ? prevData[data.serial_no] : {};

	switch (data.data.parameterID) {
		case 6:
			PeriodicData = {
				...PeriodicData,

				1: {
					...PeriodicData[1],

					current: isFinite(data.data.current)
						? parseFloat(
								(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							)
						: 0,
					voltage: isFinite(data.data.voltage)
						? parseFloat(
								(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							)
						: 0,
					power: parseInt(data.data.power),
					eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
						? true
						: PeriodicData.eleTempQueryStatus,
				},
			};

			break;
		case 7:
			PeriodicData = {
				...PeriodicData,
				2: {
					...PeriodicData[2],

					current: isFinite(data.data.current)
						? parseFloat(
								(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							)
						: 0,
					voltage: isFinite(data.data.voltage)
						? parseFloat(
								(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							)
						: 0,
					power: parseInt(data.data.power),
					eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
						? true
						: PeriodicData.eleTempQueryStatus,
				},
			};

			break;
		case 8:
			PeriodicData = {
				...PeriodicData,
				3: {
					...PeriodicData[3],

					current: isFinite(data.data.current)
						? parseFloat(
								(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							)
						: 0,
					voltage: isFinite(data.data.voltage)
						? parseFloat(
								(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							)
						: 0,
					power: parseInt(data.data.power),
					eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
						? true
						: PeriodicData.eleTempQueryStatus,
				},
			};

			break;
		case 9:
			PeriodicData = {
				...PeriodicData,
				4: {
					...PeriodicData[4],

					current: isFinite(data.data.current)
						? parseFloat(
								(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							)
						: 0,
					voltage: isFinite(data.data.voltage)
						? parseFloat(
								(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							)
						: 0,
					power: parseInt(data.data.power),
					eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
						? true
						: PeriodicData.eleTempQueryStatus,
				},
			};

			break;
		case 10:
			PeriodicData = {
				...PeriodicData,
				5: {
					...PeriodicData[5],

					current: isFinite(data.data.current)
						? parseFloat(
								(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							)
						: 0,
					voltage: isFinite(data.data.voltage)
						? parseFloat(
								(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							)
						: 0,
					power: parseInt(data.data.power),
					eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
						? true
						: PeriodicData.eleTempQueryStatus,
				},
			};

			break;
		case 11:
			PeriodicData = {
				...PeriodicData,
				6: {
					...PeriodicData[6],

					current: isFinite(data.data.current)
						? parseFloat(
								(parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
							)
						: 0,
					voltage: isFinite(data.data.voltage)
						? parseFloat(
								(parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
							)
						: 0,
					power: parseInt(data.data.power),
					eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
						? true
						: PeriodicData.eleTempQueryStatus,
				},
			};

			break;
		default:
			break;
	}

	const final = {
		...prevData,
		[data.serial_no]: PeriodicData,
	};

	store.dispatch(setPeriodicData(final));
	// let final = {
	// 	...prevData,
	// 	[data.serial_no]: {
	// 		...(!serial_exists && prevData[data.serial_no]),
	// 		...PeriodicData,
	// 	},
	// };

	// store.dispatch(await PeriodicData_Structure_Form(final));
};

const allDeviceUpdate = async (data) => {
	var All_Devices = await store.getState()?.associativeDevice;
	saveConsoles(
		`${INFO} ${CURRENT_DEVICE_STATUS} ${JSON.stringify(data.serial_no)} allDeviceUpdate ${data}`,
	);

	let index = All_Devices.findIndex((device) => device.serial_no == data.serial_no);
	try {
		if (data.data && All_Devices[index]) {
			All_Devices[index].max_alaram_supported = data.data.max_alaram_supported;
			All_Devices[index].name = data.data.name;
		}

		if ("app_id" in data && All_Devices && All_Devices?.length) {
			All_Devices[index].app_id = data.app_id;
			All_Devices[index].token_key = data.token_key;
		}
		if ("HeatingDuration" in data) {
			All_Devices[index].heating_dur_usg_limit = data?.HeatingDuration;
		}
	} catch (e) {
		saveConsoles(
			`${ERROR} ${CURRENT_DEVICE_STATUS} ${JSON.stringify(
				data.serial_no,
			)} allDeviceUpdate, ERROR ${e}`,
		);
	}
	saveConsoles(
		`${INFO} ${CURRENT_DEVICE_STATUS} ${JSON.stringify(
			data.serial_no,
		)} allDeviceUpdate after data update ${JSON.stringify(All_Devices)}`,
	);

	store.dispatch(setAssociativeDevice(All_Devices));
};

export const switchAudio = new Audio("../assets/sounds/onOffSwitch.mp3");

const onOff = async (heating_duration, serial_no, relay_id = 1) => {
	let associateDevices = store.getState()?.deviceDetails_state.associativeDevice;
	let All_Devices = [...associateDevices];
	var index = All_Devices.findIndex(function (element) {
		return element.serial_no == serial_no;
	});
	saveConsoles(
		`${INFO} ${CURRENT_DEVICE_STATUS}  onOff function heating_duration and index ${heating_duration}, ${index}`,
	);

	const onOff_Status =
		store.getState().deviceStatus_state.onOffState[serial_no]?.[relay_id] || false;

	if (All_Devices[index]?.product_Id !== 5) {
		saveConsoles(
			`${INFO} ${CONNECTION_STATUS} onOff function selected serial number and current ONOFF status
  ${JSON.stringify(All_Devices)},
  ${JSON.stringify(All_Devices[index]?.onOffStatus)},
  ${JSON.stringify(All_Devices[index]?.serial_no)},${relay_id}`,
		);
	} else {
		saveConsoles(
			`${INFO} ${CONNECTION_STATUS} onOff function selected serial number and current ONOFF status
  ${JSON.stringify(All_Devices)},
  ${JSON.stringify(onOff_Status)},
  ${JSON.stringify(All_Devices[index]?.serial_no)},${relay_id}`,
		);
	}

	const connection =
		store.getState().deviceStatus_state.connection[serial_no]?.connection || false;
	if (connection) {
		var { frame, data, trancact } = await instantOnOFF(
			onOff_Status,
			heating_duration,
			All_Devices[index],
			relay_id,
		);
		await sendMessage(
			frame,
			All_Devices[index]?.serial_no,
			undefined,
			undefined,
			undefined,
			18,
			trancact,
			data,
		);
	}
};
const setON = async (duration = 0, serial_no, relay_id = 1) => {
	await onOff(duration, serial_no, relay_id);
};

const scheduleUpdateFromDevice = async (data) => {
	saveConsoles(
		`${INFO} ${SCHEDULER} ${JSON.stringify(
			data.serial_no,
		)} scheduleUpdateFromDevice function called ${JSON.stringify(data)}`,
	);

	let associativeDevices = store.getState().deviceDetails_state.associativeDevice;
	let alldevices = [...associativeDevices];
	var selectedDevice = alldevices.findIndex(function (element) {
		return element.serial_no === data.serial_no;
	});
	if (data.setorquery === 0) {
		data.schedule = data.schedule.filter(function (element) {
			return (element.hh > 0 || element.mm > 0) && element.enable_disable == 1;
		});
		saveConsoles(
			`${INFO} ${SCHEDULER} ${JSON.stringify(
				data.serial_no,
			)} scheduleUpdateFromDevice Filtered schedules, ${JSON.stringify(data.schedule)}`,
		);
		let scheduleTemp = { serial_no: data.serial_no, schedules: [] };
		let scheduledata = [];

		data.schedule.forEach(function (element) {
			if (element.appid == alldevices[selectedDevice]?.app_id) {
				const parsedDate = new Date(element.selectedtime);
				element.selectedtime = parsedDate.toISOString(); // Converts to ISO format in UTC
				scheduledata.push(element);
			}
		});

		scheduleTemp.schedules = scheduledata;
		saveConsoles(
			`${INFO} ${SCHEDULER} ${JSON.stringify(
				data.serial_no,
			)} scheduleUpdateFromDevice Before sending data ${JSON.stringify(scheduleTemp)}`,
		);
		eventEmitter.emit("device_schedule_updated", scheduleTemp);
	}
};

// const scheduleUpdateFromDevice = async (data) => {
// 	saveConsoles(
// 		`${INFO} ${SCHEDULER} ${JSON.stringify(
// 			data.serial_no
// 		)} scheduleUpdateFromDevice function called ${JSON.stringify(data)}`
// 	);
// 	let lastSynced = getlastSchedule_Synced();
// 	var scheduleTemp = await localStorage.getItem("ScheduleConfig");
// 	scheduleTemp = scheduleTemp ? JSON.parse(scheduleTemp) : {};

// 	saveConsoles(
// 		`${INFO} ${SCHEDULER} ${JSON.stringify(
// 			data.serial_no
// 		)} scheduleUpdateFromDevice schedule local data ${JSON.stringify(
// 			scheduleTemp
// 		)} ${JSON.stringify(lastSynced)}`
// 	);

// 	var alldevices = store.getState().associativeDevice;
// 	var selectedDevice = alldevices.findIndex(function (element) {
// 		return element.serial_no === data.serial_no;
// 	});
// 	if (data.setorquery === 0) {
// 		if (lastSynced) {
// 			localStorage.setItem("Scheduler_last_synced", JSON.stringify(lastSynced));
// 			setlastSchedule_Synced({});
// 		}

// 		data.schedule = data.schedule.filter(function (element) {
// 			return (element.hh > 0 || element.mm > 0) && element.enable_disable == 1;
// 		});
// 		saveConsoles(
// 			`${INFO} ${SCHEDULER} ${JSON.stringify(
// 				data.serial_no
// 			)} scheduleUpdateFromDevice Filtered schedules, ${JSON.stringify(data.schedule)}`
// 		);
// 		var scheduledata =
// 			scheduleTemp[data.serial_no]?.length > 0 ? scheduleTemp[data.serial_no] : [];

// 		saveConsoles(
// 			`${INFO} ${SCHEDULER} ${JSON.stringify(
// 				data.serial_no
// 			)} scheduleUpdateFromDevice schedule local data for particular device, ${JSON.stringify(
// 				scheduleTemp
// 			)}`
// 		);

// 		if (!scheduledata.length) {
// 			data.schedule.forEach(function (element) {
// 				if (element.appid == alldevices[selectedDevice]?.app_id) {
// 					const parsedDate = new Date(element.selectedtime);
// 					element.selectedtime = parsedDate.toISOString(); // Converts to ISO format in UTC
// 					scheduledata.push(element);
// 				}
// 			});
// 		}
// 		scheduleTemp[data.serial_no] = scheduledata;
// 		saveConsoles(
// 			`${INFO} ${SCHEDULER} ${JSON.stringify(
// 				data.serial_no
// 			)} scheduleUpdateFromDevice Before saving the schedule data to local storage, ${JSON.stringify(
// 				scheduleTemp
// 			)}`
// 		);
// 		await localStorage.setItem("ScheduleConfig", JSON.stringify(scheduleTemp));
// 		eventEmitter.emit("device_schedule_updated", { updated: true });
// 	}
// };

const socketconnectionfunction = async (associateDevice) => {
	await socketConnectionLisnter(associateDevice);
};

const smokeResetFunc = async (index) => {
	var All_Devices = store.getState().deviceDetails_state.associativeDevice;
	//  var index = alldevices.findIndex(function (element) {
	//   return element.serial_no === data.serial_no;
	//  });

	saveConsoles(`${INFO} ${GENERAL} smokeResetFunc triggered index ${JSON.stringify(index)}`);

	var { frame, data, trancact } = await smokeReset();
	await sendMessage(
		frame,
		All_Devices[index]?.serial_no,
		undefined,
		undefined,
		undefined,
		50,
		trancact,
		data,
	);
};

const energySavingModeUpdateFunc = async (data) => {
	try {
		let allDevices = store.getState().deviceDetails_state.associativeDevice;

		saveConsoles(
			`${INFO} ${GENERAL} ${JSON.stringify(
				data.serial_no,
			)} energySavingModeUpdateFunc function called ${JSON.stringify(data)}`,
		);
		var selectedDevice = allDevices.findIndex(function (element) {
			return element.serial_no === data.serial_no;
		});

		if (selectedDevice != -1) {
			allDevices[selectedDevice].energy_config_mode = data.energy_config_mode;
			store.dispatch(setAssociativeDevice(allDevices));
		}
	} catch (e) {
		saveConsoles(
			`${ERROR} ${JSON.stringify(
				data.serial_no,
			)} energySavingModeUpdateFunc, ERROR ${JSON.stringify(e)}`,
		);
	}
};
export const driverAbstraction_Func = async (data) => {
	console.warn("dataaaaaaaa", data);
	// console.error("settings event emitter", data, view);
	energyDerviceConfigFunc(data);
};

const panelSettingsUpdate = async (data) => {
	let settings_Switches = {};
	let prevSettingInfo = store.getState().settings_state.settings_data;
	console.error("prevSettingInfo", prevSettingInfo);
	let listOfSwitches = getSwitchesDetails_Temp(data?.serial_no);
	console.error("listOfSwitches", listOfSwitches);
	let voltage_settings = {
		low_volt_thrs:
			data?.low_volt_thrs !== undefined
				? data.low_volt_thrs
				: (prevSettingInfo?.settings_Switches[data?.serial_no]?.low_volt_thrs ?? "160"),
		high_volt_thrsh:
			data?.high_volt_thrsh !== undefined
				? data.high_volt_thrsh
				: (prevSettingInfo?.settings_Switches[data?.serial_no]?.high_volt_thrsh ?? "275"),
		enable_low_volt:
			data?.enable_low_volt !== undefined
				? data.enable_low_volt
				: (prevSettingInfo?.settings_Switches[data?.serial_no]?.enable_low_volt ?? 0),
		enable_high_volt:
			data?.enable_high_volt !== undefined
				? data.enable_high_volt
				: (prevSettingInfo?.settings_Switches[data?.serial_no]?.enable_high_volt ?? 0),
	};

	if (listOfSwitches && listOfSwitches?.switches_details?.length) {
		settings_Switches[data?.serial_no] = {
			...voltage_settings,
		};
		listOfSwitches?.switches_details.forEach((ele, index) => {
			if (!settings_Switches[data?.serial_no]) {
				settings_Switches[data?.serial_no] = {};
			}
			settings_Switches[data?.serial_no][ele.switch_id] = {
				timer_dur: ele.timer_dur || 0,
				set_timer: ele.set_timer || false,
				lock_on: (data?.manual_lock && !!data?.manual_lock[index]) || false,
				...(data.energy_id === ele?.energy_id
					? { enrgy_id: data?.energy_id }
					: { enrgy_id: ele?.energy_id }),
			};
			//node type == 2 means force the energy id config same for all
		});
		// let updateSettingsInfo = {
		// 	...prevSettingInfo,
		// 	settings_Switches,
		// };
		let updateData = {
			serial_no: data?.serial_no,
			settings: settings_Switches,
		};

		store.dispatch(updateDeviceSettings(updateData));
		// console.error("settings event emitter updated", updateSettingsInfo);

		// store.dispatch(settingInfoUpdate(updateSettingsInfo));
	}
};
const lockSwitchUpdate = async (data) => {
	const prevSettingInfo = store.getState().settings_state.settings_data[data.serial_no];
	const panelInfo = store.getState().deviceDetails_state.panel_info[data.serial_no];

	console.error("prevSettingInfo", panelInfo, data.serial_no, prevSettingInfo);

	const lock_status = data.manual_lock;

	let relayIds = panelInfo?.switches_details?.map((item) => Number(item.switch_id)) || [];
	if (relayIds.length === 0) {
		// because sometimes panelinfo is undefined as the api takes time to update and leads to late update in panelInfo
		const associateDevice = store
			.getState()
			.deviceDetails_state.associativeDevice.find((item) => item.serial_no === data.serial_no);
		relayIds =
			associateDevice?.device_details.switches_details?.map((item) => Number(item.switch_id)) ||
			[];
		console.warn("associateDevice", associateDevice);
	}
	console.warn("relayIddddd", relayIds);

	for (let i = 0; i < relayIds.length; i++) {
		const relayId = relayIds[i];
		store.dispatch(
			updateDeviceSettings({
				serial_no: data.serial_no,
				relayId,
				settings: {
					lock_on: lock_status.includes(Number(relayId)),
				},
			}),
		);
	}
};

const energyDerviceConfigFunc = async (data) => {
	const devices = store.getState().deviceDetails_state.associativeDevice;

	const allDevices = structuredClone(devices);
	var selectedDevice = allDevices.findIndex(function (element) {
		return element.serial_no === data.serial_no;
	});
	if (selectedDevice != -1) {
		const existing = store.getState().settings_state?.settings_data[data.serial_no] || {};
		let updateData = {
			low_volt_thrs: data?.low_volt_thrs,
			high_volt_thrsh: data?.high_volt_thrsh,
			enable_low_volt: data?.enable_low_volt,
			enable_high_volt: data?.enable_high_volt,
		};

		let deviceData = {
			serial_no: data.serial_no,
			settings: {
				...existing,
				...updateData,
			},
		};
		store.dispatch(updateDeviceSettings(deviceData));
	}
};

const userControlParamsUpdate = async (data) => {
	const incoming_data = data?.data || {};
	const { parameterID, ...rest } = incoming_data;
	if (Object.keys(rest).length === 0) {
		console.warn("No settings to update, skipping dispatch");
		return;
	}
	let updateData = { ...rest };
	let deviceData = {
		serial_no: data.serial_no,
		settings: updateData,
	};
	store.dispatch(updateDeviceSettings(deviceData));
};

const PanelInfoUpdate = async (panelDetails) => {
	let associative_devices = store.getState().deviceDetails_state.associativeDevice;
	console.error("getting panel info changes", associative_devices, "panel data", panelDetails);

	let index = associative_devices.findIndex(
		(asso_device) => asso_device.serial_no == panelDetails.serialNo,
	);

	if (index != -1) {
		let switchesState = associative_devices[index]?.device_details;
		let panelInfo = panelDetails;
		let sourceLength = [...(panelInfo?.src1 ?? []), ...(panelInfo?.src2 ?? [])].sort(
			(a, b) => a - b,
		);
		if (sourceLength?.length > 0) {
			if (sourceLength?.length != switchesState?.switches_details?.length) {
				console.error("switchesState................", switchesState, sourceLength);

				const Switchdata = sourceLength?.map((id) => {
					const existingSwitch =
						switchesState.switches_details?.find((sw) => String(sw.switch_id) === String(id)) || {};
					console.warn("existingSwitch", existingSwitch);

					return {
						...existingSwitch,
						switch_id: String(id.toString()),
						src_name: panelInfo?.src1?.includes(id),
					};
				});

				let energy_Array = [
					...(panelInfo?.no_pwr_src_support ?? []),
					...(panelInfo?.no_inv_pwr_src_support ?? []),
				];

				console.error(
					"get devices 5",
					Switchdata,
					energy_Array,
					panelInfo.node_type,
					panelDetails.src_rly,
				);

				const enrichedDevices = Switchdata.map((item) => {
					const prevSwitch =
						switchesState.switches_details?.find(
							(sw) => String(sw.switch_id) === String(item.switch_id),
						) || {};

					return {
						...item,
						timer_dur: item?.timer_dur ?? 0,
						set_timer: item?.set_timer ?? false,

						switch_name: item?.switch_name?.trim()
							? item.switch_name
							: prevSwitch.switch_name || `Switch_${item.switch_id}`,

						switch_type: item?.switch_type?.trim()
							? item.switch_type
							: prevSwitch.switch_type || "others",

						switch_image: item?.switch_image?.trim()
							? item.switch_image
							: prevSwitch.switch_image || "others.png",

						isRaw:
							Number(panelInfo.node_type) !== 0 ||
							panelDetails.src_rly.map(Number).includes(Number(item.switch_id)),

						energy_id:
							panelInfo.node_type == 1
								? energy_Array[0] + "" || "0"
								: panelInfo.node_type == 0
									? panelDetails.src_rly.includes(Number(item.switch_id))
										? panelDetails.no_pwr_src_support[0]
										: panelDetails.no_inv_pwr_src_support[0]
									: panelInfo.node_type == 2
										? panelDetails.no_pwr_src_support[0]
										: "1",
					};
				});

				console.log("Final enrichedDevices", JSON.stringify(enrichedDevices, null, 4));

				let dev_details = {
					...associative_devices[index]?.device_details,
					switches: sourceLength.length,
					node_type: panelInfo.node_type + "",
					switches_details: enrichedDevices,
				};
				const updatedDevices = [...associative_devices];
				updatedDevices[index] = {
					...updatedDevices[index],
					device_details: dev_details,
				};

				let payload = {
					serial_no: panelDetails.serialNo,
					name: associative_devices[index]?.name,
					device_details: dev_details,
				};

				console.error("payload................", payload);

				const response = await postApiCall(payload, "web/devices/deviceDetials");
				console.log("device details response", response);

				if (response?.statusCode == 200) {
					await deviceStateUpdate(updatedDevices);
				} else {
					toast.error("Something went wrong!");
				}
				let updateData = {
					serial_no: panelDetails?.serialNo,
					data: dev_details,
				};

				store.dispatch(updatePanelInfo(updateData));
				// store.dispatch(await PanelInformation_Update(panelDetails?.serialNo, dev_details));
			}
		}
	}
};

export {
	setConnectionUpdate,
	instantOnOffstatusUpdate,
	periodicDataUpdate,
	periodic_data_update_ProuctType_five,
	allDeviceUpdate,
	applicationStateUpdateFunc,
	associateDeviceUpdate,
	setON,
	scheduleUpdateFromDevice,
	socketconnectionfunction,
	smokeResetFunc,
	energySavingModeUpdateFunc,
	energyDerviceConfigFunc,
	userControlParamsUpdate,
	// panel_info_Update,
	PanelInfoUpdate,
	lockSwitchUpdate,
};
