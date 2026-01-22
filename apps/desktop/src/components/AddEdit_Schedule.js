// import * as React from "react";
import {
	DAYS,
	MAX_ALARM,
	SCHEDULE_DURATION_HOURS,
	SCHEDULE_DURATION_MINUTES,
} from "../constants.js";
import "../styles/Scheduler_Component.css";
import { LocalizationProvider, TimePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs/index.js";
import { StaticTimePicker } from "@mui/x-date-pickers";
import dayjs from "dayjs";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import utc from "dayjs/plugin/utc.js";
import {
	calculateEndTimeFromDuration,
	end_Date,
	get_existing_all_index,
	scheduleEndTime_Func,
} from "../core/scheduleOperation.js";
import { saveConsoles } from "../core/logManager.js";
import { INFO, SCHEDULER } from "../core/Constant.js";
import CustomTimePicker from "./Schedule/TimePicker.js";
import AddEditScheduleComponent from "./Schedule/AddEditScheduleComponent.js";
import DialogService from "./PopUpComponent/popUpClass.js";

dayjs.extend(utc);

const AddEdit_Schedule = (props) => {
	const view = localStorage.getItem("View");

	saveConsoles(
		`${INFO} ${SCHEDULER} AddEdit_Schedule page schedule props", ${JSON.stringify(props)}`,
	);
	const [displayTime, setDisplayTime] = useState(
		props?.data?.selectedtime ? dayjs(props?.data?.selectedtime) : dayjs(),
	);
	const [scheduleData, setScheduleData] = useState(props?.data);
	const [duration, setDuration] = useState({
		hours: Math.floor(scheduleData?.heatingduration / 60),
		minutes: scheduleData?.heatingduration ? scheduleData?.heatingduration % 60 : 5,
	});

	function convertToDate(baseDate, timeObj) {
		if (!baseDate || !timeObj) return null;

		const { endHour, endMinute, endMeridiem } = timeObj;

		// Convert 12h -> 24h
		let hour24 = endHour % 12;
		if (endMeridiem === "PM") {
			hour24 += 12;
		}

		// Start from the same day as baseDate
		const result = dayjs(baseDate)
			.set("hour", hour24)
			.set("minute", endMinute)
			.set("second", 0)
			.set("millisecond", 0);

		return result.toISOString();
	}

	const [weekDays, setWeekDays] = useState(props?.data.weekdays);
	const [end_Time, setEndTime] = useState(
		convertToDate(
			props?.data?.selectedtime,
			scheduleEndTime_Func(props?.data?.selectedtime, scheduleData?.heatingduration),
		),
	);

	console.error("props received", props);
	const [repeat, setRepeat] = useState(scheduleData.repeat);
	const [selectedTime, setSelectedTime] = useState(props?.data?.selectedtime);
	const [allSchedules] = useState(props?.allData);
	const [switchIndex, SetSwitchIndex] = useState(props.relay_id || 1);

	const Switches = props.switches.map((sw) => {
		return sw.name;
	});
	const [switchName, setSwitchName] = useState(Switches[switchIndex - 1]);

	const handleAccept = (date) => {
		saveConsoles(
			`${INFO} ${SCHEDULER} handle accepted function called", ${JSON.stringify(date)}`,
		);
		const inputDate = date.toString();
		const parsedDate = dayjs(inputDate);
		const formattedDate = parsedDate.utc().format("YYYY-MM-DDTHH:mm:ss.SSS[Z]");
		saveConsoles(
			`${INFO} ${SCHEDULER} handle accepted function inputDate, parsedDate, formattedDate ", ${JSON.stringify(
				inputDate,
			)} ${JSON.stringify(parsedDate)} ${JSON.stringify(formattedDate)}`,
		);
		setSelectedTime(formattedDate);
		setDisplayTime(dayjs(inputDate));
		console.error("Endtime........", end_Time, view);
	};

	console.warn("duration time updated", duration);

	const handleEndTime = (date) => {
		const inputDate = date.toString();
		setEndTime(inputDate);

		let startTime = dayjs(selectedTime).second(0).millisecond(0);
		let endTime = dayjs(inputDate).second(0).millisecond(0);

		// If end < start → assume next day
		if (endTime.isBefore(startTime)) {
			endTime = endTime.add(1, "day");
		}

		let totalMinutes = endTime.diff(startTime, "minute");
		console.error(
			"totalMinutes",
			totalMinutes,
			Math.floor(totalMinutes / 60),
			totalMinutes % 60,
		);
		setDuration({
			hours: Math.floor(totalMinutes / 60),
			minutes: totalMinutes % 60,
		});
	};

	useEffect(() => {
		setDisplayTime(selectedTime ? dayjs(selectedTime) : dayjs());
	}, [selectedTime]);

	const handleWeekPress = (value) => {
		var wd = weekDays ? [...weekDays] : [];
		if (wd.includes(value)) {
			wd = wd.filter(function (item) {
				return item !== value;
			});
		} else {
			wd.push(value);
		}

		if (wd.length == 0) {
			setWeekDays(wd);
		} else {
			setWeekDays(wd);
		}
	};

	const handleRepeatChange = (e) => {
		setRepeat(e);
	};

	const onHoursChange = (e) => {
		saveConsoles(
			`${INFO} ${SCHEDULER} onHoursChange function called hours", ${JSON.stringify(
				e.target.value,
			)}`,
		);
		setDuration((prev) => {
			return { ...prev, hours: e.target.value };
		});
	};
	const onSwitchChange = (e) => {
		const newValue = e.target.value;
		const selectedIndex = e.target.selectedIndex;
		setSwitchName(newValue);
		SetSwitchIndex(selectedIndex + 1);
		console.error("Selected value:", selectedIndex, newValue);
	};

	const onMinutesChange = (e) => {
		saveConsoles(
			`${INFO} ${SCHEDULER} onMinutesChange function called Minutes", ${JSON.stringify(
				e.target.value,
			)}`,
		);
		setDuration((prev) => {
			return { ...prev, minutes: e.target.value };
		});
	};

	const isCurrentTimeConflict = (currentWeekday, selectedDate) => {
		saveConsoles(
			`${INFO} ${SCHEDULER} isCurrentTimeConflict function called currentWeekday selectedDate", ${JSON.stringify(
				currentWeekday,
			)} ${JSON.stringify(selectedDate)} ${JSON.stringify(scheduleData)}`,
		);
		const CurrentDate = new Date();
		const CurrentMin = CurrentDate.getMinutes();
		const CurrentHrs = CurrentDate.getHours() % 12 || 12;

		const selectedMin = selectedDate.getMinutes();
		const selectedHrs = selectedDate.getHours() % 12 || 12;
		saveConsoles(
			`${INFO} ${SCHEDULER} isCurrentTimeConflict function called and condition parameters", ${JSON.stringify(
				currentWeekday,
			)} ${JSON.stringify(CurrentHrs)} ${JSON.stringify(CurrentMin)} ${JSON.stringify(
				CurrentHrs,
			)} ${JSON.stringify(selectedMin)} ${JSON.stringify(selectedHrs)} ${JSON.stringify(
				scheduleData,
			)}`,
		);
		return (
			CurrentHrs === selectedHrs &&
			CurrentMin === selectedMin &&
			scheduleData.weekdays.includes(currentWeekday)
		);
	};

	useEffect(() => {
		setScheduleData((prev) => ({
			...prev,
			weekdays: weekDays,
		}));
	}, [weekDays]);

	const arraysEqual = (arr1, arr2) => {
		return JSON.stringify(arr1) === JSON.stringify(arr2);
	};

	const hasScheduleConflict = (enabledSchedules, weekdays, selectedDate, relay_id) => {
		saveConsoles(
			`${INFO} ${SCHEDULER} hasScheduleConflict function called enabledSchedules", ${JSON.stringify(
				enabledSchedules,
			)}`,
		);

		return enabledSchedules.some((schedule) => {
			const condition =
				schedule.index == scheduleData.index
					? schedule.repeat === repeat &&
						schedule.hh === selectedDate.getUTCHours() &&
						schedule.mm === selectedDate.getUTCMinutes() &&
						arraysEqual(schedule.weekdays.sort(), weekdays.sort()) &&
						schedule.appid === scheduleData.appid &&
						Math.floor(schedule.heatingduration / 60) == duration.hours &&
						schedule.heatingduration % 60 == duration.minutes &&
						schedule.relay_id === relay_id
					: schedule.repeat === repeat &&
						schedule.hh === selectedDate.getUTCHours() &&
						schedule.mm === selectedDate.getUTCMinutes() &&
						arraysEqual(schedule.weekdays.sort(), weekdays.sort()) &&
						schedule.relay_id === relay_id &&
						schedule.appid === scheduleData.appid;
			return condition;
		});
	};

	const saveNewSchedule = async (weekdays, slDate, relay_id = 0) => {
		toast.dismiss();
		saveConsoles(
			`${INFO} ${SCHEDULER} saveNewSchedule function called slDate, duration.hours, duration.minutes", ${JSON.stringify(
				slDate,
			)} ${JSON.stringify(duration.hours)} ${JSON.stringify(duration.minutes)}`,
		);
		let heatingDuration = 5;
		// if (view == "multi") {
		// 	heatingDuration = Number(duration.hours * 60) + Number(duration.minutes);
		// } else {
		let startTime = dayjs(selectedTime).second(0).millisecond(0);
		let endtime = dayjs.utc(end_Time).local().second(0).millisecond(0);

		startTime = dayjs().hour(startTime.hour()).minute(startTime.minute());
		endtime = dayjs().hour(endtime.hour()).minute(endtime.minute());

		if (endtime.isBefore(startTime)) {
			endtime = endtime.add(1, "day");
		}

		let totalMinutes = endtime.diff(startTime, "minute");
		heatingDuration = totalMinutes;
		console.error("heatingDuration in save", heatingDuration);
		// }
		saveConsoles(
			`${INFO} ${SCHEDULER} saveNewSchedule function called heatingDuration", ${JSON.stringify(
				heatingDuration,
			)}`,
		);
		const endTime = await end_Date([...weekdays], slDate, repeat);
		const tempDate = new Date(endTime);

		let maxAlarmCheck =
			scheduleData.toggle || (await get_existing_all_index(props?.allData)).length < MAX_ALARM
				? true
				: (toast.dismiss(),
					DialogService.show({
						model: 3,
						title: "Maximum Schedules Reached",
						desc:
							"You’ve reached the maximum number of allowed schedules. Please delete an existing schedule or edit one to proceed.",
						but2Text: "Ok",
						icon: "ALERT",
						but2Func: async () => {},
					}));
		saveConsoles(
			`${INFO} ${SCHEDULER} saveNewSchedule function called endTime", ${JSON.stringify(endTime)}`,
		);
		const updatedSchedule = {
			...scheduleData,
			heatingduration: heatingDuration,
			weekdays: [...weekdays],
			hh: tempDate.getUTCHours(),
			mm: tempDate.getUTCMinutes(),
			selectedtime: endTime,
			repeat: weekdays.length > 0 ? repeat : false,
			synced: false,
			toggle: maxAlarmCheck,
			enable_disable: maxAlarmCheck ? 1 : 0,
			relay_id: relay_id,
		};
		saveConsoles(
			`${INFO} ${SCHEDULER} saveNewSchedule function called updatedSchedule", ${JSON.stringify(
				updatedSchedule,
			)}`,
		);
		props.onSave(updatedSchedule, props?.index, updatedSchedule?.id);
	};

	const onSave = async () => {
		if (duration.hours == 0 && duration.minutes == 0) {
			toast.dismiss();
			toast.error("Duration cannot be zero");
			return;
		}

		const wd = weekDays || [];
		if (wd.length === 0) {
			toast.dismiss();
			toast.error("Weekdays cannot be empty", {
				style: {
					zIndex: 1,
					border: "1px solid black",
					top: 0,
					bottom: 0,
				},
			});
			return;
		}
		saveConsoles(
			`${INFO} ${SCHEDULER} onSave function called selectedTime", ${JSON.stringify(selectedTime)}`,
		);
		const selectedDate = new Date(selectedTime);
		const currentWeekday = new Date().getDay();
		if (isCurrentTimeConflict(currentWeekday, selectedDate)) {
			toast.dismiss();
			toast.error("Schedule time cannot be current time should be greater");
			return;
		}
		const toggleEnableData =
			allSchedules?.filter((el) => el.enable_disable === 1 && (el.hh > 0 || el.mm > 0)) || [];

		if (hasScheduleConflict(toggleEnableData, wd, selectedDate, switchIndex)) {
			toast.dismiss();
			toast.error("This schedule already exist");
			return;
		}
		await saveNewSchedule(wd, selectedTime, switchIndex);
	};
	const onDelete = (switchIndex) => {
		props.onDelete(props.index, props.data?.id, switchIndex);
	};

	return (
		<div className="sch-clock-container">
			{view === "Multi" ? (
				<div className="sch-clock-body">
					<div className="sch-clock-view">
						{Switches.length > 0 ? (
							<select
								className={`sch-relay-select ${
									props?.scheduleAction === "EDIT" ? "disabled-select" : ""
								}`}
								value={switchName}
								onChange={onSwitchChange}
								disabled={props?.scheduleAction === "EDIT"}
							>
								{props?.scheduleAction === "EDIT" ? (
									<option>{Switches[props.data.relay_id - 1]}</option>
								) : (
									Switches.map((ele, ind) => (
										<option key={ind} value={ele}>
											{ele}
										</option>
									))
								)}
							</select>
						) : null}

						<LocalizationProvider dateAdapter={AdapterDayjs}>
							<StaticTimePicker
								value={displayTime}
								orientation="landscape"
								onChange={handleAccept}
								sx={{
									color: "white",
									borderRadius: "10px",
									backgroundColor: "rgba(17, 17, 17, 1)",
									"& .MuiTypography-root": {
										fontWeight: "bold",
										color: "white",
									},
									"& .MuiClockNumber-root": {
										color: "gray",
									},
									"& .Mui-selected": {
										color: "rgba(7, 67, 230, 1) !important",
									},

									"& .MuiPickersArrowSwitcher-button": {
										color: "white !important",
									},
								}}
								slotProps={{
									actionBar: { actions: [] },
								}}
							/>
						</LocalizationProvider>
					</div>

					<div className="sch-clock-weeks-view">
						{DAYS.map((ele, ind) => {
							return (
								<div
									key={ind}
									className="sch-clock-weeks"
									style={{
										border: "1px  solid rgba(7, 67, 230, 1)",
										backgroundColor: weekDays?.includes(ele.value)
											? "rgba(7, 67, 230, 1)"
											: "transparent",
										color: "#FFF",
									}}
									onClick={() => handleWeekPress(ele?.value)}
								>
									{ele?.label}
								</div>
							);
						})}
					</div>
					<Repeat_Week data={repeat} onRepeatChange={handleRepeatChange} />

					<div className="sch-clock-dur-text">Duration</div>

					<div className="sch-clock-dur-view">
						<div className="sch-clock-hr-dur">
							<div className="sch-clock-hr-min-text">Hours</div>
							<select
								className="sch-clock-hr-min-drp"
								value={duration.hours}
								onChange={onHoursChange}
							>
								{SCHEDULE_DURATION_HOURS.map((ele, ind) => {
									return <option key={ind}>{ele?.value}</option>;
								})}
							</select>
						</div>

						<div className="sch-clock-hr-dur">
							<div className="sch-clock-hr-min-text">Minutes</div>
							<select
								className="sch-clock-hr-min-drp"
								value={duration.minutes}
								onChange={onMinutesChange}
							>
								{SCHEDULE_DURATION_MINUTES.map((ele, ind) => {
									return <option key={ind}>{ele.value}</option>;
								})}
							</select>
						</div>
					</div>

					<div className="sch-clock-button-view">
						{props?.scheduleAction == "EDIT" && (
							<div className="sch-clock-button" onClick={() => onDelete(switchIndex)}>
								Delete
							</div>
						)}

						<div className="sch-clock-button" onClick={() => props?.onClose()}>
							Cancel
						</div>

						<div className="sch-clock-button" onClick={() => onSave()}>
							Save
						</div>
					</div>
				</div>
			) : (
				<AddEditScheduleComponent
					duration={displayTime}
					endTime={end_Time}
					onClose={props?.onClose}
					handleWeekPress={handleWeekPress}
					onDelete={onDelete}
					repeat={repeat}
					handleRepeatChange={handleRepeatChange}
					handleAccept={handleAccept}
					handleEndTime={handleEndTime}
					weekDays={weekDays}
					onSave={onSave}
					isEdit={props.isEdit}
				/>
			)}
		</div>
	);
};

const Repeat_Week = ({ data, onRepeatChange }) => {
	saveConsoles(
		`${INFO} ${SCHEDULER} Repeat_Week function called data, onRepeatChange", ${JSON.stringify(
			data,
		)} ${JSON.stringify(onRepeatChange)}`,
	);
	return (
		<div className="sch-clock-rpt-week">
			<input
				type="checkbox"
				className="sch-clock-rpt-week-checkbox"
				checked={data}
				onChange={(e) => onRepeatChange(e.target?.checked)}
			/>
			<div className="sch-clock-rpt-week-text">Repeat every week</div>
		</div>
	);
};

export default AddEdit_Schedule;
