// import {
// 	DeviceID_Getting,
// 	geyser_session_data_update,
// 	water_session_data_update,
// } from "../api/auth/http_api";
// import { saveConsole, getAllDeviceList, getGeyserSocketTemp, getGeyserWaterTemp } from "@packages/shared";
// import {
// 	analyticsAssignNewKeyNameFunc,
// 	analyticsAssignOldKeyNameFunc,
// 	analyticsKeyNameFunc,
// 	filter_unused,
// 	flow_degree,
// 	Geyser_data_availability,
// 	synced_changes_update,
// } from "./Analytics_Helper";
// import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
// import {
// 	analytic_api_loop_hit_count,
// 	API_IDS,
// 	CONSOLE_MODE,
// 	LOG_TYPE,
// 	MODULE_NUMBER,
// } from "../commonConfiguration/commonConstants";

// export const tap_open_angle = [0, 10, 15, 30, 50, 60, 70, 80, 90];
// export const flow_rate = [0, 720, 1380, 2820, 3900, 4500, 5160, 5520, 5700];
// var Socket_hit_progress = false;
// var Water_hit_progress = false;
// var Js = "Usage_Analytics.js";

// const geyser_data_unSynced_filter = async (data, device_ID) => {
// 	//  saveConsole("const geyser_data_unSynced_filter = , data:", data, device_ID);
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[6] + "18",
// 		`Analytics step 21: Filtering the Un-synced data ${JSON.stringify(
// 			data,
// 		)} device_ID: ${device_ID}`,
// 	);
// 	var new_arr = [];
// 	data.map(function (element) {
// 		if (!element.synced) {
// 			(element.device_Id = device_ID), delete element.serial_no;
// 			new_arr.push(element);
// 		}
// 	});
// 	//  saveConsole("const geyser_data_unSynced_filter = , new_arr:", new_arr);
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[6] + "19",
// 		`Analytics step 22 : Filtered the Un-synced data ${JSON.stringify(new_arr)}`,
// 	);
// 	return new_arr;
// };
// const geyser_data_synced_changes_update = async (data, serialNumber, geyser_data) => {
// 	var keyName = await analyticsAssignOldKeyNameFunc();
// 	data = await analyticsKeyNameFunc(data, keyName);
// 	function updateStatus(array, skt_on_time) {
// 		return array.map((item) => {
// 			if (item.skt_on_time === skt_on_time) {
// 				return { ...item, synced: true };
// 			}
// 			return item;
// 		});
// 	}
// 	data.forEach((item) => {
// 		geyser_data[serialNumber] = updateStatus(geyser_data[serialNumber], item.skt_on_time);
// 	});
// 	saveConsole(
// 		LOG_TYPE[0],
// 		CONSOLE_MODE[6],
// 		MODULE_NUMBER[6] + "29",
// 		`Analytics step 27 : Changed the server synced parameter ${JSON.stringify(geyser_data)}`,
// 	);
// 	//  saveConsole("const geyser_data_synced_changes_update= , geyser_data:", geyser_data);
// 	return geyser_data;
// };
// const geyser_api_calling = async (data, serialNo) => {
// 	var Geyser_sessions = await getGeyserSocketTemp();
// 	if (Geyser_sessions == null) {
// 		Geyser_sessions = await Geyser_data_availability(0);
// 	}
// 	var KeyName = await analyticsAssignNewKeyNameFunc();
// 	data = await analyticsKeyNameFunc(data, KeyName);
// 	var loopCount = analytic_api_loop_hit_count;
// 	for (let i = 0; i < data?.length; i += loopCount) {
// 		var chunk = data.slice(i, i + loopCount);
// 		// saveConsole("geyser_api_calling data chunk ===>", chunk);
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[3],
// 			MODULE_NUMBER[6] + "26",
// 			`Analytics step 26 : SEND API_ID: ${API_IDS[26]} Data: ${JSON.stringify({
// 				sessions: chunk,
// 			})}`,
// 		);
// 		geyser_session_data_update({ sessions: chunk }, MODULE_NUMBER[6] + "64")
// 			.then(async (response) => {
// 				// saveConsole("res done geyser_session_data_update =======>", response);
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[3],
// 					MODULE_NUMBER[6] + "27",
// 					`Analytics step 27 : RECV API_ID: ${API_IDS[26]} Data: ${JSON.stringify(response)}`,
// 				);
// 				if (response?.status == "success") {
// 					var final_update_data = await geyser_data_synced_changes_update(
// 						chunk,
// 						serialNo,
// 						Geyser_sessions,
// 					);
// 					await setAsyncStorage(
// 						["GeyzerSocketData"],
// 						[final_update_data],
// 						"geyser_api_calling usage_analytics.js",
// 						MODULE_NUMBER[6] + "65",
// 					);
// 				} else {
// 				}
// 			})
// 			.catch((error) => {
// 				//  saveConsole("error in geyser_session_data_update", error);
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[3],
// 					MODULE_NUMBER[6] + "28",
// 					`Error : Error occured in RECV API_ID: ${API_IDS[26]} Data: ${JSON.stringify(error)}`,
// 				);
// 			});
// 	}
// };
// export const Geyser_session_data_sync_with_server = async (All_Devices) => {
// 	if (!Socket_hit_progress) {
// 		Socket_hit_progress = true;
// 		var Geyser_sessions = await getGeyserSocketTemp();
// 		if (Geyser_sessions == null) {
// 			Geyser_sessions = await Geyser_data_availability(0);
// 		}
// 		var number_of_key = Object.keys(Geyser_sessions);
// 		if (number_of_key.length) {
// 			number_of_key.map(async (serialNumber) => {
// 				var ind = await All_Devices?.findIndex((ele) => ele.serial_no == serialNumber);
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[6] + "17",
// 					"Analytics step 19 : Filter the selected serial number from the application state for getting the respective device ID mapping" +
// 						serialNumber +
// 						"Index :" +
// 						ind,
// 				);
// 				if (ind != -1) {
// 					if (All_Devices[ind].device_Id != null) {
// 						var final_data = await geyser_data_unSynced_filter(
// 							Geyser_sessions[serialNumber],
// 							All_Devices[ind].device_Id,
// 							Geyser_sessions,
// 						);
// 						if (final_data.length) {
// 							await geyser_api_calling(final_data, serialNumber);
// 						} else {
// 							saveConsole(
// 								LOG_TYPE[0],
// 								CONSOLE_MODE[6],
// 								MODULE_NUMBER[6] + "20",
// 								`Analytics step 20 : Un-synced data not found from the application local storage ${final_data.length}`,
// 							);
// 						}
// 					} else {
// 						saveConsole(
// 							LOG_TYPE[0],
// 							CONSOLE_MODE[3],
// 							MODULE_NUMBER[6] + "22",
// 							`Analytics step 21 : Device ID not found in the application state ${
// 								API_IDS[13]
// 							} Data: ${JSON.stringify({
// 								serial_no: serialNumber,
// 							})}`,
// 						);
// 						await DeviceID_Getting({ serial_no: serialNumber }, MODULE_NUMBER[6] + "63")
// 							.then(async (res) => {
// 								// saveConsole("DeviceID_Getting , res: Geyser_session_data_sync_with_server", res);
// 								saveConsole(
// 									LOG_TYPE[0],
// 									CONSOLE_MODE[3],
// 									MODULE_NUMBER[6] + "56",
// 									`Analytics step 22 : Device ID API responce - RECV API_ID: ${
// 										API_IDS[13]
// 									} Data: ${JSON.stringify(res)}`,
// 								);
// 								if (res?.status == "success") {
// 									var final_data = await geyser_data_unSynced_filter(
// 										Geyser_sessions[serialNumber],
// 										res.data.device_Id,
// 										Geyser_sessions,
// 									);
// 									if (final_data.length) {
// 										await geyser_api_calling(final_data, serialNumber);
// 									} else {
// 										//  saveConsole("socket data No un-synced data found at this serial number");
// 										saveConsole(
// 											LOG_TYPE[0],
// 											CONSOLE_MODE[6],
// 											MODULE_NUMBER[6] + "24",
// 											`Analytics step 23 : Un-synced data not found from the application local storage ${final_data.length}`,
// 										);
// 									}
// 									// Socket_hit_progress = false
// 								} else {
// 									// Socket_hit_progress = false
// 								}
// 							})
// 							.catch((e) => {
// 								Socket_hit_progress = false;
// 								// saveConsole("DeviceID_Getting analytics, e:", e);
// 								saveConsole(
// 									LOG_TYPE[2],
// 									CONSOLE_MODE[3],
// 									MODULE_NUMBER[6] + "23",
// 									`Error : Error occured in the Device ID get API  RECV API_ID: ${
// 										API_IDS[13]
// 									} Data: ${JSON.stringify(e)}`,
// 								);
// 							});
// 					}
// 				} else {
// 					//  saveConsole("Invalid serial found ===>", serialNumber);
// 					saveConsole(
// 						LOG_TYPE[0],
// 						CONSOLE_MODE[6],
// 						MODULE_NUMBER[6] + "25",
// 						`Analytics step 24 : Serial number not foun in application state ${ind}`,
// 					);
// 				}
// 			});
// 			Socket_hit_progress = false;
// 		} else {
// 			Socket_hit_progress = false;
// 			saveConsole(
// 				LOG_TYPE[0],
// 				CONSOLE_MODE[6],
// 				MODULE_NUMBER[6] + "21",
// 				`Analytics step 25 : No session data is stored in the application's local storage ${number_of_key}`,
// 			);
// 		}
// 	}
// };
// const socket_data_synced_changes_update = async (data, serialNumber, Socket_sessions) => {
// 	function updateStatus(array, tap_open_time) {
// 		return array.map((item) => {
// 			if (item.tap_open_time === tap_open_time) {
// 				return { ...item, synced: true };
// 			}
// 			return item;
// 		});
// 	}
// 	data.forEach((item) => {
// 		Socket_sessions[serialNumber] = updateStatus(
// 			Socket_sessions[serialNumber],
// 			item.tap_open_time,
// 		);
// 	});

// 	return Socket_sessions;
// };
// const socket_session_api_calling = async (data, serialNo) => {
// 	var Socket_sessions = await getGeyserWaterTemp();
// 	if (Socket_sessions == null) {
// 		Socket_sessions = await Geyser_data_availability(1);
// 	}
// 	var loopCount = analytic_api_loop_hit_count;
// 	for (let i = 0; i < data.length; i += loopCount) {
// 		var chunk = data.slice(i, i + loopCount);
// 		// saveConsole("socket_session_api_calling data chunk ===>", chunk);
// 		saveConsole(
// 			LOG_TYPE[0],
// 			CONSOLE_MODE[3],
// 			MODULE_NUMBER[6] + "87",
// 			`Analytics step 33 : Water session SEND API_ID: ${API_IDS[26]} Data: ${JSON.stringify({
// 				sessions: chunk,
// 			})}`,
// 		);
// 		geyser_session_data_update({ sessions: chunk })
// 			.then(async (response) => {
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[3],
// 					MODULE_NUMBER[6] + "87",
// 					`Analytics step 34 : Water session REVC API_ID: ${API_IDS[26]} Data: ${JSON.stringify({
// 						response,
// 					})}`,
// 				);
// 				if (response?.status == "success") {
// 					var final_update_data = await socket_data_synced_changes_update(
// 						chunk,
// 						serialNo,
// 						Socket_sessions,
// 					);
// 					await setAsyncStorage(
// 						["GeyzerWaterData"],
// 						[final_update_data],
// 						"socket_session_api_calling usage_analytics.js",
// 					);
// 				} else {
// 				}
// 			})
// 			.catch((error) => {
// 				saveConsole(
// 					LOG_TYPE[2],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[6] + "89",
// 					`Error: Error occured in water session update API ${error}`,
// 				);
// 				// saveConsole("error in geyser_session_data_update", error);
// 			});
// 	}
// };
// export const Socket_session_data_sync_with_server = async (All_Devices) => {
// 	if (!Water_hit_progress) {
// 		Water_hit_progress = true;
// 		var Geyser_sessions = await getGeyserWaterTemp();
// 		if (Geyser_sessions == null) {
// 			Geyser_sessions = await Geyser_data_availability(1);
// 		}
// 		var number_of_key = Object.keys(Geyser_sessions);
// 		if (number_of_key.length) {
// 			number_of_key.map(async (serialNumber) => {
// 				// saveConsole("before hitting retrieve token ==>", serialNumber);
// 				// saveConsole(
// 				//   LOG_TYPE[0],
// 				//   CONSOLE_MODE[6],
// 				//   MODULE_NUMBER[6] + "81",
// 				//   `Analytics step 28 :  ${serialNumber}`
// 				// );
// 				var ind = await All_Devices?.findIndex((ele) => ele.serial_no == serialNumber);
// 				// saveConsole("number_of_key  ==========>", serialNumber, ind);
// 				saveConsole(
// 					LOG_TYPE[0],
// 					CONSOLE_MODE[6],
// 					MODULE_NUMBER[6] + "82",
// 					`Analytics step 29 : Filter the selected serial number from the application state for getting the respective device ID mapping : ${ind}`,
// 				);
// 				if (ind != -1) {
// 					if (All_Devices[ind].device_Id != null) {
// 						var final_data = await geyser_data_unSynced_filter(
// 							Geyser_sessions[serialNumber],
// 							All_Devices[ind].device_Id,
// 						);
// 						if (final_data.length) {
// 							await socket_session_api_calling(final_data, serialNumber);
// 						} else {
// 							saveConsole(
// 								LOG_TYPE[0],
// 								CONSOLE_MODE[6],
// 								MODULE_NUMBER[6] + "83",
// 								`Analytics step 30 : No water session un-synced data in the local storage`,
// 							);
// 						}
// 					} else {
// 						await DeviceID_Getting({ serial_no: serialNumber })
// 							.then(async (res) => {
// 								saveConsole(
// 									LOG_TYPE[0],
// 									CONSOLE_MODE[6],
// 									MODULE_NUMBER[6] + "84",
// 									`Analytics step 30 : Device ID API responce - RECV API_ID: ${res}`,
// 								);
// 								if (res?.status == "success") {
// 									var final_data = await geyser_data_unSynced_filter(
// 										Geyser_sessions[serialNumber],
// 										res.data.device_Id,
// 									);
// 									if (final_data.length) {
// 										await socket_session_api_calling(final_data, serialNumber);
// 									} else {
// 										saveConsole(
// 											LOG_TYPE[0],
// 											CONSOLE_MODE[6],
// 											MODULE_NUMBER[6] + "85",
// 											`Analytics step 30 : No water session un-synced data in the local storage`,
// 										);
// 									}
// 									// Socket_hit_progress = false
// 								} else {
// 									// Socket_hit_progress = false
// 								}
// 							})
// 							.catch((e) => {
// 								Water_hit_progress = false;
// 								saveConsole(
// 									LOG_TYPE[0],
// 									CONSOLE_MODE[6],
// 									MODULE_NUMBER[6] + "86",
// 									`Error : Error occured in the water session Device ID Fetch API ${JSON.stringify(e)}`,
// 								);
// 							});
// 					}
// 				} else {
// 					saveConsole(
// 						" Analytics step 31 : Invalid serial found in the water session API",
// 						serialNumber,
// 					);
// 				}
// 			});

// 			Water_hit_progress = false;
// 		} else {
// 			Water_hit_progress = false;
// 			saveConsole(
// 				"Analytics step 32 : No session available in water session local storage",
// 				number_of_key,
// 			);
// 		}
// 	}
// };

// export const increase_rate = async (data) => {
// 	return new Promise(async (resolve, reject) => {
// 		try {
// 			saveConsole("increase decrease rate fucntion ", data, data.serial_no);
// 			var usage_data = await getAsyncStorage("increase_rate");
// 			usage_data = usage_data ? usage_data : {};
// 			if (usage_data && usage_data[data.serial_no]) {
// 				usage_data[data.serial_no].max_temp = data.max_temperature
// 					? data.max_temperature
// 					: usage_data[data.serial_no].max_temp;
// 				usage_data[data.serial_no].temp_increase_rate = data.temp_incre_rate
// 					? data.temp_incre_rate
// 					: usage_data[data.serial_no].temp_increase_rate;
// 				usage_data[data.serial_no].synced = false;
// 				saveConsole("final updated in incease rrate function", usage_data[data.serial_no]);
// 				await setAsyncStorage(["increase_rate"], [usage_data], "increase_rate " + Js);
// 			} else {
// 				usage_data[data.serial_no] = {
// 					max_temp: data.max_temperature ? data.max_temperature : 0,
// 					temp_increase_rate: data.temp_incre_rate ? data.temp_incre_rate : 0,
// 					synced: false,
// 				};
// 				saveConsole("123 updated in incease rrate function", usage_data[data.serial_no]);
// 				await setAsyncStorage(["increase_rate"], [usage_data], "increase_rate " + Js);
// 			}
// 			resolve(true);
// 		} catch (e) {
// 			reject(e);
// 		}
// 	});
// };

// export const decrease_rate = async (data) => {
// 	return new Promise(async (resolve, reject) => {
// 		try {
// 			saveConsole("decrease rate fucntion ", data, data.serial_no);
// 			var usage_data = await getAsyncStorage("decrease_rate");
// 			usage_data = usage_data ? usage_data : {};
// 			if (usage_data && usage_data[data.serial_no]) {
// 				usage_data[data.serial_no].min_temperature = data.min_temperature
// 					? data.min_temperature
// 					: usage_data[data.serial_no].min_temperature;
// 				usage_data[data.serial_no].max_temp_in_decrease = data.max_temp_in_decrease
// 					? data.max_temp_in_decrease
// 					: usage_data[data.serial_no].max_temp_in_decrease;
// 				usage_data[data.serial_no].temp_decre_rate = data.temp_decre_rate
// 					? data.temp_decre_rate
// 					: usage_data[data.serial_no].temp_decre_rate;
// 				usage_data[data.serial_no].synced = false;
// 				saveConsole("final updated in decease rate function", usage_data[data.serial_no]);
// 				await setAsyncStorage(["decrease_rate"], [usage_data], "decrease_rate " + Js);
// 			} else {
// 				usage_data[data.serial_no] = {
// 					min_temperature: data.min_temperature ? data.min_temperature : 0,
// 					max_temp_in_decrease: data.max_temp_in_decrease ? data.max_temp_in_decrease : 0,
// 					temp_decre_rate: data.temp_decre_rate ? data.temp_decre_rate : 0,
// 					synced: false,
// 				};
// 				saveConsole("updated in decease rate function", usage_data[data.serial_no]);
// 				await setAsyncStorage(["decrease_rate"], [usage_data], "decrease_rate " + Js);
// 			}
// 			resolve(true);
// 		} catch (e) {
// 			reject(e);
// 		}
// 	});
// };

// export const profile_user_analysis = async (data) => {
// 	var temp = await getAsyncStorage("profile_user_analysis");
// 	temp = temp ? temp : {};
// 	var usage_profile = {
// 		total_power_consump: { AM: 0, PM: 0 },
// 		total_geyser_used_duartion: { AM: 0, PM: 0 },
// 		total_water_used_volume: { AM: 0, PM: 0 },
// 		total_water_used_duration: { AM: 0, PM: 0 },
// 		total_sessions: { AM: 0, PM: 0 },
// 		avg_power_consump: { AM: 0, PM: 0 },
// 		avg_geyser_used_duartion: { AM: 0, PM: 0 },
// 		avg_water_used_volume: { AM: 0, PM: 0 },
// 		avg_water_used_duration: { AM: 0, PM: 0 },
// 		energy_saved: { AM: 0, PM: 0 },
// 		energy_wasted: { AM: 0, PM: 0 },
// 		synced: 0,
// 	};
// 	tap_open_analysis(data);
// 	if (temp[data.serial_no]) {
// 		if (data.msg_id == 24) {
// 			if (new Date(data.data.relay_start_time * 1000).getHours() <= 12) {
// 				temp[data.serial_no].total_power_consump.AM += data.data.total_energy;
// 				temp[data.serial_no].total_geyser_used_duartion.AM += data.data.duration;
// 				temp[data.serial_no].energy_saved.AM += data.energy_saved;
// 				temp[data.serial_no].energy_wasted.AM += data.energy_wasted;
// 				temp[data.serial_no].total_sessions.AM += 1;
// 				temp[data.serial_no].avg_power_consump = Math.round(
// 					temp[data.serial_no].total_power_consump.AM / temp[data.serial_no].total_sessions.AM,
// 				);
// 				temp[data.serial_no].avg_geyser_used_duartion = Math.round(
// 					temp[data.serial_no].total_geyser_used_duartion.AM /
// 						temp[data.serial_no].total_sessions.AM,
// 				);
// 				temp[data.serial_no].synced += 1;
// 				await setAsyncStorage(["profile_user_analysis"], [temp], "profile_user_analysis " + Js);
// 			} else {
// 				temp[data.serial_no].total_power_consump.PM += data.data.total_energy;
// 				temp[data.serial_no].total_geyser_used_duartion.PM += data.data.duration;
// 				temp[data.serial_no].energy_saved.PM += data.energy_saved;
// 				temp[data.serial_no].energy_wasted.PM += data.energy_wasted;
// 				temp[data.serial_no].total_sessions.PM += 1;
// 				temp[data.serial_no].avg_power_consump = Math.round(
// 					temp[data.serial_no].total_power_consump.PM / temp[data.serial_no].total_sessions.PM,
// 				);
// 				temp[data.serial_no].avg_geyser_used_duartion = Math.round(
// 					temp[data.serial_no].total_geyser_used_duartion.PM /
// 						temp[data.serial_no].total_sessions.PM,
// 				);
// 				temp[data.serial_no].synced += 1;
// 				await setAsyncStorage(["profile_user_analysis"], [temp], "profile_user_analysis " + Js);
// 			}
// 		} else if (data.msg_id == 31) {
// 			if (new Date(data.data.relay_start_time * 1000).getHours() <= 12) {
// 				temp[data.serial_no].total_water_used_volume.AM += data.data.tot_vol_consum;
// 				temp[data.serial_no].total_water_used_duration.AM += data.data.usg_duration;
// 				temp[data.serial_no].avg_water_used_volume.AM = Math.round(
// 					temp[data.serial_no].total_water_used_volume.AM / temp[data.serial_no].total_sessions.AM,
// 				);
// 				temp[data.serial_no].avg_water_used_duration.AM = Math.round(
// 					temp[data.serial_no].total_water_used_duration.AM /
// 						temp[data.serial_no].total_sessions.AM,
// 				);
// 				await setAsyncStorage(["profile_user_analysis"], [temp], "profile_user_analysis " + Js);
// 			} else {
// 				temp[data.serial_no].total_water_used_volume.PM += data.data.tot_vol_consum;
// 				temp[data.serial_no].total_water_used_duration.PM += data.data.usg_duration;
// 				temp[data.serial_no].avg_water_used_volume.PM = Math.round(
// 					temp[data.serial_no].total_water_used_volume.PM / temp[data.serial_no].total_sessions.PM,
// 				);
// 				temp[data.serial_no].avg_water_used_duration.PM = Math.round(
// 					temp[data.serial_no].total_water_used_duration.PM /
// 						temp[data.serial_no].total_sessions.PM,
// 				);
// 				await setAsyncStorage(["profile_user_analysis"], [temp], "profile_user_analysis " + Js);
// 			}
// 		}
// 	} else {
// 		temp[data.serial_no] = usage_profile;
// 		await setAsyncStorage(["profile_user_analysis"], [temp], "profile_user_analysis " + Js);
// 		profile_user_analysis(data);
// 	}
// };

// export const profile_device_analysis = async (data) => {
// 	var temp = await getAsyncStorage("brand_analysis");
// 	temp = temp ? temp : {};
// 	if (temp && temp[data.serial_no]) {
// 		(temp[data.serial_no].duration_consumption = data.duration_consumption
// 			? data.duration_consumption
// 			: temp[data.serial_no].duration_consumption),
// 			(temp[data.serial_no].energy_consumption = data.max_energy
// 				? data.max_energy
// 				: temp[data.serial_no].energy_consumption),
// 			(temp[data.serial_no].synced = false);
// 		await setAsyncStorage(["brand_analysis"], [temp], "profile_device_analysis " + Js);
// 	} else {
// 		var allDevices = await getAllDeviceList();
// 		var index = allDevices?.findIndex((element) => element.serial_no == data.serial_no);
// 		temp[data.serial_no] = {
// 			brand_name: allDevices[index].brand_name,
// 			model_name: allDevices[index].model_name,
// 			capacity: allDevices[index].capacity,
// 			duration_consumption: data.duration_consumption || 0,
// 			energy_consumption: data.max_energy || 0,
// 			synced: false,
// 		};
// 		await setAsyncStorage(["brand_analysis"], [temp], "profile_device_analysis " + Js);
// 	}
// };

// export const tap_open_analysis = async (data) => {
// 	var time_diff = await getAsyncStorage("usage_time_diff");
// 	time_diff = time_diff ? time_diff : {};
// 	if (time_diff[data.serial_no]) {
// 		if (data.msg_id == 24) {
// 			time_diff[data.serial_no].geyser_on_time = data.data.relay_start_time;
// 			time_diff[data.serial_no].geyser_off_time = data.data.relay_start_time + data.data.duration;
// 			await setAsyncStorage(["usage_time_diff"], [time_diff], "tap_open_analysis " + Js);
// 		} else if (
// 			data.msg_id == 31 &&
// 			time_diff[data.serial_no].geyser_on_time == data.data.relay_start_time
// 		) {
// 			time_diff[data.serial_no].diff_of_time =
// 				time_diff[data.serial_no].geyser_of_time - data.data.tap_open_time;
// 			time_diff[data.serial_no].synced = false;
// 			await setAsyncStorage(["usage_time_diff"], [time_diff], "tap_open_analysis " + Js);
// 		}
// 	} else {
// 		if (data.msg_id == 24) {
// 			time_diff[data.serial_no] = {
// 				geyser_on_time: data.data.relay_start_time,
// 				geyser_off_time: data.data.relay_start_time + data.data.duration,
// 				time_diff: 0,
// 			};
// 			await setAsyncStorage(["usage_time_diff"], [time_diff], "tap_open_analysis " + Js);
// 		}
// 	}
// };

// export const unused_sessions = async (data) => {
// 	var geyzertemp = await getAsyncStorage("geyzerdata");
// 	geyzertemp = geyzertemp ? geyzertemp : {};
// 	if (geyzertemp) {
// 		var temp = [];
// 		var unused = await filter_unused(temp, data);
// 		return unused;
// 	}
// };

// export const flow_analysis = async (data) => {
// 	var tap_analysis = await getAsyncStorage("flow_analysis");
// 	tap_analysis = tap_analysis ? tap_analysis : {};
// 	if (tap_analysis[data.serial_no]) {
// 		if (data.data.flow_rate > 0) {
// 			var t = await flow_degree(data.data.flow_rate);
// 			if (t >= 0) {
// 				tap_analysis[data.serial_no].opening_degree = tap_open_angle[t];
// 				tap_analysis[data.serial_no].tap_open_rate = Math.round(
// 					(tap_analysis.tap_open_rate + tap_open_angle[t]) / 2,
// 				);
// 				await setAsyncStorage(["flow_analysis"], [tap_analysis], "flow_analysis " + Js);
// 			}
// 		}
// 	} else {
// 		if (data.data.flow_rate > 0) {
// 			var t = await flow_degree(data.data.flow_rate);
// 			if (t >= 0) {
// 				var ref = {
// 					opening_degree: tap_open_angle[t],
// 					tap_open_rate: Math.round((tap_analysis.tap_open_rate + tap_open_angle[t]) / 2),
// 				};
// 				tap_analysis[data.serial_no] = ref;
// 				await setAsyncStorage(["flow_analysis"], [tap_analysis], "flow_analysis " + Js);
// 			}
// 		}
// 	}
// };
