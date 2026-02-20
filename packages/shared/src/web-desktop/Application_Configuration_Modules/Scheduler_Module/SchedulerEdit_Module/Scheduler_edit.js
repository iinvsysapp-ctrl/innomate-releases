import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, BackHandler, FlatList, ScrollView } from "react-native";

import Globalstrings from "../../Localisation/Localisation";
import { width, PRIMARY, height } from "../../../config/theme";

import { toastShow } from "../../screenComponents/All_toast";
import { saveConsole } from "../../applicationLog/console";
import { generate_Hours, generate_Minutes } from "../Schedule_Constant";
import {
	adjustDate,
	enddate,
	get_existing_all_enable_index,
	get_existing_all_index,
	isScheduleRunningNow,
	isSpecificScheduleRunning,
} from "../Schedule_Operation";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../../commonConfiguration/commonConstants";
import { elementProps } from "../../../helper/elementid";
import TimePicker from "./TimePicker";
import RepeatWeek from "./RepeatWeek";
import WeeksEdit from "./WeeksEdit";
import DurationEdit from "./DurationEdit";
import ScheduleButtons from "./ScheduleButtons";
import DialogService from "../../Component_Layer/DialogBox/popUpClass";
import { PRODUCT_TYPE } from "../../../constants";

const Edit = (props) => {
	const dataAMPM = ["AM", "PM"];
	const [HoursSelection, setHoursSelection] = useState(
		Math.floor(props.data.heatingduration / 60)
	);
	const [MinutesSelection, setMinutesSelection] = useState(props.data.heatingduration % 60);

	const [Scrollhours, setScrollhours] = useState(
		generate_Hours().find((item) => Number(item) === props.CurrentHours)
	);
	const [Scrollminutes, setScrollminutes] = useState(
		generate_Minutes().find((item) => Number(item) === props.currentMinutes)
	);
	const [ScrollAMPM, setScrollAMPM] = useState(
		dataAMPM.find((item) => item === props.currentAMPM)
	);

	const [endHours, setEndHours] = useState(
		generate_Hours().find((item) => Number(item) === props.endHours)
	);
	const [endMinutes, setEndMinutes] = useState(
		generate_Minutes().find((item) => Number(item) === props.endMinutes)
	);
	const [endAMPM, setEndAMPM] = useState(dataAMPM.find((item) => item === props.endAMPM));

	const [scheduledata] = useState(props.scheduledata);
	const [schedule_edit_data] = useState(props.data);
	const [minutess, setMinutess] = useState(props.data.heatingduration % 60);
	const [hourss, setHourss] = useState(Math.floor(props.data.heatingduration / 60));

	const [weekdays, setWeekdays] = useState(schedule_edit_data.weekdays);
	const [repeat, setRepeat] = useState(schedule_edit_data.repeat);

	const backAction = () => {
		props.hideView();
		return true;
	};

	useEffect(() => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "16",
			`Data: ${JSON.stringify(props)}`
		);

		const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
		return () => {
			backHandler.remove();
		};
	}, []);

	const Item = ({ index, value, label }) => (
		<TouchableOpacity key={index} onPress={() => handlepress(index, value)}>
			<View
				style={[
					{
						display: "flex",
						justifyContent: "center",
						alignItems: "center",
						width: width / 9,

						height: 30,
						borderRadius: 10,
						marginStart: 5.5,
					},
					weekdays.includes(value)
						? { color: "#000000", backgroundColor: PRIMARY }
						: {
								color: "#fff",
								backgroundColor: "transparent",
								borderColor: "#fff",
								borderWidth: 1,
						  },
				]}
			>
				<Text
					{...elementProps("Edit_Schedule_WeekDays" + index)}
					style={[
						{
							fontFamily: "ApercuPro-Medium",
							fontSize: 18,
						},
						weekdays.includes(value) ? { color: "#000000" } : { color: "#fff" },
					]}
				>
					{label}
				</Text>
			</View>
		</TouchableOpacity>
	);
	const Item1 = ({ index, value, label }) => (
		<TouchableOpacity key={index} onPress={() => handlepresshours(index, value, label)}>
			<View
				style={[
					{
						justifyContent: "center",
						alignItems: "center",
						width: 60,
						height: 30,
						borderRadius: 10,
						marginStart: 3,
						marginHorizontal: 3,
					},
					value == HoursSelection
						? { backgroundColor: PRIMARY }
						: {
								backgroundColor: "transparent",
								borderColor: "#fff",
								borderWidth: 1,
						  },
				]}
			>
				<Text
					{...elementProps("Edit_Schedule_Hours" + index)}
					style={[
						{
							fontFamily: "ApercuPro-Medium",
							fontSize: 17,
						},
						value == HoursSelection ? { color: "#000000" } : { color: "#fff" },
					]}
				>
					{label}
				</Text>
			</View>
		</TouchableOpacity>
	);
	const Item2 = ({ index, value, label }) => (
		<TouchableOpacity key={index} onPress={() => handlepressminutes(index, value, label)}>
			<View
				style={[
					{
						justifyContent: "center",
						alignItems: "center",
						width: 60,
						height: 30,
						borderRadius: 10,
						marginStart: 3,
						marginHorizontal: 4,
					},
					value == MinutesSelection
						? hourss == 0 && minutess == 0
							? {
									backgroundColor: "rgba(67, 65, 66, 0.7)",
									borderColor: "rgba(174, 171, 173, 0.8)",
									borderWidth: 1,
							  }
							: { backgroundColor: PRIMARY }
						: {
								backgroundColor: "transparent",
								borderColor: "#fff",
								borderWidth: 1,
						  },
				]}
			>
				<Text
					{...elementProps("Edit_Schedule_Minutes" + index)}
					style={[
						{
							fontFamily: "ApercuPro-Medium",
							fontSize: 17,
						},
						value == MinutesSelection
							? hourss == 0 && minutess == 0
								? { color: "rgba(174, 171, 173, 0.8)" }
								: { color: "#000000" }
							: { color: "#fff" },
					]}
				>
					{label}
				</Text>
			</View>
		</TouchableOpacity>
	);

	const handlepress = (index, value) => {
		var wd = weekdays ? [...weekdays] : [];
		// if there remove or not add
		if (wd.includes(value)) {
			wd = wd.filter(function (item) {
				return item !== value;
			});
		} else {
			wd.push(value);
		}
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "20",
			`Data: ${index} Data1: ${value}`
		);

		if (wd.length == 0) {
			setWeekdays(wd);
		} else {
			setWeekdays(wd);
		}
	};
	const handlepresshours = (index, value, label) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "21",
			`Data: ${index} Data1: ${value} Data2: ${label}`
		);

		setHoursSelection(value);
		if (value == null) {
			toastShow(Globalstrings.WeekdaysCanEmpty);
		} else {
			setHourss(value);
		}
	};
	const handlepressminutes = (index, value, label) => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "22",
			`Data: ${index} Data1: ${value} Data2: ${label}`
		);

		setMinutesSelection(value);
		if (value == null) {
			toastShow(Globalstrings.WeekdaysCanEmpty);
		} else {
			setMinutess(value);
		}
	};

	// const cantModify_Schedule = () => {
	// 	let scheduleRunning = !props.createSchedule ? isSpecificScheduleRunning(props?.data) : false;
	// 	if (scheduleRunning) {
	// 		DialogService.show({
	// 			model: 3,
	// 			title: Globalstrings.cantModify_title,
	// 			desc: Globalstrings.cantmodify_desc,
	// 			but2Text: "OK",
	// 		});
	// 		return true;
	// 	} else {
	// 		return false;
	// 	}
	// };

	// const save = async () => {
	// 	let isProceed = props.checkAuto_tempONOFF();
	// 	if (!isProceed) return;

	// 	let isScheduleModify = cantModify_Schedule();
	// 	if (isScheduleModify) return;

	// 	// Early exit if both minutes and hours are zero
	// 	if (
	// 		(minutess == 0 && hourss == 0) ||
	// 		(Scrollhours == endHours && Scrollminutes == endMinutes && ScrollAMPM == endAMPM)
	// 	) {
	// 		logSchedule(
	// 			"24",
	// 			`ScheduleTypeStatus: ${props.ScheduleTypeStatus}, Minutes: ${minutess}, Hours: ${hourss}`
	// 		);
	// 		return;
	// 	}

	// 	// Ensure weekdays are valid
	// 	const wd = weekdays || [];
	// 	if (wd.length === 0) {
	// 		toastShow(Globalstrings.WeekdaysCanEmpty);
	// 		return;
	// 	}

	// 	// Adjust selected date and validate time

	// 	const selectedDate = adjustDate(Scrollhours, Scrollminutes, ScrollAMPM);

	// 	const currentWeekday = selectedDate.getDay();

	// 	if (isCurrentTimeConflict(currentWeekday, selectedDate)) {
	// 		toastShow(Globalstrings.ScheduleTimeCanNotBeCurrentTimeShouldBeGreater);
	// 		return;
	// 	}

	// 	//  Filter ==> enabled schedules once and reuse
	// 	const toggleEnableData =
	// 		scheduledata?.filter((el) => el.enable_disable === 1 && (el.hh > 0 || el.mm > 0)) || [];

	// 	// Check for existing schedule conflicts
	// 	if (hasScheduleConflict(toggleEnableData, wd, selectedDate)) {
	// 		toastShow(Globalstrings.ThisScheduleAlreadyExists);
	// 		return;
	// 	}

	// 	// Save the schedule
	// 	await saveNewSchedule(wd, selectedDate);
	// };

	const save = async () => {
		let isProceed = await props.checkAuto_tempONOFF();
		if (!isProceed) return;

		// let isScheduleModify = cantModify_Schedule();
		// if (isScheduleModify) return;

		// Early exit if both minutes and hours are zero
		if (
			(minutess == 0 && hourss == 0) ||
			(Scrollhours == endHours && Scrollminutes == endMinutes && ScrollAMPM == endAMPM)
		) {
			logSchedule(
				"24",
				`ScheduleTypeStatus: ${props.ScheduleTypeStatus}, Minutes: ${minutess}, Hours: ${hourss}`
			);
			return;
		}

		// Ensure weekdays are valid
		const wd = weekdays || [];
		if (wd.length === 0) {
			toastShow(Globalstrings.WeekdaysCanEmpty);
			return;
		}

		// Adjust selected date and validate time
		const selectedDate = adjustDate(Scrollhours, Scrollminutes, ScrollAMPM);

		const currentWeekday = selectedDate.getDay();

		if (isCurrentTimeConflict(currentWeekday, selectedDate)) {
			toastShow(Globalstrings.ScheduleTimeCanNotBeCurrentTimeShouldBeGreater);
			return;
		}

		// Filter ==> enabled schedules once and reuse
		const toggleEnableData =
			scheduledata?.filter((el) => el.enable_disable === 1 && (el.hh > 0 || el.mm > 0)) || [];

		// Check for existing schedule conflicts
		if (hasScheduleConflict(toggleEnableData, wd, selectedDate)) {
			toastShow(Globalstrings.ThisScheduleAlreadyExists);
			return;
		}

		// Save the schedule
		await saveNewSchedule(wd, selectedDate);
	};

	const logSchedule = (moduleSuffix, message) => {
		saveConsole(LOG_TYPE[1], CONSOLE_MODE[6], MODULE_NUMBER[12] + moduleSuffix, message);
	};

	const isCurrentTimeConflict = (currentWeekday, selectedDate) => {
		const CurrentDate = new Date();
		const CurrentMin = CurrentDate.getMinutes();
		const CurrentHrs = CurrentDate.getHours() % 12 || 12;

		const selectedMin = selectedDate.getMinutes();
		const selectedHrs = selectedDate.getHours() % 12 || 12;

		return (
			CurrentHrs === selectedHrs &&
			CurrentMin === selectedMin &&
			weekdays.includes(currentWeekday) &&
			!props.DeleteIconStatus
		);
	};

	const arraysEqual = (arr1, arr2) => {
		return JSON.stringify(arr1) === JSON.stringify(arr2);
	};
	// const hasScheduleConflict = (enabledSchedules, weekdays, selectedDate, relay_id) => {
	// 	return enabledSchedules.some((schedule) => {
	// 		const dateObj = new Date(schedule.selectedtime);
	// 		let sameTime =
	// 			props.createSchedule &&
	// 			dateObj.getUTCHours() == selectedDate.getUTCHours() &&
	// 			dateObj.getUTCMinutes() == selectedDate.getUTCMinutes() &&
	// 			schedule.relay_id == relay_id &&
	// 			schedule.weekdays.some((day) => weekdays.includes(day));
	// 		if (sameTime) {
	// 			return true;
	// 		}
	// 		const condition =
	// 			schedule.repeat == repeat &&
	// 			schedule.hh == selectedDate.getHours() &&
	// 			schedule.mm == selectedDate.getMinutes() &&
	// 			arraysEqual(schedule.weekdays.sort(), weekdays.sort()) &&
	// 			// schedule.appid === schedule_edit_data.appid &&
	// 			Math.floor(schedule.heatingduration / 60) == hourss &&
	// 			schedule.relay_id == relay_id &&
	// 			schedule.heatingduration % 60 == minutess;
	// 		return condition;
	// 	});
	// };

	const hasScheduleConflict = (enabledSchedules, weekdays, selectedDate, relay_id) => {
		return enabledSchedules.some((schedule) => {
			const storedDate = new Date(schedule.selectedtime);

			const sameStartTime =
				storedDate.getHours() === selectedDate.getHours() &&
				storedDate.getMinutes() === selectedDate.getMinutes();

			const storedDurationHours = Math.floor(schedule.heatingduration / 60);
			const storedDurationMinutes = schedule.heatingduration % 60;

			const sameDuration = storedDurationHours === hourss && storedDurationMinutes === minutess;

			const sameWeekDays =
				Array.isArray(schedule.weekdays) &&
				Array.isArray(weekdays) &&
				schedule.weekdays.length === weekdays.length &&
				schedule.weekdays.sort().every((v, i) => v === weekdays.sort()[i]);

			const sameRelay = schedule.relay_id === relay_id;
			const sameRepeat = schedule.repeat === repeat;

			return sameStartTime && sameDuration && sameWeekDays && sameRelay && sameRepeat;
		});
	};

	const saveNewSchedule = async (weekdays, selectedDate) => {
		const heatingDuration = hourss * 60 + minutess;
		const endTime = await enddate([...weekdays], selectedDate, repeat, heatingDuration);

		const enabledScheduleCount = scheduledata.filter((el) => el.enable_disable === 1).length;

		let existing = await get_existing_all_index(scheduledata);
		let sameIndex = existing.includes(schedule_edit_data.index);
		let maxAlarmCheck = existing.length < props.max_alaram;
		if (!sameIndex && !maxAlarmCheck) {
			DialogService.show({
				model: 3,
				title: Globalstrings.maximumscheduleexceeds,
				desc: Globalstrings.maximumexceedsdeleteexistingschedule,
				but2Text: "OK",
			});
			return;
		}
		const updatedSchedule = {
			...schedule_edit_data,
			heatingduration: heatingDuration,
			weekdays: [...weekdays],
			hh: endTime.getUTCHours(),
			mm: endTime.getUTCMinutes(),
			selectedtime: endTime,
			repeat: weekdays.length > 0 ? repeat : false,
			synced: false,
			toggle: sameIndex ? true : schedule_edit_data?.toggle,
			enable_disable: sameIndex ? 1 : schedule_edit_data?.toggle ? 1 : 0,
		};

		logSchedule("40", `UpdatedSchedule: ${JSON.stringify(updatedSchedule)}`);
		props.save(updatedSchedule, props.index, updatedSchedule.id);
	};

	const todelete = () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "23",
			`Data: ${props.index} Data1: ${props.data?.id}`
		);

		props.todelete(props.index, props.data?.id);
	};

	const cancel = () => {
		props.cancel();
	};

	const calculateDurationFromParts = (
		startHour,
		startMinute,
		startMeridiem,
		endHour,
		endMinute,
		endMeridiem
	) => {
		// Normalize inputs
		startMeridiem = startMeridiem.toUpperCase();
		endMeridiem = endMeridiem.toUpperCase();

		//     // Check if start and end times are exactly the same
		if (startHour == endHour && startMinute == endMinute && startMeridiem == endMeridiem) {
			setHourss(0);
			setMinutess(0);
			return "Start time and end time cannot be the same.";
		}

		// Convert to 24-hour format
		const convertTo24Hour = (hour, minute, meridiem) => {
			if (meridiem === "PM" && hour !== 12) hour += 12;
			if (meridiem === "AM" && hour === 12) hour = 0;
			return { hour, minute };
		};

		const start = new Date();
		const end = new Date();

		const start24 = convertTo24Hour(startHour, startMinute, startMeridiem);
		const end24 = convertTo24Hour(endHour, endMinute, endMeridiem);

		start.setHours(start24.hour, start24.minute, 0);
		end.setHours(end24.hour, end24.minute, 0);

		// Handle crossing midnight
		if (end <= start) {
			end.setDate(end.getDate() + 1);
		}

		const diffMs = end - start;
		const totalMinutes = Math.floor(diffMs / 60000);
		const hours = Math.floor(totalMinutes / 60);
		const minutes = totalMinutes % 60;

		setHourss(hours);
		setMinutess(minutes);
	};

	const duration_Call = (time, value) => {
		switch (value) {
			case 1:
				setEndHours(time);
				calculateDurationFromParts(
					Scrollhours,
					Scrollminutes,
					ScrollAMPM,
					time,
					endMinutes,
					endAMPM
				);
				break;
			case 2:
				setEndMinutes(time);
				calculateDurationFromParts(
					Scrollhours,
					Scrollminutes,
					ScrollAMPM,
					endHours,
					time,
					endAMPM
				);
				break;
			case 3:
				setEndAMPM(time);
				calculateDurationFromParts(
					Scrollhours,
					Scrollminutes,
					ScrollAMPM,
					endHours,
					endMinutes,
					time
				);
				break;
			case 4:
				setScrollhours(time);
				calculateDurationFromParts(time, Scrollminutes, ScrollAMPM, endHours, endMinutes, endAMPM);
				break;
			case 5:
				setScrollminutes(time);
				calculateDurationFromParts(Scrollhours, time, ScrollAMPM, endHours, endMinutes, endAMPM);
				break;
			case 6:
				setScrollAMPM(time);
				calculateDurationFromParts(
					Scrollhours,
					Scrollminutes,
					time,
					endHours,
					endMinutes,
					endAMPM
				);
				break;
		}
	};

	return (
		<ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
			<View
				style={{
					backgroundColor: "black",
					flex: 1,
					borderWidth: 0.5,
					width: width,
					display: "flex",
					alignItems: "center",
					justifyContent: "flex-start",
					marginBottom: "13%",
				}}
			>
				<TimePicker
					timerType={"Start Time"}
					CurrentHours={props.CurrentHours}
					currentMinutes={props.currentMinutes}
					currentAMPM={props.currentAMPM}
					setScrollhours={(hour) => {
						duration_Call(hour, 4);
					}}
					setScrollminutes={(min) => {
						duration_Call(min, 5);
					}}
					setScrollAMPM={(eve) => {
						duration_Call(eve, 6);
					}}
				/>
				<View
					style={{
						color: "white",
						display: "flex",
						height: height / 17,
						justifyContent: "center",
					}}
				>
					<Text style={{ color: "white" }}> To </Text>
				</View>
				<TimePicker
					timerType={"End Time"}
					CurrentHours={props.endHours}
					currentMinutes={props.endMinutes}
					currentAMPM={props.endAMPM}
					setScrollhours={(hour) => {
						duration_Call(hour, 1);
					}}
					setScrollminutes={(min) => {
						duration_Call(min, 2);
					}}
					setScrollAMPM={(eve) => {
						duration_Call(eve, 3);
					}}
				/>

				<View
					style={{
						display: "flex",
						justifyContent: "space-evenly",
						alignItems: "flex-start",
						height: height / 5,
						borderBottomColor: "#908181",
						borderBottomWidth: 1,
					}}
				>
					{weekdays.length > 0 && <RepeatWeek repeat={repeat} setRepeat={setRepeat} />}
					<WeeksEdit Item={Item} width={"87%"} />
				</View>
				<DurationEdit hourss={hourss} minutess={minutess} Item1={Item1} Item2={Item2} />

				<View
					style={{
						// display: "flex",
						alignItems: "center",
						justifyContent: "center",
						// height: height / 10,
					}}
				>
					<Text
						{...elementProps("Edit_Schedule_ZeroDurationNotAllowed")}
						style={{
							color: "#801336",
							fontFamily: "ApercuPro-Medium",
							fontSize: 12,
							opacity: 1,
							height: height / 30,
						}}
					>
						{(minutess == 0 && hourss == 0) ||
						(Scrollhours == endHours && Scrollminutes == endMinutes && ScrollAMPM == endAMPM)
							? Globalstrings.ZeroWillBeDefaultOffDurationOfYou
							: ""}
					</Text>
				</View>
				<ScheduleButtons
					DeleteIcon={props.createSchedule}
					todelete={todelete}
					cancel={cancel}
					save={save}
				/>
			</View>
		</ScrollView>
	);
};
export default Edit;
