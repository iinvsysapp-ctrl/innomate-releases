// import { getAsyncStorage, setAsyncStorage } from "../commonFunctions/common_appStateHandler";
// import { MODULE_NUMBER } from "../commonConfiguration/commonConstants";
// import {
// 	getUser,
// 	setGeyserSocketTemp,
// 	setGeysertemp,
// 	setGeyserWaterTemp,
// 	saveConsole,
// } from "@packages/shared";
// import { PRODUCT_TYPE } from "../../constants";
// var ref = {
// 	time: 0,
// 	show: false,
// };

// /**
//  *
//  * @param {*} data Session data
//  * @description Function used to create a storage structure
//  * @returns
//  */
// export const Socket_Session_Preparation = async (data) => {
// 	saveConsole("analytics socket data", data);
// 	var initial = {
// 		energy_used: data.data.total_energy,
// 		skt_on_time: data.data.relay_start_time,
// 		skt_on_off_dur: data.data.duration,
// 		active_duration: data?.data?.active_dur ?? 0,
// 		// app_id: data.data.app_id,
// 		serial_no: data.serial_no,
// 		synced: false,
// 		start_temp: data.data.ses_strt_temp, // ses_strt_temp
// 		end_temp: data.data.ses_stop_temp, // ses_stop_temp
// 		user_id: await getUser(),
// 	};

// 	return initial;
// };

// // export const Geyser_Session_Preparation = async (data) => {
// //   var initial = {
// //     skt_on_time: data.data.relay_start_time,
// //     water_used: data.data.tot_vol_consum,
// //     tap_open_time: data.data.tap_open_time,
// //     tap_on_off_dur: data.data.usg_duration,
// //     // app_id: data.data.app_id,
// //     serial_number: data.serial_no,
// //     synced: false,
// //     start_temp: data.data.ses_strt_temp,
// //     end_temp: data.data.ses_stop_temp,
// //     user_id: await getUser(),
// //   };
// //   return initial;
// // };

// export const analyticsAssignNewKeyNameFunc = async () => {
// 	var data;
// 	var Szephyr = {
// 		skt_on_time: "ac_on_time",
// 		skt_on_off_dur: "ac_on_off_dur",
// 		active_duration: "active_dur",
// 	};
// 	var Samazer = {
// 		skt_on_time: "htr_on_time",
// 		skt_on_off_dur: "htr_on_off_dur",
// 		active_duration: "active_dur",
// 	};
// 	var SmampMax = {
// 		skt_on_time: "rly_on_time",
// 		skt_on_off_dur: "rly_on_off_dur",
// 		active_duration: "active_dur",
// 	};
// 	switch (PRODUCT_TYPE) {
// 		case "1":
// 			data = Samazer;
// 			break;
// 		case "6":
// 			data = Szephyr;
// 			break;
// 		case "0":
// 			data = SmampMax;
// 	}
// 	return data;
// };

// export const analyticsAssignOldKeyNameFunc = async () => {
// 	var data;
// 	var Szephyr = {
// 		ac_on_time: "skt_on_time",
// 		ac_on_off_dur: "skt_on_off_dur",
// 		active_dur: "active_duration",
// 	};
// 	var Samazer = {
// 		htr_on_time: "skt_on_time",
// 		htr_on_off_dur: "skt_on_off_dur",
// 		active_dur: "active_duration",
// 	};
// 	var SmampMax = {
// 		rly_on_time: "skt_on_time",
// 		rly_on_off_dur: "skt_on_off_dur",
// 		active_dur: "active_duration",
// 	};
// 	switch (PRODUCT_TYPE) {
// 		case "1":
// 			data = Samazer;
// 			break;
// 		case "6":
// 			data = Szephyr;
// 			break;
// 		case "0":
// 			data = SmampMax;
// 	}

// 	return data;
// };

// export const analyticsKeyNameFunc = async (array, keyMap) => {
// 	try {
// 		return array.map((obj) => {
// 			return Object.keys(obj).reduce((acc, key) => {
// 				const newKey = keyMap[key] || key; // Use the new key if it exists in the keyMap, otherwise use the original key
// 				acc[newKey] = obj[key];
// 				return acc;
// 			}, {});
// 		});
// 	} catch (err) {}
// };

// export const Geyser_Session_Preparation = async (data) => {
// 	var initial = {
// 		htr_on_time: data.data.relay_start_time,
// 		water_used: data.data.tot_vol_consum,
// 		tap_open_time: data.data.tap_open_time,
// 		tap_on_off_dur: data.data.usg_duration,
// 		active_duration: data?.data?.active_dur ?? 0,
// 		// app_id: data.data.app_id,
// 		serial_number: data.serial_no,
// 		synced: false,
// 		start_temp: data.data.ses_strt_temp,
// 		end_temp: data.data.ses_stop_temp,
// 		user_id: await getUser(),
// 	};
// 	return initial;
// };
// export const Geyser_data_availability = async (id) => {
// 	var geyzertemp;
// 	switch (id) {
// 		case 0:
// 			geyzertemp = await getAsyncStorage("GeyzerSocketData", MODULE_NUMBER[6] + "36");
// 			geyzertemp = geyzertemp ? geyzertemp : {};
// 			setGeyserSocketTemp(geyzertemp);
// 			break;
// 		case 1:
// 			geyzertemp = await getAsyncStorage("GeyzerWaterData", MODULE_NUMBER[6] + "37");
// 			geyzertemp = geyzertemp ? geyzertemp : {};
// 			setGeyserWaterTemp(geyzertemp);
// 		case 2:
// 			// Here write the energy save and wasted feature code

// 			break;
// 		default:
// 	}
// 	return geyzertemp;
// };

// export const locale_date = (data) => {
// 	var t1 = new Date(data * 1000).getFullYear();
// 	var t2 = String(new Date(data * 1000).getMonth() + 1).padStart(2, "0");
// 	var t3 = String(new Date(data * 1000).getDate()).padStart(2, "0");
// 	var time = t2 + "/" + t3 + "/" + t1;
// 	saveConsole("timeeeeeeeeeee", time);
// 	return time;
// };

// export const onoff_recommend = async (data) => {
// 	var increase = await getAsyncStorage("increase_rate");
// 	increase = increase ? increase : {};
// 	var decrease = await getAsyncStorage("decrease_rate");
// 	decrease = decrease ? decrease : {};
// 	var temp2 = await getAsyncStorage("geyzerupdates");
// 	temp2 = temp2 ? temp2 : {};
// 	if (increase && increase[data] && temp2 && temp2[data]) {
// 		var delay_time = (current_time - temp2[data]) / 60;
// 		// var current_temp =
// 		//  increase[data].max_temp - delay_time.toFixed(2) * decrease[data].temp_decre_rate;
// 		// var time =
// 		//  (increase[data].max_temp - current_temp.toFixed(2)) / increase[data].temp_increase_rate;
// 		var current_temp =
// 			increase[data].max_temp -
// 			(typeof delay_time === "number" ? parseFloat(delay_time.toFixed(2)) : 0) *
// 				decrease[data].temp_decre_rate;

// 		var time =
// 			(increase[data].max_temp -
// 				(typeof current_temp === "number" ? parseFloat(current_temp.toFixed(2)) : 0)) /
// 			increase[data].temp_increase_rate;

// 		var recommented_time = Math.ceil(time);
// 		if (recommented_time < 20 && recommented_time > 0) {
// 			ref.time = recommented_time;
// 			ref.show = true;
// 			return ref;
// 		} else {
// 			return ref;
// 		}
// 	} else {
// 		return ref;
// 	}
// };

// export const filter_unused = (temp, data) => {
// 	var t1 = temp.filter(function (element) {
// 		return (
// 			element.power_consumption.heater_on_time <= data.time &&
// 			element.power_consumption.heater_on_time >= data.time + 604800 &&
// 			element.water_consumption.water_duration == null
// 		);
// 	});
// 	// var t1=temp.filter(element =>element.power_consumption.heater_on_time <= data.time && element.power_consumption.heater_on_time >= data.time +604800 && element.water_consumption.water_duration == null )

// 	var len = t1.length;
// 	return len;
// };

// const maxval = () => {
// 	return flow_rate.reduce((max, val, ind) => (max > val ? { max, ind } : { val, ind }));
// };

// export const flow_degree = async (value) => {
// 	if (value) {
// 		var max = maxval();
// 		var t = flow_rate?.findIndex(function (el) {
// 			return value <= el;
// 		});
// 		var f = t >= 0 ? t : max.ind;
// 		return f;
// 	}
// };

// export const geyzerupdates = async (data) => {
// 	var temp = await getAsyncStorage("geyzerupdates");
// 	temp = temp ? temp : {};
// 	if (temp && temp[data.serial_no]) {
// 		temp[data.serial_no] = data.data.relay_start_time + data.data.duration;
// 		await setAsyncStorage(["geyzerupdates"], [temp], "geyzerupdates " + Js);
// 	} else {
// 		temp[data.serial_no] = data.data.relay_start_time + data.data.duration;
// 		await setAsyncStorage(["geyzerupdates"], [temp], "geyzerupdates " + Js);
// 	}
// };

// // export const synced_changes_update = async (token) => {
// // 	var geyzertemp = await Geyser_data_availability(token);
// // 	if (geyzertemp) {
// // 		for (let obj in geyzertemp) {
// // 			if (geyzertemp[obj]) {
// // 				geyzertemp[obj].map(function (element) {
// // 					return (element.synced = true);
// // 				});
// // 			}
// // 		}
// // 		saveConsole("final synced gerzertemp message", geyzertemp);
// // 		setGeysertemp(geyzertemp);
// // 		token == ""
// // 			? await setAsyncStorage(["GuestGeyzerData"], [geyzertemp], "synced_changes_update " + Js)
// // 			: await setAsyncStorage(["Geyzerdata"], [geyzertemp], "synced_changes_update", Js);
// // 	}
// // };
