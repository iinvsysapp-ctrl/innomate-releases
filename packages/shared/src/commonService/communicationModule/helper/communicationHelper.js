/**
 * @description Handles the connection status for a device, determining whether the connection is coming from the server or locally.
 * It updates the connection status for a specific device, performs server authentication if needed, and syncs device data with the server.
 * @copyright Last modified 22/10/2024 prasanthi
 * @param {Object} data - An object containing the serial number and connection data for the device.
 * @param {string} data.serial_no - The serial number of the device.
 * @param {boolean} data.data - The connection status data from the server (true or false).
 * @returns {Promise<void>} This function performs asynchronous operations but does not return a value.
 */

import appEventEmitter from "../../appEventEmitter";
import { saveConsole } from "../../applicationLog";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../../commonConfiguration/commonConstants";
import {
	getAllDeviceList,
	getUserDetails,
	set_auth_sync,
	setAllDevicesList,
} from "../../commonPojo";
import {
	deviceLoadingControl_Panel,
	findIndexConfig,
	getDeviceDataFromURL,
} from "../../helper";
import { sendSocketIOMessage } from "../../messageTransfer/sendSocketIOMessage";
import { setConnection, setLoader, setPeriodicData, store } from "../../redux";
import { appid_availability } from "./communicationAppIdHelper";
import { initial_ServerConnection_Data1 } from "./communicationCallback";
import { SERVER } from "./communicationConfig";

let eventQueue1 = [];
let isProcessing1 = false;

const processQueue1 = () => {
	if (eventQueue1.length === 0) {
		isProcessing1 = false;
		return;
	}

	isProcessing1 = true;

	setconnectionFunc2(eventQueue1[0]);
	eventQueue1.shift();

	setTimeout(() => {
		processQueue1();
	}, 100);
};

const setconnectionFunc2 = (
	data,
	getLatestState,
	loginState,
	setAllDevices,
	updateAllDeviceStatus,
	isListenerActive,
) => {
	// Add the event data to the queue
	eventQueue1.push({
		data,
		getLatestState,
		loginState,
		setAllDevices,
		updateAllDeviceStatus,
		isListenerActive,
	});
	// Start processing if not already doing so
	if (!isProcessing1) {
		processQueue1();
	}
};

const setconnectionCommonFunc1 = async (
	data,
	getLatestState,
	setAllDevices,
	updateAllDeviceStatus,
	isListenerActive,
) => {
	let associative_devices = await getAllDeviceList();

	if (!associative_devices?.length) {
		const deviceData = await getDeviceDataFromURL();
		if (!deviceData) {
			saveConsole("NO DEVICE CONTEXT — associative_devices empty and no ?id= in URL");
			return;
		}
		associative_devices = [deviceData]; // normalize to same array shape
		setAllDevicesList(associative_devices);
	}
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE.COMMUNICATION,
		MODULE_NUMBER.communication + 0,
		"ENTERING SETCONNECTION" + JSON.stringify(data) + JSON.stringify(associative_devices),
	);
	try {
		if (associative_devices && associative_devices?.length) {
			let index = findIndexConfig(associative_devices, data.serial_no);
			if (data && data?.serial_no) {
				let connection_data = store.getState().deviceStatus_state.connection;
				let current_data = connection_data[data.serial_no]
					? connection_data[data.serial_no]
					: {
							localConnection: false,
							serverConnection: false,
							connection: false,
						};

				if ("data" in data) {
					if (current_data?.serverConnection != data.data) {
						// store.dispatch(LoaderInfoUpdate(data.data));
						// store.dispatch(
						// 	await Connection_type(data.serial_no, data.data, connection_data, "server")
						// );

						// Batch Redux updates
						let connectionDispatch = {
							serial_no: data.serial_no,
							type: "server",
							data: data.data,
						};
						const dispatchPromises = [
							// store.dispatch(LoaderInfoUpdate(data.data)),
							store.dispatch(setLoader(data.data)),
							store.dispatch(setConnection(connectionDispatch)),
							// store.dispatch(
							// 	await Connection_type(data.serial_no, data.data, connection_data, "server"),
							// ),
						];

						await Promise.all(dispatchPromises);

						if (data.data) {
							deviceLoadingControl_Panel(data.serial_no, data.data, undefined, "setconnectionFunc");

							if (associative_devices[index].token_key && associative_devices[index].app_id) {
								let associative_devices_latest = await getAllDeviceList();
								saveConsole("setconnectionFunc ALLDEVICE LIST", associative_devices_latest);

								initial_ServerConnection_Data1(
									data.serial_no,
									associative_devices[index].token_key,
									associative_devices[index].app_id,
									associative_devices[index].product_id,
								);
							} else {
								saveConsole(
									LOG_TYPE[0],
									CONSOLE_MODE[6],
									MODULE_NUMBER[13] + "5",
									`APP ID OR TOKEN_KEY NOT FOUND IN setconnectionFunc ${JSON.stringify(
										associative_devices[index],
									)} `,
								);
								if (current_data?.localConnection != true) {
									set_auth_sync(true, data.serial_no);
									var { frame, trancact } = await appid_availability(associative_devices[index], 1);
									sendSocketIOMessage(
										frame,
										data.serial_no,
										SERVER,
										undefined,
										undefined,
										13,
										trancact,
										{
											Current_Device: associative_devices[index],
											Usertoken: 1,
										},
									);
								} else {
									saveConsole("LOCAL CONNECTION TRUE IN SERVER MODE", "", "", "");
								}
							}
						} else {
							let prevData = store.getState().deviceStatus_state.periodic_data;
							const serial_exists = Object.keys(prevData).includes(data.serial_no);
							let PeriodicData = serial_exists ? prevData[data.serial_no] : {};
							// associative_devices[index].temperQueryStatus = false;
							// associative_devices[index].eleTempQueryStatus = false;
							PeriodicData = {
								...PeriodicData,
								eleTempQueryStatus: false,
								temperQueryStatus: false,
							};

							let final = {
								...prevData,
								[data.serial_no]: {
									...(!serial_exists && prevData[data.serial_no]),
									...PeriodicData,
								},
							};

							store.dispatch(setPeriodicData(final));
							appEventEmitter.emit("periodic_data_reset", data?.serial_no);
							if (associative_devices[index]?.product_id === "5") {
								reset_periodic_electrical_data1_ProductType_five(
									data?.serial_no,
									getLatestState,
									setAllDevices,
								);
							} else {
								reset_periodic_electrical_data1(data?.serial_no, getLatestState, setAllDevices);
							}

							// await RetryMsg_Timer.destroySpecific_deviceTimer(data?.serial_no);
							saveConsole("CONNECTION COMMING FROM SERVER AS FALSE", data, "", "");
						}

						//Run heavy tasks in background
						// setTimeout(() => {
						// 	api_buffer_call();
						// 	Offline_Data_Trigger_Func_Call(associative_devices);
						// 	Geyser_session_data_sync_with_server(associative_devices);
						// }, 0);
					} else {
						saveConsole(
							"warnLog",
							"js",
							"TRYING TO UPDATE CONNECTION TWICE IN SERVER CONNECTION",
							"",
						);
					}
				} else {
					saveConsole("warnLog", "js", "NO DATA IN data FOR SERVER CONNECTION", "");
				}
			}
		} else {
			saveConsole(
				"ASSOIATIVE DEVICES NOT FOUND IN setconnectionFunc",
				associative_devices,
				"",
				"",
			);
		}
	} catch (err) {}
};

const reset_periodic_electrical_data1_ProductType_five = async (
	serialNO,
	assosciate_devices,
	peri_data,
) => {
	saveConsole("reset_periodic_electrical_data All_Devices", assosciate_devices, serialNO);

	if (assosciate_devices && assosciate_devices?.length) {
		const serial_exists = peri_data ? Object.keys(peri_data).includes(serialNO) : "";
		let PeriodicData = serial_exists ? peri_data[serialNO] : {};

		for (let i = 1; i <= 6; i++) {
			if (PeriodicData[i]) {
				PeriodicData[i] = {
					...PeriodicData[i],
					current: "",
					voltage: "",
					power: "",
					eleTempQueryStatus: false,
				};
			}
		}

		let final = {
			...peri_data,
			[serialNO]: {
				...(!serial_exists && peri_data[serialNO]),
				...PeriodicData,
			},
		};

		store.dispatch(setPeriodicData(final));
	}
};

const reset_periodic_electrical_data1 = async (serialNO, getLatestState, peri_data) => {
	let assosciate_devices = await getAllDeviceList();

	saveConsole("reset_periodic_electrical_data All_Devices", assosciate_devices, serialNO);

	if (assosciate_devices && assosciate_devices?.length) {
		const serial_exists = peri_data ? Object.keys(peri_data).includes(serialNO) : "";
		let PeriodicData = serial_exists ? peri_data[serialNO] : {};
		PeriodicData = {
			...PeriodicData,
			current: "",
			power: "",
			voltage: "",
			temp: "",
			temperQueryStatus: false,
			eleTempQueryStatus: false,
		};

		let final = {
			...peri_data,
			[serialNO]: {
				...(!serial_exists && peri_data ? peri_data[serialNO] : {}),
				...PeriodicData,
			},
		};

		store.dispatch(setPeriodicData(final));
	}
};

// const periodic_data_update_ProuctType_five = async (data) => {
// 	if (queue1) {
// 		setTimeout(() => periodic_data_update_ProuctType_five(data), 50);
// 		return;
// 	}
// 	queue1 = true;
// 	try {
// 		await periodic_data_update2_ProuctType_five(data);
// 	} finally {
// 		queue1 = false;
// 	}
// };

const periodic_data_update2_ProuctType_five = async (data) => {
	let associative_devices = await getAllDeviceList();
	const index = findIndexConfig(associative_devices, data.serial_no);
	let prevData = store.getState().deviceStatus_state.periodic_data;
	const HomeAnalyticsPrecision = false;

	if (index != -1) {
		const serial_exists = Object.keys(prevData).includes(data.serial_no);
		let PeriodicData = serial_exists ? prevData[data.serial_no] : {};

		switch (data.data.parameterID) {
			case 1:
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
			case 2:
				PeriodicData = {
					...PeriodicData,

					1: {
						...PeriodicData[1],
						temp: Math.round((data.data.temp / 1000) * 10) / 10,
						temperQueryStatus: !prevData[data.serial_no]?.temperQueryStatus
							? true
							: PeriodicData.temperQueryStatus,
					},
				};

				break;

			case 5:
				PeriodicData = {
					...PeriodicData,
					1: {
						...PeriodicData[1],
						smoke_detector: data.data.smoke_detector,
					},
				};

				break;
			case 6:
				PeriodicData = {
					...PeriodicData,
					1: {
						...PeriodicData[1],
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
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
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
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
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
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
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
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
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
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
						//  current: (parseFloat(data.data.current) / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
						//  voltage: (parseInt(data.data.voltage) / 1000).toFixed(HomeAnalyticsPrecision ? 1 : 1),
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
			// case 12:
			// 	PeriodicData = {
			// 		...PeriodicData,
			// 		1: {
			// 			1: {
			// 				voltage: isFinite(data.data.R_phase_voltage)
			// 					? parseFloat((data.data.R_phase_voltage / 1000).toFixed(1))
			// 					: 0,
			// 				current: isFinite(data.data.R_phase_current)
			// 					? parseFloat(
			// 							(data.data.R_phase_current / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
			// 						)
			// 					: 0,
			// 				power: isFinite(data.data.R_phase_power)
			// 					? parseFloat((data.data.R_phase_power / 1000).toFixed(1))
			// 					: 0,
			// 			},
			// 			2: {
			// 				voltage: isFinite(data.data.Y_phase_voltage)
			// 					? parseFloat((data.data.Y_phase_voltage / 1000).toFixed(1))
			// 					: 0,
			// 				current: isFinite(data.data.Y_phase_current)
			// 					? parseFloat(
			// 							(data.data.Y_phase_current / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
			// 						)
			// 					: 0,
			// 				power: isFinite(data.data.Y_phase_power)
			// 					? parseFloat((data.data.Y_phase_power / 1000).toFixed(1))
			// 					: 0,
			// 			},
			// 			3: {
			// 				voltage: isFinite(data.data.B_phase_voltage)
			// 					? parseFloat((data.data.B_phase_voltage / 1000).toFixed(1))
			// 					: 0,
			// 				current: isFinite(data.data.B_phase_current)
			// 					? parseFloat(
			// 							(data.data.B_phase_current / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
			// 						)
			// 					: 0,
			// 				power: isFinite(data.data.B_phase_power)
			// 					? parseFloat((data.data.B_phase_power / 1000).toFixed(1))
			// 					: 0,
			// 			},
			// 			// 	Active_power: isFinite(data.data.Active_power) ? parseInt(data.data.Active_power) : 0,

			// 			// Reactive_power: isFinite(data.data.Reactive_power)
			// 			// 	? parseInt(data.data.Reactive_power)
			// 			// 	: 0,

			// 			// Power_factor: isFinite(data.data.Power_factor)
			// 			// 	? parseFloat((data.data.Power_factor / 100).toFixed(2))
			// 			// 	: 0,

			// 			// frequency: isFinite(data.data.frequency)
			// 			// 	? parseFloat((data.data.frequency / 100).toFixed(2))
			// 			// 	: 0,

			// 			// rly_sts: data.data.rly_sts ?? 0,
			// 			// energyIC_prd_time: data.data.energyIC_prd_time ?? 0,
			// 		},
			// 		eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
			// 			? true
			// 			: PeriodicData.eleTempQueryStatus,
			// 	};

			// 	break;

			case 12:
				// electrical_periodic_Data_Sync(data, associative_devices);

				PeriodicData = {
					...PeriodicData,

					1: {
						1: {
							voltage: isFinite(data.data.R_phase_voltage)
								? parseFloat((data.data.R_phase_voltage / 1000).toFixed(1))
								: 0,
							current: isFinite(data.data.R_phase_current)
								? parseFloat(
										(data.data.R_phase_current / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
									)
								: 0,
							// power: isFinite(data.data.R_phase_power)
							// 	? parseFloat((data.data.R_phase_power / 1000).toFixed(1))
							// 	: 0,
						},
						2: {
							voltage: isFinite(data.data.Y_phase_voltage)
								? parseFloat((data.data.Y_phase_voltage / 1000).toFixed(1))
								: 0,
							current: isFinite(data.data.Y_phase_current)
								? parseFloat(
										(data.data.Y_phase_current / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
									)
								: 0,
							// power: isFinite(data.data.Y_phase_power)
							// 	? parseFloat((data.data.Y_phase_power / 1000).toFixed(1))
							// 	: 0,
						},
						3: {
							voltage: isFinite(data.data.B_phase_voltage)
								? parseFloat((data.data.B_phase_voltage / 1000).toFixed(1))
								: 0,
							current: isFinite(data.data.B_phase_current)
								? parseFloat(
										(data.data.B_phase_current / 1000).toFixed(HomeAnalyticsPrecision ? 3 : 2),
									)
								: 0,
							// power: isFinite(data.data.B_phase_power)
							// 	? parseFloat((data.data.B_phase_power / 1000).toFixed(1))
							// 	: 0,
						},

						Active_power: isFinite(data.data.Active_power) ? parseInt(data.data.Active_power) : 0,

						Reactive_power: isFinite(data.data.Reactive_power)
							? parseInt(data.data.Reactive_power)
							: 0,

						Power_factor: isFinite(data.data.Power_factor)
							? parseFloat((data.data.Power_factor / 100).toFixed(2))
							: 0,

						frequency: isFinite(data.data.frequency)
							? parseFloat((data.data.frequency / 100).toFixed(2))
							: 0,

						rly_sts: data.data.rly_sts ?? 0,
						energyIC_prd_time: data.data.energyIC_prd_time ?? 0,
					},

					eleTempQueryStatus: !prevData[data.serial_no]?.eleTempQueryStatus
						? true
						: PeriodicData.eleTempQueryStatus,
				};

				break;
			case 13:
				PeriodicData = {
					...PeriodicData,
					0: {
						room_temp: isFinite(data.data.room_temp)
							? parseFloat((parseFloat(data.data.room_temp) / 1000).toFixed(2))
							: 0,
						coil_temp: data.data.coil_temp,
						humidity: data.data.humidity,
					},
				};

				break;
			case 14:
				PeriodicData = {
					...PeriodicData,
					1: {
						...PeriodicData[1],
						co_sensor_value: data.data.co_sensor_value,
						humidity_sensor_value: isFinite(data.data.humidity_sensor_value)
							? parseFloat((data.data.humidity_sensor_value / 100).toFixed(2))
							: 0,
						air_quality_sensor_value: data.data.air_quality_sensor_value,
						noise_sensor_value: data.data.noise_sensor_value,
						co_sensor_sts: data.data.co_sensor_sts,
						humidity_sensor_sts: data.data.humidity_sensor_sts,
						air_quality_sensor_sts: data.data.air_quality_sensor_sts,
						noise_sensor_sts: data.data.noise_sensor_sts,
					},
				};

				break;
			default:
				break;
		}

		let final = {
			...prevData,
			[data.serial_no]: {
				...(!serial_exists && prevData[data.serial_no]),
				...PeriodicData,
			},
		};
		store.dispatch(setPeriodicData(final));
	}
};

// message id 11 factory defaults
const updateDeviceVersionOnConnect = async (factoryDefaultsData) => {
	const isReactNative = typeof navigator !== "undefined" && navigator.product === "ReactNative";
	if (isReactNative) {
		const [All_Devices, userDetails] = await Promise.all([getAllDeviceList(), getUserDetails()]);
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[3] + "103",
			`updateDeviceVersionOnConnectivity FUNCTION: ${JSON.stringify({
				All_Devices,
				userDetails,
				factoryDefaultsData,
			})}`,
		);

		let selectedDevice = All_Devices?.findIndex(function (element) {
			return element?.serial_no == factoryDefaultsData.serial_no;
		});

		appEventEmitter.emit(
			"binversionAllProductUpdate",
			factoryDefaultsData.cur_firm_vrs,
			factoryDefaultsData.build_number,
			selectedDevice,
			factoryDefaultsData.srv_typ,
			factoryDefaultsData.srv_vrs,
			factoryDefaultsData.cert_vrs,
		);
	}
};

export {
	setconnectionCommonFunc1,
	reset_periodic_electrical_data1_ProductType_five,
	periodic_data_update2_ProuctType_five,
	updateDeviceVersionOnConnect,
};
