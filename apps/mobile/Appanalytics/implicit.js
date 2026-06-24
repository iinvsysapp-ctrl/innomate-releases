// import { implicit } from "../Application_Configuration_Modules/api/auth/http_api";
// import { getAllDeviceList, getUser, saveConsole } from "@packages/shared";
// import { forall } from "./Analytical_calculation";
// import {
// 	getAsyncStorage,
// 	setAsyncStorage,
// } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";
// var implicit_hit = false;

// export const sync_sessions = async (user, device) => {
// 	var local_Storage = await getAsyncStorage("geyzerdata");
// 	var geyzertemp = local_Storage ? local_Storage : [];
// 	var to_find_device = geyzertemp?.findIndex(function (element) {
// 		return element.serial_no == device;
// 	});

// 	if (to_find_device >= 0) {
// 		var temp = await forall(to_find_device, geyzertemp);
// 		var user_data = temp.filter(function (el) {
// 			return el.user_id == user;
// 		});
// 		var un_synced = user_data.filter(function (el) {
// 			return el.synced == false;
// 		});
// 	}
// 	return un_synced;
// };

// export const implicit_data_syncup = async () => {
// 	if (!implicit_hit) {
// 		implicit_hit = true;
// 		var data_availability = await device_implicit_data();
// 		saveConsole("data availability in impilicit call", data_availability);
// 		data_availability.length
// 			? iterative_api_call(data_availability)
// 			: saveConsole("no data found for impilicit syncup");
// 	}
// };

// const iterative_api_call = (payload) => {
// 	if (payload[0]) {
// 		saveConsole("data before send to impilicit", payload[0]);
// 		implicit(payload[0])
// 			.then((response) => {
// 				saveConsole("impilicit responsce", response);
// 				if (response?.status == "success") {
// 					impilicit_syncup_update(payload[0].serial_number);
// 					payload.splice(0, 1);
// 					payload.length && iterative_api_call(payload);
// 					payload.length == 0 && (implicit_hit = false);
// 				}
// 			})
// 			.catch((error) => {
// 				implicit_hit = false;
// 				saveConsole("impilicit response", error);
// 			});
// 	}
// };

// const device_implicit_data = async () => {
// 	var allDevices = await getAllDeviceList();
// 	var list_ofdevices = [];
// 	allDevices &&
// 		allDevices.forEach(function (el) {
// 			list_ofdevices.push(el.serial_no);
// 		});
// 	var data_to_sync = [];
// 	for (var i = 0; i < list_ofdevices.length; i++) {
// 		var temp = await read_implicit(list_ofdevices[i]);
// 		temp ? data_to_sync.push(temp) : console.log("impilicit data is null");
// 	}
// 	return data_to_sync;
// };

// const read_implicit = async (serial_no) => {
// 	const [rate, brand, tap, user, tap_deg] = await Promise.all([
// 		i_d_rate(serial_no),
// 		brand_analysis(serial_no),
// 		tap_opening(serial_no),
// 		profile_user(serial_no),
// 		tap_degree(serial_no),
// 	]);
// 	saveConsole("usage  profile data availability", user);
// 	if (user.synced >= 100) {
// 		var implicit = {};
// 		implicit.user_id = await getUser();
// 		implicit.serial_number = serial_no;
// 		(implicit.epoch = Math.round(new Date().getTime() / 1000)),
// 			(implicit.total_power_consumed = user.total_power_consump);
// 		implicit.total_geyser_used_duartion = user.total_geyser_used_duartion;
// 		implicit.total_water_used_volume = user.total_water_used_volume;
// 		implicit.total_water_used_duration = user.total_water_used_duration;
// 		implicit.avg_power_consumed = user.avg_power_consump;
// 		implicit.avg_geyser_used_duartion = user.avg_geyser_used_duartion;
// 		implicit.avg_water_used_volume = user.avg_water_used_volume;
// 		implicit.avg_water_used_duration = user.avg_water_used_duration;
// 		implicit.energy_saved = user.energy_saved;
// 		implicit.energy_wasted = user.energy_wasted;
// 		implicit.max_temp = rate.max_temp;
// 		implicit.temp_increase_rate = rate.temp_increase_rate;
// 		implicit.min_temperature = rate.min_temperature;
// 		implicit.max_temp_in_decrease = rate.max_temp_in_decrease;
// 		implicit.temp_decre_rate = rate.temp_decre_rate;
// 		implicit.duration_consumption = brand.duration_consumption;
// 		implicit.energy_consumption = brand.energy_consumption;
// 		implicit.tap_open_scenario = tap.opening;
// 		implicit.tap_opening_degree = tap_deg.opening_degree;
// 		implicit.brand = brand.brand_name;
// 		implicit.model = brand.model_name;
// 		implicit.capacity = brand.capacity;
// 		implicit.gender = null;
// 		implicit.city = null;
// 		implicit.state = null;
// 		implicit.country = null;

// 		return implicit;
// 	} else {
// 		return null;
// 	}
// };

// export const i_d_rate = async (serial_no) => {
// 	var increase_rate = await getAsyncStorage("increase_rate");
// 	increase_rate = increase_rate ? increase_rate : {};
// 	var decrease_rate = await getAsyncStorage("decrease_rate");
// 	decrease_rate = decrease_rate ? decrease_rate : {};
// 	if (increase_rate[serial_no] && decrease_rate[serial_no]) {
// 		return {
// 			serial_no: serial_no,
// 			max_temp: increase_rate[serial_no].max_temp,
// 			temp_increase_rate: increase_rate[serial_no].temp_increase_rate,
// 			min_temperature: decrease_rate[serial_no].min_temperature,
// 			max_temp_in_decrease: decrease_rate[serial_no].max_temp_in_decrease,
// 			temp_decre_rate: decrease_rate[serial_no].temp_decre_rate,
// 		};
// 	} else {
// 		return {
// 			max_temp: 0,
// 			temp_increase_rate: 0,
// 			min_temperature: 0,
// 			max_temp_in_decrease: 0,
// 			temp_decre_rate: 0,
// 		};
// 	}
// };

// const brand_analysis = async (serial_no) => {
// 	var temp = await getAsyncStorage("brand_analysis");
// 	temp = temp ? temp : {};
// 	if (temp[serial_no]) {
// 		return temp[serial_no];
// 	} else {
// 		var allDevices = await getAllDeviceList();
// 		var index = allDevices?.findIndex((element) => element.serial_no == serial_no);
// 		return {
// 			brand_name: allDevices[index].brand_name,
// 			model_name: allDevices[index].model_name,
// 			capacity: allDevices[index].capacity,
// 			duration_consumption: 0,
// 			energy_consumption: 0,
// 		};
// 	}
// };

// const tap_opening = async (serial_no) => {
// 	var temp = await getAsyncStorage("usage_time_diff");
// 	temp = temp ? temp : {};
// 	if (temp[serial_no]) {
// 		var value = temp[serial_no].diff_of_time == 0 ? 0 : null;
// 		value = Math.sign(temp[serial_no].diff_of_time) == 1 ? 1 : null;
// 		value = Math.sign(temp[serial_no].diff_of_time) == -1 ? -1 : null;
// 		var open = {
// 			opening: value,
// 		};
// 		return open;
// 	} else {
// 		return {
// 			opening: null,
// 		};
// 	}
// };

// const profile_user = async (serial_no) => {
// 	var temp = await getAsyncStorage("profile_user_analysis");
// 	temp = temp ? temp : {};
// 	if (temp[serial_no]) {
// 		return temp[serial_no];
// 	} else {
// 		return {
// 			total_power_consump: { AM: 0, PM: 0 },
// 			total_geyser_used_duartion: { AM: 0, PM: 0 },
// 			total_water_used_volume: { AM: 0, PM: 0 },
// 			total_water_used_duration: { AM: 0, PM: 0 },
// 			total_sessions: { AM: 0, PM: 0 },
// 			avg_power_consump: { AM: 0, PM: 0 },
// 			avg_geyser_used_duartion: { AM: 0, PM: 0 },
// 			avg_water_used_volume: { AM: 0, PM: 0 },
// 			avg_water_used_duration: { AM: 0, PM: 0 },
// 			energy_saved: { AM: 0, PM: 0 },
// 			energy_wasted: { AM: 0, PM: 0 },
// 			synced: 0,
// 		};
// 	}
// };

// const tap_degree = async (serial_num) => {
// 	var temp = await getAsyncStorage("brand_analysis");
// 	temp = temp ? temp : {};
// 	if (temp[serial_num]) {
// 		return temp[serial_num];
// 	} else {
// 		return {
// 			opening_degree: 0,
// 			tap_open_rate: 0,
// 		};
// 	}
// };

// const impilicit_syncup_update = async (serial_no) => {
// 	var temp = await getAsyncStorage("profile_user_analysis");
// 	temp = temp ? temp : {};
// 	if (temp[serial_no]) {
// 		temp[serial_no].synced = 0;
// 		await setAsyncStorage(
// 			["profile_user_analysis"],
// 			[temp],
// 			"impilicit_syncup_update implicit.js",
// 		);
// 	}
// };
