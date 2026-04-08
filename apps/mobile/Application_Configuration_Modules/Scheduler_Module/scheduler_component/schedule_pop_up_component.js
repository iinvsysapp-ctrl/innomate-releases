import React, { useEffect, useRef, useState } from "react";
import {
	Animated,
	StyleSheet,
	Text,
	TouchableOpacity,
	View,
	TouchableWithoutFeedback,
	BackHandler,
} from "react-native";
import TimePickerComponent from "./time_picker_component";
import RepeatWeek from "../SchedulerEdit_Module/RepeatWeek";
import WeeksEdit from "../SchedulerEdit_Module/WeeksEdit";
import Globalstrings from "../../Localisation/Localisation";

import { toastShow } from "../../screenComponents/All_toast";
import { saveConsole } from "../../applicationLog/console";
import {
	CONSOLE_MODE,
	LOG_TYPE,
	MODULE_NUMBER,
} from "../../commonConfiguration/commonConstants";
import { elementProps } from "../../../helper/elementid";
import DialogService from "../../Component_Layer/DialogBox/popUpClass";
import {
	FONT_FAMILY_REGULAR,
	height,
	width,
	PRIMARY,
	FONT_FAMILY_BOLD,
} from "../../common_constants";
import ButtonComponent from "../../Component_Layer/Button/button_component";
import DurationTime from "../SchedulerEdit_Module/DurationTime";
import { useSelector } from "react-redux";
import { useResponsive } from "./config";
import CloseIconSVG from "../../commonAssets/svg/CloseIconSVG";
import {
	adjustDate,
	enddate,
	generate_Hours,
	generate_Minutes,
	get_existing_all_index,
	getDateInTimezone,
	getDeviceTimeZone,
	getHoursInTimezone,
	getMinutesInTimezone,
	isSpecificScheduleRunning,
} from "@packages/shared";
import { PRODUCT_TYPE } from "../../../constants";

const SchedulePopUpComponent = (props) => {
	const app_theme = useSelector((state) => state.ui_state.app_theme);
	const slideAnim = useRef(new Animated.Value(height)).current;
	const dataAMPM = ["AM", "PM"];
	const [HoursSelection, setHoursSelection] = useState(
		Math.floor(props.data.heatingduration / 60),
	);
	const [MinutesSelection, setMinutesSelection] = useState(props.data.heatingduration % 60);

	const [Scrollhours, setScrollhours] = useState(
		generate_Hours().find((item) => Number(item) === props.CurrentHours),
	);
	const [Scrollminutes, setScrollminutes] = useState(
		generate_Minutes().find((item) => Number(item) === props.currentMinutes),
	);
	const [ScrollAMPM, setScrollAMPM] = useState(
		dataAMPM.find((item) => item === props.currentAMPM),
	);

	const [endHours, setEndHours] = useState(
		generate_Hours().find((item) => Number(item) === props.endHours),
	);
	const [endMinutes, setEndMinutes] = useState(
		generate_Minutes().find((item) => Number(item) === props.endMinutes),
	);
	const [endAMPM, setEndAMPM] = useState(dataAMPM.find((item) => item === props.endAMPM));

	const [scheduledata] = useState(props.scheduledata);
	const [schedule_edit_data] = useState(props.data);
	const [minutess, setMinutess] = useState(props.data.heatingduration % 60);
	const [hourss, setHourss] = useState(Math.floor(props.data.heatingduration / 60));

	const [weekdays, setWeekdays] = useState(schedule_edit_data?.weekdays);
	const [repeat, setRepeat] = useState(schedule_edit_data.repeat);
	const switchIndex = props?.data?.relay_id || 0;
	const isTablet = useSelector((state) => state.ui_state.isTablet);
	const { wpFromPx, rfFromPx, hpFromPx } = useResponsive();

	const backAction = () => {
		props?.onClose();
		return true;
	};

	useEffect(() => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "16",
			`Data: ${JSON.stringify(props)}`,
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
						width: hpFromPx(isTablet ? 42 : 42),
						height: hpFromPx(isTablet ? 42 : 42),
						borderRadius: hpFromPx(42 / 2),
						marginRight: wpFromPx(isTablet ? 18 : 14),
					},
					weekdays.includes(value)
						? {
								// color:
								//   app_theme?.mode == "dark"
								//     ? "rgba(242, 242, 242, 1)"
								//     : "rgba(242, 242, 242, 1)",
								backgroundColor:
									app_theme?.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 1)",
						  }
						: {
								// color:
								//   app_theme?.mode == "dark"
								//     ? "rgba(242, 242, 242, 1)"
								//     : "rgba(242, 242, 242, 1)",
								backgroundColor: "transparent",
								borderColor:
									app_theme?.mode == "dark" ? "rgba(121, 121, 121, 1)" : "rgba(50, 50, 50, 1)",
								borderWidth: 1,
						  },
				]}
			>
				<Text
					{...elementProps("Edit_Schedule_WeekDays" + index)}
					style={[
						{
							fontFamily: FONT_FAMILY_REGULAR,
							fontSize: rfFromPx(12),
						},
						weekdays.includes(value)
							? { color: app_theme?.mode == "dark" ? "#000000" : "#fff" }
							: { color: app_theme?.mode == "dark" ? "#fff" : "#000000" },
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
							fontFamily: FONT_FAMILY_REGULAR,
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
							fontFamily: FONT_FAMILY_REGULAR,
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
			`Data: ${index} Data1: ${value}`,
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
			`Data: ${index} Data1: ${value} Data2: ${label}`,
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
			`Data: ${index} Data1: ${value} Data2: ${label}`,
		);

		setMinutesSelection(value);
		if (value == null) {
			toastShow(Globalstrings.WeekdaysCanEmpty);
		} else {
			setMinutess(value);
		}
	};

	const cantModify_Schedule = () => {
		let scheduleRunning = !props.createSchedule ? isSpecificScheduleRunning(props?.data) : false;
		if (scheduleRunning) {
			DialogService.show({
				model: 3,
				title: Globalstrings.cantModify_title,
				desc: Globalstrings.cantmodify_desc,
				but2Text: "OK",
			});
			return true;
		} else {
			return false;
		}
	};

	const save = async () => {
		let isProceed = props.checkAuto_tempONOFF();
		if (!isProceed) return;

		let isScheduleModify = cantModify_Schedule();
		if (isScheduleModify) return;

		// Early exit if both minutes and hours are zero
		if (
			(minutess == 0 && hourss == 0) ||
			(Scrollhours == endHours && Scrollminutes == endMinutes && ScrollAMPM == endAMPM)
		) {
			logSchedule(
				"24",
				`ScheduleTypeStatus: ${props.ScheduleTypeStatus}, Minutes: ${minutess}, Hours: ${hourss}`,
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
		console.warn(
			"selecteddddddddddd",
			JSON.stringify(selectedDate),
			JSON.stringify(Scrollhours),
			JSON.stringify(Scrollminutes),
			JSON.stringify(ScrollAMPM),
		);
		const currentWeekday = selectedDate.getDay();

		if (isCurrentTimeConflict(currentWeekday, selectedDate)) {
			toastShow(Globalstrings.ScheduleTimeCanNotBeCurrentTimeShouldBeGreater);
			return;
		}

		//  Filter ==> enabled schedules once and reuse
		const toggleEnableData =
			scheduledata?.filter((el) => el.enable_disable === 1 && (el.hh > 0 || el.mm > 0)) || [];

		// Check for existing schedule conflicts
		const alreadyExists = await hasScheduleConflict(
			toggleEnableData,
			wd,
			selectedDate,
			switchIndex,
		);

		if (alreadyExists) {
			toastShow(Globalstrings.ThisScheduleAlreadyExists);
			return;
		}

		// Save the schedule
		await saveNewSchedule(wd, selectedDate, switchIndex);
	};

	const logSchedule = (moduleSuffix, message) => {
		saveConsole(LOG_TYPE[1], CONSOLE_MODE[6], MODULE_NUMBER[12] + moduleSuffix, message);
	};

	// const isCurrentTimeConflict = (currentWeekday, selectedDate) => {
	// 	let date = new Date();
	// 	if (PRODUCT_TYPE == "5") {
	// 		const timeZone = getDeviceTimeZone();
	// 		const ZoneDate = convertToTimezone(date, timeZone?.timezone);
	// 		date.setHours(ZoneDate.hour);
	// 		date.setMinutes(ZoneDate.minute);
	// 	}
	// 	const CurrentDate = date;
	// 	const CurrentMin = CurrentDate.getMinutes();
	// 	const CurrentHrs = CurrentDate.getHours() % 12 || 12;

	// 	const selectedMin = selectedDate.getMinutes();
	// 	const selectedHrs = selectedDate.getHours() % 12 || 12;

	// 	return (
	// 		CurrentHrs === selectedHrs &&
	// 		CurrentMin === selectedMin &&
	// 		weekdays.includes(currentWeekday) &&
	// 		!props.DeleteIconStatus
	// 	);
	// };

	const isCurrentTimeConflict = (currentWeekday, selectedDate) => {
		const timezone = PRODUCT_TYPE === "5" ? getDeviceTimeZone()?.timezone : null;

		const now = new Date();

		// Read current time safely
		const currentHour24 = timezone ? getHoursInTimezone(now, timezone) : now.getHours();

		const currentMinute = timezone ? getMinutesInTimezone(now, timezone) : now.getMinutes();

		// Read selected time safely
		const selectedHour24 = timezone
			? getHoursInTimezone(selectedDate, timezone)
			: selectedDate.getHours();

		const selectedMinute = timezone
			? getMinutesInTimezone(selectedDate, timezone)
			: selectedDate.getMinutes();

		// // Convert to 12-hour format
		// const currentHrs12 = currentHour24 % 12 || 12;
		// const selectedHrs12 = selectedHour24 % 12 || 12;

		return (
			weekdays.includes(currentWeekday) &&
			!props.DeleteIconStatus &&
			(currentHour24 > selectedHour24 ||
				(currentHour24 === selectedHour24 && currentMinute >= selectedMinute))
		);
	};

	// const hasScheduleConflict = (enabledSchedules, weekdays, selectedDate, relay_id) => {
	// 	return enabledSchedules.some((schedule) => {
	// 		const storedDate = new Date(schedule.selectedtime);

	// 		const sameStartTime =
	// 			storedDate.getHours() === selectedDate.getHours() &&
	// 			storedDate.getMinutes() === selectedDate.getMinutes();

	// 		const storedDurationHours = Math.floor(schedule.heatingduration / 60);
	// 		const storedDurationMinutes = schedule.heatingduration % 60;

	// 		const sameDuration = storedDurationHours === hourss && storedDurationMinutes === minutess;

	// 		const sameWeekDays =
	// 			Array.isArray(schedule.weekdays) &&
	// 			Array.isArray(weekdays) &&
	// 			schedule.weekdays.length === weekdays.length &&
	// 			schedule.weekdays.sort().every((v, i) => v === weekdays.sort()[i]);

	// 		const sameRelay = schedule.relay_id === relay_id;
	// 		const sameRepeat = schedule.repeat === repeat;

	// 		return sameStartTime && sameDuration && sameWeekDays && sameRelay && sameRepeat;
	// 	});
	// };
	const isSameTime =
		Scrollhours == endHours && Scrollminutes == endMinutes && ScrollAMPM == endAMPM;

	const isSaveDisabled = (hourss == 0 && minutess == 0) || isSameTime;

	console.warn("issssssssssssssssssssssss", JSON.stringify(isSaveDisabled));
	const hasScheduleConflict = (enabledSchedules, weekdays, selectedDate, relay_id) => {
		const timezone = PRODUCT_TYPE === "5" ? getDeviceTimeZone()?.timezone : null;

		// Read selected time safely
		const selectedHour = timezone
			? getHoursInTimezone(selectedDate, timezone)
			: selectedDate.getHours();

		const selectedMinute = timezone
			? getMinutesInTimezone(selectedDate, timezone)
			: selectedDate.getMinutes();

		return enabledSchedules.some((schedule) => {
			const storedDate = new Date(schedule.selectedtime);

			// Read stored time safely
			const storedHour = timezone
				? getHoursInTimezone(storedDate, timezone)
				: storedDate.getHours();

			const storedMinute = timezone
				? getMinutesInTimezone(storedDate, timezone)
				: storedDate.getMinutes();

			const sameStartTime = storedHour === selectedHour && storedMinute === selectedMinute;

			const storedDurationHours = Math.floor(schedule.heatingduration / 60);
			const storedDurationMinutes = schedule.heatingduration % 60;

			const sameDuration = storedDurationHours === hourss && storedDurationMinutes === minutess;

			const sameWeekDays =
				Array.isArray(schedule.weekdays) &&
				Array.isArray(weekdays) &&
				schedule.weekdays.length === weekdays.length &&
				[...schedule.weekdays].sort().every((v, i) => v === [...weekdays].sort()[i]);

			const sameRelay = schedule.relay_id === relay_id;
			const sameRepeat = schedule.repeat === repeat;

			return sameStartTime && sameDuration && sameWeekDays && sameRelay && sameRepeat;
		});
	};

	const saveNewSchedule = async (weekdays, selectedDate, relay_id = 0) => {
		console.warn("seleeeeeeeeeeeeee", JSON.stringify(selectedDate), JSON.stringify(weekdays));

		const heatingDuration = hourss * 60 + minutess;
		const endTime = await enddate([...weekdays], selectedDate, repeat, heatingDuration);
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
			relay_id: relay_id,
		};
		console.warn(
			"endtime...............22222222222222",
			JSON.stringify(endTime),
			JSON.stringify(endTime.getUTCHours()),
			JSON.stringify(endTime.getUTCMinutes()),
			JSON.stringify(new Date().getUTCHours()),
		);

		logSchedule("40", `UpdatedSchedule: ${JSON.stringify(updatedSchedule)}`);
		props.save(updatedSchedule, props.index, updatedSchedule.id);
	};

	const todelete = () => {
		saveConsole(
			LOG_TYPE[0],
			CONSOLE_MODE[6],
			MODULE_NUMBER[12] + "23",
			`Data: ${props.index} Data1: ${props.data?.id}`,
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
		endMeridiem,
	) => {
		// Normalize inputs
		startMeridiem = startMeridiem.toUpperCase();
		endMeridiem = endMeridiem.toUpperCase();

		// Check if start and end times are exactly the same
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
		let date = new Date();
		if (PRODUCT_TYPE == "5") {
			const timeZone = getDeviceTimeZone();
			const ZoneDate = getDateInTimezone(date, timeZone?.timezone);
			date = ZoneDate.originalDate;
		}

		const start = new Date(date.getTime());
		const end = new Date(date.getTime());

		const start24 = convertTo24Hour(startHour, startMinute, startMeridiem);
		const end24 = convertTo24Hour(endHour, endMinute, endMeridiem);

		start.setHours(start24.hour, start24.minute, 0);
		end.setHours(end24.hour, end24.minute, 0);

		// Handle crossing midnight
		if (end <= start) {
			end.setDate(end.getDate() + 1);
		}

		const diffMs = end.getTime() - start.getTime();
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
					endAMPM,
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
					endAMPM,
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
					time,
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
					endAMPM,
				);
				break;
		}
	};

	useEffect(() => {
		Animated.timing(slideAnim, {
			toValue: 0,
			duration: 300,
			useNativeDriver: true,
		}).start();
	}, []);

	const handleClose = () => {
		Animated.timing(slideAnim, {
			toValue: height,
			duration: 300,
			useNativeDriver: true,
		}).start(() => {
			if (props?.onClose) props?.onClose();
		});
	};

	const styles = StyleSheet.create({
		overlay: {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			bottom: 0,
			zIndex: 99,
		},
		cardView: {
			position: "absolute",
			left: 0,
			right: 0,
			bottom: 0,
			zIndex: 100,
			borderTopRightRadius: 42,
			borderTopLeftRadius: 42,
			paddingTop: hpFromPx(isTablet ? 28 : 10),
			// paddingBottom: 20,
			paddingHorizontal: wpFromPx(37),
		},
		cardCenterView: {
			height: "100%",
			justifyContent: "flex-end",
		},
		fontstyle: {
			fontFamily: FONT_FAMILY_BOLD,
		},
		weekdaysSelect: {
			paddingTop: hpFromPx(isTablet ? 26 : 18),
			paddingBottom: hpFromPx(isTablet ? 34 : 24),
		},
		closeIcon: {
			position: "absolute",
			height: 40,
			width: 40,
			alignItems: "center",
			justifyContent: "center",
			alignSelf: "center",
			top: isTablet ? -60 : -55,
			zIndex: 102,
			// position: "absolute",
			// height: "5%",
			// alignItems: "center",
			// justifyContent: "center",
			// left: 0,
			// right: 0,
			// top: -45,
			// zIndex: 102,
		},
	});

	return (
		<>
			<TouchableWithoutFeedback onPress={handleClose}>
				<View
					style={[
						styles.overlay,
						{
							backgroundColor:
								app_theme?.mode == "dark" ? "rgba(35, 38, 42, 0.5)" : "rgba(0, 0, 0, 0.2)",
						},
					]}
				/>
			</TouchableWithoutFeedback>

			<Animated.View
				style={[
					styles.cardView,
					{
						transform: [{ translateY: slideAnim }],
						backgroundColor:
							app_theme?.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
					},
				]}
			>
				<TouchableOpacity onPress={handleClose} style={styles.closeIcon}>
					<View
						style={{
							backgroundColor:
								app_theme?.mode == "dark" ? "rgba(35, 38, 42, 1)" : "rgba(255, 255, 255, 1)",
							padding: 18,
							borderRadius: 50,
						}}
					>
						<CloseIconSVG color={app_theme?.mode == "dark" ? "#fff" : "#000"} />
					</View>
				</TouchableOpacity>
				<View style={styles.cardCenterView}>
					<View
						style={{
							borderColor:
								app_theme?.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 0.2)",
							borderBottomWidth: 1,
						}}
					>
						<TimePickerComponent
							SelectedColor={
								app_theme?.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 1)"
							}
							UnselectedColor={"rgba(121, 121, 121, 1)"}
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
					</View>
					<View
						style={{
							borderColor:
								app_theme?.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 0.2)",
							borderBottomWidth: 1,
						}}
					>
						<TimePickerComponent
							SelectedColor={
								app_theme?.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 1)"
							}
							UnselectedColor={"rgba(121, 121, 121, 1)"}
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
					</View>
					<View style={styles.weekdaysSelect}>
						<Text
							style={[
								styles.fontstyle,
								{
									fontSize: rfFromPx(isTablet ? 22 : 16),
									color: app_theme?.mode == "dark" ? "rgba(242, 242, 242, 1)" : "rgba(50, 50, 50, 1)",
									paddingBottom: hpFromPx(isTablet ? 10 : 10),
								},
							]}
						>
							Set Day
						</Text>
						<WeeksEdit Item={Item} />
					</View>
					<View
						style={{
							paddingBottom: hpFromPx(isTablet ? 20 : 15),
						}}
					>
						{weekdays.length > 0 && (
							<RepeatWeek app_theme={app_theme} repeat={repeat} setRepeat={setRepeat} />
						)}
					</View>
					<View
						style={{
							paddingBottom: hpFromPx(isTablet ? 50 : 30),
						}}
					>
						<DurationTime
							app_theme={app_theme}
							hourss={hourss}
							minutess={minutess}
							Item1={Item1}
							Item2={Item2}
						/>
					</View>
					<View
						style={{
							paddingBottom: props.createSchedule && hpFromPx(isTablet ? 21 : 15),
						}}
					>
						<ButtonComponent
							color={app_theme?.mode == "dark" ? "rgba(35, 38, 42, 1)" : "white"}
							disabled={isSaveDisabled}
							backgroundColor={
								!isSaveDisabled ? "rgba(203, 175, 135, 1)" : "rgba(225, 225, 224, 0.7)"
							}
							onPress={save}
							buttonName={"Save"}
						/>
					</View>
					{!props.createSchedule && (
						<View
							style={{
								paddingBottom: hpFromPx(isTablet ? 10 : 5),
							}}
						>
							<ButtonComponent
								color={"rgba(121, 121, 121, 1)"}
								backgroundColor={"transparent"}
								onPress={todelete}
								buttonName={"Delete"}
							/>
						</View>
					)}
				</View>
			</Animated.View>
		</>
	);
};

export default SchedulePopUpComponent;
