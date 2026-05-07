import { useState, useEffect, useRef, useCallback } from "react";
import TimePicker from "./TimePicker";
import DeleteIcon from "@packages/shared/src/commonAssets/icons/DeleteIcon";
import { useTheme } from "@innomate/theme";
import { FONT } from "../../config/fontConfig";
import { adjustDate, durLabel, enddate, getDeviceTimeZone, getHoursInTimezone, getMinutesInTimezone, hasScheduleConflict, elementProps } from "@packages/shared";

const DAYS_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function to24(hour, meridiem) {
	let h = Number(hour);
	if (meridiem === "PM" && h !== 12) h += 12;
	if (meridiem === "AM" && h === 12) h = 0;
	return h;
}

export function calcDuration(sh, sm, sa, eh, em, ea) {
	if (sh === eh && sm === em && sa === ea) return { hours: 0, minutes: 0 };
	const startMins = to24(sh, sa) * 60 + Number(sm);
	let endMins = to24(eh, ea) * 60 + Number(em);
	if (endMins <= startMins) endMins += 24 * 60;
	const diff = endMins - startMins;
	return { hours: Math.floor(diff / 60), minutes: diff % 60 };
}

const SchedulePopUpComponent = ({
	onClose,
	data = {},
	scheduledata = [],
	createSchedule = true,
	save,
	todelete,
	CurrentHours = 8,
	currentMinutes = 30,
	currentAMPM = "AM",
	endHours: initEH = 9,
	endMinutes: initEM = 30,
	endAMPM: initEA = "AM",
	max_alaram = 16,
	brandColor = "#C9A35F",
	checkAuto_tempONOFF,
	ScheduleTypeStatus = "ON",
}) => {
	const [startH, setStartH] = useState(CurrentHours);
	const [startM, setStartM] = useState(currentMinutes);
	const [startAP, setStartAP] = useState(currentAMPM);
	const [endH, setEndH] = useState(initEH);
	const [endM, setEndM] = useState(initEM);
	const [endAP, setEndAP] = useState(initEA);
	const [weekdays, setWeekdays] = useState(data?.weekdays || []);
	const [repeat, setRepeat] = useState(data?.repeat || false);
	const [visible, setVisible] = useState(false);
	const [error, setError] = useState("");
	const [isDesktop, setIsDesktop] = useState(false);

	const { theme, mode } = useTheme();
	useEffect(() => {
		const check = () => setIsDesktop(window.innerWidth >= 1024);
		check();
		window.addEventListener("resize", check);
		return () => window.removeEventListener("resize", check);
	}, []);

	const dur = calcDuration(startH, startM, startAP, endH, endM, endAP);
	const hourss = dur.hours;
	const minutess = dur.minutes;

	useEffect(() => {
		requestAnimationFrame(() => setVisible(true));
	}, []);

	const saveDisabled = (hourss === 0 && minutess === 0) || weekdays.length === 0;

	const toggleDay = (i) =>
		setWeekdays((p) => (p.includes(i) ? p.filter((d) => d !== i) : [...p, i]));

	const handleClose = () => {
		setVisible(false);
		setTimeout(() => onClose?.(), 280);
	};

	const handleSave = async () => {
		setError("");

		// 1. checkAuto_tempONOFF guard — mirrors mobile
		if (checkAuto_tempONOFF) {
			const isProceed = await checkAuto_tempONOFF();
			if (!isProceed) return;
		}

		// 2. Duration zero guard
		if (hourss === 0 && minutess === 0) {
			setError("Duration cannot be zero.");
			return;
		}

		// 3. Same start/end guard
		if (startH === endH && startM === endM && startAP === endAP) {
			setError("Start time and end time cannot be the same.");
			return;
		}

		// 4. Weekdays guard
		if (weekdays.length === 0) {
			setError("Please select at least one day.");
			return;
		}

		// 5. Build selectedDate from start time (local)
		const selectedDate = adjustDate(startH, startM, startAP);
		const currentWeekday = selectedDate.getDay();
		console.warn("selectedDate", selectedDate, "currentWeekday", currentWeekday);
		// 6. isCurrentTimeConflict
		if (isCurrentTimeConflict(currentWeekday, selectedDate, weekdays)) {
			setError("Schedule time cannot be current or past time. Please set a future time.");
			return;
		}

		// 7. hasScheduleConflict
		const toggleEnableData = scheduledata.filter(
			(el) => el.enable_disable === 1 && (el.hh > 0 || el.mm > 0),
		);
		const alreadyExists = hasScheduleConflict(
			toggleEnableData,
			weekdays,
			selectedDate,
			data?.relay_id,
			hourss,
			minutess,
			repeat,
		);
		if (alreadyExists) {
			setError("This schedule already exists.");
			return;
		}

		// 8. Build updated schedule
		const heatingduration = hourss * 60 + minutess;
		const endTime = await enddate([...weekdays], selectedDate, repeat, heatingduration);

		// const endTime = new Date(selectedDate.getTime() + heatingduration * 60000);

		console.warn("endeeeeeeeeeeee", endTime, endTime.getUTCHours(), endTime.getUTCMinutes());
		const updatedSchedule = {
			...data,
			heatingduration,
			weekdays: [...weekdays],
			hh: endTime.getUTCHours(),
			mm: endTime.getUTCMinutes(),
			selectedtime: endTime,
			repeat: weekdays.length > 0 ? repeat : false,
			synced: false,
			toggle: true,
			enable_disable: 1,
			relay_id: data?.relay_id,
		};
		console.log("Saving schedule:", updatedSchedule);
		save?.(updatedSchedule, data?.index, data?.id);
	};

	const handleDelete = () => {
		todelete?.(data?.index, data?.id);
		handleClose();
	};

	const isCurrentTimeConflict = (currentWeekday, selectedDate, weekdays) => {
		const timezone = getDeviceTimeZone()?.timezone;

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

		return (
			weekdays.includes(currentWeekday) &&
			!repeat &&
			createSchedule &&
			(currentHour24 > selectedHour24 ||
				(currentHour24 === selectedHour24 && currentMinute >= selectedMinute))
		);
	};
	return (
		<>
			{/* Backdrop */}
			<div
				className="fixed inset-0 z-100 transition-opacity duration-300"
				style={{
					backgroundColor: visible ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0)",
					width: "100vw",
					height: "100vh",
				}}
				onClick={handleClose}
			/>

			{/* Sheet */}
			<div
				className={`fixed inset-0 z-110 flex ${isDesktop ? "items-center justify-center" : "items-end justify-center"}`}
				onClick={handleClose}
			>
				<div
					onClick={(e) => e.stopPropagation()}
					className={`overflow-y-auto overflow-x-hidden relative ${isDesktop ? "w-[580px]" : "w-full"}`}
					style={{
						borderRadius: isDesktop ? 24 : "28px 28px 0 0",
						background: theme.colors.card1,
						maxHeight: isDesktop ? "90vh" : "92vh",
						transform: visible
							? "translateY(0) scale(1)"
							: isDesktop
								? "scale(0.95)"
								: "translateY(100%)",
						opacity: visible ? 1 : 0,
						transition: "all 0.3s cubic-bezier(.32,.72,0,1)",
						boxShadow: isDesktop ? "0 20px 60px rgba(0,0,0,0.2)" : "0 -8px 40px rgba(0,0,0,0.12)",
					}}
				>
					{/* Delete button */}
					<div className="flex justify-center pt-4 absolute right-3">
						{!createSchedule && (
							<button
								{...elementProps("SchedulePopupComponent_Delete_Button")}
								onClick={handleDelete}
								className="w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer border-0 outline-none"
								style={{ backgroundColor: theme.colors.redSubtleBg }}
							>
								<DeleteIcon />
							</button>
						)}
					</div>

					<div className="px-4 sm:px-8 pt-4 pb-10">
						{/* Title */}
						<h2
							className="font-bold text-center mb-7"
							style={{ color: theme.colors.text, fontSize: FONT.SUBTITLE }}
						>
							{createSchedule ? "Add Schedule" : "Edit Schedule"}
						</h2>

						{/* Time pickers */}
						<div
							className="pb-5 mb-5"
							style={{ borderBottom: `1px solid ${theme.colors.divider1}` }}
						>
							<div
								style={{
									display: "grid",
									gridTemplateColumns: "1fr auto 1fr",
									alignItems: "start",
									width: "100%",
									overflow: "hidden",
									gap: isDesktop ? "0 24px" : "0 8px", // ← more breathing room on desktop
								}}
							>
								<div style={{ minWidth: 0, overflow: "hidden" }}>
									<TimePicker
										label="Start time"
										h={startH}
										m={startM}
										ampm={startAP}
										onChange={(h, m, a) => {
											setStartH(h);
											setStartM(m);
											setStartAP(a);
											setError("");
										}}
										brandColor={brandColor}
										compact={!isDesktop}
									/>
								</div>
								<div
									style={{
										width: 1,
										alignSelf: "stretch",
										backgroundColor: theme.colors.divider1,
										flexShrink: 0,
									}}
								/>
								<div style={{ minWidth: 0, overflow: "hidden" }}>
									<TimePicker
										label="End time"
										h={endH}
										m={endM}
										ampm={endAP}
										onChange={(h, m, a) => {
											setEndH(h);
											setEndM(m);
											setEndAP(a);
											setError("");
										}}
										brandColor={brandColor}
										compact={!isDesktop}
									/>
								</div>
							</div>
						</div>

						{/* Set Day */}
						<p className="font-bold mb-3" style={{ color: theme.colors.text, fontSize: FONT.BASE }}>
							Set Day
						</p>
						<div className="flex gap-2 flex-wrap mb-5 w-full">
							{DAYS_SHORT.map((d, i) => {
								const sel = weekdays.includes(i);
								return (
									<button
										{...elementProps("SchedulePopupComponent_Button2")}
										key={i}
										onClick={() => {
											toggleDay(i);
											setError("");
										}}
										className="w-9 h-9 sm:w-10 sm:h-10 rounded-full text-[12px] sm:text-[13px]  shrink-0 cursor-pointer outline-none hover:opacity-50 transition-opacity duration-300"
										style={{
											background: sel ? brandColor : "transparent",
											border: `1px solid ${brandColor}`,
											color: sel ? (mode == "dark" ? "#000" : "#fff") : mode == "dark" ? "#fff" : "#000",
										}}
									>
										{d}
									</button>
								);
							})}
						</div>

						{/* Repeat */}
						{weekdays.length > 0 && (
							<label className="flex items-center gap-3 cursor-pointer mb-5">
								<div
          {...elementProps("SchedulePopupComponent_Container")}
									className="w-5 h-5 rounded flex items-center justify-center shrink-0 transition-all cursor-pointer"
									style={{
										border: `2px solid ${brandColor}`,
										background: repeat ? brandColor : "transparent",
									}}
									onClick={() => setRepeat((r) => !r)}
								>
									{repeat && (
										<svg width="11" height="9" viewBox="0 0 12 10" fill="none">
											<path
												d="M1 5l3.5 3.5L11 1"
												stroke="#fff"
												strokeWidth="2"
												strokeLinecap="round"
												strokeLinejoin="round"
											/>
										</svg>
									)}
								</div>
								<span
									className="font-semibold"
									style={{ color: theme.colors.text, fontSize: FONT.BASE }}
									onClick={() => setRepeat((r) => !r)}
								>
									Repeat every week
								</span>
							</label>
						)}

						{/* Duration */}
						<div className="flex gap-2 items-baseline mb-4">
							<span
								className="font-semibold"
								style={{ color: theme.colors.text, fontSize: FONT.BASE }}
							>
								Duration:
							</span>
							<span style={{ color: theme.colors.textSecondary, fontSize: FONT.BASE }}>
								{durLabel(hourss, minutess)}
							</span>
						</div>

						{/* Error */}
						{error && (
							<div className="mb-4 px-3 py-2 rounded-xl bg-red-50 border border-red-200">
								<p className="text-[12px] text-red-600 font-medium">{error}</p>
							</div>
						)}

						{/* Buttons */}
						<div className="flex gap-3 mb-2">
							<button
								{...elementProps("SchedulePopupComponent_Close_Button")}
								onClick={handleClose}
								className="flex-1 py-4 rounded-2xl text-[15px] font-semibold cursor-pointer hover:opacity-80 transition-opacity outline-none"
								style={{
									border: "1.5px solid #E8E2D8",
									background: "transparent",
									color: "#8A8A8E",
									fontFamily: "inherit",
								}}
							>
								Cancel
							</button>
							<button
								{...elementProps("SchedulePopupComponent_Save_Button")}
								onClick={handleSave}
								disabled={saveDisabled}
								className="flex-1 py-4 rounded-2xl text-[15px] font-bold transition-opacity outline-none"
								style={{
									background: saveDisabled ? "#D9C9A8" : brandColor,
									color: "#fff",
									border: "none",
									cursor: saveDisabled ? "not-allowed" : "pointer",
									fontFamily: "inherit",
									opacity: saveDisabled ? 0.7 : 1,
								}}
							>
								Save
							</button>
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

export default SchedulePopUpComponent;