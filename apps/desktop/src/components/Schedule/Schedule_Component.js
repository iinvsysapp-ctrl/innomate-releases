import styles from "../../styles/ScheduleComponent.module.css";
import { scheduleEndTime_Func } from "../../core/scheduleOperation.js";
import Switch from "react-switch";
import Enable from "../../assets/svg/enable.svg";
import Disable from "../../assets/svg/disable.svg";
import WeekComponent from "../WeekComponent.js";
import NotSynced from "../../assets/svg/notsynced.svg";

const Schedule_Component = ({ index, data, toggleSwitch }) => {
	const HoursMinutes = ({ data }) => {
		const startDate = new Date(data.selectedtime);

		const startHour = startDate.getHours();
		const startMin = startDate.getMinutes();

		const endDate = new Date(startDate.getTime() + data.heatingduration * 60000);
		const endHour = endDate.getHours();
		const endMin = endDate.getMinutes();

		const formatTime = (hour, min) => {
			const displayHour = ((hour + 11) % 12) + 1;
			const displayMin = min > 9 ? min : "0" + min;
			const period = hour >= 12 ? "PM" : "AM";
			return `${displayHour}:${displayMin} ${period}`;
		};

		return (
			<div className="sch-hr-min" style={{ color: data?.enable_disable ? "#FFFFFF" : "#666666" }}>
				{formatTime(startHour, startMin)} - {formatTime(endHour, endMin)}
			</div>
		);
	};

	const Today_Tomorrow = ({ data }) => {
		var t1 = Number(data.hh) * 60 + Number(data.mm) + data.heatingduration;
		var now = new Date();
		var nowhh = now.getHours();
		var nowmm = now.getMinutes();
		var tmin = nowhh * 60 + nowmm;
		var day = t1 > tmin ? (t1 < tmin ? "Tomorrow" : "Today") : "Tomorrow";
		return (
			<div
				className="sche-dur-wk"
				style={{ color: data?.enable_disable ? "#FFFFFF" : "#666666" }}
			>
				{/* <Duration_Week data={data} /> */}
				{day}
			</div>
		);
	};

	const Reapt_Selected_Week = ({ data }) => {
		var days = [" Sun", " Mon", " Tue", " Wed", " Thu", " Fri", " Sat"];
		var t = days.filter((el, i) => data.weekdays.some((j) => i === j));
		return (
			<div
				className="sche-dur-wk"
				style={{ color: data?.enable_disable ? "#FFFFFF" : "#666666" }}
			>
				{/* <Duration_Week data={data} /> */}
				{"Every"} {t.join(" |")}
			</div>
		);
	};
	const Repeat_All_Week = ({ data }) => {
		return (
			<div
				className="sche-dur-wk"
				style={{ color: data?.enable_disable ? "#FFFFFF" : "#666666" }}
			>
				{/* <Duration_Week data={data} /> */}
				{"Everyday"}
			</div>
		);
	};

	const Selected_Week = ({ data }) => {
		var days = [" Sun", " Mon", " Tue", " Wed", " Thu", " Fri", " Sat"];
		var today = new Date().getDay();
		var hh = new Date(data.selectedtime).getHours();
		var mm = new Date(data.selectedtime).getMinutes();
		var tmin = hh * 60 + mm;
		var tminnow = new Date().getHours() * 60 + new Date().getMinutes();
		if (tmin > tminnow) {
			days[today] = "Today";
		}
		var h = days.filter((el, i) => data.weekdays.some((j) => i === j));
		return (
			<div
				className="sche-dur-wk"
				style={{ color: data?.enable_disable ? "#FFFFFF" : "#666666" }}
			>
				{h.join(" |")}
			</div>
		);
	};

	const formatDuration = (minutes) => {
		if (!minutes || minutes < 0) return "0 min";

		const hrs = Math.floor(minutes / 60);
		const mins = minutes % 60;

		if (hrs > 0) {
			return mins > 0
				? `${hrs} ${hrs > 1 ? "Hrs" : "Hr"} ${mins} ${mins > 1 ? "Mins" : "Min"}`
				: `${hrs} ${hrs > 1 ? "Hrs" : "Hr"}`;
		}

		return `${mins} ${mins > 1 ? "Mins" : "Min"}`;
	};
	return (
		<div className={styles.sch_outer}>
			<div style={{ width: "100%", height: "12px" }}>
				{data.synced === false && (
					<div className="sch-not-sync">
						<p style={{ margin: "0px" }}>Your schedule is not synchronized with your device.</p>
						<img
							style={{ position: "absolute", right: "5%" }}
							height={13}
							width={13}
							src={NotSynced}
						/>
					</div>
				)}
			</div>
			<HoursMinutes data={data} />
			<div>
				<div className={styles.dur_cont}>
					<p className={styles.dur_font}>
						Duration:
						<span className={styles.dur_units}>{formatDuration(data.heatingduration)}</span>
					</p>
					<div onClick={(e) => e.stopPropagation()}>
						<Switch
							checked={data?.toggle || false}
							onChange={() => toggleSwitch(index)}
							onColor="#0743e6"
							checkedIcon={
								<div
									style={{
										display: "flex",
										justifyContent: "center",
										alignItems: "center",
										height: "100%",
									}}
								>
									<img src={Enable} alt="Enable" style={{ width: "60%", height: "60%" }} />
								</div>
							}
							uncheckedIcon={
								<div
									style={{
										display: "flex",
										justifyContent: "center",
										alignItems: "center",
										height: "100%",
									}}
								>
									<img src={Disable} alt="Disable" style={{ width: "60%", height: "60%" }} />
								</div>
							}
							activeBoxShadow="0px 0px 1px 0px rgba(0, 0, 0, 0.2)"
							handleDiameter={22}
							handlestyle={{
								backgroundColor: "red",
								border: "2px solid green",
								height: 22,
								width: 22,
							}}
						/>
					</div>
				</div>

				<div
					style={{
						width: "50%",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<WeekComponent weekdays={data.weekdays} />
				</div>
				<div style={{ width: "90%", paddingBottom: "2%" }}>
					{(() => {
						if (data.weekdays.length === 7 && data.repeat === true) {
							return <Repeat_All_Week data={data} />;
						} else if (data.weekdays.length > 0 && data.repeat === true) {
							return <Reapt_Selected_Week data={data} />;
						} else if (data.weekdays.length === 0) {
							return <Today_Tomorrow data={data} />;
						} else if (data.weekdays.length > 0 && data.repeat === false) {
							return <Selected_Week data={data} />;
						}
					})()}
				</div>
			</div>
		</div>
	);
};

export default Schedule_Component;
