// import { saveConsole } from "../applicationLog/console";
// import Globalstrings from "../Localisation/Localisation";
// import DialogService from "../Component_Layer/DialogBox/popUpClass";
// import { sendMessage } from "../Pairing_Communication_Module/messageSender/messageSender";

import {
	getAllDeviceList,
	getDeviceTimeZone,
	getlastSchedule_Synced,
	setlastSchedule_Synced,
} from "../../../commonService/commonPojo/common_pojo";
import moment from "moment";
import {
	getDateInTimezone,
	getHoursInTimezone,
	getMinutesInTimezone,
} from "../utils/schedulerUtils";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
	PRODUCT_TYPE,
} from "../../../commonService/commonConfiguration/commonConstants";
import { getAsyncStorage, storage } from "../../../commonService/storage";
import { saveConsole } from "../../../commonService/applicationLog";
import { appEventEmitter, queryAlaram } from "../../../commonService";
import { sendSocketIOMessage } from "../../../commonService/messageTransfer/sendSocketIOMessage";

export const get_existing_all_index = async (data) => {
	var exist = [];
	data.forEach((element) => {
		exist.push(element.index);
	});
	return exist;
};

export const get_existing_all_enable_index = async (data) => {
	var exist = [];
	data.forEach((element) => {
		if (element.enable_disable === 1) {
			exist.push(element.index);
		}
	});
	return exist;
};

export const get_new_index = (data, max_support) => {
	const existSet = new Set(data);
	let new_index;
	if (data.length <= max_support) {
		do {
			new_index = Math.floor(Math.random() * max_support);
		} while (existSet.has(new_index));

		return new_index;
	} else {
		//return to show
		// DialogService.show({
		// 	model: 3,
		// 	title: Globalstrings.maximumscheduleexceeds,
		// 	desc: Globalstrings.maximumexceedsdeleteexistingschedule,
		// 	but2Text: "OK",
		// });
	}
};
export const enddate = async (week_days, selected, repeat, heatingDuration) => {
	if (!repeat) {
		const timeZone = getDeviceTimeZone();
		// let date = new Date();
		// if (PRODUCT_TYPE == "5") {
		// 	const ZoneDate = getDateIn_Timezone(date, timeZone?.timezone);
		// 	date = ZoneDate.originalDate;
		// }
		const selectedDate = new Date(selected);
		const today = new Date();
		const currentDay = selectedDate.getDay();
		const selectedHour =
			PRODUCT_TYPE == "5"
				? getHoursInTimezone(selectedDate, timeZone?.timezone || "Asia/Kolkata")
				: selectedDate.getHours();
		const selectedMinute =
			PRODUCT_TYPE == "5"
				? getMinutesInTimezone(selectedDate, timeZone?.timezone || "Asia/Kolkata")
				: selectedDate.getMinutes();
		const currentHour =
			PRODUCT_TYPE == "5"
				? getHoursInTimezone(today, timeZone?.timezone || "Asia/Kolkata")
				: today.getHours();
		const currentMinute =
			PRODUCT_TYPE == "5"
				? getMinutesInTimezone(today, timeZone?.timezone || "Asia/Kolkata")
				: today.getMinutes();

		let daysToAdd = 0;

		let min = { 0: 7 };

		let max = true;
		// let before_day;

		for (let i = 0; i < week_days.length; i++) {
			if (week_days[i] == currentDay) {
				if (
					selectedHour < currentHour ||
					(selectedHour === currentHour && selectedMinute < currentMinute)
				) {
					max = false;
					min[0] = week_days[i];
				}
			} else if (week_days[i] < currentDay) {
				let diff = currentDay - week_days[i];

				let currentMinVal = Object.values(min)[0];
				if (diff < currentMinVal) {
					max = false;
					let oldKey = Object.keys(min)[0];
					// if (week_days[i] == currentDay) {
					// 	before_day = Object.values(min)[0];
					// }
					delete min[oldKey];
					min[diff] = week_days[i];
				}
			}
		}

		let nextDay;

		if (max == true) {
			nextDay = Math.max(...week_days);
		} else {
			nextDay = Object.values(min)[0];
		}

		if (nextDay === currentDay) {
			if (
				selectedHour < currentHour ||
				(selectedHour === currentHour && selectedMinute < currentMinute)
			) {
				nextDay = undefined;
			}
		} else {
			//if the current day is equal to the next day but greater than in time , we set the end date as before

			nextDay = nextDay;
		}
		//current time is less than start time and end time is greater than current time
		const endTime = new Date(selectedDate.getTime() + heatingDuration * 60 * 1000);

		if (nextDay === undefined) {
			// If nextday is sameday but earlier in minutes
			const Hours =
				PRODUCT_TYPE == "5"
					? getHoursInTimezone(endTime, timeZone.timezone || "Asia/Kolkata")
					: endTime.getHours();
			const Minutes =
				PRODUCT_TYPE == "5"
					? getMinutesInTimezone(endTime, timeZone.timezone || "Asia/Kolkata")
					: endTime.getMinutes();
			if (Hours < currentHour || (Hours === currentHour && Minutes < currentMinute)) {
				daysToAdd = 7;
			} else {
				daysToAdd = 0;
			}
		} else if (nextDay === currentDay) {
			// If nextday is sameday but ahead in minutes

			daysToAdd = 0;
		} else {
			daysToAdd = nextDay > currentDay ? nextDay - currentDay : nextDay + 7 - currentDay;
		}

		const resultDate = new Date(selectedDate);
		resultDate.setDate(resultDate.getDate() + daysToAdd);

		//   const inputDate = resultDate.toString();
		// const inputDate = new Date(resultDate);
		// const formattedDate = moment(inputDate).utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]");
		// ", resultDate);
		// //   const parsedDate = dayjs(resultDate);
		// ", parsedDate);
		//   const formattedDate = inputDate.utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]");
		//console.error(resultDate, "resultDate===============>");
		return resultDate;
	} else {
		return selected;
	}
};

// export const endDateZone = async (week_days, selected, repeat, heatingDuration) => {
// 	const timeZone = getDeviceTimeZone().timezone || null;
// 	if (repeat) return moment.tz(selected, timeZone).toDate();

// 	const start = moment.tz(selected, timeZone);
// 	const end = start.clone().add(heatingDuration, "minutes");

// 	if (week_days?.length) {
// 		const nextDay = week_days.find((d) => d >= start.day()) ?? week_days[0] + 7;
// 		end.add(nextDay - start.day(), "days");
// 	}

// 	return end.utc().toDate(); // store safely
// };

export const adjustDate = (hours, minutes, ampm) => {
	let Zonedate = new Date();
	if (PRODUCT_TYPE == "5") {
		const timeZone = getDeviceTimeZone()?.timezone;
		const m = moment.tz(Zonedate, timeZone || "Asia/Kolkata");

		m.hour(ampm === "PM" ? (hours === 12 ? 12 : hours + 12) : hours === 12 ? 0 : hours);

		m.minute(minutes).second(0).millisecond(0);

		Zonedate = m.toDate(); // ✅ correct zoned Date
		//console.error(Zonedate, "Zonedate=========>");
		return Zonedate;
	}

	const date = Zonedate;
	date.setHours(ampm === "PM" ? (hours === 12 ? 12 : hours + 12) : hours === 12 ? 0 : hours);
	date.setMinutes(minutes);
	return date;
};

export const settime = (currentDate) => {
	saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[12] + "28", `Data: ${currentDate}`);
	let date = new Date();
	const timeZone = getDeviceTimeZone();
	var tmin =
		PRODUCT_TYPE == "5"
			? getHoursInTimezone(currentDate, timeZone?.timezone || "Asia/Kolkata") * 60 +
				getMinutesInTimezone(currentDate, timeZone?.timezone || "Asia/Kolkata")
			: new Date(currentDate).getHours() * 60 + new Date(currentDate).getMinutes();
	const HoursValue =
		PRODUCT_TYPE == "5"
			? getHoursInTimezone(date, timeZone?.timezone || "Asia/Kolkata")
			: date.getHours();
	var tminnow = HoursValue * 60 + date.getMinutes();
	if (tmin > tminnow) {
		saveConsole(LOG_TYPE[0], CONSOLE_MODE[6], MODULE_NUMBER[12] + "29", `Data: ${currentDate}`);
		// saveConsole("this day ", currentDate);
		return currentDate;
	} else {
		var today = date;
		var tomorrow = new Date(today);
		tomorrow.setDate(tomorrow.getDate() + 1);
		tomorrow = tomorrow.getDate();
		currentDate.setDate(tomorrow);
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "30",
			`Data: ${
				tomorrow + " " + currentDate + " " + currentDate.getDate() + " " + currentDate.getTime()
			}`,
		);
		// saveConsole(
		//   "tomorow",
		//   tomorrow + " " + currentDate + " " + currentDate.getDate() + " " + currentDate.getTime()
		// );
		return currentDate;
	}
};

export const calculateEndTimeFromDuration = (
	startHour,
	startMinute,
	startMeridiem,
	durationHours,
	durationMinutes,
) => {
	// Normalize meridiem
	startMeridiem = startMeridiem.toUpperCase();

	// Convert start time to 24-hour format
	let hour24 = startHour;
	if (startMeridiem === "PM" && startHour !== 12) {
		hour24 += 12;
	}
	if (startMeridiem === "AM" && startHour === 12) {
		hour24 = 0;
	}
	let date = new Date();
	if (PRODUCT_TYPE == "5") {
		const timeZone = getDeviceTimeZone();
		const ZoneDate = getDateInTimezone(date, timeZone?.timezone || "Asia/Kolkata");
		date = ZoneDate.originalDate;
	}

	// Create a date and add the duration
	const startDate = date;
	startDate.setHours(hour24, startMinute, 0);
	startDate.setMinutes(startDate.getMinutes() + durationHours * 60 + durationMinutes);

	// Get final time in 12-hour format
	let endHour = startDate.getHours();
	let endMinute = startDate.getMinutes();
	let endMeridiem = "AM";

	if (endHour >= 12) {
		endMeridiem = "PM";
	}
	if (endHour > 12) {
		endHour -= 12;
	}
	if (endHour === 0) {
		endHour = 12;
	}

	return {
		endHour,
		endMinute,
		endMeridiem,
	};
};

export const scheduleEndTime_Func = (selectedtime, heatingduration) => {
	const date = new Date(selectedtime);

	const timezone =
		PRODUCT_TYPE === "5" ? getDeviceTimeZone()?.timezone || "Asia/Kolkata" : null;

	const hour24 = PRODUCT_TYPE === "5" ? getHoursInTimezone(date, timezone) : date.getHours();

	const minute =
		PRODUCT_TYPE === "5" ? getMinutesInTimezone(date, timezone) : date.getMinutes();

	let displayHour;
	let meridiem;

	if (hour24 === 0) {
		displayHour = 12;
		meridiem = "AM";
	} else if (hour24 === 12) {
		displayHour = 12;
		meridiem = "PM";
	} else if (hour24 > 12) {
		displayHour = hour24 - 12;
		meridiem = "PM";
	} else {
		displayHour = hour24;
		meridiem = "AM";
	}

	return calculateEndTimeFromDuration(
		displayHour,
		minute,
		meridiem,
		Math.floor(heatingduration / 60),
		heatingduration % 60,
	);
};

export const isScheduleRunningNow = async (serial_no) => {
	const key = "ScheduleConfig";
	const scheduleConfig = (await storage.getItem(key)) || {};
	const deviceSchedules = scheduleConfig[serial_no];
	if (!deviceSchedules || deviceSchedules.length === 0) return false;
	let date = new Date();
	if (PRODUCT_TYPE == "5") {
		const timeZone = getDeviceTimeZone();
		const ZoneDate = getDateInTimezone(date, timeZone?.timezone || "Asia/Kolkata");
		date = ZoneDate.originalDate;
	}
	const now = date;
	return deviceSchedules.some((schedule) => {
		if (!schedule.toggle || !schedule.selectedtime) return false;
		const start = new Date(schedule.selectedtime);
		const end = new Date(start.getTime() + schedule.heatingduration * 60 * 1000);
		start.setSeconds(0, 0);
		end.setSeconds(0, 0);

		const isRunning = now >= start && now <= end;
		return isRunning;
	});
};

export const isSpecificScheduleRunning = (item) => {
	const ZONE =
		PRODUCT_TYPE === "5" ? getDeviceTimeZone().timezone || "Asia/Kolkata" : moment.tz.guess();

	// Current time in target zone
	const now = moment.tz(ZONE).seconds(0).milliseconds(0);

	// Schedule start in same zone
	const start = moment.tz(item.selectedtime, ZONE).seconds(0).milliseconds(0);

	// Schedule end = start + duration
	const end = start.clone().add(item.heatingduration, "minutes");

	return now.isBetween(start, end, null, "[]"); // inclusive
};

export const isAnyScheduleEnabled = async (serial_no) => {
	if (!serial_no) return false;
	let scheduleData = await storage.getItem("ScheduleConfig");
	if (!scheduleData || !scheduleData[serial_no] || !scheduleData[serial_no].length)
		return false;
	return scheduleData[serial_no].some((element) => element.enable_disable == 1);
};

export const disableAllSchedules = async (serial_no) => {
	try {
		let scheduleData = await storage.getItem("ScheduleConfig");
		if (!scheduleData) scheduleData = {};

		let schedules = scheduleData[serial_no] || [];

		let updated = schedules.map((s) => ({
			...s,
			toggle: false,
			enable_disable: 0,
		}));

		scheduleData[serial_no] = updated;
		await storage.setItem("ScheduleConfig", scheduleData);

		let data = [
			{
				setorquery: 1,
				schedule: updated,
			},
		];

		let { frame } = await body(data, 1);
		return frame;
		// sendMessage(frame, serial_no);
	} catch (err) {}
};

export const disableCurrentRunningSchedule = async (serial_no, userId) => {
	try {
		let scheduleData = await storage.getItem("ScheduleConfig");
		if (!scheduleData) scheduleData = {};

		let schedules = scheduleData[serial_no] || [];
		if (!schedules.length) {
			return;
		}
		let date = new Date();
		if (PRODUCT_TYPE == "5") {
			const timeZone = getDeviceTimeZone();
			const ZoneDate = getDateInTimezone(date, timeZone?.timezone || "Asia/Kolkata");
			date = ZoneDate.originalDate;
		}
		const now = date;

		const runningSchedule = schedules.find((schedule) => {
			if (!schedule.enable_disable || !schedule.selectedtime) return false;

			const start = new Date(schedule.selectedtime);
			const end = new Date(start.getTime() + schedule.heatingduration * 60 * 1000);
			start.setSeconds(0, 0);
			end.setSeconds(0, 0);

			return now >= start && now <= end;
		});

		if (!runningSchedule) {
			return;
		}

		const updated = schedules.map((s) =>
			s.index === runningSchedule.index ? { ...s, enable_disable: 0, toggle: false } : s,
		);

		scheduleData[serial_no] = updated;
		await storage.setItem("ScheduleConfig", scheduleData);

		let data = [
			{
				setorquery: 1,
				schedule: updated,
			},
		];

		let { frame } = await body(data, 1);
		// sendMessage(frame, serial_no);
		return frame;
	} catch (err) {}
};

export const Schedule_update_from_device = async (data) => {
	const alldevices = await getAllDeviceList();
	var selectedDevice = alldevices?.findIndex(function (element) {
		return element.serial_no === data.serial_no;
	});
	saveConsole(
		LOG_TYPE[0],
		CONSOLE_MODE[6],
		MODULE_NUMBER[12] + "47",
		`SCHEDULES RECEIVED FROM DEVICE: ${JSON.stringify(data)}`,
	);
	if (data.setorquery === 0) {
		let lastSynced = getlastSchedule_Synced();
		lastSynced
			? (await storage.setItem("Scheduler_last_synced", lastSynced), setlastSchedule_Synced({}))
			: null;
		data.schedule = data.schedule.filter(function (element) {
			return (element.hh > 0 || element.mm > 0) && element.enable_disable == 1;
		});
		var scheduleTemp = await storage.getItem("ScheduleConfig");
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "48",
			`LOCAL STORAGE SCHEDULES ${JSON.stringify(scheduleTemp)}`,
		);
		scheduleTemp = scheduleTemp ? scheduleTemp : {};
		var scheduledata =
			scheduleTemp[data.serial_no]?.length > 0 ? scheduleTemp[data.serial_no] : data.schedule;

		scheduledata = scheduledata.filter(function (element) {
			return element.appid === alldevices[selectedDevice].app_id;
		});

		data.schedule.forEach(function (element) {
			if (element.appid !== alldevices[selectedDevice].app_id) {
				scheduledata.push(element);
			}
		});
		scheduleTemp[data.serial_no] = scheduledata;
		saveConsole(
			LOG_TYPE[1],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "49",
			`BEFORE SAVING THE SCHEDULES TO THE LOCAL STORAGE: ${JSON.stringify(scheduleTemp)}`,
		);
		await storage.setItem("ScheduleConfig", scheduleTemp);
		appEventEmitter.emit("device_schedule_updated", { updated: true });
	}
};

export const last_schedule_updated_check = async (data) => {
	if (data?.last_sched_updt_time) {
		let get_last_synced = await storage.getItem("Scheduler_last_synced");
		get_last_synced = get_last_synced ? get_last_synced : {};
		saveConsole(
			"INFO",
			"RETRIEVE THE LAST TIMESTAMP",
			`LOCAL STORAGE : ${JSON.stringify(get_last_synced)}`,
			`DEVICE TIMESTAMP : ${JSON.stringify(data)}`,
		);
		if (get_last_synced && get_last_synced[data.serial_no]) {
			get_last_synced[data.serial_no] != data.last_sched_updt_time
				? (queryschedule(data),
					(get_last_synced[data.serial_no] = data.last_sched_updt_time),
					setlastSchedule_Synced(get_last_synced),
					storage.setItem("Scheduler_last_synced", get_last_synced))
				: saveConsole("INFO", "BOTH TIMESTAMPS ARE SAME");
		} else {
			saveConsole("INFO", "NO PREVIOUS SCHEDULE TIMESTAMP FOUND", get_last_synced, "");
			queryschedule(data);
			get_last_synced[data.serial_no] = data.last_sched_updt_time;
			setlastSchedule_Synced(get_last_synced);
			storage.setItem("Scheduler_last_synced", get_last_synced);
		}
	}
};

const queryschedule = async (datas) => {
	const encode_info = await queryAlaram();
	sendSocketIOMessage(
		encode_info.frame,
		datas.serial_no,
		undefined,
		undefined,
		undefined,
		"19",
		encode_info.trancact,
		encode_info.data,
	);
};

export const hasScheduleConflict = (
	enabledSchedules,
	weekdays,
	selectedDate,
	relayId,
	hourss,
	minutess,
	repeat,
) => {
	const selectedHour = selectedDate.getHours();
	const selectedMinute = selectedDate.getMinutes();

	return enabledSchedules.some((schedule) => {
		const storedDate = new Date(schedule.selectedtime);
		const storedHour = storedDate.getHours();
		const storedMinute = storedDate.getMinutes();

		const sameStartTime = storedHour === selectedHour && storedMinute === selectedMinute;

		const storedDurationHours = Math.floor(schedule.heatingduration / 60);
		const storedDurationMinutes = schedule.heatingduration % 60;
		const sameDuration = storedDurationHours === hourss && storedDurationMinutes === minutess;

		const sameWeekDays =
			Array.isArray(schedule.weekdays) &&
			Array.isArray(weekdays) &&
			schedule.weekdays.length === weekdays.length &&
			[...schedule.weekdays].sort().every((v, i) => v === [...weekdays].sort()[i]);

		const sameRelay = schedule.relay_id == relayId;
		const sameRepeat = schedule.repeat === repeat;

		return sameStartTime && sameDuration && sameWeekDays && sameRelay && sameRepeat;
	});
};
