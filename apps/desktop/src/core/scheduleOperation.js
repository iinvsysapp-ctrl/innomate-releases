import toast from "react-hot-toast";
import moment from "moment";
import DialogService from "../components/PopUpComponent/popUpClass.js";
import { body } from "../helper/encodeDecode/encode/encode.js";
import { sendMessage } from "../helper/messageSender/messageSender.js";

export const get_existing_all_index = async (data) => {
	var exist = [];
	data.forEach((element) => {
		exist.push(element.index);
	});
	return exist;
};

export const get_existing_index = async (data) => {
	var exist = [];
	data.forEach((element) => {
		if (element.enable_disable == 1) {
			exist.push(element.index);
		}
	});
	return exist;
};
export const isAnyScheduleEnabled = async (serial_no) => {
	if (!serial_no) return false;
	let scheduleData = await localStorage.getItem("ScheduleConfig");
	if (!scheduleData || !scheduleData[serial_no] || !scheduleData[serial_no].length)
		return false;
	return scheduleData[serial_no].some((element) => element.enable_disable == 1);
};

export const disableAllSchedules = async (serial_no) => {
	try {
		let scheduleData = await localStorage.getItem("ScheduleConfig");
		if (!scheduleData) scheduleData = {};

		let schedules = scheduleData[serial_no] || [];

		let updated = schedules.map((s) => ({
			...s,
			toggle: false,
			enable_disable: 0,
		}));

		scheduleData[serial_no] = updated;
		await localStorage.setItem("ScheduleConfig", scheduleData);

		let data = [
			{
				setorquery: 1,
				schedule: updated,
			},
		];

		let { frame } = await body(data, 1);

		await sendMessage(frame, serial_no);
	} catch (err) {}
};

export const get_new_index = (data, max_support) => {
	toast.dismiss();
	var exist = data;
	var new_index = null;
	var n = 1;
	//doubt
	if (data.length <= max_support) {
		for (var i = 0; i < n; i++) {
			var t = Math.round(Math.random() * (max_support - 1));
			if (exist.includes(t)) {
				n = n + 1;
			} else {
				new_index = t;
				return new_index;
			}
		}
	} else {
		DialogService.show({
			model: 3,
			title: "Maximum Schedules Reached",
			desc:
				"You’ve reached the maximum number of allowed schedules. Please delete an existing schedule or edit one to proceed.",
			but2Text: "Ok",
			icon: "ALERT",
			but2Func: async () => {},
		});
	}
};

export const calculateEndTimeFromDuration = (
	startHour,
	startMinute,
	startMeridiem,
	durationHours,
	durationMinutes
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

	// Create a date and add the duration
	const startDate = new Date();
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
	let endtime = "";
	const currentTimeScroll = new Date(selectedtime);
	if (currentTimeScroll.getHours() > 12) {
		endtime = calculateEndTimeFromDuration(
			currentTimeScroll.getHours() - 12,
			currentTimeScroll.getMinutes(),
			"PM",
			Math.floor(heatingduration / 60),
			heatingduration % 60
		);
	} else if (currentTimeScroll.getHours() == 0) {
		endtime = calculateEndTimeFromDuration(
			12,
			currentTimeScroll.getMinutes(),
			"AM",
			Math.floor(heatingduration / 60),
			heatingduration % 60
		);
	} else if (currentTimeScroll.getHours() == 12) {
		endtime = calculateEndTimeFromDuration(
			12,
			currentTimeScroll.getMinutes(),
			"PM",
			Math.floor(heatingduration / 60),
			heatingduration % 60
		);
	} else {
		endtime = calculateEndTimeFromDuration(
			currentTimeScroll.getHours(),
			currentTimeScroll.getMinutes(),
			"AM",
			Math.floor(heatingduration / 60),
			heatingduration % 60
		);
	}
	return endtime;
};

export const end_Date = async (week_days, selected, repeat) => {
	//console.log(repeat, "........repeat", selected, new Date(selected));

	if (!repeat) {
		const selectedDate = new Date(selected);
		const today = new Date();
		const currentDay = selectedDate.getDay();
		const selectedHour = selectedDate.getHours();
		const selectedMinute = selectedDate.getMinutes();
		const currentHour = today.getHours();
		const currentMinute = today.getMinutes();

		//  console.log(
		//   "...selectedHour",
		//   selectedHour,
		//   "...currentHour",
		//   currentHour,
		//   "...selectedMinute",
		//   selectedMinute,
		//   "...currentMinute",
		//   currentMinute,
		//   "...weekdays",
		//   week_days
		//  );

		let daysToAdd = 0;

		// Find next suitable weekday to get the endDay

		let nextDay = Math.max(...week_days);
		//  console.log("week_days...........", week_days);
		//  console.log("nextDay...........", nextDay);
		//  console.log("...day", nextDay, "...currentDay", currentDay);
		if (nextDay === currentDay) {
			//   console.log(".....same day");
			if (
				selectedHour < currentHour ||
				(selectedHour === currentHour && selectedMinute < currentMinute)
			) {
				//    console.log("....same day next week true");
				nextDay = undefined;
			}
		} else {
			nextDay = nextDay;
		}

		if (nextDay === undefined) {
			// If nextday is sameday but earlier in minutes
			//   console.log("....nextday is sameday but earlier in minutes");
			daysToAdd = 7;
		} else if (nextDay === currentDay) {
			// If nextday is sameday but ahead in minutes
			//   console.log("....nextday is sameday but ahead in minutes");
			daysToAdd = 0;
		} else {
			//   console.log("....nextday is greater or less than cuurentDay");
			daysToAdd = nextDay > currentDay ? nextDay - currentDay : nextDay + 7 - currentDay;
		}

		//  console.log("Days to add:", daysToAdd);

		const resultDate = new Date(selectedDate);
		resultDate.setDate(resultDate.getDate() + daysToAdd);
		//  console.log("Result Date:", resultDate);
		//   console.log("final format fo the time ==>", resultDate);
		//   const inputDate = resultDate.toString();
		const inputDate = new Date(resultDate);
		const formattedDate = moment(inputDate).utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]");
		//   console.log("const inputDate = resultDate.resultDate();", resultDate);
		//   const parsedDate = dayjs(resultDate);
		//   console.log("const parsedDate = dayjs(inputDate);", parsedDate);
		//   const formattedDate = inputDate.utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]");
		//   console.log("If part week data checking ===>", formattedDate);
		return formattedDate;
	} else {
		//   console.log("else part selected week check showing ===>", selected);
		return selected;
	}
};
