// import React, { useState, useEffect } from "react";
// import EventEmitter from "react-native-eventemitter";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import { saveConsole } from "@packages/shared";
// import {
// 	getAsyncStorage,
// 	setAsyncStorage,
// } from "../Application_Configuration_Modules/commonFunctions/common_appStateHandler";

// var infoLog = "[info] ";
// var errorLog = "[err ] ";
// var warningLog = "[warn] ";
// var Js = "Recommendation.js";

// const Recommendation = () => {
// 	const [relay, setRealy] = useState(true);
// 	const [maxima, setMaxima] = useState(0);
// 	const current_time = Math.round(new Date() / 1000);

// 	useEffect(() => {
// 		EventEmitter.on("periodicTemperature", periodicTemp_func);
// 		EventEmitter.on("notificationMsg", notify_func);
// 		EventEmitter.on("geyserSession", geyzersession_func);
// 		EventEmitter.on("usageSession", usage_sess_func);

// 		return () => {
// 			EventEmitter.off("notificationMsg", notify_func);
// 			EventEmitter.off("periodicTemperature", periodicTemp_func);
// 			EventEmitter.off("geyserSession", geyzersession_func);
// 			EventEmitter.off("usageSession", usage_sess_func);
// 		};
// 	}, []);

// 	const notify_func = async (data) => {
// 		if (data.hot_water_ready == 1) {
// 			var temp = { toff: current_time };
// 			await setAsyncStorage(["Thermo"], [temp], "notify_func " + Js);
// 		}
// 	};

// 	const periodicTemp_func = async (data) => {
// 		setMaxima(data);

// 		//    var temp = await AsyncStorage.getItem('Maxtemp')
// 		//     var temp1 = temp ? JSON.parse(temp) : {temperature:0}
// 		//         if (!temp1 || !temp1.temperature ||  data.temp > temp1.temperature ){
// 		//             var t = {
// 		//                 temperature:data.temp
// 		//             }
// 		//             await AsyncStorage.setItem('Maxtemp',JSON.stringify(t))
// 		//         }
// 	};

// 	const geyzersession_func = async (data) => {
// 		saveConsole(infoLog, "test of gezser seesion from my component", data);
// 		var temp = data;
// 		var off = temp.data.geezer_on_time + temp.data.heating_duration;
// 		var get = {
// 			session_of_time: off,
// 		};
// 		await setAsyncStorage(["geezerupdates"], [get], "geyzersession_func " + Js);
// 		var temper = await getAsyncStorage("Maxtemp");
// 		var temp1 = temper ? temper : { temperature: 0 };
// 		if (!temp1 || !temp1.temperature || maxima > temp1.temperature) {
// 			var t = {
// 				temperature: maxima,
// 			};
// 			await setAsyncStorage(["Maxtemp"], [t], "geyzersession_func " + Js);
// 		}
// 		var max = await getAsyncStorage("Maxtemp");
// 		var maxtemp = max ? max : { temperature: 0 };
// 		var maximumtemp = maxtemp.temperature;
// 		var ontime = temp.data.geezer_on_time;
// 		var Tofftime = temp.data.geezer_on_time + temp.data.heating_duration;
// 		saveConsole(infoLog, { Tofftime }, "tofftime");
// 		var time_diff = (Tofftime - ontime) / 60;
// 		saveConsole(infoLog, { maximumtemp }, "maximumtemp");
// 		var temp = maximumtemp / time_diff.toFixed(2);
// 		var temp_incresed = temp.toFixed(2);
// 		saveConsole(infoLog, "temp increse rate", temp_incresed);
// 		increase(temp_incresed);
// 	};

// 	const usage_sess_func = async (data) => {
// 		saveConsole(infoLog, "usageSession from mycomponent", data);
// 		var temp = data;
// 		var usage = await getAsyncStorage("Usageupdates");
// 		var updates = usage ? usage : {};
// 		saveConsole(infoLog, "hello world", updates);
// 		if (relay == false) {
// 			saveConsole(infoLog, "after condition chek to ", "enter in storing");
// 			if (!updates || !updates.first_tapoff_time) {
// 				saveConsole(infoLog, "at initial", "tap off entered");
// 				var tapofftime1st = temp.data.tap_open_time + temp.data.usg_duration;
// 				var t1 = {
// 					first_tapoff_time: tapofftime1st,
// 					first_tapoff_temp: temp.data.tap_off_temperature,
// 					sess_on_time: temp.data.geezer_on_time,
// 					tap_open_time1: temp.data.tap_open_time,
// 				};
// 				await setAsyncStorage(["Usageupdates"], [t1], "usage_sess_func " + Js);
// 				var tapoff = {
// 					last_tap_off: temp.data.tap_off_temperature,
// 				};
// 				await setAsyncStorage(["last_tap_offtemp"], [tapoff], "usage_sess_func " + Js);
// 			} else {
// 				if (updates.sess_on_time == temp.data.geezer_on_time) {
// 					var tapofftime2nd = temp.data.tap_open_time + temp.data.usg_duration;
// 					var s = updates.first_tapoff_temp;
// 					var last_tap_off_temp = temp.data.tap_off_temperature;
// 					var tap_temp = s - last_tap_off_temp;
// 					var time_interval = (tapofftime2nd - updates.first_tapoff_time) / 60;
// 					var temp_decresed = tap_temp / time_interval;
// 					// var temp = temp_decresed
// 					saveConsole(infoLog, "naveen", temp_decresed.toFixed(2));
// 					var tapoff = {
// 						last_tap_off: temp.data.tap_off_temperature,
// 					};
// 					await setAsyncStorage(["last_tap_offtemp"], [tapoff], "usage_sess_func " + Js);
// 					decrease(temp_decresed.toFixed(2));
// 				} else {
// 					saveConsole(infoLog, "hi second time", " condition check");
// 					var tapofftime1st = temp.data.tap_open_time + temp.data.usg_duration;
// 					var t2 = {
// 						first_tapoff_time: tapofftime1st,
// 						first_tapoff_temp: temp.data.tap_off_temperature,
// 						sess_on_time: temp.data.geezer_on_time,
// 					};
// 					await setAsyncStorage(["Usageupdates"], [t2], "usage_sess_func " + Js);
// 					var tapoff = {
// 						last_tap_off: temp.data.tap_off_temperature,
// 					};
// 					await setAsyncStorage(["last_tap_offtemp"], [tapoff], "usage_sess_func " + Js);
// 				}
// 			}
// 		}
// 	};

// 	const decrease = async (temp_decresed) => {
// 		if (temp_decresed > 0) {
// 			try {
// 				var session = await getAsyncStorage("decrease_ratio");
// 				var temp = session ? session : { data: [] };
// 				saveConsole(infoLog, "from locale", temp);
// 				if (temp.data.length > 10) {
// 					temp.data.shift();
// 					var parsed_decrease = parseFloat(temp_decresed);
// 					temp.data.push(parsed_decrease);
// 					await setAsyncStorage(["decrease_ratio"], [temp], "decrease " + Js);
// 					var average1 = temp.data;
// 					var sum1 = average1.reduce((a, b) => a + b, 0);
// 					var len = avegrage1.length;
// 					var fix = sum1.toFixed(2);
// 					var final = fix / len;
// 					var num = final.toFixed(2);
// 					var t = {
// 						current: num,
// 					};
// 					await setAsyncStorage(["decrease_permin"], [t], "decrease " + Js);
// 				} else {
// 					var parsed = parseFloat(temp_decresed);
// 					temp.data.push(parsed);
// 					await setAsyncStorage(["decrease_ratio"], [temp], "decrease " + Js);
// 					var t = {
// 						current: temp_decresed,
// 					};
// 					await setAsyncStorage(["decrease_permin"], [t], "decrease " + Js);
// 				}
// 				saveConsole(infoLog, "changed", temp);
// 			} catch (e) {
// 				saveConsole(errorLog, e, "e");
// 			}
// 		}
// 	};

// 	const increase = async (temp_incresed) => {
// 		if (temp_incresed > 0) {
// 			try {
// 				saveConsole(infoLog, "enter", temp_incresed);
// 				var session = await getAsyncStorage("increase_rate");
// 				var temp = session ? session : { data: [] };
// 				saveConsole(infoLog, "from", temp);
// 				if (temp.data.length > 9) {
// 					temp.data.shift();
// 					saveConsole(infoLog, { temp_incresed }, "{temp_incresed}");
// 					var t1 = parseFloat(temp_incresed);
// 					temp.data.push(t1);
// 					await setAsyncStorage(["increase_rate"], [temp], "increase " + Js);
// 					var average1 = temp.data;
// 					var sum1 = average1.reduce((a, b) => a + b, 0);
// 					var len = average1.length;
// 					var fix = sum1.toFixed(2);
// 					var final = fix / len;
// 					var num = final.toFixed(2);
// 					saveConsole(infoLog, "after average", "after average");
// 					var t = {
// 						increase: num,
// 					};
// 					await setAsyncStorage(["increase_permin"], [t], "increase " + Js);
// 				} else {
// 					var t2 = parseFloat(temp_incresed);
// 					temp.data.push(t2);
// 					saveConsole(infoLog, "after puhs", temp);

// 					saveConsole(infoLog, "setting single", " values");
// 					await setAsyncStorage(["increase_rate"], [temp], "increase " + Js);
// 					var t = {
// 						increase: temp_incresed,
// 					};
// 					await setAsyncStorage(["increase_permin"], [t], "increase " + Js);
// 				}
// 			} catch (e) {
// 				saveConsole(errorLog, e, "e");
// 			}
// 		}
// 	};

// 	return null;
// };
// export default Recommendation;
