// import { getUser, saveConsole } from "@packages/shared";
// import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
// import {
// 	DeviceID_Getting,
// 	DeviceInfoApi,
// 	Temperature_connect_status_Api,
// 	setDeviceConDisAPI,
// 	setPeriodicData_API,
// } from "../api/auth/http_api";
// import {
// 	analytic_api_loop_hit_count,
// 	API_IDS,
// 	CONSOLE_MODE,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// } from "../commonConfiguration/commonConstants";

// const structure_preparation = async (key, incoming_data) => {
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "75",
// 	//   `Data : ${key} Data1 ${JSON.stringify(incoming_data)}`
// 	//  );

// 	var frame = "";
// 	switch (key) {
// 		case 1:
// 			frame = {
// 				user_id: await getUser(),
// 				timeStamp: incoming_data.data.energyIC_prd_time,
// 				serial_no: incoming_data.serial_no,
// 				current: incoming_data.data.current,
// 				voltage: incoming_data.data.voltage,
// 				power: incoming_data.data.power,
// 				rly_sts: incoming_data.data.rly_sts,
// 				synced: false,
// 			};
// 			break;

// 		case 2:
// 			frame = {
// 				user_id: await getUser(),
// 				timeStamp: incoming_data.data.temp_prd_time,
// 				serial_no: incoming_data.serial_no,
// 				temp: incoming_data.data.temp,
// 				// flow_rate: incoming_data.flow_rate, // only for smaZer application
// 				// tap_sts: incoming_data.tap_sts,
// 				// temp_sen_sts: incoming_data.temp_sens_sts,
// 				synced: false,
// 			};
// 			break;
// 		case 3:
// 			frame = {
// 				cold_power_on_cnt: incoming_data.data.cold_power_on_count,
// 				recvr_reset_cnt: incoming_data.data.recovery_reset_count,
// 				app_svr_con_cnt: incoming_data.data.connect_count,
// 				tot_app_svr_device_on_dur: incoming_data.data.total_device_on_duration,
// 				tot_app_svr_con_on_dur: incoming_data.data.total_connection_on_duration,
// 				// dev_app_last_discon_time :incoming_data.data.cold_power_on_count,
// 				skt_session_cnt: incoming_data.data.skt_session_cnt,
// 				log_print_cnt: incoming_data.data.print_metric,
// 				tot_energy_consume: incoming_data.data.total_energy_consume,
// 				active_pwr_accum_val: incoming_data.data.active_power_accum_val,
// 				idle_pwr_accum_val: incoming_data.data.idle_power_accum_val,
// 				avg_rssi: incoming_data.data.avg_rssi,
// 				serial_no: incoming_data.serial_no,
// 				// usg_session_cnt // only for smaZer application
// 				// total_vol_consume // only for smaZer application
// 			};
// 			break;
// 		case 4:
// 			frame = {
// 				dev_app_last_discon_time: incoming_data.timeStamp,
// 				serial_no: incoming_data.serial_no,
// 			};
// 			break;
// 		case 5:
// 			frame = {
// 				temp_cnt_sts: incoming_data.temp_connect_status,
// 				serial_no: incoming_data.serial_no,
// 			};
// 			break;
// 		case 6:
// 			frame = {
// 				user_id: await getUser(),
// 				con_link: 2,
// 				conn_sts_time: incoming_data.conn_sts_time,
// 				con_status: incoming_data.con_status,
// 				serial_no: incoming_data.serial_no,
// 				synced: false,
// 			};
// 		default:
// 			saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[19] + "77", `Invalid Case`);
// 	}
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[19] + "76",
// 		`Data : ${JSON.stringify(frame)}`,
// 	);
// 	return frame;
// };

// const periodic_storage = async (data) => {
// 	var periodic_data = await getAsyncStorage("periodic_Compute_storage");
// 	periodic_data = periodic_data ? periodic_data : {};
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "3",
// 	//   `Data : ${JSON.stringify(periodic_data)}`
// 	//  );
// 	let Periodic_session = await structure_preparation(1, data);
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "4",
// 	//   `Data : ${JSON.stringify(Periodic_session)}`
// 	//  );
// 	if (periodic_data && periodic_data[data.serial_no] != null) {
// 		periodic_data[data.serial_no] = periodic_data[data.serial_no].filter(function (element) {
// 			return element.synced == false;
// 		});
// 		periodic_data[data.serial_no].push(Periodic_session);
// 	} else {
// 		periodic_data[data.serial_no] = [];
// 		periodic_data[data.serial_no].push(Periodic_session);
// 	}
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "5",
// 	//   `Data : ${JSON.stringify(periodic_data)}`
// 	//  );
// 	await setAsyncStorage(
// 		["periodic_Compute_storage"],
// 		[periodic_data],
// 		"periodic_storage Compute_analytics.js",
// 		MODULE_NUMBER[19] + "6",
// 	);
// };
// // const periodic_synced_data_change = async() => {
// //   var periodic_data = await getAsyncStorage("periodic_Compute_storage")
// //   periodic_data = periodic_data ? periodic_data : {};
// //    for (let obj in periodic_data) {
// //       if (data[obj]) {
// //         periodic_data[obj].map(function (element) {
// //           return (element.synced = true);
// //         });
// //       }
// //   }
// //   await setAsyncStorage(["periodic_Compute_storage"],[periodic_data], 'session_data_synced_changes_update Compute_analytics.js');
// // }

// const periodic_data_unSynced_filter = async (data, device_ID) => {
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "15",
// 	//   ` Data: ${JSON.stringify(data)} Device_ID :${device_ID}`
// 	//  );
// 	var new_arr = [];
// 	data.map(function (element) {
// 		if (!element.synced) {
// 			(element.device_Id = device_ID), delete element.serial_no;
// 			new_arr.push(element);
// 		}
// 	});
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "16",
// 	//   ` Data: ${JSON.stringify(new_arr)}`
// 	//  );
// 	return new_arr;
// };
// const periodic_data_synced_changes_update = async (data, serialNumber, periodic_data) => {
// 	function updateStatus(array, timestamp) {
// 		return array.map((item) => {
// 			if (item.timeStamp === timestamp) {
// 				return { ...item, synced: true };
// 			}
// 			return item;
// 		});
// 	}
// 	data.forEach((item) => {
// 		periodic_data[serialNumber] = updateStatus(periodic_data[serialNumber], item.timeStamp);
// 	});
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "20",
// 	//   `Data :${JSON.stringify(periodic_data)}`
// 	//  );
// 	return periodic_data;
// };

// const periodic_session_API_call = async (data, serialNumber) => {
// 	var periodic_data = await getAsyncStorage("periodic_Compute_storage");
// 	periodic_data = periodic_data ? periodic_data : {};
// 	var loopCount = analytic_api_loop_hit_count;
// 	for (let i = 0; i < data.length; i += loopCount) {
// 		var chunk = data.slice(i, i + loopCount);
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[3],
// 		//  MODULE_NUMBER[19] + "18",
// 		//  `SEND API_ID: ${API_IDS[30]} Data :${JSON.stringify(chunk)}`
// 		// );
// 		await setPeriodicData_API({ periodicData: chunk }, MODULE_NUMBER[19] + "102")
// 			.then(async (response) => {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[19] + "18",
// 				//  `RECV API_ID: ${API_IDS[30]} Data :${JSON.stringify(response)}`
// 				// );
// 				if (response?.status == "success") {
// 					var final_update_data = await periodic_data_synced_changes_update(
// 						chunk,
// 						serialNumber,
// 						periodic_data,
// 					);
// 					await setAsyncStorage(
// 						["periodic_Compute_storage"],
// 						[final_update_data],
// 						"periodic_session_API_call Compute_analytics.js",
// 						MODULE_NUMBER[19] + "21",
// 					);
// 				} else {
// 				}
// 			})
// 			.catch(async (e) => {
// 				// saveConsole(
// 				//  LOG_TYPE[2],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[19] + "19",
// 				//  `RECV API_ID: ${API_IDS[30]} Data :${JSON.stringify(e)}`
// 				// );
// 			});
// 	}
// };
// const periodic_session_update_API = async (All_Devices) => {
// 	var periodic_data = await getAsyncStorage(
// 		"periodic_Compute_storage",
// 		MODULE_NUMBER[19] + "22",
// 	);
// 	periodic_data = periodic_data ? periodic_data : {};
// 	var number_of_key = Object.keys(periodic_data);
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "7",
// 	//   `Data : ${JSON.stringify(number_of_key)}`
// 	//  );
// 	if (number_of_key.length) {
// 		number_of_key.map(async (serialNumber) => {
// 			var ind = await All_Devices?.findIndex((ele) => ele.serial_no == serialNumber);
// 			//  saveConsole(
// 			//   LOG_TYPE[0],
// 			//   CONSOLE_MODE[6],
// 			//   MODULE_NUMBER[19] + "8",
// 			//   `Data : ${JSON.stringify(serialNumber)}  ind : ${ind}`
// 			//  );
// 			if (ind != -1) {
// 				if (All_Devices[ind].device_Id != null) {
// 					var final_data = await periodic_data_unSynced_filter(
// 						periodic_data[serialNumber],
// 						All_Devices[ind].device_Id,
// 					);
// 					if (final_data.length) {
// 						await periodic_session_API_call(final_data, serialNumber);
// 					} else {
// 						// saveConsole(
// 						//  LOG_TYPE[0],
// 						//  CONSOLE_MODE[6],
// 						//  MODULE_NUMBER[19] + "9",
// 						//  `Data : ${JSON.stringify(final_data.length)}`
// 						// );
// 					}
// 				} else {
// 					//  saveConsole(
// 					//   LOG_TYPE[0],
// 					//   CONSOLE_MODE[3],
// 					//   MODULE_NUMBER[19] + "10",
// 					//   `SEND API_ID: ${API_IDS[29]} Data : ${JSON.stringify({ serial_no: serialNumber })}`
// 					//  );
// 					DeviceID_Getting({ serial_no: serialNumber })
// 						.then(async (res) => {
// 							//  saveConsole(
// 							//   LOG_TYPE[0],
// 							//   CONSOLE_MODE[3],
// 							//   MODULE_NUMBER[19] + "10",
// 							//   `recv API_ID: ${API_IDS[29]} Data: : ${JSON.stringify(res)}`
// 							//  );
// 							if (res?.status == "success") {
// 								var final_data = await periodic_data_unSynced_filter(
// 									periodic_data[serialNumber],
// 									res.data.device_Id,
// 								);
// 								if (final_data.length) {
// 									await periodic_session_API_call(final_data, serialNumber);
// 								} else {
// 									//  saveConsole(
// 									//   LOG_TYPE[0],
// 									//   CONSOLE_MODE[6],
// 									//   MODULE_NUMBER[19] + "12",
// 									//   ` Data: ${JSON.stringify(final_data.length)}`
// 									//  );
// 								}
// 							} else {
// 							}
// 						})
// 						.catch((e) => {
// 							//  saveConsole(
// 							//   LOG_TYPE[2],
// 							//   CONSOLE_MODE[3],
// 							//   MODULE_NUMBER[19] + "11",
// 							//   `recv API_ID: ${API_IDS[29]} Data :${JSON.stringify(e)}`
// 							//  );
// 						});
// 				}
// 			} else {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[6],
// 				//  MODULE_NUMBER[19] + "13",
// 				//  ` Data: ${JSON.stringify(serialNumber)}`
// 				// );
// 			}
// 		});
// 	} else {
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[19] + "14",
// 		//  ` Data: ${JSON.stringify(periodic_data)}`
// 		// );
// 	}
// };
// const electrical_periodic_Data_Sync = async (data, All_Devices) => {
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "2",
// 	//   `Data : ${JSON.stringify(data)}`
// 	//  );
// 	// let value = data.hasOwnProperty("temp") ? { ...data, id: 1 } : data;
// 	//  await periodic_storage(data);
// 	//  await periodic_session_update_API(All_Devices);
// };
// /**
//  * @description  temperature_storage
//  * @param {*} data
//  */
// const temperature_storage = async (data) => {
// 	var temperature_data = await getAsyncStorage("temperature_Compute_storage");
// 	temperature_data = temperature_data ? temperature_data : {};
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "23",
// 	//   `Data : ${JSON.stringify(temperature_data)}`
// 	//  );
// 	let temperature_session = await structure_preparation(2, data);
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "24",
// 	//   `Data : ${JSON.stringify(temperature_session)}`
// 	//  );
// 	if (temperature_data && temperature_data[data.serial_no] != null) {
// 		temperature_data[data.serial_no] = temperature_data[data.serial_no].filter(function (
// 			element,
// 		) {
// 			return element.synced == false;
// 		});
// 		temperature_data[data.serial_no].push(temperature_session);
// 	} else {
// 		temperature_data[data.serial_no] = [];
// 		temperature_data[data.serial_no].push(temperature_session);
// 	}
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "25",
// 	//   `Data : ${JSON.stringify(temperature_data)}`
// 	//  );
// 	await setAsyncStorage(
// 		["temperature_Compute_storage"],
// 		[temperature_data],
// 		"temperature_Compute_storage Compute_analytics.js",
// 		MODULE_NUMBER[19] + "26",
// 	);
// };
// /**
//  * @description  temperature_session_update_API
//  * @param {*} data
//  */
// const temperature_session_update_API = async (All_Devices) => {
// 	var temperature_data = await getAsyncStorage("temperature_Compute_storage");
// 	temperature_data = temperature_data ? temperature_data : {};
// 	var number_of_key = Object.keys(temperature_data);
// 	if (number_of_key.length) {
// 		number_of_key.map(async (serialNumber) => {
// 			var ind = await All_Devices?.findIndex((ele) => ele.serial_no == serialNumber);
// 			//  saveConsole(
// 			//   LOG_TYPE[0],
// 			//   CONSOLE_MODE[6],
// 			//   MODULE_NUMBER[19] + "27",
// 			//   `Data : ${JSON.stringify(serialNumber)} Data2 : ${ind}`
// 			//  );
// 			if (ind != -1) {
// 				if (All_Devices[ind].device_Id != null) {
// 					var final_data = await periodic_data_unSynced_filter(
// 						temperature_data[serialNumber],
// 						All_Devices[ind].device_Id,
// 					);
// 					if (final_data.length) {
// 						await temperature_session_API_call(final_data, serialNumber);
// 					} else {
// 						// saveConsole(
// 						//  LOG_TYPE[0],
// 						//  CONSOLE_MODE[6],
// 						//  MODULE_NUMBER[19] + "28",
// 						//  `Data : ${JSON.stringify(final_data.length)}`
// 						// );
// 					}
// 				} else {
// 					//  saveConsole(
// 					//   LOG_TYPE[0],
// 					//   CONSOLE_MODE[3],
// 					//   MODULE_NUMBER[19] + "32",
// 					//   `SEND API_ID: ${API_IDS[29]} Data: : ${JSON.stringify({ serial_no: serialNumber })}`
// 					//  );
// 					DeviceID_Getting({ serial_no: serialNumber })
// 						.then(async (res) => {
// 							//  saveConsole(
// 							//   LOG_TYPE[0],
// 							//   CONSOLE_MODE[3],
// 							//   MODULE_NUMBER[19] + "33",
// 							//   `SEND API_ID: ${API_IDS[29]} Data: : ${JSON.stringify(res)}`
// 							//  );
// 							if (res?.status == "success") {
// 								var final_data = await periodic_data_unSynced_filter(
// 									temperature_data[serialNumber],
// 									res.data.device_Id,
// 								);
// 								if (final_data.length) {
// 									await temperature_session_API_call(final_data, serialNumber);
// 								} else {
// 									//  saveConsole(
// 									//   LOG_TYPE[0],
// 									//   CONSOLE_MODE[6],
// 									//   MODULE_NUMBER[19] + "31",
// 									//   `Data : ${JSON.stringify(final_data.length)}`
// 									//  );
// 								}
// 							} else {
// 							}
// 						})
// 						.catch((e) => {
// 							//  saveConsole(
// 							//   LOG_TYPE[2],
// 							//   CONSOLE_MODE[3],
// 							//   MODULE_NUMBER[19] + "34",
// 							//   `SEND API_ID: ${API_IDS[29]} Data: : ${JSON.stringify(e)}`
// 							//  );
// 						});
// 				}
// 			} else {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[6],
// 				//  MODULE_NUMBER[19] + "29",
// 				//  `Data : ${JSON.stringify(serialNumber)}`
// 				// );
// 			}
// 		});
// 	} else {
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[19] + "30",
// 		//  `Data : ${JSON.stringify(temperature_data)}`
// 		// );
// 	}
// };

// const temperature_session_API_call = async (data, serialNumber) => {
// 	var temperature_data = await getAsyncStorage("temperature_Compute_storage");
// 	temperature_data = temperature_data ? temperature_data : {};
// 	var loopCount = analytic_api_loop_hit_count;
// 	for (let i = 0; i < data.length; i += loopCount) {
// 		var chunk = data.slice(i, i + loopCount);
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[3],
// 		//  MODULE_NUMBER[19] + "35",
// 		//  `SEND API_ID: ${API_IDS[30]} Data: : ${JSON.stringify(chunk)}`
// 		// );
// 		await setPeriodicData_API({ periodicData: chunk }, MODULE_NUMBER[19] + "100")
// 			.then(async (response) => {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[19] + "35",
// 				//  `RECV API_ID: ${API_IDS[30]} Data: : ${JSON.stringify(response)}`
// 				// );
// 				if (response?.status == "success") {
// 					var final_update_data = await periodic_data_synced_changes_update(
// 						chunk,
// 						serialNumber,
// 						temperature_data,
// 					);
// 					await setAsyncStorage(
// 						["temperature_Compute_storage"],
// 						[final_update_data],
// 						"temperature_session_API_call Compute_analytics.js",
// 						MODULE_NUMBER[19] + "37",
// 					);
// 				} else {
// 				}
// 			})
// 			.catch(async (e) => {
// 				// saveConsole(
// 				//  LOG_TYPE[2],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[19] + "36",
// 				//  `RECV API_ID: ${API_IDS[30]} Data: : ${JSON.stringify(e)}`
// 				// );
// 			});
// 	}
// };
// const temperature_periodic_Data_Sync = async (data, All_Devices) => {
// 	// let value = data.hasOwnProperty("temp") ? { ...data, id: 1 } : data;
// 	//  await temperature_storage(data);
// 	//  await temperature_session_update_API(All_Devices);
// };
// const device_info_data_api_calling = async (server_data) => {
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[3],
// 	//   MODULE_NUMBER[19] + "61",
// 	//   `SEND API_ID: ${API_IDS[14]} Data: : ${JSON.stringify(server_data)}`
// 	//  );
// 	return new Promise(function (resolve, reject) {
// 		DeviceInfoApi({ DeviceStatus_Array: server_data }, MODULE_NUMBER[19] + "99")
// 			.then(async (res) => {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[19] + "62",
// 				//  `RECV API_ID: ${API_IDS[14]} Data: : ${JSON.stringify(res)}`
// 				// );
// 				if (res?.status == "success") {
// 					resolve(true);
// 				} else {
// 					reject(false);
// 				}
// 			})
// 			.catch((e) => {
// 				reject(false);
// 				// saveConsole(
// 				//  LOG_TYPE[2],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[19] + "63",
// 				//  `RECV API_ID: ${API_IDS[14]} Data: : ${JSON.stringify(e)}`
// 				// );
// 			});
// 	});
// };
// const server_object_creation = async (key, Data) => {
// 	var server_data = [];
// 	for (let i = 0; i < key.length; i++) {
// 		var data_preparation = {
// 			serial_no: key[i],
// 			device_data: Data[key[i]],
// 		};
// 		server_data.push(data_preparation);
// 	}
// 	return server_data;
// };

// const device_info_api_call = async () => {
// 	var Device_data = await getAsyncStorage("Device_Info_Compute_storage");
// 	Device_data = Device_data ? Device_data : {};
// 	//  saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[19] + "67", `Data : ${Device_data}`);
// 	let number_of_key = Object.keys(Device_data);
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "68",
// 	//   `Data : ${number_of_key}`
// 	//  );
// 	if (number_of_key.length) {
// 		var server_data = await server_object_creation(number_of_key, Device_data);
// 		// saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[19] + "69", `Data : ${server_data}`);
// 		await device_info_data_api_calling(server_data)
// 			.then(async (res) => {
// 				// saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[19] + "70", `Data : ${res}`);
// 				if (res) {
// 					Device_data = {};
// 					await setAsyncStorage(
// 						["Device_Info_Compute_storage"],
// 						[Device_data],
// 						"periodic_storage Compute_analytics.js",
// 						MODULE_NUMBER[19] + "70",
// 					);
// 				}
// 			})
// 			.catch((e) => {
// 				// saveConsole(LOG_TYPE[2], CONSOLE_MODE[6], MODULE_NUMBER[19] + "71", `Data : ${e}`);
// 			});
// 	} else {
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[19] + "72",
// 		//  `Data : ${number_of_key}`
// 		// );
// 	}
// };
// const device_info_storage = async (data) => {
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "64",
// 	//   ` Data: : ${JSON.stringify(data)}`
// 	//  );
// 	var Device_data = await getAsyncStorage("Device_Info_Compute_storage");
// 	Device_data = Device_data ? Device_data : {};
// 	let Device_info_data = await structure_preparation(3, data);
// 	Device_data[data.serial_no] = {};
// 	Object.assign(Device_data[data.serial_no], Device_info_data);
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "65",
// 	//   ` Data: : ${JSON.stringify(Device_data)}`
// 	//  );
// 	await setAsyncStorage(
// 		["Device_Info_Compute_storage"],
// 		[Device_data],
// 		"periodic_storage Compute_analytics.js",
// 		MODULE_NUMBER[19] + "66",
// 	);
// };
// const device_info_update = async (data) => {
// 	//  await device_info_storage(data);
// 	//  await device_info_api_call();
// };
// const device_app_disconnect_storage = async (data) => {
// 	try {
// 		var Device_data = await getAsyncStorage("Device_app_disconnect_Compute_storage");
// 		Device_data = Device_data ? Device_data : {};
// 		let Device_info_data = await structure_preparation(4, data);
// 		Device_data[data.serial_no] = {};
// 		Object.assign(Device_data[data.serial_no], Device_info_data);
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[19] + "53",
// 		//  `Data : ${JSON.stringify(Device_data)}`
// 		// );
// 		await setAsyncStorage(
// 			["Device_app_disconnect_Compute_storage"],
// 			[Device_data],
// 			"Device_data Compute_analytics.js",
// 			MODULE_NUMBER[19] + "54",
// 		);
// 	} catch (e) {
// 		saveConsole(LOG_TYPE[2], CONSOLE_MODE[6], MODULE_NUMBER[19] + "55", `Data : ${e}`);
// 	}
// };
// const device_app_disconnect_api_calling = async () => {
// 	var Device_data = await getAsyncStorage("Device_app_disconnect_Compute_storage");
// 	Device_data = Device_data ? Device_data : {};
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "56",
// 	//   `Data : ${JSON.stringify(Device_data)}`
// 	//  );
// 	let number_of_key = Object.keys(Device_data);
// 	if (number_of_key.length) {
// 		var server_data = await server_object_creation(number_of_key, Device_data);
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[19] + "57",
// 		//  `Data : ${JSON.stringify(server_data)}`
// 		// );
// 		await device_info_data_api_calling(server_data)
// 			.then(async (res) => {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[6],
// 				//  MODULE_NUMBER[19] + "58",
// 				//  `Data : ${JSON.stringify(res)}`
// 				// );
// 				if (res) {
// 					Device_data = {};
// 					await setAsyncStorage(
// 						["Device_app_disconnect_Compute_storage"],
// 						[Device_data],
// 						"periodic_storage Compute_analytics.js",
// 						MODULE_NUMBER[19] + "59",
// 					);
// 				}
// 			})
// 			.catch((e) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[19] + "60",
// 					`Data : ${JSON.stringify(e)}`,
// 				);
// 			});
// 	}
// };
// const device_app_disconnect = async (data) => {
// 	//  await device_app_disconnect_storage(data);
// 	//  await device_app_disconnect_api_calling();
// };

// const temperature_connect_statue_storage = async (data) => {
// 	var Device_data = await getAsyncStorage("Temperature_connect_status");
// 	Device_data = Device_data ? Device_data : {};
// 	let Device_info_data = await structure_preparation(5, data);
// 	Device_data[data.serial_no] = {};
// 	Object.assign(Device_data[data.serial_no], Device_info_data);
// 	//  saveConsole("const temperature_connect_statue_storage =async , Device_data:", Device_data);
// 	await setAsyncStorage(
// 		["Temperature_connect_status"],
// 		[Device_data],
// 		"Temperature_connect_status Compute_analytics.js",
// 	);
// };

// const temp_connect_status_api_calling = async () => {
// 	var Device_data = await getAsyncStorage("Temperature_connect_status");
// 	Device_data = Device_data ? Device_data : {};
// 	//  saveConsole("const temp_connect_status_api_calling = async , Device_data:", Device_data);
// 	let number_of_key = Object.keys(Device_data);
// 	if (number_of_key.length) {
// 		var server_data = await server_object_creation(number_of_key, Device_data);
// 		// saveConsole("const temp_connect_status_api_calling = async , server_data:", server_data);
// 		Temperature_connect_status_Api({ temp_data: server_data })
// 			.then(async (res) => {
// 				// saveConsole("await temp_connect_status_api_calling ==> , res:", res);
// 				if (res?.status == "success") {
// 					Device_data = {};
// 					await setAsyncStorage(
// 						["Temperature_connect_status"],
// 						[Device_data],
// 						"periodic_storage Compute_analytics.js",
// 					);
// 				}
// 			})
// 			.catch((e) => {
// 				// saveConsole("const device_info_api_call = async , e:", e);
// 			});
// 	}
// };
// const temp_connect_status = async (data) => {
// 	//  saveConsole("const temp_connect_status=async , data:", data);
// 	//  await temperature_connect_statue_storage(data);
// 	//  await temp_connect_status_api_calling();
// };

// const deviceConDis_session_API_call = async (data, serialNumber) => {
// 	var device_con_dis_data = await getAsyncStorage(
// 		"device_connection_storage",
// 		MODULE_NUMBER[19] + "95",
// 	);
// 	device_con_dis_data = device_con_dis_data ? device_con_dis_data : {};

// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "52",
// 	//   `Data : ${device_con_dis_data}`
// 	//  );
// 	var loopCount = analytic_api_loop_hit_count;
// 	for (let i = 0; i < data.length; i += loopCount) {
// 		var chunk = data.slice(i, i + loopCount);
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[3],
// 		//  MODULE_NUMBER[19] + "48",
// 		//  `RECV API_ID: ${API_IDS[25]} Data : ${JSON.stringify(chunk)}`
// 		// );
// 		await setDeviceConDisAPI({ connection_Device_Data: chunk }, MODULE_NUMBER[19] + "98")
// 			.then(async (response) => {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[19] + "49",
// 				//  `RECV API_ID: ${API_IDS[25]} Data : ${JSON.stringify(response)}`
// 				// );
// 				if (response?.status == "success") {
// 					var final_update_data = await periodic_data_synced_changes_update(
// 						chunk,
// 						serialNumber,
// 						device_con_dis_data,
// 					);
// 					await setAsyncStorage(
// 						["device_connection_storage"],
// 						[final_update_data],
// 						"deviceConDis_session_API_call Compute_analytics.js",
// 						MODULE_NUMBER[19] + "51",
// 					);
// 				} else {
// 				}
// 			})
// 			.catch(async (e) => {
// 				// saveConsole(
// 				//  LOG_TYPE[0],
// 				//  CONSOLE_MODE[3],
// 				//  MODULE_NUMBER[19] + "50",
// 				//  `RECV API_ID: ${API_IDS[25]} Data : ${JSON.stringify(e)}`
// 				// );
// 			});
// 	}
// };
// const device_connection_api_call = async (All_Devices) => {
// 	var device_con_dis_data = await getAsyncStorage("device_connection_storage");
// 	device_con_dis_data = device_con_dis_data ? device_con_dis_data : {};
// 	var number_of_key = Object.keys(device_con_dis_data);
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "41",
// 	//   `Data : ${number_of_key}`
// 	//  );
// 	if (number_of_key.length) {
// 		number_of_key.map(async (serialNumber) => {
// 			var ind = await All_Devices?.findIndex((ele) => ele.serial_no == serialNumber);
// 			//  saveConsole(
// 			//   LOG_TYPE[0],
// 			//   CONSOLE_MODE[6],
// 			//   MODULE_NUMBER[19] + "42",
// 			//   `Data : ${serialNumber} Data2 : ${ind}`
// 			//  );
// 			if (ind != -1) {
// 				if (All_Devices[ind].device_Id != null) {
// 					var final_data = await periodic_data_unSynced_filter(
// 						device_con_dis_data[serialNumber],
// 						All_Devices[ind].device_Id,
// 					);
// 					if (final_data.length) {
// 						await deviceConDis_session_API_call(final_data, serialNumber);
// 					} else {
// 						// saveConsole(
// 						//  LOG_TYPE[0],
// 						//  CONSOLE_MODE[6],
// 						//  MODULE_NUMBER[19] + "43",
// 						//  `Data : ${final_data.length} `
// 						// );
// 					}
// 				} else {
// 					//  saveConsole(
// 					//   LOG_TYPE[0],
// 					//   CONSOLE_MODE[3],
// 					//   MODULE_NUMBER[19] + "46",
// 					//   `SEND API_ID: ${API_IDS[29]} Data : ${JSON.stringify({ serial_no: serialNumber })}`
// 					//  );
// 					DeviceID_Getting({ serial_no: serialNumber }, MODULE_NUMBER[19] + "97")
// 						.then(async (res) => {
// 							//  saveConsole(
// 							//   LOG_TYPE[0],
// 							//   CONSOLE_MODE[3],
// 							//   MODULE_NUMBER[19] + "47",
// 							//   `RECV API_ID: ${API_IDS[29]} Data : ${JSON.stringify(res)}`
// 							//  );
// 							if (res?.status == "success") {
// 								var final_data = await periodic_data_unSynced_filter(
// 									device_con_dis_data[serialNumber],
// 									res.data.device_Id,
// 								);
// 								if (final_data.length) {
// 									await deviceConDis_session_API_call(final_data, serialNumber);
// 								} else {
// 									//  saveConsole(
// 									//   LOG_TYPE[0],
// 									//   CONSOLE_MODE[6],
// 									//   MODULE_NUMBER[19] + "44",
// 									//   `Data : ${final_data.length} `
// 									//  );
// 								}
// 							} else {
// 							}
// 						})
// 						.catch((e) => {
// 							saveConsole(
// 								LOG_TYPE[2],
// 								CONSOLE_MODE[3],
// 								MODULE_NUMBER[19] + "48",
// 								`RECV API_ID: ${API_IDS[29]} Data : ${JSON.stringify(e)}`,
// 							);
// 						});
// 				}
// 			} else {
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[19] + "45",
// 					`Data : ${serialNumber} `,
// 				);
// 			}
// 		});
// 	} else {
// 		// saveConsole(
// 		//  LOG_TYPE[0],
// 		//  CONSOLE_MODE[6],
// 		//  MODULE_NUMBER[19] + "46",
// 		//  `Data : ${JSON.stringify(device_con_dis_data)} `
// 		// );
// 	}
// };
// const device_connection_storage = async (data) => {
// 	var device_conn_data = await getAsyncStorage(
// 		"device_connection_storage",
// 		MODULE_NUMBER[19] + "94",
// 	);
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "38",
// 	//   `Data : ${JSON.stringify(device_conn_data)}`
// 	//  );

// 	device_conn_data = device_conn_data ? device_conn_data : {};
// 	let device_conn_session = await structure_preparation(6, data);
// 	if (device_conn_data && device_conn_data[data.serial_no] != null) {
// 		device_conn_data[data.serial_no] = device_conn_data[data.serial_no].filter(function (
// 			element,
// 		) {
// 			return element.synced == false;
// 		});
// 		device_conn_data[data.serial_no].push(device_conn_session);
// 	} else {
// 		device_conn_data[data.serial_no] = [];
// 		device_conn_data[data.serial_no].push(device_conn_session);
// 	}
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "39",
// 	//   `Data : ${JSON.stringify(device_conn_data)}`
// 	//  );

// 	await setAsyncStorage(
// 		["device_connection_storage"],
// 		[device_conn_data],
// 		"device_connection_storage Compute_analytics.js",
// 		MODULE_NUMBER[19] + "40",
// 	);
// };
// const device_connection_table = async (data, All_Devices) => {
// 	//  await device_connection_storage(data);
// 	//  await device_connection_api_call(All_Devices);
// };

// export const Offline_Data_Trigger_Func_Call = async (associative_devices) => {
// 	//  saveConsole(
// 	//   LOG_TYPE[0],
// 	//   CONSOLE_MODE[6],
// 	//   MODULE_NUMBER[19] + "73",
// 	//   `Data : ${JSON.stringify(associative_devices)}`
// 	//  );
// 	//  await temp_connect_status_api_calling();
// 	//  await periodic_session_update_API(associative_devices);
// 	//  await temperature_session_update_API(associative_devices);
// 	//  await device_info_api_call();
// 	//  await device_app_disconnect_api_calling();
// 	//  // await logStoreTimeOut();
// 	//  await device_connection_api_call(associative_devices);
// };
// export {
// 	electrical_periodic_Data_Sync,
// 	temperature_periodic_Data_Sync,
// 	device_info_update,
// 	device_app_disconnect,
// 	temp_connect_status,
// 	device_connection_table,
// };
