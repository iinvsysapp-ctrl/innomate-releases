// import { PRODUCT_TYPE } from "../../constants";
// import { saveConsole, getGeyserSocketTemp, getGeyserWaterTemp } from "@packages/shared";
// // import {
// //   CONSOLE_MODE,
// //   LOG_TYPE,
// //   MODULE_NUMBER,
// // } from "../commonConfiguration/commonConstants";
// import { getAsyncStorage } from "../commonFunctions/common_appStateHandler";
// import { Geyser_data_availability, locale_date } from "./Analytics_Helper";

// const SocketSession = async (epoch, id, token) => {
// 	var geyzerSocketTemp = await getGeyserSocketTemp();
// 	if (geyzerSocketTemp == null) {
// 		geyzerSocketTemp = await Geyser_data_availability(0);
// 	}

// 	var all_SocketSessions = [];
// 	if (geyzerSocketTemp && geyzerSocketTemp[id]) {
// 		all_SocketSessions = geyzerSocketTemp[id];
// 	}
// 	let response = await analytical_calculation_Weekly([...all_SocketSessions], [], epoch);
// 	return response;
// };

// const SocketAndWaterSession = async (epoch, id, token) => {
// 	var geyzerSocketTemp = await getGeyserSocketTemp();
// 	var geyzerWaterTemp = await getGeyserWaterTemp();
// 	if (geyzerSocketTemp == null) {
// 		geyzerSocketTemp = await Geyser_data_availability(0);
// 	}
// 	if (geyzerWaterTemp == null) {
// 		geyzerWaterTemp = await Geyser_data_availability(1);
// 	}
// 	var all_SocketSessions = [];
// 	var all_WaterSessions = [];
// 	if (geyzerSocketTemp && geyzerSocketTemp[id]) {
// 		all_SocketSessions = geyzerSocketTemp[id];
// 	}
// 	if (geyzerWaterTemp && geyzerWaterTemp[id]) {
// 		all_WaterSessions = geyzerWaterTemp[id];
// 	}
// 	let response = await analytical_calculation_Weekly(
// 		[...all_SocketSessions],
// 		[...all_WaterSessions],
// 		epoch,
// 	);

// 	return response;
// };

// export const weekly_Api_local = async (epoch, id, token) => {
// 	let returnValue;
// 	if (PRODUCT_TYPE == "1") {
// 		returnValue = await SocketAndWaterSession(epoch, id, token);
// 	} else {
// 		returnValue = await SocketSession(epoch, id, token);
// 	}
// 	return returnValue;
// };

// const Jsoncreation = async (
// 	electricty_consumption_weekly,
// 	electricity_duration_weekly,
// 	active_duration_weekly, //new add
// 	water_consumption_weekly,
// 	water_duration_weekly,
// 	date_month_weekly,
// 	months,
// ) => {
// 	let data1;
// 	function createJson(arr, date_month_weekly, months) {
// 		var a2 = [];
// 		for (i = 0; i < 4; i++) {
// 			var a1 = {
// 				date: date_month_weekly[i],
// 				value: arr[i],
// 				lable:
// 					date_month_weekly[i][date_month_weekly[i].length - 1] +
// 					" " +
// 					months[i][date_month_weekly[i].length - 1] +
// 					" - " +
// 					date_month_weekly[i][0] +
// 					" " +
// 					months[i][0],
// 			};

// 			a2.push(a1);
// 		}
// 		return a2;
// 	}
// 	if (PRODUCT_TYPE == "1") {
// 		data1 = {
// 			electricity_consumption: createJson(
// 				electricty_consumption_weekly,
// 				date_month_weekly,
// 				months,
// 			),
// 			water_consumption: createJson(water_consumption_weekly, date_month_weekly, months),
// 			electricity_duration: createJson(electricity_duration_weekly, date_month_weekly, months),
// 			water_duration: createJson(water_duration_weekly, date_month_weekly, months),
// 			active_duration: createJson(active_duration_weekly, date_month_weekly, months), //new add
// 		};
// 	} else {
// 		data1 = {
// 			electricity_consumption: createJson(
// 				electricty_consumption_weekly,
// 				date_month_weekly,
// 				months,
// 			),
// 			electricity_duration: createJson(electricity_duration_weekly, date_month_weekly, months),
// 			active_duration: createJson(active_duration_weekly, date_month_weekly, months), // new add
// 		};
// 	}
// 	return data1;
// };

// export const analytical_calculation_Weekly = async (socketData, WaterData, epoch) => {
// 	// analytics calculation code reduce and optimize the process
// 	var socketDataLenght = socketData.length;
// 	var WaterDataLenght = WaterData.length;
// 	var SocketDatas = {};
// 	var WaterDatas = {};
// 	var epoch1 = epoch;
// 	var electricity_consumption = [];
// 	var water_consumption = [];
// 	var electricity_duration = [];
// 	var water_duration = [];
// 	var active_duration = []; // new add
// 	var epoch = [];
// 	var date_month = [];
// 	var electricty_consumption_weekly = [];
// 	var water_consumption_weekly = [];
// 	var electricity_duration_weekly = [];
// 	var water_duration_weekly = [];
// 	var active_duration_weekly = []; // new add
// 	var date_month_weekly = [];
// 	var months = [];
// 	var month = [];
// 	var date = new Date(epoch1 * 1000);
// 	var end = date.getDay() + 1;
// 	var start = 0;
// 	// if(socketDataLenght > 0){
// 	socketData.map(function (element) {
// 		return (element.date = locale_date(element.skt_on_time));
// 	});
// 	socketData.reduce(reducer, 0);
// 	function reducer(r, o) {
// 		var date = o.date;
// 		if (!SocketDatas[date]) {
// 			SocketDatas[date] = Object.assign({}, o);
// 		} else {
// 			SocketDatas[date].energy_used += o.energy_used;
// 			SocketDatas[date].skt_on_off_dur += o.skt_on_off_dur;
// 			SocketDatas[date].active_duration =
// 				(SocketDatas[date].active_duration || 0) + (o.active_duration || 0); //new add
// 		}
// 	}
// 	// }
// 	// if(WaterDataLenght > 0){
// 	WaterData.map(function (element) {
// 		return (element.date = locale_date(element.tap_open_time));
// 	});
// 	WaterData.reduce(reducer1, 0);
// 	function reducer1(r, o) {
// 		var date = o.date;
// 		if (!WaterDatas[date]) {
// 			WaterDatas[date] = Object.assign({}, o);
// 		} else {
// 			WaterDatas[date].water_used += o.water_used;
// 			WaterDatas[date].tap_on_off_dur += o.tap_on_off_dur;
// 		}
// 	}
// 	// }
// 	for (var i = 28; i > 0; i--) {
// 		var d = new Date(epoch1 * 1000);
// 		var a = String(d.getDate()).padStart(2, "0");
// 		var b = String(d.getMonth() + 1).padStart(2, "0");
// 		var c = d.getFullYear();
// 		var date1 = new Date(c, b - 1, a);
// 		var mon = [
// 			"Jan",
// 			"Feb",
// 			"Mar",
// 			"Apr",
// 			"May",
// 			"Jun",
// 			"Jul",
// 			"Aug",
// 			"Sep",
// 			"Oct",
// 			"Nov",
// 			"Dec",
// 		];
// 		var month_array = mon[date1.getMonth()];
// 		var date = b + "/" + a + "/" + c;
// 		// if(socketDataLenght > 0){
// 		if (!SocketDatas[date]) {
// 			electricity_consumption.push(0);
// 			electricity_duration.push(0);
// 			active_duration.push(0); //new add
// 			date_month.push(a);
// 			month.push(month_array);
// 			epoch.push(epoch1);
// 		} else {
// 			electricity_consumption.push(SocketDatas[date].energy_used / 1000);
// 			electricity_duration.push(SocketDatas[date].skt_on_off_dur);
// 			active_duration.push(SocketDatas[date].active_duration); //new add

// 			date_month.push(a);
// 			month.push(month_array);
// 		}
// 		// }
// 		// if(WaterDataLenght > 0){
// 		if (!WaterDatas[date]) {
// 			water_consumption.push(0);
// 			water_duration.push(0);
// 		} else {
// 			water_consumption.push(WaterDatas[date].water_used / 1000);
// 			water_duration.push(WaterDatas[date].tap_on_off_dur);
// 		}
// 		// }
// 		epoch1 -= 86400;
// 	}
// 	function getRangeSum(arr, from, to) {
// 		return arr.slice(from, to);
// 	}
// 	for (i = 0; i < 4; i++) {
// 		date_month_weekly.push(getRangeSum(date_month, start, end));
// 		months.push(getRangeSum(month, start, end));
// 		// if(socketDataLenght > 0){
// 		electricty_consumption_weekly.push(getRangeSum(electricity_consumption, start, end));
// 		electricity_duration_weekly.push(getRangeSum(electricity_duration, start, end));
// 		active_duration_weekly.push(getRangeSum(active_duration, start, end));

// 		// }
// 		// if(WaterDataLenght > 0){
// 		water_consumption_weekly.push(getRangeSum(water_consumption, start, end));
// 		water_duration_weekly.push(getRangeSum(water_duration, start, end));
// 		// }
// 		start = end;
// 		end += 7;
// 	}
// 	let data1 = await Jsoncreation(
// 		electricty_consumption_weekly,
// 		electricity_duration_weekly,
// 		active_duration_weekly, // new add

// 		water_consumption_weekly,
// 		water_duration_weekly,
// 		date_month_weekly,
// 		months,
// 	);
// 	saveConsole("Final weekly durations", {
// 		active_duration_weekly,
// 		electricity_duration_weekly,
// 		water_duration_weekly,
// 	});

// 	return data1;
// };

// // Energy used and wasted un-used code

// export const energy_saved_wasted_calculation = async (serial_no) => {
// 	var geyzertemp = await getAsyncStorage("Geyzerdata");
// 	geyzertemp = geyzertemp ? geyzertemp : {};
// 	if (geyzertemp && geyzertemp[serial_no]) {
// 		var calculated = calculate_energy(geyzertemp[serial_no]);
// 		return calculated;
// 	} else {
// 		var energy = {
// 			saved_today: 0,
// 			wasted_today: 0,
// 		};
// 		return energy;
// 	}
// };

// const calculate_energy = (data) => {
// 	const now = new Date().getTime();
// 	var startOfDay = now - (now % 86400000);
// 	var start_time = Math.round(startOfDay / 1000);
// 	var filterd = data.filter(function (element) {
// 		return element.power_consumption.heater_on_time > start_time;
// 	});
// 	var ref = [];
// 	var tref = [];
// 	filterd.forEach(function (el) {
// 		ref.push(el.energy_wasted);
// 		tref.push(el.energy_saved);
// 	});
// 	var saved = tref.reduce((a, b) => a + b, 0);
// 	var wasted = ref.reduce((a, b) => a + b, 0);
// 	var energy = {
// 		saved_today: saved,
// 		wasted_today: wasted,
// 	};
// 	return energy;
// };
