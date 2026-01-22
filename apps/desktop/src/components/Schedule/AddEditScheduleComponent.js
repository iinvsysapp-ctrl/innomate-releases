import { useEffect, useState } from "react";
import styles from "../../styles/AddEditSchedule.module.css";
import CustomTimePicker from "./TimePicker.js";
import Sch_Header from "./sch_header.js";
import Sch_bg from "../../assets/image/schedule_bg.png";
import { INFO, SCHEDULER } from "../../core/Constant.js";
import { saveConsoles } from "../../core/logManager.js";
import { DAYS } from "../../constants.js";
import dayjs from "dayjs";

const AddEditScheduleComponent = ({
	duration,
	endTime,
	onClose,
	handleWeekPress,
	onDelete,
	repeat,
	handleRepeatChange,
	handleAccept,
	handleEndTime,
	weekDays,
	onSave,
	isEdit,
}) => {
	const [duration_diff, setDuration_diff] = useState({
		hours: 0,
		minutes: 5,
	});

	useEffect(() => {
		let startTime = dayjs(duration).second(0).millisecond(0);
		let endtime = dayjs.utc(endTime).local().second(0).millisecond(0);

		startTime = dayjs().hour(startTime.hour()).minute(startTime.minute());
		endtime = dayjs().hour(endtime.hour()).minute(endtime.minute());

		if (endtime.isBefore(startTime)) {
			endtime = endtime.add(1, "day");
		}

		const diffMinutes = endtime.diff(startTime, "minute");
		const hours = Math.floor(diffMinutes / 60);
		const minutes = diffMinutes % 60;

		setDuration_diff({ hours, minutes });
	}, [duration, endTime]);

	const Repeat_Week = ({ data, onRepeatChange }) => {
		saveConsoles(
			`${INFO} ${SCHEDULER} Repeat_Week function called data, onRepeatChange", ${JSON.stringify(
				data
			)} ${JSON.stringify(onRepeatChange)}`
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
	return (
		<div
			className={styles.sch_outer}
			style={{
				backgroundImage: `url(${Sch_bg})`,
			}}
		>
			<Sch_Header onDelete={onDelete} isEdit={isEdit} />
			<div className={styles.timepicker_row}>
				<div className={styles.timepicker_cont}>
					<CustomTimePicker value={duration} onAccept={handleAccept} />
				</div>
				<div className={styles.timepicker_cont}>
					<CustomTimePicker value={endTime} onAccept={handleEndTime} />
				</div>
			</div>
			<div className={styles.tot_duration}>
				Total Duration:&nbsp;
				{duration_diff.hours > 0 && `${duration_diff.hours} hrs `}
				{duration_diff.minutes} mins
			</div>
			<div className={styles.repeat_cont}>
				<Repeat_Week data={repeat} onRepeatChange={handleRepeatChange} />
			</div>
			<div className={styles.weekDays}>
				{DAYS.map((ele, ind) => {
					return (
						<div
							key={ind}
							className="sch-clock-weeks"
							style={{
								backgroundColor: weekDays?.includes(ele.value)
									? "rgba(255, 255, 255, 1)"
									: "transparent",
								cursor: "pointer",
								color: weekDays?.includes(ele.value) ? "black" : "#FFF",
							}}
							onClick={() => handleWeekPress(ele?.value)}
						>
							{ele?.label}
						</div>
					);
				})}
			</div>
			<div className={styles.button_group}>
				<button className={styles.cancel_but} onClick={() => onClose()}>
					Cancel
				</button>
				<button className={styles.save_but} onClick={() => onSave()}>
					Save
				</button>
			</div>
		</div>
	);
};

export default AddEditScheduleComponent;
